"use client";

import React from 'react';
import { Shell } from '@/components/layout/Shell';
import { Card } from '@/components/ui/card';

export default function UsersPage() {
  return (
    <Shell>
      <div className="flex flex-col gap-6 h-full p-4 max-w-6xl mx-auto w-full">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">User Management</h1>
            <p className="text-sm text-gray-500 mt-1">Manage passengers and drivers on the platform.</p>
          </div>
        </div>

        <Card className="flex-1 p-8 flex items-center justify-center text-gray-500">
          User management table coming soon...
        </Card>
      </div>
    </Shell>
  );
}
