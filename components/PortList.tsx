import React from 'react';
import type { Port } from '../types';

interface PortListProps {
  ports: Port[];
  onSelectPort: (portId: number) => void;
}

const PortList: React.FC<PortListProps> = ({ ports, onSelectPort }) => {
  const sortedPorts = [...ports].sort((a, b) => b.capacityTEU - a.capacityTEU);

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
      {sortedPorts.map(port => {
        const isActive = port.status === 'active';
        const isShutdown = port.status === 'shutdown';
        const capacityFormatted = port.capacityTEU.toLocaleString();
        const availableCapacityFormatted = port.availableCapacityTEU.toLocaleString();

        return (
          <div
            key={port.id}
            onClick={() => onSelectPort(port.id)}
            className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200
              ${isShutdown ? 'bg-red-100 dark:bg-red-900/50 border-2 border-red-500' : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'}`}
          >
            <div>
              <p className="font-bold text-gray-800 dark:text-white">{port.name}, {port.state}</p>
              <p className="text-sm text-gray-600 dark:text-gray-300">Total Capacity: {capacityFormatted} TEUs</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Available: {availableCapacityFormatted} TEUs</p>
            </div>
            <div className={`px-3 py-1 text-xs font-bold rounded-full
              ${isActive ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}
            >
              {isActive ? 'Active' : 'Shutdown'}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PortList;
