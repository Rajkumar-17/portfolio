import * as THREE from 'three'
import type { Project } from './data/content'

type Design={bg:string;ink:string;accent:string;secondary:string;lines:string[];tag:string;illustration:string}
const designs:Record<string,Design>={
 lms:{bg:'#f4c59b',ink:'#542b2b',accent:'#bb5b43',secondary:'#fff0db',lines:['Loan','Management','System'],tag:'FINTECH  /  LENDING OPERATIONS',illustration:'finance'},
 'task-management':{bg:'#c2e3bb',ink:'#153f36',accent:'#3c8567',secondary:'#f0f4c7',lines:['Task','Management','Platform'],tag:'BACKEND  /  OPEN SOURCE',illustration:'kanban'},
 'monster-chase':{bg:'#b5a7ee',ink:'#30254f',accent:'#684ba1',secondary:'#f5d278',lines:['Monster','Chase'],tag:'GAME DEVELOPMENT  /  UNITY',illustration:'game'},
 'ascend-staff':{bg:'#efbdac',ink:'#6a343a',accent:'#bf6a72',secondary:'#ffe9d1',lines:['Ascend','Staff'],tag:'MOBILE  /  FIELD OPERATIONS',illustration:'mobile'},
 authenticator:{bg:'#c3dbe7',ink:'#193f59',accent:'#477eaa',secondary:'#f8edd3',lines:['Authenticator','Server'],tag:'BACKEND  /  AUTHENTICATION',illustration:'lock'},
 'hr-portal':{bg:'#e7c4e8',ink:'#582b55',accent:'#a965a6',secondary:'#fff0d8',lines:['HR','Portal'],tag:'INTERNAL TOOLS  /  RECRUITMENT',illustration:'people'},
 'partners-web':{bg:'#f5d479',ink:'#5a401f',accent:'#bd792e',secondary:'#fff2c9',lines:['Partners Web','/ EV-Cred'],tag:'FINTECH  /  DEALER PLATFORM',illustration:'vehicle'},
 'accounts-portal':{bg:'#b0ddd8',ink:'#16434a',accent:'#438e91',secondary:'#f1efc9',lines:['Accounts','Portal'],tag:'FINTECH  /  ACCOUNTING',illustration:'ledger'},
 'virtual-earth':{bg:'#acbce6',ink:'#273b65',accent:'#536eaa',secondary:'#c9edb9',lines:['Virtual','Earth'],tag:'FULL STACK  /  PERSONAL PROJECT',illustration:'globe'},
}
function rr(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,fill:string,stroke?:string,lw=3){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
function disc(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string,outline?:string,lw=3){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=lw;c.stroke()}
}
function line(c:CanvasRenderingContext2D,points:number[][],color:string,lw=5){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()
}
function path(c:CanvasRenderingContext2D,points:number[][],color:string,stroke?:string,lw=3){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function check(c:CanvasRenderingContext2D,x:number,y:number,scale:number,color:string){line(c,[[x,y],[x+scale*.38,y+scale*.4],[x+scale,y-scale*.42]],color,scale*.18)}
function spark(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string){line(c,[[x-r,y],[x+r,y]],color,5);line(c,[[x,y-r],[x,y+r]],color,5)}
function art(c:CanvasRenderingContext2D,d:Design){
 const {ink,accent,secondary,bg}=d
 c.save()
 // All illustrations are original geometric artwork, composed as coherent poster series.
 c.translate(1064,394);
 disc(c,0,0,255,accent)
 c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(0,0,276,0,Math.PI*2);c.stroke()
 c.setLineDash([12,15]);c.beginPath();c.arc(0,0,226,0,Math.PI*2);c.stroke();c.setLineDash([])
 spark(c,-224,-222,16,ink);spark(c,228,216,14,ink);spark(c,214,-174,11,secondary)
 switch(d.illustration){
  case 'finance':{
   c.save();c.rotate(-.13);rr(c,-173,-164,284,326,22,secondary,ink,6)
   rr(c,-143,-133,168,24,8,ink);rr(c,-143,-88,221,16,7,bg)
   for(let i=0;i<4;i++){rr(c,-143,-42+i*42,130,12,6,bg);rr(c,28,-42+i*42,50,12,6,accent)}
   c.restore()
   disc(c,116,79,91,bg,ink,6);disc(c,116,79,71,secondary,ink,4);c.font='bold 94px sans-serif';c.fillStyle=ink;c.textAlign='center';c.fillText('₹',116,111)
   path(c,[[60,-160],[190,-160],[190,-100],[131,-100],[131,-37],[60,-37]],accent,ink,6)
   line(c,[[89,-120],[114,-95],[157,-141]],secondary,9)
   break
  }
  case 'kanban':{
   rr(c,-217,-157,435,314,25,secondary,ink,6)
   rr(c,-217,-157,435,54,21,ink);disc(c,-193,-130,7,bg);disc(c,-172,-130,7,bg);disc(c,-151,-130,7,bg)
   for(let i=0;i<3;i++){const x=-192+i*137;rr(c,x,-78,118,36,8,accent);rr(c,x,-23,118,62,9,bg,ink,3);rr(c,x,56,118,61,9,i===2?accent:bg,ink,3);line(c,[[x+12,-4],[x+95,-4]],ink,4);line(c,[[x+12,13],[x+70,13]],ink,4)}
   disc(c,177,131,52,accent,ink,5);check(c,156,132,40,secondary)
   break
  }
  case 'game':{
   rr(c,-195,-157,390,288,44,ink,secondary,7);rr(c,-164,-128,328,230,22,bg)
   // Original pixel-like explorer and monster, not a depiction of the protected game assets.
   path(c,[[-135,65],[-135,30],[-100,30],[-100,-7],[-62,-7],[-62,65]],accent,ink,5)
   path(c,[[17,60],[17,-21],[39,-21],[39,-52],[91,-52],[91,-21],[117,-21],[117,60],[93,43],[69,60],[46,43]],secondary,ink,5)
   rr(c,43,-2,15,20,2,ink);rr(c,78,-2,15,20,2,ink)
   disc(c,147,40,9,ink);disc(c,134,66,9,ink)
   for(let i=0;i<4;i++)rr(c,-152+i*85,80,60,13,4,ink)
   rr(c,-53,159,106,23,8,secondary,ink,5);break
  }
  case 'mobile':{
   c.save();c.rotate(-.13);rr(c,-126,-210,252,420,39,ink,secondary,6);rr(c,-105,-182,210,362,22,secondary)
   for(let i=0;i<5;i++){line(c,[[-103,-140+i*60],[103,-140+i*60]],bg,11)}
   line(c,[[-64,112],[-30,25],[25,35],[60,-100]],accent,13)
   for(const [x,y] of [[-64,112],[60,-100]]){disc(c,x,y,26,accent,ink,4);disc(c,x,y,9,secondary)}
   rr(c,-35,-195,70,9,4,bg);c.restore()
   disc(c,129,96,66,bg,ink,6);check(c,105,95,47,ink);break
  }
  case 'lock':{
   c.beginPath();c.arc(0,-50,98,Math.PI,0);c.strokeStyle=ink;c.lineWidth=50;c.stroke()
   rr(c,-132,-67,264,230,35,secondary,ink,7)
   disc(c,0,24,31,ink);rr(c,-13,36,26,67,12,ink)
   for(const [x,y] of [[-184,-126],[178,-145],[-175,148],[180,140]]){disc(c,x,y,22,bg,ink,5);line(c,[[x,y],[x*.7,y*.7]],ink,4)}
   break
  }
  case 'people':{
   c.save();c.rotate(-.15);rr(c,-172,-167,255,330,20,secondary,ink,6);disc(c,-91,-76,42,bg,ink,4);disc(c,-91,-88,13,ink);rr(c,-119,-63,57,25,12,ink);for(let i=0;i<4;i++)rr(c,-141,0+i*33,180-i*12,12,5,bg);c.restore()
   c.save();c.translate(84,57);c.rotate(.12);rr(c,-90,-129,190,248,17,bg,ink,6);rr(c,-65,-104,132,22,7,accent);for(let i=0;i<3;i++){check(c,-58,-40+i*50,22,ink);rr(c,-10,-46+i*50,78,12,5,accent)}c.restore()
   break
  }
  case 'vehicle':{
   rr(c,-205,-115,410,257,19,secondary,ink,5)
   path(c,[[-190,-121],[-127,-187],[137,-187],[206,-121]],bg,ink,5)
   for(let i=0;i<6;i++)rr(c,-174+i*60,-159,38,24,2,accent)
   path(c,[[-150,22],[-102,-52],[76,-52],[125,20],[178,28],[178,95],[-165,95],[-165,40]],accent,ink,7)
   path(c,[[-86,-40],[-111,12],[94,12],[63,-40]],bg,ink,4)
   disc(c,-99,96,36,ink);disc(c,118,96,36,ink);disc(c,-99,96,14,secondary);disc(c,118,96,14,secondary)
   rr(c,135,45,36,16,6,secondary);break
  }
  case 'ledger':{
   rr(c,-205,-169,410,335,25,secondary,ink,6);rr(c,-205,-169,410,48,22,ink)
   for(let i=0;i<4;i++){const x=-173+83*i;rr(c,x,89-[65,108,164,220][i],53,[65,108,164,220][i],8,i===3?ink:accent)}
   line(c,[[-173,103],[174,103]],ink,4);line(c,[[-170,47],[-83,-20],[4,-56],[100,-119],[162,-153]],ink,6)
   disc(c,162,-153,13,bg,ink,5);break
  }
  case 'globe':{
   disc(c,0,0,168,bg,ink,7)
   c.save();c.beginPath();c.arc(0,0,162,0,Math.PI*2);c.clip()
   path(c,[[-147,-88],[-80,-146],[-12,-118],[11,-70],[-62,-38],[-95,-1],[-129,-19]],secondary,ink,4)
   path(c,[[45,-155],[108,-129],[148,-56],[107,-11],[61,-34],[34,-88]],secondary,ink,4)
   path(c,[[-22,5],[70,-21],[111,15],[69,51],[48,128],[-12,147],[-38,74]],secondary,ink,4)
   c.strokeStyle=ink;c.lineWidth=3;for(const r of [52,110]){c.beginPath();c.ellipse(0,0,r,162,0,0,Math.PI*2);c.stroke()}for(const r of [52,116]){c.beginPath();c.ellipse(0,0,162,r,0,0,Math.PI*2);c.stroke()}c.restore()
   c.save();c.rotate(-.42);c.strokeStyle=secondary;c.lineWidth=12;c.beginPath();c.ellipse(0,0,228,93,0,0,Math.PI*2);c.stroke();disc(c,213,33,15,secondary,ink,4);c.restore();break
  }
 }
 c.restore()
}

export function projectPoster(project:Project,visited=false):THREE.CanvasTexture{
 const d=designs[project.id]??{bg:'#e8d1a9',ink:'#36443c',accent:'#819a78',secondary:'#f5e9c6',lines:[project.name],tag:project.kind.toUpperCase(),illustration:'finance'}
 const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=780;const c=canvas.getContext('2d')!
 c.fillStyle=d.bg;c.fillRect(0,0,1440,780)
 // Bold, editorial grid with a clear title and large illustration on the right.
 c.fillStyle=d.ink;c.fillRect(0,0,1440,20)
 c.strokeStyle=d.ink;c.lineWidth=3;c.strokeRect(35,37,1370,703)
 c.fillStyle=d.ink;c.font='bold 32px monospace';c.fillText('RG CITY  /  '+project.no,61,94)
 c.textAlign='right';c.fillText(visited?'DISCOVERED ✓':project.context.toUpperCase(),1379,94);c.textAlign='left'
 c.fillStyle=d.accent;c.fillRect(61,119,704,9)
 let size=d.lines.length>=3?116:142
 while(size>63){c.font='bold '+size+'px sans-serif';if(d.lines.every(t=>c.measureText(t).width<=700))break;size-=3}
 c.fillStyle=d.ink;c.font='bold '+size+'px sans-serif';let y=190+size*.78
 for(const text of d.lines){c.fillText(text,61,y);y+=size*.96}
 c.fillStyle=d.ink;c.font='bold 30px monospace';c.fillText(d.tag,63,583)
 c.font='bold 30px sans-serif';const stack=project.stack.slice(0,3).join('  ·  ');if(c.measureText(stack).width>710)c.font='bold 25px sans-serif';c.fillText(stack,63,628)
 art(c,d)
 c.fillStyle=d.ink;c.fillRect(35,661,1370,79)
 rr(c,61,678,52,45,8,d.secondary);c.fillStyle=d.ink;c.font='bold 34px monospace';c.textAlign='center';c.fillText('E',87,712);c.textAlign='left'
 c.fillStyle=d.secondary;c.font='bold 34px sans-serif';c.fillText('EXPLORE PROJECT',130,714)
 c.textAlign='right';c.font='bold 26px monospace';c.fillText(project.privateWork?'CASE STUDY  /  PRIVATE SOURCE':'PROJECT  /  VIEW DETAILS',1377,713)
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;return texture
}
