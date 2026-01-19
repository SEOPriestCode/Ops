import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Lock, ArrowRight, CheckCircle2, AlertCircle, Fingerprint, Command } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, verifyMfa, authStage } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    
    // Extract username from fake email for demo: admin@ops.co -> admin
    const username = email.split('@')[0];
    
    try {
        const result = await login(username, password);
        if (!result.success) {
            setError(result.error || 'Authentication failed');
        }
    } catch (err) {
        setError('System error occurred');
    } finally {
        setLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    
    const success = await verifyMfa(mfaCode);
    if (!success) {
        setError('Invalid authentication code');
        setLoading(false);
    }
    // Success handles redirect automatically via AuthContext state change
  };

  // Pre-fill helper for demo purposes
  const fillDemo = (role: string) => {
    setEmail(`${role}@ops.co`);
    setPassword('password');
    setError(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 lg:p-0 overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[0%] right-[0%] w-[40%] h-[60%] bg-emerald-600/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-5xl h-[650px] glass-panel-heavy rounded-3xl shadow-2xl flex overflow-hidden z-10">
        
        {/* Left Side: Brand & Visual */}
        <div className="hidden lg:flex w-1/2 bg-slate-900/50 flex-col justify-between p-12 relative border-r border-white/5">
           <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
           <div className="absolute inset-0 bg-gradient-to-b from-slate-900/0 via-slate-900/60 to-slate-900/90"></div>
           
           <div className="relative z-10">
                <div className="flex items-center space-x-3 text-indigo-400 mb-8">
                    <div className="p-2 neu-btn rounded-lg">
                        <Command className="w-6 h-6" />
                    </div>
                    <span className="font-bold tracking-wider text-xl">OPS.CONTROL</span>
                </div>
                <h1 className="text-4xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
                    Secure Operations <br/> Environment
                </h1>
                <p className="text-slate-400 max-w-sm leading-relaxed glass-panel p-4 rounded-xl text-sm">
                    Restricted access system for infrastructure management. All activities are monitored and logged.
                </p>
           </div>

           <div className="relative z-10 space-y-4">
                <div className="flex items-center space-x-3 text-sm text-slate-400">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                    <span>End-to-end Encrypted</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-slate-400">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></div>
                    <span>Biometric Ready</span>
                </div>
           </div>
        </div>

        {/* Right Side: Forms */}
        <div className="w-full lg:w-1/2 p-12 flex flex-col justify-center bg-slate-950/30 relative">
            
            {/* Stage 1: Credentials */}
            {authStage === 'CREDENTIALS' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-white mb-2">Sign In</h2>
                        <p className="text-slate-500 text-sm">Use your organizational ID to access the dashboard.</p>
                    </div>

                    <form onSubmit={handleCredentialsSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Work Email</label>
                            <input 
                                type="text" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full neu-inset rounded-xl px-4 py-3.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600"
                                placeholder="name@ops.co"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Password</label>
                            <input 
                                type="password" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full neu-inset rounded-xl px-4 py-3.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        {error && (
                            <div className="flex items-center space-x-2 text-rose-400 text-sm neu-inset bg-rose-950/10 p-3 rounded-lg border-rose-900/50">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-full neu-btn-primary text-white font-bold py-4 rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center group mt-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Continue</span>
                                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-6 border-t border-white/5">
                        <p className="text-[10px] text-center text-slate-500 mb-4 uppercase tracking-widest font-bold">Quick Demo Access</p>
                        <div className="flex justify-center space-x-4">
                            <button onClick={() => fillDemo('admin')} className="text-xs neu-btn text-indigo-400 px-4 py-2 rounded-lg transition-colors hover:text-indigo-300">Admin</button>
                            <button onClick={() => fillDemo('operator')} className="text-xs neu-btn text-emerald-400 px-4 py-2 rounded-lg transition-colors hover:text-emerald-300">Operator</button>
                            <button onClick={() => fillDemo('viewer')} className="text-xs neu-btn text-slate-400 px-4 py-2 rounded-lg transition-colors hover:text-slate-300">Viewer</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Stage 2: MFA */}
            {authStage === 'MFA_CHALLENGE' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                    <div className="mb-10 text-center">
                        <div className="w-20 h-20 neu-btn rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-400">
                            <Lock className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Two-Factor Authentication</h2>
                        <p className="text-slate-500 text-sm">Enter the 6-digit code from your authenticator app.</p>
                        <p className="text-xs text-slate-600 mt-2 font-mono bg-slate-800/50 inline-block px-2 py-1 rounded">Demo Code: 123456</p>
                    </div>

                    <form onSubmit={handleMfaSubmit} className="space-y-8">
                        <div className="flex justify-center">
                            <input 
                                type="text" 
                                value={mfaCode}
                                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                className="w-56 neu-inset rounded-xl px-4 py-4 text-center text-3xl tracking-[0.5em] font-mono text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:tracking-normal"
                                placeholder="000000"
                                autoFocus
                                required
                            />
                        </div>

                        {error && (
                            <div className="flex items-center justify-center space-x-2 text-rose-400 text-sm">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <button 
                            type="submit"
                            disabled={loading || mfaCode.length !== 6}
                            className="w-full neu-btn-primary text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <CheckCircle2 className="w-4 h-4 mr-2" />
                                    <span>Verify Identity</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>
            )}
        </div>
      </div>
      
      <div className="absolute bottom-4 text-center w-full text-[10px] text-slate-600 uppercase tracking-widest opacity-50 font-mono">
        Restricted System • Authorized Personnel Only • ID: 884-29-A
      </div>
    </div>
  );
};