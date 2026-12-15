const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
process.chdir(path.resolve(__dirname, '..'))
const fonts = '05 - Fontes'
for (const key of ['archivo','inter','montserrat']) {
  const dir = 'Sistema/node_modules/@fontsource-variable/' + key
  const out = fonts + '/' + key
  fs.mkdirSync(out,{recursive:true})
  for (const file of ['LICENSE','files/'+key+'-latin-wght-normal.woff2']) {
    const dest = path.join(out,path.basename(file))
    if (!fs.existsSync(dest)) fs.copyFileSync(path.join(dir,file),dest,fs.constants.COPYFILE_EXCL)
  }
}
function digest(file) {
  const fd = fs.openSync(file,'r')
  const buf = Buffer.alloc(1024*1024)
  const hash = createHash('sha256')
  try {
    let n
    while ((n=fs.readSync(fd,buf,0,buf.length,null))) hash.update(buf.subarray(0,n))
  } finally { fs.closeSync(fd) }
  return hash.digest('hex')
}
function* files(dir) {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    const file = dir+'/'+entry.name
    if (entry.isDirectory()) yield* files(file)
    else if (entry.isFile()) yield file
  }
}
const registry = 'Sistema/ids.json'
const ids = new Map(fs.existsSync(registry) ? JSON.parse(fs.readFileSync(registry)) : [])
function catalog(dir,name,prefix,format) {
  const records = []
  const index = 'Sistema/acervo/'+name+'.json'
  const originals = new Map()
  const variants = new Set()
  if (fs.existsSync(index)) {
    for (const entry of JSON.parse(fs.readFileSync(index,'utf8'))) {
      const file = prefix==='F' ? dir+'/'+entry.arquivo : entry.arquivo
      originals.set(file,entry)
      for (const other of entry.formatos || []) variants.add(dir+'/'+other)
      if (!ids.has(file) && ![...ids.values()].includes(entry.id)) ids.set(file,entry.id)
    }
  }
  let counter = Math.max(0,...[...ids.values()].filter(x=>x.startsWith(prefix)).map(x=>Number(x.slice(1))))
  for (const file of [...files(dir)].filter(f=>format.test(f)).sort()) {
    if (variants.has(file) && !originals.has(file)) continue
    if (!ids.has(file)) ids.set(file,prefix+String(++counter).padStart(2,'0'))
    const item = {id:ids.get(file),arquivo:file,sha256:digest(file)}
    const base = path.parse(file).name
    if (prefix==='F') {
      const family = base.match(/^(archivo|inter|montserrat)-latin-wght-normal$/)?.[1]
      item.arquivo=file.slice(dir.length+1)
      item.nome=family ? family[0].toUpperCase()+family.slice(1)+' Variable' : base
      item.indicacao='Confira a licença e a cobertura dos caracteres.'
      item.ausentes=''
    } else {
      item.titulo=base
      item.grupo=path.basename(path.dirname(file))
      const credit=file.slice(0,-path.extname(file).length)+'.txt'
      if (prefix==='M' && fs.existsSync(credit)) {
        item.credito=credit
        item.creditoSha256=digest(credit)
      }
    }
    const original = originals.get(file)
    if (original && original.sha256===item.sha256) {
      const {credito,creditoSha256,...metadata} = original
      records.push({...item,...metadata,id:item.id})
    } else records.push(item)
  }
  records.sort((a,b)=>Number(a.id.slice(1))-Number(b.id.slice(1)))
  fs.writeFileSync('Sistema/'+name+'.json',JSON.stringify(records,null,2)+'\n')
  console.log(records.length,name)
}
const audio=/\.(wav|mp3|m4a|flac|aac|ogg|opus)$/i
catalog(fonts,'fontes','F',/\.(ttf|otf|woff2?)$/i)
catalog('03 - Músicas','musicas','M',audio)
catalog('04 - Efeitos sonoros','efeitos','E',audio)
fs.writeFileSync(registry,JSON.stringify([...ids],null,2)+'\n')
