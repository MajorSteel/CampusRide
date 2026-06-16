"use client";

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/Shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Power, MapPin, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { socketService } from '@/lib/socket';

export default function DriverDashboard() {
  const { token, user } = useAuthStore();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [rideOffer, setRideOffer] = useState<any>(null);

  useEffect(() => {
    if (token) {
      api.get('/dashboard/driver').then(res => {
        setDashboardData(res.data.data);
      }).catch(err => console.error("Failed to load driver dashboard", err));
    }
  }, [token]);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    // Simulate location updates
    const locationInterval = setInterval(() => {
      socket.emit('driver:location_update', {
        lat: 29.8649 + (Math.random() - 0.5) * 0.01,
        lng: 77.8966 + (Math.random() - 0.5) * 0.01,
      });
    }, 5000);

    const handleRideOffer = (data: any) => {
      setRideOffer(data);
    };

    socket.on('driver:ride_offer', handleRideOffer);

    return () => {
      clearInterval(locationInterval);
      socket.off('driver:ride_offer', handleRideOffer);
    };
  }, []);

  return (
    <Shell>
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* Header & Status */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Driver Hub</h1>
            <p className="text-sm text-gray-500">You are currently ONLINE.</p>
          </div>
          <Button variant="outline" className="text-green-600 border-green-200 bg-green-50 hover:bg-green-100">
            <Power size={16} className="mr-2" />
            Go Offline
          </Button>
        </div>

        {/* KPI Row with Trends */}
        <div className="grid grid-cols-4 gap-4">
          <KPICard title="Today's Rides" value={dashboardData?.stats?.totalCompleted?.toString() || "0"} trend="↑ 2 vs yesterday" />
          <KPICard title="Acceptance" value={`${dashboardData?.driver?.acceptanceRate || 0}%`} trend="Stable" />
          <KPICard title="Rating" value={dashboardData?.stats?.rating?.toFixed(1) || "5.0"} trend="↑ 0.1 vs last week" />
          <KPICard title="Tier" value={dashboardData?.driver?.reputationTier || "BRONZE"} trend="" />
        </div>

        {/* Active Ride Panel */}
        <Card className="border-primary/20 shadow-md relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="inline-block px-2 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-md mb-2">CURRENT RIDE</span>
                <h2 className="text-xl font-bold">Pickup at Library Main Gate</h2>
                <p className="text-sm text-gray-500 mt-1">Passenger: Rahul Sharma • 3 mins away</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">₹45</div>
                <div className="text-xs text-gray-500">Est. Fare</div>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div className="flex-1 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <MapPin size={16} />
                </div>
                <div>
                  <div className="text-xs text-gray-500">DESTINATION</div>
                  <div className="text-sm font-medium">Rajendra Bhawan</div>
                </div>
              </div>
              
              <Button size="lg" className="w-32 bg-green-600 hover:bg-green-700 text-white">
                <CheckCircle size={16} className="mr-2" />
                Arrived
              </Button>
            </div>
          </div>
        </Card>

        {/* Queue / History Preview */}
        <div>
          <h3 className="font-semibold text-lg mb-3">Incoming Queue</h3>
          {rideOffer ? (
            <Card className="border-blue-500 bg-blue-50">
              <div className="p-6">
                <h3 className="font-bold text-blue-900 mb-2">New Auto-Dispatch Assignment!</h3>
                <p className="text-sm text-blue-800 mb-4">Fare: ₹{rideOffer.fare}</p>
                <div className="flex gap-2">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">Accept Ride</Button>
                  <Button variant="outline" onClick={() => setRideOffer(null)}>Decline</Button>
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <div className="p-8 text-center text-gray-500 text-sm">
                No rides in queue. Waiting for auto-dispatch...
              </div>
            </Card>
          )}
        </div>

      </div>
    </Shell>
  );
}

function KPICard({ title, value, trend }: { title: string, value: string, trend: string }) {
  return (
    <Card className="p-4 flex flex-col justify-between h-28">
      <div className="text-sm font-medium text-gray-500">{title}</div>
      <div className="flex items-baseline justify-between mt-2">
        <span className="text-2xl font-semibold tracking-tight">{value}</span>
      </div>
      {trend && (
        <span className="text-xs font-medium text-gray-500 mt-auto">{trend}</span>
      )}
    </Card>
  );
}
