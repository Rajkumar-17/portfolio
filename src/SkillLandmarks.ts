import type { District } from './GameExhibits'
import { toolset } from './data/content'

// Each address is a real interactive building in the city, with its own identity.
export const skillBuildings=[
 {index:1,name:'Backend Hotel',sign:'HOTEL',subtitle:'NODE.JS  /  EXPRESS',color:'#d99e68',trim:'#f9dfb4',glass:'#4d6269',x:-22,z:-22,w:5,d:5,h:12.2,doorX:-22,doorZ:-26.15,face:Math.PI},
 {index:2,name:'Frontend Mall',sign:'MALL',subtitle:'REACT  /  REACT NATIVE',color:'#8abbb1',trim:'#d6ebd1',glass:'#446a74',x:23,z:-22,w:4.5,d:5,h:8.6,doorX:23,doorZ:-26.1,face:Math.PI},
 {index:4,name:'AI Clinic',sign:'AI CLINIC',subtitle:'OCR  /  OPENAI  /  GEMINI',color:'#e3e6d5',trim:'#83b7ac',glass:'#537f82',x:-22,z:22,w:5,d:5,h:9.5,doorX:-22,doorZ:26.1,face:0},
 {index:3,name:'Data Centre',sign:'DATA CENTRE',subtitle:'POSTGRESQL  /  REDIS',color:'#75aaa5',trim:'#bfddd0',glass:'#415f65',x:-11,z:11,w:7,d:5.7,h:6.3,doorX:-11,doorZ:6.4,face:Math.PI},
 {index:0,name:'Language Academy',sign:'ACADEMY',subtitle:'JAVASCRIPT  /  PYTHON  /  C#',color:'#e2b67e',trim:'#fff0c9',glass:'#6f686b',x:8,z:-23,w:4,d:4,h:8.4,doorX:8,doorZ:-26.4,face:Math.PI},
 {index:5,name:'Game Arcade',sign:'ARCADE',subtitle:'UNITY  /  BLENDER  /  C#',color:'#b4a1cf',trim:'#f1cb8d',glass:'#534f73',x:15,z:23,w:5,d:4,h:9.6,doorX:15,doorZ:26.3,face:0},
 {index:6,name:'Tooling Workshop',sign:'WORKSHOP',subtitle:'GIT  /  DOCKER  /  POSTMAN',color:'#b7bf9a',trim:'#eed1a5',glass:'#4a6863',x:23,z:12,w:3.5,d:4,h:8.1,doorX:26,doorZ:12,face:Math.PI/2},
] as const
export function makeSkillTargets():District[]{
 return skillBuildings.map(b=>({id:'skill-building-'+b.index,kind:'skill',skillIndex:b.index,title:b.name,short:b.name,no:'S-'+String(b.index+1).padStart(2,'0'),color:b.trim,x:b.doorX,z:b.doorZ,bx:b.x,bz:b.z,description:toolset[b.index].items.join(' · '),building:true}))
}
