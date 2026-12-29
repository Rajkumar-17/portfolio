import * as THREE from 'three'
import { profile, projects, toolset, currentRole, about } from './data/content'
import { projectPoster } from './ProjectPosters'

export type District = { kind?:'project'|'skill'|'landmark'; projectId?:string; skillIndex?:number; boardYaw?:number; building?:boolean; id:string; title:string; short:string; no:string; color:string; x:number; z:number; bx:number; bz:number; description:string }
type Page = { eyebrow:string; title:string; subtitle?:string; paragraphs:string[]; tags?:string[]; link?:{label:string; href:string} }

function pagesFor(zone:District):Page[]{
  if(zone.kind==='project'||zone.id==='work') return projects.filter(p=>!zone.projectId||p.id===zone.projectId).flatMap(p=>{
    const intro:Page={eyebrow:p.no+'  /  '+p.context.toUpperCase(),title:p.name,subtitle:p.kind,paragraphs:[p.headline,p.privateWork?'Production case study · source code is private.':'Explore the public project and its source.'],tags:p.stack,link:p.href?{label:p.hrefLabel??'OPEN SOURCE',href:p.href}:undefined}
    const details:Page[]=p.callouts.map((c,i)=>({eyebrow:p.no+'  /  CONTRIBUTION '+(i+1)+' OF '+p.callouts.length,title:c.label,subtitle:p.name,paragraphs:[c.detail],tags:p.stack,link:p.href?{label:p.hrefLabel??'OPEN SOURCE',href:p.href}:undefined}))
    return [intro,...details]
  })
  if(zone.id==='experience') return [
    {eyebrow:'CAREER / 01',title:currentRole.company,subtitle:currentRole.title+' · '+currentRole.period,paragraphs:[currentRole.note,'2.5+ years developing production lending, authentication, payment, HR, dealer and mobile workflows.'],tags:['Fintech','Backend','Full-stack']},
    {eyebrow:'CAREER / 02',title:'Backend & integrations',paragraphs:['Developed and maintained loan origination, REST services, KYC, third-party payment and vehicle API integrations.','Worked with PostgreSQL query optimization, Redis authentication, production releases and issue resolution.'],tags:['Node.js','Express.js','PostgreSQL','Redis']},
    {eyebrow:'CAREER / 03',title:'Applied AI',paragraphs:['Worked on OCR document extraction and résumé parsing using OpenAI and Gemini, including schema validation and provider fallback.','Built operational automation and production integrations.'],tags:['OpenAI','Gemini','OCR','Document extraction']},
    {eyebrow:'CAREER / 04',title:about.education.degree,subtitle:about.education.period,paragraphs:[about.education.school,'Jaipur, India · Backend, full-stack and applied AI engineering.'],tags:about.certifications.map(c=>c.name+' · '+c.issuer)},
  ]
  if(zone.kind==='skill'||zone.id==='skills') return toolset.filter((_,i)=>zone.skillIndex===undefined||i===zone.skillIndex).map((t,i)=>({eyebrow:'ENGINEERING LAB / '+String(i+1).padStart(2,'0'),title:t.group,paragraphs:[t.items.join('  /  '),t.group==='3D / Games'?'Creative development, Unity games and Blender modelling.':'Technologies from my production work and personal projects.'],tags:t.items.slice()}))
  return [
    {eyebrow:'CONTACT / 01',title:profile.name,subtitle:'BACKEND · FULL-STACK · APPLIED AI',paragraphs:['Based in '+profile.location+'. Open to remote roles and relocation.','Email: '+profile.email,'Phone: '+profile.phone],link:{label:'EMAIL ME',href:'mailto:'+profile.email}},
    {eyebrow:'CONTACT / 02',title:'Download résumé',paragraphs:['View my résumé for a concise overview of work experience, technical skills and selected projects.'],link:{label:'OPEN RÉSUMÉ',href:profile.resume}},
    {eyebrow:'CONTACT / 03',title:'Explore my GitHub',paragraphs:['Browse the source for my personal and open-source work, including web development and game experiments.','github.com/'+profile.githubHandle],link:{label:'OPEN GITHUB',href:profile.github}},
    {eyebrow:'CONTACT / 04',title:'Beyond the keyboard',paragraphs:[...about.paragraphs]},
  ]
}

function wrapped(ctx:CanvasRenderingContext2D,text:string,x:number,y:number,width:number,lineHeight:number){
  const words=text.split(/\s+/);let line=''
  for(const word of words){const candidate=line?line+' '+word:word;if(line&&ctx.measureText(candidate).width>width){ctx.fillText(line,x,y);y+=lineHeight;line=word}else line=candidate}
  if(line){ctx.fillText(line,x,y);y+=lineHeight}
  return y
}
function labelTexture(width:number,height:number,paint:(ctx:CanvasRenderingContext2D)=>void){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d')!;paint(ctx)
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex
}
function plate(parent:THREE.Object3D,w:number,h:number,d:number,color:string,x=0,y=0,z=0){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.75}))
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
}
function display(parent:THREE.Object3D,w:number,h:number,map:THREE.CanvasTexture,x=0,y=0,z=.16){
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,toneMapped:false}))
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
}
function setMap(mesh:THREE.Mesh,map:THREE.CanvasTexture){
  const material=mesh.material as THREE.MeshBasicMaterial;material.map?.dispose();material.map=map;material.needsUpdate=true
}

export function makeProjectTargets():District[]{
 // Marker on the pedestrian verge; billboard set back, facing the street.
 const placements=[
   [-8,-4.45,-8,-5.85,0],[-18,4.45,-18,5.85,Math.PI],[18,-4.45,18,-5.85,0],
   [-33.35,-8,-35.35,-8,Math.PI/2],[33.35,8,35.35,8,-Math.PI/2],
   [-8,-33.35,-8,-35.35,0],[8,33.35,8,35.35,Math.PI],
   [-33.35,17.5,-35.35,17.5,Math.PI/2],[33.35,-17.5,35.35,-17.5,-Math.PI/2]
 ]
 const colors=['#bb5b43','#3c8567','#684ba1','#bf6a72','#477eaa','#a965a6','#bd792e','#438e91','#536eaa']
 return projects.map((p,i)=>({id:'project-'+p.id,kind:'project',projectId:p.id,title:p.name,short:p.name,no:p.no,color:colors[i],x:placements[i][0],z:placements[i][1],bx:placements[i][2],bz:placements[i][3],boardYaw:placements[i][4],description:p.headline}))
}
export function createExhibits(scene:THREE.Scene,zones:readonly District[]){
  const targets=[...zones]
  const guides: {zone:District;group:THREE.Group;panel?:THREE.Mesh;rear?:THREE.Mesh;hint:THREE.Mesh;rearHint?:THREE.Mesh;indicator:THREE.Mesh;visited:boolean}[]=[]
  const pickables:THREE.Object3D[]=[]
  const instruction=new THREE.Group();scene.add(instruction);instruction.position.set(0,3.5,-6.15)
  plate(instruction,8.7,4.0,.36,'#334742')
  plate(instruction,.18,2.3,.22,'#786952',-3.6,-2.7,0);plate(instruction,.18,2.3,.22,'#786952',3.6,-2.7,0)
  display(instruction,8.48,3.8,labelTexture(1100,500,ctx=>{
    ctx.fillStyle='#243a37';ctx.fillRect(0,0,1100,500)
    ctx.fillStyle='#eebd67';ctx.font='bold 29px monospace';ctx.fillText('RG CITY   /   WELCOME, EXPLORER',45,54)
    ctx.fillStyle='#fff1d5';ctx.font='bold 73px sans-serif';ctx.fillText('RAJKUMAR GEHLOT',45,140)
    ctx.font='37px sans-serif';ctx.fillText('Backend & full-stack engineer · 2.5+ years',45,197)
    ctx.fillStyle='#a5d9cb';ctx.font='bold 31px monospace';ctx.fillText('WASD  /  ARROWS   MOVE',45,271)
    ctx.fillText('E   INTERACT     SHIFT   BOOST',45,322)
    ctx.fillStyle='#fff1d5';ctx.font='28px sans-serif';ctx.fillText('Find project posters and skill landmarks. Press E.',45,385)
    ctx.fillStyle='#eebd67';ctx.font='26px monospace';ctx.fillText('DRAG MOUSE TO LOOK  ·  V AERIAL VIEW  ·  Q / R ORBIT',45,451)
  }),0,0,.195)
  function districtMap(zone:District,visited=false){
    const project=projects.find(p=>p.id===zone.projectId)
    if(project)return projectPoster(project,visited)
    return labelTexture(1060,440,ctx=>{
      ctx.fillStyle='#243a37';ctx.fillRect(0,0,1060,440);ctx.fillStyle=zone.color;ctx.fillRect(0,0,22,440);ctx.fillRect(42,25,980,5)
      ctx.fillStyle=zone.color;ctx.font='bold 30px monospace';ctx.fillText('DISTRICT '+zone.no+(visited?'  /  FOUND':''),42,80)
      ctx.fillStyle='#fff1d5';ctx.font='bold 63px sans-serif'
      wrapped(ctx,zone.short.toUpperCase(),42,149,955,66)
      ctx.fillStyle='#d8e7d8';ctx.font='bold 28px monospace';ctx.fillText('APPROACH • PRESS E',42,407)
    })
  }
  for(const zone of zones){
    const group=new THREE.Group();scene.add(group)
    const project=zone.kind==='project'
    const elevated=zone.building?2.8:zone.id==='contact'?5.7:project?4.9:3.25
    group.position.set(project?zone.bx:zone.x,elevated,project?zone.bz:zone.building?zone.z:zone.z+Math.sign(zone.z||1)*.8)
    if(project)group.rotation.y=zone.boardYaw??0
    const w=project?7.9:zone.building?3.9:4.6,h=project?4.35:zone.building?1.5:1.9
    let panel:THREE.Mesh|undefined,rear:THREE.Mesh|undefined
    if(!zone.building){
    plate(group,w,h,.45,project?'#544f49':'#394b45')
    plate(group,.23,elevated-h/2,.24,'#776e62',-w*.36,-(elevated+h/2)/2);plate(group,.23,elevated-h/2,.24,'#776e62',w*.36,-(elevated+h/2)/2)
    if(project){for(const x of [-w*.36,w*.36])plate(group,.75,.17,.75,'#bca88c',x,-elevated+.2,0)}

    panel=display(group,w-.26,h-.26,districtMap(zone),0,0,.24)
    panel.userData.zone=zone.id;pickables.push(panel)
    if(project){rear=display(group,w-.26,h-.26,districtMap(zone),0,0,-.24);rear.rotation.y=Math.PI;rear.userData.zone=zone.id;pickables.push(rear)}
    }

    const hint=display(group,2.65,.72,labelTexture(720,190,ctx=>{
      ctx.fillStyle=zone.color;ctx.fillRect(0,0,720,190)
      ctx.fillStyle='#223631';ctx.font='bold 78px monospace';ctx.textAlign='center';ctx.fillText('[ E ]  ENTER',360,124)
    }),0,h/2+.45,.2)
    hint.visible=false;hint.userData.zone=zone.id;pickables.push(hint)
    let rearHint:THREE.Mesh|undefined
    if(project){const material=hint.material as THREE.MeshBasicMaterial;rearHint=display(group,2.65,.72,material.map as THREE.CanvasTexture,0,h/2+.45,-.25);rearHint.rotation.y=Math.PI;rearHint.visible=false;rearHint.userData.zone=zone.id;pickables.push(rearHint)}

    const indicator=new THREE.Mesh(new THREE.TorusGeometry(1.5,.09,6,48),new THREE.MeshBasicMaterial({color:zone.color}))
    indicator.rotation.x=-Math.PI/2;indicator.position.set(zone.x,.55,zone.z);scene.add(indicator)
    guides.push({zone,group,panel,rear,hint,rearHint,indicator,visited:false})
  }
  const screen=new THREE.Group();scene.add(screen);screen.visible=false
  const shell=plate(screen,10.6,7.2,.46,'#203a38')
  shell.castShadow=false
  plate(screen,.26,1.55,.28,'#405b53',-4.65,-4.5,0);plate(screen,.26,1.55,.28,'#405b53',4.65,-4.5,0)
  plate(screen,10.7,.95,.4,'#334a43',0,-3.95,0)
  plate(screen,10.28,6.92,.16,'#56716a',0,0,.28)
  const blank=labelTexture(1200,800,ctx=>{ctx.fillStyle='#243a37';ctx.fillRect(0,0,1200,800)})
  const face=display(screen,10.0,6.64,blank,0,.04,.38)
  // Raised 3D buttons, individually ray-castable; never a DOM overlay.
  const buttonGroup=new THREE.Group();screen.add(buttonGroup);buttonGroup.position.set(0,-3.95,.26)
  const buttons: {mesh:THREE.Mesh; label:THREE.Mesh; action:string; base:THREE.Vector3}[]=[]
  function addButton(x:number,w:number,action:string,text:string,color:string){
    const holder=new THREE.Group();buttonGroup.add(holder);holder.position.set(x,0,0)
    const mesh=plate(holder,w,.8,.32,color);mesh.userData.action=action
    const tex=labelTexture(640,150,ctx=>{ctx.fillStyle=color;ctx.fillRect(0,0,640,150);ctx.fillStyle='#16302c';ctx.font='bold 58px monospace';ctx.textAlign='center';ctx.fillText(text,320,98)})
    const label=display(holder,w-.1,.68,tex,0,0,.18);label.userData.action=action
    buttons.push({mesh,label,action,base:holder.position.clone()})
  }
  addButton(-4.1,2.1,'previous','Q  BACK','#e6cba5')
  addButton(-1.55,2.8,'link','ENTER  OPEN','#a5d9cb')
  addButton(1.55,2.7,'next','E  NEXT','#f2bd67')
  addButton(4.1,2.1,'exit','ESC EXIT','#e9a08c')
  let current:District|null=null,index=0,pages:Page[]=[],lastYaw=0,exhibitYaw=0
  const visited=new Set<string>()
  function paintPage(){
    if(!current)return
    const pg=pages[index],zone=current
    setMap(face,labelTexture(1200,800,ctx=>{
      ctx.fillStyle='#213a36';ctx.fillRect(0,0,1200,800)
      ctx.fillStyle=zone.color;ctx.fillRect(0,0,1200,16);ctx.fillRect(34,45,6,710)
      ctx.fillStyle=zone.color;ctx.font='bold 27px monospace';ctx.fillText(pg.eyebrow,65,74)
      ctx.textAlign='right';ctx.fillText(String(index+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0'),1141,74);ctx.textAlign='left'
      ctx.fillStyle='#fff5e2';ctx.font='bold 61px sans-serif'
      let y=wrapped(ctx,pg.title,65,150,1080,70)
      if(pg.subtitle){ctx.fillStyle='#a7d8cb';ctx.font='bold 32px sans-serif';y=wrapped(ctx,pg.subtitle,65,y+5,1070,41)+18}else y+=14
      ctx.fillStyle='#fff3d9';ctx.font='37px sans-serif'
      for(const para of pg.paragraphs){y=wrapped(ctx,para,65,y,1070,47)+17}
      if(pg.tags?.length&&y<690){ctx.fillStyle=zone.color;ctx.font='bold 26px monospace';wrapped(ctx,pg.tags.join('  /  '),65,y+12,1070,35)}
      ctx.fillStyle='#152a28';ctx.fillRect(55,721,1090,52)
      ctx.fillStyle='#dce9d8';ctx.font='25px monospace';ctx.fillText(zone.kind==='project'?'PROJECT '+zone.no+'  /  E NEXT':zone.kind==='skill'?'SKILL LANDMARK'+'  /  ESC EXIT':'RG CITY  /  '+zone.title.toUpperCase(),70,755)
      if(pg.link){ctx.fillStyle=zone.color;ctx.textAlign='right';ctx.font='bold 25px monospace';ctx.fillText(pg.link.label+' ↗',1128,755)}
    }))
    const link=buttons.find(b=>b.action==='link')!;link.mesh.parent!.visible=Boolean(pg.link)
  }
  function open(zone:District){
    current=zone;pages=pagesFor(zone);index=0;visited.add(zone.id)
    const guide=guides.find(g=>g.zone.id===zone.id)
    if(guide&&!guide.visited){guide.visited=true;if(guide.panel)setMap(guide.panel,districtMap(zone,true));if(guide.rear)setMap(guide.rear,districtMap(zone,true))}
    exhibitYaw=zone.building?Math.atan2(zone.x-zone.bx,zone.z-zone.bz):lastYaw
    screen.position.set(zone.x+Math.sin(exhibitYaw)*2.7,5.35,zone.z+Math.cos(exhibitYaw)*2.7)
    screen.visible=true;paintPage()
  }
  function close(){current=null;screen.visible=false}
  function next(n:number){if(current){index=(index+n+pages.length)%pages.length;paintPage()}}
  function jumpProject(n:number){if(current?.id!=='work')return;const p=projects[n-1];if(!p)return;const found=pages.findIndex(pg=>pg.eyebrow===p.no+'  /  '+p.context.toUpperCase());if(found>=0){index=found;paintPage()}}
  function link(){
    if(!current)return
    const href=pages[index].link?.href;if(!href)return
    if(href.startsWith('mailto:'))window.location.href=href
    else window.open(href,'_blank','noopener,noreferrer')
  }
  function action(name:string){if(name==='next')next(1);else if(name==='previous')next(-1);else if(name==='link')link();else if(name==='exit')close()}
  function pick(ray:THREE.Raycaster,near:District|null){
    if(current){
      const visibleButtons=buttons.filter(b=>b.mesh.parent!.visible).flatMap(b=>[b.mesh,b.label])
      const hit=ray.intersectObjects(visibleButtons,false)[0]
      if(hit){action(hit.object.userData.action);return {handled:true}}
      return {handled:true}
    }
    const hit=ray.intersectObjects(pickables.filter(p=>p.visible),false)[0]
    if(hit){
      const zone=targets.find(z=>z.id===hit.object.userData.zone)
      if(zone){if(near?.id===zone.id)open(zone);return {handled:true,zone:near?.id===zone.id?undefined:zone}}
    }
    return {handled:false}
  }
  function update(yaw:number,near:District|null,time:number,player:THREE.Vector3){
    lastYaw=yaw;instruction.rotation.y=yaw;instruction.visible=!current&&Math.hypot(player.x,player.z)<6
    for(const g of guides){g.group.visible=!current;g.group.rotation.y=g.zone.kind==='project'?(g.zone.boardYaw??0):yaw;g.hint.visible=!current&&near?.id===g.zone.id;if(g.rearHint)g.rearHint.visible=g.hint.visible;g.indicator.scale.setScalar(g.hint.visible?1+Math.sin(time*4)*.085:1)}
    screen.rotation.y=current?exhibitYaw:yaw
  }
  function nearest(player:THREE.Vector3){
    let closest:District|null=null,distance=Infinity
    for(const zone of targets){const d=Math.hypot(player.x-zone.x,player.z-zone.z);if(d<(zone.kind==='skill'?3.7:2.65)&&d<distance){closest=zone;distance=d}}
    return closest
  }
  return {open,close,next,jumpProject,link,pick,update,nearest,targets,registerPickables(meshes:THREE.Object3D[]){pickables.push(...meshes)},get cameraYaw(){return exhibitYaw},get current(){return current},get target(){return screen.position},get discovered(){return visited.size},get page(){return index+1},get count(){return pages.length}}
}
