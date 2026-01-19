import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const [selectedUser, setSelectedUser] = useState('admin');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await login(selectedUser);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-8">
        <div className="flex justify-center mb-8">
          <div className="p-3 bg-indigo-500/10 rounded-full border border-indigo-500/20">
            <ShieldCheck className="w-10 h-10 text-indigo-500" />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-center text-slate-100 mb-2">Internal Access</h2>
        <p className="text-center text-slate-500 text-sm mb-8">Select a role to simulate authentication level.</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Select Persona</label>
            <div className="grid grid-cols-1 gap-3">
              {[
                { id: 'admin', label: 'SysAdmin', desc: 'Full control, chaos injection' },
                { id: 'operator', label: 'Operator', desc: 'Restart services, view data' },
                { id: 'viewer', label: 'Auditor', desc: 'Read-only access' }
              ].map(option => (
                <div 
                    key={option.id}
                    onClick={() => setSelectedUser(option.id)}
                    className={`cursor-pointer border rounded-lg p-3 flex items-center justify-between transition-all ${
                        selectedUser === option.id 
                        ? 'border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500' 
                        : 'border-slate-700 hover:border-slate-600 bg-slate-800'
                    }`}
                >
                    <div>
                        <div className={`font-medium ${selectedUser === option.id ? 'text-indigo-400' : 'text-slate-300'}`}>
                            {option.label}
                        </div>
                        <div className="text-xs text-slate-500">{option.desc}</div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border ${
                        selectedUser === option.id 
                        ? 'border-4 border-indigo-500' 
                        : 'border-slate-600'
                    }`}></div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-lg transition-colors mt-6 disabled:opacity-50 flex justify-center"
          >
            {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            ) : 'Authenticate System Access'}
          </button>
        </form>
      </div>
    </div>
  );
};
