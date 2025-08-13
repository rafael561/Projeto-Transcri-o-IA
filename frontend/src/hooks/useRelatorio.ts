import { useState } from 'react';
import { useApi } from './useApi';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { downloadBlob } from '@/utils/fileUtils';
import type { Relatorio, RelatorioResponse, ExportResponse } from '@/types';

export function useRelatorio(reuniaoId?: number) {
  const [relatorio, setRelatorio] = useState<Relatorio | null>(null);

  // API para gerar relatório
  const gerarApi = useApi(
    async (forceRegenerate = false) => api.relatorio.gerar(reuniaoId!, forceRegenerate),
    {
      onSuccess: (response: RelatorioResponse) => {
        setRelatorio(response.relatorio);
        toast.success('Relatório gerado com sucesso!');
      },
      onError: (error) => {
        toast.error(`Erro ao gerar relatório: ${error}`);
      }
    }
  );

  // API para buscar relatório existente
  const buscarApi = useApi(
    async () => api.relatorio.buscar(reuniaoId!),
    {
      onSuccess: (response: RelatorioResponse) => {
        if (response.encontrado) {
          setRelatorio(response.relatorio);
        }
      }
    }
  );

  // API para exportar PDF
  const exportarPdfApi = useApi(
    async () => api.relatorio.exportarPDF(reuniaoId!),
    {
      onSuccess: (response: ExportResponse) => {
        toast.success('PDF gerado com sucesso!');
      },
      onError: (error) => {
        toast.error(`Erro ao exportar PDF: ${error}`);
      }
    }
  );

  // API para download PDF
  const downloadPdfApi = useApi(
    async () => api.relatorio.downloadPDF(reuniaoId!),
    {
      onSuccess: (blob: Blob) => {
        downloadBlob(blob, `relatorio-furps-${reuniaoId}.pdf`);
        toast.success('PDF baixado com sucesso!');
      },
      onError: (error) => {
        toast.error(`Erro ao baixar PDF: ${error}`);
      }
    }
  );

  // API para exportar JSON
  const exportarJsonApi = useApi(
    async () => api.relatorio.exportarJSON
