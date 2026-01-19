import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { SystemState, SystemAction, ServiceStatus, EventStatus, SystemEvent, MetricsPoint, LogEntry, LogLevel, TrafficPattern } from '../types';
import { INITIAL_SERVICES, generateRandomEvent } from '../services/mockData';

const MAX_HISTORY_POINTS = 60;
const MAX_LOGS = 100;
const TICK_RATE_MS = 1000;

const initialState: SystemState = {
  services: INITIAL_SERVICES,
  eventQueue: [],
  logs: [],
  metricsHistory: Array.from({ length: MAX_HISTORY_POINTS }).map((_, i) => ({
    timestamp: Date.now() - (MAX_HISTORY_POINTS - i) * 1000,
    activeUsers: 120 + Math.random() * 20,
    errorRate: 0,
    throughput: 50,
  })),
  config: {
    simulationSpeed: 1,
    failureInjectionMode: false,
    autoScaleEnabled: true,
    trafficPattern: TrafficPattern.NORMAL,
    maintenanceMode: false,
  },
  lastTick: Date.now(),
};

const createLog = (level: LogLevel, source: string, message: string): LogEntry => ({
  id: `log-${Date.now()}-${Math.random()}`,
  timestamp: Date.now(),
  level,
  source,
  message
});

const systemReducer = (state: SystemState, action: SystemAction): SystemState => {
  switch (action.type) {
    case 'TICK': {
      const { timestamp } = action.payload;
      const { trafficPattern, maintenanceMode, failureInjectionMode } = state.config;
      const newLogs: LogEntry[] = [];
      
      // Calculate Traffic Multipliers
      let userBase = 100;
      let eventProb = 0.3;
      let burstProb = 0.05;

      switch (trafficPattern) {
        case TrafficPattern.QUIET:
            userBase = 30; eventProb = 0.1; burstProb = 0; break;
        case TrafficPattern.NORMAL:
            userBase = 120; eventProb = 0.3; burstProb = 0.1; break;
        case TrafficPattern.HIGH:
            userBase = 500; eventProb = 0.7; burstProb = 0.3; break;
        case TrafficPattern.BURST:
            userBase = Math.random() > 0.8 ? 800 : 100; 
            eventProb = Math.random() > 0.8 ? 0.9 : 0.2; 
            burstProb = 0.5; 
            break;
      }

      if (maintenanceMode) {
          userBase = 0; eventProb = 0; burstProb = 0;
      }

      // 1. Service Simulation
      const newServices = state.services.map(service => {
        let newStatus = service.status;
        let newLatency = service.latency;

        // If failure injection is on, high chance of degradation
        if (failureInjectionMode) {
           if (Math.random() < 0.1) newStatus = ServiceStatus.DOWN;
           else if (Math.random() < 0.3) newStatus = ServiceStatus.DEGRADED;
        } else {
           // Self healing
           if (service.status === ServiceStatus.DOWN && Math.random() < 0.1) newStatus = ServiceStatus.DEGRADED;
           else if (service.status === ServiceStatus.DEGRADED && Math.random() < 0.3) newStatus = ServiceStatus.HEALTHY;
           // Random failure
           else if (service.status === ServiceStatus.HEALTHY && Math.random() < 0.005) newStatus = ServiceStatus.DEGRADED;
        }
        
        // Log status changes
        if (newStatus !== service.status) {
            const level = newStatus === ServiceStatus.HEALTHY ? LogLevel.SUCCESS : LogLevel.ERROR;
            newLogs.push(createLog(level, service.name, `Status changed from ${service.status} to ${newStatus}`));
        }

        // Calculate latency based on instance count (more instances = better performance)
        // High traffic + low instances = high latency
        const loadFactor = (userBase / 100) / Math.sqrt(service.instanceCount);
        const baseLatency = newStatus === ServiceStatus.HEALTHY ? 40 * loadFactor : 400;
        
        // Add Jitter
        newLatency = Math.max(0, baseLatency + (Math.random() * 50 - 25));

        return { ...service, status: newStatus, latency: newLatency };
      });

      // 2. Event Queue Processing
      let processedCount = 0;
      let errorCount = 0;
      
      const newQueue = state.eventQueue.map(evt => {
        if (evt.status === EventStatus.COMPLETED) return null; // Remove completed
        
        if (evt.status === EventStatus.PENDING) {
          // Move to processing if capacity allows (simulated logic)
          return { ...evt, status: EventStatus.PROCESSING };
        }
        
        if (evt.status === EventStatus.PROCESSING) {
          processedCount++;
          // processing outcome depends on services
          const globalHealth = newServices.filter(s => s.status === ServiceStatus.HEALTHY).length / newServices.length;
          // More failures if traffic is high
          const trafficStress = trafficPattern === TrafficPattern.HIGH ? 0.1 : 0;
          const failChance = (1 - globalHealth) + trafficStress;
          
          if (Math.random() < failChance) {
             errorCount++;
             const errorMessage = 'Service timeout or unavailability';
             // Only log unique errors occasionally to avoid spam
             if (Math.random() < 0.1) {
                newLogs.push(createLog(LogLevel.ERROR, 'EventProcessor', `Failed to process ${evt.type}: ${errorMessage}`));
             }
             return { 
               ...evt, 
               status: EventStatus.FAILED, 
               errorMessage,
               retryCount: evt.retryCount + 1 
             };
          } else {
             return { ...evt, status: EventStatus.COMPLETED };
          }
        }
        
        return evt;
      }).filter(Boolean) as SystemEvent[]; // Filter out nulls (removed events)

      // Randomly spawn new events based on config
      if (Math.random() < eventProb) {
        newQueue.push(generateRandomEvent());
      }
      if (Math.random() < burstProb) { // Burst
         newQueue.push(generateRandomEvent());
         newQueue.push(generateRandomEvent());
      }

      // 3. Metrics Update
      const newMetrics: MetricsPoint = {
        timestamp,
        activeUsers: Math.floor(userBase + Math.sin(timestamp / 10000) * (userBase * 0.2) + Math.random() * 10),
        errorRate: processedCount > 0 ? (errorCount / processedCount) * 100 : 0,
        throughput: processedCount,
      };

      // 4. Random System Logs
      if (Math.random() < 0.05) {
          newLogs.push(createLog(LogLevel.INFO, 'System', 'Running routine garbage collection'));
      }
      if (state.config.autoScaleEnabled && Math.random() < 0.02) {
          newLogs.push(createLog(LogLevel.INFO, 'AutoScaler', 'Checked scaling policies - no action needed'));
      }

      const combinedLogs = [...state.logs, ...newLogs].slice(-MAX_LOGS);
      const newHistory = [...state.metricsHistory.slice(1), newMetrics];

      return {
        ...state,
        services: newServices,
        eventQueue: newQueue,
        metricsHistory: newHistory,
        logs: combinedLogs,
        lastTick: timestamp,
      };
    }

    case 'RESTART_SERVICE': {
      const service = state.services.find(s => s.id === action.payload.serviceId);
      const log = createLog(LogLevel.WARN, 'Admin', `Manual restart triggered for ${service?.name || action.payload.serviceId}`);
      
      return {
        ...state,
        logs: [...state.logs, log].slice(-MAX_LOGS),
        services: state.services.map(s => 
          s.id === action.payload.serviceId 
            ? { ...s, status: ServiceStatus.HEALTHY, latency: 50 } 
            : s
        )
      };
    }

    case 'SCALE_SERVICE': {
        const { serviceId, delta } = action.payload;
        const newServices = state.services.map(s => {
            if (s.id === serviceId) {
                const newCount = Math.max(1, s.instanceCount + delta);
                return { ...s, instanceCount: newCount };
            }
            return s;
        });
        const serviceName = state.services.find(s => s.id === serviceId)?.name;
        const log = createLog(LogLevel.INFO, 'Admin', `Scaled ${serviceName} by ${delta > 0 ? '+' : ''}${delta}`);

        return {
            ...state,
            services: newServices,
            logs: [...state.logs, log].slice(-MAX_LOGS)
        };
    }

    case 'TOGGLE_FAILURE_INJECTION': {
      const log = createLog(LogLevel.WARN, 'Admin', `Failure Injection Mode set to ${action.payload}`);
      return {
        ...state,
        logs: [...state.logs, log].slice(-MAX_LOGS),
        config: {
          ...state.config,
          failureInjectionMode: action.payload
        }
      };
    }
    
    case 'UPDATE_CONFIG': {
        const newConfig = { ...state.config, ...action.payload };
        // Log significant config changes
        let logMsg = null;
        if (action.payload.trafficPattern && action.payload.trafficPattern !== state.config.trafficPattern) {
            logMsg = `Traffic pattern switched to ${action.payload.trafficPattern}`;
        }
        if (action.payload.maintenanceMode !== undefined && action.payload.maintenanceMode !== state.config.maintenanceMode) {
             logMsg = `Maintenance mode ${action.payload.maintenanceMode ? 'ENABLED' : 'DISABLED'}`;
        }

        let newLogs = state.logs;
        if (logMsg) {
            newLogs = [...state.logs, createLog(LogLevel.WARN, 'Config', logMsg)].slice(-MAX_LOGS);
        }

        return {
            ...state,
            config: newConfig,
            logs: newLogs
        };
    }

    case 'CLEAR_FAILED_EVENTS': {
      const log = createLog(LogLevel.INFO, 'Admin', 'Cleared all failed events from DLQ');
      return {
        ...state,
        logs: [...state.logs, log].slice(-MAX_LOGS),
        eventQueue: state.eventQueue.filter(e => e.status !== EventStatus.FAILED)
      };
    }

    case 'RETRY_EVENT': {
      return {
        ...state,
        eventQueue: state.eventQueue.map(e => 
          e.id === action.payload.eventId 
            ? { ...e, status: EventStatus.PENDING, errorMessage: undefined } 
            : e
        )
      };
    }

    case 'ADD_EVENT': {
        return {
            ...state,
            eventQueue: [...state.eventQueue, action.payload]
        }
    }

    case 'ADD_LOG': {
        const log = createLog(action.payload.level, action.payload.source, action.payload.message);
        return {
            ...state,
            logs: [...state.logs, log].slice(-MAX_LOGS)
        }
    }

    default:
      return state;
  }
};

interface SystemContextType {
  state: SystemState;
  dispatch: React.Dispatch<SystemAction>;
}

const SystemContext = createContext<SystemContextType | undefined>(undefined);

export const SystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(systemReducer, initialState);

  // The Game Loop
  useEffect(() => {
    const timer = setInterval(() => {
      dispatch({ type: 'TICK', payload: { timestamp: Date.now() } });
    }, TICK_RATE_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <SystemContext.Provider value={{ state, dispatch }}>
      {children}
    </SystemContext.Provider>
  );
};

export const useSystem = () => {
  const context = useContext(SystemContext);
  if (!context) throw new Error('useSystem must be used within SystemProvider');
  return context;
};
