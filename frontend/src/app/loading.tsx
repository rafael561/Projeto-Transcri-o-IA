import React from 'react';

export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        {/* Logo skeleton */}
        <div className="mb-8">
          <div className="h-12 w-48 bg-gray-200 rounded animate-pulse mx-auto"></div>
        </div>

        {/* Loading spinner */}
        <div className="mb-6">
          <div className="inline-flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </div>

        {/* Loading text */}
        <div className="space-y-2">
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse mx-auto"></div>
        </div>

        {/* Loading stages */}
        <div className="mt-8 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <div className="h-2 w-2 bg-primary-600 rounded-full animate-bounce"></div>
            <div className="h-2 w-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="h-2 w-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>

        {/* Progress steps skeleton */}
        <div className="mt-12">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                {step < 3 && (
                  <div className="w-12 h-0.5 bg-gray-200 animate-pulse"></div>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-4">
            <div className="h-4 bg-gray-200 rounded w-40 animate-pulse mx-auto"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
