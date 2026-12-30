import type {SupabaseClient} from '@supabase/supabase-js';

export type GuideFailureKind='unavailable'|'account';

export class GuideRequestError extends Error{
 readonly kind:GuideFailureKind;
 readonly status?:number;
 constructor(message:string,kind:GuideFailureKind,status?:number){super(message);this.name='GuideRequestError';this.kind=kind;this.status=status}
}

export function isGuideUnavailable(error:unknown){
 return error instanceof GuideRequestError&&error.kind==='unavailable';
}

export type BucksMessage={id:string;role:'user'|'bucks';content:string;context_version:string|null;created_at:string};
export async function loadBucksHistory(client:SupabaseClient){
 const {data,error}=await client.functions.invoke('guide',{body:{action:'history'},timeout:30000});
 if(error||data?.error){
  let status:number|undefined;
  let message=typeof data?.error==='string'?data.error:'Bucks history could not be loaded.';
  if(error?.context instanceof Response){status=error.context.status;const payload=await error.context.json().catch(()=>null);if(typeof payload?.error==='string')message=payload.error}
  throw new GuideRequestError(message,status===403?'account':'unavailable',status);
 }
 return {threadId:typeof data?.thread_id==='string'?data.thread_id:null,consented:data?.consented===true,messages:Array.isArray(data?.messages)?data.messages as BucksMessage[]:[]};
}

export async function askBucks(client:SupabaseClient,question:string,threadId:string|null,consented:boolean,signal?:AbortSignal){
 const {data,error}=await client.functions.invoke('guide',{body:{question,thread_id:threadId,consent:consented},signal,timeout:30000});
 if(error||data?.error){
  let message=typeof data?.error==='string'?data.error:'Bucks could not answer right now.';
  if(error?.context instanceof Response){
   const payload=await error.context.json().catch(()=>null);
   if(typeof payload?.error==='string')message=payload.error;
  }
  throw new GuideRequestError(message,'unavailable',error?.context instanceof Response?error.context.status:undefined);
 }
 if(typeof data?.text!=='string'||typeof data?.thread_id!=='string')throw new GuideRequestError('Bucks returned an incomplete answer.','unavailable');
 return {text:data.text as string,threadId:data.thread_id as string,contextVersion:String(data.context_version||''),asOfDate:String(data.as_of_date||'')};
}

export async function requestGuide(client:SupabaseClient,signal?:AbortSignal){
 try{
  if(process.env.NEXT_PUBLIC_GUIDE_PROXY==='true'){
   const {data:{session},error:sessionError}=await client.auth.getSession();
   if(sessionError||!session?.access_token)throw new GuideRequestError('Your session has expired. Sign in again.','account',401);
   const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
   const response=await fetch(`${base}/api/guide`,{method:'POST',signal,headers:{Authorization:`Bearer ${session.access_token}`,'Content-Type':'application/json'},body:'{}'});
   const payload=await response.json().catch(()=>null);
   if(!response.ok){
    const code=typeof payload?.code==='string'?payload.code:'';
    const message=typeof payload?.error==='string'?payload.error:response.status===401?'Your session has expired. Sign in again.':response.status===400?'Save a complete starting point before using the guide.':`The guide returned HTTP ${response.status}.`;
    const unavailable=code==='AI_UNAVAILABLE'||response.status===404||response.status===502||response.status===503;
    throw new GuideRequestError(message,unavailable?'unavailable':'account',response.status);
   }
   if(typeof payload?.text!=='string'||!payload.text.trim())throw new GuideRequestError('The AI provider returned an empty answer.','unavailable',502);
   return payload.text;
  }
  const {data,error}=await client.functions.invoke('guide',{body:{},signal,timeout:30000});
  if(error){
   let status:number|undefined;
   let code='';
   let message='Could not reach the AI guide. Please check your connection and try again.';
   if(error.context instanceof Response){
    status=error.context.status;
    const payload=await error.context.json().catch(()=>null);
    code=typeof payload?.code==='string'?payload.code:'';
    message=typeof payload?.error==='string'?payload.error:status===401?'Your session has expired. Sign in again.':status===400?'Save a complete starting point before using the guide.':`The guide returned HTTP ${status}.`;
   }
   const unavailable=code==='AI_UNAVAILABLE'||status===404||status===502||status===503||typeof status==='undefined';
   throw new GuideRequestError(message,unavailable?'unavailable':'account',status);
  }
  if(data?.error){
   const unavailable=data?.code==='AI_UNAVAILABLE';
   throw new GuideRequestError(String(data.error),unavailable?'unavailable':'account');
  }
  if(typeof data?.text!=='string'||!data.text.trim())throw new GuideRequestError('The AI provider returned an empty answer.','unavailable',502);
  return data.text;
 }catch(error){
  if(error instanceof GuideRequestError)throw error;
  if(error instanceof DOMException&&error.name==='AbortError')throw error;
  throw new GuideRequestError('The AI service could not be reached.','unavailable');
 }
}
