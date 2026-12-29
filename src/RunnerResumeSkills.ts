/** Skills verified against the portfolio PDF and the latest GenAI résumé.
 * Also preserves the existing portfolio's creative and personal-project tools.
 * Short marks are original icon monograms, not floating text labels.
 */
type SkillSpec=[name:string,mark:string]
const groups:{group:string;color:string;icon:number;skills:SkillSpec[]}[]=[
 {group:'Languages',color:'#ffd36c',icon:0,skills:[['JavaScript (ES6+)','JS'],['Python','Py'],['SQL','SQL'],['C#','C#']]},
 {group:'Frontend',color:'#8ee1f5',icon:2,skills:[['React.js','@react'],['React Native','RN'],['Redux','Rx'],['HTML5','H5'],['CSS3','C3'],['Responsive UI','UI']]},
 {group:'Backend',color:'#91e4ad',icon:1,skills:[['Node.js','NODE'],['Express.js','EX'],['REST APIs','API'],['Microservices','MS'],['Middleware','MW'],['Cron Jobs','@clock'],['Schedulers','SCH']]},
 {group:'Database',color:'#a7bbff',icon:3,skills:[['PostgreSQL','PG'],['Redis','RD'],['Sequelize','SQ'],['BullMQ','BMQ']]},
 {group:'Generative AI',color:'#e0b6ff',icon:4,skills:[['OpenAI API','OAI'],['Google Gemini API','@gem'],['Prompt Engineering','PE'],['Structured JSON Extraction','{}'],['LLM Provider Failover','↔'],['LLM Output Validation','@check'],['MCP (Model Context Protocol)','MCP'],['n8n Workflow Automation','n8n'],['OCR','OCR'],['Document Extraction','DOC'],['AI-Assisted Development','AI+'],['ChatGPT','GPT'],['Claude','CL'],['GitHub Copilot','CP']]},
 {group:'Cloud & DevOps',color:'#f4bf82',icon:6,skills:[['AWS EC2','EC2'],['AWS S3','S3'],['Docker','DKR'],['Ubuntu Linux','LX'],['SSH','SSH'],['Bash Deployment Scripts','>_'],['Google Cloud Pub/Sub','PUB']]},
 {group:'Security & Auth',color:'#a5e9d2',icon:4,skills:[['JWT','JWT'],['OAuth 2.0','O2'],['OTP','OTP'],['Role-Based Access Control','RBAC'],['Encryption','@lock'],['Input Sanitization','@filter']]},
 {group:'Testing & Tools',color:'#f0b7cc',icon:6,skills:[['Playwright (E2E)','PW'],['Git','@git'],['Bitbucket','BB'],['SmartGit','SG'],['Postman','PM'],['Jira','JRA'],['VS Code','VS'],['Cursor','@cursor']]},
 {group:'3D & Games',color:'#c7b8ff',icon:5,skills:[['Blender','BL'],['Unity','U'],['Three.js','3JS']]},
]
// Round-robin ordering gives each subject area exposure from the first run.
export const resumeSkills=Array.from({length:Math.max(...groups.map(g=>g.skills.length))},(_,n)=>groups.flatMap(g=>g.skills[n]?[{id:'tech-'+g.skills[n][0].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,''),name:g.skills[n][0],mark:g.skills[n][1],group:g.group,color:g.color,icon:g.icon}]:[])).flat()
