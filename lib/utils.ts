import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import {API_KEY,API_BASE_URL} from './services/videoService'
import { SORA_CONFIG } from './constants'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// 调用openAI的函数 - 支持流式和非流式
export const openAICustom = async(
  customModel: string, 
  messages: any[], 
  options: {
    stream?: boolean;
    onStreamChunk?: (chunk: string) => void;
  } = {}
) => {
  const { stream = true, onStreamChunk } = options;
  
  // 根据模型类型构建不同的请求体
  let requestBody;
  
  if (customModel === 'sora') {
    // Sora模型需要特定的请求格式
    requestBody = {
      width: SORA_CONFIG.width,
      height: SORA_CONFIG.height,
      n_seconds: SORA_CONFIG.n_seconds,
      model: customModel,
      messages: messages,
      stream: stream,
    };
  } else {
    // 其他模型使用标准格式
    requestBody = {
      model: customModel,
      messages: messages,
      stream: stream,
    };
  }
  
  const response = await fetch('https://aigc.sankuai.com/v1/openai/native/chat/completions', {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
  }

  if (stream && onStreamChunk) {
    // 流式处理
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    
    if (!reader) {
      throw new Error('无法获取响应流');
    }

    let fullResponse = '';
    
    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            
            if (data === '[DONE]') {
              break;
            }
            
            try {
              const parsed = JSON.parse(data);
              if (parsed.choices && parsed.choices[0]?.delta?.content) {
                const content = parsed.choices[0].delta.content;
                fullResponse += content;
                onStreamChunk(content);
              }
            } catch (e) {
              // 忽略解析错误
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
    
    return {
      success: true,
      content: fullResponse,
      streamed: true
    };
  } else {
    // 非流式处理
    const res = await response.json();
    
    // 处理不同的响应格式
    if (res.choices && res.choices[0]?.message?.content) {
      // OpenAI格式
      return {
        success: true,
        content: res.choices[0].message.content,
        streamed: false
      };
    } else if (res.code === 0 && res.data) {
      // 自定义API格式
      return {
        success: true,
        content: res.data,
        streamed: false
      };
    } else {
      return {
        success: false,
        error: '未知的响应格式',
        streamed: false
      };
    }
  }
}

// 流式AI回复处理工具
export const createStreamingAIHandler = (
  onUpdateMessage: (content: string, isStreaming: boolean) => void,
  onComplete: (finalContent: string) => void
) => {
  let accumulatedContent = '';
  let isFirstChunk = true;

  const handleChunk = (chunk: string) => {
    if (isFirstChunk) {
      // 第一个chunk，创建新消息
      accumulatedContent = chunk;
      onUpdateMessage(chunk, true);
      isFirstChunk = false;
    } else {
      // 后续chunk，追加到现有内容
      accumulatedContent += chunk;
      onUpdateMessage(accumulatedContent, true);
    }
  };

  const handleComplete = () => {
    onComplete(accumulatedContent);
  };

  return {
    handleChunk,
    handleComplete,
    getAccumulatedContent: () => accumulatedContent
  };
};

// 流式AI回复函数
export const streamAIResponse = async (
  customModel: string,
  messages: any[],
  onChunk: (chunk: string) => void
) => {
  return openAICustom(customModel, messages, {
    stream: true,
    onStreamChunk: onChunk
  });
}
