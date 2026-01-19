import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { LayoutDashboard, List, Activity, LogOut, Command, User as UserIcon, Settings, Sun, Moon } from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'queue', label: 'Event Queue', icon: List },
    { id: 'system', label: 'System Health', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-20 lg:w-64 glass-panel-heavy border-r border-gray-200 dark:border-white/5 flex flex-col h-screen fixed left-0 top-0 z-50 transition-all duration-300">
      <div className="p-6 border-b border-gray-200 dark:border-white/5 flex items-center justify-center lg:justify-start">
        <div className="w-10 h-10 neu-btn rounded-xl flex items-center justify-center shrink-0 text-indigo-500 dark:text-indigo-400">
             <Command className="w-6 h-6" />
        </div>
        <div className="ml-4 hidden lg:block">
            <h1 className="text-sm font-bold text-slate-800 dark:text-white tracking-wide">OPS.CONTROL</h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Internal Systems</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-4 mt-2">
        {navItems.map(item => (
            <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center justify-center lg:justify-start space-x-0 lg:space-x-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                    currentView === item.id 
                    ? 'neu-btn-primary text-white' 
                    : 'neu-btn text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-slate-200'
                }`}
            >
                <item.icon className={`w-5 h-5 ${currentView === item.id ? 'animate-pulse-slow' : ''}`} />
                <span className="hidden lg:block">{item.label}</span>
            </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-white/5 space-y-4">
        {/* Theme Toggle */}
        <button 
            onClick={toggleTheme}
            className="w-full flex items-center justify-center lg:justify-start space-x-0 lg:space-x-3 px-3 py-3 rounded-xl text-sm text-slate-600 dark:text-slate-400 neu-btn hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="hidden lg:block">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <div className="flex items-center space-x-3 px-2 hidden lg:flex">
             <div className="w-10 h-10 rounded-full neu-inset flex items-center justify-center border border-gray-200 dark:border-white/5 bg-slate-100 dark:bg-transparent">
                <UserIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
             </div>
             <div className="overflow-hidden">
                <p className="text-sm font-medium text-slate-700 dark:text-white truncate">{user?.username}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{user?.role}</p>
             </div>
        </div>
        
        <button 
            onClick={logout}
            className="w-full flex items-center justify-center lg:justify-start space-x-0 lg:space-x-3 px-3 py-3 rounded-xl text-sm text-slate-600 dark:text-slate-400 neu-btn hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
            title="Sign Out"
        >
            <LogOut className="w-5 h-5" />
            <span className="hidden lg:block">Disconnect</span>
        </button>
      </div>
    </div>
  );
};