'use client';

import React from 'react';
import { Layout } from '@/components/layout/Layout';
import { HistoricoList } from '@/components/historico/HistoricoList';
import { HistoricoFilters } from '@/components/historico/HistoricoFilters';
import { Card, CardContent } from '@/components/ui/Card';
import { useHistorico } from '@/hooks/useHistorico';
import { History, Calendar, Users, FileText, BarChart3 } from 'lucide-react';

export default function HistoricoPage() {
  const {
    reunioes,
    filtros,
    updateFiltros,
    limparFiltros,
    buscando,
    hasResults,
    totalResults,
    currentPage,
    totalPages,
    irParaPagina,
    isFirstPage,
    isLastPage,
  } = useHistorico();

  const handleViewTranscricao = (reuniao: any) => {
    window.location.href = `/transcricao/${reuniao.id}`;
  };

  const handleViewAnalise = (reuniao: any) => {
    window.location.href = `/analise/${reuniao.id}`;
  };

  const handleViewRelatorio = (reuniao: any) => {
    window.location.href = `/relatorio/${reuniao.id}`;
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Histórico de Reuniões</h1>
          <p className="text-gray-600 mt-2">
            Visualize e gerencie todas as suas reuniões processadas
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <History className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{totalResults}</div>
              <div className="text-sm text-gray-500">Total de Reuniões</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <FileText className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {reunioes.filter(r => r.statusTranscricao === 'CONCLUIDA').length}
              </div>
              <div className="text-sm text-gray-500">Transcrições Concluídas</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <BarChart3 className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {reunioes.filter(r => r.statusAnalise === 'CONCLUIDA').length}
              </div>
              <div className="text-sm text-gray-500">Análises Concluídas</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Calendar className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {reunioes.filter(r => {
                  const hoje = new Date();
                  const reuniaoData = new Date(r.dataReuniao);
                  const diffDays = Math.ceil((hoje.getTime() - reuniaoData.getTime()) / (1000 * 3600 * 24));
                  return diffDays <= 30;
                }).length}
              </div>
              <div className="text-sm text-gray-500">Últimos 30 Dias</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <HistoricoFilters
          filtros={filtros}
          onFiltrosChange={updateFiltros}
          onLimparFiltros={limparFiltros}
        />

        {/* Results */}
        <div className="space-y-4">
          {/* Results header */}
          {hasResults && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                {totalResults} reuniões encontradas
              </p>
              <div className="text-sm text-gray-500">
                Página {currentPage + 1} de {totalPages}
              </div>
            </div>
          )}

          {/* Meeting list */}
          <HistoricoList
            reunioes={reunioes}
            loading={buscando}
            onViewTranscricao={handleViewTranscricao}
            onViewAnalise={handleViewAnalise}
            onViewRelatorio={handleViewRelatorio}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => irParaPagina(currentPage - 1)}
                    disabled={isFirstPage || buscando}
                    className="px-3 py-1 text-sm border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Anterior
                  </button>

                  {/* Page numbers */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i;
                    } else if (currentPage < 3) {
                      pageNum = i;
                    } else if (currentPage > totalPages - 4) {
                      pageNum = totalPages - 5 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => irParaPagina(pageNum)}
                        disabled={buscando}
                        className={`px-3 py-1 text-sm border rounded hover:bg-gray-50 ${
                          currentPage === pageNum 
                            ? 'bg-primary-600 text-white border-primary-600' 
                            : ''
                        }`}
                      >
                        {pageNum + 1}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => irParaPagina(currentPage + 1)}
                    disabled={isLastPage || buscando}
                    className="px-3 py-1 text-sm border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Próxima
                  </button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
