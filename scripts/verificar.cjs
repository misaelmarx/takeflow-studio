const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const assert = require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const run = (...args) => execFileSync(process.execPath,args,{stdio:'inherit'})
const bin = 'Sistema/bin/ffmpeg/bin/'
function verify(file,w,h,seconds) {
  const json = execFileSync(bin+'ffprobe.exe',['-v','error','-show_streams','-of','json',file])
  const streams = JSON.parse(json).streams
  const v = streams.find(s=>s.codec_type==='video')
  const a = streams.find(s=>s.codec_type==='audio')
  assert.deepEqual([v?.width,v?.height,v?.codec_name,a?.codec_name],[w,h,'h264','aac'])
  for (const stream of [v,a]) assert(Math.abs(Number(stream.duration)-seconds)<.05)
  assert.equal(Number(v.nb_frames),30*seconds)
  execFileSync(bin+'ffmpeg.exe',['-v','error','-xerror','-i',file,'-f','null','-'],{stdio:'inherit'})
  console.log('OK',file,w+'x'+h,seconds+'s')
}
const demo = 'Sistema/teste/Ritmo.mp4'
if (!fs.existsSync(demo)) run('Sistema/render.cjs')
verify(demo,720,1280,6)
run('Sistema/analisar.cjs',demo)
const test = fs.mkdtempSync('Sistema/teste/revisao-')+'/Montagem.mp4'
run('Sistema/render.cjs','Sistema/teste/exemplo.json',test)
verify(test,360,640,2)
