import './dogUi.css';
import {invoke} from '@tauri-apps/api/core';
import {listen} from '@tauri-apps/api/event';
import {getCurrentWindow} from '@tauri-apps/api/window';
import {KuroCatEngine} from './catEngine';
import type {DogSettings} from './dogSettings';
const canvas=document.querySelector<HTMLCanvasElement>('#pet-canvas')!;
const engine=new KuroCatEngine(canvas);engine.setCatAppearance('dumbdog');engine.showKeyBubbles=false;
let settings:DogSettings;let dragging=false;
const cleanup:Array<()=>void>=[];
function apply(s:DogSettings){settings=s;engine.setRenderScale(s.scale);engine.configureDog(s.occasionalJump,s.occasionalKiss,s.jumpIntervalMinutes,s.kissIntervalMinutes,s.jumpRepeats,s.kissRepeats);if(s.listeningPaused)engine.clearDogActivity();}
type Input={kind:string;vk?:number;repeat?:boolean;nx?:number;ny?:number;button?:string};
async function start(){
 cleanup.push(await listen<DogSettings>('kuro-settings',e=>apply(e.payload)));
 cleanup.push(await listen('dumbdog-kiss',()=>engine.kissDog()));
 cleanup.push(await listen('dumbdog-jump',()=>engine.jumpDog()));
 cleanup.push(await listen<{relX:number;relY:number;insideWindow:boolean}>('kuro-cursor',e=>{
  engine.dogCursor(e.payload.relX,e.payload.relY,e.payload.insideWindow&&!dragging&&!settings?.listeningPaused);
 }));
 cleanup.push(await listen<Input>('kuro-input',e=>{
  if(settings?.listeningPaused)return;
  const p=e.payload;
  switch(p.kind){
   case 'keyDown':engine.onKeyDown(p.vk!,!!p.repeat);break;
   case 'keyUp':engine.onKeyUp(p.vk!);break;
   case 'mouseMove':engine.onGlobalMouseMove(p.nx!,p.ny!);break;
   case 'mouseDown':engine.onMouseDown(p.button!);break;
   case 'mouseUp':engine.onMouseUp(p.button!);break;
   case 'mouseWheel':engine.onMouseWheel();break;
   case 'privacyTyping':engine.onPrivacyTyping();break;
  }
 }));
 cleanup.push(await listen<boolean>('kuro-privacy',e=>engine.setPrivacyMode(e.payload)));
 cleanup.push(await listen<number>('kuro-scale-preview',e=>engine.setRenderScale(e.payload)));
 apply(await invoke<DogSettings>('get_settings'));engine.start();
}
canvas.addEventListener('contextmenu',e=>{e.preventDefault();void invoke('open_context_menu');});
canvas.addEventListener('pointermove',e=>{
 const r=canvas.getBoundingClientRect();
 engine.dogCursor((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,!dragging&&!settings?.listeningPaused);
});
canvas.addEventListener('mouseleave',()=>engine.dogCursor(0,0,false));
canvas.addEventListener('mousedown',async e=>{
 if(e.button!==0||dragging)return;dragging=true;
 try{await invoke('close_context_menu');await invoke('set_dragging',{dragging:true});
  if(!await invoke<boolean>('start_pet_drag'))await getCurrentWindow().startDragging();
 }finally{dragging=false;engine.onMouseUp('left');await invoke('set_dragging',{dragging:false});await invoke('save_window_pos');}
});
window.addEventListener('beforeunload',()=>{engine.stop();cleanup.forEach(f=>f());});
void start().catch(console.error);
