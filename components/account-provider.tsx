'use client';

import type { User } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

type AccountProfile = { display_name: string | null; username: string | null; avatar_url: string | null };
type NewsletterStatus = 'loading' | 'not_subscribed' | 'subscribed' | 'unsubscribed' | 'suppressed' | 'unavailable';
type AccountValue = {
  user: User | null;
  profile: AccountProfile | null;
  ready: boolean;
  newsletterStatus: NewsletterStatus;
  signInWithGoogle: (newsletterOptIn?: boolean) => Promise<void>;
  setNewsletterSubscribed: (subscribed: boolean) => Promise<void>;
  signOut: () => Promise<void>;
};

const AccountContext = createContext<AccountValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [newsletterStatus, setNewsletterStatus] = useState<NewsletterStatus>('loading');

  useEffect(() => {
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      setUser(session?.user ?? null);
      setReady(true);
    });
    return () => { alive = false; data.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    let alive = true;
    if (!user) { setProfile(null); return; }
    void supabase.from('account_profiles').select('display_name,username,avatar_url').eq('user_id', user.id).maybeSingle().then(({ data }) => {
      if (alive) setProfile(data ?? null);
    });
    return () => { alive = false; };
  }, [user]);

  async function newsletterRequest(path: string, method = 'GET', body?: Record<string, string>) {
    const { data } = await supabase.auth.getSession();
    if (!data.session?.access_token) throw new Error('Sign in to update your newsletter preference.');
    const response = await fetch(path, {
      method,
      headers: { Authorization: `Bearer ${data.session.access_token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'The newsletter preference could not be updated.');
    return payload;
  }

  useEffect(() => {
    if (!user) { setNewsletterStatus('not_subscribed'); return; }
    let alive = true;
    const pendingOptIn = sessionStorage.getItem('capitalsense-newsletter-opt-in') === 'yes';
    void newsletterRequest(
      pendingOptIn ? '/api/newsletter/subscribe' : '/api/newsletter/status',
      pendingOptIn ? 'POST' : 'GET',
      pendingOptIn ? { source: 'sign_in_checkbox' } : undefined,
    )
      .then((payload) => {
        if (!alive) return;
        if (pendingOptIn) sessionStorage.removeItem('capitalsense-newsletter-opt-in');
        setNewsletterStatus(payload.preference?.status || payload.status || 'not_subscribed');
      })
      .catch(() => { if (alive) setNewsletterStatus('unavailable'); });
    return () => { alive = false; };
  }, [user]);

  const value = useMemo<AccountValue>(() => ({
    user,
    profile,
    ready,
    newsletterStatus,
    signInWithGoogle: async (newsletterOptIn = false) => {
      if (newsletterOptIn) sessionStorage.setItem('capitalsense-newsletter-opt-in', 'yes');
      else sessionStorage.removeItem('capitalsense-newsletter-opt-in');
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/`, queryParams: { prompt: 'select_account' } },
      });
      if (error) throw error;
    },
    setNewsletterSubscribed: async (subscribed) => {
      const payload = await newsletterRequest(
        subscribed ? '/api/newsletter/subscribe' : '/api/newsletter/unsubscribe',
        'POST',
        subscribed ? { source: 'account_preference' } : undefined,
      );
      setNewsletterStatus(payload.preference?.status || (subscribed ? 'subscribed' : 'unsubscribed'));
    },
    signOut: async () => {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
    },
  }), [newsletterStatus, profile, ready, user]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw new Error('Missing CapitalSense account provider');
  return value;
}
