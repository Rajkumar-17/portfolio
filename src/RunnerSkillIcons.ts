/** Original icon-only power-up art, one pictogram for each skill category. */
export function paintSkillIcon(c:CanvasRenderingContext2D,index:number,color:string,mark?:string){
 const center=256;c.clearRect(0,0,512,512)
 c.beginPath();c.arc(center,center,244,0,Math.PI*2);c.fillStyle='#203a42';c.fill();c.strokeStyle=color;c.lineWidth=20;c.stroke()
 c.beginPath();c.arc(center,center,208,0,Math.PI*2);c.fillStyle='#163139';c.fill();c.strokeStyle=color;c.lineWidth=3;c.stroke()
 c.strokeStyle=color;c.fillStyle=color;c.lineWidth=26;c.lineCap='round';c.lineJoin='round'
 const path=(points:number[][])=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
 const dot=(x:number,y:number,r:number)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const rect=(x:number,y:number,w:number,h:number,r=13)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()}
 if(mark){
  if(mark==='@react')index=2
  else if(mark==='@git')index=6
  else if(mark==='@clock'){c.lineWidth=22;c.beginPath();c.arc(256,256,135,0,Math.PI*2);c.stroke();path([[256,151],[256,256],[338,300]]);return}
  else if(mark==='@gem'){path([[256,78],[413,213],[256,431],[99,213],[256,78]]);path([[99,213],[413,213]]);path([[256,78],[209,213],[256,431],[303,213],[256,78]]);return}
  else if(mark==='@check'){path([[256,98],[402,156],[382,320],[256,410],[130,320],[110,156],[256,98]]);path([[180,253],[237,310],[339,204]]);return}
  else if(mark==='@lock'){rect(128,229,256,165,25);c.beginPath();c.arc(256,218,75,Math.PI,0);c.stroke();dot(256,301,19);path([[256,302],[256,346]]);return}
  else if(mark==='@filter'){path([[102,118],[410,118],[300,261],[300,386],[212,344],[212,261],[102,118]]);return}
  else if(mark==='@cursor'){path([[138,96],[390,280],[271,303],[216,410],[138,96]]);path([[270,302],[343,398]]);return}
  else{ // Technology-specific monogram, contained in the 3D coin rather than a text banner.
    c.fillStyle=color;c.font='900 '+(mark.length>3?107:mark.length===3?125:166)+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(mark,256,260,370)
    c.strokeStyle=color;c.lineWidth=7;path([[162,393],[210,393]]);path([[302,393],[350,393]]);return
  }
 }
 switch(index){
  case 0: // code / languages
   path([[174,172],[85,256],[174,340]]);path([[338,172],[427,256],[338,340]]);path([[294,139],[218,373]]);break
  case 1: // server stack / backend
   for(let i=0;i<3;i++){rect(109,114+i*98,294,76,11);dot(146,152+i*98,12);path([[215,152+i*98],[365,152+i*98]])}break
  case 2: // atomic orbits / frontend
   c.lineWidth=16;for(let i=0;i<3;i++){c.save();c.translate(256,256);c.rotate(i*Math.PI/3);c.beginPath();c.ellipse(0,0,166,62,0,0,Math.PI*2);c.stroke();c.restore()}dot(256,256,27);break
  case 3: // database / data
   c.lineWidth=22;c.beginPath();c.ellipse(256,142,135,52,0,0,Math.PI*2);c.stroke();path([[121,142],[121,350]]);path([[391,142],[391,350]]);for(const y of [212,281,350]){c.beginPath();c.ellipse(256,y,135,51,0,0,Math.PI);c.stroke()}break
  case 4: // chip / AI automation
   rect(147,147,218,218,24);rect(199,199,114,114,15);for(const v of [184,256,328]){path([[v,95],[v,147]]);path([[v,365],[v,417]]);path([[95,v],[147,v]]);path([[365,v],[417,v]])}break
  case 5: // game controller / 3D and games
   c.beginPath();c.moveTo(150,171);c.quadraticCurveTo(85,172,74,295);c.quadraticCurveTo(72,372,129,365);c.lineTo(201,305);c.lineTo(311,305);c.lineTo(383,365);c.quadraticCurveTo(440,372,438,295);c.quadraticCurveTo(421,171,362,171);c.lineTo(150,171);c.stroke();path([[171,212],[171,287]]);path([[134,249],[208,249]]);dot(344,216,19);dot(384,255,19);break
  default: // version control / tooling
   c.lineWidth=25;path([[164,147],[164,355]]);path([[348,147],[348,210],[304,256],[164,256]]);for(const [x,y] of [[164,135],[164,370],[348,135]]){c.beginPath();c.arc(x,y,30,0,Math.PI*2);c.fillStyle='#163139';c.fill();c.strokeStyle=color;c.stroke()}break
 }
}
