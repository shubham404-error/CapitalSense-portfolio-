'use client';
import {useEffect,useState} from 'react';
import StrideWordmark from './stride-wordmark';
import {ArrowRight,Link2,Share2,ShieldCheck,Sparkles} from 'lucide-react';
import {supabase} from '../lib/supabase';
import {SHARE_ID} from '../lib/share-post';
type Post={display_name:string;caption:string;milestone_months:number;photo:string|null};
export default function PublicPost({id}:{id:string}){
 const [post,setPost]=useState<Post|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[feedback,setFeedback]=useState('');
 const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
 useEffect(()=>{let active=true;if(!SHARE_ID.test(id)){setLoading(false);setError('This link is invalid.');return}if(!supabase){setLoading(false);setError('Sharing is not configured.');return}supabase.rpc('get_shared_post',{share_id:id}).then(({data,error})=>{if(!active)return;if(error)setError('This shared moment could not be loaded. Please try again later.');else if(data)setPost(data as Post);setLoading(false)});return()=>{active=false}},[id]);
 return <main className="public-post-page">
  <header><a className="brand" href={base+'/'}><StrideWordmark /></a><span>BY CAPITAL SENSE</span></header>
  {loading?<div className="public-post-empty" role="status"><Sparkles size={28}/><h1>Opening a little moment.</h1><p>One person’s next chapter.</p></div>:post?<article className="public-moment">
   <span className="eyebrow">A LITTLE MOMENT FOR THE FUTURE</span><h1>{post.milestone_months>0?`${post.milestone_months} months of showing up.`:'A reason to keep going.'}</h1><p className="public-post-author">Shared by {post.display_name}</p>
   {post.photo&&<img className="public-post-photo" src={post.photo} alt="Photo chosen for this shared moment"/>}<p className="public-post-caption">{post.caption}</p>
   <div className="info"><ShieldCheck size={20}/><span>{post.milestone_months>0?'Personal milestone. It is self-reported and no investment contribution or streak has been verified.':'Personal goal journal. No investment transaction has been verified.'} No private account balances or financial profile are pulled into this post.</span></div>
   <a className="primary" href={base+'/'}>Find my own starting point <ArrowRight size={17}/></a>
   <button className="text-button" onClick={async()=>{try{if(navigator.share){await navigator.share({title:'A Stride moment',url:window.location.href});setFeedback('Link handed to your device’s share menu.')}else{await navigator.clipboard.writeText(window.location.href);setFeedback('Link copied.')}}catch(e){if(!(e instanceof Error&&e.name==='AbortError'))setFeedback('Could not share automatically. Copy the address from your browser.')}}}><Share2 size={15}/>Share this link</button>{feedback&&<p role="status" className="public-share-feedback">{feedback}</p>}
  </article>:<div className="public-post-empty"><Link2 size={29}/><h1>{error?'A moment out of reach.':'This moment is no longer shared.'}</h1><p>{error||'The link may have expired or been removed by its owner.'}</p><a className="primary" href={base+'/'}>Explore Stride <ArrowRight size={17}/></a></div>}
  <footer>Capital Sense · Stride<br/>Mutual fund investments are subject to market risks. Read all scheme related documents carefully.</footer>
 </main>
}
