'use client';

import { useState } from 'react';
import { useAccount } from './account-provider';

export function NewsletterPreference() {
  const { user, newsletterStatus, signInWithGoogle, setNewsletterSubscribed } = useAccount();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function act() {
    setBusy(true); setMessage('');
    try {
      if (!user) await signInWithGoogle(true);
      else {
        const subscribe = newsletterStatus !== 'subscribed';
        await setNewsletterSubscribed(subscribe);
        setMessage(subscribe ? 'You are subscribed to the CapitalSense Brief.' : 'You have been unsubscribed.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not update your preference.');
    } finally { setBusy(false); }
  }

  return <div className="newsletter-signup">
    <button className="button primary" type="button" disabled={busy || newsletterStatus === 'loading'} onClick={() => void act()}>{busy ? 'Updating...' : newsletterStatus === 'subscribed' ? 'Unsubscribe' : user ? 'Join the Brief' : 'Sign in and join'}</button>
    <p>Opt in only. No purchased lists, no daily spam and no hidden unsubscribe process.</p>
    {message && <p className="newsletter-message" role="status">{message}</p>}
  </div>;
}
