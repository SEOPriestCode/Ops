import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SystemProvider } from './context/SystemContext';
import { ThemeProvider } from './context/ThemeContext';
import { LoginPage } from './components/Auth/LoginPage';
import { Sidebar } from './components/Layout/Sidebar';
import { ServiceHealth } from './components/Dashboard/ServiceHealth';
import { MetricsChart } from './components/Dashboard/MetricsChart';
import { EventQueue } from './components/Queue/EventQueue';
import { AdminControls } from './components/Controls/AdminControls';
import { LogStream } from './components/Dashboard/LogStream';
import { SettingsPage } from './components/Settings/SettingsPage';

const AuthenticatedApp: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen font-sans flex text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-black transition-colors duration-300">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="flex-1 ml-20 lg:ml-64 flex flex-col min-h-screen relative z-0">
        <div className="flex-1 p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8 flex justify-between items-end">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                            {currentView === 'dashboard' && 'Mission Control'}
                            {currentView === 'queue' && 'Event Stream'}
                            {currentView === 'system' && 'Grid Status'}
                            {currentView === 'settings' && 'Configuration'}
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm font-mono opacity-80">
                            SYSTEM_ID: OP-429 // REALTIME_MONITORING
                        </p>
                    </div>
                </header>

                <div className="space-y-6">
                    {/* View: Dashboard */}
                    {currentView === 'dashboard' && (
                        <>
                            <ServiceHealth />
                            
                            {/* Telemetry Row: Chart + Logs */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
                                {/* Main Chart */}
                                <div className="lg:col-span-2 h-full flex flex-col">
                                    <MetricsChart />
                                </div>
                                
                                {/* Logs Section */}
                                <div className="lg:col-span-1 h-full flex flex-col">
                                    <LogStream />
                                </div>
                            </div>
                            
                            {/* Queue Summary - Stretched Full Width */}
                            <div className="glass-panel rounded-xl p-0 h-[450px] overflow-hidden flex flex-col shadow-lg mt-2">
                                <div className="p-4 border-b border-gray-200 dark:border-white/5 bg-slate-200/50 dark:bg-slate-900/40 flex justify-between items-center">
                                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Processing Queue Overview</h3>
                                    <button 
                                        onClick={() => setCurrentView('queue')}
                                        className="text-xs bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-white/5 px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 transition-all hover:text-indigo-600 dark:hover:text-white"
                                    >
                                        Full Screen View
                                    </button>
                                </div>
                                <div className="flex-1 overflow-hidden p-6 bg-slate-100/50 dark:bg-slate-900/10">
                                    <EventQueue />
                                </div>
                            </div>
                        </>
                    )}

                    {/* View: Queue */}
                    {currentView === 'queue' && (
                        <div className="space-y-6">
                            <div className="h-[600px] glass-panel rounded-xl p-6">
                                <EventQueue />
                            </div>
                            <div className="h-64">
                                <LogStream />
                            </div>
                        </div>
                    )}

                    {/* View: System */}
                    {currentView === 'system' && (
                        <div className="space-y-6">
                            <ServiceHealth />
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[400px]">
                                <MetricsChart />
                                <LogStream />
                            </div>
                        </div>
                    )}

                     {/* View: Settings */}
                     {currentView === 'settings' && (
                        <SettingsPage />
                    )}
                </div>
            </div>
        </div>
        
        {currentView !== 'settings' && <AdminControls />}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SystemProvider>
          <AuthenticatedApp />
        </SystemProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;