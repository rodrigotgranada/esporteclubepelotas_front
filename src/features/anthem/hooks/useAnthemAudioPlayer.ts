import React, { useState, useRef, useEffect, useCallback } from 'react';

export const useAnthemAudioPlayer = (audioUrl?: string | null) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const volumeRef = useRef(1);
  const isMutedRef = useRef(false);
  const isPlayingRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (!audioUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
        audioRef.current = null;
      }
      setIsPlaying(false);
      setIsLoadingAudio(false);
      setHasError(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    setIsPlaying(false);
    setHasError(false);
    setCurrentTime(0);
    setDuration(0);

    const audio = new Audio(audioUrl);
    audio.preload = 'metadata';
    audio.volume = isMutedRef.current ? 0 : volumeRef.current;
    audioRef.current = audio;

    let disposed = false;

    const onLoadedMetadata = () => {
      if (disposed) return;
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setIsLoadingAudio(false);
      setHasError(false);
    };

    const onTimeUpdate = () => {
      if (disposed) return;
      setCurrentTime(audio.currentTime || 0);
    };

    const onWaiting = () => {
      if (disposed) return;
      setIsLoadingAudio(true);
    };

    const onCanPlay = () => {
      if (disposed) return;
      setIsLoadingAudio(false);
      setHasError(false);
    };

    const onPlaying = () => {
      if (disposed) return;
      setIsPlaying(true);
      setIsLoadingAudio(false);
      setHasError(false);
    };

    const onPause = () => {
      if (disposed) return;
      setIsPlaying(false);
    };

    const onEnded = () => {
      if (disposed) return;
      setIsPlaying(false);
      setIsLoadingAudio(false);
      setCurrentTime(0);
    };

    const onError = () => {
      if (disposed) return;
      const mediaErr = audio.error;
      console.warn('Falha ao carregar áudio do hino:', {
        code: mediaErr?.code,
        message: mediaErr?.message,
        audioUrl,
      });
      setIsLoadingAudio(false);
      setIsPlaying(false);
      setHasError(true);
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      disposed = true;
      audio.pause();
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.removeAttribute('src');
      audio.load();
      if (audioRef.current === audio) {
        audioRef.current = null;
      }
    };
  }, [audioUrl, reloadNonce]);

  const startPlayback = useCallback((audio: HTMLAudioElement) => {
    setHasError(false);
    setIsLoadingAudio(true);
    if (audio.readyState === 0) {
      audio.load();
    }
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setIsLoadingAudio(false);
      })
      .catch((err) => {
        console.warn('Bloqueio de autoplay ou falha de reprodução:', err);
        setIsPlaying(false);
        setIsLoadingAudio(false);
      });
  }, []);

  const retry = useCallback(() => {
    setHasError(false);
    setIsLoadingAudio(false);
    setReloadNonce((prev) => prev + 1);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!audioUrl) return;
    if (hasError || !audioRef.current) {
      retry();
      return;
    }

    if (isPlayingRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      startPlayback(audioRef.current);
    }
  }, [audioUrl, hasError, retry, startPlayback]);

  const seek = useCallback(
    (time: number) => {
      if (!audioRef.current) return;
      const clamped = Math.max(0, Math.min(time, duration || 0));
      audioRef.current.currentTime = clamped;
      setCurrentTime(clamped);
    },
    [duration],
  );

  const handleSeekChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseFloat(e.target.value);
      const targetTime = (value / 100) * duration;
      seek(targetTime);
    },
    [duration, seek],
  );

  const changeVolume = useCallback((newVolume: number) => {
    const clamped = Math.max(0, Math.min(newVolume, 1));
    setVolume(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
      if (clamped > 0 && isMutedRef.current) {
        setIsMuted(false);
      }
    }
  }, []);

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      changeVolume(parseFloat(e.target.value));
    },
    [changeVolume],
  );

  const toggleMute = useCallback(() => {
    if (!audioRef.current) return;
    if (isMutedRef.current) {
      audioRef.current.volume = volumeRef.current;
      setIsMuted(false);
    } else {
      audioRef.current.volume = 0;
      setIsMuted(true);
    }
  }, []);

  const restart = useCallback(() => {
    seek(0);
    if (!isPlayingRef.current && audioRef.current) {
      startPlayback(audioRef.current);
    }
  }, [seek, startPlayback]);

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return {
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isLoadingAudio,
    hasError,
    progressPercent,
    formatTime,
    togglePlayPause,
    seek,
    handleSeekChange,
    changeVolume,
    handleVolumeChange,
    toggleMute,
    restart,
    retry,
  };
};
