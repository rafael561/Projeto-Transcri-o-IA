import React from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Home, ArrowLeft, Search, FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full">
        <CardContent className="p-8 text-center">
          {/* 404 Icon */}
          <div className="mb-8">
            <FileQuestion className="h-24 w-24 text-gray-400 mx-auto mb-4" />
            <div className="text-6xl font-bold text-gray-300">404</div>
          </div>

          {/* Main message */}
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Página não encontrada
          </h1>
          
          <p className="text-gray-600 mb-8">
            A página que você está procurando não existe ou foi movida para outro lugar.
          </p>

          {/* Action buttons */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/">
                <Button className="w-full" size="lg">
                  <Home className="h-4 w-4 mr-2" />
                  Início
                </Button>
              </Link>
              
              <Button 
                variant="outline"
                onClick={() => window.history.back()}
                className="w-full"
                size="lg"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </div>

            <div className="pt-4">
              <Link href="/historico">
                <Button variant="ghost" className="w-full">
                  <Search className="h-4 w-4 mr-2" />
                  Buscar reuniões
                </Button>
              </Link>
            </div>
          </div>

          {/* Quick links */}
          <div className="mt-12 pt-8 border-t">
            <h3 className="font-medium text-gray-900 mb-4">
              Links úteis
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <Link 
                href="/upload" 
                className="text-primary-600 hover:underline"
              >
                Fazer Upload
              </Link>
              <Link 
                href="/transcricao" 
                className="text-primary-600 hover:underline"
              >
                Transcrições
              </Link>
              <Link 
                href="/analise" 
                className="text-primary-600 hover:underline"
              >
                Análises
              </Link>
              <Link 
                href="/relatorio" 
                className="text-primary-600 hover:underline"
              >
                Relatórios
              </Link>
            </div>
          </div>

          {/* Contact info */}
          <div className="mt-8 pt-6 border-t">
            <p className="text-sm text-gray-500">
              Precisa de ajuda? Entre em contato:{' '}
              <a 
                href="mailto:suporte@empresa.com"
                className="text-primary-600 hover:underline"
              >
                suporte@empresa.com
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
