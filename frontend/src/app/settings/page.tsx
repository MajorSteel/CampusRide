"use client";

import React from 'react';
import { Shell } from '@/components/layout/Shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <Shell>
      <div className="flex flex-col gap-6 h-full p-4 max-w-4xl mx-auto w-full">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500 mt-1">Manage your account and platform preferences.</p>
          </div>
        </div>

        <Card className="p-8">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Account Details</h2>
              <div className="mt-4 space-y-4">
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-gray-500">Name</span>
                  <span className="font-medium">{user ? `${user.firstName} ${user.lastName}` : 'Guest User'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-gray-500">Role</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary w-fit">
                    {user?.role || 'UNAUTHENTICATED'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 text-red-600">Danger Zone</h2>
              <div className="mt-4">
                <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700" onClick={handleLogout}>
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Shell>
  );
}
