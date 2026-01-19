import React, { createContext, useContext, useState } from 'react';
import { User, Role } from '../types';
import { MOCK_USERS } from '../services/mockData';

export type AuthStage = 'CREDENTIALS' | 'MFA_CHALLENGE' | 'AUTHENTICATED';

interface AuthContextType {
  user: User | null;
  authStage: AuthStage;
  login: (username: string, password?: string) => Promise<{ success: boolean; requiresMfa?: boolean; error?: string }>;
  verifyMfa: (code: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authStage, setAuthStage] = useState<AuthStage>('CREDENTIALS');
  const [tempUser, setTempUser] = useState<User | null>(null);

  const login = async (username: string, password?: string) => {
    // Simulate API network latency
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // In a real app, we'd check password hash. 
    // Here we just accept 'password' or allow blank for the demo buttons in previous version (backward compatibility if needed)
    // But for the new UI, we assume specific inputs.
    
    const foundUser = MOCK_USERS.find(u => u.username === username || u.username === username.toLowerCase());
    
    if (foundUser) {
      if (password && password !== 'password') {
          return { success: false, error: 'Invalid password' };
      }

      // Store user temporarily until MFA passes
      setTempUser({ ...foundUser, role: foundUser.role as Role });
      setAuthStage('MFA_CHALLENGE');
      return { success: true, requiresMfa: true };
    }
    
    return { success: false, error: 'User not found' };
  };

  const verifyMfa = async (code: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (code === '123456' && tempUser) {
        setUser(tempUser);
        setAuthStage('AUTHENTICATED');
        setTempUser(null);
        return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setTempUser(null);
    setAuthStage('CREDENTIALS');
  };

  return (
    <AuthContext.Provider value={{ 
        user, 
        authStage,
        login, 
        verifyMfa,
        logout, 
        isAuthenticated: authStage === 'AUTHENTICATED' && !!user 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
