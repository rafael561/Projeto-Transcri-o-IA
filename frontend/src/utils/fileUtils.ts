import { UPLOAD_CONFIG } from '@/lib/constants';

/**
 * Valida se arquivo tem extensão permitida
 */
export const isValidFileExtension = (filename: string): boolean => {
  const extension = getFileExtension(filename);
  return UPLOAD_CONFIG.ALLOWED_EXTENSIONS.includes(extension);
};

/**
 * Valida se arquivo tem tipo MIME permitido
 */
export const isValidFileType = (file: File): boolean => {
  return UPLOAD_CONFIG.ALLOWED_TYPES.includes(file.type);
};

/**
 * Valida tamanho do arquivo
 */
export const isValidFileSize = (file: File): boolean => {
  return file.size <= UPLOAD_CONFIG.MAX_SIZE;
};

/**
 * Obtém extensão do arquivo
 */
export const getFileExtension = (filename: string): string => {
  return '.' + filename.split('.').pop()?.toLowerCase() || '';
};

/**
 * Obtém nome do arquivo sem extensão
 */
export const getFileNameWithoutExtension = (filename: string): string => {
  return filename.substring(0, filename.lastIndexOf('.')) || filename;
};

/**
 * Valida arquivo completo
 */
export const validateFile = (file: File): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!file) {
    errors.push('Nenhum arquivo selecionado');
    return { valid: false, errors };
  }

  if (!isValidFileSize(file)) {
    errors.push(`Arquivo muito grande. Máximo: ${formatFileSize(UPLOAD_CONFIG.MAX_SIZE)}`);
  }

  if (!isValidFileType(file)) {
    errors.push('Tipo de arquivo não suportado');
  }

  if (!isValidFileExtension(file.name)) {
    errors.push('Extensão de arquivo não permitida');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Formata tamanho de arquivo
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

/**
 * Obtém ícone baseado no tipo de arquivo
 */
export const getFileIcon = (filename: string): string => {
  const extension = getFileExtension(filename).toLowerCase();
  
  const audioExtensions = ['.mp3', '.wav', '.m4a', '.ogg', '.flac', '.aac'];
  const videoExtensions = ['.mp4', '.avi', '.mov', '.mkv', '.wmv', '.webm'];
  
  if (audioExtensions.includes(extension)) {
    return '🎵';
  } else if (videoExtensions.includes(extension)) {
    return '🎬';
  }
  
  return '📄';
};

/**
 * Cria URL temporária para arquivo
 */
export const createFileURL = (file: File): string => {
  return URL.createObjectURL(file);
};

/**
 * Revoga URL temporária de arquivo
 */
export const revokeFileURL = (url: string): void => {
  URL.revokeObjectURL(url);
};

/**
 * Lê arquivo como ArrayBuffer
 */
export const readFileAsArrayBuffer = (file: File): Promise<ArrayBuffer> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Lê arquivo como Data URL
 */
export const readFileAsDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
};

/**
 * Faz download de blob como arquivo
 */
export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Converte File para base64
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // Remove data:type;base64,
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
};
