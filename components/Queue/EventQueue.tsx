import React, { useState } from 'react';
import { useSystem } from '../../context/SystemContext';
import { useAuth } from '../../context/AuthContext';
import { EventStatus, Role, SystemEvent } from '../../types';
import { AlertCircle, Clock, PlayCircle, Trash2, RotateCcw, Box, ChevronDown, ChevronRight, FileJson } from 'lucide-react';

export const EventQueue: React.FC = () => {
  const { state, dispatch } = useSystem();
  const { user } = useAuth();
  
  const pending = state.eventQueue.filter(e => e.status === EventStatus.PENDING);
  const processing = state.eventQueue.filter(e => e.status === EventStatus.PROCESSING);
  const failed = state.eventQueue.filter(e => e.status === EventStatus.FAILED);

  const canAdmin = user?.role === Role.ADMIN;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      
      {/* Pending Column */}
      <QueueColumn 
        title="Pending" 
        icon={<Clock className="w-4 h-4 text-slate-500 dark:text-slate-400" />} 
        count={pending.length}
        color="slate"
      >
        {pending.map(evt => <EventCard key={evt.id} event={evt} color="slate" />)}
      </QueueColumn>

      {/* Processing Column */}
      <QueueColumn 
        title="Processing" 
        icon={<PlayCircle className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />} 
        count={processing.length}
        color="indigo"
      >
        {processing.map(evt => <EventCard key={evt.id} event={evt} color="indigo" />)}
      </QueueColumn>

      {/* Failed Column */}
      <QueueColumn 
        title="Failures / DLQ" 
        icon={<AlertCircle className="w-4 h-4 text-rose-500 dark:text-rose-400" />} 
        count={failed.length}
        color="rose"
        headerAction={
          canAdmin && failed.length > 0 && (
            <button 
              onClick={() => dispatch({ type: 'CLEAR_FAILED_EVENTS' })}
              className="text-[10px] text-rose-500 dark:text-rose-300 hover:text-rose-700 dark:hover:text-white flex items-center bg-rose-100 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 px-2 py-1 rounded-lg transition-colors shadow-sm"
            >
              <Trash2 className="w-3 h-3 mr-1" /> Clear All
            </button>
          )
        }
      >
        {failed.map(evt => (
          <EventCard 
            key={evt.id} 
            event={evt} 
            color="rose"
          />
        ))}
      </QueueColumn>
    </div>
  );
};

const QueueColumn: React.FC<{ 
  title: string; 
  icon: React.ReactNode; 
  count: number; 
  color: string;
  children: React.ReactNode;
  headerAction?: React.ReactNode;
}> = ({ title, icon, count, color, children, headerAction }) => {
    
  return (
    <div className="flex flex-col h-full glass-panel rounded-xl overflow-hidden min-h-[200px]">
      <div className="p-4 border-b border-gray-200 dark:border-white/5 flex justify-between items-center bg-slate-100/50 dark:bg-slate-800/20">
        <div className="flex items-center space-x-3">
          <div className={`p-1.5 rounded-lg neu-inset`}>
             {icon}
          </div>
          <h4 className="font-bold text-slate-700 dark:text-slate-200 text-sm tracking-wide">{title}</h4>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
              count > 0 
                ? `bg-${color === 'rose' ? 'rose' : color === 'indigo' ? 'indigo' : 'slate'}-100 dark:bg-${color === 'rose' ? 'rose' : color === 'indigo' ? 'indigo' : 'slate'}-500/20 text-${color === 'rose' ? 'rose' : color === 'indigo' ? 'indigo' : 'slate'}-600 dark:text-${color === 'rose' ? 'rose' : color === 'indigo' ? 'indigo' : 'slate'}-300 shadow-sm border border-${color === 'rose' ? 'rose' : color === 'indigo' ? 'indigo' : 'slate'}-200 dark:border-${color === 'rose' ? 'rose' : color === 'indigo' ? 'indigo' : 'slate'}-500/20` 
                : 'neu-inset text-slate-400 dark:text-slate-500'
          }`}>
            {count}
          </span>
        </div>
        {headerAction}
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-slate-50/50 dark:bg-slate-900/20">
        {children}
        {count === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 space-y-2 opacity-40 pb-8">
            <Box className="w-8 h-8" />
            <span className="text-xs italic font-medium">No Events</span>
          </div>
        )}
      </div>
    </div>
  );
};

const EventCard: React.FC<{ event: SystemEvent; color: string; action?: React.ReactNode }> = ({ event, color, action }) => {
  const { dispatch } = useSystem();
  const { user } = useAuth();
  const [showPayload, setShowPayload] = useState(false);
  
  const timestamp = new Date(event.timestamp);
  
  // Format: MMM DD, HH:MM:SS AM/PM
  const datePart = timestamp.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  const timePart = timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const formattedTimestamp = `${datePart}, ${timePart}`;

  const isFailed = event.status === EventStatus.FAILED;
  // Allow Admin OR Operator to retry events
  const canRetry = (user?.role === Role.ADMIN || user?.role === Role.OPERATOR) && isFailed;
  
  return (
  <div className={`p-4 rounded-xl text-sm transition-all duration-300 group relative neu-btn hover:-translate-y-1 hover:shadow-xl ${
      color === 'rose' ? 'border-rose-200 dark:border-rose-500/20' : 'border-slate-200 dark:border-slate-700/30'
  }`}>
    <div className="flex justify-between items-start mb-2">
      <span className="font-mono text-[10px] text-slate-500 opacity-70">{event.id}</span>
      <span className={`text-[10px] font-bold uppercase tracking-wider ${color === 'rose' ? 'text-rose-500 dark:text-rose-400' : 'text-indigo-500 dark:text-indigo-300'}`}>
          {event.type.split('_')[0]}
      </span>
    </div>
    
    <div className="text-slate-700 dark:text-slate-200 font-medium text-xs mb-3 truncate" title={event.type}>{event.type}</div>
    
    <div 
        className="mb-3 p-3 rounded-lg bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/5 shadow-inner flex flex-col justify-center cursor-help group/time transition-all duration-300 group-hover:bg-white dark:group-hover:bg-slate-900 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.2)] dark:group-hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] group-hover:border-indigo-500/30"
        title={`Full Timestamp: ${timestamp.toISOString()} (Local: ${timestamp.toString()})`}
    >
        <div className="flex items-center text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
            <Clock className="w-3 h-3 mr-1.5" /> Event Time
        </div>
        <div className="font-mono text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight">
             {formattedTimestamp}
        </div>
    </div>

    {/* Payload Toggle */}
    {event.payload && (
        <div className="mb-3">
            <button 
                onClick={() => setShowPayload(!showPayload)}
                className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-all focus:outline-none"
            >
                <span className="flex items-center">
                    <FileJson className="w-3 h-3 mr-1.5" />
                    Payload Data
                </span>
                {showPayload ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>
            {showPayload && (
                <div className="mt-2 p-2 rounded bg-slate-50 dark:bg-black/20 border border-gray-200 dark:border-white/5 overflow-hidden">
                    <pre className="text-[10px] font-mono text-slate-600 dark:text-slate-400 whitespace-pre-wrap break-all leading-relaxed">
                        {event.payload}
                    </pre>
                </div>
            )}
        </div>
    )}
    
    {/* Action Area - Checks if action prop is provided OR if internal retry logic applies */}
    {(action || canRetry) && (
        <div className="flex justify-end pt-2 border-t border-gray-200 dark:border-white/5 mt-1">
            {action ? action : (
                <button 
                  onClick={() => dispatch({ type: 'RETRY_EVENT', payload: { eventId: event.id } })}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-medium transition-all group/retry"
                >
                  <RotateCcw className="w-3.5 h-3.5 group-hover/retry:-rotate-180 transition-transform duration-500" />
                  <span>Retry Event</span>
                </button>
            )}
        </div>
    )}
    
    {event.errorMessage && (
        <div className="mt-4 p-3 rounded-lg bg-rose-100/50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-700/30 flex items-start gap-2 shadow-inner">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider mb-1">Failure Reason</p>
                <p className="text-xs text-rose-800 dark:text-rose-200 leading-relaxed font-medium break-words">
                    {event.errorMessage}
                </p>
            </div>
        </div>
    )}
  </div>
  );
};