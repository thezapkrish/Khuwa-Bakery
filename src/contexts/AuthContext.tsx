import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

export interface DbAdminUser {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: string;
}

export interface AdminAuthStatus {
  needsSetup: boolean;
  envPasswordConfigured: boolean;
  hasClaimedAdmin: boolean;
  adminEmail: string;
  supabaseConfigured: boolean;
}

interface AuthContextValue {
  firebaseUser: User | null;
  dbUser: DbAdminUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  authError: string | null;
  authStatus: AdminAuthStatus | null;
  refreshAuthStatus: () => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<boolean>;
  setupAdminPassword: (email: string, password: string) => Promise<boolean>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<DbAdminUser | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const sessionTokenRef = useRef<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth-status');
      if (res.ok) {
        const data = (await res.json()) as AdminAuthStatus;
        setAuthStatus(data);
      }
    } catch {
      // ignore transient network check failures
    }
  }, []);

  const syncBackendProfile = useCallback(async (user: User | null) => {
    if (sessionTokenRef.current) return;
    if (!user) {
      setDbUser(null);
      return;
    }
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/admin/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setDbUser(data.user || null);
        setAuthError(null);
      } else {
        setDbUser(null);
      }
    } catch {
      setDbUser(null);
    }
  }, []);

  useEffect(() => {
    refreshAuthStatus();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await syncBackendProfile(user);
      setLoading(false);
    });
    return () => unsub();
  }, [refreshAuthStatus, syncBackendProfile]);

  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.error || 'Invalid email or password.');
          return false;
        }
        sessionTokenRef.current = data.token;
        setSessionToken(data.token);
        setDbUser(data.user || null);
        return true;
      } catch (err: any) {
        setAuthError(err?.message || 'Sign-in could not be completed.');
        return false;
      }
    },
    []
  );

  const setupAdminPassword = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      try {
        const res = await fetch('/api/admin/setup-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.error || 'Unable to save admin password.');
          await refreshAuthStatus();
          return false;
        }
        sessionTokenRef.current = data.token;
        setSessionToken(data.token);
        setDbUser(data.user || null);
        await refreshAuthStatus();
        return true;
      } catch (err: any) {
        setAuthError(err?.message || 'Unable to complete initial setup.');
        return false;
      }
    },
    [refreshAuthStatus]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      await syncBackendProfile(cred.user);
    } catch (err: any) {
      setAuthError(err?.message || 'Sign-in could not be completed.');
    }
  }, [syncBackendProfile]);

  const logout = useCallback(async () => {
    sessionTokenRef.current = null;
    setSessionToken(null);
    setDbUser(null);
    setAuthError(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
    await refreshAuthStatus();
  }, [refreshAuthStatus]);

  const getToken = useCallback(async () => {
    if (sessionTokenRef.current) return sessionTokenRef.current;
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const isAuthenticated = Boolean(sessionToken || firebaseUser);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        isAuthenticated,
        loading,
        authError,
        authStatus,
        refreshAuthStatus,
        signInWithPassword,
        setupAdminPassword,
        signInWithGoogle,
        logout,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
