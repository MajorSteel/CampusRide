"use client";

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/Shell';
import { Card } from '@/components/ui/card';
import { CampusMap } from '@/components/map/CampusMap';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useRideStore } from '@/store/useRideStore';
import { socketService } from '@/lib/socket';

export default function AdminDashboard() {
  const { token } = useAuthStore();
  const { activeDrivers, updateDriverLocation } = useRideStore();
  const [heatmapData, setHeatmapData] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    if (token) {
      api.get('/analytics/admin/heatmap').then(res => {
        setHeatmapData(res.data.data);
      }).catch(err => console.error("Failed to load analytics", err));
    }
  }, [token]);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    const handleLocationUpdate = (data: { driverId: string; lat: number; lng: number }) => {
      updateDriverLocation(data.driverId, data.lat, data.lng);
    };

    const handleSosAlert = (data: any) => {
      setEvents(prev => [{ time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), title: 'SOS Alert Triggered', location: 'Unknown', status: 'active' }, ...prev]);
    };

    const handleDispatchAttempt = (data: any) => {
      setEvents(prev => [{ time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), title: 'Auto-Dispatch Attempt', location: `Ride ${data.rideId.slice(0, 4)}`, status: 'info' }, ...prev]);
    };

    socket.on('admin:driver_location_update', handleLocationUpdate);
    socket.on('admin:sos_alert', handleSosAlert);
    socket.on('admin:dispatch_attempt', handleDispatchAttempt);

    return () => {
      socket.off('admin:driver_location_update', handleLocationUpdate);
      socket.off('admin:sos_alert', handleSosAlert);
      socket.off('admin:dispatch_attempt', handleDispatchAttempt);
    };
  }, []);

  return (
    <Shell>
      <div className="flex flex-col gap-4 h-full relative z-0">
        
        {/* KPI Row with Trends */}
        <div className="grid grid-cols-4 gap-4 flex-shrink-0">
          <KPICard title="Drivers Online" value={heatmapData?.driversOnline?.toString() || "0"} trend="↑ 12% vs last hour" trendUp />
          <KPICard title="Active Rides" value={heatmapData?.activeRequests?.length?.toString() || "0"} trend="↑ 5% vs last hour" trendUp />
          <KPICard title="Average Wait" value="2m 14s" trend="↓ 18% vs last hour" trendUp={false} />
          <KPICard title="SOS Alerts" value={heatmapData?.sosAlerts?.length?.toString() || "0"} trend="Stable" />
        </div>

        {/* Main Canvas & Timeline */}
        <div className="flex gap-4 flex-1 min-h-0">
          {/* 70% Map Canvas */}
          <div className="flex-[3] relative rounded-2xl overflow-hidden border border-gray-200">
            <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm text-sm font-medium">
              Live Digital Twin
            </div>
            <CampusMap />
          </div>

          {/* 30% Live Operations Timeline */}
          <div className="flex-1 flex flex-col">
            <Card className="flex-1 flex flex-col overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="font-semibold text-sm">Live Operations Timeline</h3>
              </div>
              <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gray-100">
                  {events.map((ev, i) => (
                    <TimelineEvent key={i} time={ev.time} title={ev.title} location={ev.location} status={ev.status} />
                  ))}
                  <TimelineEvent time="10:45" title="Ride Started" location="Library Main Gate" status="active" />
                  <TimelineEvent time="10:43" title="Driver Accepted" location="MAC" status="success" />
                  <TimelineEvent time="10:42" title="Driver Assigned" location="Auto-Dispatch" status="info" />
                  <TimelineEvent time="10:41" title="Ride Requested" location="Rajendra Bhawan" status="neutral" />
                </div>
              </div>
            </Card>
          </div>
        </div>

      </div>
    </Shell>
  );
}

function KPICard({ title, value, trend, trendUp }: { title: string, value: string, trend: string, trendUp?: boolean }) {
  return (
    <Card className="p-5 flex flex-col justify-between">
      <div className="text-sm font-medium text-gray-500 mb-2">{title}</div>
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-semibold tracking-tight">{value}</span>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${trendUp === true ? 'text-green-700 bg-green-50' : trendUp === false ? 'text-green-700 bg-green-50' /* Shorter wait is good */ : 'text-gray-500 bg-gray-100'}`}>
          {trend}
        </span>
      </div>
    </Card>
  );
}

function TimelineEvent({ time, title, location, status }: { time: string, title: string, location: string, status: 'active' | 'success' | 'info' | 'neutral' }) {
  const colors = {
    active: 'bg-primary border-primary',
    success: 'bg-green-500 border-green-500',
    info: 'bg-blue-400 border-blue-400',
    neutral: 'bg-gray-300 border-gray-300'
  };

  return (
    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
      {/* Icon */}
      <div className={`flex items-center justify-center w-6 h-6 rounded-full border-4 border-white bg-white absolute left-0 md:left-1/2 -translate-x-1/2 z-10 shadow-sm`}>
        <div className={`w-2 h-2 rounded-full ${colors[status]}`}></div>
      </div>
      {/* Content */}
      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-xl border border-gray-100 bg-white shadow-sm transition-all hover:border-gray-200">
        <div className="flex items-center justify-between mb-1">
          <span className="font-semibold text-sm text-gray-900">{title}</span>
          <span className="text-xs text-gray-400 font-mono">{time}</span>
        </div>
        <div className="text-xs text-gray-500">{location}</div>
      </div>
    </div>
  );
}
