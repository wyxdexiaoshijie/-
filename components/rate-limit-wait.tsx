import { Clock, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';

interface RateLimitWaitProps {
  model: string;
  onRetry: () => void;
  className?: string;
}

export const RateLimitWait = ({ model, onRetry, className = '' }: RateLimitWaitProps) => {
  const [countdown, setCountdown] = useState(60);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    // 根据模型设置不同的等待时间
    let waitTime = 60;
    if (model === 'veo-3.0-generate-preview') {
      waitTime = 60; // 1分钟
    } else if (model === 'veo-2.0-generate-001') {
      waitTime = 12; // 12秒 (每分钟5次 = 每12秒1次)
    }
    
    setCountdown(waitTime);
    
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setIsExpired(true);
    }
  }, [countdown, model]);

  const getModelInfo = () => {
    switch (model) {
      case 'veo-3.0-generate-preview':
        return {
          name: 'Veo 3.0 Preview',
          limit: '每分钟1次 (等待1分钟)',
          color: 'bg-red-500/10 border-red-500/20 text-red-600'
        };
      case 'veo-2.0-generate-001':
        return {
          name: 'Veo 2.0',
          limit: '每12秒1次 (等待12秒)',
          color: 'bg-orange-500/10 border-orange-500/20 text-orange-600'
        };
      default:
        return {
          name: '未知模型',
          limit: '频率限制',
          color: 'bg-gray-500/10 border-gray-500/20 text-gray-600'
        };
    }
  };

  const modelInfo = getModelInfo();

  return (
    <div className={`rounded-lg border p-4 ${modelInfo.color} ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="mt-0.5">
          {isExpired ? <AlertTriangle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-sm mb-2">
            {isExpired ? '频率限制已解除' : '达到频率限制'}
          </h4>
          
          <div className="space-y-2 text-xs">
            <p className="opacity-80">
              模型: <span className="font-medium">{modelInfo.name}</span>
            </p>
            <p className="opacity-80">
              限制: <span className="font-medium">{modelInfo.limit}</span>
            </p>
            
            {!isExpired && (
              <div className="flex items-center space-x-2">
                <span className="opacity-80">等待时间:</span>
                <div className="bg-white/20 rounded-full px-2 py-1">
                  <span className="font-mono font-medium">{countdown}s</span>
                </div>
              </div>
            )}
          </div>

          {isExpired && (
            <button
              onClick={onRetry}
              className="mt-3 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-medium transition-colors"
            >
              重新尝试
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
