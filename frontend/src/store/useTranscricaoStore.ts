import { create } from 'zustand';
import type { Transcricao, SegmentoTranscricao, ParticipanteInfo } from '@/types';

interface TranscricaoJob {
  reuniaoId: number;
  jobId: string;
  status: string;
  startTime: string;
  lastUpdate: string;
}

interface TranscricaoState {
  // Current transcription
  currentTranscricao: Transcricao | null;
  currentReuniaoId: number | null;
  
  // Job tracking
  activeJobs: TranscricaoJob[];
  
  // Cache de transcrições
  transcricoesCache: Record<number, Transcricao>;
  
  // UI state
  searchTerm: string;
  filteredSegments: SegmentoTranscricao[];
  selectedSpeaker: string | null;
  showTimestamps: boolean;
  
  // Actions
  setCurrentTranscricao: (transcricao: Transcricao, reuniaoId: number) => void;
  clearCurrentTranscricao: () => void;
  addToCache: (reuniaoId: number, transcricao: Transcricao) => void;
  getFromCache: (reuniaoId: number) => Transcricao | null;
  
  // Job management
  addJob: (job: Omit<TranscricaoJob, 'startTime' | 'lastUpdate'>) => void;
  updateJobStatus: (jobId: string, status: string) => void;
  removeJob: (jobId: string) => void;
  getJobByReuniaoId: (reuniaoId: number) => TranscricaoJob | null;
  
  // Search and filter
  setSearchTerm: (term: string) => void;
  setSelectedSpeaker: (speaker: string | null) => void;
  setShowTimestamps: (show: boolean) => void;
  filterSegments: () => void;
  
  // Clear cache
  clearCache: () => void;
  removeFromCache: (reuniaoId: number) => void;
}

export const useTranscricaoStore = create<TranscricaoState>((set, get) => ({
  // Initial state
  currentTranscricao: null,
  currentReuniaoId: null,
  activeJobs: [],
  transcricoesCache: {},
  searchTerm: '',
  filteredSegments: [],
  selectedSpeaker: null,
  showTimestamps: true,

  // Actions
  setCurrentTranscricao: (transcricao: Transcricao, reuniaoId: number) => {
    set({ 
      currentTranscricao: transcricao, 
      currentReuniaoId: reuniaoId,
      filteredSegments: transcricao.segmentos || [],
    });
    
    // Add to cache
    get().addToCache(reuniaoId, transcricao);
    
    // Filter segments if there are active filters
    get().filterSegments();
  },

  clearCurrentTranscricao: () => 
    set({ 
      currentTranscricao: null, 
      currentReuniaoId: null,
      filteredSegments: [],
      searchTerm: '',
      selectedSpeaker: null,
    }),

  addToCache: (reuniaoId: number, transcricao: Transcricao) => 
    set(state => ({
      transcricoesCache: {
        ...state.transcricoesCache,
        [reuniaoId]: transcricao,
      }
    })),

  getFromCache: (reuniaoId: number) => {
    const cache = get().transcricoesCache;
    return cache[reuniaoId] || null;
  },

  // Job management
  addJob: (job: Omit<TranscricaoJob, 'startTime' | 'lastUpdate'>) => {
    const now = new Date().toISOString();
    set(state => ({
      activeJobs: [
        ...state.activeJobs.filter(j => j.reuniaoId !== job.reuniaoId),
        {
          ...job,
          startTime: now,
          lastUpdate: now,
        }
      ]
    }));
  },

  updateJobStatus: (jobId: string, status: string) => 
    set(state => ({
      activeJobs: state.activeJobs.map(job =>
        job.jobId === jobId
          ? { ...job, status, lastUpdate: new Date().toISOString() }
          : job
      )
    })),

  removeJob: (jobId: string) => 
    set(state => ({
      activeJobs: state.activeJobs.filter(job => job.jobId !== jobId)
    })),

  getJobByReuniaoId: (reuniaoId: number) => {
    const jobs = get().activeJobs;
    return jobs.find(job => job.reuniaoId === reuniaoId) || null;
  },

  // Search and filter
  setSearchTerm: (term: string) => {
    set({ searchTerm: term });
    get().filterSegments();
  },

  setSelectedSpeaker: (speaker: string | null) => {
    set({ selectedSpeaker: speaker });
    get().filterSegments();
  },

  setShowTimestamps: (show: boolean) => 
    set({ showTimestamps: show }),

  filterSegments: () => {
    const { currentTranscricao, searchTerm, selectedSpeaker } = get();
    
    if (!currentTranscricao?.segmentos) {
      set({ filteredSegments: [] });
      return;
    }

    let filtered = currentTranscricao.segmentos;

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(segment =>
        segment.texto.toLowerCase().includes(term)
      );
    }

    // Filter by speaker
    if (selectedSpeaker) {
      filtered = filtered.filter(segment =>
        segment.speaker === selectedSpeaker
      );
    }

    set({ filteredSegments: filtered });
  },

  // Cache management
  clearCache: () => 
    set({ transcricoesCache: {} }),

  removeFromCache: (reuniaoId: number) => 
    set(state => {
      const newCache = { ...state.transcricoesCache };
      delete newCache[reuniaoId];
      return { transcricoesCache: newCache };
    }),
}));

// Selectors
export const useCurrentTranscricao = () => useTranscricaoStore(state => ({
  transcricao: state.currentTranscricao,
  reuniaoId: state.currentReuniaoId,
}));

export const useTranscricaoSegments = () => useTranscricaoStore(state => ({
  segments: state.filteredSegments,
  searchTerm: state.searchTerm,
  selectedSpeaker: state.selectedSpeaker,
  showTimestamps: state.showTimestamps,
}));

export const useTranscricaoJobs = () => useTranscricaoStore(state => state.activeJobs);

export const useTranscricaoSpeakers = () => useTranscricaoStore(state => {
  const { currentTranscricao } = state;
  if (!currentTranscricao?.segmentos) return [];
  
  const speakers = new Set<string>();
  currentTranscricao.segmentos.forEach(segment => {
    if (segment.speaker) speakers.add(segment.speaker);
  });
  
  return Array.from(speakers).sort();
});

export const useTranscricaoStats = () => useTranscricaoStore(state => {
  const { currentTranscricao } = state;
  if (!currentTranscricao) return null;
  
  const segmentos = currentTranscricao.segmentos || [];
  const participantes = currentTranscricao.participantesDetectados || [];
  
  return {
    totalSegmentos: segmentos.length,
    totalParticipantes: participantes.length,
    duracaoTotal: currentTranscricao.metadados?.duracaoAudio || 0,
    totalPalavras: currentTranscricao.metadados?.totalPalavras || 0,
    precisao: currentTranscricao.metadados?.precisaoGeral || 0,
  };
});
