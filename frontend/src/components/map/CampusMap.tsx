"use client";
import dynamic from 'next/dynamic';

export const CampusMap = dynamic(() => import('./MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-50 flex items-center justify-center rounded-2xl border border-gray-100">
      <div className="animate-pulse flex flex-col items-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-gray-500 mt-4">Loading Campus Map...</p>
      </div>
    </div>
  ),
});
