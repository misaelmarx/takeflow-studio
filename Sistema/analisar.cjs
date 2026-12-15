const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const [input,lang]=process.argv.slice(2)
if(!input)throw Error('Informe um arquivo de vídeo ou áudio e, para transcrever, o idioma (pt, en, auto).')
const file=fs.realpathSync(input)
process.chdir(__dirname)
const run=(tool,args)=>execFileSync(tool,args,{encoding:'utf8',windowsHide:true,maxBuffer:128*1024*1024,stdio:['ignore','pipe','pipe']})
const ff=(...args)=>run('bin/ffmpeg/bin/ffmpeg.exe',['-hide_banner','-loglevel','error','-nostdin',...args])
const info=JSON.parse(run('bin/ffmpeg/bin/ffprobe.exe',['-v','error','-show_streams','-show_format','-of','json',file]))
const video=info.streams.find(s=>s.codec_type==='video'&&!s.disposition?.attached_pic)
const audio=info.streams.find(s=>s.codec_type==='audio')
const length=Number(info.format.duration??video?.duration??audio?.duration)
fs.mkdirSync('analises',{recursive:true})
const dir=fs.mkdtempSync('analises/take-')
console.log(path.resolve(dir),length,'s',video?.width,video?.height,audio?.codec_name)
fs.writeFileSync(dir+'/dados.json',JSON.stringify(info,null,2))
if(video&&length>0){
 const step=length/12
 const scale='scale=288:384:force_original_aspect_ratio=decrease,pad=288:384:(ow-iw)/2:(oh-ih)/2:color=0x1c1c1c'
 ff('-i',file,'-vf','fps=12/'+length+':round=up,'+scale+',tile=4x3:padding=4:margin=4:color=white','-frames:v','1','-q:v','3',dir+'/quadros.jpg')
 const times=Array.from({length:12},(_,i)=>+(step*i).toFixed(3))
 const log=ff('-i',file,'-an','-vf',"scale=320:-2,select='gt(scene,0.28)',metadata=print:file=-",'-f','null','-')
 const cuts=[...log.matchAll(/pts_time:\s*([\d.e+-]+)/g)].map(m=>Number(m[1]))
 fs.writeFileSync(dir+'/tempos.json',JSON.stringify({amostrasAproximadasSeg:times,cortesPossiveisSeg:cuts},null,2))
}
if(audio&&lang){
 const base=dir+'/fala'
 ff('-i',file,'-vn','-ac','1','-ar','16000','-c:a','pcm_s16le',base+'.wav')
 run('bin/whisper/Release/whisper-cli.exe',['-m','bin/ggml-base.bin','-f',base+'.wav','-l',lang,'-osrt','-oj','-ml','32','-sow','-of',base,'-np'])
 console.log(fs.readFileSync(base+'.srt','utf8').slice(0,300))
}else if(lang)console.warn('Sem faixa de áudio para transcrever.')
