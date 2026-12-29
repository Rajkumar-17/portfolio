import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { profile, projects, toolset } from './data/content'
import { projectPoster } from './ProjectPosters'
import { runnerCharacters } from './RunnerCharacters'
import { paintSkillIcon } from './RunnerSkillIcons'
import { resumeSkills } from './RunnerResumeSkills'
import './city.css'

type Mode = 'ready'|'running'|'caught'|'paused'|'crashed'|'collection'
type Collectible = {id:string;title:string;label:string;detail:string;tags:readonly string[];color:string;link?:string|null}
const collectibles:Collectible[]=[
  ...resumeSkills.map(s=>({id:s.id,title:s.name,label:s.group.toUpperCase(),detail: 'Part of my engineering and project toolkit.',tags:[s.group],color:s.color})),
  ...projects.map((p,i)=>({id:p.id,title:p.name,label:p.context.toUpperCase(),detail:p.headline,tags:p.stack,color:['#f6b283','#8ce0b7','#c9b3ff','#f5bcb7','#a7d9ff','#e8a6d6','#f8cf76','#9ee6e0','#becdff'][i],link:p.href})),
  {id:'experience',title:'Ascend Capital',label:'EXPERIENCE',detail:'2.5+ years of production fintech engineering. Backend services, lending, payments, authentication, mobile workflows and applied AI.',tags:['React','Node.js','PostgreSQL','Redis','OpenAI / Gemini'],color:'#ffd38f'},
  {id:'contact',title:'Rajkumar Gehlot',label:'CONTACT',detail:'Software Development Engineer · Jaipur, India. Open to backend, full-stack and applied AI opportunities.',tags:[profile.email,'GitHub: Rajkumar-17'],link:profile.github,color:'#b4eae1'},
]
const laneX=(lane:number)=>(lane-1)*3.15
const clamp=THREE.MathUtils.clamp
function canvasTexture(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d')!);const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function wrap(c:CanvasRenderingContext2D,txt:string,x:number,y:number,max:number,line:number){let row='';for(const word of txt.split(/\s+/)){const next=row?row+' '+word:word;if(row&&c.measureText(next).width>max){c.fillText(row,x,y);row=word;y+=line}else row=next}if(row)c.fillText(row,x,y);return y+line}
function makeRunner(host:HTMLDivElement,onCity:()=>void,onFail:()=>void){
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','application');canvas.setAttribute('aria-label','RG Metro Run portfolio game. Choose a rover with left or right on the start menu; Enter starts; A D or left right move lanes; Dodge cars and trucks by switching lanes; Escape pauses; P shows portfolio; R retries after crash; enter downloads résumé on crash.');host.appendChild(canvas)
  const scene=new THREE.Scene();scene.background=new THREE.Color('#a9d8d6');scene.fog=new THREE.Fog('#a9d8d6',42,124)
  const camera=new THREE.PerspectiveCamera(56,1,.1,165);scene.add(camera)
  const hemi=new THREE.HemisphereLight('#fff4cf','#777e91',2.3);scene.add(hemi);const sun=new THREE.DirectionalLight('#fff3d8',2.8);sun.position.set(-6,20,8);scene.add(sun)
  const mats=new Map<string,THREE.MeshStandardMaterial>(), cube=new THREE.BoxGeometry(1,1,1), cyl=new THREE.CylinderGeometry(1,1,1,12), ico=new THREE.IcosahedronGeometry(1,0)
  function mat(color:string){if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.8}));return mats.get(color)!}
  function box(parent:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:string|THREE.Material){const m=new THREE.Mesh(cube,typeof color==='string'?mat(color):color);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m}
  function pipe(parent:THREE.Object3D,x:number,y:number,z:number,r:number,h:number,color:string){const m=new THREE.Mesh(cyl,mat(color));m.position.set(x,y,z);m.scale.set(r,h,r);parent.add(m);return m}
  function gem(parent:THREE.Object3D,x:number,y:number,z:number,r:number,color:string){const m=new THREE.Mesh(ico,new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.15,roughness:.45,metalness:.25}));m.position.set(x,y,z);m.scale.setScalar(r);parent.add(m);return m}
  function plane(parent:THREE.Object3D,w:number,h:number,tex:THREE.CanvasTexture,x=0,y=0,z=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false,transparent:false}));m.position.set(x,y,z);parent.add(m);return m}
  const palette=['#c98772','#dca77b','#80b7a9','#b5a2ca','#e5c89a','#7ba4b2']
  const facadeMats=palette.map((color,i)=>new THREE.MeshStandardMaterial({map:canvasTexture(256,512,c=>{c.fillStyle=color;c.fillRect(0,0,256,512);c.fillStyle='#f5dfbe';c.fillRect(0,0,256,22);for(let row=0;row<7;row++){c.fillStyle=i%2?'#37555b':'#535568';for(let col=0;col<3;col++){c.fillRect(18+col*82,35+row*66,49,43);c.fillStyle='#f4ddb3';c.fillRect(15+col*82,78+row*66,55,5);c.fillStyle=i%2?'#37555b':'#535568'}}}),roughness:.83}))
  const signTextures=toolset.map((s,i)=>canvasTexture(720,200,c=>{c.fillStyle='#193c3c';c.fillRect(0,0,720,200);c.fillStyle=collectibles[i].color;c.fillRect(0,0,720,11);c.textAlign='center';c.fillStyle='#fff3d5';c.font='bold 59px sans-serif';c.fillText(['ACADEMY','BACKEND HOTEL','REACT MALL','DATA CENTRE','AI CLINIC','GAME ARCADE','WORKSHOP'][i],360,98,670);c.fillStyle=collectibles[i].color;c.font='bold 27px monospace';c.fillText(s.items.slice(0,3).join(' / '),360,155,670)}))
  const projectTex=projects.map(p=>projectPoster(p,false))
  const projectHeader=canvasTexture(600,140,c=>{c.fillStyle='#263b3b';c.fillRect(0,0,600,140);c.fillStyle='#f3c56e';c.fillRect(0,0,600,8);c.fillStyle='#fff0cf';c.font='900 96px system-ui,sans-serif';c.textAlign='center';c.fillText('PROJECT',300,108)})
  // Repeating city blocks: clean roads, textured sandstone buildings and real project posters.
  const blocks:THREE.Group[]=[];const billboardFaces:THREE.Mesh[]=[];const CHUNK=36
  for(let n=0;n<5;n++){
    const g=new THREE.Group();scene.add(g);g.position.z=6-n*CHUNK;blocks.push(g)
    box(g,0,-.20,-CHUNK/2,10.1,.32,CHUNK,'#525f66')
    for(const side of [-1,1]){
      box(g,side*7.65,-.09,-CHUNK/2,5.2,.45,CHUNK,'#eed4ac');box(g,side*15.2,-.19,-CHUNK/2,10,.32,CHUNK,'#d9b28a')
      box(g,side*4.82,.025,-CHUNK/2,.15,.06,CHUNK,'#d9c4a5')
      for(let k=0;k<3;k++){
        const z=-7-k*11,idx=(n*6+k+(side===1?3:0))%palette.length,h=6+((n*3+k*5+(side===1?2:0))%5)*2.3
        box(g,side*13.2,h/2,z,6.2,h,7.7,facadeMats[idx]);box(g,side*13.2,h+.16,z,6.6,.32,8.05,'#f3d7aa');box(g,side*13.2,h+.62,z,3.9,.75,4.9,palette[idx]);
        if(k===0){const sign=plane(g,5.5,1.45,signTextures[(n*2+(side===1?1:0))%signTextures.length],side*10.04,Math.min(h-.7,4.6),z);sign.rotation.y=side===1?-Math.PI/2:Math.PI/2}
      }
      // Freestanding billboard corridor. The entire rotated sign stays inside the
      // sidewalk (x=5.05..10.25), clear of the road and building façades.
      const billboard=new THREE.Group();g.add(billboard);billboard.position.set(side*7.65,0,side===-1?-14:-25);billboard.rotation.y=-side*.68
      const boardW=5.5,boardH=3.0,boardY=3.55
      const projectIndex=(n*2+(side===1?1:0))%projects.length,tex=projectTex[projectIndex]
      box(billboard,0,boardY,0,boardW+.22,boardH+.22,.25,'#4c514d')
      const front=plane(billboard,boardW,boardH,tex,0,boardY,.136)
      const back=plane(billboard,boardW,boardH,tex,0,boardY,-.136);back.rotation.y=Math.PI
      // Physical header above each billboard, flush with its frame. No screen-space project overlay.
      const headerY=boardY+boardH/2+.35,headerW=2.68,headerH=.52
      box(billboard,0,headerY,0,headerW+.12,headerH+.12,.25,'#4c514d')
      const headerFront=plane(billboard,headerW,headerH,projectHeader,0,headerY,.136)
      const headerBack=plane(billboard,headerW,headerH,projectHeader,0,headerY,-.136);headerBack.rotation.y=Math.PI
      for(const f of [front,back,headerFront,headerBack]){f.userData.projectId=projects[projectIndex].id;billboardFaces.push(f)}
      for(const x of [-1.85,1.85]){box(billboard,x,1.08,0,.22,2.16,.27,'#656559');box(billboard,x,.19,0,.65,.20,.65,'#b5a184')}

    }
    for(let i=0;i<9;i++)for(const x of [-1.575,1.575])box(g,x,.015,-2-i*4,.075,.035,1.7,'#f4dfb8')
  }
  const bot=new THREE.Group();scene.add(bot)
  let characterIndex=0;try{const stored=Number(localStorage.getItem('rg-run-character'));if(Number.isInteger(stored)&&stored>=0&&stored<runnerCharacters.length)characterIndex=stored}catch{}
  const avatars=runnerCharacters.map((style,i)=>{
    const avatar=new THREE.Group();bot.add(avatar);const torso=new THREE.Group();avatar.add(torso)
    const body=box(torso,0,.66,0,1.22,.85,.98,style.body);body.rotation.y=i===1?.10:0
    box(torso,0,.86,.54,.62,.44,.15,style.dark);box(torso,0,.86,.64,.42,.29,.06,style.accent)
    const headY=1.36
    if(i===0){ // warm ceramic shell, chunky headphones, friendly expression
      box(torso,0,headY,0,1.16,.68,1.05,style.head);box(torso,0,headY,-.56,.86,.39,.07,style.dark)
      for(const x of [-.68,.68]){const ear=pipe(torso,x,headY,0,.28,.28,style.accent);ear.rotation.z=Math.PI/2;const rim=pipe(torso,x*1.13,headY,0,.17,.1,style.dark);rim.rotation.z=Math.PI/2}
      pipe(torso,0,1.83,0,.04,.30,style.dark);gem(torso,0,2.02,0,.13,style.accent)
    }else if(i===1){ // faceted prism crown and angled sapphire shoulder fins
      box(torso,0,headY,0,1.10,.63,.95,style.head);box(torso,0,headY,-.49,.79,.36,.08,style.dark)
      const crown=gem(torso,0,1.92,0,.30,style.accent);crown.scale.set(.32,.40,.30);crown.rotation.z=Math.PI/4
      for(const x of [-.72,.72]){const wing=gem(torso,x,.99,0,.30,style.accent);wing.scale.set(.14,.43,.20);wing.rotation.z=x>0?-.35:.35}
    }else if(i===2){ // clean rounded-like stacked shell, core and antenna pair
      box(torso,0,headY,0,1.15,.67,.91,style.head);box(torso,0,headY,-.48,.89,.4,.09,style.dark)
      box(torso,0,.62,-.54,.52,.43,.12,style.dark);const core=gem(torso,0,.62,-.65,.20,style.accent);core.rotation.z=.2
      for(const x of [-.36,.36]){pipe(torso,x,1.84,0,.035,.28,style.dark);gem(torso,x,2.02,0,.11,style.accent)}
      for(const x of [-.66,.66])box(torso,x,.94,0,.19,.57,.42,style.accent)
    }else{ // ocean-blue search bot with wide visor, sonar fin and circular side pods
      box(torso,0,headY,0,1.36,.59,.96,style.head);box(torso,0,headY,-.50,1.13,.34,.09,style.dark)
      box(torso,0,1.82,.20,.18,.36,.55,style.body);box(torso,0,2.02,.21,.56,.10,.62,style.accent)
      for(const x of [-.78,.78]){const pod=pipe(torso,x,.97,.03,.26,.23,style.body);pod.rotation.z=Math.PI/2;const ring=pipe(torso,x*1.12,.97,.03,.18,.12,style.accent);ring.rotation.z=Math.PI/2}
    }
    const faceZ=i===0?-.61:i===1?-.55:i===2?-.55:-.57
    for(const x of [-.23,.23]){const eye=box(torso,x,headY,faceZ,i===3?.20:.13,.13,.07,style.eyes);if(i===1)eye.rotation.z=x>0?-.2:.2}
    for(const x of [-.72,.72]){const wheel=pipe(avatar,x,.30,0,.33,.26,style.dark);wheel.rotation.z=Math.PI/2;const hub=pipe(avatar,x*1.12,.30,0,.14,.075,style.accent);hub.rotation.z=Math.PI/2}
    avatar.visible=i===characterIndex;return {avatar,torso}
  })
  let torso=avatars[characterIndex].torso
  // The city patrol unit is an original cartoon robot, pursuing the player from behind.
  const patrol=new THREE.Group();scene.add(patrol);patrol.visible=false;patrol.scale.setScalar(.88)
  const patrolBody=new THREE.Group();patrol.add(patrolBody)
  box(patrolBody,0,1.13,0,1.05,1.0,.72,'#344957');box(patrolBody,0,1.73,0,1.13,.49,.86,'#586f79');box(patrolBody,0,1.68,-.45,.88,.22,.08,'#e97052');box(patrolBody,0,1.67,.45,.72,.22,.08,'#f98a5c')
  box(patrolBody,0,2.02,0,1.17,.20,.94,'#2a3f4c');box(patrolBody,0,2.16,0,.58,.16,.47,'#f17d51');box(patrolBody,0,1.15,.40,.82,.36,.12,'#202f38')
  const patrolMark=plane(patrolBody,.78,.29,canvasTexture(360,132,c=>{c.fillStyle='#203440';c.fillRect(0,0,360,132);c.fillStyle='#ffd698';c.font='bold 54px monospace';c.textAlign='center';c.fillText('PATROL',180,87)}),0,1.15,.48);patrolMark.rotation.y=0
  const patrolArms:THREE.Group[]=[],patrolLegs:THREE.Group[]=[]
  for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.66,1.47,0);patrol.add(arm);box(arm,0,-.28,0,.25,.64,.27,'#df7955');box(arm,0,-.60,0,.27,.25,.32,'#283f4b');patrolArms.push(arm);const leg=new THREE.Group();leg.position.set(side*.30,.67,0);patrol.add(leg);box(leg,0,-.27,0,.34,.57,.34,'#405660');box(leg,0,-.57,-.08,.4,.20,.62,'#243845');patrolLegs.push(leg)}
  const introFx=new THREE.Group();scene.add(introFx)
  const stuntRing=new THREE.Mesh(new THREE.TorusGeometry(1.78,.045,7,52),new THREE.MeshBasicMaterial({color:'#ffd378',transparent:true,opacity:.76}));stuntRing.rotation.x=Math.PI/2;stuntRing.position.y=.06;introFx.add(stuntRing)
  const sparkMeshes:THREE.Mesh[]=[];for(let i=0;i<15;i++){const spark=gem(introFx,0,0,0,.12,i%3===0?'#6fddd0':i%3===1?'#ffc565':'#f5a271');sparkMeshes.push(spark)}
  let chaseGap=4.1,caughtTimer=0,introTime=0,runCameraReady=false
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.9,24),new THREE.MeshBasicMaterial({color:'#192c35',transparent:true,opacity:.28,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.04;scene.add(shadow)
  // Road traffic occupies entire lanes; the only way past is lane switching.
  type Obstacle={mesh:THREE.Group;lane:number;kind:'car'|'truck';halfLength:number;speed:number;wheels:{pivot:THREE.Group;radius:number}[];plannedLane?:number;changed:boolean;done:boolean}
  type Pickup={mesh:THREE.Group;lane:number;kind:'coin'|'item';item?:Collectible;done:boolean}
  type Row={id:number;z:number;group:THREE.Group;trafficSpeed:number;obstacles:Obstacle[];pickups:Pickup[]}
  let rows:Row[]=[],mode:Mode='ready',distance=0,score=0,coins=0,speed=10,lane=1,runTime=0,serial=0,selected=resumeSkills.length,resumeMode:Mode='ready',lastFound='',toast=0,crashReason='',best=0
  try{best=Number(localStorage.getItem('rg-run-best')||0)||0}catch{}
  const found=new Set<string>();let sessionFound=new Set<string>();try{sessionFound=new Set(JSON.parse(localStorage.getItem('rg-run-found')||'[]'))}catch{}
  const vehicleColors=['#d87960','#6fabb1','#e2b254','#8c83b6','#879c77','#e3e0cb']
  function makeVehicle(parent:THREE.Group,l:number,kind:'car'|'truck',index:number):Obstacle{
    const ob=new THREE.Group();parent.add(ob);ob.position.x=laneX(l)
    const color=vehicleColors[index%vehicleColors.length],glass='#374f5d',rubber='#222f37',hub='#a1b1a9'
    const truck=kind==='truck',length=truck?5.8:3.8,wheels:{pivot:THREE.Group;radius:number}[]=[]
    // Trucks cruise a little slower; cars have varied independent cruise speeds.
    const cruise=truck?2.4+(index%4)*.45:3.3+(index%5)*.55
    // Three-dimensional bodywork, independent wheel hubs, glazing and real rear lights.
    function wheel(x:number,z:number,r:number){const pivot=new THREE.Group();ob.add(pivot);pivot.position.set(x,r+.02,z);const sign=Math.sign(x);const tire=pipe(pivot,0,0,0,r,.32,rubber);tire.rotation.z=Math.PI/2;const cap=pipe(pivot,sign*.19,0,0,r*.58,.075,hub);cap.rotation.z=Math.PI/2;for(const a of [0,Math.PI/2,Math.PI/4,-Math.PI/4]){const spoke=box(pivot,sign*.235,0,0,.045,r*.94,.05,'#475d63');spoke.rotation.x=a}wheels.push({pivot,radius:r})}
    if(truck){
      box(ob,0,.48,0,2.35,.44,length,'#3e4d54');box(ob,0,1.15,-1.90,2.18,1.72,1.64,color)
      box(ob,0,1.70,-2.75,1.85,.62,.08,glass);box(ob,0,1.88,-1.87,2.25,.22,1.75,color)
      for(const side of [-1,1]){box(ob,side*1.11,1.70,-1.91,.07,.62,1.22,glass);box(ob,side*1.22,1.60,-2.25,.18,.18,.34,'#485a60')}
      box(ob,0,1.67,.78,2.38,2.33,3.90,'#e3d6bb');box(ob,0,2.88,.78,2.45,.17,3.97,color)
      for(let i=0;i<5;i++)for(const side of [-1,1])box(ob,side*1.21,1.64,-.65+i*.68,.045,2.09,.07,'#bba991')
      box(ob,0,1.65,2.75,2.27,2.06,.09,'#b7aa99');box(ob,0,1.65,2.81,.065,2.06,.07,'#6c7370');for(const x of [-.56,.56])box(ob,x,1.6,2.83,.25,.12,.08,'#646c68')
      box(ob,0,.38,2.88,2.47,.22,.20,'#37464b');for(const side of [-1,1]){box(ob,side*.88,.69,2.9,.35,.19,.08,'#e95541');box(ob,side*.88,.76,-2.78,.34,.18,.08,'#fff0b2');for(const z of [-1.94,.95,1.99])wheel(side*1.10,z,.43)}
      box(ob,0,.73,2.92,.55,.19,.04,'#f5d59a')
    }else{
      box(ob,0,.49,0,2.18,.57,length,color);box(ob,0,.81,.78,2.10,.26,1.18,color);box(ob,0,.80,-1.13,2.10,.27,1.3,color)
      box(ob,0,1.03,-.04,1.89,.51,1.97,glass);box(ob,0,1.35,-.14,1.82,.25,1.48,color)
      const windshield=box(ob,0,1.08,-1.06,1.76,.46,.1,glass);windshield.rotation.x=-.47
      const rear=box(ob,0,1.02,1.04,1.76,.44,.12,glass);rear.rotation.x=.43
      for(const side of [-1,1]){box(ob,side*.965,1.0,-.05,.09,.43,1.75,'#4c6872');box(ob,side*1.01,1.0,-.05,.12,.43,.09,color);box(ob,side*1.19,.98,-.73,.22,.16,.32,'#52656a');wheel(side*1.01,-1.12,.35);wheel(side*1.01,1.15,.35);box(ob,side*.77,.61,1.93,.38,.18,.09,'#e95541');box(ob,side*.77,.63,-1.93,.39,.18,.09,'#ffefb4')}
      box(ob,0,.34,1.98,2.22,.17,.19,'#32434b');box(ob,0,.58,1.99,.57,.18,.045,'#f4dfae')
    }
    return {mesh:ob,lane:l,kind,halfLength:length/2,speed:cruise,wheels,changed:false,done:false}
  }
  const skillIconTextures=resumeSkills.map(s=>canvasTexture(256,256,c=>{c.scale(.5,.5);paintSkillIcon(c,s.icon,s.color,s.mark)}))
  const skillTokenGeo=new THREE.CylinderGeometry(.75,.75,.20,24)
  const skillIconGeo=new THREE.CircleGeometry(.70,36)
  function addSkillToken(p:THREE.Group,index:number){
    const item=collectibles[index];const disc=new THREE.Mesh(skillTokenGeo,mat(item.color));disc.rotation.x=Math.PI/2;p.add(disc)
    for(const side of [-1,1]){const icon=new THREE.Mesh(skillIconGeo,new THREE.MeshBasicMaterial({map:skillIconTextures[index],toneMapped:false,transparent:true}));icon.position.z=side*.108;if(side<0)icon.rotation.y=Math.PI;p.add(icon)}
  }
  const coinGeo=new THREE.CylinderGeometry(.36,.36,.12,20),coinMat=new THREE.MeshStandardMaterial({color:'#ffce59',metalness:.48,roughness:.32,emissive:'#f1ad35',emissiveIntensity:.18})
  const coinRingGeo=new THREE.TorusGeometry(.24,.045,6,18)
  function coin(parent:THREE.Object3D,l:number,z:number){const group=new THREE.Group();group.position.set(laneX(l),1.0,z);parent.add(group);const m=new THREE.Mesh(coinGeo,coinMat);m.rotation.x=Math.PI/2;group.add(m);const inner=new THREE.Mesh(coinRingGeo,mat('#ffe79c'));inner.position.z=.075;group.add(inner);return group}
  function row(z:number):Row{
    const group=new THREE.Group();group.position.z=z;scene.add(group);const idx=serial++;const r:Row={id:idx,z,group,trafficSpeed:3.1+(idx%5)*.38,obstacles:[],pickups:[]}
    // At least one lane is always open; obstacles are spaced to permit dodging after each row.
    const blocked=idx===0?1:(idx*7+Math.floor(idx/4))%3;const safe=(blocked+1+(idx%2))%3
    if(idx!==1){
      r.obstacles.push(makeVehicle(group,blocked,idx%3===2?'truck':'car',idx))
      // Later traffic may occupy two lanes, but the collectible lane always stays open.
      if(idx>5&&idx%3===0){const other=[0,1,2].find(n=>n!==blocked&&n!==safe)!;r.obstacles.push(makeVehicle(group,other,idx%2===0?'truck':'car',idx+2))}
    }
    if(r.obstacles.length){r.trafficSpeed=r.obstacles.reduce((sum,o)=>sum+o.speed,0)/r.obstacles.length;const alternate=[0,1,2].find(n=>n!==blocked&&n!==safe&&Math.abs(n-blocked)===1);if(r.obstacles.length===1&&idx>0&&idx%2===0&&alternate!==undefined)r.obstacles[0].plannedLane=alternate}
    // Collectible badges and coins highlight real portfolio content without interrupting the run.
    if(idx%3===1||idx%3===2){const skillIndex=(Math.floor(idx/3)*2+idx%3-1)%resumeSkills.length,item=collectibles[skillIndex];const p=new THREE.Group();p.position.set(laneX(safe),1.35,-2.2);group.add(p);addSkillToken(p,skillIndex);r.pickups.push({mesh:p,lane:safe,kind:'item',item,done:false})}

    for(let i=0;i<4;i++){const p=coin(group,safe,3.2+i*1.15);r.pickups.push({mesh:p,lane:safe,kind:'coin',done:false})}
    return r
  }
  function disposeRow(r:Row){scene.remove(r.group);r.group.traverse(o=>{if(o instanceof THREE.Mesh){if(o.geometry!==cube&&o.geometry!==cyl&&o.geometry!==ico&&o.geometry!==coinGeo&&o.geometry!==coinRingGeo&&o.geometry!==skillTokenGeo&&o.geometry!==skillIconGeo)o.geometry.dispose();if(o.material instanceof THREE.MeshBasicMaterial){o.material.dispose()}else if(o.material instanceof THREE.MeshStandardMaterial&&o.geometry===ico)o.material.dispose()}})}
  function resetRows(){for(const r of rows)disposeRow(r);rows=[];serial=0;for(let i=0;i<7;i++)rows.push(row(-26-i*21))}
  function driveVehicle(o:Obstacle,r:Row,dt:number){
    // The actual world-space gap changes at each vehicle's own speed, not the scenery speed.
    o.mesh.position.z=clamp(o.mesh.position.z+(r.trafficSpeed-o.speed)*dt,-1.6,1.6)
    if(!o.changed&&o.plannedLane!==undefined&&r.z>-62&&r.z< -30){o.lane=o.plannedLane;o.changed=true}
    const difference=laneX(o.lane)-o.mesh.position.x;o.mesh.position.x=THREE.MathUtils.lerp(o.mesh.position.x,laneX(o.lane),1-Math.exp(-dt*3.3));o.mesh.rotation.y=THREE.MathUtils.lerp(o.mesh.rotation.y,clamp(-difference*.13,-.27,.27),1-Math.exp(-dt*6));
    for(const wheel of o.wheels)wheel.pivot.rotation.x-=o.speed*dt/wheel.radius
  }
  function introTraffic(dt:number){
    rows.sort((a,b)=>b.z-a.z);for(let i=0;i<rows.length;i++){const r=rows[i];r.z-=r.trafficSpeed*dt;if(i>0)r.z=Math.min(r.z,rows[i-1].z-15);r.group.position.z=r.z;for(const o of r.obstacles)driveVehicle(o,r,dt);for(const p of r.pickups)p.mesh.visible=false}
    rows.sort((a,b)=>b.z-a.z);if(rows[0]?.z< -34){rows.unshift(row(-13))}while(rows.length>7||rows[rows.length-1]?.z< -155){disposeRow(rows.pop()!)}
  }
  function download(){const a=document.createElement('a');a.href=profile.resume;a.download='Rajkumar_Gehlot_Resume.pdf';document.body.appendChild(a);a.click();a.remove()}
  function run(){resetRows();chaseGap=4.1;caughtTimer=0;runCameraReady=false;patrol.position.set(.85,0,4.1);patrol.visible=true;introFx.visible=false;blocks.forEach((b,i)=>b.position.z=6-i*CHUNK);mode='running';distance=0;score=0;coins=0;speed=10;lane=1;runTime=0;bot.position.set(0,0,0);bot.rotation.set(0,0,0);torso.scale.y=1;found.clear();lastFound='';toast=0;crashReason='';refreshPanel()}
  function fail(reason:string){if(mode!=='running')return;mode='caught';caughtTimer=.7;crashReason=reason;best=Math.max(best,score);try{localStorage.setItem('rg-run-best',String(best))}catch{};bot.rotation.z=-.27;refreshPanel()}
  function caught(){mode='crashed';refreshPanel()}
  function collection(){resumeMode=mode==='collection'?resumeMode:mode;mode='collection';selected=Math.max(0,selected);refreshPanel()}
  function inspectPoster(face:THREE.Object3D){const index=collectibles.findIndex(p=>p.id===face.userData.projectId);if(index<0)return;selected=index;sessionFound.add(collectibles[index].id);try{localStorage.setItem('rg-run-found',JSON.stringify([...sessionFound]))}catch{};collection()}
  function nearestPoster(){const pos=new THREE.Vector3();let nearest:THREE.Mesh|undefined,bestDistance=Infinity;for(const f of billboardFaces){f.getWorldPosition(pos);if(pos.z>2||pos.z< -42)continue;const d=Math.hypot(pos.z,pos.x-bot.position.x);if(d<bestDistance){bestDistance=d;nearest=f}}return nearest}
  function inspectNearestPoster(){const nearest=nearestPoster();if(nearest)inspectPoster(nearest)}
  function exitCollection(){mode=resumeMode;refreshPanel()}
  function moveLane(dir:number){if(mode==='running'){const next=clamp(lane+dir,0,2);if(next!==lane)chaseGap=Math.min(4.7,chaseGap+.2);lane=next}}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  // All controls and menus are physical, ray-castable 3D meshes attached to the camera.
  const panel=new THREE.Group();camera.add(panel);panel.position.z=-10
  const panelBack=box(panel,0,-.17,-.13,10,7.05,.2,'#172e36');panelBack.material=new THREE.MeshBasicMaterial({color:'#10303b',transparent:true,opacity:.16,depthTest:false,depthWrite:false});panelBack.renderOrder=100
  const blank=canvasTexture(1200,700,c=>{c.fillStyle='#152e36';c.fillRect(0,0,1200,700)})
  const face=plane(panel,9.8,6.8,blank,0,-.17,.01);(face.material as THREE.MeshBasicMaterial).depthTest=false;(face.material as THREE.MeshBasicMaterial).depthWrite=false;(face.material as THREE.MeshBasicMaterial).transparent=true;face.renderOrder=101
  const buttonMeshes:{group:THREE.Group;mesh:THREE.Mesh;face:THREE.Mesh;action:string}[]=[]
  function makeButton(x:number,y:number,w:number){const group=new THREE.Group();group.position.set(x,y,.14);panel.add(group);const mesh=box(group,0,0,0,w,.67,.15,new THREE.MeshBasicMaterial({color:'#e8b96c',transparent:true,opacity:.16,depthTest:false,depthWrite:false}));mesh.renderOrder=102;const f=plane(group,w-.07,.59,canvasTexture(512,120,c=>{c.fillStyle='#edc074';c.fillRect(0,0,512,120)}),0,0,.083);(f.material as THREE.MeshBasicMaterial).depthTest=false;(f.material as THREE.MeshBasicMaterial).depthWrite=false;(f.material as THREE.MeshBasicMaterial).transparent=true;f.renderOrder=103;buttonMeshes.push({group,mesh,face:f,action:''})}
  makeButton(0,-1.54,8.45);makeButton(-2.18,-2.38,4.1);makeButton(2.18,-2.38,4.1);makeButton(0,-3.17,8.45)
  // No boxed title menu: a cinematic, live street scene with a floating logo and a start prompt.
  const intro=new THREE.Group();camera.add(intro);intro.position.z=-9.5
  const introHits:THREE.Mesh[]=[]
  function introPlane(w:number,h:number,tex:THREE.CanvasTexture,action?:string){const mesh=plane(intro,w,h,tex);const material=mesh.material as THREE.MeshBasicMaterial;material.transparent=true;material.depthTest=false;material.depthWrite=false;mesh.renderOrder=120;if(action){mesh.userData.action=action;introHits.push(mesh)}return mesh}
  const title= introPlane(9.3,1.72,canvasTexture(1400,260,c=>{c.textAlign='center';c.fillStyle='#fff2d4';c.strokeStyle='#24424a';c.lineWidth=6;c.font='bold 29px monospace';c.strokeText('RAJKUMAR GEHLOT  /  INTERACTIVE PORTFOLIO',700,40);c.fillText('RAJKUMAR GEHLOT  /  INTERACTIVE PORTFOLIO',700,40);c.save();c.translate(700,0);c.transform(1,0,-.09,1,0,0);c.font='900 156px system-ui,sans-serif';c.lineJoin='round';c.strokeStyle='#192f3b';c.lineWidth=17;c.strokeText('METRO',-215,192);c.strokeText('RUN',305,192);c.fillStyle='#f9d28c';c.fillText('METRO',-215,192);c.fillStyle='#a1eed8';c.fillText('RUN',305,192);c.restore();c.fillStyle='#fff1ce';c.strokeStyle='#29454b';c.lineWidth=6;c.font='bold 24px monospace';c.strokeText('DODGE TRAFFIC  ·  OUTRUN THE PATROL',700,250);c.fillText('DODGE TRAFFIC  ·  OUTRUN THE PATROL',700,250)}))
  const startPrompt=introPlane(5.3,.87,canvasTexture(950,155,c=>{c.fillStyle='#132f3b99';c.beginPath();c.roundRect(2,2,946,151,22);c.fill();c.strokeStyle='#ffc86b';c.lineWidth=6;c.stroke();c.fillStyle='#ffdd99';c.textAlign='center';c.font='900 60px system-ui,sans-serif';c.fillText('PRESS ENTER TO RUN',475,91);c.fillStyle='#b5e8de';c.font='bold 25px monospace';c.fillText('OR TAP TO START',475,129)}),'run')
  const characterLabel=introPlane(4.05,.56,canvasTexture(800,112,c=>{c.clearRect(0,0,800,112)}))
  function introKey(txt:string,action:string,w=.56){return introPlane(w,.52,canvasTexture(Math.round(w*210),110,c=>{const ww=c.canvas.width;c.fillStyle='#17343ca6';c.beginPath();c.roundRect(1,1,ww-2,108,14);c.fill();c.strokeStyle='#cfe8d4';c.lineWidth=2;c.stroke();c.fillStyle='#fff0ce';c.textAlign='center';c.font='bold '+(w<1?55:28)+'px sans-serif';c.fillText(txt,ww/2,w<1?75:66,ww-12)}),action)}
  const prevChar=introKey('◀','character-left'),nextChar=introKey('▶','character-right'),portfolioKey=introKey('P  PORTFOLIO','collection',2.3),resumeKey=introKey('D  RÉSUMÉ','resume',2.3),cityKey=introKey('C  CITY','city',2.0)
  function paintIntroChar(){const style=runnerCharacters[characterIndex];setTex(characterLabel,canvasTexture(800,112,c=>{c.fillStyle='#17343ca6';c.beginPath();c.roundRect(1,1,798,110,15);c.fill();c.textAlign='center';c.fillStyle=style.accent;c.font='bold 48px system-ui,sans-serif';c.fillText(style.name,400,58);c.fillStyle='#d9f0e5';c.font='bold 23px monospace';c.fillText('CHOOSE ROVER  '+(characterIndex+1)+' / 4',400,91)}))}
  function setTex(mesh:THREE.Mesh,texture:THREE.CanvasTexture){const m=mesh.material as THREE.MeshBasicMaterial;m.map?.dispose();m.map=texture;m.needsUpdate=true}
  function button(i:number,action:string,label:string,color:string){const b=buttonMeshes[i];b.action=action;b.group.visible=!!action;if(!action)return;(b.mesh.material as THREE.MeshBasicMaterial).color.set(color);const tw=Math.round((b.face.geometry as THREE.PlaneGeometry).parameters.width/.59*120);setTex(b.face,canvasTexture(tw,120,c=>{const shade=c.createLinearGradient(0,0,0,120);shade.addColorStop(0,color+'78');shade.addColorStop(1,'#16313bc9');c.fillStyle=shade;c.beginPath();c.roundRect(2,2,tw-4,116,14);c.fill();c.strokeStyle=color;c.lineWidth=4;c.stroke();c.font='bold '+(tw<200?64:43)+'px sans-serif';c.textAlign='center';c.strokeStyle='#152a31';c.lineWidth=5;c.strokeText(label,tw/2,tw<200?86:77,tw-15);c.fillStyle='#fff4da';c.fillText(label,tw/2,tw<200?86:77,tw-15)}))}
  function chooseCharacter(delta:number){characterIndex=(characterIndex+delta+runnerCharacters.length)%runnerCharacters.length;avatars.forEach((a,i)=>a.avatar.visible=i===characterIndex);torso=avatars[characterIndex].torso;try{localStorage.setItem('rg-run-character',String(characterIndex))}catch{};refreshPanel()}
  function fitMenu(){const v=2*10*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),usable=Math.min(v*.91,v*camera.aspect*.94/10*7.2);panel.scale.setScalar(Math.min(1,usable/7.2));const view=2*9.5*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),size=Math.min(1,view*camera.aspect*.93/9.3);intro.scale.setScalar(size);title.position.y=(view*.47)/size-.86;startPrompt.position.y=-(view*.31)/size;characterLabel.position.y=-(view*.405)/size;prevChar.position.set(-2.35,characterLabel.position.y,0);nextChar.position.set(2.35,characterLabel.position.y,0);const y=-(view*.472)/size;portfolioKey.position.set(-2.45,y,0);resumeKey.position.set(0,y,0);cityKey.position.set(2.25,y,0)}
  function refreshPanel(){intro.visible=mode==='ready';introFx.visible=mode==='ready';panel.visible=mode!=='running'&&mode!=='ready'&&mode!=='caught';shadow.visible=!panel.visible;patrol.visible=mode==='running'||mode==='caught'||mode==='crashed';fitMenu();if(mode==='ready'){paintIntroChar();return}if(!panel.visible)return
    for(let i=0;i<buttonMeshes.length;i++)button(i,'','','#f5c471')
    const item=collectibles[selected]
    setTex(face,canvasTexture(1200,770,c=>{const glass=c.createLinearGradient(0,0,1200,770);glass.addColorStop(0,'#183744d9');glass.addColorStop(.55,'#132d3bc4');glass.addColorStop(1,'#203f45ad');c.fillStyle=glass;c.beginPath();c.roundRect(5,5,1190,760,24);c.fill();c.strokeStyle='#b5f1dfaa';c.lineWidth=4;c.stroke();c.strokeStyle='#9ccbc83a';c.lineWidth=2;for(let x=20;x<1200;x+=80)for(let y=20;y<770;y+=80){c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y);c.lineTo(x+5,y+5);c.stroke()};c.fillStyle='#f4c276';c.fillRect(22,17,180,7);c.fillRect(998,745,180,7);c.fillStyle='#9fe1d1';c.font='bold 28px monospace';c.fillText('RG METRO RUN   /   RAJKUMAR GEHLOT',64,73)
      c.fillStyle='#fff1d0';c.font='bold 90px sans-serif';const heading=mode==='ready'?'Code. Run. Explore.':mode==='crashed'?'CAUGHT!':mode==='paused'?'PAUSED':item.title;c.fillText(heading,61,185,1080)
      c.fillStyle=mode==='collection'?item.color:'#f5ca85';c.font='bold 29px monospace';c.fillText(mode==='collection'?item.label+'   '+(selected+1)+' / '+collectibles.length:mode==='crashed'?crashReason.toUpperCase():mode==='paused'?'TAKE A BREATHER':'SOFTWARE ENGINEER  /  2.5+ YEARS',64,236,1080)
      c.fillStyle='#e4f1e8';c.font='36px sans-serif';let y=mode==='collection'?wrap(c,item.detail,65,309,1070,43):mode==='crashed'?wrap(c,'Score '+score+'   ·   '+Math.floor(distance)+' m   ·   '+coins+' coins   ·   '+found.size+' discoveries',65,309,1070,43):mode==='paused'?wrap(c,'Resume your run, explore my portfolio, or download my résumé.',65,309,1070,43):wrap(c,'Dodge cars and trucks, collect skills and discover real projects.',65,309,1070,43)
      c.fillStyle='#9fe1d1';c.font='bold 28px monospace';if(mode==='collection'){wrap(c,item.tags.join('  /  '),65,y+15,1070,34)}else if(mode==='crashed'){c.fillText('BEST SCORE  '+best+'   /   COLLECTION  '+[...sessionFound].filter(id=>collectibles.some(item=>item.id===id)).length+'/'+collectibles.length,65,y+15,1060)}else if(mode==='ready'){c.fillText('← / →  SWITCH LANES   /   DODGE TRAFFIC',65,y+15,1070);c.font='27px sans-serif';c.fillText('Mobile: swipe or tap lanes. P opens the portfolio.',65,y+54,1070)}
    }))
    if(mode==='crashed'){button(0,'run','RETRY  ↻','#f5c471');button(1,'resume','DOWNLOAD RÉSUMÉ','#9fe1d1');button(2,'collection','VIEW PORTFOLIO','#b6dcdf');button(3,'ready','MAIN MENU','#b9c5bb')}
    else if(mode==='paused'){button(0,'continue','CONTINUE RUN','#f5c471');button(1,'collection','PORTFOLIO','#9fe1d1');button(2,'resume','DOWNLOAD RÉSUMÉ','#b6dcdf');button(3,'ready','MAIN MENU','#b9c5bb')}
    else{const isSkill=item.id.startsWith('tech-');button(0,item.link?'source':isSkill?'projects':'next',item.link?'OPEN PROJECT / GITHUB ↗':isSkill?'VIEW PROJECTS  ↗':'NEXT DISCOVERY','#f5c471');button(1,'previous','← PREVIOUS','#9fe1d1');button(2,'next','NEXT →','#b6dcdf');button(3,'back','BACK TO GAME','#b9c5bb')}
  }
  const hud= new THREE.Group();camera.add(hud);hud.position.z=-9
  const hudFace=plane(hud,5.7,.75,canvasTexture(1100,150,c=>{c.fillStyle='#17343c';c.fillRect(0,0,1100,150)}));const hudHint=plane(hud,5.7,.54,canvasTexture(1100,110,c=>{c.fillStyle='#17343c';c.fillRect(0,0,1100,110)}));let hudKey='';for(const mesh of [hudFace,hudHint]){(mesh.material as THREE.MeshBasicMaterial).depthTest=false;(mesh.material as THREE.MeshBasicMaterial).depthWrite=false;mesh.renderOrder=110}
  function paintHud(){hud.visible=mode==='running'||mode==='caught';if(!hud.visible)return;const key=[mode,score,coins,found.size,Math.floor(distance/2),lastFound,toast>0,runTime<3].join('|');if(key===hudKey)return;hudKey=key
    setTex(hudFace,canvasTexture(1100,150,c=>{c.fillStyle='#17343c';c.fillRect(0,0,1100,150);c.fillStyle='#f5ca85';c.fillRect(0,0,1100,8);const items=[['SCORE',String(score).padStart(5,'0')],['COINS',String(coins)],['SKILLS',found.size+'/'+resumeSkills.length],['DISTANCE',Math.floor(distance)+' m']];items.forEach(([a,b],i)=>{const x=35+i*270;c.fillStyle='#a9ddd1';c.font='bold 25px monospace';c.fillText(a,x,52);c.fillStyle='#fff1d0';c.font='bold 47px monospace';c.fillText(b,x,112)})}))
    setTex(hudHint,canvasTexture(1100,110,c=>{c.fillStyle='#17343c';c.fillRect(0,0,1100,110);c.fillStyle=mode==='caught'||runTime<3?'#ffb397':toast>0?'#f7ca81':'#d0e7dd';c.textAlign='center';c.font='bold 31px sans-serif';c.fillText(mode==='caught'?'PATROL CAUGHT YOU!':runTime<3?'RUN! THE PATROL IS AFTER YOU':toast>0?'SKILL COLLECTED  /  '+lastFound:'← →  DODGE TRAFFIC   ·   E POSTER   ·   P PORTFOLIO',550,69,1060)}))
  }
  function act(action:string){switch(action){case 'character-left':chooseCharacter(-1);break;case 'character-right':chooseCharacter(1);break;case 'run':run();break;case 'resume':download();break;case 'collection':collection();break;case 'continue':mode='running';refreshPanel();break;case 'ready':mode='ready';bot.rotation.set(0,0,0);bot.position.set(0,0,0);torso.scale.y=1;blocks.forEach((b,i)=>b.position.z=6-i*CHUNK);resetRows();refreshPanel();break;case 'city':onCity();break;case 'projects':selected=resumeSkills.length;refreshPanel();break;case 'previous':selected=(selected+collectibles.length-1)%collectibles.length;refreshPanel();break;case 'next':selected=(selected+1)%collectibles.length;refreshPanel();break;case 'back':exitCollection();break;case 'source':if(collectibles[selected].link)window.open(collectibles[selected].link!,'_blank','noopener,noreferrer');break}}
  function keyDown(e:KeyboardEvent){if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown',' ','enter','escape','a','d','w','s','p','r','e','c'].includes(k))e.preventDefault();if(e.repeat)return
    if(mode==='running'){if(k==='a'||k==='arrowleft')moveLane(-1);else if(k==='d'||k==='arrowright')moveLane(1);else if(k==='escape'){mode='paused';refreshPanel()}else if(k==='p')collection();else if(k==='e')inspectNearestPoster()}
    else if(mode==='collection'){if(k==='escape'||k==='p')exitCollection();else if(k==='arrowleft'||k==='q')act('previous');else if(k==='arrowright'||k==='e')act('next');else if(k==='enter')act(collectibles[selected].link?'source':'next')}
    else if(mode==='ready'){if(k==='enter'||k===' '||k==='r')run();else if(k==='p')collection();else if(k==='d')download();else if(k==='arrowleft'||k==='a')chooseCharacter(-1);else if(k==='arrowright')chooseCharacter(1);else if(k==='c')onCity()}
    else if(mode==='crashed'){if(k==='r'||k===' ')run();else if(k==='enter'||k==='d')download();else if(k==='p')collection();else if(k==='escape')act('ready')}
    else if(mode==='paused'){if(k==='escape'||k==='enter'||k===' ')act('continue');else if(k==='p')collection();else if(k==='d')download()}
  }
  const ray=new THREE.Raycaster();let down:{x:number;y:number}|null=null
  function pointerDown(e:PointerEvent){down={x:e.clientX,y:e.clientY};canvas.focus();try{canvas.setPointerCapture(e.pointerId)}catch{}}
  function pointerUp(e:PointerEvent){if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;if(mode==='caught')return;if(mode==='running'){if(Math.max(Math.abs(dx),Math.abs(dy))>26){if(Math.abs(dx)>Math.abs(dy))moveLane(dx>0?1:-1);}else{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;ray.setFromCamera(new THREE.Vector2(x*2-1,-y*2+1),camera);const hit=ray.intersectObjects(billboardFaces)[0];if(hit){inspectPoster(hit.object);return}if(y<.15){mode='paused';refreshPanel()}else{const target=x<.35?0:x>.65?2:1;moveLane(target-lane)}}return}
    const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);if(mode==='ready'){const hit=ray.intersectObjects(introHits)[0];if(hit)act(hit.object.userData.action);else if(Math.abs(dx)>26)chooseCharacter(dx>0?1:-1);else run();return}const targets=buttonMeshes.filter(b=>b.group.visible).flatMap(b=>[b.mesh,b.face]);const hit=ray.intersectObjects(targets)[0];if(hit){const b=buttonMeshes.find(b=>b.mesh===hit.object||b.face===hit.object);if(b)act(b.action)}
  }
  const cancel=()=>{down=null};const blur=()=>{if(mode==='running'){mode='paused';refreshPanel()}};const onVisibility=()=>{if(document.hidden)blur()};const lost=(e:Event)=>{e.preventDefault();onFail()}
  window.addEventListener('keydown',keyDown);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',onVisibility);canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('webglcontextlost',lost)
  function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();fitMenu();const hudW=2*9*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect;hud.scale.setScalar(Math.min(1,hudW*.94/5.7));hudFace.position.y=(2*9*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*.45)/hud.scale.y-.45;hudHint.position.y=hudFace.position.y-.76/hud.scale.y;camera.position.set(0,4.25,9.2);camera.lookAt(0,1,-12)}
  const ro=new ResizeObserver(resize);ro.observe(host);resize();resetRows();refreshPanel()
  let last=performance.now(),frame=0,disposed=false
  function tick(now:number){if(disposed)return;frame=requestAnimationFrame(tick);const dt=Math.min(.06,(now-last)/1000);last=now
    if(mode==='ready'){
      if(!reduce)introTraffic(dt);introTime+=dt;(startPrompt.material as THREE.MeshBasicMaterial).opacity=reduce?1:.90+.10*Math.sin(introTime*2.5);const t=reduce?0:introTime,cycle=t%6.4,leap=Math.max(0,Math.sin((cycle-2.2)*Math.PI/1.35));const trick=cycle>2.2&&cycle<3.55?leap:0
      bot.position.set(Math.sin(t*1.8)*.68,Math.abs(Math.sin(t*4.8))*.22+trick*1.35,-1.6+Math.sin(t*1.1)*.25);bot.rotation.y=Math.PI+Math.sin(t*1.25)*.65+(trick>0?((cycle-2.2)/1.35)*Math.PI*2:0);bot.rotation.z=Math.sin(t*4)*.15+trick*.34;bot.rotation.x=trick*Math.sin(t*8)*.28;torso.scale.y=1;torso.position.y=Math.sin(t*5)*.035
      introFx.position.set(bot.position.x,0,bot.position.z);stuntRing.scale.setScalar(1+trick*.4);stuntRing.rotation.z=t
      sparkMeshes.forEach((m,i)=>{const a=i/sparkMeshes.length*Math.PI*2+t*1.8,r=1.35+Math.sin(t*2+i)*.34+trick*.5;m.position.set(Math.sin(a)*r,.27+Math.abs(Math.sin(t*3+i))*1.32+trick*.5,Math.cos(a)*r);m.rotation.set(t,i+t,t*.2);m.visible=!reduce})
      shadow.position.set(bot.position.x,.04,bot.position.z);shadow.scale.setScalar(Math.max(.6,1-bot.position.y*.2));camera.position.set(Math.sin(t*.42)*1.35,3.8+Math.sin(t*.66)*.28,6.9);camera.lookAt(0,1.65,-2.7);runCameraReady=false
    }
    if(mode==='running'){
      chaseGap=Math.max(1.05,chaseGap-dt*(runTime<1.5?.73:.065));if(chaseGap<=1.06){fail('Patrol caught up')}
      const target=bot.position.x+.82*Math.sin(runTime*.65+1);patrol.position.x=THREE.MathUtils.lerp(patrol.position.x,target,1-Math.exp(-dt*3.7));patrol.position.z=chaseGap+.28*Math.sin(runTime*2);patrol.position.y=Math.abs(Math.sin(runTime*12))*.09;patrol.rotation.y=clamp((patrol.position.x-target)*.15,-.22,.22);patrolBody.rotation.z=Math.sin(runTime*8)*.065;patrolArms.forEach((a,i)=>a.rotation.x=Math.sin(runTime*12+i*Math.PI)*.78);patrolLegs.forEach((a,i)=>a.rotation.x=Math.sin(runTime*12+i*Math.PI+Math.PI)*.85)

      runTime+=dt;distance+=speed*dt;speed=Math.min(24,10+distance*.018);score=Math.floor(distance)+coins*10+found.size*100;toast=Math.max(0,toast-dt)
      bot.position.x=THREE.MathUtils.lerp(bot.position.x,laneX(lane),1-Math.exp(-dt*15));bot.position.y=0;torso.scale.y=1;torso.position.y=reduce?0:Math.sin(runTime*17)*.035;bot.rotation.z=THREE.MathUtils.lerp(bot.rotation.z,clamp((bot.position.x-laneX(lane))*.10,-.28,.28),dt*8);shadow.position.x=bot.position.x;shadow.scale.setScalar(1)

      for(const b of blocks){b.position.z+=speed*dt;if(b.position.z>CHUNK+8)b.position.z-=CHUNK*blocks.length}
      for(let i=0;i<rows.length;i++){const r=rows[i],prev=r.z
        // Preserve safe separation between traffic waves, even when faster cars approach slower trucks.
        r.z+=Math.max(1.8,speed-r.trafficSpeed)*dt;if(i>0)r.z=Math.min(r.z,rows[i-1].z-18.5);r.group.position.z=r.z
        for(const o of r.obstacles){const oldZ=prev+o.mesh.position.z;driveVehicle(o,r,dt);const z=r.z+o.mesh.position.z;if(o.done)continue;if(oldZ<o.halfLength+.55&&z>=-o.halfLength-.55&&Math.abs(bot.position.x-o.mesh.position.x)<1.63){fail(o.kind==='truck'?'Hit a truck':'Hit a car');break}if(z>o.halfLength+.55)o.done=true}

        if(mode!=='running')break
        for(const p of r.pickups){if(p.done)continue;const pz=r.z+p.mesh.position.z;const prevZ=prev+p.mesh.position.z;if(!reduce)p.mesh.rotation.y=Math.sin(runTime*3+p.mesh.position.z)*.42;if(prevZ<.85&&pz>-.7&&Math.abs(bot.position.x-laneX(p.lane))<1.0){p.done=true;p.mesh.visible=false;if(p.kind==='coin'){coins++;chaseGap=Math.min(4.7,chaseGap+.18)}else if(p.item){found.add(p.item.id);sessionFound.add(p.item.id);lastFound=p.item.title;toast=3;selected=collectibles.indexOf(p.item);try{localStorage.setItem('rg-run-found',JSON.stringify([...sessionFound]))}catch{}}}if(pz>1.2){p.done=true;p.mesh.visible=false}}
      }
      if(mode==='running'&&rows[0].z>13){const old=rows.shift()!;disposeRow(old);rows.push(row(rows[rows.length-1].z-21))}
    }
    if(mode==='caught'){caughtTimer-=dt;patrol.position.z=THREE.MathUtils.lerp(patrol.position.z,1.12,1-Math.exp(-dt*8));patrol.position.x=THREE.MathUtils.lerp(patrol.position.x,bot.position.x+.45,1-Math.exp(-dt*8));patrolArms.forEach(a=>a.rotation.x=-.84);if(caughtTimer<=0)caught()}
    if(mode!=='ready'){const desired=new THREE.Vector3(bot.position.x*.18,5.2,10.9);if(!runCameraReady){camera.position.copy(desired);runCameraReady=true}else camera.position.lerp(desired,1-Math.exp(-dt*5));camera.lookAt(camera.position.x*.6,1,-7.4)}
    paintHud();canvas.dataset.projectHeaders=String(billboardFaces.length/4);canvas.dataset.skillIcons=String(rows.reduce((n,r)=>n+r.pickups.filter(p=>p.kind==='item'&&!p.done).length,0));canvas.dataset.totalSkills=String(resumeSkills.length);canvas.dataset.mode=mode;canvas.dataset.score=String(score);canvas.dataset.distance=distance.toFixed(1);canvas.dataset.lane=String(lane);canvas.dataset.coins=String(coins);canvas.dataset.discovered=String(found.size);canvas.dataset.collectionSize=String(collectibles.length);canvas.dataset.resume=profile.resume;canvas.dataset.selectedProject=collectibles[selected].id;canvas.dataset.character=runnerCharacters[characterIndex].name;canvas.dataset.chaser=String(patrol.visible);canvas.dataset.chaseGap=patrol.position.z.toFixed(2);canvas.dataset.stunt=bot.rotation.y.toFixed(2);canvas.dataset.traffic=String(rows.reduce((n,r)=>n+r.obstacles.length,0));canvas.dataset.controls='lane-only';canvas.dataset.trafficState=JSON.stringify(rows.slice(0,5).flatMap(r=>r.obstacles.map(o=>({id:r.id+'-'+o.kind,x:Number(o.mesh.position.x.toFixed(2)),z:Number((r.z+o.mesh.position.z).toFixed(2)),speed:o.speed,lane:o.lane,steering:o.changed,wheel:Number(o.wheels[0].pivot.rotation.x.toFixed(2))}))));renderer.render(scene,camera)
  }
  frame=requestAnimationFrame(tick)
  return ()=>{disposed=true;cancelAnimationFrame(frame);ro.disconnect();window.removeEventListener('keydown',keyDown);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',onVisibility);canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointerup',pointerUp);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('webglcontextlost',lost);const gs=new Set<THREE.BufferGeometry>(),ms=new Set<THREE.Material>();scene.traverse(o=>{if(o instanceof THREE.Mesh){gs.add(o.geometry);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>ms.add(m))}});gs.forEach(g=>g.dispose());ms.forEach(m=>{if(m instanceof THREE.MeshBasicMaterial||m instanceof THREE.MeshStandardMaterial)m.map?.dispose();m.dispose()});renderer.dispose();canvas.remove()}
}
export default function Runner({onClassic,onCity}:{onClassic:()=>void;onCity:()=>void}){const host=useRef<HTMLDivElement>(null);const [failed,setFailed]=useState(false);useEffect(()=>{if(!host.current)return;try{return makeRunner(host.current,onCity,()=>setFailed(true))}catch(e){console.error(e);setFailed(true)}},[]);return <main className="city-page city-game" aria-label="RG Metro Run 3D portfolio game"><div ref={host} className="city-world"/>{failed&&<div className="city-fallback"><h2>3D is unavailable on this device.</h2><button onClick={onClassic}>Open accessible portfolio</button></div>}</main>}
