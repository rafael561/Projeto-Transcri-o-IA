import { create } from 'zustand';
import type { UploadFile } from '@/types';

interface UploadState {
  // Upload state
  files: UploadFile[];
  uploading: boolean;
  dragActive: boolean;
  
  // Progress tracking
  totalProgress: number;
  completedUploads: number;
  failedUploads: number;
  
  // Upload history
  recentUploads: Array<{
    id: string;
    fileName: string;
    uploadDate: string;
    status: 'success' | 'error';
    reuniaoId?: number;
    error?: string;
  }>;
  
  // Actions
  addFiles: (files: UploadFile[]) => void;
  removeFile: (index: number) => void;
  clearFiles: () => void;
  updateFileProgress: (index: number, progress: number) => void;
  updateFileStatus: (index: number, status: UploadFile['status'], error?: string, reuniaoId?: number) => void;
  setUploading: (uploading: boolean) => void;
  setDragActive: (active: boolean) => void;
  addToHistory: (upload: any) => void;
  clearHistory: () => void;
  reset: () => void;
}

export const useUploadStore = create<UploadState>((set, get) => ({
  // Initial state
  files: [],
  uploading: false,
  dragActive: false,
  totalProgress: 0,
  completedUploads: 0,
  failedUploads: 0,
  recentUploads: [],

  // Actions
  addFiles: (newFiles: UploadFile[]) => 
    set(state => ({ 
      files: [...state.files, ...newFiles] 
    })),

  removeFile: (index: number) => 
    set(state => ({ 
      files: state.files.filter((_, i) => i !== index) 
    })),

  clearFiles: () => 
    set({ 
      files: [], 
      totalProgress: 0, 
      completedUploads: 0, 
      failedUploads: 0 
    }),

  updateFileProgress: (index: number, progress: number) => 
    set(state => {
      const newFiles = [...state.files];
      if (newFiles[index]) {
        newFiles[index].progresso = progress;
      }
      
      // Calculate total progress
      const totalProgress = newFiles.length > 0 
        ? newFiles.reduce((sum, file) => sum + file.progresso, 0) / newFiles.length
        : 0;
      
      return { files: newFiles, totalProgress };
    }),

  updateFileStatus: (index: number, status: UploadFile['status'], error?: string, reuniaoId?: number) => 
    set(state => {
      const newFiles = [...state.files];
      if (newFiles[index]) {
        newFiles[index].status = status;
        newFiles[index].erro = error;
        newFiles[index].reuniaoId = reuniaoId;
        
        if (status === 'concluido') {
          newFiles[index].progresso = 100;
        }
      }
      
      // Update counters
      const completedUploads = newFiles.filter(f => f.status === 'concluido').length;
      const failedUploads = newFiles.filter(f => f.status === 'erro').length;
      
      return { 
        files: newFiles, 
        completedUploads, 
        failedUploads 
      };
    }),

  setUploading: (uploading: boolean) => 
    set({ uploading }),

  setDragActive: (dragActive: boolean) => 
    set({ dragActive }),

  addToHistory: (upload: any) => 
    set(state => ({
      recentUploads: [
        {
          id: Date.now().toString(),
          fileName: upload.fileName,
          uploadDate: new Date().toISOString(),
          status: upload.status,
          reuniaoId: upload.reuniaoId,
          error: upload.error,
        },
        ...state.recentUploads.slice(0, 49), // Keep only last 50
      ]
    })),

  clearHistory: () => 
    set({ recentUploads: [] }),

  reset: () => 
    set({
      files: [],
      uploading: false,
      dragActive: false,
      totalProgress: 0,
      completedUploads: 0,
      failedUploads: 0,
    }),
}));

// Selectors
export const useUploadFiles = () => useUploadStore(state => state.files);
export const useUploadProgress = () => useUploadStore(state => ({
  totalProgress: state.totalProgress,
  completedUploads: state.completedUploads,
  failedUploads: state.failedUploads,
  uploading: state.uploading,
}));
export const useUploadHistory = () => useUploadStore(state => state.recentUploads);
export const useUploadStats = () => useUploadStore(state => {
  const { files } = state;
  return {
    total: files.length,
    pending: files.filter(f => f.status === 'pendente').length,
    uploading: files.filter(f => f.status === 'uploading').length,
    completed: files.filter(f => f.status === 'concluido').length,
    failed: files.filter(f => f.status === 'erro').length,
  };
});
