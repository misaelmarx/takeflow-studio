const path=require('path'),fs=require('fs'),{bundle}=require('@remotion/bundler'),{renderFrames,selectComposition}=require('@remotion/renderer'),{parseSrt}=require('@remotion/captions')
const [config,out]=process.argv.slice(2)
const inputProps=config?JSON.parse(fs.readFileSync(config,'utf8').replace(/^\uFEFF/,'')):{}
const outputLocation=path.resolve(out||path.join(__dirname,'teste','Ritmo.mp4'))
if(fs.existsSync(outputLocation))throw Error('Arquivo já existe. Escolha outro nome para a saída.')
if(config&&!inputProps.clips?.length)throw Error('Inclua pelo menos um trecho.')
if(inputProps.srt)inputProps.cues=parseSrt({input:fs.readFileSync(path.resolve(path.dirname(config),inputProps.srt),'utf8')}).captions
const browserExecutable=[process.env.CHROME_PATH,path.join(process.env.LOCALAPPDATA||'.','Google/Chrome/Application/chrome.exe'),'C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&fs.existsSync(p))
process.chdir(__dirname)
if(inputProps.fonte){
 const lista=require('./fontes.json')
 const id=String(inputProps.fonte).trim().toLowerCase()
 const fonte=lista.find(f=>f.id.toLowerCase()===id||f.nome.toLowerCase()===id)
 if(!fonte)throw Error('Fonte não encontrada. Consulte Sistema/fontes.json.')
 const texto=(inputProps.cues||[]).map(c=>c.text).join('').normalize('NFC')
 const faltam=Array.from(fonte.ausentes).filter(c=>texto.includes(c)).join(' ')
 if(faltam)throw Error(fonte.nome+' não inclui estes caracteres: '+faltam+'. Escolha uma alternativa do catálogo.')
 const data=fs.readFileSync(path.resolve('../05 - Fontes',fonte.arquivo))
 if(require('node:crypto').createHash('sha256').update(data).digest('hex')!==fonte.sha256)throw Error('A fonte mudou desde a catalogação. Revise a versão antes de renderizar.')
 inputProps.fonteLocal={id:fonte.id,src:'data:font/'+path.extname(fonte.arquivo).slice(1)+';base64,'+data.toString('base64'),peso:fonte.nome.endsWith(' Variable')?(inputProps.pesoFonte??700):400}
 console.log(fonte.id,fonte.nome,'|',fonte.indicacao)
}
process.env.TMP=process.env.TEMP=path.resolve('cache')
fs.mkdirSync(process.env.TMP,{recursive:true})
;(async()=>{
 const compose=require('./montar.cjs')
 if(config&&!inputProps.cues?.length&&!inputProps.graphics?.length) return compose(inputProps,null,outputLocation)
 const serveUrl=await bundle({entryPoint:path.resolve('src/index.jsx'),publicDir:path.resolve('public'),webpackOverride:c=>({...c,resolve:{...c.resolve,modules:[path.resolve('node_modules'),'node_modules']}})})
 if(!browserExecutable) throw Error('Instale o Chrome ou Edge, ou defina CHROME_PATH com o caminho do executável.')
 const options={serveUrl,inputProps,browserExecutable,timeoutInMilliseconds:90000}
 const composition=await selectComposition({...options,id:config?'Editar':'Demo'})
 const folder=fs.mkdtempSync(path.resolve('cache/quadro-'))
 const format=config?'png':'jpeg'
 await renderFrames({...options,composition,outputDir:folder,imageFormat:format,...(config?{}:{jpegQuality:96}),concurrency:3,muted:true,binariesDirectory:path.resolve('bin/ffmpeg/bin')})
 const sample=fs.readdirSync(folder).find(f=>f.endsWith('.'+format))
 const pattern=sample.replace(/[0-9]+(?=\.)/,s=>'%0'+s.length+'d')
 compose(config?inputProps:null,path.join(folder,pattern),outputLocation)
 console.log(outputLocation)
 for(const item of fs.readdirSync(folder)) if(/^element-\d+\.(png|jpeg)$/.test(item)) fs.unlinkSync(path.join(folder,item))
 fs.rmdirSync(folder)
 if(path.dirname(serveUrl)===process.env.TMP&&path.basename(serveUrl).startsWith('remotion-webpack-bundle-')) fs.rmSync(serveUrl,{recursive:true,force:true})
})().catch(e=>{console.error(e);process.exitCode=1})
