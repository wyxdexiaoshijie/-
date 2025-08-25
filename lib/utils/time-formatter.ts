/**
 * 时间格式化工具类
 */

// 相对时间格式化（如：刚刚、5分钟前、2小时前等）
export function formatRelativeTime(date: Date | string): string {
  const targetDate = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - targetDate.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (seconds < 30) {
    return '刚刚';
  } else if (seconds < 60) {
    return `${seconds}秒前`;
  } else if (minutes < 60) {
    return `${minutes}分钟前`;
  } else if (hours < 24) {
    return `${hours}小时前`;
  } else if (days < 7) {
    return `${days}天前`;
  } else if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks}周前`;
  } else if (months < 12) {
    return `${months}个月前`;
  } else {
    return `${years}年前`;
  }
}

// 标准日期时间格式化
export function formatDateTime(date: Date | string, options?: {
  showTime?: boolean;
  showSeconds?: boolean;
  format?: 'full' | 'short' | 'date-only' | 'time-only';
}): string {
  const targetDate = typeof date === 'string' ? new Date(date) : date;
  const { showTime = true, showSeconds = false, format = 'full' } = options || {};

  switch (format) {
    case 'date-only':
      return targetDate.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });

    case 'time-only':
      return targetDate.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        ...(showSeconds && { second: '2-digit' })
      });

    case 'short':
      return targetDate.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric'
      });

    case 'full':
    default:
      if (showTime) {
        return targetDate.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          ...(showSeconds && { second: '2-digit' })
        });
      } else {
        return targetDate.toLocaleDateString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        });
      }
  }
}

// 时长格式化（秒数转换为 HH:MM:SS 或 MM:SS 格式）
export function formatDuration(seconds: number, options?: {
  showHours?: boolean;
  padZero?: boolean;
}): string {
  const { showHours = true, padZero = true } = options || {};

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (showHours && hours > 0) {
    return padZero
      ? `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
      : `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  } else {
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}

// 智能时间格式化（根据时间距离自动选择格式）
export function formatSmartTime(date: Date | string): string {
  const targetDate = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - targetDate.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  // 今天：显示时间
  if (days === 0) {
    const isToday = now.toDateString() === targetDate.toDateString();
    if (isToday) {
      return formatDateTime(targetDate, { format: 'time-only' });
    }
  }

  // 昨天：显示"昨天 HH:MM"
  if (days === 1) {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (yesterday.toDateString() === targetDate.toDateString()) {
      return `昨天 ${formatDateTime(targetDate, { format: 'time-only' })}`;
    }
  }

  // 一周内：显示相对时间
  if (days < 7) {
    return formatRelativeTime(targetDate);
  }

  // 今年：显示月日
  if (now.getFullYear() === targetDate.getFullYear()) {
    return formatDateTime(targetDate, { format: 'short' });
  }

  // 其他：显示完整日期
  return formatDateTime(targetDate, { showTime: false });
}

// 聊天消息时间格式化
export function formatChatTime(date: Date | string): string {
  const targetDate = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - targetDate.getTime();
  const minutes = Math.floor(diff / (1000 * 60));

  if (minutes < 1) {
    return '刚刚';
  } else if (minutes < 60) {
    return `${minutes}分钟前`;
  } else {
    return formatSmartTime(targetDate);
  }
}

// 评论时间格式化
export function formatCommentTime(date: Date | string): string {
  return formatRelativeTime(date);
}

// 文件/内容创建时间格式化
export function formatContentTime(date: Date | string): string {
  return formatSmartTime(date);
}
