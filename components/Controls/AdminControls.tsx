import React from 'react';
import { useSystem } from '../../context/SystemContext';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { Skull, PlusCircle } from 'lucide-react';
import { generateRandomEvent } from '../../services/mockData';

export const AdminControls: React.FC = () => {
  const { state, dispatch } = useSystem();
  const { user } = useAuth();

  // Only Admin can inject failure or spam events
  if (user?.role !== Role.ADMIN) return null;

  const handleSpam = () => {
    for (let i = 0; i < 5; i++) {
        dispatch({ type: 'ADD_EVENT', payload: generateRandomEvent() });
    }
  };

  return (
    <div className="bg-white/80 dark:bg-black/80 backdrop-blur-md border-t border-gray-200 dark:border-white/10 p-4 sticky bottom-0 z-10">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Admin Controls</h3>
            <div className="h-6 w-px bg-slate-300 dark:bg-white/10"></div>
            
            <button
                onClick={() => dispatch({ type: 'TOGGLE_FAILURE_INJECTION', payload: !state.config.failureInjectionMode })}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                    state.config.failureInjectionMode 
                    ? 'bg-red-100 dark:bg-red-900/20 border-red-500 text-red-600 dark:text-red-400 animate-pulse' 
                    : 'neu-btn text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
            >
                <Skull className="w-4 h-4" />
                <span>Chaos Agents: {state.config.failureInjectionMode ? 'ACTIVE' : 'IDLE'}</span>
            </button>

            <button
                onClick={handleSpam}
                className="flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-medium neu-btn text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
            >
                <PlusCircle className="w-4 h-4" />
                <span>Trigger Synthetic Load</span>
            </button>
        </div>
        
        <div className="text-xs text-slate-500 dark:text-slate-600 font-mono">
            System Time: {state.lastTick}
        </div>
      </div>
    </div>
  );
};