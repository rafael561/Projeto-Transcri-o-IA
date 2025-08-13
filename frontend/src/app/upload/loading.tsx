import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

export default function UploadLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header skeleton */}
      <div className="text-center">
        <div className="h-8 bg-gray-200 rounded w-96 animate-pulse mx-auto mb-2"></div>
        <div className="h-5 bg-gray-200 rounded w-[32rem] animate-pulse mx-auto"></div>
      </div>

      {/* Progress Indicator skeleton */}
      <div className="flex items-center justify-center space-x-4">
        {[1, 2, 3, 4].map((step, index) => (
          <div key={step} className="flex items-center">
            <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
            {index < 3 && (
              <div className="w-12 h-0.5 bg-gray-200 animate-pulse"></div>
            )}
          </div>
        ))}
      </div>

      {/* Main form skeleton */}
      <Card>
        <CardHeader>
          <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Form fields skeleton */}
            {[
              'Título da Reunião',
              'Data da Reunião',
              'Duração (minutos)',
              'Idioma'
            ].map((field, i) => (
              <div key={i}>
                <div className="h-4 bg-gray-200 rounded w-32 animate-pulse mb-2"></div>
                <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* Description field skeleton */}
            <div>
              <div className="h-4 bg-gray-200 rounded w-40 animate-pulse mb-2"></div>
              <div className="h-20 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded w-32 animate-pulse mt-1"></div>
            </div>

            {/* Participants field skeleton */}
            <div>
              <div className="h-4 bg-gray-200 rounded w-52 animate-pulse mb-2"></div>
              <div className="flex gap-2 mb-3">
                <div className="h-10 bg-gray-200 rounded flex-1 animate-pulse"></div>
                <div className="h-10 bg-gray-200 rounded w-24 animate-pulse"></div>
              </div>
              
              {/* Mock participant tags */}
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-8 bg-gray-200 rounded-full w-20 animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="h-10 bg-gray-200 rounded w-40 animate-pulse"></div>
          </div>
        </CardContent>
      </Card>

      {/* File upload area skeleton */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-6 bg-gray-200 rounded w-36 animate-pulse"></div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Upload zone skeleton */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
            <div className="text-center">
              <div className="h-12 w-12 bg-gray-200 rounded mx-auto animate-pulse mb-4"></div>
              <div className="h-6 bg-gray-200 rounded w-48 animate-pulse mx-auto mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-64 animate-pulse mx-auto mb-4"></div>
              <div className="h-10 bg-gray-200 rounded w-32 animate-pulse mx-auto"></div>
            </div>
          </div>

          {/* File info skeleton */}
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="h-5 bg-gray-200 rounded w-36 animate-pulse mb-2"></div>
            <div className="space-y-1">
              <div className="h-3 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded w-4/5 animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4 animate-pulse"></div>
            </div>
          </div>

          {/* Upload button skeleton */}
          <div className="mt-6 flex justify-end">
            <div className="h-10 bg-gray-200 rounded w-48 animate-pulse"></div>
          </div>
        </CardContent>
      </Card>

      {/* Upload progress skeleton (hidden by default) */}
      <div className="space-y-6 hidden">
        {[1, 2].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-gray-200 rounded animate-pulse"></div>
                  <div>
                    <div className="h-5 bg-gray-200 rounded w-32 animate-pulse mb-1"></div>
                    <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                  </div>
                </div>
                <div className="h-6 bg-gray-200 rounded w-8 animate-pulse"></div>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-8 animate-pulse"></div>
                </div>
                <div className="h-2 bg-gray-200 rounded animate-pulse"></div>
              </div>

              <div className="space-y-2">
                {['Validando arquivo...', 'Enviando...', 'Processando...'].map((step, j) => (
                  <div key={j} className="flex items-center gap-3">
                    <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Success state skeleton (hidden by default) */}
      <Card className="hidden">
        <CardContent className="p-8 text-center">
          <div className="h-16 w-16 bg-gray-200 rounded mx-auto animate-pulse mb-4"></div>
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse mx-auto mb-2"></div>
          <div className="h-5 bg-gray-200 rounded w-80 animate-pulse mx-auto mb-6"></div>
          
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-6">
            <div className="h-4 bg-gray-200 rounded w-32 animate-pulse mb-1"></div>
            <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
          </div>

          <div className="flex gap-4 justify-center">
            <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
            <div className="h-10 bg-gray-200 rounded w-28 animate-pulse"></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
