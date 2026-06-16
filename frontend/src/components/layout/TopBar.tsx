import React from 'react';
import { Search, Bell, Command } from 'lucide-react';

export const TopBar = () => {
  return (
    <div className="flex justify-center pointer-events-auto">
      <div className="panel-solid px-4 py-2.5 flex items-center gap-6 w-full max-w-[800px]">
        {/* Global Search / Command Palette Trigger */}
        <button className="flex items-center gap-2 text-sm text-muted-foreground bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg flex-1 transition-colors text-left border border-transparent hover:border-gray-200">
          <Search size={16} />
          <span className="flex-1">Search anywhere...</span>
          <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded border border-gray-200 text-xs font-mono">
            <Command size={12} />
            <span>K</span>
          </div>
        </button>

        <div className="flex items-center gap-4">
          <button className="text-gray-500 hover:text-gray-900 transition-colors relative">
            <Bell size={20} />
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
          </button>
          
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">
            VM
          </div>
        </div>
      </div>
    </div>
  );
};
