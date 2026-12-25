// Scene boundaries in source frames at 30 fps. End frames are exclusive.
const shots={race:[0,110,'The loss',46],extra:[110,183,'The choice',151],training:[183,360,'Training',313],rematch:[360,486,'Rematch',459],together:[486,600,'The payoff',534]};
const defaults={first:['race','rematch'],final:Object.keys(shots)};
function orderFrames(order){
 if(!Array.isArray(order)||!order.length||order.length>20||order.some(id=>typeof id!=='string'||!Object.hasOwn(shots,id)))throw Error('Use 1 to 20 of the shot names in cuts.json.');
 return order.flatMap(id=>Array.from({length:shots[id][1]-shots[id][0]},(_,k)=>shots[id][0]+k))
}
if(typeof module!=='undefined')module.exports={shots,defaults,orderFrames};
