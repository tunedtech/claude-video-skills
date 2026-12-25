// Requires Node, playwright-core, Chrome, and FFmpeg.
const {chromium}=require('playwright-core'),{spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const w=Number(process.env.WIDTH||1080),fps=30,output=process.argv[2]||'basketball.mp4';
const frames=Array.from({length:480},(_,i)=>i);
const ff=(t)=>t.toFixed(2).replace('.','-');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
 const page=await browser.newPage({viewport:{width:540,height:960}});
 page.on('pageerror',e=>console.error(e.message));
 await page.setContent('<canvas width="'+w+'" height="'+w*16/9+'"></canvas>');
 await page.addScriptTag({path:path.resolve(__dirname,process.argv[3]==='example'?'examples/finished.js':'story.js')});
 const draw=async t=>Buffer.from(await page.evaluate(t=>{
 let can=document.querySelector('canvas'),ctx=can.getContext('2d',{alpha:false,willReadFrequently:true});
 drawStory(ctx,t);return can.toDataURL('image/jpeg',.957).split(',')[1]},t),'base64');
 if(output==='--stills'){
 for (const [file,at] of [['opening.jpg',.5],['ending.jpg',14.5]])fs.writeFileSync(file,await draw(at));
 console.log('Saved opening.jpg and ending.jpg');return}
 if(fs.existsSync(output))throw Error('Choose an unused MP4 filename.');
 const child=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate',''+fps,'-vcodec','mjpeg','-i','-','-f','s16le','-ar','48000','-ac','1','-i','pipe:3','-af','volume=4.7dB,alimiter=limit=0.69:level=false:latency=true','-c:a','aac','-b:a','160k','-vcodec','libx264','-crf','16','-threads','2','-pix_fmt','yuv420p','-movflags','+faststart',output],{stdio:['pipe','inherit','inherit','pipe']});
 const raw=require('./effects.cjs')();
 const audio=Buffer.concat(frames.map(i=>raw.subarray(i*3200,(i+1)*3200)));
 for(let i=0;i<=frames.length;i++)if(!i||i===frames.length||frames[i]!==frames[i-1]+1){
   for(let n=0;n<260;n++)for(let off of [i*3200+n*2,i*3200-2-n*2])if(off>=0&&off<audio.length)audio.writeInt16LE(Math.round(audio.readInt16LE(off)*n/260),off)
 }
 child.stdio[3].end(audio);
 const finished=new Promise((resolve,reject)=>{child.once('close',code=>code?reject(new Error('ffmpeg '+code)):resolve());child.on('error',reject)});
 for(let n=0;n<frames.length;n++){const b=await draw(frames[n]/fps); if(!child.stdin.write(b))await new Promise(f=>child.stdin.once('drain',f))}
 child.stdin.end();await finished;console.log('Saved '+output+'   1080 x 1920   30 fps   16 seconds');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
