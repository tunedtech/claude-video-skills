const {spawnSync}=require('node:child_process'),fs=require('node:fs');
const [src,out='frames.jpg']=process.argv.slice(2);
if(!src||!fs.statSync(src).isFile()||!out.endsWith('.jpg'))throw Error('Use node sheet.cjs input.mp4 frames.jpg');
const dur=Number(spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',src],{encoding:'utf8'}).stdout);
if(!Number.isFinite(dur)||dur<=0)throw Error('Check ffprobe and the input file.');
const filter='fps='+(20/dur)+':round=up,scale=270:480:force_original_aspect_ratio=decrease,pad=270:480:(ow-iw)/2:(oh-ih)/2:color=0x0b0c10,tile=5x4:padding=6:margin=6:color=0x20232b';
const v=spawnSync('ffmpeg',['-v','error','-n','-i',src,'-an','-vf',filter,'-frames:v','1','-q:v','2',out],{stdio:'inherit'});
if(v.status!==0||!fs.existsSync(out))throw Error('Check FFmpeg and choose an unused output name.');
console.log(out+'  •  20 frames over '+dur.toFixed(1)+' s');
