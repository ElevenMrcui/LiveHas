import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User, AuthChangeEvent } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { ApiResponse } from '../types';
import { createSuccessResponse, createErrorResponse } from '../utils/apiResponse';
import { useTranslation } from 'react-i18next';
import { useToast } from './ToastContext';
import { getErrorMessage } from '../utils/errors';

type AuthContextType = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signInWithPhone: (phone: string, password: string) => Promise<ApiResponse>;
  signUpWithPhone: (phone: string, password: string, nickname: string) => Promise<ApiResponse>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { t } = useTranslation();
  const toast = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithPhone = async (phone: string, password: string): Promise<ApiResponse> => {
    // For demo purposes, we might use email instead of phone if SMS is not configured
    // But let's try to stick to requirements. If phone auth is not enabled, we fallback to email.
    // The requirement says "Phone/Email", so let's use Email for simplicity in Supabase free tier as Phone requires SMS provider.
    // We will treat the input as email for now or append a fake domain if it looks like a phone number.
    
    let email = phone;
    if (!email.includes('@')) {
      email = `${phone}@example.com`;
    }
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        const message = getErrorMessage(error, t);
        toast.show(message, { type: 'error' });
        return createErrorResponse(message, error);
      }

      if (!data.session) {
        const message = t('auth.noSession');
        toast.show(message, { type: 'error' });
        return createErrorResponse(message, data);
      }

      setSession(data.session);
      setUser(data.user);

      return createSuccessResponse(data);
    } catch (error: any) {
      const message = getErrorMessage(error, t);
      toast.show(message, { type: 'error' });
      return createErrorResponse(message, error);
    }
  };

  const signUpWithPhone = async (phone: string, password: string, nickname: string): Promise<ApiResponse> => {
    let email = phone;
    if (!email.includes('@')) {
      email = `${phone}@example.com`;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nickname,
            phone, // Store original phone input in metadata
          },
        },
      });

      if (error) {
        const message = getErrorMessage(error, t);
        toast.show(message, { type: 'error' });
        return createErrorResponse(message, error);
      }

      return createSuccessResponse(data);
    } catch (error: any) {
      const message = getErrorMessage(error, t);
      toast.show(message, { type: 'error' });
      return createErrorResponse(message, error);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      const message = getErrorMessage(error, t);
      toast.show(message, { type: 'error' });
    }
  };

  return (
    <AuthContext.Provider value={{ session, user, loading, signInWithPhone, signUpWithPhone, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
