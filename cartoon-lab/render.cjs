const {spawn,spawnSync}=require('node:child_process'),fs=require('node:fs'),{once}=require('node:events'),{pathToFileURL}=require('node:url'),path=require('node:path')
process.chdir(__dirname)
const mode=process.argv[2]||'check'
if(!['preview','movie','check'].includes(mode))throw Error('Choose check, preview or movie.')
const {chromium}=require('playwright-core')
async function main(){
 const check=spawnSync('ffmpeg',['-version'],{stdio:'ignore'})
 if(check.status!==0)throw Error('FFmpeg is required for export.')
 const full=mode==='movie',w=full?1080:540,h=w/9*16,n=full?636:120
 const url=pathToFileURL(path.resolve('Start.html'));url.searchParams.set('size',full?'large':'small');url.searchParams.set('render','1')
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:940}})
 p.on('pageerror',e=>console.error(e.message))
 await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort())
 await p.goto(url.href)
 const frame=t=>p.evaluate(t=>window.frame(t),t)
 if(!(await frame(.8)))throw Error('Check WebGL and the local files.')
 if(mode==='check'){console.log('Ready to render');return}
 fs.mkdirSync('output',{recursive:true})
 const target='output/'+mode+'.mp4',tmp='output/'+mode+'.part.mp4'
 if(fs.existsSync(target))throw Error(target+' exists. Rename or move that file before rendering again.')
 const audio=full&&fs.existsSync('sound/voice.wav')
 const ff=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0','-i','sound/effects.wav',...(audio?['-i','sound/voice.wav','-filter_complex','[1:a]volume=0.85[bed];[2:a]apad[vo];[bed][vo]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.83:latency=1[a]','-map','0:v','-map','[a]']:['-map','0:v','-map','1:a']),'-t',String(n/30),'-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','fast','-crf','16','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-map_metadata','-1','-movflags','+faststart',tmp],{stdio:['pipe','inherit','inherit']})
 const done=once(ff,'close')
 try{for(let i=0;i<n;i++){if(ff.exitCode!==null)throw Error('Check FFmpeg output and any partial file.');if(!ff.stdin.write(Buffer.from(await frame(i/30),'base64')))await once(ff.stdin,'drain');if(i%60===0)console.log(i+' / '+n)}}finally{ff.stdin.end()}
 if((await done)[0]!==0)throw Error('Export failed')
 fs.renameSync(tmp,target);console.log(target,w+' x '+h,n+' frames')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
