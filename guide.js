// Fills the worked examples in the guides from the calculator's own rates.
const Gy=(()=>{const t=taxYear(new Date());return YEARS[t]?t:Math.max(...Object.keys(YEARS))})();
const Gt=(home,gross,pension,how)=>calc({year:Gy,home,gross,pension,how,code:null,loan:'',pg:false,spa:false}).home;
const Gc=(home,sal,cpen)=>contract({year:Gy,home,mode:'o',rate:400,units:5,weeks:44,exp:3000,sal,split:100,fee:25,cpen,other:0,code:null,loan:'',pg:false,spa:false}).home;
const G={y:()=>Gy+'/'+String((Gy+1)%100).padStart(2,'0'),
 cost:(h,g,p,how)=>Gt(h,+g,0,how)-Gt(h,+g,+p,how),
 out:(h,s)=>Gc(h,+s,0),
 cpen:(h,p)=>Gc(h,12570,0)-Gc(h,12570,+p)};
const Gf=k=>{const[n,...a]=k.split(':'),v=G[n](...a);return typeof v==='string'?v:'£'+Math.round(v).toLocaleString('en-GB')};
if(typeof document!=='undefined')document.querySelectorAll('[data-g]').forEach(e=>e.textContent=Gf(e.dataset.g));
