import { create } from 'zustand';

interface Ride {
  id: string;
  passengerId: string;
  driverId?: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
  status: 'REQUESTED' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  fare: number;
}

interface DriverLocation {
  driverId: string;
  lat: number;
  lng: number;
  heading?: number;
}

interface RideState {
  currentRide: Ride | null;
  activeDrivers: Map<string, DriverLocation>; // For tracking drivers on map
  setCurrentRide: (ride: Ride | null) => void;
  updateDriverLocation: (driverId: string, lat: number, lng: number, heading?: number) => void;
}

export const useRideStore = create<RideState>((set) => ({
  currentRide: null,
  activeDrivers: new Map(),

  setCurrentRide: (ride) => set({ currentRide: ride }),

  updateDriverLocation: (driverId, lat, lng, heading) => 
    set((state) => {
      const newMap = new Map(state.activeDrivers);
      newMap.set(driverId, { driverId, lat, lng, heading });
      return { activeDrivers: newMap };
    }),
}));
