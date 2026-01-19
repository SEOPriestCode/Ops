import { Service, ServiceStatus, SystemEvent, EventStatus } from '../types';

export const INITIAL_SERVICES: Service[] = [
  { id: 'srv-auth-01', name: 'Auth Service', region: 'us-east-1', status: ServiceStatus.HEALTHY, uptime: 99.99, latency: 45, instanceCount: 3 },
  { id: 'srv-pay-01', name: 'Payment Gateway', region: 'us-east-1', status: ServiceStatus.HEALTHY, uptime: 99.95, latency: 120, instanceCount: 2 },
  { id: 'srv-inv-02', name: 'Inventory DB', region: 'us-west-2', status: ServiceStatus.HEALTHY, uptime: 99.90, latency: 85, instanceCount: 1 },
  { id: 'srv-not-01', name: 'Notification Worker', region: 'eu-central-1', status: ServiceStatus.HEALTHY, uptime: 99.85, latency: 200, instanceCount: 5 },
];

export const MOCK_USERS = [
  { id: 'u1', username: 'admin', role: 'ADMIN' },
  { id: 'u2', username: 'operator', role: 'OPERATOR' },
  { id: 'u3', username: 'viewer', role: 'VIEWER' },
];

export const generateRandomEvent = (): SystemEvent => {
  const types: SystemEvent['type'][] = ['ORDER_CREATED', 'PAYMENT_PROCESSED', 'NOTIFICATION_SENT', 'DATA_SYNC'];
  const type = types[Math.floor(Math.random() * types.length)];
  return {
    id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type,
    payload: `{"trace_id": "${Math.random().toString(36).substring(7)}"}`,
    timestamp: Date.now(),
    status: EventStatus.PENDING,
    retryCount: 0,
  };
};
