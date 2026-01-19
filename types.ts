export enum Role {
  ADMIN = 'ADMIN',
  OPERATOR = 'OPERATOR',
  VIEWER = 'VIEWER'
}

export interface User {
  id: string;
  username: string;
  role: Role;
}

export enum ServiceStatus {
  HEALTHY = 'HEALTHY',
  DEGRADED = 'DEGRADED',
  DOWN = 'DOWN'
}

export interface Service {
  id: string;
  name: string;
  region: string;
  status: ServiceStatus;
  uptime: number; // percentage
  latency: number; // ms
  instanceCount: number;
}

export enum EventStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface SystemEvent {
  id: string;
  type: 'ORDER_CREATED' | 'PAYMENT_PROCESSED' | 'NOTIFICATION_SENT' | 'DATA_SYNC';
  payload: string;
  timestamp: number;
  status: EventStatus;
  retryCount: number;
  errorMessage?: string;
}

export interface MetricsPoint {
  timestamp: number;
  activeUsers: number;
  errorRate: number;
  throughput: number;
}

export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS'
}

export interface LogEntry {
  id: string;
  timestamp: number;
  level: LogLevel;
  message: string;
  source: string;
}

export enum TrafficPattern {
  QUIET = 'QUIET',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  BURST = 'BURST'
}

export interface SystemState {
  services: Service[];
  eventQueue: SystemEvent[];
  metricsHistory: MetricsPoint[];
  logs: LogEntry[];
  config: {
    simulationSpeed: number;
    failureInjectionMode: boolean;
    autoScaleEnabled: boolean;
    trafficPattern: TrafficPattern;
    maintenanceMode: boolean;
  };
  lastTick: number;
}

export type SystemAction = 
  | { type: 'TICK'; payload: { timestamp: number } }
  | { type: 'RESTART_SERVICE'; payload: { serviceId: string } }
  | { type: 'SCALE_SERVICE'; payload: { serviceId: string, delta: number } }
  | { type: 'TOGGLE_FAILURE_INJECTION'; payload: boolean }
  | { type: 'UPDATE_CONFIG'; payload: Partial<SystemState['config']> }
  | { type: 'CLEAR_FAILED_EVENTS' }
  | { type: 'RETRY_EVENT'; payload: { eventId: string } }
  | { type: 'ADD_EVENT'; payload: SystemEvent }
  | { type: 'ADD_LOG'; payload: Omit<LogEntry, 'id' | 'timestamp'> };
