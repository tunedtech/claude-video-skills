// Change these defaults to customize the short. Live preview controls do not change a saved export.
const settings={prop:"diamond",reflection:true,mode:"movie",angle:0,loose:false,post:false,layer:4,solo:false}
const labQuery = new URLSearchParams(location.search)
const videoWidth = labQuery.get('size')==='large'?1080:540
