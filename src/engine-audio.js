// Start the local engine and the embedded Nadir recording only on a user gesture.
export class EngineAudio{
 constructor(infallSound){this.enabled=true;this.infallSound=infallSound}
 init(){
   if(this.ctx){this.ctx.resume().catch(()=>{});return}
   if(!window.AudioContext){this.enabled=false;return}
   const c=this.ctx=new AudioContext()
   const main=this.main=c.createGain()
   main.gain.value=0;main.connect(c.destination)
   const buffer=this.buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
   const noise=buffer.getChannelData(0)
   for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1
   const src=c.createBufferSource();src.buffer=buffer;src.loop=true
   const filter=this.filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=190
   const rush=this.rush=c.createGain();rush.gain.value=.18
   src.connect(filter).connect(rush).connect(main);src.start()
   const shore=this.shore=c.createBiquadFilter();shore.type='bandpass';shore.Q.value=.44
   const surf=this.surf=c.createGain();surf.gain.value=0
   src.connect(shore).connect(surf).connect(main)
   this.bass=[1,1.018,2.01,3.005].map((f,i)=>{
     const o=c.createOscillator(),gain=c.createGain()
     o.type=i===2?'triangle':'sine';o.frequency.value=48*f
     gain.gain.value=[.082,.058,.032,.009][i]
     o.connect(gain).connect(main);o.start();return {o,f,gain,amp:gain.gain.value}
   })
 }
 prepareDive(){
    if(!this.ctx||!this.infallSound||this.loading)return
    this.loading=this.infallSound().then(bytes=>this.ctx.decodeAudioData(bytes))
      .then(clip=>{this.recording=clip;this.infallSound=null})
      .catch(()=>{this.loading=null;console.warn('Nadir audio unavailable')})
 }
 // This clip has its own gain because the engine loses power at the horizon.
 // Resume from simulation time after pause, mute or frame stalls.
 diveAt(seconds){
    const c=this.ctx,clip=this.recording
    if(!c||!clip)return
    const play=this.enabled&&seconds>=0&&seconds<clip.duration
    const now=c.currentTime
    if(this.take){
       const {src,gain,start}=this.take
       if(play&&Math.abs(now-start-seconds)<.26)return
       gain.gain.setTargetAtTime(0,now,.018)
       src.stop(now+.095);this.take=null
    }
    if(!play)return
    const src=c.createBufferSource(),gain=c.createGain()
    src.buffer=clip;src.connect(gain).connect(c.destination)
    gain.gain.value=0;gain.gain.setTargetAtTime(.66,now,.03)
    src.onended=()=>{src.disconnect();gain.disconnect()}
    src.start(now,seconds);this.take={src,gain,start:now-seconds}
 }
 level(on,thrust=0,boost=0,internal=false,quiet=false,wind=0,drive=1,surf=0,ambience=''){
    if(!this.ctx)return
    const t=this.ctx.currentTime
    this.main.gain.setTargetAtTime(this.enabled&&on?(internal?.34:.51)*drive:0,t,.056)
    const falls=ambience==='niagara',ice=ambience==='everest'||ambience==='antarctica',reef=ambience==='reef'
    const breeze=falls?.18:ice?.109:reef?.066:ambience?.036:.052
    const tone=falls?940:ice?1260:reef?234:ambience==='sahara'?405:615
    this.rush.gain.setTargetAtTime(quiet?breeze:.14+thrust*.21+boost*.16+wind*.26,t,.1)
    this.filter.frequency.setTargetAtTime((quiet?tone:205+thrust*555+boost*1280+wind*1370)*(internal?.6:1),t,.16)
    if(surf||this.byWater){
       this.surf.gain.setTargetAtTime(.21*surf,t,.18)
       this.shore.frequency.setTargetAtTime(421+1280*surf,t,.32)
       this.byWater=surf>0
    }
    for(const {gain,amp} of this.bass)gain.gain.setTargetAtTime(ambience?0:quiet?.03*amp:amp,t,.18)
    for(const {o,f} of this.bass)o.frequency.setTargetAtTime(f*(37+27*thrust+boost*38),t,.12)
 }
 cue(name){
   const c=this.ctx;if(!c||!this.enabled)return
   if(name==='thunder'){
     const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain()
     const t=c.currentTime+.24
     src.buffer=this.buffer
     filter.type='lowpass';filter.frequency.setValueAtTime(430,t)
     filter.frequency.exponentialRampToValueAtTime(78,t+1.4)
     gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(1.28,t+.056)
     gain.gain.exponentialRampToValueAtTime(.004,t+1.92)
     src.connect(filter).connect(gain).connect(this.main);src.start(t);src.stop(t+1.96)
     return
   }
   const tone=(delay,a,b,len,volume)=>{
      const t=c.currentTime+delay
      const o=c.createOscillator(),v=c.createGain()
      o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len)
      v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(volume,t+.016);v.gain.exponentialRampToValueAtTime(.0001,t+len)
      o.connect(v).connect(this.main);o.start(t);o.stop(t+len)
   }
   if(name==='align'){
     tone(0,183,366,.63,.135);tone(.16,275,550,.73,.075)
   }else if(name==='transit'){
     for(let i=0;i<5;i++)tone(.035*i,49*(1+i*.499),732+i*93,1.46+i*.19,.091)
     tone(.26,144,24,2.78,.27)
     tone(.53,196,294,3.9,.07)
   }else if(name==='fold'||name==='release'){
     const exit=name==='release'
     tone(0,exit?258:114,31,.96,.26);tone(.061,64,28,1.62,.23)
     tone(0,exit?545:144,exit?97:633,.81,.089)
     tone(.042,exit?330:91,exit?58:406,1.26,.077)
   }else if(name==='arrival'){
     tone(0,52,31,.91,.23);tone(0,392,392,1.07,.091);tone(.14,493.88,493.88,1.27,.08);tone(.31,739.99,739.99,1.53,.062)
   }else if(name==='sonar'){
     tone(0,1170,1080,.366,.145)
     tone(.29,1080,1042,.513,.064)
     tone(.68,1042,1013,.81,.031)
   }else if(name==='splash'){
     // Low impact followed by the brighter hiss of falling droplets.
     for(const [delay,from,to,volume] of [[0,560,147,.39],[.058,3450,881,.144]]){
        const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain()
        const t=c.currentTime+delay
        src.buffer=this.buffer;f.type='bandpass';f.Q.value=.72
        f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+.271)
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.024)
        g.gain.exponentialRampToValueAtTime(.0001,t+.344)
        src.connect(f).connect(g).connect(this.main);src.start(t,Math.random());src.stop(t+.35)
     }
   }else if(name==='step'){
     tone(0,132,38,.123,.148)
     const src=c.createBufferSource(),g=c.createGain()
     src.buffer=this.buffer;g.gain.setValueAtTime(.071,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.151)
     src.connect(g).connect(this.main);src.start();src.stop(c.currentTime+.16)
   }else if(name==='hop'){tone(0,58,175,.15,.091)}
   else if(name==='impact'){
     tone(0,131,24,.68,.54);tone(.16,272,201,.25,.09)
     const src=c.createBufferSource(),g=c.createGain()
     src.buffer=this.buffer;g.gain.setValueAtTime(.23,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.41)
     src.connect(g).connect(this.main);src.start();src.stop(c.currentTime+.42)
   }else if(name==='gate'||name==='finish'){
     tone(0,659,659,.46,.11);tone(.11,988,988,.55,.08)
     if(name==='finish')tone(.29,1318,1318,.64,.1)
   }else if(name==='hatch'){
     tone(0,195,452,1.5,.061);tone(1.49,172,41,.22,.21)
   }else if(name==='ignition'){
     tone(.06,32,184,2,.135);tone(.16,356,900,.91,.06)
   }else tone(0,612,792,.18,.061)
 }
}
