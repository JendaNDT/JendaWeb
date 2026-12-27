// Vypíše titulky všech 3D příběhů a průvodce pokusy: [klíč, nadpis, text, délka]. Používá je nahraj.py i tests/rovnice.cjs.
const vm=require('vm'),fs=require('fs');const E={scenes:[],gl:null,TAU:6.283,clamp:(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix:(a,b,t)=>a+(b-a)*t,ss:()=>0,num:String,norm:v=>v,cross:()=>[0,0,0],dot:()=>0,add:(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),ENV:''};
const w={E3:E};const box={window:w,document:{getElementById(){return null}},Math,Float32Array,Object,Array,setTimeout,console};vm.createContext(box);const R=require('path').join(__dirname,'../../rovnice/');vm.runInContext(fs.readFileSync(R+'anim.js','utf8'),box);
for(const f of ['higgs','vlny','kvarky','setkani','rozpad','neutrina','duchove','objev','vesmir'])vm.runInContext(fs.readFileSync(R+'3d/'+f+'.js','utf8'),box);
const o=[];for(const s of E.scenes){s.story.forEach((x,i)=>o.push([s.id+'-'+i,x.h,x.t,x.d]));o.push([s.id+'-f','Teď ty',s.freeText,0])}
vm.runInContext(fs.readFileSync(R+'pokusy.js','utf8'),box);const P=w.POKUSY.LAB;for(const id in P){P[id].story.forEach((x,i)=>o.push([id+'-'+i,x.h,x.t,0]));o.push([id+'-f','Teď ty',P[id].free,0]);for(const k in P[id].react)o.push([id+'-'+k,...P[id].react[k],0])}
if(require.main===module)process.stdout.write(JSON.stringify(o));module.exports=o;
