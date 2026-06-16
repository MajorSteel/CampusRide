"use client";

import React, { useEffect, useState } from 'react';
import { Shell } from '@/components/layout/Shell';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';

export default function HistoryPage() {
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app we'd fetch from an endpoint like /admin/rides
    // For now, we simulate fetching historical data
    setTimeout(() => {
      setRides([
        { id: '1294', passenger: 'Rahul S.', driver: 'Vikram', from: 'Library', to: 'Rajendra Bhawan', status: 'Completed', fare: '₹45', time: '10:45 AM' },
        { id: '1293', passenger: 'Ananya M.', driver: 'Amit', from: 'MAC', to: 'Main Gate', status: 'Completed', fare: '₹55', time: '10:12 AM' },
        { id: '1292', passenger: 'Rohan', driver: 'Vikram', from: 'SAC', to: 'Library', status: 'Completed', fare: '₹30', time: '09:30 AM' },
        { id: '1291', passenger: 'Priya K.', driver: 'Suresh', from: 'Govind Bhawan', to: 'DOMS', status: 'Cancelled', fare: '₹0', time: '09:15 AM' },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  return (
    <Shell>
      <div className="flex flex-col gap-6 h-full p-4 max-w-6xl mx-auto w-full">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Global Ride History</h1>
            <p className="text-sm text-gray-500 mt-1">A unified ledger of all campus operations.</p>
          </div>
        </div>

        <Card className="flex-1 overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 bg-gray-50 uppercase border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 font-semibold">Ride ID</th>
                  <th className="px-6 py-4 font-semibold">Passenger</th>
                  <th className="px-6 py-4 font-semibold">Driver</th>
                  <th className="px-6 py-4 font-semibold">Route</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Fare</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="text-center py-8 text-gray-500">Loading history...</td></tr>
                ) : (
                  rides.map((ride, i) => (
                    <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono text-gray-500">#{ride.id}</td>
                      <td className="px-6 py-4 font-medium">{ride.passenger}</td>
                      <td className="px-6 py-4">{ride.driver}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-900">{ride.from}</span>
                          <span className="text-gray-400">→</span>
                          <span className="text-gray-900">{ride.to}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${ride.status === 'Completed' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                          {ride.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-medium">{ride.fare}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </Shell>
  );
}
