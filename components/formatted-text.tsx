import {Fragment, type ReactNode} from 'react';

function inlineMarkdown(value:string, keyPrefix:string):ReactNode[]{
 const parts:ReactNode[]=[];
 const pattern=/(\*\*|__)(.+?)\1|(`)(.+?)\3|(\*|_)(.+?)\5/g;
 let cursor=0,match:RegExpExecArray|null,index=0;
 while((match=pattern.exec(value))){
  if(match.index>cursor)parts.push(value.slice(cursor,match.index));
  const key=keyPrefix+'-'+index++;
  if(match[1])parts.push(<strong key={key}>{inlineMarkdown(match[2],key)}</strong>);
  else if(match[3])parts.push(<code key={key}>{match[4]}</code>);
  else parts.push(<em key={key}>{inlineMarkdown(match[6],key)}</em>);
  cursor=pattern.lastIndex;
 }
 if(cursor<value.length)parts.push(value.slice(cursor));
 return parts;
}

export default function FormattedText({text,className}:{text:string;className?:string}){
 const lines=text.replace(/\r\n?/g,'\n').split('\n');
 const blocks:ReactNode[]=[];
 for(let index=0;index<lines.length;){
  const line=lines[index].trim();
  if(!line){index++;continue}
  const listMatch=line.match(/^([-*]|\d+\.)\s+(.+)$/);
  if(listMatch){
   const ordered=/^\d+\.$/.test(listMatch[1]);
   const items:ReactNode[]=[];
   while(index<lines.length){
    const item=lines[index].trim().match(/^([-*]|\d+\.)\s+(.+)$/);
    if(!item||/^\d+\.$/.test(item[1])!==ordered)break;
    items.push(<li key={'item-'+index}>{inlineMarkdown(item[2],'item-'+index)}</li>);
    index++;
   }
   blocks.push(ordered?<ol key={'list-'+index}>{items}</ol>:<ul key={'list-'+index}>{items}</ul>);
   continue;
  }
  const heading=line.match(/^(#{1,4})\s+(.+)$/);
  if(heading){blocks.push(<h4 key={'heading-'+index}>{inlineMarkdown(heading[2],'heading-'+index)}</h4>);index++;continue}
  blocks.push(<p key={'paragraph-'+index}>{inlineMarkdown(line,'paragraph-'+index)}</p>);
  index++;
 }
 return <div className={className?`formatted-text ${className}`:'formatted-text'}>{blocks.map((block,index)=><Fragment key={index}>{block}</Fragment>)}</div>;
}
