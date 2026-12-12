import sys,re
src,out=sys.argv[1],sys.argv[2]
h=open(src,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global h
    n=h.count(a)
    assert n==cnt,(a[:60],n)
    h=h.replace(a,b)
css=open('/home/user/edge/new.css').read()
js=open('/home/user/edge/new.js').read()
rep('</style>',css+'</style>')
rep("/* ---------- benchmark tasks (never trained) ---------- */",js+"\n/* ---------- benchmark tasks (never trained) ---------- */")
rep("rotate:{d:3400,cells:4},trail:{span:3}});","rotate:{d:3400,cells:4},trail:{span:3},track:{k:3,sp:.24},hunt:{lv:1},matrix:{tier:1,streak:0},search:{lv:1}});")
rep("const ROT=['switch','series','pairs','rotate','trail'];","const ROT=['switch','series','pairs','rotate','trail','track','hunt','matrix','search'];")
rep("const deepList=()=>['split','nback','flanker','switch','series','pairs','rotate','trail'];",
"""const lastPlayed=id=>{for(let i=S.sessions.length-1;i>=0;i--)if(S.sessions[i].games.some(r=>r.g===id))return i;return -1};
const deepList=()=>{const core=['split','nback','flanker'];const rest=ROT.filter(k=>!dailyList().includes(k));
  const pick=rest.map((k,i)=>({k,i,l:lastPlayed(k)})).sort((a,b)=>a.l-b.l||a.i-b.i).slice(0,4).map(x=>x.k);
  return [...core,dailyList()[3],...pick]};""")
rep("rotate:'Spatial reasoning',trail:'Spatial memory'};","rotate:'Spatial reasoning',trail:'Spatial memory',track:'Tracking',hunt:'Rule finding',matrix:'Abstract reasoning',search:'Visual search'};")
rep("case 'trail':v=(L.span-2)/7*100;break;",
"case 'trail':v=(L.span-2)/7*100;break;case 'track':v=((L.k-2)*100+100*Math.log(L.sp/.14)/Math.log(.55/.14))/4;break;case 'hunt':v=(L.lv-1)/5*100;break;case 'matrix':v=(L.tier-1)/4*100;break;case 'search':v=(L.lv-1)/9*100;break;")
rep("<div><b>${g.id==='trail'?","<div><b>${res.kv?res.kv[0]:g.id==='trail'?")
rep("<span>${g.id==='trail'?'longest trail'","<span>${res.kv?res.kv[1]:g.id==='trail'?'longest trail'")
rep("['all','✺','Full set','Play all 8 games',allP],","['all','✺','Full set',`Play all ${Object.keys(GAMES).length} games`,allP],")
rep("    ['rot','⟳','Shape shifter','Turn & Match at 6 blocks',S.levels.rotate.cells>=6],",
"""    ['rot','⟳','Shape shifter','Turn & Match at 6 blocks',S.levels.rotate.cells>=6],
    ['trk','◉','Eagle eye','Track 5 dots in Swarm Watch',S.levels.track.k>=5],
    ['hnt','⚑','Rule breaker','Rule Hunter level 5',S.levels.hunt.lv>=5],
    ['mtx','▣','Missing link','Missing Piece tier 5',S.levels.matrix.tier>=5],
    ['srh','⌕','Sharp scanner','Odd One Out 7×7 grid',S.levels.search.lv>=9],""")
rep('<div class="date">8 games · 8 skills</div>','<div class="date">${Object.keys(GAMES).length} games · ${Object.keys(GAMES).length} skills</div>')
rep('Deep session · all 8 games · ~18 min','Deep session · 8 games · ~18 min')
rep("<li><b>Eight skills</b>: speed, working memory, focus, flexibility, reasoning, word memory, spatial reasoning and spatial memory, rotated for variety.</li>",
"""<li><b>Twelve skills</b>: speed, working memory, focus, flexibility, reasoning, word memory, spatial reasoning, spatial memory, tracking, rule finding, abstract reasoning and visual search. Three core games every day, the fourth slot rotates, and deep sessions pick the games you've played least lately.</li>
    <li><b>Swarm Watch</b> is multiple-object tracking (Pylyshyn and Storm, 1988), the task behind NeuroTracker. Practice reliably improves tracking itself; one controlled study (Harris and colleagues, 2020) found a small gain on an n-back test but no carry-over to a real-world monitoring task.</li>
    <li><b>Rule Hunter</b> follows the Wisconsin Card Sorting Test, a standard clinical measure of set shifting. It counts how often you stick to a rule after it stops working.</li>
    <li><b>Missing Piece</b> uses the format of Raven's matrices. The answer options are built so that guessing the most common feature never works; only the rules do. Matrix practice makes you better at matrices, not smarter in general.</li>
    <li><b>Odd One Out</b> is the classic T-among-L search (Treisman's and Wolfe's work on attention). It shows your search cost in ms per item, which falls with practice.</li>""")
rep("""<div class="card sci"><h3>The bigger levers</h3>""",
"""<div class="card sci"><h3>What makes a brain-training app worth it</h3><ul>
    <li><b>Adaptive difficulty</b> near your limit, not fixed levels. Every Edge game adjusts trial by trial.</li>
    <li><b>Clear feedback on performance.</b> In a survey of older adults (Roque and Harrell, 2020) this was the feature people most wanted, followed by control over difficulty and new things to unlock.</li>
    <li><b>Variety</b> to stay engaged, without diluting the dose. Edge keeps three core games daily and rotates the rest.</li>
    <li><b>Honest claims.</b> In 2016 Lumosity's maker paid $2 million to settle FTC charges that it claimed, without proof, that its games delay dementia and boost school and work performance. Edge measures transfer with untrained benchmarks instead of promising it.</li></ul></div>
  <div class="card sci"><h3>The bigger levers</h3>""")
rep("""<li><a target="_blank" rel="noopener" href="https://pure.fujita-hu.ac.jp/en/publications/video-game-training-does-not-enhance-cognitive-ability-a-comprehe/">Sala et al., video game training meta-analysis</a></li>""",
"""<li><a target="_blank" rel="noopener" href="https://pure.fujita-hu.ac.jp/en/publications/video-game-training-does-not-enhance-cognitive-ability-a-comprehe/">Sala et al., video game training meta-analysis</a></li>
    <li><a target="_blank" rel="noopener" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7028766/">Harris et al., 3D multiple-object tracking training and transfer (2020)</a></li>
    <li><a target="_blank" rel="noopener" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7742787/">Roque and Harrell, what older adults want from cognitive training (2020)</a></li>""")
rep('<title>Edge — daily brain training</title>','<title>Edge — daily brain training</title>\n<meta name="claude:search" content="A daily 5 to 10 minute brain-training app with twelve adaptive mini games for speed, working memory, focus, flexibility, reasoning, tracking and visual search. Dark neon cards, a skill radar, streaks, benchmarks and progress charts. Similar to Lumosity or Elevate style cognitive training.">')
open(out,'w',encoding='utf-8').write(h)
print('ok',len(h))
