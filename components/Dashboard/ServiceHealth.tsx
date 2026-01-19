import React from 'react';
import { useSystem } from '../../context/SystemContext';
import { useAuth } from '../../context/AuthContext';
import { Role, ServiceStatus } from '../../types';
import { Server, RefreshCw, Plus, Minus, Layers } from 'lucide-react';

export const ServiceHealth: React.FC = () => {
  const { state, dispatch } = useSystem();
  const { user } = useAuth();
  const canManage = user?.role === Role.ADMIN || user?.role === Role.OPERATOR;

  const handleRestart = (id: string) => {
    dispatch({ type: 'RESTART_SERVICE', payload: { serviceId: id } });
  };

  const handleScale = (id: string, delta: number) => {
    dispatch({ type: 'SCALE_SERVICE', payload: { serviceId: id, delta } });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {state.services.map(service => (
        <div 
            key={service.id} 
            className={`glass-panel rounded-2xl p-6 transition-all duration-300 relative overflow-hidden group ${
                service.status === ServiceStatus.DOWN ? 'border-red-500/30' : ''
            }`}
        >
          {/* Status Glow Background */}
          {service.status === ServiceStatus.HEALTHY && <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none"></div>}
          {service.status === ServiceStatus.DOWN && <div className="absolute -top-12 -right-12 w-32 h-32 bg-red-500/20 blur-3xl rounded-full animate-pulse pointer-events-none"></div>}

          <div>
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl shadow-neu-out ${
                        service.status === ServiceStatus.DOWN ? 'bg-red-500/10 text-red-400' : 
                        service.status === ServiceStatus.DEGRADED ? 'bg-amber-500/10 text-amber-500 dark:text-amber-400' : 'bg-slate-200/50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400'
                    } transition-colors border border-white/5`}>
                        <Server className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm tracking-wide">{service.name}</h3>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">{service.id}</p>
                    </div>
                </div>
                <div className={`w-3 h-3 rounded-full border-2 border-slate-200 dark:border-slate-900 ${
                     service.status === ServiceStatus.HEALTHY ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]' :
                     service.status === ServiceStatus.DOWN ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-pulse' :
                     'bg-amber-500'
                }`}></div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-xs mb-6">
                <div className="neu-inset p-3 rounded-xl">
                    <p className="text-slate-500 mb-1 font-medium">Latency</p>
                    <p className={`font-mono text-xl font-semibold tracking-tight ${service.latency > 300 ? 'text-amber-500 dark:text-amber-400' : 'text-slate-700 dark:text-slate-200'}`}>
                        {service.latency.toFixed(0)}<span className="text-[10px] text-slate-400 ml-0.5">ms</span>
                    </p>
                </div>
                <div className="neu-inset p-3 rounded-xl">
                    <p className="text-slate-500 mb-1 font-medium">Uptime</p>
                    <p className="font-mono text-xl font-semibold tracking-tight text-emerald-500 dark:text-emerald-400">{service.uptime}%</p>
                </div>
            </div>

            <div className="flex items-center justify-between mb-6 neu-inset p-2.5 rounded-xl">
                <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 font-medium pl-2">
                    <Layers className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                    <span>Nodes</span>
                </div>
                <div className="flex items-center space-x-1">
                    {canManage && (
                        <button 
                            onClick={() => handleScale(service.id, -1)}
                            disabled={service.instanceCount <= 1}
                            className="w-7 h-7 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30 transition-colors active:scale-95"
                        >
                            <Minus className="w-3.5 h-3.5" />
                        </button>
                    )}
                    <span className="font-mono text-sm font-bold text-slate-700 dark:text-white w-8 text-center">{service.instanceCount}</span>
                    {canManage && (
                        <button 
                             onClick={() => handleScale(service.id, 1)}
                             className="w-7 h-7 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors active:scale-95"
                        >
                            <Plus className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>
          </div>

          {canManage && (
            <button 
              onClick={() => handleRestart(service.id)}
              disabled={service.status === ServiceStatus.HEALTHY}
              className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                  service.status !== ServiceStatus.HEALTHY
                  ? 'neu-btn-primary text-white cursor-pointer'
                  : 'neu-inset text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${service.status !== ServiceStatus.HEALTHY ? 'animate-spin' : ''}`} />
              <span>{service.status === ServiceStatus.HEALTHY ? 'System Stable' : 'Restart Node'}</span>
            </button>
          )}
        </div>
      ))}
    </div>
  );
};