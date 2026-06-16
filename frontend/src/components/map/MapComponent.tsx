"use client";

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useRideStore } from '@/store/useRideStore';

// Fix for default leaflet icons in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;

// Custom Apple-style Driver Marker (Blue Dot with soft pulse)
const createDriverIcon = () => {
  return L.divIcon({
    className: 'custom-driver-icon',
    html: `
      <div style="
        width: 16px; height: 16px; 
        background: #0EA5E9; 
        border-radius: 50%; 
        border: 3px solid white; 
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      "></div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
};

// Custom Passenger Marker (Green)
const createPassengerIcon = () => {
  return L.divIcon({
    className: 'custom-passenger-icon',
    html: `
      <div style="
        width: 14px; height: 14px; 
        background: #22C55E; 
        border-radius: 50%; 
        border: 2px solid white; 
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      "></div>
    `,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
};

// IIT Roorkee Center coordinates
const CENTER: [number, number] = [29.8649, 77.8966];

// Mock Route
const mockRoute: [number, number][] = [
  [29.8655, 77.8960], // Library
  [29.8645, 77.8965], 
  [29.8640, 77.8970], // MAC
];

export default function MapComponent() {
  const { activeDrivers } = useRideStore();
  
  return (
    <div className="w-full h-full rounded-2xl overflow-hidden relative z-0 border border-gray-200 shadow-sm bg-[#F9FAFB]">
      <MapContainer
        center={CENTER}
        zoom={16}
        maxBounds={[[29.850, 77.880], [29.880, 77.910]]} // Lock to IITR roughly
        style={{ height: '100%', width: '100%', background: '#F9FAFB' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <ZoomControl position="bottomright" />
        
        {/* Active Drivers */}
        {Array.from(activeDrivers.values()).map(driver => (
          <Marker key={driver.driverId} position={[driver.lat, driver.lng]} icon={createDriverIcon()}>
            <Popup>
              <div className="text-sm font-medium">Driver {driver.driverId.slice(0, 4)}</div>
            </Popup>
          </Marker>
        ))}

        {/* Placeholder marker for IITR Library */}
        <Marker position={[29.8655, 77.8960]} icon={createPassengerIcon()}>
          <Popup>
            <div className="text-sm font-medium">Mahatma Gandhi Central Library</div>
          </Popup>
        </Marker>

        <Marker position={[29.8640, 77.8970]} icon={createPassengerIcon()}>
          <Popup>
            <div className="text-sm font-medium">MAC</div>
          </Popup>
        </Marker>

        {/* Active Ride Route */}
        <Polyline positions={mockRoute} color="#0EA5E9" weight={4} opacity={0.7} />
      </MapContainer>
    </div>
  );
}
