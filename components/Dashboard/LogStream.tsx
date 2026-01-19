import React, { useEffect, useRef, useState } from 'react';
import { useSystem } from '../../context/SystemContext';
import { LogLevel } from '../../types';
import { Terminal, XCircle, CheckCircle, Info, AlertTriangle, ArrowDown } from 'lucide-react';

export const LogStream: React.FC = () => {
  const { state } = useSystem();
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);

  // Handle scroll events to toggle auto-scroll
  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      // Check if user is near the bottom (within 50px)
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
      
      setAutoScroll(isAtBottom);
      setShowScrollButton(!isAtBottom);
    }
  };

  // Effect to scroll to bottom when logs change, ONLY if autoScroll is true
  useEffect(() => {
    if (autoScroll && containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [state.logs, autoScroll]);

  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth'
      });
      setAutoScroll(true);
      setShowScrollButton(false);
    }
  };

  const getLevelStyle = (level: LogLevel) => {
    switch (level) {
      case LogLevel.INFO: return { color: 'text-blue-500 dark:text-blue-400', icon: Info };
      case LogLevel.WARN: return { color: 'text-amber-500 dark:text-amber-400', icon: AlertTriangle };
      case LogLevel.ERROR: return { color: 'text-rose-500 dark:text-rose-400', icon: XCircle };
      case LogLevel.SUCCESS: return { color: 'text-emerald-500 dark:text-emerald-400', icon: CheckCircle };
      default: return { color: 'text-slate-500 dark:text-slate-400', icon: Info };
    }
  };

  return (
    <div className="glass-panel rounded-xl shadow-lg flex flex-col h-full overflow-hidden border border-gray-200 dark:border-white/5 bg-slate-50 dark:bg-black/40 relative group">
      <div className="px-4 py-2 border-b border-gray-200 dark:border-white/5 flex items-center bg-slate-100/80 dark:bg-black/60 backdrop-blur-sm sticky top-0 z-10 shrink-0">
        <div className="flex space-x-1.5 mr-4">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500/20 border border-rose-500/50"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/50"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/50"></div>
        </div>
        <Terminal className="w-3 h-3 text-slate-500 mr-2" />
        <h3 className="font-mono text-xs text-slate-600 dark:text-slate-400 font-medium">system_logs.log</h3>
        <span className="ml-auto text-[10px] text-slate-500 dark:text-slate-600 font-mono">
           {autoScroll ? 'TAILING' : 'PAUSED'} • {state.logs.length} lines
        </span>
      </div>
      
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 font-mono text-xs custom-scrollbar bg-slate-50/50 dark:bg-transparent"
      >
        <div className="space-y-1">
          {state.logs.map(log => {
             const style = getLevelStyle(log.level);
             const Icon = style.icon;
             return (
                <div key={log.id} className="flex space-x-3 items-start p-1 rounded hover:bg-slate-200/50 dark:hover:bg-white/5 transition-colors group/item border border-transparent hover:border-gray-200 dark:hover:border-white/5">
                    <span className="text-slate-500 dark:text-slate-600 shrink-0 w-16 opacity-60">
                        {new Date(log.timestamp).toLocaleTimeString([], {hour12: false})}
                    </span>
                    <span className={`shrink-0 ${style.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-indigo-600 dark:text-indigo-300/80 shrink-0 w-24 truncate font-semibold" title={log.source}>
                        [{log.source}]
                    </span>
                    <span className="text-slate-700 dark:text-slate-300 break-all group-hover/item:text-slate-900 dark:group-hover/item:text-white transition-colors">
                        {log.message}
                    </span>
                </div>
             );
          })}
        </div>
      </div>

      {/* Floating Resume Button */}
      {showScrollButton && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center pointer-events-none">
            <button 
                onClick={scrollToBottom}
                className="pointer-events-auto bg-indigo-600/90 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-full shadow-lg shadow-black/20 backdrop-blur-md flex items-center space-x-2 text-xs font-medium transition-all transform hover:scale-105 border border-indigo-400/30"
            >
                <ArrowDown className="w-3 h-3 animate-bounce" />
                <span>Resume Stream</span>
            </button>
        </div>
      )}
    </div>
  );
};