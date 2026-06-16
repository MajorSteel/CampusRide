import React, { useEffect } from 'react';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { useAuthStore } from '@/store/useAuthStore';
import { socketService } from '@/lib/socket';

export const Shell = ({ children }: { children: React.ReactNode }) => {
  const { token, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (token) {
      socketService.connect(token);
    } else {
      socketService.disconnect();
    }
    
    return () => {
      // Don't strictly disconnect on unmount of shell since it wraps the whole app,
      // but good practice if token changes.
    };
  }, [token]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAFAFA] text-gray-900">
      <Sidebar />
      <div className="flex flex-col flex-1 relative">
        <div className="absolute top-4 left-0 right-4 z-50 pointer-events-none">
          <TopBar />
        </div>
        <main className="flex-1 overflow-auto p-4 pt-[88px] relative z-0">
          {children}
        </main>
      </div>
    </div>
  );
};
