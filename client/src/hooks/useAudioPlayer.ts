import { useCallback, useEffect, useRef, useState } from 'react';

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setActiveId(null);
  }, []);

  const play = useCallback(
    (trackId: string, mp3Url?: string | null, oggUrl?: string | null) => {
      const src = mp3Url || oggUrl;
      if (!src) return;

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      const audio = new Audio(src);
      audioRef.current = audio;
      setActiveId(trackId);

      audio.onended = () => setActiveId((curr) => (curr === trackId ? null : curr));
      audio.onerror = () => {
        if (oggUrl && src !== oggUrl) {
          const fallback = new Audio(oggUrl);
          audioRef.current = fallback;
          fallback.onended = () => setActiveId((curr) => (curr === trackId ? null : curr));
          fallback.onerror = () => setActiveId(null);
          fallback.play().catch(() => setActiveId(null));
        } else {
          setActiveId(null);
        }
      };

      audio.play().catch(() => setActiveId(null));
    },
    []
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  return { activeId, play, stop };
}
