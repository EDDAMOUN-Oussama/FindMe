import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as Linking from 'expo-linking';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializationError, setInitializationError] = useState(null);

  useEffect(() => {
    let active = true;

    const handleAuthUrl = async (url) => {
      try {
        const parsed = new URL(url);
        const callbackPath = parsed.pathname.replace(/^\/--(?=\/)/, '');
        const isCallback =
          callbackPath === '/auth/callback' ||
          (parsed.hostname === 'auth' && callbackPath === '/callback');
        if (!isCallback) return;

        const hash = new URLSearchParams(parsed.hash.replace(/^#/, ''));
        const errorMessage =
          parsed.searchParams.get('error_description') ||
          hash.get('error_description');
        if (errorMessage) throw new Error(errorMessage);

        const code = parsed.searchParams.get('code');
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          return;
        }

        const accessToken =
          parsed.searchParams.get('access_token') || hash.get('access_token');
        const refreshToken =
          parsed.searchParams.get('refresh_token') || hash.get('refresh_token');
        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
        }
      } catch (error) {
        if (active) setInitializationError(error.message || 'Échec de la vérification du lien.');
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        setLoading(false);
      }
    });

    const linkingSubscription = Linking.addEventListener('url', ({ url }) => {
      void handleAuthUrl(url);
    });
    Linking.getInitialURL()
      .then((url) => (url ? handleAuthUrl(url) : undefined))
      .catch((error) => {
        if (active) {
          setInitializationError(error.message || 'Impossible de lire le lien de vérification.');
        }
      });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setInitializationError(error.message);
      } else {
        setSession(data.session);
      }
      setLoading(false);
    }).catch((error) => {
      if (!active) return;
      setInitializationError(error.message || 'Impossible de restaurer la session.');
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
      linkingSubscription.remove();
    };
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      initializationError,
      signOut: () => supabase.auth.signOut(),
    }),
    [initializationError, loading, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans AuthProvider.');
  }
  return context;
}
