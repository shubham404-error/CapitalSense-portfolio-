'use client';

import { useRef, useState } from 'react';
import { UserRound } from 'lucide-react';
import { useAccount } from './account-provider';

const initials = (value: string) => value.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'CS';

export function AccountControl() {
  const { user, profile, ready, newsletterStatus, signInWithGoogle, setNewsletterSubscribed, signOut } = useAccount();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const label = profile?.display_name ?? user?.user_metadata?.full_name ?? user?.email ?? 'CapitalSense account';
  const metadataAvatar = user?.user_metadata?.avatar_url ?? user?.user_metadata?.picture;
  const avatar = profile?.avatar_url || (typeof metadataAvatar === 'string' ? metadataAvatar : '');
  const shortLabel = (profile?.display_name ?? user?.user_metadata?.full_name)?.trim().split(/\s+/)[0] || 'Account';

  async function run(action: () => Promise<void>) {
    setBusy(true); setMessage('');
    try { await action(); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Account action failed. Please retry.'); }
    finally { setBusy(false); }
  }

  return <>
    <button className="account-trigger" type="button" disabled={!ready} onClick={() => dialog.current?.showModal()} aria-label={user ? `Open account for ${label}` : 'Sign in to CapitalSense'}>
      {user && avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" /> : <span aria-hidden="true" className={user ? undefined : 'google-avatar'}><UserRound size={18} /></span>}
      <b>{user ? shortLabel : 'Sign in'}</b>
    </button>
    <dialog ref={dialog} className="account-dialog" aria-labelledby="account-title">
      <div className="account-dialog-head"><span>CapitalSense account</span><button type="button" aria-label="Close account" onClick={() => dialog.current?.close()}>×</button></div>
      {user ? <>
        <div className="account-identity">
          {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" /> : <span>{initials(label)}</span>}
          <div><h2 id="account-title">{profile?.display_name ?? 'You are signed in'}</h2><p>{user.email}</p></div>
        </div>
        <p>This account signs you into the CapitalSense ecosystem. Each app keeps its private records protected under the same identity.</p>
        <div className="account-newsletter-preference">
          <div><strong>CapitalSense Brief</strong><p>{newsletterStatus === 'subscribed' ? 'You are subscribed. Expect useful notes, not daily noise.' : 'A thoughtful newsletter about better financial decisions. No spam.'}</p></div>
          <button type="button" disabled={busy || newsletterStatus === 'loading' || newsletterStatus === 'unavailable'} onClick={() => void run(() => setNewsletterSubscribed(newsletterStatus !== 'subscribed'))}>{newsletterStatus === 'subscribed' ? 'Unsubscribe' : 'Subscribe'}</button>
        </div>
        <button className="button account-secondary" type="button" disabled={busy} onClick={() => void run(signOut)}>Sign out of CapitalSense</button>
      </> : <>
        <span className="eyebrow">ONE ACCOUNT · EVERY APP</span>
        <h2 id="account-title">Your CapitalSense, in sync.</h2>
        <p>Continue with Google once, then move between Stride, BhavCheck and future connected products without signing in again.</p>
        <label className="account-newsletter-consent"><input type="checkbox" checked={newsletterOptIn} onChange={(event) => setNewsletterOptIn(event.target.checked)} /><span><strong>Send me the CapitalSense Brief</strong><small>One useful email at a time. No spam. Unsubscribe whenever you want.</small></span></label>
        <button className="button account-google" type="button" disabled={busy} onClick={() => void run(() => signInWithGoogle(newsletterOptIn))}><span aria-hidden="true">G</span>{busy ? 'Opening Google...' : 'Continue with Google'}</button>
      </>}
      {message && <p className="account-error" role="alert">{message}</p>}
    </dialog>
  </>;
}
