// Calculator for every page. Each page sets where the person lives through #home.
/*ENGINE*/
const NAT={E:'England',N:'Northern Ireland',S:'Scotland',W:'Wales'};
const bandsOf=(Y,home)=>home==='S'?{N:['Starter','Basic','Intermediate','Higher','Advanced','Top'],R:Y.scr,L:Y.limits}:{N:['Basic','Higher','Additional'],R:home==='W'?Y.wr:Y.ukr,L:Y.uk};
const r2=n=>Math.round((n+1e-9)*100)/100;
const sample=home=>({S:'S1257L',W:'C1257L'}[home]||'1257L');
// Codes start with S for Scotland and C for Wales. odd = the code does not match where they live.
function readCode(s,home='S'){
 s=s.toUpperCase().replace(/[\s\/]/g,'').replace(/(W1|M1|X)$/,'');
 if(!s)return null;
 const pre=/^[SC]/.test(s)?s[0]:'',c=pre?s.slice(1):s,scot=home==='S',x={pre,odd:pre!==(scot?'S':home==='W'?'C':'')};let m;
 if(c==='NT')return{...x,flat:-1};
 if(c==='BR')return{...x,flat:scot?1:0};
 if(m=c.match(/^D([0-3])$/)){
  if((pre==='S')!==scot)return{err:scot?'Scottish codes start with S, for example SD0.':'Codes starting with S are for Scotland. Check your code or where you live.'};
  if(!scot&&+m[1]>1)return{err:`Check your tax code. It should look like ${sample(home)}.`};
  return{...x,flat:+m[1]+(scot?2:1)}}
 if(c==='0T')return{...x,free:0};
 if(m=c.match(/^(\d{1,4})[LMNT]$/))return{...x,free:+m[1]?+m[1]*10+9:0};
 if(m=c.match(/^K(\d{1,4})$/))return{...x,free:-(m[1]*10+9)};
 return{err:`Check your tax code. It should look like ${sample(home)}.`};
}
function calc({year,gross,pension,how,code,loan,pg,spa,home='S'}){
 const Y=YEARS[year],{N,R,L}=bandsOf(Y,home),after=gross-pension,niPay=how==='sac'?after:gross;
 let allow=code&&'free'in code?code.free:Math.max(0,Y.pa-Math.floor(Math.max(0,after-100000)/2));
 let bands=[],taxable,tax=0;
 if(code&&'flat'in code){
  allow=0;taxable=code.flat<0?0:Math.floor(after);
  if(taxable){tax=r2(taxable*R[code.flat]);bands=[{n:N[code.flat],r:R[code.flat],amt:taxable,tax}]}
 }else{
  taxable=Math.floor(Math.max(0,after-allow));let lo=0;
  R.forEach((r,i)=>{const hi=L[i]??Infinity,amt=Math.max(0,Math.min(taxable,hi)-lo);if(amt)bands.push({n:N[i],r,amt,tax:r2(amt*r)});tax+=amt*r;lo=hi});
  tax=r2(tax);
 }
 let capped=false;
 if(allow<0&&tax>after/2){tax=r2(after/2);capped=true}
 const[pt,uel,a,b]=Y.ni,ni=spa?0:r2(Math.max(0,Math.min(niPay,uel)-pt)*a+Math.max(0,niPay-uel)*b);
 const th=Y.loans[loan],sl=th?Math.floor(Math.max(0,niPay-th)*.09+1e-9):0,pgl=pg?Math.floor(Math.max(0,niPay-Y.pg)*.06+1e-9):0;
 return{gross,pension,allow,taxable,bands,tax,ni,sl,pgl,capped,home:r2(gross-pension-tax-ni-sl-pgl)};
}
// Contractors. Tax on salary-type income (bands for where they live) plus dividends (UK bands everywhere).
function personTax(Y,pay,div,code,home='S'){
 const{N,R,L}=bandsOf(Y,home);
 const cut=Math.floor(Math.max(0,pay+div-100000)/2),free=code?code.free:Y.pa,allow=cut>0?Math.min(free,Math.max(0,Y.pa-cut)):free;
 const tp=Math.floor(Math.max(0,pay-allow)),td=Math.floor(Math.max(0,div-Math.max(0,allow-pay))),bands=[];let lo=0,tax=0,dtax=0;
 R.forEach((r,i)=>{const hi=L[i]??Infinity,amt=Math.max(0,Math.min(tp,hi)-lo);if(amt)bands.push({n:N[i],r,amt,tax:r2(amt*r)});tax+=amt*r;lo=hi});
 const[da,...dr]=Y.div,end=tp+td;let at=tp+Math.min(da,td);
 dr.forEach((r,i)=>{const hi=Y.uk[i]??Infinity,amt=Math.max(0,Math.min(end,hi)-at);if(amt){bands.push({n:'Dividend '+['basic','higher','additional'][i],r,amt,tax:r2(amt*r)});dtax+=amt*r;at+=amt}});
 return{allow,bands,tax:r2(tax),dtax:r2(dtax)};
}
const empNI=(Y,g,spa)=>{const[pt,uel,a,b]=Y.ni;return spa?0:r2(Math.max(0,Math.min(g,uel)-pt)*a+Math.max(0,g-uel)*b)};
const corpTax=(Y,p)=>{const[lo,hi,s,m,f]=Y.ct;return r2(p<=lo?p*s:p>=hi?p*m:p*m-(hi-p)*f)};
const loans=(Y,g,loan,pg)=>{const th=Y.loans[loan];return{sl:th?Math.max(0,g-th)*.09:0,pgl:pg?Math.max(0,g-Y.pg)*.06:0}};
// Tax is the extra caused by this work, on top of any other income.
function settle(Y,o,pay,div,niPay,loanPay,otherLoan){
 const T=personTax(Y,pay+o.other,div,o.code,o.home),B=personTax(Y,o.other,0,o.code,o.home),L=loans(Y,loanPay+otherLoan,o.loan,o.pg),M=loans(Y,otherLoan,o.loan,o.pg);
 const fl=n=>Math.floor(n+1e-9);
 return{allow:T.allow,bands:T.bands,tax:r2(T.tax-B.tax),dtax:T.dtax,ni:empNI(Y,niPay,o.spa),sl:fl(L.sl-M.sl),pgl:fl(L.pgl-M.pgl)};
}
function contract(o){
 const Y=YEARS[o.year],[et,er]=Y.er,rev=r2(o.rate*o.units*o.weeks),pension=o.cpen;
 if(o.mode==='i'){
  const fee=r2(o.fee*o.weeks),pot=rev-fee-pension;if(pot<0)return{short:true};
  let g=pot/(1+Y.levy);if(g>et)g=(pot+et*er)/(1+er+Y.levy);g=r2(g);
  const erni=r2(Math.max(0,g-et)*er),levy=r2(pot-g-erni),P=settle(Y,o,g,0,g,g,0);
  return{...P,rev,fee,pension,erni,levy,gross:g,home:r2(g-P.tax-P.ni-P.sl-P.pgl),taxes:r2(erni+levy+P.tax+P.ni)};
 }
 const s=o.sal,erni=r2(Math.max(0,s-et)*er),profit=r2(rev-o.exp-s-erni-pension);if(profit<0)return{short:true};
 const ct=corpTax(Y,profit),pool=r2(profit-ct),div=r2(pool*o.split/100),P=settle(Y,o,s,div,s,s+(div>2000?div:0),o.other);
 return{...P,rev,exp:o.exp,sal:s,pension,erni,profit,ct,pool,div,home:r2(s+div-P.tax-P.dtax-P.ni-P.sl-P.pgl),taxes:r2(erni+ct+P.tax+P.dtax+P.ni)};
}
// The same person in a permanent job, pension taken before tax.
function job(o,gross,pc){const Y=YEARS[o.year],pension=r2(gross*pc/100),P=settle(Y,o,gross-pension,0,gross,gross,0);return{pension,home:r2(gross-pension-P.tax-P.ni-P.sl-P.pgl)}}
function salaryFor(o,home,pc){let a=0,b=1e7;for(let i=0;i<60;i++){const m=(a+b)/2;job(o,m,pc).home<home?a=m:b=m}return b}
// Tax years start on 6 April, UK time.
function taxYear(d){const[y,m,day]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'}).format(d).split('-').map(Number);return m>4||m===4&&day>=6?y:y-1}
/*END*/
if(document.getElementById('f')){
const $=i=>document.getElementById(i),fmt=n=>(n<0?'−':'')+'£'+Math.abs(n).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}),
 whole=n=>'£'+n.toLocaleString('en-GB',{maximumFractionDigits:0}),
 num=s=>{s=s.replace(/[£,%\s]/g,'');return s===''?0:/^\d*\.?\d+$|^\d+\.$/.test(s)?+s:NaN};
const lab=y=>y+'/'+String((+y+1)%100).padStart(2,'0'),keys=Object.keys(YEARS).map(Number).sort((a,b)=>b-a),today=taxYear(new Date()),now=YEARS[today]?today:keys[0];
$('year').innerHTML=keys.map(y=>`<option value="${y}"${y===now?' selected':''}>${lab(y)}${y===today?' (current)':y>today?' (next year)':''}</option>`).join('');
$('chk').textContent=CHECKED;
const home=()=>$('home').value,taxName=()=>home()==='S'?'Scottish Income Tax':'Income Tax';
const and=(L,w)=>L.length>1?L.slice(0,-1).join(', ')+` ${w} `+L.at(-1):L[0];
const row=(n,v,c='')=>`<div class="${c}"><dt>${n}</dt><dd>${v}</dd></div>`;
const list=(r,d)=>{const f=n=>fmt(n/d),m=n=>n?'−'+f(n):f(0);return row('Gross income',f(r.gross),'t')
 +row(r.allow<0?'Added by your K tax code':'Personal Allowance',f(Math.abs(r.allow)))+row('Pension contributions',f(r.pension))+row('Taxable income',f(r.taxable),'t')
 +'<h3>Statutory deductions</h3>'+row(taxName(),m(r.tax))+row('National Insurance',m(r.ni))
 +'<h3>Other deductions</h3>'+row('Pension contributions',m(r.pension))+row('Student loan',m(r.sl))+row('Postgraduate loan',m(r.pgl))
 +row('Take-home pay',f(r.home),'home')};
const minus=(n,d)=>n?'−'+fmt(n/d):fmt(0);
const clist=(r,d,mode)=>{const f=n=>fmt(n/d),m=n=>minus(n,d),end='<h3>Taken from your pay</h3>'+row(taxName(),m(r.tax))+(mode==='o'?row('Dividend tax',m(r.dtax)):'')+row('National Insurance',m(r.ni))+row('Student loan',m(r.sl))+row('Postgraduate loan',m(r.pgl))+row('Take-home pay',f(r.home),'home');
 return mode==='i'?row('Contract income',f(r.rev),'t')+row('Umbrella company fee',m(r.fee))+row('Employer’s National Insurance',m(r.erni))+row('Apprenticeship Levy',m(r.levy))+row('Pension contributions',m(r.pension))+row('Gross pay',f(r.gross),'t')+end
 :'<h3>Your company</h3>'+row('Contract income',f(r.rev),'t')+row('Expenses',m(r.exp))+row('Director’s salary',m(r.sal))+row('Employer’s National Insurance',m(r.erni))+row('Pension contributions',m(r.pension))+row('Profit',f(r.profit),'t')+row('Corporation Tax',m(r.ct))+row('Left for dividends',f(r.pool),'t')
 +'<h3>Paid to you</h3>'+row('Director’s salary',f(r.sal))+row('Dividends',f(r.div))+end};
const blank=msg=>{for(const i of['big','mon','wk','b1','b2'])$(i).textContent='£–';$('sum').textContent='Check the details below';$('dy').innerHTML=$('dm').innerHTML=$('bands').innerHTML=$('cb').innerHTML='';$('ceq').textContent=$('cv').textContent=$('bn').textContent='';$('note').textContent=msg;$('next').hidden=$('uk').hidden=true};
const heads=(r,t)=>{$('sum').textContent=t;$('big').textContent=$('b1').textContent=fmt(r.home);$('mon').textContent=$('b2').textContent=fmt(r.home/12);$('wk').textContent=fmt(r.home/52)};
const showBands=(B,other)=>{const mx=Math.max(...B.map(b=>b.tax),1);$('bn').textContent=other?'These bands include the tax on your other income.':'';
 $('bands').innerHTML=B.map(b=>`<div><p><b>${b.n} rate, ${+(b.r*100).toFixed(2)}%</b><b>${fmt(b.tax)}</b></p><i style="width:${b.tax/mx*100}%"></i><small>on ${whole(b.amt)} of your income</small></div>`).join('')||'<p>No Income Tax to pay on these figures.</p>'};
const april=(f,loan,what)=>{const Y=YEARS[now+1];$('next').hidden=!Y;if(!Y)return;const a=f(now),b=f(now+1),d=r2(b-a);
 $('nh').textContent=`What changes in April ${now+1}`;
 $('nx').textContent=d?`On the same ${what}, you would take home ${fmt(Math.abs(d))} ${d>0?'more':'less'} a year: ${fmt(b)}, up to 5 April ${now+2}.`:`On the same ${what}, your take-home pay would stay at ${fmt(b)} a year.`;
 $('nn').textContent=[Y.pending?.[home()],Y.loanNote?.[loan]].filter(Boolean).join(' ')};
const oddNote=c=>`Your code ${c.pre==='S'?'starts with S, which is for Scottish taxpayers':c.pre==='C'?'starts with C, which is for Welsh taxpayers':'has no S or C at the start, which means HMRC has you down as living in England or Northern Ireland'}. This result uses the rates for ${NAT[home()]}. Check that HMRC has your current address.`;
// The same pay in each nation. Nations with the same result share a bar.
const across=(f,what)=>{const h=home(),G=[];for(const n of['E','N','W','S']){const v=f(n),g=G.find(g=>g.v===v);g?g.n.push(n):G.push({v,n:[n]})}
 G.sort((a,b)=>b.v-a.v);$('uk').hidden=false;const me=G.find(g=>g.n.includes(h)),ot=G.find(g=>g.n.includes(h==='S'?'E':'S')),d=r2(ot.v-me.v),nm=(g,w)=>and(g.n.map(n=>NAT[n]),w);
 $('uv').textContent=d?`On the same ${what}, you would take home ${fmt(Math.abs(d))} a year ${d>0?'more':'less'} living in ${nm(ot,'or')} than in ${NAT[h]}.`:`On the same ${what}, you would take home the same wherever you live in the UK.`;
 $('ub').innerHTML=G.map(g=>`<div class="${g===me?'me':''}"><p><b>${nm(g,'and')}</b><b>${fmt(g.v)}</b></p><i style="width:${Math.max(0,g.v)/Math.max(G[0].v,1)*100}%"></i><small>${fmt(g.v/12)} a month</small></div>`).join('')};
const table=year=>{const f=(g,home)=>calc({year,gross:g,pension:0,how:'net',code:null,loan:'',pg:false,spa:false,home}).home;const S=[15000,20000,30000,40000,50000,60000,80000,100000,125000];
 $('tb').innerHTML=S.map(g=>{const a=f(g,'S'),b=f(g,'E'),d=Math.round(a-b);return`<tr><th scope="row">${whole(g)}</th><td>${whole(Math.round(a))}</td><td>${whole(Math.round(b))}</td><td><b>${d?(d>0?'+':'−')+whole(Math.abs(d)):'Same'}</b></td></tr>`}).join('');
 $('tn').textContent=`Take-home pay a year for ${lab(year)}, for an employee with the standard Personal Allowance and no pension or student loan.`+(['N','W'].every(n=>S.every(g=>f(g,n)===f(g,'E')))?' Northern Ireland and Wales have the same result as England.':'')};
function drawContract(mode,year,code,loan){
 let bad='';const get=(id,e,max=1e7)=>{const n=num($(id).value),m=isNaN(n)?'Enter a number, like 400.':n>max?`Enter ${whole(max).slice(1)} or less.`:'';if($(e))$(e).textContent=m;if(m)bad=bad||m;return n};
 const h=$('rtype').value==='h';$('ld').hidden=$('days').hidden=h;$('lh').hidden=$('hours').hidden=!h;
 const o={mode,home:home(),year,loan,code,pg:$('pg').checked,spa:$('spa').checked,rate:get('rate','er',1e5),units:h?get('hours','et',168):get('days','et',7),weeks:get('weeks','ew',52),cpen:get('cpen','ec2'),other:get('oth','eo')};
 const own=(ids)=>ids.forEach(([id,k,e,max,m])=>{if(m===mode)o[k]=get(id,e,max);else{const n=num($(id).value);o[k]=isNaN(n)||n>max?0:n}});
 own([['exp','exp','ex',1e7,'o'],['sal','sal','es',1e7,'o'],['split','split','ed',100,'o'],['fee','fee','ef',1e3,'i']]);
 if(code?.err)bad=code.err;else if(code&&'flat'in code){bad='Use a code with a number in it, such as '+sample(home())+', or leave it blank.';$('ec').textContent=bad}
 if(bad)return blank('Fix the highlighted detail to see your breakdown.');
 const r=contract(o);
 if(r.short)return blank(mode==='o'?'Your expenses, salary and pension come to more than your contract income. Lower one of them to see a result.':'Your umbrella fee and pension come to more than your contract income. Lower one of them to see a result.');
 heads(r,`Estimated for ${lab(year)} in ${NAT[home()]}, ${mode==='i'?'inside':'outside'} IR35, on ${whole(r.rev)} contract income`);
 $('dy').innerHTML=clist(r,1,mode);$('dm').innerHTML=clist(r,12,mode);showBands(r.bands,o.other>0);
 april(y=>contract({...o,year:y}).home,loan,'contract');across(n=>contract({...o,home:n}).home,'contract');
 const N=[`Tax, National Insurance and levies take ${fmt(r.taxes)} in all, ${r.rev?(r.taxes/r.rev*100).toFixed(1):0}% of your contract income.`];
 if(code?.odd)N.push(oddNote(code));if(r.allow<YEARS[year].pa&&!code)N.push('Your Personal Allowance is reduced because your total income is over £100,000.');
 if(mode==='o'&&o.split<100)N.push(`The other ${+(100-o.split).toFixed(2)}% of the dividends, ${fmt(r.pool-r.div)}, goes to other shareholders and is not in your take-home pay.`);
 if(mode==='o')N.push('Dividend tax is not taken off as you go. Set it aside for your Self Assessment bill.');
 $('note').textContent=N.join(' ');
 // comparison
 const sal=num($('csal').value),pc=num($('cpc').value);
 $('e1').textContent=isNaN(sal)||sal>1e7?'Enter a salary as a number, like 60,000.':'';$('e2').textContent=isNaN(pc)||pc>100?'Enter a number from 0 to 100.':'';
 if($('e1').textContent||$('e2').textContent){$('cb').innerHTML='';$('cv').textContent=$('ceq').textContent='';return}
 const J=job(o,sal,pc),alt=contract({...o,mode:mode==='i'?'o':'i'}),d=r2(r.home-J.home),nm={i:'Contractor, inside IR35',o:'Contractor, outside IR35'};
 $('cv').textContent=d?`${mode==='i'?'Inside':'Outside'} IR35, you would take home ${fmt(Math.abs(d))} ${d>0?'more':'less'} a year than an employee on ${whole(sal)}.`:`You would take home the same as an employee on ${whole(sal)}.`;
 const L=[[nm[mode],r.home,r.pension,1],[nm[mode==='i'?'o':'i'],alt.home,alt.pension,0,alt.short],['Employed on '+whole(sal),J.home,J.pension,0]].filter(x=>!x[4]),mx=Math.max(...L.map(x=>x[1]),1);
 $('cb').innerHTML=L.map(x=>`<div class="${x[3]?'me':''}"><p><b>${x[0]}</b><b>${fmt(x[1])}</b></p><i style="width:${Math.max(0,x[1])/mx*100}%"></i><small>${fmt(x[1]/12)} a month${x[2]?`, plus ${fmt(x[2])} a year into your pension`:''}</small></div>`).join('');
 const q=salaryFor(o,r.home,pc);$('ceq').textContent=`To take home the same as an employee, you would need a salary of about ${whole(Math.round(q/100)*100)}${pc?`, paying ${pc}% into a pension`:''}.`;
}
function draw(){
 const mode=$('mode').value;document.querySelectorAll('[data-m]').forEach(e=>e.hidden=!e.dataset.m.includes(mode));$('cmp').hidden=mode==='e';
 $('hm').textContent={e:'You have a job and are paid through PAYE.',i:'Taxed like an employee, usually through an umbrella company.',o:'Working through your own limited company.'}[mode];
 $('hc').textContent=mode==='o'?'Leave blank to use the standard Personal Allowance.':'On your payslip. Leave blank to use the standard Personal Allowance.';
 const gross=num($('gross').value),p=num($('pen').value),code=readCode($('code').value,home()),pc=$('unit').value==='pc',pension=r2(pc?gross*p/100:p),year=$('year').value,loan=$('loan').value;
 const eg=isNaN(gross)?'Enter your income as a number, like 32,000.':gross>1e8?'Enter a smaller amount.':'';
 const ep=isNaN(p)?'Enter a number, like 6.':!eg&&pension>gross?'Your pension contribution is more than your pay.':'';
 $('eg').textContent=eg;$('ep').textContent=ep;$('ec').textContent=code?.err||'';
 $('hl').textContent=YEARS[year].loanNote?.[loan]||'';
 $('hy').textContent=[YEARS[today]?'':`Rates for ${lab(today)} have not been added yet, so this uses ${lab(now)}.`,YEARS[year].pending?.[home()]].filter(Boolean).join(' ');
 table(year);$('code').placeholder='For example '+sample(home());
 $('src').innerHTML=keys.map(y=>`<a href="${home()!=='S'&&YEARS[y].srcUK||YEARS[y].src}">${lab(y)}</a>`).join(', ');
 if(mode!=='e')return drawContract(mode,year,code,loan);
 const bad=eg||ep||code?.err;
 if(bad)return blank('Fix the highlighted detail to see your breakdown.');
 const o={home:home(),year,gross,pension,how:$('how').value,code,loan,pg:$('pg').checked,spa:$('spa').checked},r=calc(o);
 heads(r,`Estimated for ${lab(year)} in ${NAT[home()]}, on ${whole(gross)} gross`);
 $('dy').innerHTML=list(r,1);$('dm').innerHTML=list(r,12);
 april(y=>calc({...o,year:y}).home,loan,'pay');if(code&&'flat'in code)$('uk').hidden=true;else across(n=>calc({...o,home:n}).home,'pay');
 const N=[];
 if(code?.odd)N.push(oddNote(code));
 if(code?.free>0)N.push(`Your code gives ${whole(code.free)} tax free. HMRC’s calculator shows ${whole(code.free-9)}, but its tax sum uses the extra £9.`);
 if(code&&'free'in code&&code.free>0&&gross-pension>100000)N.push('Above £100,000 your Personal Allowance shrinks. This result trusts your code; if it is out of date, you may owe more tax.');
 if(!code&&r.allow<YEARS[year].pa)N.push('Your Personal Allowance is reduced because your income after pension contributions is over £100,000.');
 if(r.capped)N.push('Tax is limited to half your pay, the most a K code can take.');
 $('note').textContent=N.join(' ');
 showBands(r.bands);
}
document.addEventListener('input',draw);document.addEventListener('change',draw);$('f').addEventListener('submit',e=>e.preventDefault());draw();
}
