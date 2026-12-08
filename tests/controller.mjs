import fs from 'node:fs';import vm from 'node:vm';import {createRequire} from 'node:module';
const req=createRequire(new URL('../package.json',import.meta.url));const ts=req('typescript');
const source=fs.readFileSync('src/dumbDogRenderer.ts','utf8');
const clips=fs.readFileSync('src/dogClips.ts','utf8').replace('export const DOG_CLIPS','const DOG_CLIPS');
const part=source.slice(source.indexOf('type Pose='),source.indexOf('export class DumbDogRenderer')).replace(/^const urls=.*;\r?\n/m,'').replace('export class DogAnimationController','class DogAnimationController');
const code=ts.transpile(clips+'\n'+part+'\nglobalThis.Controller=DogAnimationController;', {target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None});
const context={performance:{now:()=>0}};vm.createContext(context);vm.runInContext(code,context);const C=context.Controller;const checks={};
function eq(name,v,w){if(v!==w)throw Error(`${name}: ${v} != ${w}`);checks[name]=v;}
const c=new C(0);c.configure(false,false,2,5,4,3,0);c.jump(100);c.jump(500);eq('manual-with-auto-off',c.select(100).pose,'jump');eq('configured-four-loops',c.select(2979).pose,'jump');eq('repeat-click-does-not-extend',c.select(2980).pose,'idle');
const p=new C(0);p.hover(true,1);p.key(10);p.jump(20);eq('manual-over-input',p.select(30).pose,'jump');eq('privacy-first',p.select(31,true).pose,'idle');p.kiss(200);eq('kiss-priority',p.select(201).pose,'kiss');p.jump(250);eq('no-queue-over-kiss',p.select(251).pose,'kiss');p.hover(false,300);eq('no-residual-jump',p.select(3980).pose,'idle');
const a=new C(0);a.configure(true,true,1,3,2,4,0);eq('auto-fires',a.select(60000).pose,'jump');eq('auto-ends',a.select(61440).pose,'idle');
const html=fs.readFileSync('menu.html','utf8');if(html.includes('你们的大笨狗'))throw Error('Subtitle remains');if(!html.includes('id="jump"')||!html.includes('id="kiss"'))throw Error('Buttons missing');
const menu=fs.readFileSync('src/menuMain.ts','utf8'),main=fs.readFileSync('src/main.ts','utf8'),rust=fs.readFileSync('src-tauri/src/lib.rs','utf8');if(!menu.includes("invoke('dumbdog_jump')")||!main.includes("listen('dumbdog-jump'")||!rust.includes('fn dumbdog_jump('))throw Error('Command chain missing');
console.log(JSON.stringify({method:'Node VM executes TypeScript-transpiled controller with real clip durations; static menu and command checks',checks,subtitleRemoved:true,commandChainPresent:true,browserScreenshot:'Not part of this unit check'},null,2));console.log('PASS',Object.keys(checks).length,'state checks and static UI/command checks');
