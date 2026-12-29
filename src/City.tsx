import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createExhibits,makeProjectTargets,type District } from './GameExhibits'
import './city.css'
import { skillBuildings,makeSkillTargets } from './SkillLandmarks'

const zones:District[] = [
  { id: 'experience',kind:'landmark',title: 'Ascend tower', short: 'Experience', no: '02', color: '#e8b45d', x: 8, z: -3.8, bx: 11, bz: -11, description: '2.5+ years of hands-on engineering, building six production systems at Ascend Capital.' },
  { id: 'contact',kind:'landmark',title: 'Community plaza', short: 'Contact', no: '04', color: '#bfadf2', x: 8, z: 3.8, bx: 11, bz: 11, description: 'Open to backend, full-stack and applied AI opportunities.' },
  ...makeProjectTargets(),
  ...makeSkillTargets()
]
type Zone = District
type Move = 'up' | 'down' | 'left' | 'right'
const clamp = THREE.MathUtils.clamp

function makeWorld(host: HTMLDivElement, onFail: () => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: window.devicePixelRatio < 1.5, alpha: false, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor('#c4dcd7')
  renderer.domElement.setAttribute('aria-label','Interactive 3D game. WASD or arrow keys move. E interacts near a district. Drag mouse to look; Q and R rotate camera. V toggles aerial view. Shift boosts. E and Q turn exhibit pages; Escape returns to the city.')
  renderer.domElement.setAttribute('role','application');renderer.domElement.tabIndex=0
  host.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#c4dcd7')
  scene.fog = new THREE.Fog('#c4dcd7', 55, 125)
  const camera = new THREE.PerspectiveCamera(63,1,.075,220)
  const aim = new THREE.Vector3(0,1.55,-2)
  const cameraPosition = new THREE.Vector3(1.15,4.6,8.8)
  let yaw=.18,targetYaw=yaw,pitch=.34,targetPitch=pitch,boost=false,zoom=1,aerial=false
  camera.position.copy(cameraPosition);camera.lookAt(aim)
  const ambient = new THREE.HemisphereLight('#fff7e5','#bc8963',2.45)
  scene.add(ambient)
  const sun = new THREE.DirectionalLight('#fff2d9',3.2)
  sun.position.set(-22,35,16); sun.castShadow = true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-43,right:43,top:43,bottom:-43,near:1,far:130})
  sun.shadow.normalBias = .035; sun.shadow.bias = -.0002
  scene.add(sun)
  const materials = new Map<string, THREE.MeshStandardMaterial>()
  function mat(c: string) {
    if (!materials.has(c)) materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.83}))
    return materials.get(c)!
  }
  const boxGeo = new THREE.BoxGeometry(1,1,1)
  const cylinderGeo = new THREE.CylinderGeometry(1,1,1,20)
  const sphereGeo = new THREE.IcosahedronGeometry(1,1)
  function box(parent: THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:string,shadow=true) {
    const m = new THREE.Mesh(boxGeo,mat(color)); m.position.set(x,y,z); m.scale.set(w,h,d); m.castShadow=shadow; m.receiveShadow=true; parent.add(m); return m
  }
  function cylinder(parent: THREE.Object3D,x:number,y:number,z:number,r:number,h:number,color:string) {
    const m=new THREE.Mesh(cylinderGeo,mat(color)); m.position.set(x,y,z); m.scale.set(r,h,r); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m
  }
  function ball(parent: THREE.Object3D,x:number,y:number,z:number,r:number,color:string) {
    const m=new THREE.Mesh(sphereGeo,mat(color)); m.position.set(x,y,z);m.scale.setScalar(r);m.castShadow=true;parent.add(m); return m
  }
  const blocks: { x:number; z:number; w:number; d:number; h:number }[] = []
  const obstacle=(x:number,z:number,w:number,d:number,h=3.3)=>blocks.push({x,z,w,d,h})
  box(scene,0,-.59,0,230,.12,230,'#d6be9c',false)
  const ground = box(scene,0,-.5,0,86,1,86,'#d6b28b',false)
  ground.receiveShadow=true
  box(scene,0,-.03,0,80,.15,80,'#e8cda9',false)
  // Cross-shaped pedestrian streets, terrazzo sidewalks, central plaza.
  box(scene,0,.075,0,7.4,.14,80,'#686c71',false)
  box(scene,0,.075,0,80,.14,7.4,'#686c71',false)
  for(let i=-38;i<=38;i+=4) { if(Math.abs(i)<5) continue; box(scene,0,.16,i,.12,.025,1.5,'#e6cda9',false); box(scene,i,.16,0,1.5,.025,.12,'#e6cda9',false) }
  for(const x of [-4.1,4.1]) box(scene,x,.13,0,.65,.23,80,'#f5dfbc',false)
  for(const z of [-4.1,4.1]) box(scene,0,.13,z,80,.23,.65,'#f5dfbc',false)
  cylinder(scene,0,.20,0,3.6,.3,'#e8d2ad')
  cylinder(scene,0,.40,0,2.65,.13,'#c88f72')
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.12,.055,5,50),mat('#fff0d3'));ring.rotation.x=Math.PI/2;ring.position.y=.49;scene.add(ring)
  for(let i=0;i<8;i++){const a=i*Math.PI/4;box(scene,Math.sin(a)*2.9,.42,Math.cos(a)*2.9,.18,.03,.35,'#76584d',false).rotation.y=a}
  // Extend the neighborhood into a much larger continuous world.
  // Two-lane ring roads and corner blocks connect the central district to nine billboards.
  for(const coord of [-29,29]){
    box(scene,coord,.075,0,7.4,.14,65.4,'#686c71',false)
    box(scene,0,.075,coord,65.4,.14,7.4,'#686c71',false)
    for(let n=-25;n<=25;n+=4){if(Math.abs(n)<5)continue;box(scene,coord,.16,n,.12,.025,1.5,'#e6cda9',false);box(scene,n,.16,coord,1.5,.025,.12,'#e6cda9',false)}
    for(const edge of [-3.85,3.85]){box(scene,coord+edge,.13,0,.32,.18,65.4,'#f5dfbc',false);box(scene,0,.13,coord+edge,65.4,.18,.32,'#f5dfbc',false)}
  }
  for(const x of [-29,29])for(const z of [-29,29])box(scene,x,.18,z,7.4,.14,7.4,'#686c71',false)
  // Crosswalks at city intersections.
  for(const x of [-29,0,29])for(const z of [-29,0,29]){
    if(x===0&&z===0)continue
    for(let n=-2.5;n<=2.5;n+=1){for(const side of [-1,1]){
      box(scene,x+n,.19,z+side*4,.35,.025,1.0,'#f4dfbc',false)
      box(scene,x+side*4,.19,z+n,1.0,.025,.35,'#f4dfbc',false)
    }}
  }
  // Each district: its own architectural landmark and entrance.
  function windows(x:number,z:number,w:number,depth:number,y:number,rows:number,color:string,columns:number) {
    for(let row=0;row<rows;row++)for(let i=0;i<columns;i++){
      const px=x-w/2+(i+.5)*w/columns
      for(const side of [-1,1]) box(scene,px,y+row*.97,z+side*(depth/2+.025),.55,.62,.08,color,false)
    }
    for(let row=0;row<rows;row++)for(let i=0;i<Math.max(2,Math.round(depth/1.6));i++){
      let count=Math.max(2,Math.round(depth/1.6));const pz=z-depth/2+(i+.5)*depth/count
      for(const side of [-1,1])box(scene,x+side*(w/2+.025),y+row*.97,pz,.08,.62,.53,color,false)
    }
  }
  function building(x:number,z:number,w:number,d:number,h:number,color:string,trim:string,glass:string,rows:number) {
    box(scene,x,.22,z,w+.8,.32,d+.8,'#eddbbe',false)
    box(scene,x,.4+h/2,z,w,h,d,color)
    box(scene,x,.46+h,z,w+.35,.22,d+.35,trim)
    windows(x,z,w,d,1.2,rows,glass,Math.max(2,Math.floor(w/1.4)))
    obstacle(x,z,w+.45,d+.45,h+.7)
  }
  building(-11,-11,7,6,4.3,'#da846e','#f0b197','#604f55',3)
  box(scene,-11,5.38,-11,3.1,1.5,2.5,'#edac8c')
  cylinder(scene,-11,6.38,-11,1.2,.65,'#bc735e')
  // Golden stepped office tower.
  building(11,-11,5.8,5.7,7.4,'#dca757','#ffce84','#56616b',6)
  box(scene,11,8.2,-11,3.5,1.05,3.5,'#f2cd8c')
  box(scene,11,9.1,-11,.14,1.6,.14,'#8d6d50')
  ball(scene,11,10,-11,.28,'#fff1cc')
  // Teal lab modules, antenna and rooftop sculpture.
  building(-11,11,7,5.7,6.3,'#75aaa5','#bfddd0','#415f65',5)
  const lab = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),new THREE.MeshStandardMaterial({color:'#90e5cb',roughness:.35,metalness:.33,flatShading:true}))
  lab.position.set(-11,8.4,11);lab.castShadow=true;scene.add(lab)
  const labRing = new THREE.Mesh(new THREE.TorusGeometry(1.6,.09,8,40),mat('#f7df9e'));labRing.position.copy(lab.position);labRing.rotation.set(1,.3,.5);scene.add(labRing)
  box(scene,-11,7.05,11,.28,1,.28,'#526b68')
  // Lavender contact pavilion with open arches, pool and seating.
  box(scene,11,.22,11,8,.3,7,'#f0dbb8',false)
  box(scene,11,.5,11,6.7,.25,5.8,'#a89ab7',false)
  for(const dx of [-2.5,2.5])for(const dz of [-2.1,2.1])box(scene,11+dx,2.5,11+dz,.52,4,.52,'#b09ac8')
  box(scene,11,4.5,11,6.3,.5,5.3,'#c3aed8')
  box(scene,11,4.95,11,4.4,.5,3.6,'#e0c5d9')
  cylinder(scene,11,.55,11,1.8,.23,'#e6d2b6')
  cylinder(scene,11,.72,11,1.52,.12,'#81b9bc')
  cylinder(scene,11,1.3,11,.24,1.1,'#f5e4c9')
  ball(scene,11,1.92,11,.43,'#a7d9d7');obstacle(11,11,6,5,5.3)
  // Quiet, color-coded entrance pads. No floating markers or street props.
  for(const zone of zones){
    box(scene,zone.x,.23,zone.z,3.1,.17,2.5,'#f9e2bd',false)
    cylinder(scene,zone.x,.39,zone.z,1.1,.13,zone.color)
  }
  // Keep a sparse architectural skyline; interactive landmarks remain distinctive.
  function tree(x:number,z:number,shade:string,scale=1){cylinder(scene,x,.85*scale,z,.13*scale,1.7*scale,'#9c7350');ball(scene,x,2.15*scale,z,.85*scale,shade);obstacle(x,z,.95*scale,.95*scale,2.9*scale)}
  const greens=['#80996e','#9caa71','#629587','#aaba86']
  let ix=0
  for(const [x,z] of [[-19,-18],[19,-18],[-19,18],[19,18]])tree(x,z,greens[ix++%greens.length],.9)
  const outerBuildings=[
    [-22,-22,5,4,4.8,'#d19881'],[-14,-23,5,4,3.9,'#baaf94'],[-7,-23,3,4,5.1,'#7fa99f'],
    [8,-23,4,4,4.2,'#dca757'],[15,-23,5,4,6.2,'#b6a0cf'],[23,-22,3.5,5,4.2,'#bf8d75'],
    [-23,-12,3.5,4,4.4,'#c3ac83'],[23,-11,3.5,4,5.5,'#dca757'],[-23,11,3.5,4,5.2,'#9eb7ac'],[23,12,3.5,4,4.1,'#bf9fc5'],
    [-22,22,5,4,3.8,'#d1977e'],[-14,23,5,4,5.2,'#a8bba0'],[-7,23,3,4,4.1,'#d4ad72'],
    [8,23,4,4,4.8,'#9fb5cb'],[15,23,5,4,3.7,'#c9a080'],[23,22,3.5,5,5.7,'#76aaa3']
  ] as const
  for(const [x,z,w,d,h,c] of outerBuildings)if(!skillBuildings.some(b=>b.x===x&&b.z===z))building(x,z,w,d,h,c,'#f3d4a5','#526467',Math.max(2,Math.floor(h-.7)))
  // Distinct skill-themed skyscrapers, each with street-facing architectural signage.
  const skillFacadeMeshes:THREE.Mesh[]=[]
  function facadeSign(x:number,y:number,z:number,yaw:number,w:number,h:number,title:string,sub:string,accent:string,zoneId:string){
    const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=300
    const c=canvas.getContext('2d')!;c.fillStyle='#263d3a';c.fillRect(0,0,1000,300);c.fillStyle=accent;c.fillRect(0,0,1000,18)
    c.fillStyle='#fff1d7';c.textAlign='center';c.font='bold 100px sans-serif';if(c.measureText(title).width>920)c.font='bold 77px sans-serif';c.fillText(title,500,142)
    c.fillStyle=accent;c.font='bold 40px monospace';if(c.measureText(sub).width>910)c.font='bold 32px monospace';c.fillText(sub,500,236)
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4
    const group=new THREE.Group();scene.add(group);group.position.set(x,y,z);group.rotation.y=yaw
    box(group,0,0,0,w+.14,h+.14,.22,'#43514a')
    const screen=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));screen.position.z=.12;group.add(screen);screen.userData.zone=zoneId;skillFacadeMeshes.push(screen)
  }
  for(const b of skillBuildings){
    if(b.index!==3)building(b.x,b.z,b.w,b.d,b.h,b.color,b.trim,b.glass,Math.max(2,Math.floor(b.h-.7)))
    const nx=Math.sin(b.face),nz=Math.cos(b.face),frontX=b.x+nx*(b.w/2+.13),frontZ=b.z+nz*(b.d/2+.13)
    const frontage=Math.abs(nx)>.1?b.d:b.w
    facadeSign(frontX,Math.min(b.h-.55,4.6),frontZ,b.face,frontage-.32,1.16,b.sign,b.subtitle,b.trim,'skill-building-'+b.index)
    // Signs on every face keep navigation clear as the player circles a landmark.
    for(const turn of [1,2,3]){
      const face2=b.face+turn*Math.PI/2,nx2=Math.sin(face2),nz2=Math.cos(face2)
      const sx=b.x+nx2*(b.w/2+.13),sz=b.z+nz2*(b.d/2+.13),fw=(Math.abs(nx2)>.1?b.d:b.w)-.28
      facadeSign(sx,Math.min(b.h-.55,4.6),sz,face2,fw,1.16,b.sign,b.subtitle,b.trim,'skill-building-'+b.index)
    }
    const entry=new THREE.Group();scene.add(entry);entry.position.set(frontX,.35,frontZ);entry.rotation.y=b.face
    box(entry,0,1.22,0,Math.min(2.25,frontage*.6),2.44,.17,b.glass)
    box(entry,0,2.53,.55,Math.min(3.15,frontage*.85),.25,1.25,b.trim)
    box(entry,0,.05,.75,Math.min(3.15,frontage*.85),.12,1.45,'#eddbbe',false)
    box(entry,0,1.22,.11,.085,2.35,.09,b.trim,false)
    for(const side of [-1,1]){box(entry,side*1.2,1.17,.85,.11,2.35,.11,'#806b56',false);box(entry,side*1.2,2.27,.84,.25,.22,.25,'#fff2cb',false)}
    if(b.index===1){ // hotel crown and vertical balcony bands
      box(scene,b.x,b.h+1.05,b.z,b.w*.74,1.45,b.d*.74,b.trim);box(scene,b.x,b.h+1.92,b.z,b.w*.87,.28,b.d*.87,b.color)
      for(let row=2;row<11;row+=2){box(scene,b.x,row,b.z-b.d/2-.19,b.w*.83,.14,.52,b.trim)}
    }else if(b.index===2){ // shopping centre rooftop glass atrium
      box(scene,b.x,b.h+.86,b.z,b.w*.76,1.12,b.d*.76,b.glass);box(scene,b.x,b.h+1.49,b.z,b.w*.82,.22,b.d*.82,b.trim)
      for(let row=2;row<7;row+=2)box(scene,b.x,row,b.z-b.d/2-.07,b.w*.85,.22,.15,b.trim)
    }else if(b.index===4){ // clinic's distinctive green medical plus
      box(scene,b.x,b.h+.78,b.z,.56,1.35,.44,'#4d8b77');box(scene,b.x,b.h+.78,b.z,1.35,.56,.44,'#4d8b77')
    }else if(b.index===0){ // academy rooftop reading-room and flag
      box(scene,b.x,b.h+.75,b.z,b.w*.64,1.4,b.d*.7,b.trim);box(scene,b.x,b.h+1.51,b.z,b.w*.76,.2,b.d*.8,b.glass)
    }else if(b.index===5){ // arcade neon-ish accent bands and joysticks
      for(const x of [-b.w/2,b.w/2])box(scene,b.x+x,b.h*.52,b.z,.18,b.h*.82,.18,'#e7ad77')
      cylinder(scene,b.x,b.h+.58,b.z,.8,.8,b.glass);ball(scene,b.x,b.h+1.25,b.z,.55,'#df987a')
    }else if(b.index===6){
      box(scene,b.x,b.h+.32,b.z,b.w*.8,.3,b.d*.84,b.glass);for(let i=0;i<3;i++)box(scene,b.x-1+i,b.h+.66,b.z,.38,.65,1.5,b.trim)
    }
  }

  // A few perimeter trees add greenery without obscuring the project posters.
  for(const x of [-35,35])for(const z of [-22,22])tree(x,z,greens[ix++%greens.length],.92)
  // Tiny desert hills around the board; no downloaded models.
  for(let i=0;i<19;i++){const a=i/19*Math.PI*2;const r=50+Math.sin(i*5.2)*4.5;const hill=new THREE.Mesh(new THREE.ConeGeometry(3.9+(i%3),4.5+(i%4)*1.6,5),mat(i%2?'#d8b18e':'#d1aa8e'));hill.position.set(Math.sin(a)*r,-.15,Math.cos(a)*r);hill.rotation.y=i*.61;scene.add(hill)}
  // Batch static architectural geometry to keep the city smooth on phones.
  const movingObjects = new Set<THREE.Object3D>([lab,labRing])
  const batches = new Map<string,THREE.Mesh[]>()
  for(const object of [...scene.children]){
    if(!(object instanceof THREE.Mesh)||movingObjects.has(object)||Array.isArray(object.material))continue
    const key=object.geometry.uuid+object.material.uuid+object.castShadow+object.receiveShadow
    if(!batches.has(key))batches.set(key,[])
    batches.get(key)!.push(object)
  }
  for(const group of batches.values()){
    if(group.length<3)continue
    const instance=new THREE.InstancedMesh(group[0].geometry,group[0].material,group.length)
    instance.castShadow=group[0].castShadow;instance.receiveShadow=group[0].receiveShadow
    group.forEach((mesh,i)=>{mesh.updateMatrix();instance.setMatrixAt(i,mesh.matrix);scene.remove(mesh)})
    instance.instanceMatrix.needsUpdate=true;instance.computeBoundingSphere();scene.add(instance)
  }
  // Player: friendly little rover with a luminous face and independent roll animation.
  const bot=new THREE.Group();scene.add(bot);bot.position.set(0,.45,0);bot.rotation.y=Math.PI+.18;bot.scale.setScalar(1.22)
  const torso=new THREE.Group();bot.add(torso)
  box(torso,0,.58,0,1.18,.64,.82,'#f5bd61')
  box(torso,0,.38,0,1.26,.18,.92,'#384e52')
  box(torso,0,1.15,0,1.12,.59,.91,'#f4d492')
  box(torso,0,1.16,.48,.88,.39,.09,'#264b50')
  const eyes = new THREE.MeshStandardMaterial({color:'#c9ffcd',emissive:'#abffc4',emissiveIntensity:.65})
  for(const x of [-.22,.22]){const eye=new THREE.Mesh(boxGeo,eyes);eye.scale.set(.13,.13,.075);eye.position.set(x,1.17,.545);torso.add(eye)}
  cylinder(torso,0,1.61,0,.045,.32,'#42585a');ball(torso,0,1.82,0,.13,'#ec9071')
  for(const x of [-.71,.71]){const wheel=cylinder(bot,x,.28,0,.3,.24,'#3d4549');wheel.rotation.z=Math.PI/2;cylinder(torso,x,1.1,0,.11,.22,'#c2a16f').rotation.z=Math.PI/2}
  const playerShadow = new THREE.Mesh(new THREE.RingGeometry(.9,1.04,36),new THREE.MeshBasicMaterial({color:'#fdf2d4',transparent:true,opacity:.8,side:THREE.DoubleSide}));playerShadow.rotation.x=-Math.PI/2;playerShadow.position.y=-.27;bot.add(playerShadow)
  bot.traverse(o=>{if(o instanceof THREE.Mesh)o.castShadow=false});
  const dropShadow=new THREE.Mesh(new THREE.CircleGeometry(.76,24),new THREE.MeshBasicMaterial({color:'#58493e',transparent:true,opacity:.21,depthWrite:false}));dropShadow.rotation.x=-Math.PI/2;dropShadow.position.y=-.26;bot.add(dropShadow)
  const goalRing = new THREE.Mesh(new THREE.RingGeometry(.5,.65,32),new THREE.MeshBasicMaterial({color:'#fff4d2',side:THREE.DoubleSide,transparent:true,opacity:.83}));goalRing.rotation.x=-Math.PI/2; goalRing.visible=false; scene.add(goalRing)
  const exhibits=createExhibits(scene,zones)
  exhibits.registerPickables(skillFacadeMeshes)
  let waypoints: THREE.Vector3[] = [], destination: Zone|undefined
  const keys=new Set<Move>(), keyMap: Record<string,Move> = {w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'}
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let arrival: Zone|null=null, paused=false, visible=true, disposed=false, frame=0
  function setArrival(zone: Zone|null){arrival=zone}
  // A small A* search on the walkable street grid avoids buildings and trees,
  // even when the rover begins in a different district.
  function route(x:number,z:number){
    const tx=Math.round(x),tz=Math.round(z)
    const sx=Math.round(bot.position.x),sz=Math.round(bot.position.z)
    const key=(a:number,b:number)=>a+','+b
    const goal=key(tx,tz),start=key(sx,sz)
    const open=[{x:sx,z:sz,f:0}], costs=new Map([[start,0]]), parents=new Map<string,string>(), seen=new Set<string>()
    while(open.length){
      open.sort((a,b)=>b.f-a.f);const cur=open.pop()!, k=key(cur.x,cur.z)
      if(seen.has(k))continue;seen.add(k)
      if(k===goal){
        const path:THREE.Vector3[]=[new THREE.Vector3(x,0,z)]
        let node=k
        while(node!==start){const [nx,nz]=node.split(',').map(Number);path.push(new THREE.Vector3(nx,0,nz));node=parents.get(node)!}
        return path.reverse()
      }
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=cur.x+dx,nz=cur.z+dz,nk=key(nx,nz)
        if(Math.abs(nx)>38||Math.abs(nz)>38||blocked(nx,nz)||seen.has(nk))continue
        const cost=costs.get(k)!+1
        if(cost>=(costs.get(nk)??Infinity))continue
        costs.set(nk,cost);parents.set(nk,k);open.push({x:nx,z:nz,f:cost+Math.abs(nx-tx)+Math.abs(nz-tz)})
      }
    }
    return [new THREE.Vector3(x,0,z)]
  }
  function go(x:number,z:number,zone?:Zone){
    setArrival(null)
    destination=zone
    waypoints=route(x,z)
    goalRing.visible=true;goalRing.position.set(x,.53,z)
  }
  function press(k:Move,active:boolean){if(active){keys.add(k);waypoints=[];destination=undefined;goalRing.visible=false;setArrival(null)}else keys.delete(k)}
  function interact(){
    if(exhibits.current){exhibits.next(1);return}
    const near=exhibits.nearest(bot.position)
    if(near){keys.clear();waypoints=[];destination=undefined;goalRing.visible=false;exhibits.open(near)}
  }
  const keydown=(ev:KeyboardEvent)=>{
    if(ev.altKey||ev.ctrlKey||ev.metaKey||!visible||paused)return
    const k=ev.key.toLowerCase()
    if(exhibits.current){
      if(['e','q','arrowright','arrowleft','escape','x','enter',' ','w','a','s','d','arrowup','arrowdown'].includes(k))ev.preventDefault()
      if(ev.repeat)return
      if(k==='e'||k==='arrowright')exhibits.next(1)
      else if(k==='q'||k==='arrowleft')exhibits.next(-1)
      else if(k==='escape'||k==='x'){exhibits.close();keys.clear()}
      else if(k==='enter')exhibits.link()
      else if(/^[1-9]$/.test(k))exhibits.jumpProject(Number(k))
      return
    }
    if(k==='e'){ev.preventDefault();if(!ev.repeat)interact();return}
    if(k==='q'||k==='r'){ev.preventDefault();if(!ev.repeat)targetYaw+=(k==='q'?-1:1)*Math.PI/4;return}
    if(k==='v'){ev.preventDefault();if(!ev.repeat)aerial=!aerial;return}
    if(k==='shift'){boost=true;return}
    if(k==='escape'){waypoints=[];destination=undefined;goalRing.visible=false;keys.clear();return}
    const movement=keyMap[k];if(movement){ev.preventDefault();press(movement,true)}
  }
  const keyup=(ev:KeyboardEvent)=>{if(ev.key==='Shift')boost=false;const k=keyMap[ev.key.toLowerCase()];if(k)press(k,false)}
  const blur=()=>{keys.clear();boost=false}
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur)
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)keys.clear()},{threshold:.1});observer.observe(host)
  const vis=()=>{paused=document.hidden;if(paused)keys.clear()};document.addEventListener('visibilitychange',vis)
  const lost=(e:Event)=>{e.preventDefault();onFail()};renderer.domElement.addEventListener('webglcontextlost',lost)
  const ray=new THREE.Raycaster(), plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.18)
  let down:{x:number;y:number}|null=null,dragged=false
  const pointerDown=(e:PointerEvent)=>{down={x:e.clientX,y:e.clientY};dragged=false;renderer.domElement.focus();try{renderer.domElement.setPointerCapture(e.pointerId)}catch{}}
  const pointerMove=(e:PointerEvent)=>{if(!down||exhibits.current)return;const x=e.clientX-down.x,y=e.clientY-down.y;if(Math.abs(x)+Math.abs(y)>7){dragged=true;targetYaw-=x*.006;if(!aerial)targetPitch=clamp(targetPitch+y*.004,.12,.9);down={x:e.clientX,y:e.clientY}}}
  const pointer=(e:PointerEvent)=>{
    if(!down)return;down=null;if(dragged)return
    const r=host.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera)
    const hit=exhibits.pick(ray,arrival)
    if(hit.handled){if(hit.zone){const target=exhibits.targets.find(z=>z.id===hit.zone?.id);if(target){
      go(target.x,target.z,target)
    }}else if(exhibits.current){keys.clear();waypoints=[];destination=undefined;goalRing.visible=false}return}
    const groundHit=new THREE.Vector3();if(ray.ray.intersectPlane(plane,groundHit)){const x=clamp(groundHit.x,-38,38),z=clamp(groundHit.z,-38,38);if(!blocked(x,z))go(x,z)}
  }
  const pointerCancel=()=>{down=null;dragged=false}
  const wheel=(e:WheelEvent)=>{e.preventDefault();if(!exhibits.current)zoom=clamp(zoom+e.deltaY*.001,.7,1.35)}
  renderer.domElement.addEventListener('pointerdown',pointerDown)
  renderer.domElement.addEventListener('pointermove',pointerMove)
  renderer.domElement.addEventListener('pointerup',pointer)
  renderer.domElement.addEventListener('pointercancel',pointerCancel)
  renderer.domElement.addEventListener('wheel',wheel,{passive:false})
  function blocked(x:number,z:number){return blocks.some(b=>Math.abs(x-b.x)<b.w/2+.55&&Math.abs(z-b.z)<b.d/2+.55)}
  function move(dx:number,dz:number){
    const x=clamp(bot.position.x+dx,-38,38),z=clamp(bot.position.z+dz,-38,38)
    if(!blocked(x,bot.position.z))bot.position.x=x
    if(!blocked(bot.position.x,z))bot.position.z=z
  }
  let width=1,height=1
  const resize=()=>{width=host.clientWidth;height=host.clientHeight;if(!width||!height)return;camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false)}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);resize()
  const up=new THREE.Vector3(), right=new THREE.Vector3()
  const dir=new THREE.Vector3()
  const desiredCamera=new THREE.Vector3(),pivot=new THREE.Vector3(),probe=new THREE.Vector3(),focus=new THREE.Vector3()
  let previousMode='',cameraReady=false
  // Ray-march the chase-camera arm against building bounds. It retracts rather
  // than travelling through façades, and relaxes again in open streets.
  function avoidCameraWall(from:THREE.Vector3,to:THREE.Vector3){
    const length=from.distanceTo(to),steps=Math.max(8,Math.ceil(length/.32))
    for(let i=1;i<=steps;i++){
      const t=i/steps;probe.lerpVectors(from,to,t)
      if(blocks.some(b=>probe.y<b.h+.22&&probe.y>.12&&Math.abs(probe.x-b.x)<b.w/2+.22&&Math.abs(probe.z-b.z)<b.d/2+.22)){
        const safe=Math.max(.22,(i-1.6)/steps);to.lerpVectors(from,to,safe);to.y=Math.max(to.y,from.y+.5);break
      }
    }
    return to
  }
  let previous=performance.now(), time=0, slowFrames=0
  function tick(now:number){if(disposed)return;frame=requestAnimationFrame(tick);const elapsed=(now-previous)/1000;const dt=Math.min(elapsed,.12);previous=now;if(paused||!visible)return;time+=dt
    if(elapsed>.075)slowFrames++;else slowFrames=Math.max(0,slowFrames-1)
    if(slowFrames===8&&renderer.getPixelRatio()>.62){renderer.setPixelRatio(Math.max(.62,renderer.getPixelRatio()*.72));renderer.setSize(width,height,false);slowFrames=0}
    yaw+=Math.atan2(Math.sin(targetYaw-yaw),Math.cos(targetYaw-yaw))*Math.min(1,dt*6)
    up.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(-up.z,0,up.x)
    dir.set(0,0,0)
    if(keys.has('up'))dir.add(up);if(keys.has('down'))dir.sub(up);if(keys.has('right'))dir.add(right);if(keys.has('left'))dir.sub(right)
    if(dir.lengthSq()===0&&waypoints.length){const t=waypoints[0];dir.set(t.x-bot.position.x,0,t.z-bot.position.z);if(dir.length()<.25){waypoints.shift();if(!waypoints.length){dir.set(0,0,0);goalRing.visible=false;if(destination)setArrival(destination);destination=undefined}else dir.set(waypoints[0].x-bot.position.x,0,waypoints[0].z-bot.position.z)}}
    if(dir.lengthSq()>.01&&!exhibits.current){
      const speed=boost?10.5:6.5;dir.normalize();const before=bot.position.clone();const step=waypoints.length&&!keys.size?Math.min(speed*dt,Math.hypot(waypoints[0].x-bot.position.x,waypoints[0].z-bot.position.z)):speed*dt;move(dir.x*step,dir.z*step)
      const rot=Math.atan2(dir.x,dir.z);bot.rotation.y+=Math.atan2(Math.sin(rot-bot.rotation.y),Math.cos(rot-bot.rotation.y))*Math.min(1,dt*12)
      torso.position.y=reduce?0:Math.sin(time*17)*.045
      if(before.distanceToSquared(bot.position)<.0000001&&!keys.size){waypoints=[];destination=undefined;goalRing.visible=false}
    }else torso.position.y=reduce?0:Math.sin(time*3)*.025
    if(!exhibits.current){const near=exhibits.nearest(bot.position);setArrival(near??null)}
    const active=exhibits.current
    const aspect=width/height
    const mode=active?'exhibit':aerial?'aerial':'third-person'
    pitch=THREE.MathUtils.lerp(pitch,targetPitch,Math.min(1,dt*8))
    let nextFov=63
    if(active){
      // Frame the world-space exhibition screen, readable on desktop and portrait devices.
      nextFov=52
      focus.copy(exhibits.target);focus.y-=.35
      const viewHeight=Math.max(10.4,12.25/aspect),distance=viewHeight/(2*Math.tan(THREE.MathUtils.degToRad(nextFov/2)))
      const tilt=.19,exhibitYaw=exhibits.cameraYaw
      desiredCamera.copy(focus).add(new THREE.Vector3(Math.sin(exhibitYaw)*distance*Math.cos(tilt),distance*Math.sin(tilt),Math.cos(exhibitYaw)*distance*Math.cos(tilt)))
    }else if(aerial){
      nextFov=53
      focus.set(bot.position.x,0,bot.position.z)
      const distance=(aspect<.85?52:39)*zoom
      desiredCamera.copy(focus).add(new THREE.Vector3(Math.sin(yaw)*distance*.68,distance*.79,Math.cos(yaw)*distance*.68))
    }else{
      // Spring-arm, over-the-shoulder third-person camera. WASD stays camera-relative.
      const distance=(aspect<.85?9.5:8.6)*zoom
      pivot.set(bot.position.x,1.45,bot.position.z)
      pivot.addScaledVector(right,.62)
      focus.copy(pivot).addScaledVector(up,2.5)
      focus.y=1.55
      desiredCamera.copy(pivot).add(new THREE.Vector3(Math.sin(yaw)*distance*Math.cos(pitch),distance*Math.sin(pitch),Math.cos(yaw)*distance*Math.cos(pitch)))
      avoidCameraWall(pivot,desiredCamera)
    }
    const snap=!cameraReady||reduce||(previousMode!==mode&&(previousMode==='exhibit'||mode==='exhibit'))
    if(snap){cameraPosition.copy(desiredCamera);aim.copy(focus);camera.fov=nextFov;cameraReady=true}
    else{
      const transition=previousMode!==mode?8:9
      const speed=1-Math.exp(-dt*transition)
      cameraPosition.lerp(desiredCamera,speed);aim.lerp(focus,speed)
      if(mode==='third-person')avoidCameraWall(pivot,cameraPosition)
      camera.fov=THREE.MathUtils.lerp(camera.fov,nextFov,speed)
    }
    previousMode=mode
    camera.updateProjectionMatrix();camera.position.copy(cameraPosition);camera.lookAt(aim)
    renderer.domElement.dataset.cameraMode=mode
    renderer.domElement.dataset.cameraY=camera.position.y.toFixed(2)
    exhibits.update(yaw,arrival,time,bot.position)
    if(!reduce){lab.rotation.y=time*.32;labRing.rotation.z=time*.2+.4}
    renderer.domElement.dataset.district=active?.id??''
    renderer.domElement.dataset.nearDistrict=arrival?.id??''
    renderer.domElement.dataset.exhibitPage=String(exhibits.page)
    renderer.domElement.dataset.exhibitCount=String(exhibits.count)
    renderer.domElement.dataset.discovered=String(exhibits.discovered)
    renderer.domElement.dataset.projectBoards=String(exhibits.targets.filter(z=>z.kind==='project').length)
    renderer.domElement.dataset.skillVehicles=String(exhibits.targets.filter(z=>z.kind==='skill'&&!z.building).length)
    renderer.domElement.dataset.skillBuildings=String(exhibits.targets.filter(z=>z.building).length)
    renderer.domElement.dataset.traffic='[]'
    renderer.domElement.dataset.playerX=bot.position.x.toFixed(2)
    renderer.domElement.dataset.playerZ=bot.position.z.toFixed(2)
    renderer.render(scene,camera)
  }
  frame=requestAnimationFrame(tick)
  return { dispose(){disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();observer.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',vis);renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.domElement.removeEventListener('pointermove',pointerMove);renderer.domElement.removeEventListener('pointerup',pointer);renderer.domElement.removeEventListener('pointercancel',pointerCancel);renderer.domElement.removeEventListener('wheel',wheel);renderer.domElement.removeEventListener('webglcontextlost',lost);const geometries=new Set<THREE.BufferGeometry>(),mats=new Set<THREE.Material>();scene.traverse(obj=>{if(obj instanceof THREE.Mesh){geometries.add(obj.geometry);const a=Array.isArray(obj.material)?obj.material:[obj.material];a.forEach(m=>mats.add(m))}});geometries.forEach(g=>g.dispose());mats.forEach(m=>{if(m instanceof THREE.MeshBasicMaterial||m instanceof THREE.MeshStandardMaterial)m.map?.dispose();m.dispose()});renderer.dispose();renderer.domElement.remove()} }
}

export default function City({ onClassic }: { onClassic: (section?:string)=>void }) {
  const host=useRef<HTMLDivElement>(null)
  const [failed,setFailed]=useState(false)
  useEffect(()=>{if(!host.current)return;let scene:ReturnType<typeof makeWorld>|undefined
    try{scene=makeWorld(host.current,()=>setFailed(true))}catch(error){console.error(error);setFailed(true)}
    return()=>{scene?.dispose()}
  },[])
  return <main className="city-page city-game" aria-label="Rajkumar Gehlot 3D portfolio game">
    <div className="city-world" ref={host}/>
    {failed&&<div className="city-fallback"><h2>3D is unavailable on this device.</h2><p>WebGL is required to play the city.</p><button onClick={()=>onClassic()}>Open accessible portfolio</button></div>}
  </main>
}
