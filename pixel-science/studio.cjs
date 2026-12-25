// Local only. Run from the extracted project root using Node and FFmpeg.
const fs=require('node:fs'),path=require('node:path'),{spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const root=__dirname,out=path.join(root,'output'),[op,which='paper']=process.argv.slice(2)
function check(){
 if(+process.versions.node.split('.')[0]<18)throw Error('Use Node 18 or newer.')
 const a=spawnSync('ffmpeg',['-hide_banner','-encoders'],{encoding:'utf8'})
 if(a.status!==0||!a.stdout.includes('libx264')||!a.stdout.includes(' aac ')||!a.stdout.includes(' png '))throw Error('Check FFmpeg with libx264, PNG and AAC on PATH.')
 for(const f of ['film','audio','pixels','hand','nerve','anatomy','signal','popcorn','sizzle'])if(!fs.existsSync(path.join(root,'scripts',f+'.cjs')))throw Error('Missing '+f+'.cjs')
 console.log('Ready to render')
}
function next(name,ext){
 if(!fs.existsSync(out))fs.mkdirSync(out)
 if(!fs.lstatSync(out).isDirectory())throw Error('Use a real output directory.')
 for(let i=1;i<10000;i++){const file=path.join(out,name+(i===1?'':'-'+i)+ext);if(!fs.existsSync(file))return file}
 throw Error('Choose a fresh output folder.')
}
async function main(){
 if(!['check','stills','preview','render'].includes(op)||!['paper','popcorn','draft','mine'].includes(which))throw Error('node studio.cjs check | stills | preview | render [paper|popcorn|draft|mine]')
 check();if(op==='check')return
 let paper=which==='paper',custom=which==='mine'
 if(custom&&!fs.existsSync(path.join(root,'scripts','mine.cjs')))throw Error('Create scripts/mine.cjs with prompt 4 first.')
 let scene=require('./scripts/'+(custom?'mine':paper?'film':'popcorn')+'.cjs')
 let n=paper?800:scene.frames, marks=paper?[.3,5.72,15.82]:scene.marks
 if(!Number.isInteger(n)||n<3||n>5400||!Array.isArray(marks)||marks.length!==3||marks.some(x=>!Number.isFinite(x)||x<0||x>=n/30))throw Error('Provide a frame count (3 to 5400) and three timestamps in seconds.')
 function draw(i){
  let a=scene.frame(i/30,which==='draft')
  if(a.w!==270||a.h!==480||a.data.byteLength!==518400)throw Error('Each frame must be a 270 x 480 Pix.')
  return Buffer.from(a.data.buffer,a.data.byteOffset,a.data.byteLength)
 }
 if(op==='stills'){
  let file=next(which+'-board','.png')
  const a=spawnSync('ffmpeg',['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s','270x480','-i','pipe:0','-vf','tile=3x1:padding=6:color=0x161820,scale=1644:960:flags=neighbor','-frames:v','1',file],{input:Buffer.concat(marks.map(t=>draw(Math.round(t*30)))),stdio:['pipe','inherit','inherit']})
  if(a.status)throw Error('Board failed');console.log(file);return
 }
 let final=op==='render',file=next(which+(final?'':'-preview'),'.mp4')
 let audio=final?(custom?scene.audio():require('./scripts/'+(paper?'audio':'sizzle')+'.cjs')):null
 if(final&&(!Buffer.isBuffer(audio)||audio.length!==n*6400))throw Error('Supply 1600 stereo sample pairs per frame.')
 let temp=final?next('sound','.pcm'):null
 if(final)fs.writeFileSync(temp,audio,{flag:'wx'})
 try{
 const args=['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s','270x480','-r','30','-i','pipe:0']
 if(final)args.push('-f','s16le','-ar','48000','-ac','2','-i',temp,'-filter:a','highpass=f=30,volume=7.8dB,alimiter=limit=0.75:attack=2:release=58:level=0:latency=1','-c:a','aac','-b:a','256k')
 args.push('-vf','scale='+(final?'1080:1920':'540:960')+':flags=neighbor+accurate_rnd+full_chroma_int:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf',final?'15':'18','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart','-map_metadata','-1',file)
 const f=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']});const ended=once(f,'close')
 try{for(let i=0;i<n;i++)if(!f.stdin.write(draw(i)))await once(f.stdin,'drain')}finally{f.stdin.end()}
 if((await ended)[0])throw Error('Video export failed');console.log(file)
 }finally{if(temp)fs.unlinkSync(temp)}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
