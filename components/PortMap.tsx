import React, { useEffect, useRef, useMemo } from 'react';
import L from 'leaflet';
import type { Port, RedirectionPlan } from '../types';

interface PortMapProps {
  ports: Port[];
  onSelectPort: (portId: number) => void;
  plan: RedirectionPlan[] | null;
}

const PortMap: React.FC<PortMapProps> = ({ ports, onSelectPort, plan }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const maxCapacity = useMemo(() => Math.max(...ports.map(p => p.capacityTEU), 0), [ports]);
  const planPortNames = useMemo(() => new Set(plan?.map(p => p.portName) ?? []), [plan]);

  const getRadius = (capacity: number) => {
    if (maxCapacity === 0) return 6;
    return 6 + (capacity / maxCapacity) * 14;
  };

  const getPortStyle = (port: Port): L.CircleMarkerOptions => {
    if (port.status === 'shutdown') {
      return { color: '#C53030', fillColor: '#FC8181', fillOpacity: 0.8, weight: 2 }; // Red
    }
    if (planPortNames.has(port.name)) {
      return { color: '#B7791F', fillColor: '#F6E05E', fillOpacity: 0.8, weight: 2 }; // Yellow
    }
    return { color: '#2B6CB0', fillColor: '#63B3ED', fillOpacity: 0.7, weight: 2 }; // Blue
  };

  // Initialize map
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current).setView([39.8283, -98.5795], 4); // Centered on the US

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      mapInstanceRef.current = map;
      markersLayerRef.current = L.layerGroup().addTo(map);
    }

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []); // Empty dependency array ensures this runs only once

  // Update markers when ports or plan change
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    // Clear existing markers
    markersLayerRef.current.clearLayers();

    ports.forEach(port => {
      const style = getPortStyle(port);
      const marker = L.circleMarker([port.lat, port.lon], {
        ...style,
        radius: getRadius(port.capacityTEU),
      });

      marker.bindTooltip(`
        <strong>${port.name}, ${port.state}</strong><br>
        Total Capacity: ${port.capacityTEU.toLocaleString()} TEUs<br>
        Available Capacity: ${port.availableCapacityTEU.toLocaleString()} TEUs
      `);

      marker.on('click', () => {
        onSelectPort(port.id);
      });

      markersLayerRef.current.addLayer(marker);
    });
  }, [ports, plan, onSelectPort, planPortNames, maxCapacity]); // Rerun when data changes

  return (
    <div 
      ref={mapContainerRef} 
      className="w-full h-[500px] rounded-lg z-0" 
      aria-label="Map of US Ports"
    />
  );
};

export default PortMap;
