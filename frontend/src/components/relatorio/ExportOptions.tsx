'use client';

import React, { useState } from 'react';
import { Download, FileText, Database, Share, Mail, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { formatFileSize } from '@/utils/fileUtils';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import type { Relatorio } from '@/types';

interface ExportOptionsProps {
  relatorio: Relatorio;
  onExportPDF?: () => void;
  onExportJSON?: () => void;
  className?: string;
}

export const ExportOptions: React.FC<ExportOptionsProps> = ({
  relatorio,
  onExportPDF,
  onExportJSON,
  className,
}) => {
  const [emailRecipients, setEmailRecipients] = useState('');
  const [isSharing, setIsSharing] = useState(false);

  const handleShareByEmail = async () => {
    if (!emailRecipients.trim()) {
      toast.error('Digite pelo menos um email para compartilhar');
      return;
    }

    setIsSharing(true);
    try {
      // Simulate email sharing
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success('Relatório compartilhado por email com sucesso!');
      setEmailRecipients('');
    } catch (error) {
      toast.error('Erro ao compartilhar relatório');
    } finally {
      setIsSharing(false);
    }
  };

  const handleScheduleEmail = () => {
    toast.info('Funcionalidade de agendamento será implementada em breve');
  };

  const generateShareableLink = () => {
    const link = `${window.location.origin}/relatorio/${relatorio.reuniaoId}`;
    navigator.clipboard.writeText(link);
    toast.success('Link copiado para área de transferência');
  };

  const exportFormats = [
    {
      id: 'pdf',
      name: 'PDF',
      description: 'Documento formatado para impressão e compartilhamento',
      icon: FileText,
      size: '~2.5 MB',
      onClick: onExportPDF,
      color: 'text-red-600 bg-red-50 border-red-200',
    },
    {
      id: 'json',
      name: 'JSON',
      description: 'Dados estruturados para integração e processamento',
      icon: Database,
      size: '~150 KB',
      onClick: onExportJSON,
      color: 'text-blue-600 bg-blue-50 border-blue-200',
    },
  ];

  return (
    <div className={cn('space-y-6', className)}>
      {/* Export Formats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-primary-600" />
            Formatos de Exportação
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exportFormats.map((format) => {
              const Icon = format.icon;
              
              return (
                <div
                  key={format.id}
                  className={cn(
                    'p-6 border rounded-lg transition-all hover:shadow-md',
                    format.color
                  )}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Icon className="h-8 w-8" />
                      <div>
                        <h4 className="font-semibold text-lg">{format.name}</h4>
                        <Badge variant="outline" className="mt-1">
                          {format.size}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-sm mb-4 opacity-90">
                    {format.description}
                  </p>

                  <Button
                    onClick={format.onClick}
                    disabled={!format.onClick}
                    className="w-full"
                    variant={format.id === 'pdf' ? 'default' : 'outline'}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Baixar {format.name}
                  </Button>

                  {/* Format specific features */}
                  <div className="mt-3 text-xs opacity-75">
                    {format.id === 'pdf' && (
                      <div className="space-y-1">
                        <p>✓ Formatação profissional</p>
                        <p>✓ Pronto para impressão</p>
                        <p>✓ Gráficos e tabelas</p>
                      </div>
                    )}
                    {format.id === 'json' && (
                      <div className="space-y-1">
                        <p>✓ Dados estruturados</p>
                        <p>✓ API friendly</p>
                        <p>✓ Processamento automático</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Sharing Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share className="h-5 w-5 text-green-600" />
            Opções de Compartilhamento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Email sharing */}
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <Mail className="h-5 w-5 text-blue-600" />
                <h5 className="font-medium text-gray-900">Compartilhar por Email</h5>
              </div>
              
              <div className="space-y-3">
                <Input
                  placeholder="email1@exemplo.com, email2@exemplo.com"
                  value={emailRecipients}
                  onChange={(e) => setEmailRecipients(e.target.value)}
                  label="Destinatários"
                  helpText="Separe múltiplos emails com vírgula"
                />
                
                <div className="flex gap-2">
                  <Button
                    onClick={handleShareByEmail}
                    disabled={isSharing}
                    loading={isSharing}
                    className="flex-1"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Enviar Agora
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={handleScheduleEmail}
                    disabled={isSharing}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Agendar
                  </Button>
                </div>
              </div>
            </div>

            {/* Link sharing */}
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <Share className="h-5 w-5 text-green-600" />
                <h5 className="font-medium text-gray-900">Link de Compartilhamento</h5>
              </div>
              
              <p className="text-sm text-gray-600 mb-3">
                Gere um link para visualização online do relatório
              </p>
              
              <Button
                variant="outline"
                onClick={generateShareableLink}
                className="w-full"
              >
                <Share className="h-4 w-4 mr-2" />
                Gerar Link Compartilhável
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Information */}
      <Card>
        <CardHeader>
          <CardTitle>Informações do Relatório</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Reunião</p>
                <p className="font-medium">{relatorio.tituloReuniao}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Data da Reunião</p>
                <p className="font-medium">{formatDate(relatorio.dataReuniao)}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Participantes</p>
                <p className="font-medium">{relatorio.participantes.length}</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Gerado em</p>
                <p className="font-medium">{formatDate(relatorio.metadados.dataGeracao)}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Versão</p>
                <p className="font-medium">v{relatorio.metadados.versao}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Tempo de Processamento</p>
                <p className="font-medium">
                  {relatorio.metadados.tempoProcessamentoTotal 
                    ? `${Math.round(relatorio.metadados.tempoProcessamentoTotal / 1000)}s`
                    : 'N/A'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* APIs used */}
          {(relatorio.metadados.apiTranscricao || relatorio.metadados.apiAnalise) && (
            <div className="mt-4 pt-4 border-t">
              <h5 className="font-medium text-gray-900 mb-2">APIs Utilizadas</h5>
              <div className="flex gap-2">
                {relatorio.metadados.apiTranscricao && (
                  <Badge variant="info">
                    Transcrição: {relatorio.metadados.apiTranscricao}
                  </Badge>
                )}
                {relatorio.metadados.apiAnalise && (
                  <Badge variant="info">
                    Análise: {relatorio.metadados.apiAnalise}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Export History */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Exportações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Download className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-2 text-sm text-gray-500">
              Histórico de exportações será exibido aqui
            </p>
            <p className="text-xs text-gray-400">
              Funcionalidade em desenvolvimento
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
