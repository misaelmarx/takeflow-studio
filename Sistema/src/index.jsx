import React from 'react';
import {registerRoot,Composition,AbsoluteFill,Audio,staticFile,useCurrentFrame,delayRender,continueRender,cancelRender} from 'remotion';
import '@fontsource-variable/archivo/index.css';
import {Reveal,Wipe,Subtitles,Graphics,progress} from '../../07 - Efeitos e transições/movimento';
const red='#ff4924',paper='#f9f3df',ink='#181714';
function Disc({x,y,r,angle,accent}){
 return <g transform={'translate('+x+' '+y+') rotate('+angle+') scale('+r/400+')'}>
 <circle r={400} fill={ink}/>
 {Array.from({length:48},(_,i)=><circle key={i} r={140+i*5.3} fill="none" stroke={i%9===0?'#655f55':'#393833'} strokeWidth={i%9===0?2.6:1.4}/>)}
 <path d="M-82 -387 L-14 -137 L45 -129 L162 -362 Z M82 387 L14 137 L-45 129 L-162 362 Z" fill={paper} opacity={.085}/>
 <circle r={132} fill={accent}/><circle r={115} fill="none" stroke={ink} strokeWidth={2}/>
 <path d="M-68 -32L-28 -92H-4L-44 -32ZM-28 -32L12 -92H36L-4 -32ZM12 -32L52 -92H76L36 -32Z" fill={ink}/>
 <circle r={11} fill={paper} stroke={ink} strokeWidth={4}/>
 <text y={63} fontSize={23} textAnchor="middle" fontWeight={900} letterSpacing={4}>LADO A</text>
 </g>
}
function Demo(){
 const f=useCurrentFrame(),idx=Math.floor(f/60),t=f%60;
 const bg=[paper,ink,red][idx],fg=idx===1?paper:ink;
 const words=[['Cada','corte'],['tem seu','próprio'],['ritmo.']][idx];
 const punch=Math.exp(-(f%15)*.32);
 return <AbsoluteFill style={{background:bg,fontFamily:'Archivo Variable',color:fg,overflow:'hidden'}}>
 <Audio src={staticFile('ritmo.wav')}/>
 <svg width="100%" height="100%" viewBox="0 0 720 1280" style={{position:'absolute'}}>
 {idx===1?<g>{Array.from({length:37},(_,i)=>{
 const h=36+(390+100*punch)*Math.pow(Math.sin(i*.17+t*.055),2)*(.73+.27*Math.sin(i*2+t*.24))*progress(t,i*.19-6,i*.19+6);
 return <rect key={i} x={47+i*17} y={885-h/2} width={12} height={h} rx={6} fill={i%9===0?paper:red}/>})}</g>:
 <Disc x={idx===0?470+245*(1-progress(t,0,20)):360} y={idx===0?1040:831} r={(idx===0?460:305)*(1+.035*punch)} angle={f*4.5} accent={idx===0?red:paper}/>}
 </svg>
 <div style={{position:'absolute',top:88,left:49,right:49,display:'flex',justifyContent:'space-between',alignItems:'center',fontWeight:750,fontSize:21,letterSpacing:2,borderTop:'3px solid',paddingTop:15}}>
 <div style={{display:'flex',alignItems:'center',gap:12}}><div style={{width:19,height:19,borderRadius:30,background:idx===2?ink:red}}/>120 BPM</div><div>0{idx+1} / 03</div></div>
 <div style={{position:'absolute',left:38,top:193,fontWeight:900,fontSize:[205,151,215][idx],letterSpacing:'-0.071em',lineHeight:.94}}>
 {words.map((w,i)=><Reveal key={w} delay={idx*60+(i?11:-3)} frames={12}>{w}</Reveal>)}</div>
 <Wipe at={54} color={red}/><Wipe at={114} color={paper}/>
 </AbsoluteFill>
}
function Edit({cues=[],graphics=[],fonteLocal}){
 const family=fonteLocal?'Estudio'+fonteLocal.id:'Archivo Variable';
 const [handle]=React.useState(()=>fonteLocal?delayRender('Carregando '+family):null);
 React.useEffect(()=>{
   if(!fonteLocal)return;
   let active=true;
   const face=new FontFace(family,'url('+fonteLocal.src+')',{weight:fonteLocal.src.startsWith('data:font/woff2')?'100 900':'400'});
   face.load().then(loaded=>{
     if(!active)return;
     document.fonts.add(loaded);
     continueRender(handle);
   }).catch(err=>{if(active)cancelRender(err)});
   return ()=>{active=false;document.fonts.delete(face)};
 },[family,handle,fonteLocal?.src]);
 return <AbsoluteFill><Graphics items={graphics} family={family}/><Subtitles cues={cues} family={family} weight={fonteLocal?.peso}/></AbsoluteFill>
}
registerRoot(()=> <><Composition id="Demo" component={Demo} width={720} height={1280} fps={30} durationInFrames={180}/>
<Composition id="Editar" component={Edit} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={{clips:[]}} calculateMetadata={({props:p})=>({width:p.width??1080,height:p.height??1920,fps:p.fps??30,durationInFrames:p.clips.reduce((n,c)=>n+c.frames,0)||30})}/></>)
