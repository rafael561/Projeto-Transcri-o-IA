'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Upload, BarChart3, FileText, History, TrendingUp, Users, Clock, Zap } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';

export default function HomePage() {
  const estatisticasApi = useApi(
    async () => api.historico.estatisticas(),
    { immediate: true }
  );

  const estatisticas = estatisticasApi.data?.data?.estatisticas;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Hero Section */}
        <div className="text-center py-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Transcrição & Análise Inteligente
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Transforme suas reuniões em insights acionáveis com tecnologia de IA avançada. 
            Transcreva, analise e gere relatórios profissionais automaticamente.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/upload">
              <Button size="lg" className="gap-2">
                <Upload className="h-5 w-5" />
                Começar Agora
              </Button>
            </Link>
            <Link href="/historico">
              <Button variant="outline" size="lg" className="gap-2">
                <History className="h-5 w-5" />
                Ver Histórico
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard
            icon={Upload}
            title="Upload Inteligente"
            description="Suporte a múltiplos formatos de áudio e vídeo com validação automática"
            href="/upload"
            color="text-blue-600"
          />
          <FeatureCard
            icon={FileText}
            title="Transcrição Precisa"
            description="Transcrição automática com identificação de participantes e timestamps"
            href="/transcricao"
            color="text-green-600"
          />
          <FeatureCard
            icon={BarChart3}
            title="Análise com IA"
            description="Análise de sentimentos, riscos, oportunidades e decisões automáticas"
            href="/analise"
            color="text-purple-600"
          />
          <FeatureCard
            icon={FileText}
            title="Relatórios FURPS"
            description="Relatórios estruturados seguindo metodologia FURPS para análise completa"
            href="/relatorio"
            color="text-orange-600"
          />
        </div>

        {/* Statistics */}
        {estatisticas && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Estatísticas do Sistema
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  icon={FileText}
                  label="Transcrições"
                  value={estatisticas.estatisticas_transcricao?.total_transcricoes || 0}
                  subtitle="Total processadas"
                  color="text-blue-600"
                />
                <StatCard
                  icon={BarChart3}
                  label="Relatórios"
                  value={estatisticas.estatisticas_relatorio?.total_relatorios || 0}
                  subtitle="Relatórios gerados"
                  color="text-green-600"
                />
                <StatCard
                  icon={Clock}
                  label="Tempo Médio"
                  value={Math.round((estatisticas.estatisticas_transcricao?.tempo_processamento_medio || 0) / 1000)}
                  subtitle="Segundos por transcrição"
                  color="text-purple-600"
                  unit="s"
                />
                <StatCard
                  icon={Zap}
                  label="Precisão"
                  value={Math.round((estatisticas.estatisticas_transcricao?.precisao_media || 0) * 100)}
                  subtitle="Precisão média"
                  color="text-orange-600"
                  unit="%"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/upload" className="group">
                <div className="p-6 border rounded-lg hover:shadow-md transition-shadow group-hover:border-primary-300">
                  <Upload className="h-8 w-8 text-primary-600 mb-3" />
                  <h3 className="font-medium text-gray-900 mb-2">Nova Reunião</h3>
                  <p className="text-sm text-gray-600">
                    Faça upload de um arquivo de áudio ou vídeo para iniciar
                  </p>
                </div>
              </Link>

              <Link href="/historico" className="group">
                <div className="p-6 border rounded-lg hover:shadow-md transition-shadow group-hover:border-primary-300">
                  <History className="h-8 w-8 text-primary-600 mb-3" />
                  <h3 className="font-medium text-gray-900 mb-2">Reuniões Recentes</h3>
                  <p className="text-sm text-gray-600">
                    Acesse e gerencie suas reuniões processadas
                  </p>
                </div>
              </Link>

              <Link href="/relatorio" className="group">
                <div className="p-6 border rounded-lg hover:shadow-md transition-shadow group-hover:border-primary-300">
                  <FileText className="h-8 w-8 text-primary-600 mb-3" />
                  <h3 className="font-medium text-gray-900 mb-2">Relatórios</h3>
                  <p className="text-sm text-gray-600">
                    Visualize e exporte relatórios de análise
                  </p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Technology Stack */}
        <Card>
          <CardHeader>
            <CardTitle>Tecnologias Utilizadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">Transkriptor API</Badge>
              <Badge variant="secondary">DeepSeek AI</Badge>
              <Badge variant="secondary">Spring Boot</Badge>
              <Badge variant="secondary">Next.js</Badge>
              <Badge variant="secondary">TypeScript</Badge>
              <Badge variant="secondary">Tailwind CSS</Badge>
              <Badge variant="secondary">PostgreSQL</Badge>
              <Badge variant="secondary">Metodologia FURPS</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

// Feature Card Component
interface FeatureCardProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  href: string;
  color: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ 
  icon: Icon, 
  title, 
  description, 
  href, 
  color 
}) => (
  <Link href={href} className="group">
    <Card className="h-full hover:shadow-lg transition-shadow group-hover:border-primary-200">
      <CardContent className="p-6">
        <Icon className={`h-8 w-8 ${color} mb-4`} />
        <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </CardContent>
    </Card>
  </Link>
);

// Stat Card Component
interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  subtitle: string;
  color: string;
  unit?: string;
}

const StatCard: React.FC<StatCardProps> = ({ 
  icon: Icon, 
  label, 
  value, 
  subtitle, 
  color,
  unit = ''
}) => (
  <div className="text-center">
    <Icon className={`h-8 w-8 ${color} mx-auto mb-2`} />
    <div className="text-2xl font-bold text-gray-900">
      {value.toLocaleString()}{unit}
    </div>
    <div className="text-sm text-gray-600">{subtitle}</div>
  </div>
);
