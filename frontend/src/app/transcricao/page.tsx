'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TranscricaoList } from '@/components/transcricao/TranscricaoList';
import { useApi } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';
import { api } from '@/lib/api';
import { FileText, Search, Filter, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TranscricaoPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(0);
  
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const transcricoesApi = useApi(
    async () => api.transcricao.listar({
      palavraChave: debouncedSearchTerm || undefined,
      statusTranscricao: statusFilter || undefined,
      pagina: currentPage,
      tamanho: 20,
    }),
    {
      onError: (error) => {
        toast.error(`Erro ao carregar transcrições: ${error}`);
      }
    }
  );

  // Recarregar quando filtros mudarem
  useEffect(() => {
    transcricoesApi.execute();
  }, [debouncedSearchTerm, statusFilter, currentPage]);

  const handleViewTranscricao = (transcricao: any) => {
    window.location.href = `/transcricao/${transcricao.reuniaoId}`;
  };

  const handleDownloadTranscricao = async (transcricao: any) => {
    try {
      const response = await api.transcricao.obterTexto(transcricao.reuniaoId, false);
      
      const blob = new Blob([response.texto], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `transcricao-${transcricao.reuniaoId}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('Transcrição baixada com sucesso!');
    } catch (error) {
      toast.error('Erro ao baixar transcrição');
    }
  };

  const transcricoes = transcricoesApi.data?.content || [];
  const pagination = transcricoesApi.data?.pageable;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Transcrições</h1>
            <p className="text-gray-600">
              Gerencie e visualize todas as transcrições processadas
            </p>
          </div>
          <Link href="/upload">
            <Button>
              <FileText className="h-4 w-4 mr-2" />
              Nova Transcrição
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar transcrições..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Todos os status</option>
                <option value="PENDENTE">Pendente</option>
                <option value="EM_PROCESSAMENTO">Em Processamento</option>
                <option value="CONCLUIDA">Concluída</option>
                <option value="ERRO">Erro</option>
              </select>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('');
                    setCurrentPage(0);
                  }}
                >
                  Limpar Filtros
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Statistics */}
        {pagination && (
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {pagination.totalElements}
                  </p>
                  <p className="text-sm text-gray-500">Total</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {transcricoes.filter((t: any) => t.status === 'CONCLUIDA').length}
                  </p>
                  <p className="text-sm text-gray-500">Concluídas</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {transcricoes.filter((t: any) => t.status === 'EM_PROCESSAMENTO').length}
                  </p>
                  <p className="text-sm text-gray-500">Em Processamento</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">
                    {transcricoes.filter((t: any) => t.status === 'ERRO').length}
                  </p>
                  <p className="text-sm text-gray-500">Com Erro</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Transcriptions List */}
        <TranscricaoList
          transcricoes={transcricoes}
          loading={transcricoesApi.loading}
          onView={handleViewTranscricao}
          onDownload={handleDownloadTranscricao}
        />

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Mostrando {pagination.pageNumber * pagination.pageSize + 1} a{' '}
                  {Math.min(
                    (pagination.pageNumber + 1) * pagination.pageSize,
                    pagination.totalElements
                  )}{' '}
                  de {pagination.totalElements} resultados
                </p>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.first}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    Anterior
                  </Button>
                  
                  <span className="px-3 py-1 text-sm text-gray-600">
                    Página {pagination.pageNumber + 1} de {pagination.totalPages}
                  </span>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.last}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
