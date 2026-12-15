const fs = require('node:fs')
const rate = 48000
let seed = 752
const noise = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 2147483648) - 1
const sin = cycles => Math.sin(2 * Math.PI * cycles)
const sound = fn => Float32Array.from({length:rate/2}, (_,i) => fn(i/rate))
function save(file, data) {
  if (fs.existsSync(file)) return
  const buf = Buffer.alloc(44 + data.length*2)
  buf.write('RIFF')
  buf.writeUInt32LE(buf.length-8, 4)
  buf.write('WAVEfmt ', 8)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)
  buf.writeUInt16LE(1, 22)
  buf.writeUInt32LE(rate, 24)
  buf.writeUInt32LE(rate*2, 28)
  buf.writeUInt16LE(2, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36)
  buf.writeUInt32LE(data.length*2, 40)
  data.forEach((v,i) => buf.writeInt16LE(Math.round(32767*Math.max(-.98,Math.min(.98,v))),44+i*2))
  fs.writeFileSync(file,buf,{flag:'wx'})
}
const Impacto = sound(t => .88*sin(48*t+2.7*(1-Math.exp(-46*t)))*Math.exp(-11*t))
const Estalo = sound(t => (.45*noise()+.15*sin(197*t))*Math.exp(-24*t))
const Clique = sound(t => noise()*.48*Math.exp(-75*t))
let smooth = 0
const Passagem = sound(t => {
  smooth = smooth*.9+noise()*.1
  return (smooth+.065*sin(150*t+360*t*t))*sin(t)**4
})
const Brilho = sound(t => (sin(1108.73*t)+sin(1661.2*t)*.4)*.32*Math.exp(-9*t)*Math.min(t*300,1))
for (const [name,data] of Object.entries({Impacto,Estalo,Clique,Passagem,Brilho}))
  save('04 - Efeitos sonoros/'+name+'.wav',data)

const mix = new Float32Array(rate*6)
function add(time, wave, gain) {
  const start = Math.round(time*rate)
  for (let i=0; i<wave.length && start+i<mix.length; i++) mix[start+i] += wave[i]*gain
}
const notes = [138.59,164.81,207.65,123.47,110,138.59,164.81,185,138.59,207.65,277.18,138.59]
notes.forEach((f,beat) => {
  const at = beat/2
  if (beat%4!==3) add(at,Impacto,.8)
  if (beat%2) add(at,Estalo,.75)
  for (const offset of [0,.25,.375]) add(at+offset,Clique,offset===.25?.45:.2)
  const bass = sound(t => (sin(f*t/2)+.32*sin(f*t)+.12*sin(2*f*t))*Math.exp(-10*t)*Math.min(225*t,1))
  for (const offset of beat%2 ? [.0625] : [0,.3125]) add(at+offset,bass,.36)
  if (beat%2===0) for (const k of [1,1.5,2,2.3784])
    add(at+.125,sound(t => sin(f*k*2*t)*Math.exp(-8*t)*Math.min(125*t,1)),.099)
})
for (const at of [1.5,3.5]) add(at,Passagem,1)
for (const at of [2,4,4.25,5]) add(at,Brilho,.55)
const track = mix.map((v,i) => .83*Math.tanh(v)*Math.min(1,(mix.length-i)/9600))
save('Sistema/public/ritmo.wav',track)
save('03 - Músicas/Ritmo - 120 BPM.wav',track)
