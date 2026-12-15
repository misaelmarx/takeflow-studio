const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const [input, map] = process.argv.slice(2)
if (!input) throw Error('Informe uma coletânea de áudio ou vídeo e, opcionalmente, um JSON de cortes.')
const src = fs.realpathSync(input)
const ranges = map && JSON.parse(fs.readFileSync(map,'utf8').replace(/^\uFEFF/,''))
process.chdir(__dirname)
const run = (tool,args) => execFileSync('bin/ffmpeg/bin/'+tool+'.exe',args,{
  windowsHide:true, encoding:'utf8', maxBuffer:32*1024*1024, stdio:['ignore','pipe','pipe']
})
const duration = Number(run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',src]))
if (!(duration>0)) throw Error('Duração indisponível.')
const args = ['-nostdin','-hide_banner','-i',src,'-map','0:a:0','-vn']
function detect() {
  const log = run('ffmpeg',[...args,'-af','silencedetect=noise=-42dB:d=0.25,ametadata=print:file=-','-f','null','-'])
  const cuts = []
  let start = 0
  for (const m of log.matchAll(/lavfi\.silence_(start|end)=([0-9.e+-]+)/g)) {
    const t = Number(m[2])
    if (m[1]==='end') start = Math.max(0,t-.03)
    else {
      if (t-start>.04) cuts.push({inicio:start,fim:Math.min(duration,t+.08)})
      start = duration
    }
  }
  if (duration-start>.04) cuts.push({inicio:start,fim:duration})
  return cuts
}
const clips = ranges || detect()
if (!Array.isArray(clips) || !clips.length) throw Error('Não encontrei áudio útil. Verifique o arquivo e os tempos.')
for (const {inicio,fim} of clips)
  if (![inicio,fim].every(Number.isFinite) || inicio<0 || fim<=inicio || fim>duration+.001)
    throw Error('Confira os tempos em segundos.')
const out = fs.mkdtempSync('../04 - Efeitos sonoros/Cortes-')
for (const [i,clip] of clips.entries()) {
  const label = String(clip.nome || 'Efeito').replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').slice(0,80)
  const file = path.join(out,String(i+1).padStart(3,'0')+' - '+label+'.wav')
  run('ffmpeg',[...args,'-n','-ss',String(clip.inicio),'-t',String(clip.fim-clip.inicio),'-ar','48000','-c:a','pcm_s16le',file])
}
fs.writeFileSync(path.join(out,'cortes.json'),JSON.stringify(clips,null,2))
console.log(clips.length,'trechos em',path.resolve(out))
