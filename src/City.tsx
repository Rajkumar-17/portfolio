import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowDownToLine, ArrowRight, ArrowUp, ArrowLeft, MapPin, RotateCcw, X, Compass, Github, Keyboard } from 'lucide-react'
import * as THREE from 'three'
import { profile } from './data/content'
import './city.css'

const zones = [
  { id: 'work', title: 'Project district', short: 'Projects', no: '01', color: '#ef8d74', x: -8, z: -3.8, bx: -11, bz: -11, description: 'Explore nine projects, from production fintech and AI pipelines to open-source apps and games.' },
  { id: 'experience', title: 'Ascend tower', short: 'Experience', no: '02', color: '#e8b45d', x: 8, z: -3.8, bx: 11, bz: -11, description: '2.5+ years of hands-on engineering, building six production systems at Ascend Capital.' },
  { id: 'skills', title: 'Technology lab', short: 'Skills', no: '03', color: '#72cbb9', x: -8, z: 3.8, bx: -11, bz: 11, description: 'Node.js, PostgreSQL, Redis, React, React Native, AWS and production integrations with OpenAI and Gemini.' },
  { id: 'contact', title: 'Community plaza', short: 'Contact', no: '04', color: '#bfadf2', x: 8, z: 3.8, bx: 11, bz: 11, description: 'Open to backend, full-stack and applied AI opportunities. Reach out, download my résumé, or explore GitHub.' },
] as const
type Zone = typeof zones[number]
type Move = 'up' | 'down' | 'left' | 'right'
type World = { go: (x: number, z: number, zone?: Zone) => void; reset: () => void; press: (key: Move, active: boolean) => void }
const clamp = THREE.MathUtils.clamp

function makeWorld(host: HTMLDivElement, labels: (HTMLButtonElement|null)[], mini: HTMLDivElement|null, onArrive: (zone: Zone|null) => void, onFail: () => void, onManual: () => void): World & { dispose: () => void } {
  const renderer = new THREE.WebGLRenderer({ antialias: window.devicePixelRatio < 1.5, alpha: false, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor('#e6cda9')
  renderer.domElement.setAttribute('aria-label','Interactive 3D city; use arrow keys or the destination buttons')
  renderer.domElement.setAttribute('role','img')
  host.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#e6cda9')
  scene.fog = new THREE.Fog('#e6cda9', 85, 140)
  const camera = new THREE.OrthographicCamera(-20,20,20,-20,.1,180)
  const aim = new THREE.Vector3()
  const offset = new THREE.Vector3(34,40,46)
  const ambient = new THREE.HemisphereLight('#fff7e5','#bc8963',2.45)
  scene.add(ambient)
  const sun = new THREE.DirectionalLight('#fff2d9',3.2)
  sun.position.set(-22,35,16); sun.castShadow = true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:90})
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
  const blocks: { x:number; z:number; w:number; d:number }[] = []
  const obstacle=(x:number,z:number,w:number,d:number)=>blocks.push({x,z,w,d})
  const ground = box(scene,0,-.5,0,54,1,54,'#d6b28b',false)
  ground.receiveShadow=true
  box(scene,0,-.03,0,48,.15,48,'#e8cda9',false)
  // Cross-shaped pedestrian streets, terrazzo sidewalks, central plaza.
  box(scene,0,.075,0,7.4,.14,48,'#686c71',false)
  box(scene,0,.075,0,48,.14,7.4,'#686c71',false)
  for(let i=-22;i<=22;i+=4) { if(Math.abs(i)<5) continue; box(scene,0,.16,i,.12,.025,1.5,'#e6cda9',false); box(scene,i,.16,0,1.5,.025,.12,'#e6cda9',false) }
  for(const x of [-4.1,4.1]) box(scene,x,.13,0,.65,.23,48,'#f5dfbc',false)
  for(const z of [-4.1,4.1]) box(scene,0,.13,z,48,.23,.65,'#f5dfbc',false)
  cylinder(scene,0,.20,0,3.6,.3,'#e8d2ad')
  cylinder(scene,0,.40,0,2.65,.13,'#c88f72')
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.12,.055,5,50),mat('#fff0d3'));ring.rotation.x=Math.PI/2;ring.position.y=.49;scene.add(ring)
  for(let i=0;i<8;i++){const a=i*Math.PI/4;box(scene,Math.sin(a)*2.9,.42,Math.cos(a)*2.9,.18,.03,.35,'#76584d',false).rotation.y=a}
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
    obstacle(x,z,w+.45,d+.45)
  }
  building(-11,-11,7,6,4.3,'#da846e','#f0b197','#604f55',3)
  building(-16,-14,2.2,2.5,5.6,'#ca705e','#f3b194','#684651',4)
  building(-6,-14,2,2.5,5.6,'#ca705e','#f3b194','#684651',4)
  box(scene,-11,5.38,-11,3.1,1.5,2.5,'#edac8c')
  cylinder(scene,-11,6.38,-11,1.2,.65,'#bc735e')
  // Golden stepped office tower.
  building(11,-11,5.8,5.7,7.4,'#dca757','#ffce84','#56616b',6)
  box(scene,11,8.2,-11,3.5,1.05,3.5,'#f2cd8c')
  box(scene,11,9.1,-11,.14,1.6,.14,'#8d6d50')
  ball(scene,11,10,-11,.28,'#fff1cc')
  building(16,-13,3.2,3.4,3.4,'#daa786','#f8d9ac','#816563',2)
  // Teal lab modules, antenna and rooftop sculpture.
  building(-11,11,7,5.7,3.1,'#75aaa5','#bfddd0','#415f65',2)
  building(-16,13,2.7,4,2.6,'#8ebcb2','#d1e5cf','#55767b',1)
  const lab = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),new THREE.MeshStandardMaterial({color:'#90e5cb',roughness:.35,metalness:.33,flatShading:true}))
  lab.position.set(-11,5.2,11);lab.castShadow=true;scene.add(lab)
  const labRing = new THREE.Mesh(new THREE.TorusGeometry(1.6,.09,8,40),mat('#f7df9e'));labRing.position.copy(lab.position);labRing.rotation.set(1,.3,.5);scene.add(labRing)
  box(scene,-11,3.9,11,.28,1,.28,'#526b68')
  // Lavender contact pavilion with open arches, pool and seating.
  box(scene,11,.22,11,8,.3,7,'#f0dbb8',false)
  box(scene,11,.5,11,6.7,.25,5.8,'#a89ab7',false)
  for(const dx of [-2.5,2.5])for(const dz of [-2.1,2.1])box(scene,11+dx,2.5,11+dz,.52,4,.52,'#b09ac8')
  box(scene,11,4.5,11,6.3,.5,5.3,'#c3aed8')
  box(scene,11,4.95,11,4.4,.5,3.6,'#e0c5d9')
  cylinder(scene,11,.55,11,1.8,.23,'#e6d2b6')
  cylinder(scene,11,.72,11,1.52,.12,'#81b9bc')
  cylinder(scene,11,1.3,11,.24,1.1,'#f5e4c9')
  ball(scene,11,1.92,11,.43,'#a7d9d7');obstacle(11,11,6,5)
  // Color-coded entry pads and physical beacons.
  const beacons: THREE.Object3D[]=[]
  for(const zone of zones){
    const zdir=Math.sign(zone.z)
    box(scene,zone.x,.25,zone.z,3.1,.21,2.5,'#f9e2bd',false)
    cylinder(scene,zone.x,.41,zone.z,1.1,.17,zone.color)
    const outline = new THREE.Mesh(new THREE.TorusGeometry(1.12,.055,6,40),mat('#fff4dc'))
    outline.rotation.x=Math.PI/2;outline.position.set(zone.x,.52,zone.z);scene.add(outline)
    box(scene,zone.x,.65,zone.z+zdir*1.5,.08,.8,.08,'#725e51')
    const marker = new THREE.Mesh(new THREE.OctahedronGeometry(.55),new THREE.MeshStandardMaterial({color:zone.color,emissive:zone.color,emissiveIntensity:.28,roughness:.4}))
    marker.position.set(zone.x,2.08,zone.z);scene.add(marker);beacons.push(marker)
  }
  // Trees, benches, lanterns and smaller city buildings give the world texture.
  function tree(x:number,z:number,shade:string,scale=1){cylinder(scene,x,.85*scale,z,.13*scale,1.7*scale,'#9c7350');ball(scene,x,2.15*scale,z,.85*scale,shade);ball(scene,x+.44*scale,1.85*scale,z+.12*scale,.55*scale,shade);obstacle(x,z,.95*scale,.95*scale)}
  const greens=['#80996e','#9caa71','#629587','#aaba86']
  let ix=0
  for (const [x,z] of [[-19,-7],[-19,7],[19,-7],[19,7],[-7,-19],[7,-19],[-7,19],[7,19],[-16,-7],[-16,7],[16,-7],[16,7],[-19,-18],[19,-18],[-19,18],[19,18],[-5.5,-18],[5.5,18]])tree(x,z,greens[ix++%greens.length],.8+(ix%3)*.14)
  for(const x of [-20,20])for(const z of [-13,13])building(x,z,2.5,3.5,2.6,'#bfa186','#e9ccaa','#736d68',1)
  for(const x of [-5.1,5.1])for(const z of [-6.5,6.5,-18,18]){cylinder(scene,x,1.15,z,.08,2.3,'#746960');box(scene,x,2.4,z,.43,.34,.43,'#fff1c9');box(scene,x,2.64,z,.55,.12,.55,'#766961')}
  for(const x of [-8,8])for(const z of [-7,7]){box(scene,x,.54,z,2,.18,.55,'#a36e53');box(scene,x-.75,.32,z,.12,.42,.42,'#776e5e');box(scene,x+.75,.32,z,.12,.42,.42,'#776e5e')}
  // Tiny desert hills around the board; no downloaded models.
  for(let i=0;i<19;i++){const a=i/19*Math.PI*2;const r=32+Math.sin(i*5.2)*3.5;const hill=new THREE.Mesh(new THREE.ConeGeometry(3.9+(i%3),4.5+(i%4)*1.6,5),mat(i%2?'#d8b18e':'#d1aa8e'));hill.position.set(Math.sin(a)*r,-.15,Math.cos(a)*r);hill.rotation.y=i*.61;scene.add(hill)}
  // Batch static architectural geometry to keep the city smooth on phones.
  const movingObjects = new Set<THREE.Object3D>([lab,labRing,...beacons])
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
  const bot=new THREE.Group();scene.add(bot);bot.position.set(0,.45,0);bot.scale.setScalar(1.22)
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
  let waypoints: THREE.Vector3[] = [], destination: Zone|undefined
  const keys=new Set<Move>(), keyMap: Record<string,Move> = {w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'}
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let arrival: Zone|null=null, paused=false, visible=true, disposed=false, frame=0
  function setArrival(zone: Zone|null){if(arrival?.id!==zone?.id){arrival=zone;onArrive(zone)}}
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
        if(Math.abs(nx)>22||Math.abs(nz)>22||blocked(nx,nz)||seen.has(nk))continue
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
  function reset(){bot.position.set(0,.45,0);keys.clear();waypoints=[];destination=undefined;goalRing.visible=false;setArrival(null)}
  function press(k:Move,active:boolean){if(active){onManual();keys.add(k);waypoints=[];destination=undefined;goalRing.visible=false;setArrival(null)}else keys.delete(k)}
  const keydown=(ev:KeyboardEvent)=>{if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.target instanceof HTMLInputElement||ev.target instanceof HTMLTextAreaElement||!visible||paused)return;const k=keyMap[ev.key.toLowerCase()];if(k){ev.preventDefault();press(k,true)}}
  const keyup=(ev:KeyboardEvent)=>{const k=keyMap[ev.key.toLowerCase()];if(k)press(k,false)}
  const blur=()=>keys.clear()
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur)
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)keys.clear()},{threshold:.1});observer.observe(host)
  const vis=()=>{paused=document.hidden;if(paused)keys.clear()};document.addEventListener('visibilitychange',vis)
  const lost=(e:Event)=>{e.preventDefault();onFail()};renderer.domElement.addEventListener('webglcontextlost',lost)
  const ray=new THREE.Raycaster(), plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.18)
  const pointer=(e:PointerEvent)=>{const r=host.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=new THREE.Vector3();if(ray.ray.intersectPlane(plane,hit)){const x=clamp(hit.x,-22,22),z=clamp(hit.z,-22,22);if(!blocked(x,z)){onManual();go(x,z)}}}
  renderer.domElement.addEventListener('pointerdown',pointer)
  function blocked(x:number,z:number){return blocks.some(b=>Math.abs(x-b.x)<b.w/2+.55&&Math.abs(z-b.z)<b.d/2+.55)}
  function move(dx:number,dz:number){const x=clamp(bot.position.x+dx,-22,22),z=clamp(bot.position.z+dz,-22,22);if(!blocked(x,bot.position.z))bot.position.x=x;if(!blocked(bot.position.x,z))bot.position.z=z}
  let width=1,height=1
  const resize=()=>{width=host.clientWidth;height=host.clientHeight;if(!width||!height)return;const aspect=width/height;const view=aspect<.85?48:aspect<1.3?40:35;camera.top=view/2;camera.bottom=-view/2;camera.left=-view*aspect/2;camera.right=view*aspect/2;camera.updateProjectionMatrix();renderer.setSize(width,height,false)}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);resize()
  const up=new THREE.Vector3(-offset.x,0,-offset.z).normalize(), right=new THREE.Vector3(-up.z,0,up.x)
  const dir=new THREE.Vector3(), proj=new THREE.Vector3()
  let previous=performance.now(), time=0, slowFrames=0
  function tick(now:number){if(disposed)return;frame=requestAnimationFrame(tick);const elapsed=(now-previous)/1000;const dt=Math.min(elapsed,.12);previous=now;if(paused||!visible)return;time+=dt
    if(elapsed>.075)slowFrames++;else slowFrames=Math.max(0,slowFrames-1)
    if(slowFrames===8&&renderer.getPixelRatio()>.62){renderer.setPixelRatio(Math.max(.62,renderer.getPixelRatio()*.72));renderer.setSize(width,height,false);slowFrames=0}
    dir.set(0,0,0)
    if(keys.has('up'))dir.add(up);if(keys.has('down'))dir.sub(up);if(keys.has('right'))dir.add(right);if(keys.has('left'))dir.sub(right)
    if(dir.lengthSq()===0&&waypoints.length){const t=waypoints[0];dir.set(t.x-bot.position.x,0,t.z-bot.position.z);if(dir.length()<.25){waypoints.shift();if(!waypoints.length){dir.set(0,0,0);goalRing.visible=false;if(destination)setArrival(destination);destination=undefined}else dir.set(waypoints[0].x-bot.position.x,0,waypoints[0].z-bot.position.z)}}
    if(dir.lengthSq()>.01){
      const speed=6.5;dir.normalize();const before=bot.position.clone();const step=waypoints.length&&!keys.size?Math.min(speed*dt,Math.hypot(waypoints[0].x-bot.position.x,waypoints[0].z-bot.position.z)):speed*dt;move(dir.x*step,dir.z*step)
      const rot=Math.atan2(dir.x,dir.z);bot.rotation.y+=Math.atan2(Math.sin(rot-bot.rotation.y),Math.cos(rot-bot.rotation.y))*Math.min(1,dt*12)
      torso.position.y=reduce?0:Math.sin(time*17)*.045
      if(before.distanceToSquared(bot.position)<.0000001&&!keys.size){waypoints=[];destination=undefined;goalRing.visible=false;onManual()}
    }else torso.position.y=reduce?0:Math.sin(time*3)*.025
    if(!waypoints.length&&!destination){const near=zones.find(z=>Math.hypot(bot.position.x-z.x,bot.position.z-z.z)<1.3);if(near)setArrival(near);else if(arrival)setArrival(null)}
    aim.lerp(new THREE.Vector3(bot.position.x*.48,0,bot.position.z*.48),reduce?1:Math.min(1,dt*3.1))
    camera.position.copy(aim).add(offset);camera.lookAt(aim)
    if(!reduce){beacons.forEach((m,i)=>{m.rotation.y=time*.8+i;m.position.y=2.08+Math.sin(time*2+i)*.19});lab.rotation.y=time*.32;labRing.rotation.z=time*.2+.4}
    for(let i=0;i<zones.length;i++){const zone=zones[i];const el=labels[i];if(!el)continue;proj.set(zone.x,3.05,zone.z).project(camera);const px=(proj.x+1)*width/2,py=(-proj.y+1)*height/2;el.style.transform='translate('+px+'px,'+py+'px) translate(-50%,-50%)';el.style.visibility=px<44||px>width-44||py<30||py>height-25?'hidden':'visible'}
    if(mini){mini.style.left=(50+bot.position.x/48*100)+'%';mini.style.top=(50+bot.position.z/48*100)+'%'}
    renderer.render(scene,camera)
  }
  frame=requestAnimationFrame(tick)
  return { go,reset,press,dispose(){disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();observer.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',vis);renderer.domElement.removeEventListener('pointerdown',pointer);renderer.domElement.removeEventListener('webglcontextlost',lost);const geometries=new Set<THREE.BufferGeometry>(),mats=new Set<THREE.Material>();scene.traverse(obj=>{if(obj instanceof THREE.Mesh){geometries.add(obj.geometry);const a=Array.isArray(obj.material)?obj.material:[obj.material];a.forEach(m=>mats.add(m))}});geometries.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove()} }
}

export default function City({ onClassic }: { onClassic: (section?:string)=>void }) {
  const host=useRef<HTMLDivElement>(null), labels=useRef<(HTMLButtonElement|null)[]>([]), mini=useRef<HTMLDivElement>(null), world=useRef<World|null>(null)
  const [arrived,setArrived]=useState<Zone|null>(null), [closed,setClosed]=useState<string|null>(null), [failed,setFailed]=useState(false), [ready,setReady]=useState(false), [destination,setDestination]=useState<Zone|null>(null)
  const [visited,setVisited]=useState<string[]>([])
  useEffect(()=>{if(!host.current)return; let scene:ReturnType<typeof makeWorld>|undefined
    try{scene=makeWorld(host.current,labels.current,mini.current,z=>{setArrived(z);setClosed(null);if(z){setDestination(null);setVisited(old=>old.includes(z.id)?old:[...old,z.id])}},()=>setFailed(true),()=>setDestination(null));world.current=scene;setReady(true)}
    catch{setFailed(true)}
    return()=>{world.current=null;scene?.dispose()}
  },[])
  const visit=(zone:Zone)=>{if(failed){onClassic(zone.id);return}setDestination(zone);setClosed(null);world.current?.go(zone.x,zone.z,zone)}
  const active = arrived && closed!==arrived.id ? arrived:null
  return <main className="city-page" aria-label="Rajkumar Gehlot interactive portfolio">
    <div className="city-world" ref={host}/>
    <div className="city-hud">
      <header className="city-header">
        <div className="city-brand"><span className="city-logo">RG<span>.</span></span><div><strong>RAJKUMAR GEHLOT</strong><small>PORTFOLIO / INTERACTIVE WORLD</small></div></div>
        <div className="city-header-actions"><a href={profile.resume} title="Download résumé"><ArrowDownToLine size={16}/><span>Résumé</span></a><a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17}/></a><button onClick={()=>onClassic()}>Classic portfolio <ArrowRight size={16}/></button></div>
      </header>
      <section className="city-intro"><span className="city-eyebrow"><i/> OPEN TO WORK · JAIPUR, INDIA</span><h1>Welcome to<br/> <em>my world.</em></h1><p>I'm Rajkumar, a full-stack &amp; backend engineer. Take the rover on a tour of the city I built.</p><div className="city-stats"><strong>2.5+ YEARS</strong><span>・</span> <strong>09 PROJECTS</strong></div></section>
      <div className="city-district-labels">{zones.map((z,i)=><button key={z.id} ref={el=>{labels.current[i]=el}} className="district-label" style={{'--district':z.color} as React.CSSProperties} onClick={()=>visit(z)} aria-label={'Travel to '+z.title}><span>{z.no}</span>{z.short}<MapPin size={12}/></button>)}</div>
      <aside className="city-map"><div className="map-head"><span><Compass size={15}/> CITY MAP</span><span>{visited.length}/4</span></div><div className="map-board"><div className="map-road horizontal"/><div className="map-road vertical"/>{zones.map(z=><button key={z.id} style={{left:(50+z.x/48*100)+'%',top:(50+z.z/48*100)+'%',background:z.color}} title={z.title} aria-label={'Navigate to '+z.title} onClick={()=>visit(z)}>{z.no}</button>)}<div className="map-player" ref={mini}/></div><div className="map-caption">SELECT A DISTRICT</div></aside>
      {destination&&!active&&<div className="city-route" role="status"><MapPin size={16}/> Heading to {destination.title}…</div>}
      {active&&<article className="city-arrival" style={{'--district':active.color} as React.CSSProperties}><button className="arrival-close" aria-label="Close district details" onClick={()=>setClosed(active.id)}><X size={20}/></button><span className="city-eyebrow">DISTRICT {active.no} / DISCOVERED</span><h2>{active.title}</h2><p>{active.description}</p><button className="arrival-link" onClick={()=>onClassic(active.id)}>Explore {active.short.toLowerCase()} <ArrowRight size={17}/></button></article>}
      {(!ready||failed)&&<div className="city-fallback"><Compass size={40}/><h2>{failed?'3D is unavailable on this device.':'Building your city…'}</h2><p>{failed?'All projects, history and contact details are available in the classic portfolio.':'Preparing the district buildings and rover.'}</p><button onClick={()=>onClassic()}>Open classic portfolio <ArrowRight size={16}/></button></div>}
      <div className="city-footer">
        <div className="city-controls"><div className="key-pad" aria-label="Rover movement controls">{([{key:'up',Icon:ArrowUp},{key:'left',Icon:ArrowLeft},{key:'down',Icon:ArrowDown},{key:'right',Icon:ArrowRight}] as const).map(({key,Icon})=><button key={key} className={'key-'+key} aria-label={'Move '+key} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setDestination(null);world.current?.press(key,true)}} onPointerUp={()=>world.current?.press(key,false)} onPointerCancel={()=>world.current?.press(key,false)} onLostPointerCapture={()=>world.current?.press(key,false)}><Icon size={18}/></button>)}</div><div className="control-hint"><strong><Keyboard size={16}/> WASD / ARROWS</strong><span>or tap the road to move</span></div><button className="city-reset" aria-label="Reset rover" title="Reset rover" onClick={()=>{world.current?.reset();setDestination(null);setClosed(null)}}><RotateCcw size={19}/></button></div>
        <nav className="city-destinations" aria-label="City destinations">{zones.map(z=><button key={z.id} onClick={()=>visit(z)} style={{'--district':z.color} as React.CSSProperties}><span>{z.no}</span><strong>{z.short}</strong><ArrowRight size={14}/></button>)}</nav>
      </div>
      <div className="city-credit">A SMALL WORLD, BUILT WITH CODE. / THREE.JS + REACT</div>
    </div>
  </main>
}
