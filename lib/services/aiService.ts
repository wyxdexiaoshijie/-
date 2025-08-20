// AI服务统一管理

import { openAICustom, streamAIResponse } from '@/lib/utils';
import { createMessageArray, AI_PROMPTS } from '@/lib/prompts';

// AI模型配置
const AI_MODELS = {
  DREAM_INTERPRETATION: 'gpt-3.5-turbo',
  SLEEP_GUIDANCE: 'gpt-3.5-turbo',
  PSYCHOLOGICAL_COUNSELING: 'gpt-3.5-turbo',
  MUSIC_RECOMMENDATION: 'gpt-3.5-turbo',
  SOCIAL_CHAT: 'gpt-3.5-turbo',
  LIFE_ADVICE: 'gpt-3.5-turbo',
  TREE_HOLE_CHAT: 'gpt-3.5-turbo',
  STAR_CHAT: 'gpt-3.5-turbo',
  PRIVATE_CHAT: 'gpt-3.5-turbo',
  SLEEP_MASTER_SERVICE: 'gpt-3.5-turbo',
} as const;

// AI对话类型
export type AIConversationType = keyof typeof AI_PROMPTS;

// 对话历史记录类型
export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// AI响应类型
export interface AIResponse {
  success: boolean;
  content?: string;
  error?: string;
  conversationHistory?: ConversationMessage[];
  streamed?: boolean;
}

// AI对话服务
export class AIService {
  private conversationHistory: Map<string, ConversationMessage[]> = new Map();

  // 获取对话历史
  getConversationHistory(type: AIConversationType): ConversationMessage[] {
    return this.conversationHistory.get(type) || [];
  }

  // 添加消息到对话历史
  addMessage(type: AIConversationType, message: ConversationMessage) {
    if (!this.conversationHistory.has(type)) {
      this.conversationHistory.set(type, []);
    }
    this.conversationHistory.get(type)!.push(message);
  }

  // 清空对话历史
  clearConversationHistory(type: AIConversationType) {
    this.conversationHistory.delete(type);
  }

  // 发送消息到AI（非流式）
  async sendMessage(
    type: AIConversationType,
    userMessage: string,
    options?: {
      useHistory?: boolean;
      maxHistoryLength?: number;
    }
  ): Promise<AIResponse> {
    try {
      const useHistory = options?.useHistory ?? true;
      const maxHistoryLength = options?.maxHistoryLength ?? 10;

      let history: ConversationMessage[] = [];
      
      if (useHistory) {
        history = this.getConversationHistory(type);
        // 限制历史记录长度
        if (history.length > maxHistoryLength) {
          history = history.slice(-maxHistoryLength);
        }
      }

      // 创建消息数组
      const messages = createMessageArray(type, userMessage, history);

      // 调用AI接口
      const model = AI_MODELS[type];
      const response = await openAICustom(model, messages);

      if (response.success && response.content) {
        // 添加到对话历史
        this.addMessage(type, {
          role: 'user',
          content: userMessage,
          timestamp: new Date(),
        });

        this.addMessage(type, {
          role: 'assistant',
          content: response.content,
          timestamp: new Date(),
        });

        return {
          success: true,
          content: response.content,
          conversationHistory: this.getConversationHistory(type),
          streamed: false,
        };
      } else {
        throw new Error('AI响应失败');
      }
    } catch (error) {
      console.error('AI对话错误:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
        streamed: false,
      };
    }
  }

  // 发送流式消息到AI
  async sendStreamMessage(
    type: AIConversationType,
    userMessage: string,
    onChunk: (chunk: string) => void,
    options?: {
      useHistory?: boolean;
      maxHistoryLength?: number;
    }
  ): Promise<AIResponse> {
    try {
      const useHistory = options?.useHistory ?? true;
      const maxHistoryLength = options?.maxHistoryLength ?? 10;

      let history: ConversationMessage[] = [];
      
      if (useHistory) {
        history = this.getConversationHistory(type);
        // 限制历史记录长度
        if (history.length > maxHistoryLength) {
          history = history.slice(-maxHistoryLength);
        }
      }

      // 创建消息数组
      const messages = createMessageArray(type, userMessage, history);

      // 调用流式AI接口
      const model = AI_MODELS[type];
      const response = await streamAIResponse(model, messages, onChunk);

      if (response.success && response.content) {
        // 添加到对话历史
        this.addMessage(type, {
          role: 'user',
          content: userMessage,
          timestamp: new Date(),
        });

        this.addMessage(type, {
          role: 'assistant',
          content: response.content,
          timestamp: new Date(),
        });

        return {
          success: true,
          content: response.content,
          conversationHistory: this.getConversationHistory(type),
          streamed: true,
        };
      } else {
        throw new Error('AI流式响应失败');
      }
    } catch (error) {
      console.error('AI流式对话错误:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
        streamed: true,
      };
    }
  }

  // 解梦AI（非流式）
  async interpretDream(dreamDescription: string): Promise<AIResponse> {
    return this.sendMessage('DREAM_INTERPRETATION', dreamDescription);
  }

  // 解梦AI（流式）
  async interpretDreamStream(
    dreamDescription: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('DREAM_INTERPRETATION', dreamDescription, onChunk);
  }

  // 助眠AI（非流式）
  async getSleepGuidance(userRequest: string): Promise<AIResponse> {
    return this.sendMessage('SLEEP_GUIDANCE', userRequest);
  }

  // 助眠AI（流式）
  async getSleepGuidanceStream(
    userRequest: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('SLEEP_GUIDANCE', userRequest, onChunk);
  }

  // 心理咨询AI（非流式）
  async getPsychologicalCounseling(userRequest: string): Promise<AIResponse> {
    return this.sendMessage('PSYCHOLOGICAL_COUNSELING', userRequest);
  }

  // 心理咨询AI（流式）
  async getPsychologicalCounselingStream(
    userRequest: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('PSYCHOLOGICAL_COUNSELING', userRequest, onChunk);
  }

  // 音乐推荐AI（非流式）
  async getMusicRecommendation(userRequest: string): Promise<AIResponse> {
    return this.sendMessage('MUSIC_RECOMMENDATION', userRequest);
  }

  // 音乐推荐AI（流式）
  async getMusicRecommendationStream(
    userRequest: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('MUSIC_RECOMMENDATION', userRequest, onChunk);
  }

  // 社交聊天AI（非流式）
  async socialChat(userMessage: string): Promise<AIResponse> {
    return this.sendMessage('SOCIAL_CHAT', userMessage);
  }

  // 社交聊天AI（流式）
  async socialChatStream(
    userMessage: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('SOCIAL_CHAT', userMessage, onChunk);
  }

  // 生活建议AI（非流式）
  async getLifeAdvice(userRequest: string): Promise<AIResponse> {
    return this.sendMessage('LIFE_ADVICE', userRequest);
  }

  // 生活建议AI（流式）
  async getLifeAdviceStream(
    userRequest: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('LIFE_ADVICE', userRequest, onChunk);
  }

  // 树洞聊天AI（非流式）
  async getTreeHoleChat(userRequest: string): Promise<AIResponse> {
    return this.sendMessage('TREE_HOLE_CHAT', userRequest);
  }

  // 树洞聊天AI（流式）
  async getTreeHoleChatStream(
    userRequest: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('TREE_HOLE_CHAT', userRequest, onChunk);
  }

  // 星图聊天AI（非流式）
  async getStarChat(userRequest: string): Promise<AIResponse> {
    return this.sendMessage('STAR_CHAT', userRequest);
  }

  // 星图聊天AI（流式）
  async getStarChatStream(
    userRequest: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('STAR_CHAT', userRequest, onChunk);
  }

  // 私聊AI（非流式）
  async getPrivateChat(userRequest: string): Promise<AIResponse> {
    return this.sendMessage('PRIVATE_CHAT', userRequest);
  }

  // 私聊AI（流式）
  async getPrivateChatStream(
    userRequest: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('PRIVATE_CHAT', userRequest, onChunk);
  }

  // 助眠师服务AI（非流式）
  async getSleepMasterService(userRequest: string): Promise<AIResponse> {
    return this.sendMessage('SLEEP_MASTER_SERVICE', userRequest);
  }

  // 助眠师服务AI（流式）
  async getSleepMasterServiceStream(
    userRequest: string, 
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    return this.sendStreamMessage('SLEEP_MASTER_SERVICE', userRequest, onChunk);
  }

  // 获取对话统计信息
  getConversationStats() {
    const stats: Record<string, number> = {};
    
    for (const [type, history] of this.conversationHistory.entries()) {
      stats[type] = history.length;
    }
    
    return stats;
  }

  // 导出对话历史
  exportConversationHistory(type: AIConversationType) {
    const history = this.getConversationHistory(type);
    return {
      type,
      timestamp: new Date().toISOString(),
      messageCount: history.length,
      history,
    };
  }

  // 导入对话历史
  importConversationHistory(data: {
    type: AIConversationType;
    history: ConversationMessage[];
  }) {
    this.conversationHistory.set(data.type, data.history);
  }
}

// 创建全局AI服务实例
export const aiService = new AIService();

// 导出便捷函数（非流式）
export const {
  interpretDream,
  getSleepGuidance,
  getPsychologicalCounseling,
  getMusicRecommendation,
  socialChat,
  getLifeAdvice,
  getTreeHoleChat,
  getStarChat,
  getPrivateChat,
  getSleepMasterService,
} = aiService;

// 导出便捷函数（流式）
export const {
  interpretDreamStream,
  getSleepGuidanceStream,
  getPsychologicalCounselingStream,
  getMusicRecommendationStream,
  socialChatStream,
  getLifeAdviceStream,
  getTreeHoleChatStream,
  getStarChatStream,
  getPrivateChatStream,
  getSleepMasterServiceStream,
} = aiService;

// 导出默认实例
export default aiService;
