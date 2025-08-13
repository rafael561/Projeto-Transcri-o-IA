'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useApi } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';
import { api } from '@/lib/api';
import { formatDate, formatRelativeTime } from '@/utils/formatters';
import { 
  BarChart3, 
  Search, 
  Filter, 
  Brain,
  AlertTriangle,
  Target,
  CheckCircle,
  Eye,
  TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AnalisePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(0);
  
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const analisesApi = useApi(
    async () => api.historico.buscar({
      palavraChave: debouncedSearchTerm || undefined,
      statusAnalise: statusFilter || undefined,
      pagina: currentPage,
      tamanho: 20,
    }),
    {
      onError: (error) => {
        toast.error(`Erro ao carregar análises: ${error}`);
      }
    }
  );

  // Recarregar quando filtros mudarem
  useEffect(() => {
    analisesApi.execute();
  }, [debouncedSearchTerm, statusFilter, currentPage]);

  const handleViewAnalise = (reuniao: any) => {
    window.location.href = `/analise/${reuniao.id}`;
  };

  const handleIniciarAnalise = async (reuniaoId: number) => {
    try {
      await api.analise.completa(reuniaoId);
      toast.success('Análise iniciada com sucesso!');
      analisesApi.execute(); // Refresh list
    } catch (error) {
      toast.error('Erro ao iniciar análise');
    }
  };

  const reunioes = analisesApi.data?.content?.filter((r: any) => 
    r.statusTranscricao === 'CONCLUIDA'
  ) || [];
  const pagination = analisesApi.data?.pageable;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Análises Inteligentes</h1>
            <p className="text-gray-600">
              Análise automática de reuniões com IA para identificação de riscos, oportunidades e decisões
            </p>
          </div>
          <Link href="/upload">
            <Button>
              <Brain className="h-4 w-4 mr-2" />
              Nova Análise
            </Button>
          </Link>
        </div>

        {/* AI Info Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Brain className="h-6 w-6 text-purple-600" />
              <h3 className="text-lg font-medium text-gray-900">
                Powered by DeepSeek AI
              </h3>
              <Badge variant="info">IA Avançada</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <span>Identificação de Riscos</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-green-500" />
                <span>Detecção de Oportunidades</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-500" />
                <span>Extração de Decisões</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-purple-500" />
                <span>Análise de Sentimentos</span>
              </div>
            </div>
          </CardContent>
        </Card>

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
                  placeholder="Buscar análises..."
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
                    {reunioes.length}
                  </p>
                  <p className="text-sm text-gray-500">Reuniões Elegíveis</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {reunioes.filter((r: any) => r.statusAnalise === 'CONCLUIDA').length}
                  </p>
                  <p className="text-sm text-gray-500">Análises Concluídas</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {reunioes.filter((r: any) => r.statusAnalise === 'EM_PROCESSAMENTO').length}
                  </p>
                  <p className="text-sm text-gray-500">Em Processamento</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-yellow-600">
                    {reunioes.filter((r: any) => r.statusAnalise === 'PENDENTE').length}
                  </p>
                  <p className="text-sm text-gray-500">Pendentes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Analyses List */}
        <div className="space-y-4">
          {analisesApi.loading ? (
            [...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="animate-pulse">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : reunioes.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Brain className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">
                  Nenhuma análise encontrada
                </h3>
                <p className="mt-1 text-gray-500">
                  Faça upload de um arquivo e complete a transcrição para iniciar análises.
                </p>
                <div className="mt-6">
                  <Link href="/upload">
                    <Button>Fazer Upload</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            reunioes.map((reuniao: any) => (
              <Card key={reuniao.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-medium text-gray-900 truncate">
                          {reuniao.titulo}
                        </h3>
                        <Badge status={reuniao.statusAnalise}>
                          {reuniao.statusAnalise}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-6 text-sm text-gray-500 mb-4">
                        <span>{formatDate(reuniao.dataReuniao)}</span>
                        <span>{reuniao.duracao} minutos</span>
                        {reuniao.participantes && (
                          <span>{reuniao.participantes.length} participantes</span>
                        )}
                      </div>

                      <div className="text-xs text-gray-400">
                        Transcrição concluída {formatRelativeTime(reuniao.dataAtualizacao || '')}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      {reuniao.statusAnalise === 'CONCLUIDA' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewAnalise(reuniao)}
                          title="Ver Análise"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      )}

                      {reuniao.statusAnalise === 'PENDENTE' && (
                        <Button
                          size="sm"
                          onClick={() => handleIniciarAnalise(reuniao.id)}
                          title="Iniciar Análise"
                        >
                          <Brain className="h-4 w-4 mr-2" />
                          Analisar
                        </Button>
                      )}

                      {reuniao.statusAnalise === 'EM_PROCESSAMENTO' && (
                        <div className="flex items-center gap-2 text-sm text-blue-600">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          Processando...
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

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
