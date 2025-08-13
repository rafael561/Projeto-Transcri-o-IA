'use client';

import React from 'react';
import Link from 'next/link';
import { Github, Mail, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded bg-primary-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">TA</span>
              </div>
              <span className="font-semibold text-gray-900">
                Transcrição & Análise
              </span>
            </div>
            <p className="text-gray-600 text-sm max-w-md">
              Sistema inteligente para transcrição automática e análise de reuniões 
              usando tecnologias de IA avançadas. Transforme suas reuniões em 
              insights acionáveis.
            </p>
            <div className="flex items-center gap-4 mt-4">
              <a
                href="https://github.com/enterprise"
                className="text-gray-400 hover:text-gray-600 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="mailto:contato@enterprise.com"
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Product links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Produto</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/upload"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Upload de Áudio
                </Link>
              </li>
              <li>
                <Link
                  href="/transcricao"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Transcrições
                </Link>
              </li>
              <li>
                <Link
                  href="/analise"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Análise IA
                </Link>
              </li>
              <li>
                <Link
                  href="/relatorio"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Relatórios FURPS
                </Link>
              </li>
            </ul>
          </div>

          {/* Support links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Suporte</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/ajuda"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Central de Ajuda
                </Link>
              </li>
              <li>
                <Link
                  href="/documentacao"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1"
                >
                  Documentação
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </li>
              <li>
                <Link
                  href="/api"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1"
                >
                  API Docs
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </li>
              <li>
                <Link
                  href="/status"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Status do Sistema
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center">
          <p className="text-sm text-gray-500">
            © {currentYear} Enterprise. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-6 mt-4 sm:mt-0">
            <Link
              href="/privacidade"
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Política de Privacidade
            </Link>
            <Link
              href="/termos"
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Termos de Uso
            </Link>
            <Link
              href="/cookies"
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
