import React from 'react';
import { useSystem } from '../../context/SystemContext';
import { useTheme } from '../../context/ThemeContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';

export const MetricsChart: React.FC = () => {
  const { state } = useSystem();
  const { theme } = useTheme();

  // Colors based on theme
  const gridColor = theme === 'dark' ? '#1e293b' : '#e2e8f0';
  const axisTextColor = theme === 'dark' ? '#475569' : '#64748b';
  const tooltipBg = theme === 'dark' ? '#0f172a' : '#ffffff';
  const tooltipBorder = theme === 'dark' ? '#334155' : '#e2e8f0';
  const tooltipText = theme === 'dark' ? '#f1f5f9' : '#0f172a';

  return (
    <div className="glass-panel rounded-xl p-6 shadow-lg h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center tracking-wide">
            <Activity className="w-4 h-4 text-indigo-500 mr-2" />
            LIVE TELEMETRY
          </h3>
          <div className="flex items-center space-x-4 text-[10px] font-mono">
             <div className="flex items-center">
                <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></div>
                <span className="text-slate-500 dark:text-slate-400">THROUGHPUT</span>
             </div>
             <div className="flex items-center">
                <div className="w-2 h-2 rounded-full bg-rose-500 mr-2"></div>
                <span className="text-slate-500 dark:text-slate-400">ERRORS</span>
             </div>
          </div>
      </div>
      
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={state.metricsHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorThroughput" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorError" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis 
              dataKey="timestamp" 
              tickFormatter={(ts) => new Date(ts).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})} 
              stroke={axisTextColor}
              tick={{fontSize: 10, fontFamily: 'monospace', fill: axisTextColor}}
              interval={10}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis 
                yAxisId="left" 
                stroke={axisTextColor}
                tick={{fontSize: 10, fontFamily: 'monospace', fill: axisTextColor}}
                tickLine={false}
                axisLine={false}
                dx={-10}
            />
            <YAxis 
                yAxisId="right" 
                orientation="right" 
                stroke={axisTextColor}
                tick={{fontSize: 10, fontFamily: 'monospace', fill: axisTextColor}}
                tickLine={false}
                axisLine={false}
                dx={10}
            />
            <Tooltip 
              contentStyle={{ 
                  backgroundColor: tooltipBg, 
                  borderColor: tooltipBorder, 
                  color: tooltipText, 
                  borderRadius: '8px', 
                  fontSize: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              itemStyle={{ color: tooltipText }}
              labelStyle={{ color: axisTextColor, marginBottom: '0.5rem', fontFamily: 'monospace' }}
              labelFormatter={(ts) => new Date(ts).toLocaleTimeString()}
            />
            <Area 
                yAxisId="left"
                type="monotone" 
                dataKey="throughput" 
                stroke="#10b981" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorThroughput)" 
                isAnimationActive={false}
            />
            <Area 
                yAxisId="right"
                type="monotone" 
                dataKey="errorRate" 
                stroke="#f43f5e" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorError)" 
                isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};