// The seek bar uses screen seconds. Every shot owns its own physical units
// and receives an absolute playhead, including on a backwards seek.
export function chronicle(g,shots,{frame,select,done}={}){
 const {tr,panel,look,clamp}=g
 const starts=[],stops=[]
 let total=0
 for(const shot of shots){
    starts.push(total);stops.push([shot.name]);total+=shot.length
 }
 const rates=[1,2,4,.25,.5]
 let at=0,index=-1,rate=0,paused=false,photo=false,ending=false,previous=-1
 const current=()=>shots[index]
 const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
 function labels(){
    const shot=current()
    const position=()=>tr('cvTimebar')
    panel(shot.name,shot.hint,[
       [ending?'cvAgain':paused?'cvPlay':'cvHold',play,'Space'],
       [()=>tr('cvRate')+'  ×'+rates[rate],speed,'KeyT'],
       shot.action?.(),['cvShot',picture,'KeyB'],
       index===shots.length-1?done||(g.next?[...g.next,'KeyE']:['cvAgain',()=>visit(0),'KeyE']):['cvNextView',()=>visit(index+1),'KeyE']
    ],{stations:stops,station:index,visit,stick:!!shot.free,sequence:true,continuous:true,
       range:[position,0,total,.01,at,seek]})
 }
 function speed(){rate=(rate+1)%rates.length;labels()}
 function play(){
    if(ending){paused=false;seek(0);return}
    paused=!paused;labels()
 }
 function seek(value,playing=false){
    if(!playing)previous=-1
    at=clamp(value,0,total)
    const last=ending
    ending=at>=total
    if(ending)paused=true
    let n=starts.length-1
    while(n>0&&at<starts[n])n--
    if(index!==n){
       index=n;look.home();select?.(index)
       labels()
    }else if(last!==ending)labels()
    g.slider(at)
 }
 function visit(i){
    if(i<0||i>=shots.length)return
    if(ending)paused=false
    if(i===index){look.home();select?.(i)}
    seek(starts[i]+(paused?Math.min(1,current().length*.1):0));g.cue('align')
 }
 function picture(){
    g.pushPhoto(image=>{
       photo=true
       g.cue('hatch')
       panel(image?'cvReview':'cvPhotoFailed',current().name,[
          ['cvBack',()=>{photo=false;labels()},'KeyB'],
          image&&['cvSave',()=>g.saveImage(image,current().name.slice(2)),'KeyP']
       ],{photos:image?[[image,current().name]]:[]})
    })
 }
 seek(0)
 return {
    get time(){return at},get index(){return index},get paused(){return paused},labels,visit,
    // Replay a cue inside this shot, even from the held final frame.
    playFrom(offset){
       if(photo)return
       paused=false
       seek(starts[index]+clamp(offset,0,current().length))
       labels()
    },
    key(key){
       if(photo)return
       if(key==='BracketLeft')visit(Math.max(0,index-1))
       if(key==='BracketRight')visit(Math.min(shots.length-1,index+1))
       if(key==='Home')visit(0)
       if(key==='KeyC')look.home()
    },
    tick(dt,clockTime,elapsed=dt){
       if(!paused&&!photo)seek(at+elapsed*rates[rate],true)
       const t=at-starts[index],duration=current().length
       const measure=frame(index,t/duration,t,at,photo?0:dt,previous)
       previous=at
       if(!photo){
          const read=clock(at)+' / '+clock(total)
          g.meter(measure?measure+'    ·    '+read:read)
       }
       return g.scene
    }
 }
}
