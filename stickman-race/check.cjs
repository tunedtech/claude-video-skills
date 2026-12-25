const {spawnSync}=require('node:child_process')
function run(cmd,args){const p=spawnSync(cmd,args,{encoding:'utf8'});return p.status===0?p.stdout.trim():''}
const tools=[['Node.js', +process.versions.node.split('.')[0]>=22, '22 or newer'],['npm',run(process.platform==='win32'?'npm.cmd':'npm',['-v'])||process.env.npm_execpath||(process.platform==='win32'&&run('where.exe',['npm'])),'comes with Node.js'],['FFmpeg',run('ffmpeg',['-hide_banner','-encoders']).includes('libx264'),'needs libx264'],['ffprobe',run('ffprobe',['-version']),'comes with FFmpeg']];
(async()=>{
let chromium
try {chromium=require('playwright-core').chromium}catch{}
tools.push(['Player',chromium,'run npm install --ignore-scripts --no-audit --no-fund'])
if(chromium){try{let b=await chromium.launch({channel:'chrome',headless:true});await b.close();tools.push(['Chrome',true,''])}catch{tools.push(['Chrome',false,'install Google Chrome'])}}
for(let [k,v,msg] of tools)console.log((v?'OK  ':'FIX ')+k+(v?'':'  '+msg))
const ready=tools.every(x=>x[1])
console.log(ready?'Ready to render':'Fix the lines above, then run node check.cjs again.')
if(!ready)process.exitCode=1
})()
