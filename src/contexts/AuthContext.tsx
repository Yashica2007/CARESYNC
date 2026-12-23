import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { EmailOtpType } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  DEMO_CAREGIVER_USER,
  DEMO_ELDERLY_USER,
} from '@/data/demoData';
import {
  loadCurrentUser,
  saveCurrentUser,
} from '@/services/storageService';
import { LanguageCode, UserProfile, UserRole } from '@/types/caresync';

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  familyCode?: string;
  language?: LanguageCode;
}

export interface EmailVerificationResult {
  status: 'verified' | 'missing_token';
  email?: string;
}

interface AuthContextValue {
  currentUser: UserProfile | null;
  loading: boolean;
  loginAsDemo: (role: UserRole) => Promise<UserProfile>;
  loginWithCredentials: (
    email: string,
    password: string,
    role: UserRole
  ) => Promise<UserProfile>;
  registerAccount: (payload: RegisterPayload) => Promise<{ needsVerification: boolean }>;
  completeEmailVerification: (params: {
    code?: string | null;
    tokenHash?: string | null;
    type?: string | null;
    hasAccessToken?: boolean;
  }) => Promise<EmailVerificationResult>;
  updateCurrentUserProfile: (updates: Partial<UserProfile>) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const VALID_OTP_TYPES: EmailOtpType[] = ['signup', 'email', 'recovery', 'invite', 'magiclink'];

// Deduplicate PKCE/OTP verification calls across React 18 StrictMode remounts
const inFlightVerifications = new Map<string, Promise<EmailVerificationResult>>();

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const currentUserRef = useRef<UserProfile | null>(null);
  const skipAuthChangeRef = useRef(false);

  const persistUser = useCallback((user: UserProfile | null) => {
    currentUserRef.current = user;
    setCurrentUser(user);
    saveCurrentUser(user);
  }, []);

  const fetchProfile = useCallback(
    async (userId: string, email: string, retryOnce = true): Promise<UserProfile> => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if ((error || !data) && retryOnce) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        return fetchProfile(userId, email, false);
      }

      if (error || !data) {
        throw new Error(error?.message || 'Profile not found.');
      }

      if (data.role !== 'elderly' && data.role !== 'caregiver') {
        throw new Error('Invalid account role.');
      }

      return {
        id: userId,
        name: data.full_name || '',
        email,
        phone: data.phone || '',
        role: data.role as UserRole,
        familyCode: data.family_code || '',
        connectedElderlyIds: [],
        isDemo: false,
      };
    },
    []
  );

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      try {
        if (!isSupabaseConfigured) {
          const saved = loadCurrentUser();
          if (saved?.isDemo && mounted) {
            persistUser(saved);
          }
          return;
        }

        // Let AuthCallbackPage handle session exchange exclusively on /auth/callback
        if (
          typeof window !== 'undefined' &&
          window.location.pathname.startsWith('/auth/callback')
        ) {
          return;
        }

        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error) throw error;

        if (session?.user && mounted) {
          if (!session.user.email_confirmed_at) {
            await supabase.auth.signOut();
            persistUser(null);
            return;
          }
          const profile = await fetchProfile(
            session.user.id,
            session.user.email || ''
          );
          if (mounted) persistUser(profile);
          return;
        }

        const saved = loadCurrentUser();
        if (saved?.isDemo && mounted) {
          persistUser(saved);
        } else if (mounted) {
          persistUser(null);
        }
      } catch (error) {
        console.error('Session restoration failed:', error);
        const saved = loadCurrentUser();
        if (saved?.isDemo && mounted) {
          persistUser(saved);
        } else if (mounted) {
          persistUser(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void restoreSession();

    if (!isSupabaseConfigured) {
      return () => {
        mounted = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (skipAuthChangeRef.current) return;
      if (
        typeof window !== 'undefined' &&
        (window.location.pathname.startsWith('/auth/callback') ||
          window.location.pathname.startsWith('/register'))
      ) {
        return;
      }

      if (event === 'SIGNED_OUT') {
        if (!currentUserRef.current?.isDemo) {
          persistUser(null);
        }
        return;
      }

      if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') &&
        session?.user
      ) {
        if (!session.user.email_confirmed_at) {
          return;
        }
        if (currentUserRef.current?.id === session.user.id && !currentUserRef.current?.isDemo) {
          return;
        }
        void fetchProfile(session.user.id, session.user.email || '')
          .then((profile) => {
            if (mounted && !skipAuthChangeRef.current) {
              persistUser(profile);
            }
          })
          .catch((err) => {
            console.error('Auth state profile fetch failed:', err);
          });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile, persistUser]);

  const loginAsDemo = async (role: UserRole): Promise<UserProfile> => {
    if (isSupabaseConfigured && currentUserRef.current && !currentUserRef.current.isDemo) {
      skipAuthChangeRef.current = true;
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore signOut error when switching to local demo
      } finally {
        skipAuthChangeRef.current = false;
      }
    }

    const profile: UserProfile =
      role === 'elderly'
        ? { ...DEMO_ELDERLY_USER, isDemo: true }
        : { ...DEMO_CAREGIVER_USER, isDemo: true };

    persistUser(profile);
    return profile;
  };

  const loginWithCredentials = async (
    email: string,
    password: string,
    role: UserRole
  ): Promise<UserProfile> => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured. Check your environment variables.');
    }

    skipAuthChangeRef.current = true;
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;
      if (!data.user) throw new Error('Login failed.');

      if (!data.user.email_confirmed_at) {
        await supabase.auth.signOut();
        persistUser(null);
        throw new Error('EMAIL_NOT_CONFIRMED');
      }

      const profile = await fetchProfile(
        data.user.id,
        data.user.email || email.trim()
      );

      if (profile.role !== role) {
        await supabase.auth.signOut();
        persistUser(null);
        throw new Error(`ROLE_MISMATCH:${profile.role}`);
      }

      persistUser(profile);
      return profile;
    } finally {
      skipAuthChangeRef.current = false;
    }
  };

  const registerAccount = async (
    payload: RegisterPayload
  ): Promise<{ needsVerification: boolean }> => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured. Check your environment variables.');
    }

    skipAuthChangeRef.current = true;
    try {
      const redirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback`
          : undefined;

      const { data, error } = await supabase.auth.signUp({
        email: payload.email.trim(),
        password: payload.password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            full_name: payload.name.trim(),
            role: payload.role,
            phone: payload.phone.trim(),
            family_code:
              payload.role === 'caregiver'
                ? payload.familyCode?.trim().toUpperCase() || ''
                : '',
            language: payload.language || 'en',
          },
        },
      });

      if (error) throw error;

      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        throw new Error('ACCOUNT_EXISTS');
      }

      if (!data.session || !data.user?.email_confirmed_at) {
        if (data.session) {
          await supabase.auth.signOut();
        }
        persistUser(null);
        return { needsVerification: true };
      }

      const profile = await fetchProfile(
        data.user.id,
        data.user.email || payload.email.trim()
      );
      persistUser(profile);
      return { needsVerification: false };
    } finally {
      skipAuthChangeRef.current = false;
    }
  };

  const completeEmailVerification = useCallback(
    async (params: {
      code?: string | null;
      tokenHash?: string | null;
      type?: string | null;
      hasAccessToken?: boolean;
    }): Promise<EmailVerificationResult> => {
      if (!isSupabaseConfigured) {
        throw new Error('Supabase is not configured. Check your environment variables.');
      }

      const dedupeKey = `${params.code ?? ''}|${params.tokenHash ?? ''}|${params.hasAccessToken ? 'hash' : ''}`;
      const existing = inFlightVerifications.get(dedupeKey);
      if (existing) return existing;

      const run = (async (): Promise<EmailVerificationResult> => {
        skipAuthChangeRef.current = true;
        try {
          let activeSession = (await supabase.auth.getSession()).data.session;
          let verifiedEmail: string | undefined = activeSession?.user?.email ?? undefined;

          if (!activeSession && params.code) {
            const { data, error } = await supabase.auth.exchangeCodeForSession(params.code);
            if (error) {
              const retryRes = await supabase.auth.getSession();
              if (retryRes.data.session) {
                activeSession = retryRes.data.session;
              } else {
                throw error;
              }
            } else {
              activeSession = data.session;
            }
            verifiedEmail = activeSession?.user?.email ?? verifiedEmail;
          } else if (!activeSession && params.tokenHash) {
            const otpType: EmailOtpType = VALID_OTP_TYPES.includes(params.type as EmailOtpType)
              ? (params.type as EmailOtpType)
              : 'signup';
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: params.tokenHash,
              type: otpType,
            });
            if (error) throw error;
            activeSession = data.session;
            verifiedEmail =
              data.session?.user?.email ?? data.user?.email ?? verifiedEmail;
          } else if (!activeSession && params.hasAccessToken) {
            await new Promise((resolve) => setTimeout(resolve, 450));
            activeSession = (await supabase.auth.getSession()).data.session;
            verifiedEmail = activeSession?.user?.email ?? verifiedEmail;
          }

          const hasAnyProof = Boolean(
            activeSession?.user || params.code || params.tokenHash || params.hasAccessToken
          );
          if (!hasAnyProof) {
            return { status: 'missing_token' };
          }

          if (activeSession?.user && !activeSession.user.email_confirmed_at) {
            throw new Error('EMAIL_NOT_CONFIRMED');
          }

          // Sign out temporary verification session so user signs in cleanly on /login with role check
          if (activeSession) {
            await supabase.auth.signOut();
          }
          persistUser(null);

          return { status: 'verified', email: verifiedEmail };
        } finally {
          skipAuthChangeRef.current = false;
        }
      })();

      inFlightVerifications.set(dedupeKey, run);
      try {
        return await run;
      } finally {
        window.setTimeout(() => {
          inFlightVerifications.delete(dedupeKey);
        }, 2000);
      }
    },
    [persistUser]
  );

  const updateCurrentUserProfile = (updates: Partial<UserProfile>) => {
    if (!currentUserRef.current) return;
    const updated = { ...currentUserRef.current, ...updates };
    persistUser(updated);

    if (updated.isDemo || !isSupabaseConfigured) return;

    void supabase
      .from('profiles')
      .update({
        full_name: updated.name,
        phone: updated.phone,
        family_code: updated.familyCode,
      })
      .eq('id', updated.id)
      .then(({ error }) => {
        if (error) console.error('Profile update failed:', error);
      });
  };

  const logout = async () => {
    const wasDemo = currentUserRef.current?.isDemo;
    persistUser(null);
    if (wasDemo || !isSupabaseConfigured) return;

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        loginAsDemo,
        loginWithCredentials,
        registerAccount,
        completeEmailVerification,
        updateCurrentUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
