import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
export const progress=(frame,from,to)=>interpolate(frame,[from,to],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.16,.84,.25,1)});
export function Reveal({children,delay=0,frames=10}){
 const p=progress(useCurrentFrame(),delay,delay+frames);
 return <div style={{overflow:'hidden',paddingRight:10}}><div style={{transform:'translateY('+112*(1-p)+'%)'}}>{children}</div></div>
}

export function Graphics({items,family}){
 return items.map((item,i)=><Graphic key={i} {...item} family={family}/>)
}
function Graphic({type,at=0,frames=30,color='#ff5129',bpm=120,text='',family,y=.28}){
 const f=useCurrentFrame(),{fps,width,height}=useVideoConfig()
 const t=f-at
 if(t<0||t>=frames)return null
 if(type==='wipe')return <Wipe at={at} frames={frames} color={color}/>
 const beat=t*bpm/(fps*60),pulse=Math.exp(-6*(beat%1))
 const alpha=Math.min(1,(frames-t)/Math.min(5,frames))
 const box={position:'absolute',top:height*y,left:'5%',width:'90%',opacity:alpha,
   display:'flex',alignItems:'center',justifyContent:'center',transform:'translateY(-50%)'}
 if(type==='bars')return <div style={{...box,gap:width*.007}}>
   {Array.from({length:37},(_,i)=>{
     const level=.1+(.58+.32*pulse)*Math.sin(i*.31+beat*1.5)**2*(.72+.28*Math.cos(i+beat))
     return <div key={i} style={{background:color,width:width*.015,height:width*.28*level,borderRadius:width*.009}}/>
   })}
 </div>
 if(!['title','countdown','glitch'].includes(type)) throw Error('Gráfico desconhecido '+type)
 const count=type==='countdown'
 const glitch=type==='glitch'&&t%11<3
 const shift=glitch?Math.round(width*.012*Math.cos(t*3)):0
 return <div style={{...box,fontFamily:family,fontWeight:900,textAlign:'center',lineHeight:1,
   color,fontSize:width*(count?.32:.105),whiteSpace:'pre-line',letterSpacing:'-.045em',
   textShadow:glitch?shift+'px 0 #00ffe1, '+(-shift)+'px 0 #ff0054':'0 .035em .07em #0009'}}>
   <div style={{transform:'scale('+(1+pulse*(count?.2:.035))+')'}}>
    <Reveal delay={at-1} frames={Math.max(1,Math.min(8,frames/3))}>
     {count?Math.ceil((frames-t)/fps):text}
    </Reveal>
   </div>
 </div>
}
export function Wipe({at,frames=12,color='#ff5129'}){
 const x=useCurrentFrame()-at;
 if(x<0||x>=frames)return null;
 const p=progress(x,0,frames*.59),q=progress(x,frames*.43,frames);
 return <AbsoluteFill style={{background:color,clipPath:'inset(0 '+100*(1-p)+'% 0 '+100*q+'%)'}}/>
}
export function Subtitles({cues,accent='#ffce3a',bottom=0.23,family='Archivo Variable',weight=800}){
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig(),ms=1000*frame/fps;
 const c=cues.find(c=>ms>=c.startMs&&ms<c.endMs);
 if(!c)return null;
 const p=progress(frame-c.startMs*fps/1000,-1,4);
 return <AbsoluteFill style={{alignItems:'center',justifyContent:'flex-end',paddingBottom:height*bottom}}>
 <div style={{transform:'scale('+(0.95+0.05*p)+')',fontFamily:family,fontWeight:weight,fontSize:width*.055,color:accent,textAlign:'center',lineHeight:1.11,maxWidth:'79%',padding:'0.16em 0.35em',borderRadius:width*.012,backgroundColor:'rgba(13,13,15,.91)',whiteSpace:'pre-line'}}>{c.text.trim().normalize('NFC')}</div></AbsoluteFill>
}
