import { downloadBlob } from './fileUtils';

/**
 * Exporta dados como arquivo JSON
 */
export const exportToJSON = (data: any, filename: string): void => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  downloadBlob(blob, `${filename}.json`);
};

/**
 * Exporta dados como arquivo CSV
 */
export const exportToCSV = (data: any[], filename: string, headers?: string[]): void => {
  if (!data.length) return;
  
  const csvHeaders = headers || Object.keys(data[0]);
  const csvRows = data.map(row => 
    csvHeaders.map(header => {
      const value = row[header];
      // Escape commas and quotes
      return typeof value === 'string' && (value.includes(',') || value.includes('"'))
        ? `"${value.replace(/"/g, '""')}"`
        : value;
    }).join(',')
  );
  
  const csvContent = [csvHeaders.join(','), ...csvRows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `${filename}.csv`);
};

/**
 * Copia texto para área de transferência
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback para navegadores mais antigos
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    }
  } catch (error) {
    console.error('Erro ao copiar para área de transferência:', error);
    return false;
  }
};

/**
 * Gera timestamp para nomes de arquivo
 */
export const generateTimestamp = (): string => {
  const now = new Date();
  return now.toISOString().replace(/[:.]/g, '-').slice(0, -5);
};

/**
 * Cria nome de arquivo único
 */
export const createUniqueFilename = (baseName: string, extension: string): string => {
  const timestamp = generateTimestamp();
  return `${baseName}_${timestamp}.${extension}`;
};

/**
 * Formata dados para exportação em texto
 */
export const formatDataForExport = (data: any): string => {
  if (typeof data === 'string') {
    return data;
  }
  
  if (typeof data === 'object') {
    return JSON.stringify(data, null, 2);
  }
  
  return String(data);
};

/**
 * Valida dados antes da exportação
 */
export const validateExportData = (data: any): { valid: boolean; error?: string } => {
  if (!data) {
    return { valid: false, error: 'Nenhum dado para exportar' };
  }
  
  if (Array.isArray(data) && data.length === 0) {
    return { valid: false, error: 'Lista vazia' };
  }
  
  if (typeof data === 'object' && Object.keys(data).length === 0) {
    return { valid: false, error: 'Objeto vazio' };
  }
  
  return { valid: true };
};

/**
 * Exporta relatório como texto formatado
 */
export const exportReportAsText = (relatorio: any, filename: string): void => {
  const text = formatReportText(relatorio);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
  downloadBlob(blob, `${filename}.txt`);
};

/**
 * Formata relatório como texto legível
 */
const formatReportText = (relatorio: any): string => {
  const lines: string[] = [];
  
  lines.push('RELATÓRIO DE ANÁLISE FURPS');
  lines.push('='.repeat(50));
  lines.push('');
  
  if (relatorio.tituloReuniao) {
    lines.push(`Reunião: ${relatorio.tituloReuniao}`);
  }
  
  if (relatorio.dataReuniao) {
    lines.push(`Data: ${relatorio.dataReuniao}`);
  }
  
  if (relatorio.duracao) {
    lines.push(`Duração: ${relatorio.duracao} minutos`);
  }
  
  lines.push('');
  lines.push('RESUMO EXECUTIVO');
  lines.push('-'.repeat(20));
  if (relatorio.resumoExecutivo) {
    lines.push(relatorio.resumoExecutivo);
  }
  
  lines.push('');
  
  if (relatorio.furpsAnalise) {
    lines.push('ANÁLISE FURPS');
    lines.push('-'.repeat(20));
    
    Object.entries(relatorio.furpsAnalise).forEach(([secao, dados]: [string, any]) => {
      lines.push('');
      lines.push(`${secao.toUpperCase()}:`);
      if (dados.resumo) {
        lines.push(`  ${dados.resumo}`);
      }
      if (dados.pontosPrincipais && dados.pontosPrincipais.length > 0) {
        lines.push('  Pontos principais:');
        dados.pontosPrincipais.forEach((ponto: string) => {
          lines.push(`    • ${ponto}`);
        });
      }
    });
  }
  
  if (relatorio.conclusoes) {
    lines.push('');
    lines.push('CONCLUSÕES');
    lines.push('-'.repeat(20));
    lines.push(relatorio.conclusoes);
  }
  
  if (relatorio.proximosPassos && relatorio.proximosPassos.length > 0) {
    lines.push('');
    lines.push('PRÓXIMOS PASSOS');
    lines.push('-'.repeat(20));
    relatorio.proximosPassos.forEach((passo: string) => {
      lines.push(`• ${passo}`);
    });
  }
  
  lines.push('');
  lines.push('='.repeat(50));
  lines.push(`Relatório gerado em ${new Date().toLocaleString('pt-BR')}`);
  
  return lines.join('\n');
};
