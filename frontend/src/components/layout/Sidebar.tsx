import React from 'react';
import Link from 'next/link';
import { Map, LayoutDashboard, History, Settings, Users, Activity } from 'lucide-react';

export const Sidebar = () => {
  return (
    <div className="w-[280px] p-4 flex-shrink-0 relative z-10">
      <div className="panel-solid h-full flex flex-col p-4">
        <div className="px-2 pb-6 pt-2">
          <h1 className="text-xl font-bold tracking-tight">CampusRide</h1>
          <p className="text-xs text-muted-foreground">IIT Roorkee Operations</p>
        </div>
        
        <nav className="flex flex-col gap-1 flex-1">
          <SidebarItem href="/passenger" icon={<Map size={18} />} label="Ride Map" />
          <SidebarItem href="/driver" icon={<LayoutDashboard size={18} />} label="Driver Hub" />
          <SidebarItem href="/admin" icon={<Activity size={18} />} label="Operations Center" />
          <SidebarItem href="/admin/history" icon={<History size={18} />} label="Global History" />
          <SidebarItem href="/admin/users" icon={<Users size={18} />} label="User Management" />
        </nav>

        <div className="mt-auto pt-4 border-t border-gray-100">
          <SidebarItem href="/settings" icon={<Settings size={18} />} label="Settings" />
        </div>
      </div>
    </div>
  );
};

const SidebarItem = ({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) => {
  return (
    <Link href={href} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors">
      <span className="text-gray-400">{icon}</span>
      {label}
    </Link>
  );
};
