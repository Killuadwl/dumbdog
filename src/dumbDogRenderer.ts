import type {DaFeiYuLayout} from './dafeiyuRenderer';
import {DOG_CLIPS} from './dogClips';
type Pose=keyof typeof DOG_CLIPS;
const urls=import.meta.glob('./assets/dumbdog/clips/*/*.png',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
const duration=(pose:Pose):number=>DOG_CLIPS[pose].reduce((n,f)=>n+f.ms,0);
const indexAt=(pose:Pose,elapsed:number):number=>{
 let t=Math.max(0,elapsed)%duration(pose);
 for(let i=0;i<DOG_CLIPS[pose].length;i++){t-=DOG_CLIPS[pose][i].ms;if(t<0)return i;}return 0;
};
/** One monotonic clock; no intervals, accumulated effect queues or event histories. */
export class DogAnimationController {
 private lastKey=-Infinity;private typingStart=0;
 private hovered=false;private hoverStart=0;
 private kissStart=-Infinity;private kissManual=false;private jumpStart=-Infinity;private jumpManual=false;
 private jumpEnabled=true;private kissEnabled=true;
 private jumpMs=120000;private kissMs=300000;
 private jumpRepeats=3;private kissRepeats=3;
 private nextJump:number;private nextKiss:number;
 constructor(now=performance.now()){this.nextJump=now+120000;this.nextKiss=now+300000;}
 configure(jump:boolean,kiss:boolean,jumpMinutes=2,kissMinutes=5,jumpRepeats=3,kissRepeats=3,now=performance.now()){
  const minutes=(v:number,fallback:number)=>Number.isFinite(v)?Math.min(1440,Math.max(1,Math.round(v))):fallback;
  const jumpMs=minutes(jumpMinutes,2)*60000,kissMs=minutes(kissMinutes,5)*60000;
  if(jump!==this.jumpEnabled||jumpMs!==this.jumpMs){this.nextJump=now+jumpMs;if(!jump&&!this.jumpManual)this.jumpStart=-Infinity;}
  if(kiss!==this.kissEnabled||kissMs!==this.kissMs){this.nextKiss=now+kissMs;if(!kiss&&!this.kissManual)this.kissStart=-Infinity;}
  this.jumpMs=jumpMs;this.kissMs=kissMs;
  const repeats=(v:number)=>Number.isFinite(v)?Math.min(10,Math.max(1,Math.round(v))):3;
  this.jumpRepeats=repeats(jumpRepeats);this.kissRepeats=repeats(kissRepeats);
  this.jumpEnabled=jump;this.kissEnabled=kiss;
 }
 key(now:number){if(now-this.lastKey>220)this.typingStart=now;this.lastKey=now;}
 hover(value:boolean,now:number){if(value&&!this.hovered)this.hoverStart=now;this.hovered=value;}
 kiss(now:number){if(now-this.kissStart<duration('kiss')*this.kissRepeats)return;this.jumpStart=-Infinity;this.jumpManual=false;this.kissStart=now;this.kissManual=true;this.nextKiss=now+this.kissMs;}
 jump(now:number){
  if((this.kissManual&&now-this.kissStart<duration('kiss')*this.kissRepeats)||now-this.jumpStart<duration('jump')*this.jumpRepeats)return;
  this.kissStart=-Infinity;this.kissManual=false;this.jumpStart=now;this.jumpManual=true;this.nextJump=now+this.jumpMs;
 }
 clearActivity(){this.lastKey=-Infinity;this.hovered=false;}
 select(now:number,privacy=false):{pose:Pose;frame:number}{
  if(privacy)return {pose:'idle',frame:0};
  if(this.kissManual&&now-this.kissStart<duration('kiss')*this.kissRepeats)return {pose:'kiss',frame:indexAt('kiss',now-this.kissStart)};
  if(this.jumpManual&&now-this.jumpStart<duration('jump')*this.jumpRepeats)return {pose:'jump',frame:indexAt('jump',now-this.jumpStart)};
  if(now-this.lastKey<220)return {pose:'typing',frame:indexAt('typing',now-this.typingStart)};
  if(this.hovered)return {pose:'hover',frame:indexAt('hover',Math.min(now-this.hoverStart,400))};
  if(now-this.kissStart<duration('kiss')*this.kissRepeats)return {pose:'kiss',frame:indexAt('kiss',now-this.kissStart)};
  if(now-this.jumpStart<duration('jump')*this.jumpRepeats)return {pose:'jump',frame:indexAt('jump',now-this.jumpStart)};
  if(this.kissEnabled&&now>=this.nextKiss){this.kissStart=now;this.kissManual=false;this.nextKiss=now+this.kissMs;return {pose:'kiss',frame:0};}
  if(this.jumpEnabled&&now>=this.nextJump){this.jumpStart=now;this.jumpManual=false;this.nextJump=now+this.jumpMs;return {pose:'jump',frame:0};}
  return {pose:'idle',frame:0};
 }
}
export class DumbDogRenderer {
 readonly controller=new DogAnimationController();
 readonly ready:Promise<void>;
 private images={} as Record<Pose,HTMLImageElement[]>;private loaded=false;
 constructor(){
  const pending:Promise<void>[]=[];
  for(const pose of Object.keys(DOG_CLIPS) as Pose[]){this.images[pose]=DOG_CLIPS[pose].map(f=>{const i=new Image();i.src=urls[`./assets/dumbdog/clips/${pose}/${f.file}`];pending.push(i.decode());return i;});}
  this.ready=Promise.all(pending).then(()=>{this.loaded=true;});
 }
 onKey(_point:{x:number;y:number},now:number,_mouseBusy:boolean){this.controller.key(now);}
 renderBody(ctx:CanvasRenderingContext2D,now:number,layout:DaFeiYuLayout){
  if(!this.loaded)return;const selected=this.controller.select(now,layout.privacyMode);
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(this.images[selected.pose][selected.frame],0,0,420,420);ctx.restore();
 }
}
