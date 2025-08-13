'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  React.useEffect(() => {
    // Log do erro para monitoramento
    console.error('Erro da aplicação:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardContent className="p-8 text-center">
          {/* Ícone de erro */}
          <div className="mb-6">
            <AlertTriangle className="h-16 w-16 text-red-500 mx-auto" />
          </div>

          {/* Mensagem principal */}
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Ops! Algo deu errado
          </h1>
          
          <p className="text-gray-600 mb-6">
            Encontramos um erro inesperado. Nossa equipe foi notificada e está trabalhando para resolver o problema.
          </p>

          {/* Detalhes do erro (apenas em desenvolvimento) */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-left">
              <h3 className="font-medium text-red-900 mb-2">Detalhes do erro:</h3>
              <p className="text-sm text-red-800 font-mono break-words">
                {error.message}
              </p>
              {error.digest && (
                <p className="text-xs text-red-600 mt-2">
                  ID: {error.digest}
                </p>
              )}
            </div>
          )}

          {/* Ações */}
          <div className="space-y-3">
            <Button 
              onClick={reset}
              className="w-full"
              size="lg"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Tentar Novamente
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => window.location.href = '/'}
              className="w-full"
              size="lg"
            >
              <Home className="h-4 w-4 mr-2" />
              Voltar ao Início
            </Button>
          </div>

          {/* Informações de suporte */}
          <div className="mt-8 pt-6 border-t">
            <h3 className="font-medium text-gray-900 mb-2">
              Precisa de ajuda?
            </h3>
            <p className="text-sm text-gray-500">
              Entre em contato com nosso suporte através do email{' '}
              <a 
                href="mailto:suporte@empresa.com"
                className="text-primary-600 hover:underline"
              >
                suporte@empresa.com
              </a>
            </p>
            
            {error.digest && (
              <p className="text-xs text-gray-400 mt-2">
                Inclua este ID ao relatar o problema: <code>{error.digest}</code>
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
