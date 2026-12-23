'use client';
import {useState} from 'react';

const strideIssues = [
 ['Sign-in link not received','Check the email address you entered, then look in spam or promotions. Request a new link from the Stride sign-in dialog if needed. Never share a sign-in link with anyone.'],
 ['Unable to sign in with Google','Use the same Google account you used before. If the account picker closes or sign-in fails, return to Stride and try the email link option.'],
 ['Goal or habit did not save','Check that you are signed in, then return to Goals and look for your plan. If the page says it is still saving, wait for a result before leaving.'],
 ['Fund information looks out of date','Open the fund detail and check the date shown beside its data. Research can update on a different schedule from your goals and habits.'],
 ['Change my profile or privacy settings','Open You, then Account and privacy. You can update your profile and review your private data controls there.'],
 ['Delete my Stride account','Open You, then Account and privacy. The Privacy & account section contains the account deletion control and explains what it removes.'],
];
const assetPlusIssues = [
 ['OTP not received','Check the phone number on AssetPlus, network access and blocked SMS. Wait for its resend timer, then request a new code there. Never send your OTP to support.'],
 ['PAN or existing-account issue','Check the PAN and name against your own documents. If AssetPlus says an account already exists, use its sign-in or recovery options instead of creating duplicates. Contact support if the distributor association needs review.'],
 ['Unable to sign in','Use the sign-in and password-recovery options shown by AssetPlus. Stride and AssetPlus use separate accounts. Do not send your password or PAN over WhatsApp.'],
 ['KYC or activation pending','Check Activate account for incomplete sections or verification requests. Submission does not guarantee immediate approval; follow the status and instructions on AssetPlus.'],
 ['Bank verification or mandate issue','Check account number, IFSC, account type and ownership on AssetPlus. Bank verification and a SIP mandate are separate steps. Use provider support for rejection details.'],
 ['SIP pending or failed','Check the transaction and mandate status on AssetPlus before retrying. A scheduled date is not confirmation of a debit or allotment. Avoid placing a duplicate order while a payment is pending.'],
 ['Stride account or data deletion','For sign-in, use the email link or Google account originally used in Stride. You can delete manual holdings individually in Journey. Contact Capital Sense to request further account or data deletion; this request does not cancel AssetPlus investments.'],
];
export default function OnboardingHelp({scope='stride'}:{scope?:'stride'|'assetplus'}){const issues=scope==='assetplus'?assetPlusIssues:strideIssues;const [issue,setIssue]=useState(issues[0][0]);const text='Hello Capital Sense, I need help with: '+issue+'. Please guide me through the next steps. I will not share sign-in links, passwords or financial details in this chat.';return <section className="review-toolkit" aria-label="Onboarding help"><span className="eyebrow">HELP WHEN YOU NEED IT</span><h2>Let’s get you unstuck.</h2>{issues.map(([title,copy])=><details key={title}><summary>{title}</summary><p>{copy}</p></details>)}<label className="field">What do you need help with?<select value={issue} onChange={e=>setIssue(e.target.value)}>{issues.map(([title])=><option key={title}>{title}</option>)}</select></label><a className="primary" href={'https://wa.me/918850405723?text='+encodeURIComponent(text)} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Chat with Capital Sense on WhatsApp ↗</a><p style={{fontSize:11,marginTop:14}}>Opens a draft for you to review and send to +91 8850405723. No account or financial details are attached. Describe the issue without sensitive documents; redact any screenshots before sending.</p></section>}
