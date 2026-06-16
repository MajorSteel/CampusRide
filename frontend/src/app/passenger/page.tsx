"use client";

import React, { useState, useEffect } from 'react';
import { CampusMap } from '@/components/map/CampusMap';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shell } from '@/components/layout/Shell';
import { MapPin, Navigation, Loader2 } from 'lucide-react';
import { socketService } from '@/lib/socket';
import { useAuthStore } from '@/store/useAuthStore';

export default function PassengerDashboard() {
  const { token } = useAuthStore();
  const [isPanelExpanded, setIsPanelExpanded] = useState(true);
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchStatus, setDispatchStatus] = useState('');

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    socket.on('ride:dispatching', (data: any) => {
      setDispatchStatus(data.message);
    });

    socket.on('ride:dispatch_failed', (data: any) => {
      setIsDispatching(false);
      alert(data.message);
    });

    // Mock joining a ride room when a ride is created
    return () => {
      socket.off('ride:dispatching');
      socket.off('ride:dispatch_failed');
    };
  }, []);

  const handleRequestRide = () => {
    const socket = socketService.getSocket();
    if (!socket) return;
    
    setIsDispatching(true);
    setDispatchStatus('Locating nearby drivers...');
    
    // In real app, we first POST to /api/rides to get an ID, then emit
    setTimeout(() => {
      socket.emit('ride:request_dispatch', { rideId: 'mock-uuid-123' });
    }, 1000);
  };

  return (
    <Shell>
      <div className="absolute inset-0 p-4">
        {/* The map takes 100% of this container, effectively 85-90% of screen once accounting for sidebar */}
        <CampusMap />

        {/* Floating Collapsible Panel */}
        <div className={`absolute top-8 left-8 transition-all duration-300 ease-out z-10 w-[360px] ${isPanelExpanded ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0 pointer-events-none'}`}>
          <Card className="shadow-lg border-gray-200">
            <div className="p-5 flex flex-col gap-4">
              <div>
                <h2 className="text-xl font-bold mb-1">Where to?</h2>
                <p className="text-sm text-gray-500">Request a ride instantly on campus.</p>
              </div>

              <div className="flex flex-col gap-3 relative">
                {/* Connecting line */}
                <div className="absolute left-4 top-5 bottom-5 w-0.5 bg-gray-100 z-0"></div>

                <div className="relative z-10 flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-transparent focus-within:border-primary focus-within:bg-white transition-colors">
                  <div className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0 ml-1"></div>
                  <input type="text" placeholder="Current Location" defaultValue="Library Main Gate" className="bg-transparent border-none outline-none text-sm w-full font-medium" />
                </div>

                <div className="relative z-10 flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-transparent focus-within:border-primary focus-within:bg-white transition-colors">
                  <div className="w-2.5 h-2.5 rounded-sm bg-gray-900 flex-shrink-0 ml-1"></div>
                  <input type="text" placeholder="Search destination..." className="bg-transparent border-none outline-none text-sm w-full font-medium" autoFocus />
                </div>
              </div>

              <div className="flex gap-2 mt-2">
                <Button className="flex-1" size="lg" onClick={handleRequestRide} disabled={isDispatching}>
                  {isDispatching ? (
                    <><Loader2 size={16} className="mr-2 animate-spin" /> {dispatchStatus || 'Matching...'}</>
                  ) : 'Request Ride'}
                </Button>
                <Button variant="outline" size="icon" className="h-10 w-10">
                  <Navigation size={18} />
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Toggle Panel Button (visible when collapsed) */}
        {!isPanelExpanded && (
          <button 
            onClick={() => setIsPanelExpanded(true)}
            className="absolute top-8 left-8 z-10 bg-white p-3 rounded-xl shadow-md border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <MapPin size={20} className="text-primary" />
          </button>
        )}
      </div>
    </Shell>
  );
}
