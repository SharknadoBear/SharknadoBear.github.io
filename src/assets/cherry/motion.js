// Paused states always end at an integer shape. In-between geometry is visual only.
const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
const moves=new Map();
let animationFrame=0,playing='',timer=0,held=null,ready=false;
function animate(time){
 animationFrame=0;
 for(const [node,e] of moves){
  if(!node.isConnected){moves.delete(node);continue;}
  const t=Math.min(1,Math.max(0,(time-e.start)/e.ms));
  setFlowerFrame(node,t===1?e.to:e.from+(e.to-e.from)*ease(t),e.to);
  if(t>=1)moves.delete(node);
 }
 if(moves.size)animationFrame=requestAnimationFrame(animate);
}
function pose(node,k,ms=440){
 if(!node)return;
 const from=node.position;
 if(node.goal===k&&ms&&!noMotion.matches)return;
 node.goal=k;
 moves.delete(node);
 if(noMotion.matches||!ms||from==null||from<0||k<0||from===k){setFlowerFrame(node,k,k);return;}
 moves.set(node,{from,to:k,start:performance.now(),ms});
 if(!animationFrame)animationFrame=requestAnimationFrame(animate);
}
function finishMotion(){
 for(const [node,e] of moves)setFlowerFrame(node,e.to,e.to);
 moves.clear();
}
noMotion.addEventListener('change',finishMotion);
function pause(){
 clearTimeout(timer);
 playing='';
 $('playStages').textContent='▶ Stages';
 $('playStages').setAttribute('aria-pressed','false');
 $('playStages').setAttribute('aria-label','Play flowering stages');
 $('playSeason').textContent='▶';
 $('playSeason').title='Play the season';
 $('playSeason').setAttribute('aria-label','Play spring');
 $('playSeason').setAttribute('aria-pressed','false');
 finishMotion();
}
function entry(k){
 const f=run.sites[selected];
 if(!f?.stages)return null;
 let d=k===0?run.issue:k===7?(f.stages[5]?.[1]?plus(f.stages[5][1],7):null):f.stages[k-1]?.[1];
 if(!d||d<run.issue||d>plus(run.issue,Number($('timeline').max)))return null;
 return phase(f,d)===k?d:null;
}
function drawKey(){
 if($('guide').childElementCount)return;
 $('spray').innerHTML=spray();
 $('guide').innerHTML=stageNames.map((s,k)=>'<button type="button" aria-pressed="false" data-phase="'+k+'">'+blossom(k,44)+'<span>'+s+'</span></button>').join('');
 $('guide').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>hold(i));
 $('guide-icon').innerHTML=blossom(0,72);
}
function showGuide(ms=440){
 const site=sites.find(s=>s.site_id===selected),f=run.sites[selected];
 const actual=phase(f),stage=held??actual;
 const demo=playing==='guide'||(held!=null&&(!entry(held)||held!==actual));
 const secondary=playing==='guide'?'Stage animation':demo?'Stage preview':site?.name||'Stage guide';
 $('guideSource').textContent=secondary;
 $('stageName').textContent=stage<0?'Viewing site only':stageNames[stage];
 $('stageDate').textContent=demo?'Step '+(stage+1)+' of 8':fmt(view,true);
 $('resumeMap').hidden=held==null;
 $('stageHint').textContent=playing==='guide'?'Tap a stage to hold it. The map keeps its date.':
   demo?(entry(held)?'Stage preview. Tap the stage to see its date.':'Illustration only. No matching date in this run.'):
   held===7?'Shown one week after peak.':held!=null?'Stage held for '+fmt(view)+'.':
   playing==='season'?'Playing spring. Tap a stage to pause.':'Tap a stage to hold it. Dates follow the selected site.';
 $('guide').querySelectorAll('button').forEach((button,i)=>{
   button.setAttribute('aria-pressed',String(i===stage));
   const d=entry(i);
   button.setAttribute('aria-label',stageNames[i]+(d?', '+fmt(d,true):', preview only'));
   button.title=d?stageNames[i]+' · '+fmt(d):stageNames[i]+' · Preview only';
 });
 const face=$('guide-icon').querySelector('use');
 pose(face,stage,ms);
}
function hold(k){
 pause();held=k;
 const d=entry(k);
 if(d){
  $('timeline').value=between(run.issue,d);
  paint();
 }else showGuide();
}
function guidePlay(){
 if(playing==='guide'){pause();showGuide(0);return;}
 const start=held!=null&&held<7?held:0;
 pause();
 playing='guide';
 $('playStages').textContent='Ⅱ Pause';
 $('playStages').setAttribute('aria-label','Pause flowering stages');
 $('playStages').setAttribute('aria-pressed','true');
 function step(k){
  if(playing!=='guide')return;
  held=k;
  showGuide(k===start?0:730);
  timer=setTimeout(()=>{
   if(k===7){pause();showGuide(0);}
   else step(k+1);
  },k===start?680:1240);
 }
 step(start);
}
function seasonPlay(){
 if(playing==='season'){pause();showGuide(0);return;}
 pause();held=null;playing='season';
 const bar=$('timeline'),max=Number(bar.max);
 // Trim the long dormant lead when starting a preseason preview.
 const first=Math.max(0,Math.min(max,between(run.issue,run.year+'-02-01')));
 if(Number(bar.value)>=max||Number(bar.value)<first)bar.value=first;
 $('playSeason').setAttribute('aria-pressed','true');
 $('playSeason').setAttribute('aria-label','Pause spring');
 $('playSeason').title='Pause spring';
 $('playSeason').textContent='Ⅱ';
 function next(){
  if(playing!=='season')return;
  paint();
  if(Number(bar.value)>=max){pause();showGuide(0);return;}
  timer=setTimeout(()=>{
   bar.value=Math.min(max,Number(bar.value)+(noMotion.matches?3:1));
   next();
  },noMotion.matches?700:205);
 }
 next();
}
function onSite(){
 if(!ready)return;
 weatherLayer.showSelected();
 pause();held=null;
 showGuide();
 $('gotoPeak').disabled=!entry(6);
}
function paint(instant=false){
 const previous=view;
 view=plus(run.issue,Number($('timeline').value));
 $('viewDate').textContent=fmt(view,true);
 weatherLayer.update();
 $('timeline').setAttribute('aria-valuetext',fmt(view,true));
 drawKey();
 const ms=instant?0:playing==='season'?185:440;
 pins.each(function(s){
  const id=s.site_id,f=run.sites[id],k=phase(f),style=identity(s),o=$('compare').checked&&observed(id);
  if(!this.face){
   this.innerHTML='<circle r="18" fill="transparent"/><use class="flower-face"/>'+
    '<path class="obsBadge" d="M-11 -17l5 5-5 5-5-5Z" fill="#ffbb42" stroke="#533b30" stroke-width="1.3"/>'+
    '<g class="clusterNum"><circle cx="11" cy="10" r="8.25" fill="var(--deep)" stroke="white" stroke-width="1.2"/><text x="11" y="13.4" fill="white" text-anchor="middle" font-weight="700" font-size="10"></text></g>';
   this.face=this.querySelector('use');
   this.badge=this.querySelector('.obsBadge');
  }
  if(this.isSiteOnly!==(k<0)){
   this.isSiteOnly=k<0;
    this.face.setAttribute('transform','rotate('+(k<0?0:style.angle)+') scale('+(style.size/58)+')');
  }
  this.badge.style.display=o?'':'none';
  this.dataset.phase=k;
  pose(this.face,k,this.getAttribute('display')==='none'?0:ms);
 });
 locate();
 const site=sites.find(s=>s.site_id===selected);
 if(site){
  const el=$('detail'), y=el.scrollTop;
  const opened=[...el.querySelectorAll('.reading details')].map(e=>e.open);
  const oldPhase=phase(run.sites[selected],previous);
  renderDetail(site);
  weatherLayer.showSelected();
  el.querySelectorAll('.reading details').forEach((e,i)=>e.open=!!opened[i]);
  const face=el.querySelector('.readtop use');
  if(face&&ms){setFlowerFrame(face,oldPhase,phase(run.sites[selected]));pose(face,phase(run.sites[selected]),ms);}
  el.scrollTop=y;
 }
 showGuide(ms);
 const n=Object.values(run.sites).filter(f=>f.stages).length;
 const label={legacy:'Legacy replay · Tidal Basin only',hindcast:'Reconstructed forecast',outlook:'Preseason outlook',forecast:'Seven-day forecast + seasonal outlook'}[run.kind]||'Archived forecast';
 const stale=!replay&&LIVE.next&&new Date()>new Date(LIVE.next+'T17:00Z');
 $('forecastCaption').textContent=(stale?'Update overdue · ':'')+label+' · '+fmt(run.issue,true)+' · '+n+' sites';
 $('gotoPeak').disabled=!entry(6);
}
function setRun(){
 pause();held=null;
 run=replay?ARCHIVE[$('runChoice').value]:LIVE;
 $('timeline').max=Math.max(7,between(run.issue,run.year+'-06-30'));
 $('timeline').value=0;
 paint(true);
}
function setupMotion(){
 ready=true;
 $('timeline').oninput=()=>{pause();held=null;paint()};
 $('compare').onchange=()=>paint(true);
 $('gotoPeak').onclick=()=>hold(6);
 $('playStages').onclick=guidePlay;
 $('playSeason').onclick=seasonPlay;
 $('resumeMap').onclick=()=>{pause();held=null;showGuide()};
 window.addEventListener('resize',()=>locate());
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&playing){pause();showGuide(0);}
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){pause();held=null;showGuide(0);}
 });
}
