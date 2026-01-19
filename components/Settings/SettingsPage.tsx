import React, { useState } from 'react';
import { useSystem } from '../../context/SystemContext';
import { useAuth } from '../../context/AuthContext';
import { Role, TrafficPattern } from '../../types';
import { AlertTriangle, Gauge, Lock, Settings as SettingsIcon, Shield, Power, RefreshCw, Layout, Monitor, Sliders } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { state, dispatch } = useSystem();
  const { user } = useAuth();
  
  const canEdit = user?.role === Role.ADMIN;
  const isOperator = user?.role === Role.OPERATOR || user?.role === Role.ADMIN;
  const [apiKeyVisible, setApiKeyVisible] = useState(false);

  // Local state for user preferences
  const [preferences, setPreferences] = useState({
      showHealth: true,
      showMetrics: true,
      showLogs: true,
      showQueue: true,
      defaultLogLevel: 'INFO',
      refreshInterval: 5
  });

  const toggleWidget = (key: string) => {
      // @ts-ignore
      setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="glass-panel rounded-xl p-6 border-l-4 border-indigo-500">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center">
            <SettingsIcon className="w-5 h-5 mr-3 text-indigo-500 dark:text-indigo-400" />
            System Configuration
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Configure operational parameters, ingress policies, and administrative overrides. 
            Changes apply immediately to the active cluster configuration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Traffic Control */}
          <div className="glass-panel rounded-xl p-6 space-y-6">
              <div className="flex items-center space-x-2 mb-4">
                  <Gauge className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
                  <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Traffic & Load Management</h3>
              </div>

              <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">Ingress Profile</label>
                  <div className="grid grid-cols-2 gap-3">
                      {Object.values(TrafficPattern).map((pattern) => (
                          <button
                            key={pattern}
                            onClick={() => isOperator && dispatch({ type: 'UPDATE_CONFIG', payload: { trafficPattern: pattern } })}
                            disabled={!isOperator}
                            className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                                state.config.trafficPattern === pattern
                                ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                                : 'bg-white dark:bg-slate-800/50 border-gray-200 dark:border-white/5 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                            } ${!isOperator ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                              {pattern}
                          </button>
                      ))}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2">
                      Defines the expected load curve for ingress controllers. 'BURST' allows for unthrottled traffic spikes.
                  </p>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-white/5">
                 <div className="flex items-center justify-between">
                     <div>
                         <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Auto-Scaling Groups</span>
                         <span className="text-xs text-slate-500">Enable dynamic instance provisioning</span>
                     </div>
                     <button
                        onClick={() => canEdit && dispatch({ type: 'UPDATE_CONFIG', payload: { autoScaleEnabled: !state.config.autoScaleEnabled } })}
                        disabled={!canEdit}
                        className={`w-12 h-6 rounded-full transition-colors relative ${
                            state.config.autoScaleEnabled ? 'bg-emerald-500 dark:bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                        } ${!canEdit ? 'opacity-50 cursor-not-allowed' : ''}`}
                     >
                         <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                             state.config.autoScaleEnabled ? 'left-7' : 'left-1'
                         }`}></div>
                     </button>
                 </div>
              </div>
          </div>

          {/* System Overrides */}
          <div className="glass-panel rounded-xl p-6 space-y-6">
              <div className="flex items-center space-x-2 mb-4">
                  <Shield className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                  <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Resilience Engineering</h3>
              </div>

              <div>
                  <div className="flex items-center justify-between mb-2">
                     <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Chaos Agents</span>
                     {state.config.failureInjectionMode && (
                         <span className="text-[10px] bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-300 px-2 py-0.5 rounded animate-pulse">ACTIVE</span>
                     )}
                  </div>
                  <p className="text-xs text-slate-500 mb-4">
                      Proactively tests system robustness by introducing controlled faults and latency.
                  </p>
                  <button
                     onClick={() => canEdit && dispatch({ type: 'TOGGLE_FAILURE_INJECTION', payload: !state.config.failureInjectionMode })}
                     disabled={!canEdit}
                     className={`w-full py-2 rounded-lg text-sm font-medium border transition-colors ${
                         state.config.failureInjectionMode 
                         ? 'bg-red-50 dark:bg-red-500/10 border-red-500/50 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20' 
                         : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                     }`}
                  >
                      {state.config.failureInjectionMode ? 'Disable Chaos Agents' : 'Enable Chaos Agents'}
                  </button>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-white/5">
                 <div className="flex items-center justify-between">
                     <div>
                         <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Maintenance Mode</span>
                         <span className="text-xs text-slate-500">Return 503 Service Unavailable globally</span>
                     </div>
                     <button
                        onClick={() => canEdit && dispatch({ type: 'UPDATE_CONFIG', payload: { maintenanceMode: !state.config.maintenanceMode } })}
                        disabled={!canEdit}
                        className={`w-12 h-6 rounded-full transition-colors relative ${
                            state.config.maintenanceMode ? 'bg-amber-500 dark:bg-amber-600' : 'bg-slate-300 dark:bg-slate-700'
                        } ${!canEdit ? 'opacity-50 cursor-not-allowed' : ''}`}
                     >
                         <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                             state.config.maintenanceMode ? 'left-7' : 'left-1'
                         }`}></div>
                     </button>
                 </div>
              </div>
          </div>
      </div>

      {/* User Preferences */}
      <div className="glass-panel rounded-xl p-6">
           <div className="flex items-center space-x-2 mb-6">
                <Layout className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">User Preferences</h3>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {/* Dashboard Layout */}
               <div className="space-y-4">
                   <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                       <Monitor className="w-3.5 h-3.5 mr-2" />
                       Dashboard Widgets
                   </h4>
                   <div className="space-y-3">
                       {[
                           { id: 'showHealth', label: 'Service Health Status', desc: 'Real-time grid view of node status' },
                           { id: 'showMetrics', label: 'Telemetry Charts', desc: 'Live throughput and error rate graphs' },
                           { id: 'showLogs', label: 'System Log Stream', desc: 'Tailing console logs for active cluster' },
                           { id: 'showQueue', label: 'Event Queue Summary', desc: 'Mini-view of pending processing jobs' }
                       ].map((widget) => (
                           <div key={widget.id} className="flex items-start justify-between p-3 rounded-lg border border-gray-100 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/30 transition-colors hover:border-indigo-500/20">
                               <div className="mr-4">
                                   <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{widget.label}</p>
                                   <p className="text-[10px] text-slate-500">{widget.desc}</p>
                               </div>
                               <button 
                                   onClick={() => toggleWidget(widget.id)}
                                   className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus:outline-none ${
                                       // @ts-ignore
                                       preferences[widget.id] ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'
                                   }`}
                               >
                                   <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                                       // @ts-ignore
                                       preferences[widget.id] ? 'translate-x-4.5' : 'translate-x-1'
                                   }`} />
                               </button>
                           </div>
                       ))}
                   </div>
               </div>

               {/* Defaults & Filters */}
               <div className="space-y-6">
                    <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center mb-3">
                            <Sliders className="w-3.5 h-3.5 mr-2" />
                            Default View Settings
                        </h4>
                        
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Default Log Level</label>
                                <select 
                                    value={preferences.defaultLogLevel}
                                    onChange={(e) => setPreferences(prev => ({ ...prev, defaultLogLevel: e.target.value }))}
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-white/10 text-slate-700 dark:text-slate-300 text-sm rounded-lg px-3 py-2.5 focus:ring-1 focus:ring-indigo-500 outline-none transition-shadow"
                                >
                                    <option value="INFO">INFO (Standard)</option>
                                    <option value="WARN">WARN (Elevated)</option>
                                    <option value="ERROR">ERROR (Critical Only)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                                    Refresh Interval (Poll Rate)
                                    <span className="float-right font-mono text-indigo-500">{preferences.refreshInterval}s</span>
                                </label>
                                <input 
                                    type="range" 
                                    min="1" 
                                    max="30" 
                                    step="1"
                                    value={preferences.refreshInterval}
                                    onChange={(e) => setPreferences(prev => ({ ...prev, refreshInterval: parseInt(e.target.value) }))}
                                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                                />
                                <div className="flex justify-between mt-1.5 text-[10px] text-slate-400 font-mono">
                                    <span>Realtime (1s)</span>
                                    <span>Eco (30s)</span>
                                </div>
                            </div>
                            
                            <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg border border-indigo-100 dark:border-indigo-500/20 text-xs text-indigo-700 dark:text-indigo-300 flex items-start gap-2">
                                <Layout className="w-4 h-4 shrink-0 mt-0.5" />
                                <p>Preferences are locally cached and will persist across sessions for your user profile.</p>
                            </div>
                        </div>
                    </div>
               </div>
           </div>
       </div>

      {/* Account Info */}
      <div className="glass-panel rounded-xl p-6">
           <div className="flex items-center space-x-2 mb-6">
                <Lock className="w-5 h-5 text-slate-400" />
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Account & Credentials</h3>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                   <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Principal Identity</label>
                   <div className="flex items-center space-x-3 bg-slate-100 dark:bg-slate-900/50 p-3 rounded-lg border border-gray-200 dark:border-white/5">
                       <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
                           {user?.username.charAt(0).toUpperCase()}
                       </div>
                       <div>
                           <p className="text-sm font-medium text-slate-800 dark:text-white">{user?.username}</p>
                           <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center">
                               {user?.role} 
                               <span className="mx-2">•</span> 
                               <span className="text-emerald-500 dark:text-emerald-400">Token Valid</span>
                           </p>
                       </div>
                   </div>
               </div>

               <div>
                   <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Cluster API Key</label>
                   <div className="relative">
                       <input 
                           type={apiKeyVisible ? "text" : "password"} 
                           value="sk_live_51Mz92...84x1"
                           readOnly
                           className="w-full bg-slate-100 dark:bg-slate-900/50 border border-gray-200 dark:border-white/5 rounded-lg px-4 py-3 text-sm text-slate-600 dark:text-slate-300 font-mono"
                       />
                       <button 
                           onClick={() => setApiKeyVisible(!apiKeyVisible)}
                           className="absolute right-3 top-2.5 text-xs text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                       >
                           {apiKeyVisible ? 'Hide' : 'Reveal'}
                       </button>
                   </div>
               </div>
           </div>
      </div>

      {/* Danger Zone */}
      {canEdit && (
          <div className="border border-red-500/20 bg-red-50 dark:bg-red-500/5 rounded-xl p-6">
              <div className="flex items-center space-x-2 mb-4">
                  <AlertTriangle className="w-5 h-5 text-red-500 dark:text-red-400" />
                  <h3 className="text-lg font-semibold text-red-600 dark:text-red-400">Danger Zone</h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  Administrative actions that affect data integrity or service availability.
              </p>

              <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
                  <button 
                    onClick={() => dispatch({ type: 'CLEAR_FAILED_EVENTS' })}
                    className="flex items-center justify-center px-4 py-2 bg-red-100 dark:bg-red-900/20 border border-red-500/30 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/40 text-sm font-medium transition-colors"
                  >
                      <Power className="w-4 h-4 mr-2" />
                      Flush Dead Letter Queue
                  </button>
                   <button 
                    onClick={() => {
                        dispatch({ type: 'UPDATE_CONFIG', payload: { simulationSpeed: 0 } });
                        setTimeout(() => dispatch({ type: 'UPDATE_CONFIG', payload: { simulationSpeed: 1 } }), 1000);
                    }}
                    className="flex items-center justify-center px-4 py-2 bg-red-100 dark:bg-red-900/20 border border-red-500/30 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/40 text-sm font-medium transition-colors"
                  >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      System Warm Restart
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};