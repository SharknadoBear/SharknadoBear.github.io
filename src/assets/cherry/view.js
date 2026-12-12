const $=id=>document.getElementById(id);
const fmt=(iso,yr=false)=>iso?new Date(iso+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:yr?'numeric':undefined,timeZone:'UTC'}):'Open';
const plus=(d,n)=>new Date(+new Date(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const between=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
const DC='dc-tidal-basin';
const hash=id=>Array.from(id).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
const stageKeys=['green_buds','florets_visible','extension_of_florets','peduncle_elongation','puffy_white','peak_bloom'];
let replay=false,run=LIVE,view=LIVE.issue;
const reports=DATA.records.slice();
for(const o of LIVE.updates||[]){
 const i=reports.findIndex(r=>r.site_id===o.site_id&&r.date.slice(0,4)===o.date.slice(0,4)&&r.event===o.event);
 if(i<0)reports.push(o);else reports[i]={...reports[i],...o};
}
$('record-count').textContent=reports.length;
DATA.records=reports;
download('download-records','cherry-bloom-records.csv',csv(reports),'text/csv;charset=utf-8');
function observed(id){
 return reports.filter(r=>r.site_id===id&&r.date<=view&&r.date>=run.year+'-01-01').sort((a,b)=>b.date.localeCompare(a.date))[0];
}
function phase(f){
 if(!f?.stages)return -1;
 if(f.stages[5]?.[1]&&view>=plus(f.stages[5][1],7))return 7;
 return f.stages.reduce((k,d,i)=>d?.[1]&&d[1]<=view?i+1:k,0);
}
function identity(s){
 const h=hash(s.site_id);
 return {tone:h%6+(replay?6:0),angle:(h%49)-24,size:23+((h>>>8)%1100)/100};
}
function markInfo(s){
 const f=run.sites[s.site_id],k=phase(f);
 return (k<0?'Viewing site only':stageNames[k]+' · Peak '+fmt(f.stages[5][1]))+' · '+fmt(view);
}
function fieldNotes(s){
 const f=run.sites[s.site_id],st=phase(f),{tone,angle}=identity(s),o=observed(s.site_id);
 const obs=$('compare').checked&&o?'<div class="reported">◆ &nbsp;<a href="'+esc(o.source_url)+'" target="_blank" rel="noopener">Reported '+fmt(o.date)+'</a> · '+esc(pretty(o.event))+'<br><small>'+esc(o.taxon||'Yoshino')+' · '+esc(pretty(o.date_role))+'</small></div>':'';
 if(st<0)return '<div class="reading"><b>Viewing site only</b><p>'+esc(f?.reason||'No model run for this site and year.')+'</p>'+obs+weather(f)+'</div>';
 const peak=f.stages[5],local=s.site_id===DC;
 let label=local?'Tidal Basin · Yoshino':(f.family==='mixed'?'Regional proxy · mixed or uncertain':'Regional proxy · '+f.family);
 return '<div class="reading"><div class="readtop">'+jewel(st,tone,69,angle)+'<div><small>'+fmt(view,true)+' · Estimated</small><strong>'+stageNames[st]+'</strong></div></div>'+
 '<div class="readpeak"><span>'+(f.known?.[5]?'Observed peak':'Estimated peak')+'</span><b>'+fmt(peak[1],true)+'</b></div>'+
 (f.known?.[5]?'':'<div class="band">80% range &nbsp; '+fmt(peak[0])+' – '+fmt(peak[2])+'</div>')+
 '<p class="meta">'+label+'<br>'+(local?'Locally tested':'Exploratory · uncalibrated range')+' · '+(run.kind==='legacy'?'Legacy HRRR run':fmt(f.issued)+' issue')+'</p>'+
 (f.p7!=null?'<p class="odds"><b>'+f.p7+'%</b> chance of peak during '+fmt(f.issued)+' – '+fmt(plus(f.issued,6))+'</p>':'')+
 obs+'<details><summary>Six flowering stages</summary>'+f.stages.map((q,i)=>'<div class="step">'+jewel(i+1,tone,24)+'<span>'+stageNames[i+1]+'</span><b>'+(q?fmt(q[1]):'—')+(f.known?.[i]?' ◆':'')+'</b></div>').join('')+'</details>'+weather(f)+'</div>';
}
function weather(f){
 if(!f?.temperature)return '';
 return '<details><summary>Seven-day weather · °C</summary><p class="meta">06 UTC run · '+(f.tz==='Pacific/Honolulu'?'GEFS only':'HRRR through hour 48, then GEFS')+'<br>Local days · median low / high</p>'+f.temperature.map(([l,h],i)=>'<div class="step"><span>'+fmt(plus(f.issued,i))+'</span><b>'+l.toFixed(1)+'° / '+h.toFixed(1)+'°</b></div>').join('')+'<p class="meta">Station '+esc(f.station)+' · '+f.km+' km away'+(f.imputedDays?' · '+f.imputedDays+' recent days estimated':'')+'</p></details>';
}
function locate(){
 // Cluster in projected space. Preserve exact coordinates and the selected site.
 const buckets=new Map(),factor=Math.min(2.1,Math.max(1,780/$('map').getBoundingClientRect().width)),cell=29*factor/scale;
 const allowed=new Set(visible.map(d=>d.site_id));
 const priority=[...visible].sort((a,b)=>Number(b.site_id===selected)-Number(a.site_id===selected));
 for(const d of priority){
   const [x,y]=projection([d.longitude,d.latitude]);
   let key=d.site_id;
   if(scale<60){
    for(const a of buckets.values()){
     const [u,v]=projection([a[0].longitude,a[0].latitude]);
     if(Math.hypot(u-x,v-y)<cell){key=a[0].site_id;break;}
    }
   }
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(d);
 }
 const heads=new Map([...buckets.values()].map(a=>[a[0].site_id,a]));
 pins.attr('display',d=>allowed.has(d.site_id)&&heads.has(d.site_id)?null:'none')
 .attr('transform',d=>'translate('+projection([d.longitude,d.latitude])+') scale('+(factor/scale)+')')
 .each(function(d){
   const g=heads.get(d.site_id);d.cluster=g||[];
   if(!g)return;
   const t=this.querySelector('text');
   if(!this.querySelector('.clusterNum'))return;
   t.textContent=g.length>1?g.length:'';
   this.querySelector('.clusterNum').style.display=g.length>1?'':'none';
   this.setAttribute('aria-label',d.name+' · '+markInfo(d)+(g.length>1?' · '+g.length+' sites, zoom in':''));
 });
}
function choose(d){
 if(d.cluster.length>1){const a=d.cluster;select(d.site_id);fitPoints(a);}
 else select(d.site_id);
}
function paint(){
 view=plus(run.issue,Number($('timeline').value));
 $('viewDate').textContent=fmt(view,true);
 $('timeline').setAttribute('aria-valuetext',fmt(view,true));
 const color=replay?6:0;
 $('spray').innerHTML=spray(color);
 $('guide').innerHTML=stageNames.map((s,i)=>'<div>'+jewel(i,color+[1,3,4,2,0,3,1,4][i],44)+'<span>'+s+'</span></div>').join('');
 pins.each(function(s){
  const id=s.site_id,f=run.sites[id],i=phase(f),m=identity(s),o=$('compare').checked&&observed(id);
  const stamp=i<0?'noModel':'j'+m.tone+'s'+i;
  this.innerHTML='<circle r="17" fill="transparent"/><use class="metal" href="#'+stamp+'" transform="rotate('+m.angle+') scale('+(m.size/58)+')"/>'+
    (o?'<path d="M-12 -16l5 5-5 5-5-5Z" fill="#dda42e" stroke="#553418" stroke-width="1.4"/>':'')+
    '<g class="clusterNum"><circle cx="11" cy="10" r="8.3" fill="var(--deep)" stroke="white" stroke-width="1.3"/><text x="11" y="13.4" fill="white" text-anchor="middle" font-weight="700" font-size="10"></text></g>';
 });
 locate();
 renderDetail(sites.find(s=>s.site_id===selected));
 const n=Object.values(run.sites).filter(f=>f.stages).length;
 const label={legacy:'Legacy replay · Tidal Basin only',hindcast:'Reconstructed forecast',outlook:'Preseason outlook · historical spring weather',forecast:'Seven-day forecast + seasonal outlook'}[run.kind]||'Archived forecast';
 const stale=!replay&&LIVE.next&&new Date()>new Date(LIVE.next+'T17:00Z');
 $('forecastCaption').textContent=(stale?'Update overdue · last verified data · ':'')+label+' · '+fmt(run.issue,true)+' · '+n+' projections';
 $('gotoPeak').disabled=!run.sites[selected]?.stages?.[5]?.[1];
}
function setRun(){
 run=replay?ARCHIVE[$('runChoice').value]:LIVE;
 $('timeline').max=Math.max(7,between(run.issue,run.year+'-06-30'));
 $('timeline').value=0;
 paint();
}
function setYear(){
 $('runChoice').replaceChildren();
 for(const [k,b] of Object.entries(ARCHIVE).filter(([,b])=>b.year===Number($('springYear').value)).sort((a,b)=>a[1].issue.localeCompare(b[1].issue))){
  $('runChoice').add(new Option(fmt(b.issue)+' · '+({legacy:'Legacy',hindcast:'HRRR + GEFS'}[b.kind]||'As issued'),k));
 }
 setRun();
}
function mode(b){
 replay=b;
 document.body.classList.toggle('history',b);
 $('yearWrap').hidden=$('runWrap').hidden=!b;
 $('now').setAttribute('aria-pressed',String(!b));
 $('past').setAttribute('aria-pressed',String(b));
 if(b)setYear();else setRun();
}
function report(){
 const key=stageKeys[$('metricStage').selectedIndex],md=$('metricDate').value;
 const cells=SCORES.filter(r=>r[1]===md&&r[2]===key);
 $('metrics').innerHTML=cells.map(([m,_a,_b,n,mae,rmse,bias,cov,width])=>'<tr class="'+(m==='HRRR + GEFS'?'winner':'')+'"><td>'+m+'</td><td>'+n+'</td><td><b>'+mae.toFixed(2)+'</b></td><td>'+rmse+'</td><td>'+bias+'</td><td>'+cov+'%</td><td>'+width+'</td></tr>').join('')||'<tr><td colspan="7">This stage had already occurred for all test years.</td></tr>';
 const w=cells.find(r=>r[0]==='HRRR + GEFS'),o=cells.find(r=>r[0]==='Observed future weather'),early=cells.find(r=>r[0]==='Observed days 1–2'),tail=cells.find(r=>r[0]==='Observed after day 7');
 $('scoreStory').textContent=w?'For '+w[3]+' Tidal Basin forecasts in 2021–26, the mean absolute error was '+w[4]+' days. With actual temperatures for just the first two days it was '+early[4]+' days. With actual weather beyond day seven it was '+tail[4]+' days, and with all future weather known it was '+o[4]+' days. The effects can overlap.':'Only future stages are scored.';
}
function setup(){
 [...new Set(Object.values(ARCHIVE).map(r=>r.year))].sort((a,b)=>b-a).forEach(y=>$('springYear').add(new Option(y,y)));
 $('now').onclick=()=>mode(false);$('past').onclick=()=>mode(true);
 $('springYear').onchange=setYear;$('runChoice').onchange=setRun;
 $('timeline').oninput=paint;$('compare').onchange=paint;
 $('gotoPeak').onclick=()=>{const d=run.sites[selected]?.stages?.[5]?.[1];if(d){$('timeline').value=between(run.issue,d);paint();}};
 stageNames.slice(1,7).forEach(s=>$('metricStage').add(new Option(s,s)));
 $('metricStage').selectedIndex=5;
 $('metricStage').onchange=$('metricDate').onchange=report;
 report();mode(false);
}
