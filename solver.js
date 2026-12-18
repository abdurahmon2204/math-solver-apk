'use strict';
const FN={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,ln:Math.log,log:Math.log10,sqrt:Math.sqrt,exp:Math.exp,abs:Math.abs};
const KW=[...Object.keys(FN),'pi','x','y','e'];
const G=v=>String(+Number(v).toPrecision(7));
function F(v){
  if(!isFinite(v))return v>0?'∞':v<0?'-∞':'aniqmas';
  if(Math.abs(v-Math.round(v))<1e-9)return String(Math.round(v)||0);
  for(let d=2;d<=60;d++){const p=v*d;if(Math.abs(p-Math.round(p))<1e-9)return Math.round(p)+'/'+d+' (≈'+(+v.toFixed(6))+')'}
  return G(v);
}
/* ---------- matn tayyorlash ---------- */
function norm(s){
  return s.replace(/[×·⋅]/g,'*').replace(/[−–—]/g,'-').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3')
    .replace(/√\s*\(/g,'sqrt(').replace(/√\s*([a-z0-9.]+)/gi,'sqrt($1)').replace(/π/g,'pi')
    .replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/=>/g,'>=').replace(/=</g,'<=').replace(/\*\*/g,'^');
}
function okw(w){while(w){const k=KW.find(n=>w.startsWith(n));if(!k)return false;w=w.slice(k.length)}return true}
function clean(s){return s.replace(/[a-z]{2,}/g,w=>okw(w)?w:' ').replace(/[^0-9a-z+\-*/^()=<>.\s]/g,' ').replace(/\s+/g,' ').trim()}
/* ---------- tokenizer va parser ---------- */
function tok(s){
  const t=[],names=Object.keys(FN);let i=0;
  while(i<s.length){
    const c=s[i];if(c===' '){i++;continue}
    const m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
    if(m){t.push({k:'n',v:parseFloat(m[1])});i+=m[1].length;continue}
    if(/[a-z]/.test(c)){
      const f=names.find(n=>s.startsWith(n,i));
      if(f){t.push({k:'f',v:f});i+=f.length}
      else if(s.startsWith('pi',i)){t.push({k:'n',v:Math.PI,c:1});i+=2}
      else if(c==='e'){t.push({k:'n',v:Math.E,c:1});i++}
      else{t.push({k:'v',v:c});i++}
      continue;
    }
    if('+-*/^()'.includes(c)){t.push({k:'o',v:c});i++;continue}
    throw new Error('Tushunarsiz belgi: '+c);
  }
  const o=[];
  for(let j=0;j<t.length;j++){
    const p=t[j-1],q=t[j];
    if(p&&(p.k==='n'||p.k==='v'||(p.k==='o'&&p.v===')'))&&(q.k==='n'||q.k==='v'||q.k==='f'||(q.k==='o'&&q.v==='('))&&!(p.k==='n'&&q.k==='n'&&!p.c&&!q.c))o.push({k:'o',v:'*'});
    o.push(q);
  }
  return o;
}
function parse(s){
  const t=tok(s);let i=0;
  const isO=v=>t[i]&&t[i].k==='o'&&t[i].v===v,nx=()=>t[i++];
  function ex(){let l=tm();while(isO('+')||isO('-')){const o=nx().v;l={t:'b',o,l,r:tm()}}return l}
  function tm(){let l=un();while(isO('*')||isO('/')){const o=nx().v;l={t:'b',o,l,r:un()}}return l}
  function un(){if(isO('-')){nx();return{t:'u',a:un()}}if(isO('+')){nx();return un()}return pw()}
  function pw(){const b=at();if(isO('^')){nx();return{t:'b',o:'^',l:b,r:un()}}return b}
  function at(){
    const k=nx();if(!k)throw new Error('Ifoda tugallanmagan');
    if(k.k==='n')return{t:'n',v:k.v};
    if(k.k==='v')return{t:'v',n:k.v};
    if(k.k==='f'){let a;if(isO('(')){nx();a=ex();if(!isO(')'))throw new Error('")" yetishmaydi');nx()}else a=pw();return{t:'f',n:k.v,a}}
    if(k.k==='o'&&k.v==='('){const e=ex();if(!isO(')'))throw new Error('")" yetishmaydi');nx();return e}
    throw new Error('Ifodani tushunib bo‘lmadi');
  }
  const r=ex();if(i<t.length)throw new Error('Ifodani tushunib bo‘lmadi');return r;
}
function ev(a,e){
  switch(a.t){
    case'n':return a.v;
    case'v':return e[a.n]===undefined?NaN:e[a.n];
    case'u':return -ev(a.a,e);
    case'f':return FN[a.n](ev(a.a,e));
    case'b':{const l=ev(a.l,e),r=ev(a.r,e);return a.o==='+'?l+r:a.o==='-'?l-r:a.o==='*'?l*r:a.o==='/'?l/r:Math.pow(l,r)}
  }
}
const hasV=(a,n)=>JSON.stringify(a).includes('"n":"'+n+'"');
/* ---------- ko‘phad ---------- */
const padd=(a,b)=>{const n=Math.max(a.length,b.length),r=[];for(let i=0;i<n;i++)r[i]=(a[i]||0)+(b[i]||0);return r};
const pmul=(a,b)=>{const r=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>{r[i+j]+=x*y}));return r};
function trim(p){p=p.slice();while(p.length>1&&Math.abs(p[p.length-1])<1e-12)p.pop();return p}
function poly(a){
  switch(a.t){
    case'n':return[a.v];
    case'v':return a.n==='x'?[0,1]:null;
    case'u':{const p=poly(a.a);return p&&p.map(c=>-c)}
    case'f':return null;
    case'b':{
      const l=poly(a.l),r=poly(a.r);if(!l||!r)return null;
      if(a.o==='+')return padd(l,r);
      if(a.o==='-')return padd(l,r.map(c=>-c));
      if(a.o==='*')return pmul(l,r);
      if(a.o==='/'){if(trim(r).length>1)return null;return l.map(c=>c/r[0])}
      const rr=trim(r);if(rr.length>1||!Number.isInteger(rr[0])||rr[0]<0||rr[0]>12)return null;
      let p=[1];for(let i=0;i<rr[0];i++)p=pmul(p,l);return p;
    }
  }
}
function pstr(p){
  const t=[];
  for(let i=p.length-1;i>=0;i--){const c=p[i];if(Math.abs(c)<1e-12)continue;const a=Math.abs(c);let s=(i&&Math.abs(a-1)<1e-12)?'':G(a);if(i)s+='x'+(i>1?'^'+i:'');t.push((c<0?'-':'+')+s)}
  if(!t.length)return'0';
  return t.map((s,k)=>k?s[0]+' '+s.slice(1):(s[0]==='+'?s.slice(1):s)).join(' ');
}
/* ---------- ifodani chiqarish va soddalashtirish ---------- */
function str(a,p=0){
  let s,q;
  switch(a.t){
    case'n':s=G(a.v);q=a.v<0?1:5;break;
    case'v':s=a.n;q=5;break;
    case'u':s='-'+str(a.a,3);q=3;break;
    case'f':s=a.n+'('+str(a.a)+')';q=5;break;
    case'b':{
      const o=a.o;q={'+':1,'-':1,'*':2,'/':2,'^':4}[o];
      s=str(a.l,o==='^'?5:q)+(o==='*'?'·':o==='^'?'^':' '+o+' ')+str(a.r,(o==='-'||o==='/')?q+1:o==='^'?5:q);
    }
  }
  return q<p?'('+s+')':s;
}
const N=v=>({t:'n',v});
function simp(a){
  if(a.t==='u'){const x=simp(a.a);return x.t==='n'?N(-x.v):x.t==='u'?x.a:{t:'u',a:x}}
  if(a.t==='f')return{t:'f',n:a.n,a:simp(a.a)};
  if(a.t!=='b')return a;
  const l=simp(a.l),r=simp(a.r),o=a.o,n=x=>x.t==='n';
  if(n(l)&&n(r)){const v=ev({t:'b',o,l,r},{});if(isFinite(v))return N(v)}
  if(o==='+'){if(n(l)&&l.v===0)return r;if(n(r)&&r.v===0)return l}
  if(o==='-'){if(n(r)&&r.v===0)return l;if(n(l)&&l.v===0)return simp({t:'u',a:r})}
  if(o==='*'){
    if((n(l)&&l.v===0)||(n(r)&&r.v===0))return N(0);
    if(n(l)&&l.v===1)return r;if(n(r)&&r.v===1)return l;
    if(n(l)&&l.v===-1)return simp({t:'u',a:r});if(n(r)&&r.v===-1)return simp({t:'u',a:l});
    if(n(r)&&!n(l))return simp({t:'b',o:'*',l:r,r:l});
    if(n(l)&&r.t==='b'&&r.o==='*'&&n(r.l))return simp({t:'b',o:'*',l:N(l.v*r.l.v),r:r.r});
  }
  if(o==='/'){if(n(r)&&r.v===1)return l;if(n(l)&&l.v===0)return N(0)}
  if(o==='^'){if(n(r)&&r.v===1)return l;if(n(r)&&r.v===0)return N(1)}
  return{t:'b',o,l,r};
}
function d(a){
  const B=(o,l,r)=>({t:'b',o,l,r}),one=N(1),Fn=(n,x)=>({t:'f',n,a:x});
  switch(a.t){
    case'n':return N(0);
    case'v':return N(a.n==='x'?1:0);
    case'u':return{t:'u',a:d(a.a)};
    case'b':{
      const{l,r,o}=a;
      if(o==='+'||o==='-')return B(o,d(l),d(r));
      if(o==='*')return B('+',B('*',d(l),r),B('*',l,d(r)));
      if(o==='/')return B('/',B('-',B('*',d(l),r),B('*',l,d(r))),B('^',r,N(2)));
      const hl=hasV(l,'x'),hr=hasV(r,'x');
      if(!hr)return B('*',B('*',r,B('^',l,B('-',r,one))),d(l));
      if(!hl)return B('*',B('*',a,Fn('ln',l)),d(r));
      return B('*',a,d(B('*',r,Fn('ln',l))));
    }
    case'f':{
      const g=d(a.a),u=a.a;let h;
      switch(a.n){
        case'sin':h=Fn('cos',u);break;
        case'cos':h={t:'u',a:Fn('sin',u)};break;
        case'tan':h=B('/',one,B('^',Fn('cos',u),N(2)));break;
        case'exp':h=a;break;
        case'ln':h=B('/',one,u);break;
        case'log':h=B('/',one,B('*',u,N(Math.LN10)));break;
        case'sqrt':h=B('/',one,B('*',N(2),a));break;
        case'abs':h=B('/',u,a);break;
        case'atan':h=B('/',one,B('+',one,B('^',u,N(2))));break;
        case'asin':h=B('/',one,Fn('sqrt',B('-',one,B('^',u,N(2)))));break;
        case'acos':h={t:'u',a:B('/',one,Fn('sqrt',B('-',one,B('^',u,N(2)))))};break;
      }
      return B('*',h,g);
    }
  }
}
/* ---------- sonli ildiz qidirish ---------- */
const snap=v=>Math.abs(v)<1e-9?0:Math.abs(v-Math.round(v))<1e-8?Math.round(v):v;
function roots(f,a,b,n=8000){
  const r=[],h=(b-a)/n;let xp=NaN,yp=NaN,x0=a,y0=f(a);
  const add=v=>{v=snap(v);if(!r.some(q=>Math.abs(q-v)<1e-6))r.push(v)};
  for(let i=1;i<=n;i++){
    const x1=a+h*i,y1=f(x1);
    if(isFinite(y0)&&isFinite(y1)){
      if(y0===0)add(x0);
      else if(y0*y1<0){
        let lo=x0,hi=x1,fl=y0;
        for(let k=0;k<100;k++){const m=(lo+hi)/2,fm=f(m);if(fl*fm<=0)hi=m;else{lo=m;fl=fm}}
        const m=(lo+hi)/2;if(Math.abs(f(m))<1e-5)add(m);
      }else if(isFinite(yp)&&Math.abs(y0)<=Math.abs(yp)&&Math.abs(y0)<=Math.abs(y1)&&y0*yp>0&&y0*y1>0){
        let lo=xp,hi=x1;
        for(let k=0;k<100;k++){const m1=lo+(hi-lo)/3,m2=hi-(hi-lo)/3;if(Math.abs(f(m1))<Math.abs(f(m2)))hi=m2;else lo=m1}
        const m=(lo+hi)/2;if(Math.abs(f(m))<1e-9)add(m);
      }
    }
    xp=x0;yp=y0;x0=x1;y0=y1;
  }
  return r.sort((p,q)=>p-q);
}
function rng(p){
  if(p&&p.length>1){const q=trim(p),an=Math.abs(q[q.length-1]);let m=0;for(let i=0;i<q.length-1;i++)m=Math.max(m,Math.abs(q[i])/an);const R=Math.min(1+m,1000);return[-R,R]}
  return[-10,10];
}
const sub=i=>'₁₂₃₄₅₆₇₈₉'[i]||String(i+1);
function xrange(pts,def){
  if(!pts.length)return def||[-10,10];
  let lo=Math.min(...pts.map(p=>p.x)),hi=Math.max(...pts.map(p=>p.x));
  const w=Math.max(hi-lo,4);return[Math.max(Math.min(lo-w*.6,-3),-200),Math.min(Math.max(hi+w*.6,3),200)];
}
/* ---------- tenglama ---------- */
function solveEq(L,R,txt){
  const S=[['Tenglama',txt.trim()]];
  const g=x=>ev(L,{x})-ev(R,{x});
  let p=poly({t:'b',o:'-',l:L,r:R}),rs=[],ans;
  const numeric=()=>{
    const[a,b]=rng(p);rs=roots(g,a,b);
    S.push(['Sonli usul',(p&&p.length>3?'Daraja '+(p.length-1)+' — formula murakkab, ':'')+'ildizlar bisektsiya usuli bilan ['+G(a)+'; '+G(b)+'] oralig‘ida topildi (taxminiy)']);
    ans=rs.length?rs.slice(0,10).map((r,i)=>'x'+(rs.length>1?sub(i):'')+' = '+F(r)).join(', ')+(rs.length>10?', …':''):'haqiqiy ildiz topilmadi';
    S.push(['Tekshiruv',rs.length?rs.slice(0,5).map(r=>'f('+G(r)+') ≈ '+G(g(r))).join('; ')+' ≈ 0 ✓':'f(x) ishorasi o‘zgarmaydi']);
  };
  if(p){
    p=trim(p);const n=p.length-1;
    S.push(['Hamma hadni chapga o‘tkazamiz','f(x) = '+pstr(p)+' = 0']);
    if(n===0){ans=Math.abs(p[0])<1e-12?'x — istalgan son (cheksiz ko‘p yechim)':'yechim yo‘q';S.push(['Xulosa',ans])}
    else if(n===1){
      const a=p[1],b=p[0],x=-b/a;rs=[x];
      S.push(['Chiziqli tenglama ax + b = 0','a = '+G(a)+', b = '+G(b)]);
      S.push(['Yechish','x = −b/a = '+G(-b)+'/'+G(a)+' = '+F(x)]);
      S.push(['Tekshiruv','f('+G(x)+') = '+G(g(x))+' ≈ 0 ✓']);
      ans='x = '+F(x);
    }else if(n===2){
      const[c,b,a]=p,D=b*b-4*a*c;
      S.push(['Kvadrat tenglama ax² + bx + c = 0','a = '+G(a)+', b = '+G(b)+', c = '+G(c)]);
      S.push(['Diskriminant','D = b² − 4ac = ('+G(b)+')² − 4·('+G(a)+')·('+G(c)+') = '+G(D)]);
      if(D>0){
        const sq=Math.sqrt(D),x1=(-b-sq)/(2*a),x2=(-b+sq)/(2*a);rs=[x1,x2].sort((u,v)=>u-v);
        const st=Number.isInteger(sq)?G(sq):'√'+G(D)+' ≈ '+G(sq);
        S.push(['D > 0 — ikkita haqiqiy ildiz','x = (−b ± √D) / 2a, √D = '+st]);
        S.push(['Birinchi ildiz','x₁ = ('+G(-b)+' − '+G(sq)+') / '+G(2*a)+' = '+F(rs[0])]);
        S.push(['Ikkinchi ildiz','x₂ = ('+G(-b)+' + '+G(sq)+') / '+G(2*a)+' = '+F(rs[1])]);
        S.push(['Tekshiruv (Viyet teoremasi)','x₁ + x₂ = '+F(x1+x2)+' = −b/a = '+F(-b/a)+';  x₁·x₂ = '+F(x1*x2)+' = c/a = '+F(c/a)]);
        ans='x₁ = '+F(rs[0])+', x₂ = '+F(rs[1]);
      }else if(Math.abs(D)<1e-12){
        const x=-b/(2*a);rs=[x];
        S.push(['D = 0 — bitta (karrali) ildiz','x = −b / 2a = '+G(-b)+' / '+G(2*a)+' = '+F(x)]);
        ans='x = '+F(x);
      }else{
        const re=-b/(2*a),im=Math.sqrt(-D)/(2*Math.abs(a));
        S.push(['D < 0 — haqiqiy ildiz yo‘q','Kompleks ildizlar: x = '+G(re)+' ± '+G(im)+'i']);
        ans='Haqiqiy ildiz yo‘q (kompleks: '+G(re)+' ± '+G(im)+'i)';
      }
      S.push(['Parabola uchi','x₀ = −b/2a = '+F(-b/(2*a))+', y₀ = '+F(g(-b/(2*a)))]);
    }else numeric();
  }else{S.push(['Funksiya','f(x) = '+str(simp({t:'b',o:'-',l:L,r:R}))+' = 0']);numeric()}
  const Rs=simp(R),single=Rs.t==='n'&&Rs.v===0;
  const plots=single?[{f:g,label:'y = '+str(simp(L))}]:[{f:x=>ev(L,{x}),label:'y = '+str(simp(L))},{f:x=>ev(R,{x}),label:'y = '+str(Rs)}];
  const pts=rs.slice(0,12).map(r=>({x:r,y:single?0:ev(L,{x:r}),label:'x = '+G(r)}));
  return{title:'Tenglama yechimi',steps:S,answer:ans,plots,pts,xr:xrange(pts)};
}
/* ---------- tengsizlik ---------- */
function solveIneq(L,op,R,txt){
  const S=[['Tengsizlik',txt.trim()]];
  const g=x=>ev(L,{x})-ev(R,{x});
  const p=poly({t:'b',o:'-',l:L,r:R}),inc=op.includes('=');
  S.push(['Hamma hadni chapga o‘tkazamiz','f(x) '+op.replace('>=','≥').replace('<=','≤')+' 0,  f(x) = '+(p?pstr(trim(p)):str(simp({t:'b',o:'-',l:L,r:R})))]);
  const[a,b]=rng(p),rs=roots(g,a,b);
  S.push(['f(x) = 0 ildizlari (kritik nuqtalar)',rs.length?rs.map(r=>'x = '+F(r)).join(', '):'ildiz yo‘q']);
  const bp=[-Infinity,...rs,Infinity],tv=[];
  for(let i=0;i<bp.length-1;i++){
    const u=bp[i],v=bp[i+1],m=(u===-Infinity&&v===Infinity)?0:u===-Infinity?v-1:v===Infinity?u+1:(u+v)/2,val=g(m);
    tv.push({a:u,b:v,m,val,ok:op[0]==='>'?val>0:val<0});
  }
  const nm=x=>x===-Infinity?'-∞':x===Infinity?'∞':F(x);
  S.push(['Oraliqlarni tekshiramiz',tv.map(t=>'('+nm(t.a)+'; '+nm(t.b)+'):  f('+G(t.m)+') = '+G(t.val)+(t.val>0?' > 0':t.val<0?' < 0':' = 0')+(t.ok?'  ✓':'  ✗')).join('\n')]);
  let segs=tv.filter(t=>t.ok).map(t=>({a:t.a,b:t.b}));
  for(let i=0;i<segs.length-1;i++)if(inc&&segs[i].b===segs[i+1].a){segs[i].b=segs[i+1].b;segs.splice(i+1,1);i--}
  segs.forEach(s=>{s.ai=inc&&isFinite(s.a);s.bi=inc&&isFinite(s.b)});
  if(inc)rs.forEach(r=>{if(!segs.some(s=>r>=s.a-1e-9&&r<=s.b+1e-9))segs.push({a:r,b:r,iso:1})});
  segs.sort((u,v)=>u.a-v.a);
  let ans;
  if(!segs.length)ans='yechim yo‘q';
  else if(segs.length===1&&segs[0].a===-Infinity&&segs[0].b===Infinity)ans='x ∈ (−∞; ∞) — barcha haqiqiy sonlar';
  else ans='x ∈ '+segs.map(s=>s.iso?'{'+F(s.a)+'}':(s.ai?'[':'(')+nm(s.a)+'; '+nm(s.b)+(s.bi?']':')')).join(' ∪ ');
  S.push(['Xulosa',ans]);
  const pts=rs.slice(0,12).map(r=>({x:r,y:0,label:'x = '+G(r)}));
  return{title:'Tengsizlik yechimi',steps:S,answer:ans,plots:[{f:g,label:'y = '+str(simp({t:'b',o:'-',l:L,r:R}))}],pts,xr:xrange(pts)};
}
/* ---------- chiziqli sistema ---------- */
function lin(L,R){
  const g=(x,y)=>ev(L,{x,y})-ev(R,{x,y}),k=g(0,0),a=g(1,0)-k,b=g(0,1)-k;
  if(!isFinite(k+a+b)||Math.abs(g(2,3)-(2*a+3*b+k))>1e-8||Math.abs(g(-1.5,.5)-(-1.5*a+.5*b+k))>1e-8)return null;
  return{a,b,c:-k};
}
function lstr(a,b){
  const t=[];[[a,'x'],[b,'y']].forEach(([c,v])=>{if(Math.abs(c)<1e-12)return;const s=Math.abs(Math.abs(c)-1)<1e-12?'':G(Math.abs(c));t.push((c<0?'-':'+')+s+v)});
  return t.length?t.map((s,k)=>k?s[0]+' '+s.slice(1):(s[0]==='+'?s.slice(1):s)).join(' '):'0';
}
function lineplot(e){return Math.abs(e.b)>1e-12?{f:x=>(e.c-e.a*x)/e.b,label:lstr(e.a,e.b)+' = '+G(e.c)}:{v:e.c/e.a,label:lstr(e.a,e.b)+' = '+G(e.c)}}
function system(parts){
  const eqs=parts.map(p=>{
    const m=p.match(/^(.*?)=(.*)$/);if(!m)throw new Error('Sistemada har bir tenglamada "=" bo‘lishi kerak');
    const co=lin(parse(m[1]),parse(m[2]));if(!co)throw new Error('Hozircha faqat chiziqli sistemalar (x va y) yechiladi');return co;
  });
  if(eqs.length!==2)throw new Error('Hozircha 2 ta tenglamali sistema yechiladi');
  const[e1,e2]=eqs,S=[['Sistema',lstr(e1.a,e1.b)+' = '+G(e1.c)+'\n'+lstr(e2.a,e2.b)+' = '+G(e2.c)]];
  const D=e1.a*e2.b-e2.a*e1.b;
  S.push(['Kramer usuli: determinant','D = a₁b₂ − a₂b₁ = ('+G(e1.a)+')·('+G(e2.b)+') − ('+G(e2.a)+')·('+G(e1.b)+') = '+G(D)]);
  let ans,pts=[];
  if(Math.abs(D)<1e-12){
    const same=Math.abs(e1.a*e2.c-e2.a*e1.c)<1e-9&&Math.abs(e1.b*e2.c-e2.b*e1.c)<1e-9;
    ans=same?'Cheksiz ko‘p yechim (tenglamalar bir xil to‘g‘ri chiziq)':'Yechim yo‘q (to‘g‘ri chiziqlar parallel)';
    S.push(['D = 0',ans]);
  }else{
    const Dx=e1.c*e2.b-e2.c*e1.b,Dy=e1.a*e2.c-e2.a*e1.c,x=Dx/D,y=Dy/D;
    S.push(['Dₓ va Dᵧ','Dₓ = c₁b₂ − c₂b₁ = '+G(Dx)+',  Dᵧ = a₁c₂ − a₂c₁ = '+G(Dy)]);
    S.push(['Ildizlar','x = Dₓ/D = '+F(x)+',  y = Dᵧ/D = '+F(y)]);
    S.push(['Tekshiruv','1) '+G(e1.a)+'·'+G(x)+' + '+G(e1.b)+'·'+G(y)+' = '+G(e1.a*x+e1.b*y)+' = '+G(e1.c)+' ✓\n2) '+G(e2.a)+'·'+G(x)+' + '+G(e2.b)+'·'+G(y)+' = '+G(e2.a*x+e2.b*y)+' = '+G(e2.c)+' ✓']);
    ans='x = '+F(x)+', y = '+F(y);pts=[{x,y,label:'('+G(x)+'; '+G(y)+')'}];
  }
  const w=pts.length?Math.max(5,Math.abs(pts[0].x)*1.5+3):10,cx=pts.length?pts[0].x:0;
  return{title:'Sistema yechimi',steps:S,answer:ans,plots:[lineplot(e1),lineplot(e2)],pts,xr:[cx-w,cx+w]};
}
function oneLine(L,R,txt){
  const e=lin(L,R);if(!e)throw new Error('Ikki o‘zgaruvchili murakkab tenglama hozircha qo‘llanmaydi');
  const S=[['Tenglama',txt.trim()],['Ko‘rinishi',lstr(e.a,e.b)+' = '+G(e.c)]];let ans;
  if(Math.abs(e.b)>1e-12){ans='y = '+pstr(trim([e.c/e.b,-e.a/e.b]));S.push(['y ni ifodalaymiz',ans])}else{ans='x = '+F(e.c/e.a);S.push(['Natija',ans])}
  return{title:'To‘g‘ri chiziq',steps:S,answer:ans,plots:[lineplot(e)],pts:[],xr:[-10,10]};
}
/* ---------- funksiya / hosila / hisoblash ---------- */
function analyze(A,deriv,txt){
  if(!hasV(A,'x')&&!hasV(A,'y')){
    const v=ev(A,{});if(!isFinite(v))throw new Error('Hisoblab bo‘lmadi');
    return{title:'Hisoblash',steps:[['Ifoda',txt.trim()],['Soddalashtirish',str(simp(A))],['Natija',F(v)]],answer:F(v),plots:[],pts:[]};
  }
  if(hasV(A,'y'))throw new Error('Bir o‘zgaruvchili ifoda (x) kiriting');
  const f=x=>ev(A,{x}),p=poly(A),S=[['Funksiya','y = '+str(simp(A))]];
  const[a,b]=rng(p),zs=roots(f,a,b);
  S.push(['Nollar (y = 0)',zs.length?zs.map(r=>'x = '+F(r)).join(', '):'haqiqiy nol topilmadi']);
  const f0=f(0);if(isFinite(f0))S.push(['Y o‘qi bilan kesishish','f(0) = '+F(f0)]);
  const dA=simp(d(A)),g=x=>ev(dA,{x});
  S.push(['Hosila (yig‘indi, ko‘paytma, daraja va murakkab funksiya qoidalari)','f′(x) = '+str(dA)]);
  const cr=roots(g,a,b),pts=zs.slice(0,6).map(r=>({x:r,y:0,label:'x = '+G(r)}));
  const lines=cr.slice(0,6).map(c=>{
    const gl=g(c-1e-3),gr=g(c+1e-3),ty=gl<0&&gr>0?'minimum':gl>0&&gr<0?'maksimum':'ekstremum emas';
    if(ty!=='ekstremum emas')pts.push({x:c,y:f(c),label:ty+' ('+G(c)+'; '+G(f(c))+')'});
    return'x = '+F(c)+', f = '+F(f(c))+' — '+ty;
  });
  S.push(['Kritik nuqtalar (f′ = 0)',lines.length?lines.join('\n'):'kritik nuqta yo‘q']);
  const plots=[{f,label:'y = '+str(simp(A))}];if(deriv)plots.push({f:g,label:'y′ = '+str(dA)});
  const ans=deriv?'f′(x) = '+str(dA):'Nollar: '+(zs.length?zs.map(r=>F(r)).join('; '):'yo‘q')+'. f(0) = '+F(f0);
  return{title:deriv?'Hosila va grafik':'Funksiya tahlili',steps:S,answer:ans,plots,pts,xr:xrange(pts)};
}
/* ---------- asosiy kirish ---------- */
function solve(raw){
  raw=String(raw||'');
  if(/∫|integral/i.test(raw))throw new Error('Integral offlayn yechuvchida hozircha yo‘q. Tenglama, tengsizlik, sistema, hosila va grafik ishlaydi.');
  const deriv=/hosila|d\s*\/\s*dx|derivativ|′|'/i.test(raw);
  let s=norm(raw.toLowerCase());
  const eqc=(s.match(/=/g)||[]).length;
  if(eqc<2)s=s.replace(/,/g,'.');
  let parts=s.split(eqc>=2?/\bva\b|\band\b|;|,|\n/:/\bva\b|\band\b|;|\n/).map(clean).filter(x=>/[0-9xy]/.test(x));
  if(!parts.length)throw new Error('Misol topilmadi. Masalan: x^2 - 5x + 6 = 0');
  if(parts.length>=2)return system(parts);
  const t=parts[0],m=t.match(/^(.*?)(>=|<=|>|<|=)(.*)$/);
  if(!m)return analyze(parse(t),deriv,t);
  const l=m[1].trim(),op=m[2],r=m[3].trim();
  if(!l||!r)throw new Error('Tenglamaning ikkala tomoni kerak');
  if(op==='='){
    if(/^(y|f\s*\(\s*x\s*\)|f)$/.test(l))return analyze(parse(r),deriv,r);
    if(/y/.test(t))return oneLine(parse(l),parse(r),t);
    return solveEq(parse(l),parse(r),t);
  }
  return solveIneq(parse(l),op,parse(r),t);
}
if(typeof module!=='undefined')module.exports={solve,F,G};
