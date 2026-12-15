const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const {execFileSync} = require('node:child_process')
const {pipeline} = require('node:stream/promises')
const root = path.resolve(__dirname, '..')
process.chdir(root)

const tools = [
  ['ffmpeg', 'ffmpeg/bin/ffmpeg.exe',
    'https://github.com/GyanD/codexffmpeg/releases/download/9.1/ffmpeg-9.1-essentials_build.zip',
    'b9bbbb3acece000cbeec994f856649354e52c773807841e78908374b24d658fd'],
  ['whisper', 'whisper/Release/whisper-cli.exe',
    'https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip',
    'ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b'],
  ['ggml-base.bin', 'ggml-base.bin',
    'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin',
    '60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe'],
  ['blender', 'blender/blender.exe',
    'https://download.blender.org/release/Blender4.5/blender-4.5.17-windows-x64.zip',
    '282b9bfc14065d6341c0d70d83992f80bde09d99e0099bff260c94bbec93803d']
]

async function install([name, executable, url, expected]) {
  const target = path.join('Sistema/bin', name)
  const check = path.join('Sistema/bin', executable)
  if (fs.existsSync(check)) return
  const temp = fs.mkdtempSync(path.resolve('Sistema/cache/setup-'))
  const file = path.join(temp, name + (url.endsWith('.zip') ? '.zip' : ''))
  try {
    console.log('Baixando', name)
    const response = await fetch(url)
    if (!response.ok) throw Error(url + ' HTTP ' + response.status)
    const hash = createHash('sha256')
    await pipeline(response.body, async function* (stream) {
      for await (const chunk of stream) {
        hash.update(chunk)
        yield chunk
      }
    }, fs.createWriteStream(file))
    if (hash.digest('hex') !== expected) throw Error('SHA-256 divergente em ' + name)
    if (url.endsWith('.zip')) {
      const dir = path.join(temp, 'extraido')
      fs.mkdirSync(dir)
      execFileSync('tar.exe', ['-xf', file, '-C', dir, ...(name === 'whisper' ? [] : ['--strip-components','1'])])
      fs.renameSync(dir, target)
    } else fs.renameSync(file, target)
    if (!fs.existsSync(check)) throw Error('Verifique a extração de ' + name)
  } finally {
    fs.rmSync(temp, {recursive:true, force:true})
  }
}

async function main() {
  if (process.platform !== 'win32' || process.arch !== 'x64' || Number(process.versions.node.split('.')[0]) < 24)
    throw Error('Use Windows x64 com Node.js 24 ou mais recente.')
  for (const folder of ['01 - Vídeos originais', '02 - Referências', '03 - Músicas',
    '04 - Efeitos sonoros', '05 - Fontes', '06 - Identidade visual', '07 - Efeitos e transições',
    '08 - Vídeos finalizados', 'Sistema/bin', 'Sistema/cache', 'Sistema/public', 'Sistema/projetos'])
    fs.mkdirSync(folder, {recursive:true})
  const style = '06 - Identidade visual/Estilo.md'
  if (!fs.existsSync(style)) fs.writeFileSync(style, '# Preferências confirmadas\n\n## Cores e fontes\n\n## Ritmo e cortes\n\n## Som e legendas\n', {flag:'wx'})
  for (const tool of tools) {
    const flag = tool[0] === 'blender' ? '--blender' : '--whisper'
    if (tool[0] === 'ffmpeg' || process.argv.includes(flag)) await install(tool)
  }
  for (const tool of ['ffmpeg','ffprobe']) execFileSync('Sistema/bin/ffmpeg/bin/' + tool + '.exe',['-version'])
  require('./sons.cjs')
  require('./catalogar.cjs')
  console.log('TakeFlow Studio pronto. Rode node Sistema/render.cjs para criar a demonstração.')
}
main().catch(error => {
  console.error('Instalação incompleta.', error.message, error.cause?.message || '')
  process.exitCode = 1
})
