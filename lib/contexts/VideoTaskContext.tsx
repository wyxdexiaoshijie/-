import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { submitVideoGeneration, waitForVideoGeneration, queryVideoGenerationStatus } from '../services/videoService';
import { AI_MODEL } from '../constants';

// 任务状态类型
export type TaskStatus = 'idle' | 'submitting' | 'processing' | 'completed' | 'failed' | 'timeout';

// 视频任务接口
export interface VideoTask {
  id: string;
  prompt: string;
  model: string;
  status: TaskStatus;
  taskId?: string;
  videoUrl?: string;
  error?: string;
  createdAt: number;
  completedAt?: number;
  progress?: number;
}

// Context状态接口
interface VideoTaskState {
  tasks: VideoTask[];
  activeTasks: VideoTask[];
  completedTasks: VideoTask[];
  failedTasks: VideoTask[];
}

// Action类型
type VideoTaskAction =
  | { type: 'ADD_TASK'; payload: VideoTask }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<VideoTask> } }
  | { type: 'REMOVE_TASK'; payload: string }
  | { type: 'CLEAR_COMPLETED' }
  | { type: 'CLEAR_ALL' };

// Context接口
interface VideoTaskContextType {
  state: VideoTaskState;
  addTask: (prompt: string, model?: string) => Promise<string>;
  removeTask: (id: string) => void;
  clearCompleted: () => void;
  clearAll: () => void;
  getTaskById: (id: string) => VideoTask | undefined;
  retryTask: (id: string) => Promise<void>;
}

// Reducer函数
function videoTaskReducer(state: VideoTaskState, action: VideoTaskAction): VideoTaskState {
  switch (action.type) {
    case 'ADD_TASK':
      return {
        ...state,
        tasks: [...state.tasks, action.payload],
        activeTasks: [...state.activeTasks, action.payload]
      };

    case 'UPDATE_TASK':
      const updatedTasks = state.tasks.map(task =>
        task.id === action.payload.id
          ? { ...task, ...action.payload.updates }
          : task
      );

      return {
        ...state,
        tasks: updatedTasks,
        activeTasks: updatedTasks.filter(task =>
          task.status === 'submitting' || task.status === 'processing'
        ),
        completedTasks: updatedTasks.filter(task => task.status === 'completed'),
        failedTasks: updatedTasks.filter(task =>
          task.status === 'failed' || task.status === 'timeout'
        )
      };

    case 'REMOVE_TASK':
      const filteredTasks = state.tasks.filter(task => task.id !== action.payload);
      return {
        ...state,
        tasks: filteredTasks,
        activeTasks: filteredTasks.filter(task =>
          task.status === 'submitting' || task.status === 'processing'
        ),
        completedTasks: filteredTasks.filter(task => task.status === 'completed'),
        failedTasks: filteredTasks.filter(task =>
          task.status === 'failed' || task.status === 'timeout'
        )
      };

    case 'CLEAR_COMPLETED':
      const nonCompletedTasks = state.tasks.filter(task => task.status !== 'completed');
      return {
        ...state,
        tasks: nonCompletedTasks,
        activeTasks: nonCompletedTasks.filter(task =>
          task.status === 'submitting' || task.status === 'processing'
        ),
        completedTasks: [],
        failedTasks: nonCompletedTasks.filter(task =>
          task.status === 'failed' || task.status === 'timeout'
        )
      };

    case 'CLEAR_ALL':
      return {
        tasks: [],
        activeTasks: [],
        completedTasks: [],
        failedTasks: []
      };

    default:
      return state;
  }
}

// 初始状态
const initialState: VideoTaskState = {
  tasks: [],
  activeTasks: [],
  completedTasks: [],
  failedTasks: []
};

// 创建Context
const VideoTaskContext = createContext<VideoTaskContextType | undefined>(undefined);

// Provider组件
export function VideoTaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(videoTaskReducer, initialState);

  // 生成唯一ID
  const generateTaskId = () => `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // 添加新任务
  const addTask = async (prompt: string, model: string = AI_MODEL.SORA): Promise<string> => {
    const taskId = generateTaskId();
    const newTask: VideoTask = {
      id: taskId,
      prompt,
      model,
      status: 'submitting',
      createdAt: Date.now()
    };

    dispatch({ type: 'ADD_TASK', payload: newTask });

    // 异步处理任务
    processTask(taskId, prompt, model);

    return taskId;
  };

  // 处理任务
  const processTask = async (taskId: string, prompt: string, model: string) => {
    try {
      // 提交任务
      dispatch({
        type: 'UPDATE_TASK',
        payload: { id: taskId, updates: { status: 'submitting' } }
      });

      const submitResult = await submitVideoGeneration({ prompt, model });

      if (!submitResult.success) {
        throw new Error(submitResult.error || '任务提交失败');
      }

      if (!submitResult.taskId) {
        throw new Error('无法获取任务ID');
      }

      // 更新任务状态
      dispatch({
        type: 'UPDATE_TASK',
        payload: {
          id: taskId,
          updates: {
            status: 'processing',
            taskId: submitResult.taskId
          }
        }
      });

      // 等待任务完成
      const result = await waitForVideoGeneration(submitResult.taskId, model);

      if (result.success && result.status === 'completed') {
        dispatch({
          type: 'UPDATE_TASK',
          payload: {
            id: taskId,
            updates: {
              status: 'completed',
              videoUrl: result.videoUrl,
              completedAt: Date.now(),
              progress: 100
            }
          }
        });

        // 发送完成通知
        showNotification(`视频生成完成！`, 'success');
      } else {
        throw new Error(result.error || '视频生成失败');
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      dispatch({
        type: 'UPDATE_TASK',
        payload: {
          id: taskId,
          updates: {
            status: 'failed',
            error: errorMessage,
            completedAt: Date.now()
          }
        }
      });

      // 发送失败通知
      showNotification(`视频生成失败: ${errorMessage}`, 'error');
    }
  };

  // 重试任务
  const retryTask = async (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;

    dispatch({
      type: 'UPDATE_TASK',
      payload: {
        id,
        updates: {
          status: 'submitting',
          error: undefined,
          taskId: undefined,
          videoUrl: undefined,
          completedAt: undefined
        }
      }
    });

    await processTask(id, task.prompt, task.model);
  };

  // 移除任务
  const removeTask = (id: string) => {
    dispatch({ type: 'REMOVE_TASK', payload: id });
  };

  // 清除已完成任务
  const clearCompleted = () => {
    dispatch({ type: 'CLEAR_COMPLETED' });
  };

  // 清除所有任务
  const clearAll = () => {
    dispatch({ type: 'CLEAR_ALL' });
  };

  // 根据ID获取任务
  const getTaskById = (id: string) => {
    return state.tasks.find(task => task.id === id);
  };

  // 显示通知（这里可以集成实际的通知系统）
  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    // 这里可以集成 toast 通知系统
    console.log(`[${type.toUpperCase()}] ${message}`);

    // 如果浏览器支持，显示桌面通知
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('星梦视频生成', {
        body: message,
        icon: '/favicon.ico'
      });
    }
  };

  // 定期检查活跃任务状态
  useEffect(() => {
    const interval = setInterval(async () => {
      for (const task of state.activeTasks) {
        if (task.taskId && task.status === 'processing') {
          try {
            const result = await queryVideoGenerationStatus(task.taskId, task.model);

            if (result.success && result.status === 'completed') {
              dispatch({
                type: 'UPDATE_TASK',
                payload: {
                  id: task.id,
                  updates: {
                    status: 'completed',
                    videoUrl: result.videoUrl,
                    completedAt: Date.now(),
                    progress: 100
                  }
                }
              });
              showNotification(`视频生成完成！`, 'success');
            } else if (result.success && result.status === 'failed') {
              dispatch({
                type: 'UPDATE_TASK',
                payload: {
                  id: task.id,
                  updates: {
                    status: 'failed',
                    error: result.error || '视频生成失败',
                    completedAt: Date.now()
                  }
                }
              });
              showNotification(`视频生成失败: ${result.error}`, 'error');
            }
          } catch (error) {
            console.error('检查任务状态失败:', error);
          }
        }
      }
    }, 10000); // 每10秒检查一次

    return () => clearInterval(interval);
  }, [state.activeTasks]);

  // 请求通知权限
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const contextValue: VideoTaskContextType = {
    state,
    addTask,
    removeTask,
    clearCompleted,
    clearAll,
    getTaskById,
    retryTask
  };

  return (
    <VideoTaskContext.Provider value={contextValue}>
      {children}
    </VideoTaskContext.Provider>
  );
}

// Hook for using the context
export function useVideoTasks() {
  const context = useContext(VideoTaskContext);
  if (context === undefined) {
    throw new Error('useVideoTasks must be used within a VideoTaskProvider');
  }
  return context;
}
