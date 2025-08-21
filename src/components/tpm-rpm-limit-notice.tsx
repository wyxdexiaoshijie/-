import { AlertTriangle, Clock, Database, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';

interface TpmRpmLimitNoticeProps {
  type: 'tpm' | 'rpm' | 'app-level';
  waitTime: number;
  onRetry: () => void;
  className?: string;
}

export const TpmRpmLimitNotice = ({ type, waitTime, onRetry, className = '' }: TpmRpmLimitNoticeProps) => {
  const [countdown, setCountdown] = useState(waitTime);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1000), 1000);
      return () => clearTimeout(timer);
    } else {
      setIsExpired(true);
    }
  }, [countdown]);

  const getLimitInfo = () => {
    switch (type) {
      case 'tpm':
        return {
          title: 'TPM超限',
          description: '每分钟令牌数超限',
          icon: <Database className="w-5 h-5" />,
          color: 'bg-red-500/10 border-red-500/20 text-red-600',
          detail: 'API每分钟处理的令牌数已达到上限'
        };
      case 'rpm':
        return {
          title: 'RPM超限',
          description: '每分钟请求数超限',
          icon: <Zap className="w-5 h-5" />,
          color: 'bg-orange-500/10 border-orange-500/20 text-orange-600',
          detail: 'API每分钟请求数已达到上限'
        };
      case 'app-level':
        return {
          title: '应用级限制',
          description: '应用级别限制',
          icon: <AlertTriangle className="w-5 h-5" />,
          color: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600',
          detail: '应用级别的API调用限制'
        };
      default:
        return {
          title: 'API限制',
          description: 'API调用限制',
          icon: <Clock className="w-5 h-5" />,
          color: 'bg-gray-500/10 border-gray-500/20 text-gray-600',
          detail: 'API调用频率限制'
        };
    }
  };

  const limitInfo = getLimitInfo();

  return (
    <div className={`rounded-lg border p-4 ${limitInfo.color} ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="mt-0.5">
          {limitInfo.icon}
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-sm mb-2">
            {limitInfo.title}
          </h4>
          
          <div className="space-y-2 text-xs">
            <p className="opacity-80">
              {limitInfo.description}
            </p>
            <p className="opacity-70">
              {limitInfo.detail}
            </p>
            
            {!isExpired && (
              <div className="flex items-center space-x-2">
                <span className="opacity-80">等待时间:</span>
                <div className="bg-white/20 rounded-full px-2 py-1">
                  <span className="font-mono font-medium">{Math.ceil(countdown / 1000)}s</span>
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
