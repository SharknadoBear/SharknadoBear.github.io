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
function phase(f,day=view){
 if(!f?.stages)return -1;
 if(f.stages[5]?.[1]&&day>=plus(f.stages[5][1],7))return 7;
 return f.stages.reduce((k,d,i)=>d?.[1]&&d[1]<=day?i+1:k,0);
}
function identity(s){
 const h=hash(s.site_id);
 return {angle:(h%21)-10,size:28+((h>>>8)%900)/100};
}
function markInfo(s){
 const f=run.sites[s.site_id],k=phase(f);
 return (k<0?'Viewing site only':stageNames[k]+' · Peak '+fmt(f.stages[5][1]))+' · '+fmt(view);
}
function fieldNotes(s){
 const f=run.sites[s.site_id],st=phase(f),{angle}=identity(s),o=observed(s.site_id);
 const temp='<div id="temperature-here" hidden></div>';
 const obs=$('compare').checked&&o?'<div class="reported">◆ &nbsp;<a href="'+esc(o.source_url)+'" target="_blank" rel="noopener">Reported '+fmt(o.date)+'</a> · '+esc(pretty(o.event))+'<br><small>'+esc(o.taxon||'Yoshino')+' · '+esc(pretty(o.date_role))+'</small></div>':'';
 if(st<0)return temp+'<div class="reading"><b>Viewing site only</b><p>'+esc(f?.reason||'No model run for this site and year.')+'</p>'+obs+weather(f)+'</div>';
 const peak=f.stages[5],local=s.site_id===DC;
 let label=local?'Tidal Basin · Yoshino':(f.family==='mixed'?'Regional proxy · mixed or uncertain':'Regional proxy · '+f.family);
 return temp+'<div class="reading"><div class="readtop">'+blossom(st,69,angle)+'<div><small>'+fmt(view,true)+' · Estimated</small><strong>'+stageNames[st]+'</strong></div></div>'+
 '<div class="readpeak"><span>'+(f.known?.[5]?'Observed peak':'Estimated peak')+'</span><b>'+fmt(peak[1],true)+'</b></div>'+
 (f.known?.[5]?'':'<div class="band">80% range &nbsp; '+fmt(peak[0])+' – '+fmt(peak[2])+'</div>')+
 '<p class="meta">'+label+'<br>'+(local?'Locally tested':'Exploratory · uncalibrated range')+' · '+(run.kind==='legacy'?'Legacy HRRR run':fmt(f.issued)+' issue')+'</p>'+
 (f.p7!=null?'<p class="odds"><b>'+f.p7+'%</b> chance of peak during '+fmt(f.issued)+' – '+fmt(plus(f.issued,6))+'</p>':'')+
 obs+'<details><summary>Six flowering stages</summary>'+f.stages.map((q,i)=>'<div class="step">'+blossom(i+1,24)+'<span>'+stageNames[i+1]+'</span><b>'+(q?fmt(q[1]):'—')+(f.known?.[i]?' ◆':'')+'</b></div>').join('')+'</details>'+weather(f)+'</div>';
}
function weather(f){
 if(!f?.temperature)return '';
 return '<details><summary>Seven-day weather · °C</summary><p class="meta">06 UTC run · '+(f.tz==='Pacific/Honolulu'?'GEFS only':'HRRR through hour 48, then GEFS')+'<br>Local days · median low / high</p>'+f.temperature.map(([l,h],i)=>'<div class="step"><span>'+fmt(plus(f.issued,i))+'</span><b>'+l.toFixed(1)+'° / '+h.toFixed(1)+'°</b></div>').join('')+'<p class="meta">Station '+esc(f.station)+' · '+f.km+' km away'+(f.imputedDays?' · '+f.imputedDays+' recent days estimated':'')+'</p></details>';
}
function locate(){
 // Cluster in projected space. Preserve exact coordinates and the selected site.
 const buckets=new Map(),factor=Math.min(2.2,Math.max(1,760/$('map').getBoundingClientRect().width)),cell=31*factor/scale;
 halo.attr('r',20*factor/scale);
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
function setYear(){
 $('runChoice').replaceChildren();
 for(const [k,b] of Object.entries(ARCHIVE).filter(([,b])=>b.year===Number($('springYear').value)).sort((a,b)=>Number(a[1].kind==='legacy')-Number(b[1].kind==='legacy')||a[1].issue.localeCompare(b[1].issue))){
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
 setupMotion();
 stageNames.slice(1,7).forEach(s=>$('metricStage').add(new Option(s,s)));
 $('metricStage').selectedIndex=5;
 $('metricStage').onchange=$('metricDate').onchange=report;
 report();mode(false);
}
