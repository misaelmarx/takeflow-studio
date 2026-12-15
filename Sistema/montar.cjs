const path=require('node:path'),fs=require('node:fs'),{execFileSync}=require('node:child_process')
const run=(tool,args)=>execFileSync(path.resolve('bin/ffmpeg/bin/'+tool+'.exe'),args,{encoding:'utf8',windowsHide:true})
const ff=(...args)=>run('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-n',...args])
const encode=['-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-c:a','aac','-b:a','192k','-movflags','+faststart']
const media=name=>path.resolve(__dirname,'..',name)
function resolveMusic(value,out) {
 if(!value)return {}
 const tracks=require('./musicas.json')
 const id=value.trim().toUpperCase()
 const byId=/^M\d+$/.test(id)
 const track=tracks.find(t=>byId?t.id===id:media(t.arquivo).toLowerCase()===media(value).toLowerCase())
 if(!track){
  if(byId) throw Error('Música ausente no catálogo: '+id)
  return {music:value}
 }
 const verify=(file,hash)=>{
  const data=fs.readFileSync(media(file))
  if(require('node:crypto').createHash('sha256').update(data).digest('hex')!==hash)throw Error('Arquivo alterado. Confira '+file)
  return data
 }
 verify(track.arquivo,track.sha256)
 console.log(track.id,track.titulo,'|',track.grupo)
 if(!track.credito)return {music:track.arquivo}
 const text=verify(track.credito,track.creditoSha256).toString('utf8').replace(/\r+/g,'').trim()
 if(!text)throw Error('Crédito vazio em '+track.credito)
 const filename=path.join(path.dirname(out),path.parse(out).name+' - Créditos.txt')
 if(fs.existsSync(filename))throw Error('O arquivo de créditos já existe. Escolha outro nome para a saída.')
 return {music:track.arquivo,saveCredit:()=>{
  const body=text+'\n\nAdaptação para o vídeo com ajuste de duração, volume e fade de saída.\n'
  fs.writeFileSync(filename,body,{flag:'wx',encoding:'utf8'})
  console.log('Crédito para a descrição:',filename)
 }}
}
function compose(plan,layer,out){
 if(!plan)return ff('-framerate','30','-i',layer,'-i','public/ritmo.wav',...encode,out)
 const {clips,width:w=1080,height:h=1920,fps=30,musicVolume=.15,musicStart=0}=plan
 const {music,saveCredit}=resolveMusic(plan.music,out)
 const args=[],filters=[],labels=[]
 if(![w,h,fps].every(x=>Number.isInteger(x)&&x>0)||w%2||h%2)throw Error('Revise resolução e fps.')
 const total=clips.reduce((n,c)=>n+c.frames,0)/fps
 for(const [i,c] of clips.entries()){
  const file=media(c.file),start=c.in??0,vol=c.volume??1
  if(!Number.isInteger(start)||start<0||!Number.isInteger(c.frames)||c.frames<=0||!Number.isFinite(vol))throw Error('Trecho inválido '+i)
  const probe=JSON.parse(run('ffprobe',['-v','error','-of','json','-show_format','-show_streams',file]))
  if(!probe.streams.some(s=>s.codec_type==='video')||Number(probe.format.duration)*fps<start+c.frames-1)throw Error('Verifique a duração do trecho '+i)
  const length=c.frames/fps
  args.push('-ss',String(start/fps),'-t',String(length),'-i',file)
  const size=c.fit==='contain'?'scale='+w+':'+h+':force_original_aspect_ratio=decrease,pad='+w+':'+h+':(ow-iw)/2:(oh-ih)/2':'scale='+w+':'+h+':force_original_aspect_ratio=increase,crop='+w+':'+h
  filters.push('['+i+':v:0]fps='+fps+','+size+',setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration=1,trim=end_frame='+c.frames+',setpts=PTS-STARTPTS[v'+i+']')
  const a=probe.streams.some(s=>s.codec_type==='audio')?'['+i+':a:0]aresample=48000,aformat=channel_layouts=stereo,volume='+vol+',apad':'anullsrc=r=48000:cl=stereo'
  filters.push(a+',atrim=duration='+length+',asetpts=PTS-STARTPTS[a'+i+']')
  labels.push('[v'+i+'][a'+i+']')
 }
 filters.push(labels.join('')+'concat=n='+clips.length+':v=1:a=1[vid][aud]')
 let video='[vid]',audio='[aud]',i=clips.length
 if(music){
  if(!Number.isFinite(musicVolume))throw Error('Volume inválido')
  if(!Number.isFinite(musicStart)||musicStart<0)throw Error('Início de música inválido')
  if(musicStart){
   const duration=Number(run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',media(music)]).trim())
   if(musicStart>=duration)throw Error('Início além da duração da faixa')
  }
  args.push('-stream_loop','-1',...(musicStart?['-ss',String(musicStart)]:[]),'-i',media(music))
  filters.push('['+(i++)+':a]volume='+musicVolume+',atrim=duration='+total+',afade=t=out:st='+Math.max(0,total-.3)+':d=0.3[bed]','[aud][bed]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95:level=false:latency=true[mixed]')
  audio='[mixed]'
 }
 const inputs=[]
 for (const effect of plan.effects??[]) {
  const {file,at,volume=.4}=effect
  if (!Number.isFinite(at)||at<0||at>=total||!Number.isFinite(volume)||volume<0) throw Error('Revise o tempo e o volume do efeito '+file)
  args.push('-i',media(file))
  const label='[sfx'+i+']'
  filters.push('['+(i++)+':a:0]aresample=48000,volume='+volume+',adelay='+Math.round(1000*at)+':all=1'+label)
  inputs.push(label)
 }
 if(inputs.length){
  filters.push(audio+inputs.join('')+'amix=inputs='+(1+inputs.length)+':duration=first:normalize=0,alimiter=limit=0.95:level=false:latency=true[fx]')
  audio='[fx]'
 }
 if(layer){
  args.push('-framerate',String(fps),'-i',layer)
  filters.push('[vid]['+i+':v]overlay=shortest=1[final]')
  video='[final]'
 }
 ff(...args,'-filter_complex',filters.join(';'),'-map',video,'-map',audio,'-t',String(total),...encode,out)
 saveCredit?.()
}
module.exports=compose
