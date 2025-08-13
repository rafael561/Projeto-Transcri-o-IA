import { useState, useRef, useCallback, useEffect } from 'react';

interface AudioState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isLoading: boolean;
  error: string | null;
  playbackRate: number;
}

interface UseAudioOptions {
  autoPlay?: boolean;
  loop?: boolean;
  volume?: number;
  playbackRate?: number;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (currentTime: number) => void;
  onLoadStart?: () => void;
  onLoadedData?: () => void;
  onError?: (error: string) => void;
}

interface UseAudioReturn extends AudioState {
  play: () => Promise<void>;
  pause: () => void;
  stop: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  setPlaybackRate: (rate: number) => void;
  toggleMute: () => void;
  isMuted: boolean;
  audioRef: React.RefObject<HTMLAudioElement>;
  formatTime: (time: number) => string;
  getProgress: () => number;
}

export const useAudio = (
  src?: string,
  options: UseAudioOptions = {}
): UseAudioReturn => {
  const {
    autoPlay = false,
    loop = false,
    volume: initialVolume = 1,
    playbackRate: initialPlaybackRate = 1,
    onPlay,
    onPause,
    onEnded,
    onTimeUpdate,
    onLoadStart,
    onLoadedData,
    onError,
  } = options;

  const audioRef = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<AudioState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: initialVolume,
    isLoading: false,
    error: null,
    playbackRate: initialPlaybackRate,
  });

  const [isMuted, setIsMuted] = useState(false);
  const [previousVolume, setPreviousVolume] = useState(initialVolume);

  // Initialize audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;

    audio.src = src;
    audio.volume = initialVolume;
    audio.playbackRate = initialPlaybackRate;
    audio.loop = loop;

    if (autoPlay) {
      audio.play().catch((error) => {
        setState(prev => ({ ...prev, error: error.message }));
        onError?.(error.message);
      });
    }
  }, [src, autoPlay, loop, initialVolume, initialPlaybackRate, onError]);

  // Event handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadStart = () => {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      onLoadStart?.();
    };

    const handleLoadedData = () => {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        duration: audio.duration || 0 
      }));
      onLoadedData?.();
    };

    const handlePlay = () => {
      setState(prev => ({ ...prev, isPlaying: true }));
      onPlay?.();
    };

    const handlePause = () => {
      setState(prev => ({ ...prev, isPlaying: false }));
      onPause?.();
    };

    const handleEnded = () => {
      setState(prev => ({ ...prev, isPlaying: false, currentTime: 0 }));
      onEnded?.();
    };

    const handleTimeUpdate = () => {
      const currentTime = audio.currentTime;
      setState(prev => ({ ...prev, currentTime }));
      onTimeUpdate?.(currentTime);
    };

    const handleError = () => {
      const errorMessage = audio.error?.message || 'Erro ao carregar áudio';
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: errorMessage 
      }));
      onError?.(errorMessage);
    };

    const handleVolumeChange = () => {
      setState(prev => ({ ...prev, volume: audio.volume }));
    };

    const handleRateChange = () => {
      setState(prev => ({ ...prev, playbackRate: audio.playbackRate }));
    };

    // Add event listeners
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('loadeddata', handleLoadedData);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('error', handleError);
    audio.addEventListener('volumechange', handleVolumeChange);
    audio.addEventListener('ratechange', handleRateChange);

    return () => {
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('loadeddata', handleLoadedData);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('volumechange', handleVolumeChange);
      audio.removeEventListener('ratechange', handleRateChange);
    };
  }, [onPlay, onPause, onEnded, onTimeUpdate, onLoadStart, onLoadedData, onError]);

  // Control functions
  const play = useCallback(async (): Promise<void> => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      await audio.play();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao reproduzir áudio';
      setState(prev => ({ ...prev, error: errorMessage }));
      onError?.(errorMessage);
      throw error;
    }
  }, [onError]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  }, []);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const clampedTime = Math.max(0, Math.min(time, audio.duration || 0));
    audio.currentTime = clampedTime;
  }, []);

  const setVolume = useCallback((volume: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const clampedVolume = Math.max(0, Math.min(1, volume));
    audio.volume = clampedVolume;
    
    if (clampedVolume > 0 && isMuted) {
      setIsMuted(false);
    }
  }, [isMuted]);

  const setPlaybackRate = useCallback((rate: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const clampedRate = Math.max(0.25, Math.min(4, rate));
    audio.playbackRate = clampedRate;
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isMuted) {
      audio.volume = previousVolume;
      setIsMuted(false);
    } else {
      setPreviousVolume(audio.volume);
      audio.volume = 0;
      setIsMuted(true);
    }
  }, [isMuted, previousVolume]);

  // Utility functions
  const formatTime = useCallback((time: number): string => {
    if (isNaN(time)) return '0:00';
    
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = Math.floor(time % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  const getProgress = useCallback((): number => {
    if (state.duration === 0) return 0;
    return (state.currentTime / state.duration) * 100;
  }, [state.currentTime, state.duration]);

  return {
    ...state,
    play,
    pause,
    stop,
    seek,
    setVolume,
    setPlaybackRate,
    toggleMute,
    isMuted,
    audioRef,
    formatTime,
    getProgress,
  };
};

// Hook for audio visualization (optional)
export const useAudioAnalyser = (audioRef: React.RefObject<HTMLAudioElement>) => {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [dataArray, setDataArray] = useState<Uint8Array | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyserNode = audioContext.createAnalyser();
    const source = audioContext.createMediaElementSource(audio);
    
    source.connect(analyserNode);
    analyserNode.connect(audioContext.destination);
    
    analyserNode.fftSize = 256;
    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    setAnalyser(analyserNode);
    setDataArray(dataArray);

    return () => {
      audioContext.close();
    };
  }, [audioRef]);

  const getFrequencyData = useCallback(() => {
    if (!analyser || !dataArray) return null;
    
    analyser.getByteFrequencyData(dataArray);
    return Array.from(dataArray);
  }, [analyser, dataArray]);

  return { getFrequencyData };
};

// Hook for multiple audio sources
export const useAudioPlaylist = (sources: string[]) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playlist] = useState(sources);

  const audioHook = useAudio(playlist[currentIndex], {
    onEnded: () => {
      if (currentIndex < playlist.length - 1) {
        setCurrentIndex(prev => prev + 1);
      }
    }
  });

  const next = useCallback(() => {
    if (currentIndex < playlist.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex, playlist.length]);

  const previous = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex]);

  const playTrack = useCallback((index: number) => {
    if (index >= 0 && index < playlist.length) {
      setCurrentIndex(index);
    }
  }, [playlist.length]);

  return {
    ...audioHook,
    currentIndex,
    currentTrack: playlist[currentIndex],
    totalTracks: playlist.length,
    next,
    previous,
    playTrack,
    hasNext: currentIndex < playlist.length - 1,
    hasPrevious: currentIndex > 0,
  };
};
