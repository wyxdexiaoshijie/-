import { useState, useEffect } from 'react';
import { imageManager, ImageLoadConfig } from '@/lib/utils/imageManager';

interface UseImageResult {
  src: string | null;
  loading: boolean;
  error: Error | null;
  retry: () => void;
}

export function useImage(url: string | null, config: ImageLoadConfig = {}): UseImageResult {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const loadImage = async () => {
    if (!url) {
      setSrc(null);
      setLoading(false);
      setError(null);
      return;
    }

    // 检查是否已缓存
    if (imageManager.isImageCached(url)) {
      setSrc(url);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const loadedUrl = await imageManager.loadImage(url, {
        ...config,
        onError: (err) => {
          setError(err);
          config.onError?.(err);
        }
      });
      setSrc(loadedUrl);
    } catch (err) {
      setError(err as Error);
      setSrc(config.fallbackUrl || null);
    } finally {
      setLoading(false);
    }
  };

  const retry = () => {
    if (url) {
      imageManager.removeFromCache(url);
      loadImage();
    }
  };

  useEffect(() => {
    loadImage();
  }, [url]);

  return {
    src,
    loading,
    error,
    retry
  };
}

// 批量图片加载Hook
export function useImages(urls: string[], config: ImageLoadConfig = {}) {
  const [loadedUrls, setLoadedUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Error[]>([]);

  useEffect(() => {
    if (urls.length === 0) return;

    setLoading(true);
    setErrors([]);

    const loadImages = async () => {
      const results = await Promise.allSettled(
        urls.map(url => imageManager.loadImage(url, config))
      );

      const loaded: string[] = [];
      const errs: Error[] = [];

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          loaded.push(result.value);
        } else {
          errs.push(new Error(`图片 ${urls[index]} 加载失败: ${result.reason.message}`));
        }
      });

      setLoadedUrls(loaded);
      setErrors(errs);
      setLoading(false);
    };

    loadImages();
  }, [urls]);

  return {
    loadedUrls,
    loading,
    errors,
    loadedCount: loadedUrls.length,
    totalCount: urls.length
  };
}
