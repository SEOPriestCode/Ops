import React from 'react';
import { ServiceStatus, EventStatus } from '../../types';

interface BadgeProps {
  status: ServiceStatus | EventStatus | string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ status, className = '' }) => {
  let colorClass = 'bg-gray-700 text-gray-300';
  
  switch (status) {
    case ServiceStatus.HEALTHY:
    case 'COMPLETED':
      colorClass = 'bg-emerald-900 text-emerald-300 border border-emerald-700';
      break;
    case ServiceStatus.DEGRADED:
    case 'PENDING':
    case 'PROCESSING':
      colorClass = 'bg-amber-900 text-amber-300 border border-amber-700';
      break;
    case ServiceStatus.DOWN:
    case 'FAILED':
      colorClass = 'bg-red-900 text-red-300 border border-red-700';
      break;
    case 'ADMIN':
        colorClass = 'bg-purple-900 text-purple-300 border border-purple-700';
        break;
    case 'OPERATOR':
        colorClass = 'bg-blue-900 text-blue-300 border border-blue-700';
        break;
  }

  return (
    <span className={`px-2 py-1 rounded text-xs font-mono font-medium ${colorClass} ${className}`}>
      {status}
    </span>
  );
};
