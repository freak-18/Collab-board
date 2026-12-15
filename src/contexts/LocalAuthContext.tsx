import { createContext, useContext, useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

interface User {
  id: string;
  email: string;
  displayName?: string;
  avatarColor?: string;
  avatarImage?: string;
}

interface AuthContextType {
  user: User | null;
  session: any;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<{ email: string; otp?: string }>;
  sendEmailOtp: (email: string) => Promise<string>;
  verifyGoogleOtp: (email: string, otp: string) => Promise<void>;
  updateProfile: (updates: {
    displayName?: string;
    avatarColor?: string;
    avatarImage?: string;
    currentPassword?: string;
    newPassword?: string;
    deleteAccount?: boolean;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/api/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
    } else throw new Error(data.error);
  };

  const signUp = async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
    } else throw new Error(data.error);
  };

  const signOut = async () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const signInWithGoogle = async (): Promise<{ email: string; otp?: string }> => {
    // No Google SDK — user types their Gmail, server sends OTP directly
    throw new Error('USE_EMAIL_OTP');
  };

  const sendEmailOtp = async (email: string): Promise<string> => {
    const res = await fetch(`${API_URL}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to send OTP');
    return data.otp; // always returned from server
  };

  const verifyGoogleOtp = async (email: string, otp: string) => {
    const res = await fetch(`${API_URL}/api/auth/google-verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setUser(data.user);
    localStorage.setItem('user', JSON.stringify(data.user));
  };

  const updateProfile = async (updates: {
    displayName?: string;
    avatarColor?: string;
    avatarImage?: string;
    currentPassword?: string;
    newPassword?: string;
    deleteAccount?: boolean;
  }) => {
    if (!user) throw new Error('Not authenticated');
    const res = await fetch(`${API_URL}/api/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, email: user.email, ...updates }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    if (updates.deleteAccount) return;
    const updated = { ...user, ...data.user };
    setUser(updated);
    localStorage.setItem('user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, session: null, loading, signIn, signUp, signOut, signInWithGoogle, sendEmailOtp, verifyGoogleOtp, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
