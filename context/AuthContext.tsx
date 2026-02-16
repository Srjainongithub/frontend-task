'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      
      // ✅ Cookie bhi set karo from localStorage on page load
      document.cookie = `token=${storedToken}; path=/; max-age=604800; SameSite=Lax`;
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error);
      }

      // ✅ Set state
      setUser(data.user);
      setToken(data.token);
      
      // ✅ Set localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // ✅ Set cookie for middleware
      document.cookie = `token=${data.token}; path=/; max-age=604800; SameSite=Lax`;
      
      console.log('✅ Login successful, redirecting to dashboard...');
      
      // ✅ Redirect
      router.push('/dashboard');
      
    } catch (error: any) {
      console.error('❌ Login error:', error);
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error);
      }

      // ✅ Set state
      setUser(data.user);
      setToken(data.token);
      
      // ✅ Set localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // ✅ Set cookie for middleware
      document.cookie = `token=${data.token}; path=/; max-age=604800; SameSite=Lax`;
      
      console.log('✅ Registration successful, redirecting to dashboard...');
      
      // ✅ Redirect
      router.push('/dashboard');
      
    } catch (error: any) {
      console.error('❌ Registration error:', error);
      throw error;
    }
  };

  const logout = () => {
    // ✅ Clear state
    setUser(null);
    setToken(null);
    
    // ✅ Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // ✅ Clear cookie
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    
    console.log('✅ Logged out, redirecting to login...');
    
    // ✅ Redirect
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};