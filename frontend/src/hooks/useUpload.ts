import { useState, useRef } from 'react';
import { useApi } from './useApi';
import { api } from '@/lib/api';
import { validateFile } from '@/utils/fileUtils';
import toast from 'react-hot-toast';
import type { UploadFile, UploadRequest, UploadResponse } from '@/types';

export function useUpload() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadApi = useApi(
    async (file: File, data: UploadRequest) => api.audio.upload(file, data),
    {
      onSuccess: (response: UploadResponse) => {
        toast.success('Arquivo enviado com sucesso!');
        updateFileStatus(response.reuniaoId, 'concluido');
      },
      onError: (error) => {
        toast.error(`Erro no upload: ${error}`);
        updateFileStatus(null, 'erro', error);
      }
    }
  );

  const validationApi = useApi(
    async (file: File) => api.audio.validar(file),
    {
      onError: (error) => {
        toast.error(`Erro na validação: ${error}`);
      }
    }
  );

  // Adicionar arquivos
  const addFiles = (newFiles: File[]) => {
    const uploadFiles: UploadFile[] = newFiles.map(file => {
      const validation = validateFile(file);
      
      return {
        file,
        nome: file.name,
        tamanho: file.size,
        tipo: file.type,
        progresso: 0,
        status: validation.valid ? 'pendente' : 'erro',
        erro: validation.valid ? undefined : validation.errors.join(', '),
      };
    });

    setFiles(prev => [...prev, ...uploadFiles]);
  };

  // Remover arquivo
  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Limpar todos os arquivos
  const clearFiles = () => {
    setFiles([]);
  };

  // Atualizar status do arquivo
  const updateFileStatus = (
    reuniaoId: number | null, 
    status: UploadFile['status'], 
    erro?: string
  ) => {
    setFiles(prev => prev.map(file => {
      if (file.status === 'uploading') {
        return {
          ...file,
          status,
          erro,
          reuniaoId: reuniaoId || undefined,
          progresso: status === 'concluido' ? 100 : file.progresso,
        };
      }
      return file;
    }));
  };

  // Fazer upload de um arquivo
  const uploadFile = async (index: number, uploadData: UploadRequest) => {
    const file = files[index];
    if (!file || file.status !== 'pendente') return;

    // Atualizar status para uploading
    setFiles(prev => prev.map((f, i) => 
      i === index ? { ...f, status: 'uploading' as const, progresso: 0 } : f
    ));

    try {
      const response = await uploadApi.execute(file.file, uploadData);
      return response;
    } catch (error) {
      // Erro já é tratado no onError do useApi
      throw error;
    }
  };

  // Fazer upload de todos os arquivos válidos
  const uploadAllFiles = async (uploadData: UploadRequest) => {
    const validFiles = files.filter(f => f.status === 'pendente');
    const results = [];

    for (let i = 0; i < files.length; i++) {
      if (files[i].status === 'pendente') {
        try {
          const result = await uploadFile(i, uploadData);
          results.push(result);
        } catch (error) {
          console.error(`Erro ao fazer upload do arquivo ${i}:`, error);
        }
      }
    }

    return results;
  };

  // Validar arquivo individualmente
  const validateSingleFile = async (index: number) => {
    const file = files[index];
    if (!file) return;

    try {
      const validation = await validationApi.execute(file.file);
      
      setFiles(prev => prev.map((f, i) => 
        i === index ? {
          ...f,
          status: validation.valido ? 'pendente' as const : 'erro' as const,
          erro: validation.valido ? undefined : validation.erro,
        } : f
      ));
      
      return validation;
    } catch (error) {
      setFiles(prev => prev.map((f, i) => 
        i === index ? {
          ...f,
          status: 'erro' as const,
          erro: getApiErrorMessage(error),
        } : f
      ));
    }
  };

  // Handlers para drag and drop
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      addFiles(droppedFiles);
    }
  };

  // Handler para input de arquivo
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      addFiles(selectedFiles);
    }
    
    // Limpar input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Abrir seletor de arquivos
  const openFileSelector = () => {
    fileInputRef.current?.click();
  };

  // Estatísticas dos arquivos
  const stats = {
    total: files.length,
    pendentes: files.filter(f => f.status === 'pendente').length,
    uploading: files.filter(f => f.status === 'uploading').length,
    concluidos: files.filter(f => f.status === 'concluido').length,
    erros: files.filter(f => f.status === 'erro').length,
  };

  return {
    // Estado
    files,
    dragActive,
    uploading: uploadApi.loading,
    validating: validationApi.loading,
    
    // Estatísticas
    stats,
    
    // Ações
    addFiles,
    removeFile,
    clearFiles,
    uploadFile,
    uploadAllFiles,
    validateSingleFile,
    
    // Handlers
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleFileInput,
    openFileSelector,
    
    // Refs
    fileInputRef,
  };
}

function getApiErrorMessage(error: any): string {
  // Esta função deveria estar importada de utils/apiUtils
  return error?.message || 'Erro desconhecido';
}
