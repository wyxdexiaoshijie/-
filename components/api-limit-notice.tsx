import { AlertCircle, Clock, Info } from 'lucide-react';

interface ApiLimitNoticeProps {
  type: 'video-generation' | 'general';
  className?: string;
}

export const ApiLimitNotice = ({ type, className = '' }: ApiLimitNoticeProps) => {
  const getNoticeContent = () => {
    switch (type) {
      case 'video-generation':
        return {
          title: '视频生成限制',
          description: 'veo-2.0: 每12秒1次 | veo-3.0: 每1分钟1次',
          icon: <Clock className="w-4 h-4" />,
          color: 'bg-amber-500/10 border-amber-500/20 text-amber-600'
        };
      case 'general':
        return {
          title: 'API使用限制',
          description: '请注意API调用频率限制',
          icon: <Info className="w-4 h-4" />,
          color: 'bg-blue-500/10 border-blue-500/20 text-blue-600'
        };
      default:
        return {
          title: '使用提示',
          description: '请注意相关使用限制',
          icon: <AlertCircle className="w-4 h-4" />,
          color: 'bg-gray-500/10 border-gray-500/20 text-gray-600'
        };
    }
  };

  const content = getNoticeContent();

  return (
    <div className={`rounded-lg border p-3 ${content.color} ${className}`}>
      <div className="flex items-start space-x-2">
        <div className="mt-0.5">
          {content.icon}
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-sm">{content.title}</h4>
          <p className="text-xs opacity-80 mt-1">{content.description}</p>
        </div>
      </div>
    </div>
  );
};
