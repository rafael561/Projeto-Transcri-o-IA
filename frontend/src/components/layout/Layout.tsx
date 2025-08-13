'use client';

import React from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { ToastContainer } from '@/components/ui/Toast';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  showFooter?: boolean;
  className?: string;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  showSidebar = true,
  showFooter = true,
  className,
}) => {
  const { sidebarOpen } = useAppStore();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast notifications */}
      <ToastContainer />

      {/* Header */}
      <Header />

      <div className="flex">
        {/* Sidebar */}
        {showSidebar && <Sidebar />}

        {/* Main content */}
        <main
          className={cn(
            'flex-1 min-h-screen',
            showSidebar && 'md:ml-0', // Sidebar is handled by its own positioning
            className
          )}
        >
          <div className="container mx-auto px-4 py-6 max-w-7xl">
            {children}
          </div>

          {/* Footer */}
          {showFooter && <Footer />}
        </main>
      </div>
    </div>
  );
};

// Specialized layouts for different pages
export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Layout showSidebar={true} showFooter={false}>
      {children}
    </Layout>
  );
};

export const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <ToastContainer />
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
};

export const FullPageLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Layout showSidebar={false} showFooter={false}>
      {children}
    </Layout>
  );
};
