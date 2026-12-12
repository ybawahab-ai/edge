
/* ===== v4 games (Dec 2026): Swarm Watch, Rule Hunter, Missing Piece, Odd One Out ===== */

/* Swarm Watch — multiple object tracking */
async function gameTrack(ctx){
  const {stage,controls,run}=ctx;const L=S.levels.track;
  const W=Math.max(240,Math.min(stage.clientWidth-8,stage.clientHeight-8,400));const dpr=Math.min(3,devicePixelRatio||1);
  stage.innerHTML=`<div class="mot" style="width:${W}px;height:${W}px"><canvas width="${Math.round(W*dpr)}" height="${Math.round(W*dpr)}" style="width:${W}px;height:${W}px"></canvas></div>`;
  const cv=$('canvas',stage),g=cv.getContext('2d');g.scale(dpr,dpr);
  const css=getComputedStyle(document.documentElement);const TC=(css.getPropertyValue('--track')||'#F0ABFC').trim();
  const r=W*.042;const t0=run.now(),DUR=95000;const log=[];
  let dots=[];
  const place=n=>{const a=[];let guard=0;while(a.length<n&&guard++<5000){const x=r*1.6+Math.random()*(W-r*3.2),y=r*1.6+Math.random()*(W-r*3.2);
    if(a.every(d=>Math.hypot(d.x-x,d.y-y)>r*3.2)){const th=Math.random()*Math.PI*2;a.push({x,y,th})}}return a};
  const draw=(mode,sel=[],tg=new Set())=>{
    g.clearRect(0,0,W,W);
    dots.forEach((d,i)=>{const isT=tg.has(i),isS=sel.includes(i);
      g.beginPath();g.arc(d.x,d.y,r,0,Math.PI*2);
      let fill='#8D99AE',glow=0,stroke=null;
      if(mode==='cue'&&isT){fill=TC;glow=18}
      if(mode==='pick'&&isS){fill='#E9EEF6';stroke=TC}
      if(mode==='reveal'){if(isT&&isS){fill='#4ADE80';glow=12}else if(isS){fill='#FF6B6B'}else if(isT){fill='#8D99AE';stroke='#4ADE80'}}
      g.shadowBlur=glow;g.shadowColor=fill;g.fillStyle=fill;g.fill();g.shadowBlur=0;
      if(stroke){g.lineWidth=4;g.strokeStyle=stroke;g.beginPath();g.arc(d.x,d.y,r+4,0,Math.PI*2);g.stroke()}});
  };
  const step=(dt,sp)=>{const v=sp*W;
    dots.forEach(d=>{d.th+=(Math.random()-.5)*.35;d.x+=Math.cos(d.th)*v*dt;d.y+=Math.sin(d.th)*v*dt;
      if(d.x<r){d.x=r;d.th=Math.PI-d.th}if(d.x>W-r){d.x=W-r;d.th=Math.PI-d.th}
      if(d.y<r){d.y=r;d.th=-d.th}if(d.y>W-r){d.y=W-r;d.th=-d.th}});
    for(let i=0;i<dots.length;i++)for(let j=i+1;j<dots.length;j++){const a=dots[i],b=dots[j],dx=b.x-a.x,dy=b.y-a.y,q=Math.hypot(dx,dy);
      if(q<r*2.3&&q>0){const t=a.th;a.th=b.th;b.th=t;const push=(r*2.3-q)/2,ux=dx/q,uy=dy/q;a.x-=ux*push;a.y-=uy*push;b.x+=ux*push;b.y+=uy*push}}
  };
  const animate=(ms,sp)=>new Promise((res,rej)=>{let left=ms,last=performance.now(),raf;
    const ab=()=>{cancelAnimationFrame(raf);rej(new Error('abort'))};run.on(ab);
    const f=()=>{const now=performance.now();const dt=Math.min((now-last)/1000,.05);last=now;
      if(!run.paused){left-=dt*1000;step(dt,sp);draw('move')}
      if(left<=0){run.off(ab);res()}else raf=requestAnimationFrame(f)};
    raf=requestAnimationFrame(f)});
  const pick=k=>new Promise((res,rej)=>{const sel=[];
    const fin=v=>{cv.removeEventListener('pointerdown',ph);run.off(ab);if(v==='abort')rej(new Error('abort'));else res(sel)};
    const ab=()=>fin('abort');
    const ph=e=>{e.preventDefault();if(run.paused)return;const rc=cv.getBoundingClientRect();const x=(e.clientX-rc.left)/rc.width*W,y=(e.clientY-rc.top)/rc.height*W;
      let best=-1,bd=1e9;dots.forEach((d,i)=>{const q=Math.hypot(d.x-x,d.y-y);if(q<bd){bd=q;best=i}});
      if(best<0||bd>r*2.6)return;const j=sel.indexOf(best);if(j>=0)sel.splice(j,1);else sel.push(best);
      beep(620,.03,'sine',.02);vib(6);draw('pick',sel);const q=$('#tq');if(q)q.textContent=`Tap the ${k} you tracked · ${sel.length}/${k}`;
      if(sel.length>=k)fin()};
    cv.addEventListener('pointerdown',ph);run.on(ab)});
  while(run.now()-t0<DUR){
    ctx.setProgress((run.now()-t0)/DUR);
    const k=L.k,n=k*2+2;dots=place(n);const tg=new Set(shuffle([...Array(n).keys()]).slice(0,k));
    controls.innerHTML=`<div class="q" style="color:var(--gc)">Remember the ${k} glowing dots</div><div style="height:76px"></div>`;
    draw('cue',[],tg);await run.wait(2200);
    controls.innerHTML='<div class="q mu">Follow them…</div><div style="height:76px"></div>';
    await animate(5200+rand(1600),L.sp);
    controls.innerHTML=`<div class="q" id="tq">Tap the ${k} you tracked · 0/${k}</div><div class="note" style="text-align:center;min-height:54px">Tap a dot again to unselect it.</div>`;
    draw('pick');
    const sel=await pick(k);
    const hits=sel.filter(i=>tg.has(i)).length,perfect=hits===k;
    log.push({k,hits,perfect,sp:L.sp});draw('reveal',sel,tg);
    if(perfect){goodFx();L.sp=Math.min(.62,L.sp*1.1);
      if(L.sp>=.55&&L.k<5){L.k++;L.sp=.26;ctx.toast(`Level up: track ${L.k} dots`)}}
    else{badFx();L.sp=Math.max(.14,L.sp*.88);
      if(L.sp<=.16&&L.k>2&&log.slice(-2).every(x=>!x.perfect)){L.k--;L.sp=.42;ctx.toast(`Easing off: ${L.k} dots`)}}
    controls.innerHTML=`<div class="q ${perfect?'okc':'noc'}">${perfect?'All found':`${hits} of ${k} found`}</div><div style="height:76px"></div>`;
    ctx.setLevel();await run.wait(perfect?1000:1800);
  }
  const tot=log.reduce((a,x)=>a+x.k,0),hit=log.reduce((a,x)=>a+x.hits,0),pf=log.filter(x=>x.perfect).length;
  return {acc:hit/Math.max(1,tot),score:levelPct('track',true),kv:[`${pf}/${log.length}`,'perfect rounds'],extra:{k:L.k,sp:+L.sp.toFixed(3),rounds:log.length,perfect:pf,hit,tot},
    insight:`You kept hold of <b>${hit} of ${tot}</b> target dots across ${log.length} rounds. Tip: soften your gaze on the middle of the box and watch the targets as one stretching shape, not dot by dot.`};
}

/* Rule Hunter — set shifting, in the style of the Wisconsin card sort */
const HC=['#FF6B6B','#4DA3FF','#3DDC84','#FFD43B'];
function huntShape(s,x,y,R,c){
  if(s===0)return `<circle cx="${x}" cy="${y}" r="${R}" fill="${c}"/>`;
  if(s===1)return `<polygon points="${x},${y-R} ${x+R*.95},${y+R*.75} ${x-R*.95},${y+R*.75}" fill="${c}"/>`;
  if(s===2){let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?R*.45:R*1.05;p+=`${(x+q*Math.cos(a)).toFixed(1)},${(y+q*Math.sin(a)).toFixed(1)} `}return `<polygon points="${p}" fill="${c}"/>`}
  const w=R*.42;return `<path d="M${x-w} ${y-R}h${2*w}v${R-w}h${R-w}v${2*w}h${-(R-w)}v${R-w}h${-2*w}v${-(R-w)}h${-(R-w)}v${-2*w}h${R-w}z" fill="${c}"/>`;
}
function huntCard(c,s,n){
  const P={1:[[50,50]],2:[[50,28],[50,72]],3:[[50,20],[50,50],[50,80]],4:[[29,29],[71,29],[29,71],[71,71]]}[n];
  const R=n===1?20:n===2?15:n===3?11.5:14;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${P.map(([x,y])=>huntShape(s,x,y,R,HC[c])).join('')}</svg>`;
}
const HUNT_LV=[null,{need:6,d:0},{need:5,d:0},{need:4,d:0},{need:4,d:4000},{need:3,d:3200},{need:3,d:2500}];
async function gameHunt(ctx){
  const {stage,controls,run}=ctx;const L=S.levels.hunt;
  stage.innerHTML=`<div class="hunt"><div class="h-refs">${[0,1,2,3].map(i=>`<button class="h-ref" data-k="${i}">${huntCard(i,i,i+1)}</button>`).join('')}</div>
    <div class="h-arrow">↑ match it to one of these</div><div class="h-cur"></div><div class="h-dots"></div></div>`;
  const cur=$('.h-cur',stage),refs=[...stage.querySelectorAll('.h-ref')],hd=$('.h-dots',stage);
  controls.innerHTML='<div class="q" id="hq"></div><div style="height:76px"></div>';const hq=$('#hq');
  const t0=run.now(),DUR=100000;const log=[];
  let rule=rand(3),prev=null,streak=0,cats=0,pts=0,catErr=0,afterSwitch=false,toFind=0;const finds=[];let persev=0;
  const dots=()=>{hd.innerHTML=`${'<i class="on"></i>'.repeat(cats)}<span>${cats} rule${cats===1?'':'s'} cracked</span>`};dots();
  while(run.now()-t0<DUR){
    ctx.setProgress((run.now()-t0)/DUR);
    const p=shuffle([0,1,2,3]).slice(0,3);const card={c:p[0],s:p[1],n:p[2]+1};
    const want=rule===0?card.c:rule===1?card.s:card.n-1;
    cur.innerHTML=huntCard(card.c,card.s,card.n);cur.classList.remove('pop');void cur.offsetWidth;cur.classList.add('pop');
    const lv=HUNT_LV[L.lv];
    const rr=await waitTap(stage,lv.d||0,run,{'1':'0','2':'1','3':'2','4':'3'});
    const pickI=rr.k===null?-1:+rr.k;const ok=pickI===want;
    const pv=prev!==null&&afterSwitch&&pickI>=0&&pickI===(prev===0?card.c:prev===1?card.s:card.n-1);
    if(pv)persev++;
    log.push({ok,rt:rr.k!==null?rr.rt:null,pv});if(afterSwitch)toFind++;
    if(pickI>=0)refs[pickI].classList.add(ok?'ok':'no');
    if(ok){beep(760,.05,'sine',.03);vib(6);hq.textContent='Right';hq.className='q okc';streak++;if(afterSwitch){afterSwitch=false;finds.push(toFind)}}
    else{badFx();hq.textContent=rr.k===null?'Too slow':'Wrong';hq.className='q noc';streak=0;catErr++}
    if(streak>=lv.need){
      cats++;pts+=L.lv;dots();
      if(catErr<=2&&L.lv<6){L.lv++;ctx.toast(`Level ${L.lv}: ${HUNT_LV[L.lv].need} in a row${HUNT_LV[L.lv].d?`, ${HUNT_LV[L.lv].d/1000}s each`:''}`)}
      else if(catErr>=6&&L.lv>1){L.lv--}
      ctx.setLevel();
      prev=rule;rule=(rule+1+rand(2))%3;streak=0;catErr=0;afterSwitch=true;toFind=0;
    }
    await run.wait(ok?420:700);refs.forEach(b=>b.classList.remove('ok','no'));hq.textContent='';hq.className='q';
  }
  if(cats===0&&L.lv>1&&log.length>=12&&log.filter(x=>x.ok).length/log.length<.6)L.lv--;
  const avgFind=finds.length?+(mean(finds)).toFixed(1):null;
  return {acc:log.filter(x=>x.ok).length/Math.max(1,log.length),rt:r0(mean(log.filter(x=>x.ok&&x.rt).map(x=>x.rt))),score:pts,kv:[String(cats),'rules cracked'],
    extra:{cats,persev,avgFind,trials:log.length,lv:L.lv},
    insight:`You cracked <b>${cats} rule${cats===1?'':'s'}</b>.${avgFind!=null?` After a silent switch you needed about <b>${avgFind} cards</b> to find the new rule.`:''}${persev?` ${persev} time${persev===1?'':'s'} you stuck with the old rule after it stopped working; that's the habit this game trains you out of.`:''} Tip: after a "Wrong" that breaks a run, test a different feature on the very next card.`};
}

/* Missing Piece — matrix reasoning */
const MX_COL=['#7CF2C6','#FF8FA3','#FFD166'];
function mxShape(s,x,y,R,c,f){
  const st=f?`fill="none" stroke="${c}" stroke-width="3.2"`:`fill="${c}"`;
  if(s===0)return `<circle cx="${x}" cy="${y}" r="${R}" ${st}/>`;
  if(s===1)return `<rect x="${x-R*.86}" y="${y-R*.86}" width="${R*1.72}" height="${R*1.72}" rx="2" ${st}/>`;
  if(s===2)return `<polygon points="${x},${y-R} ${x+R*.98},${y+R*.78} ${x-R*.98},${y+R*.78}" ${st} stroke-linejoin="round"/>`;
  return `<polygon points="${x},${y-R*1.1} ${x+R*.85},${y} ${x},${y+R*1.1} ${x-R*.85},${y}" ${st}/>`;
}
function mxCell(a){
  const P={1:[[50,50]],2:[[29,50],[71,50]],3:[[50,27],[27,71],[73,71]]}[a.n];
  const R=(a.n===1?[15,21,28]:[10,14,18])[a.sz];
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${P.map(([x,y])=>mxShape(a.sh,x,y,R,MX_COL[a.co],a.fi)).join('')}</svg>`;
}
const MX_ATTR={sh:4,n:3,co:3,fi:2,sz:3};
function genMatrix(tier){
  const nv=Math.min(4,tier);const can=shuffle(['sh','n','co','sz','fi']);
  const varying=can.filter(k=>k!=='fi'||tier>=4).slice(0,nv);
  const rules={};
  for(const k of Object.keys(MX_ATTR)){
    const V=MX_ATTR[k];
    if(!varying.includes(k)){const v=rand(V)+(k==='n'?1:0);rules[k]=()=>v;continue}
    if(k==='fi'){const base=rand(2);rules[k]=(r,c)=>(base+r+c)%2;continue}
    const ordered=k==='n'||k==='sz';
    const useProg=ordered&&(tier<3?true:Math.random()<.5);
    if(useProg){const dir=tier>=5&&Math.random()<.5?-1:1;rules[k]=(r,c)=>{const v=dir>0?c:2-c;return v+(k==='n'?1:0)};continue}
    const vals=shuffle([...Array(V).keys()]).slice(0,3);const sh=Math.random()<.5?1:2;
    rules[k]=(r,c)=>vals[(c+r*sh)%3]+(k==='n'?1:0);
  }
  const cell=(r,c)=>{const o={};for(const k in rules)o[k]=rules[k](r,c);return o};
  const M=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)M.push(cell(r,c));
  const A=M[8];
  const alt=(k,v)=>{const lo=k==='n'?1:0,hi=lo+MX_ATTR[k]-1;let w;do{w=lo+rand(hi-lo+1)}while(w===v);return w};
  const pool=shuffle(Object.keys(MX_ATTR));const x=varying[rand(varying.length)];const y=pool.find(k=>k!==x);
  const xv=alt(x,A[x]),yv=alt(y,A[y]);
  const D1=Object.assign({},A,{[x]:xv}),D2=Object.assign({},A,{[y]:yv}),D3=Object.assign({},A,{[x]:xv,[y]:yv});
  return {M,A,opts:shuffle([A,D1,D2,D3]),varying};
}
async function gameMatrix(ctx){
  const {stage,controls,run}=ctx;const L=S.levels.matrix;
  const t0=run.now(),DUR=120000;let pts=0,n=0,ok=0,ws=0;const rts=[];
  const same=(a,b)=>Object.keys(MX_ATTR).every(k=>a[k]===b[k]);
  while(run.now()-t0<DUR){
    ctx.setProgress((run.now()-t0)/DUR);
    const G=genMatrix(L.tier);
    const side=Math.max(180,Math.min(stage.clientWidth-8,stage.clientHeight-8,330));
    stage.innerHTML=`<div class="mx" style="width:${side}px;height:${side}px">${G.M.map((a,i)=>i===8?'<div class="mx-c mx-q">?</div>':`<div class="mx-c">${mxCell(a)}</div>`).join('')}</div>`;
    controls.innerHTML=`<div class="q mu">Which piece completes the grid?</div><div class="mx-opts">${G.opts.map((a,i)=>`<button class="big mx-o" data-k="${i}">${mxCell(a)}</button>`).join('')}</div>`;
    const r=await waitTap(controls,45000,run,{'1':'0','2':'1','3':'2','4':'3'});n++;
    const good=r.k!==null&&same(G.opts[+r.k],G.A);
    const btns=[...controls.querySelectorAll('.mx-o')];btns.forEach((b,i)=>{if(same(G.opts[i],G.A))b.classList.add('ok');else if(r.k!==null&&+r.k===i)b.classList.add('no')});
    const q=$('.mx-q',stage);q.classList.add(good?'ok':'no');q.innerHTML=mxCell(G.A);
    if(good){ok++;pts+=L.tier;rts.push(r.rt);goodFx();ws=0;if(++L.streak>=2){L.streak=0;if(L.tier<5){L.tier++;ctx.toast(`Tier ${L.tier}: ${Math.min(4,L.tier)} features change`)}}}
    else{badFx();L.streak=0;if(++ws>=2&&L.tier>1){L.tier--;ws=0;ctx.toast(`Back to tier ${L.tier}`)}}
    controls.querySelector('.q').textContent=good?'Correct':r.k===null?'Time\'s up':'Not quite. Check each feature along the rows.';controls.querySelector('.q').className='q '+(good?'okc':'noc');
    ctx.setLevel();await run.wait(good?900:2200);
  }
  return {acc:ok/Math.max(1,n),score:pts,kv:[String(pts),'points'],extra:{items:n,correct:ok,tier:L.tier,rt:r0(mean(rts))},
    insight:`${ok} of ${n} grids solved, worth <b>${pts} points</b> (harder tiers score more). Tip: take one feature at a time (number, shape, color, size, fill) and ask what it does along each row.`};
}

/* Odd One Out — visual search (T among L) */
function tlGlyph(isT,rot){
  const p=isT?'M18 22h64M50 22v60':'M28 18v62h52';
  return `<svg viewBox="0 0 100 100" style="transform:rotate(${rot}deg)" aria-hidden="true"><path d="${p}" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
async function gameSearch(ctx){
  const {stage,controls,run}=ctx;const L=S.levels.search;
  const t0=run.now(),DUR=85000;const log=[];let up=0,best=0;
  controls.innerHTML='<div class="q" id="oq"></div><div class="note" style="text-align:center;min-height:54px">Find the <b style="color:var(--gc)">T</b> hiding among the Ls and tap it.</div>';const oq=$('#oq');
  while(run.now()-t0<DUR){
    ctx.setProgress((run.now()-t0)/DUR);
    const side=3+Math.floor((L.lv-1)/2),all=L.lv%2===0,N=side*side,ti=rand(N);
    const rots=all?[0,90,180,270]:[0,180];
    const W=Math.max(200,Math.min(stage.clientWidth-8,stage.clientHeight-8,360));
    stage.innerHTML=`<div class="srch" style="width:${W}px;height:${W}px;grid-template-columns:repeat(${side},1fr)">${[...Array(N)].map((_,i)=>{const j=()=>(Math.random()*16-8).toFixed(0);
      return `<button class="s-it" data-k="${i}" style="padding:${Math.round(W/side*.16)}px"><span style="transform:translate(${j()}%,${j()}%)">${tlGlyph(i===ti,rots[rand(rots.length)])}</span></button>`}).join('')}</div>`;
    const grid=stage.firstElementChild;
    const r=await waitTap(grid,9000,run);
    const ok=r.k!==null&&+r.k===ti;
    grid.children[ti].classList.add('hit');if(r.k!==null&&!ok)grid.children[+r.k].classList.add('miss');
    log.push({ok,rt:ok?r.rt:null,N,lv:L.lv});
    if(ok){beep(760,.05,'sine',.03);vib(6);best=Math.max(best,L.lv);oq.textContent=`${(r.rt/1000).toFixed(2)} s`;oq.className='q okc';
      if(++up>=2){up=0;if(L.lv<10){L.lv++;if(L.lv%2===1)ctx.toast(`Bigger grid: ${3+Math.floor((L.lv-1)/2)}×${3+Math.floor((L.lv-1)/2)}`);else ctx.toast('Now the letters turn every way')}}}
    else{badFx();up=0;oq.textContent=r.k===null?'Time\'s up. It was here.':'That one was an L';oq.className='q noc';if(L.lv>1)L.lv--}
    ctx.setLevel();await run.wait(ok?450:1500);oq.textContent='';oq.className='q';
  }
  const okr=log.filter(x=>x.ok);let slope=null;
  if(new Set(okr.map(x=>x.N)).size>=2&&okr.length>=4){const xs=okr.map(x=>x.N),ys=okr.map(x=>x.rt),mx=mean(xs),my=mean(ys);let sxy=0,sxx=0;xs.forEach((x,i)=>{sxy+=(x-mx)*(ys[i]-my);sxx+=(x-mx)**2});if(sxx)slope=Math.round(sxy/sxx)}
  return {acc:okr.length/Math.max(1,log.length),rt:r0(mean(okr.map(x=>x.rt))),score:best||1,extra:{best,lv:L.lv,found:okr.length,trials:log.length,slope},
    insight:`Found ${okr.length} of ${log.length}.${slope!=null&&slope>0?` Your search cost about <b>${slope} ms per extra letter</b> on the grid; that number drops as scanning gets more efficient.`:''} Tip: sweep row by row like reading, rather than jumping around.`};
}

Object.assign(GAMES,{
  track:{id:'track',name:'Swarm Watch',icon:'◉',color:'var(--track)',trains:'Sustained attention · tracking',
    how:['Some dots glow for 2 seconds. Remember which ones.','Then all the dots look the same and start moving.','When they stop, tap the ones that glowed.','Get them all and the dots speed up. Faster still, and you track one more.'],
    label:()=>{const L=S.levels.track;return `${L.k} dots · speed ${Math.round(L.sp*100)}`},run:gameTrack},
  hunt:{id:'hunt',name:'Rule Hunter',icon:'⚑',color:'var(--hunt)',trains:'Rule finding · mental flexibility',
    how:['Four cards sit at the top. A new card appears in the middle.','Tap the top card it goes with. It could match by color, shape or number, and nobody tells you which.','You only hear Right or Wrong. Use that to work out the rule.','After a run of right answers the rule changes without warning. Notice, and hunt for the new one.'],
    label:()=>{const l=HUNT_LV[S.levels.hunt.lv];return `Level ${S.levels.hunt.lv} of 6${l.d?` · ${(l.d/1000).toFixed(1)} s`:''}`},run:gameHunt},
  matrix:{id:'matrix',name:'Missing Piece',icon:'▣',color:'var(--matrix)',trains:'Abstract reasoning · patterns',
    how:['A 3×3 grid of pictures has one piece missing.','Each feature (number, shape, color, size, fill) follows its own rule along the rows.','Pick the piece that fits every rule.','Two right in a row unlocks a harder tier with more features changing.'],
    label:()=>`Tier ${S.levels.matrix.tier} of 5`,run:gameMatrix},
  search:{id:'search',name:'Odd One Out',icon:'⌕',color:'var(--search)',trains:'Visual search · scanning',
    how:['A grid fills with Ls. One of them is a T.','Find the T and tap it, as fast as you can.','Two quick finds in a row and the grid grows or the letters start turning.','A miss makes it a little easier. You have 9 seconds per grid.'],
    label:()=>{const l=S.levels.search.lv,s=3+Math.floor((l-1)/2);return `${s}×${s} grid${l%2===0?' · turned':''}`},run:gameSearch},
});
