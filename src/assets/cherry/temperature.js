// Forecast temperature as a separate layer. Reuse the same Albers USA projection and zoom as the pins.
const weatherLayer=(()=>{
 const ramp=['#8773a8','#a29ac5','#a6b8d5','#acd0de','#bbddd6','#cbdcb4','#f4e8bd','#f8d0ac','#f1afa4','#df8896','#bf6886'];
 const palette=d3.scaleLinear().domain(ramp.map((_,i)=>i*5-20)).range(ramp).clamp(true);
 const lut=Array.from({length:511},(_,i)=>d3.rgb(palette(i/4-66)));
 const wrap=document.createElement('div');
 wrap.className='weather-panel';
 wrap.innerHTML=`<div class="weather-bar">
  <label class="weather-toggle"><input id="temperature-on" type="checkbox" checked><span class="weather-switch"></span>Air temperature</label>
  <span class="weather-time">2 m · 21 UTC</span>
  <div id="temperature-scale" aria-label="Air temperature in degrees Celsius, from minus 20 to 30">
   <div class="temperature-swatches"></div><div class="temperature-ticks"><span>−20</span><span>−10</span><span>0</span><span>10</span><span>20</span><span>30 °C</span></div>
  </div>
  <span id="weather-message" hidden></span>
 </div><div class="weather-controls"><span id="temperature-model"></span><div id="weather-days" role="group" aria-label="Choose a temperature forecast date"></div></div>`;
 $('map').parentNode.before(wrap);
 wrap.querySelector('.temperature-swatches').style.background='linear-gradient(90deg,'+ramp.join(',')+')';
 const toggle=$('temperature-on'),days=$('weather-days'),model=$('temperature-model');
 const message=$('weather-message'),key=$('temperature-scale'),bar=wrap.querySelector('.weather-controls');
 const defs=svg.append('defs').append('clipPath').attr('id','atlas-weather-land');
 defs.selectAll('path').data(states).join('path').attr('d',path);
 const image=layer.insert('image',':first-child').attr('id','temperature-field').attr('width',960).attr('height',590)
   .attr('preserveAspectRatio','none').attr('clip-path','url(#atlas-weather-land)').attr('pointer-events','none');
 const note=document.createElement('div');
 note.id='weather-sample';note.hidden=true;$('map').parentElement.appendChild(note);
 const canvas=document.createElement('canvas');
 canvas.width=960;canvas.height=590;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const pixels=canvas.width*canvas.height;
 let locations=null,issue='',current=null,last=null,serial=0;
 const images=new Map();
 function domain(){
  // Calculate once in unzoomed map coordinates. A small margin avoids white seams at coastlines.
  ctx.lineWidth=4;
  for(const s of states){
   const d=path(s);if(!d)continue;
   const p=new Path2D(d);ctx.fill(p);ctx.stroke(p);
  }
  const mask=ctx.getImageData(0,0,960,590).data;
  const indices=[],longitudes=[],latitudes=[];
  for(let i=0;i<pixels;i++){
   if(!mask[4*i+3])continue;
   const [x,y]=projection.invert([i%960+.5,Math.floor(i/960)+.5]);
   indices.push(i);longitudes.push(x>0?x-360:x);latitudes.push(y);
  }
  return {indices:Uint32Array.from(indices),lon:Float32Array.from(longitudes),lat:Float32Array.from(latitudes)};
 }
 async function unpack(source,i){
  if(!source.fields[i])return null;
  const binary=atob(source.fields[i].z);
  const bytes=Uint8Array.from(binary,x=>x.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  const data=new Uint8Array(await new Response(stream).arrayBuffer());
  const [west,north,w,h,step]=source.grid;
  if(data.length!==w*h)throw Error('Incomplete forecast field');
  return {west,north,w,h,step,data};
 }
 function value(grid,lon,lat){
  if(!grid)return 0;
  const x=(lon-grid.west)/grid.step,y=(grid.north-lat)/grid.step;
  const {w,h,data}=grid;
  if(x<0||y<0||x>=w-1||y>=h-1)return 0;
  const j=Math.floor(x),k=Math.floor(y),i=k*w+j,u=x-j,v=y-k;
  const a=data[i],b=data[i+1],c=data[i+w],d=data[i+w+1];
  return a&&b&&c&&d?(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v:0;
 }
 function get(t,lon,lat){
  return value(t.fine,lon,lat)||value(t.mean,lon,lat);
 }
 async function draw(set,i,id){
  if(images.has(id))return images.get(id);
  const [fine,mean]=await Promise.all([unpack(set.hrrr,i),unpack(set.gefs,i)]);
  const frame={fine,mean,points:set.points,day:i};
  if(!locations)locations=domain();
  const {indices,lon,lat}=locations;
  const surface=ctx.createImageData(960,590),out=surface.data;
  for(let j=0;j<indices.length;j++){
    const v=get(frame,lon[j],lat[j]);
    if(!v)continue;
    const c=lut[Math.round(v*2)],k=indices[j]*4;
    out[k]=c.r;out[k+1]=c.g;out[k+2]=c.b;out[k+3]=255;
  }
  ctx.putImageData(surface,0,0);
  frame.url=canvas.toDataURL('image/png');
  if(images.size>=8)images.delete(images.keys().next().value);
  images.set(id,frame);
  return frame;
 }
 function onDay(i){
  pause();held=null;$('timeline').value=i;paint();
 }
 function messageOnly(text){
  key.hidden=true;message.hidden=false;message.textContent=text;
 }
 function showSelected(){
  const el=$('temperature-here');
  if(!el)return;
  el.hidden=true;
  if(!current)return;
  const site=sites.find(s=>s.site_id===selected);
  if(!site)return;
  const x=Number(site.longitude),y=Number(site.latitude);
  const hi=value(current.fine,x,y),v=hi||value(current.mean,x,y);
  if(!v)return;
  const t=current.points[selected][current.day];
  el.innerHTML='<i style="background:'+palette(t)+'"></i><b>'+t.toFixed(1)+' °C</b><span>'+fmt(view)+' · 21 UTC · '+(hi?'HRRR':'GEFS mean')+'</span>';
  el.hidden=false;
 }
 function hide(){
  current=null;showSelected();note.hidden=true;svg.classed('weather-on',false);
  image.attr('href',null).attr('data-date',null).attr('display','none');
 }
 async function update(){
  const set=run.kind==='legacy'?null:TEMP_GRIDS[run.issue];
  const i=between(run.issue,view),available=!!set&&i>=0&&i<7;
  const id=run.issue+'|'+view+'|'+String(!!set)+'|'+toggle.checked;
  if(id===last)return;
  last=id;
  const request=++serial;
  hide();
  toggle.disabled=!set;
  key.hidden=true;message.hidden=true;
  bar.hidden=!set||!toggle.checked;
  if(!set){messageOnly('No archived grid for this run.');return;}
  if(!toggle.checked){messageOnly('Layer off');return;}
  if(issue!==run.issue){
   issue=run.issue;
   days.replaceChildren();
   for(let n=0;n<7;n++){
     const b=document.createElement('button'),date=plus(issue,n);
     b.type='button';b.textContent=fmt(date);b.title=fmt(date,true)+' · 21 UTC';
     b.onclick=()=>onDay(n);days.appendChild(b);
   }
  }
  [...days.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  if(!available){
    messageOnly('Outside the 7-day forecast');
    model.textContent='View a forecast day';return;
  }
  model.textContent=i<2?'HRRR · GEFS for AK & HI':'GEFS ensemble mean';
  key.hidden=false;
  try{
    const frame=await draw(set,i,id);
    if(request!==serial)return;
    current=frame;showSelected();
    image.attr('href',frame.url).attr('display',null).attr('data-date',view);
    svg.classed('weather-on',true);
  }catch(e){
    if(request!==serial)return;
    console.warn('Temperature layer unavailable',e);
    messageOnly('Temperature grid unavailable');
    model.textContent='Select another date';last=null;
  }
 }
 function inspect(e){
  if(!current||!e.target.classList.contains('state')){note.hidden=true;return;}
  const [x,y]=d3.pointer(e,layer.node());
  let [lon,lat]=projection.invert([x,y]);
  if(lon>0)lon-=360;
  const v=value(current.fine,lon,lat),t=v||value(current.mean,lon,lat);
  if(!t){note.hidden=true;return;}
  const box=$('map').parentElement.getBoundingClientRect();
  note.textContent=Math.round(t/2-66)+' °C · '+(v?'HRRR':'GEFS mean');
  note.hidden=false;
  note.style.left=Math.max(5,Math.min(box.width-note.offsetWidth-6,e.clientX-box.left+10))+'px';
  note.style.top=Math.max(3,e.clientY-box.top-40)+'px';
 }
 toggle.onchange=update;
 svg.on('pointermove.weather',e=>{if(e.pointerType!=='touch')inspect(e);})
    .on('click.weather',inspect).on('pointerleave.weather',e=>{if(e.pointerType!=='touch')note.hidden=true;});
 return {update,showSelected};
})();
