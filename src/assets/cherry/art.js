// A single fivefold botanical glyph, sampled continuously from rest to petal fall.
const stageNames=['Dormant','Green buds','Florets visible','Florets extend','Stems lengthen','Puffy white','Peak bloom','Petal fall'];
// Flat Yoshino palette. Each stage has one set of ink and fill colors in every view.
// Petal, vein, sepal, center. Dormancy keeps the atlas's warm grey.
const bloomInk='#71515a';
const stagePaint=[
 ['#a29a96','#c8bfba','#938784','#d8ccc6'],
 ['#bac798','#d3ddae','#9fae7d','#e5e5bd'],
 ['#ebe6bc','#f8f1d3','#b6c392','#e4bc8e'],
 ['#f8dcd9','#efb8bf','#b1bd8c','#e4b184'],
 ['#f3b6c7','#da8ea2','#bd9c86','#e7b18a'],
 ['#ffeef1','#f9d7df','#dca4ab','#efbf91'],
 ['#fff9f6','#fbe0e2','#cb9097','#e4a66c'],
 ['#d49b98','#b97979','#a77877','#eab29b']
].map(([petal,vein,leaf,center])=>'--petal:'+petal+';--vein:'+vein+';--leaf:'+leaf+';--center:'+center);
function setFlowerFrame(node,shape,stage){
 const href=stamp(shape);
 if(node.getAttribute('href')!==href)node.setAttribute('href',href);
 if(node.paintStage!==stage){
   node.setAttribute('style',stagePaint[stage]||'');
   node.paintStage=stage;
 }
 node.position=shape;
}
// Only these geometric values interpolate. The eight original silhouettes stay fixed.
// Radius, width, base, tip split, sepal length and width, center, stamen reach.
const forms=[
 [16,10.9,1,0,14,8,3.4,0],
 [14,9.2,1,0,21,11,3.4,0],
 [18,8.7,1,.45,19,8,4,0],
 [24,9.6,2,1.2,16,6,4.3,0],
 [28,7.3,11,1.6,11.4,5,4.3,0],
 [27,17.4,2,1.2,10,5,5,6.7],
 [31,18.3,1,4.4,9,3.7,6.5,13],
 [29,9,15,2.4,13,5,3.8,0]
];
const tickCount=20;
const defined=new Set();
const num=n=>Math.round(n*100)/100;
const ease=t=>t*t*(3-2*t);
const five=fn=>Array.from({length:5},(_,i)=>'<g transform="rotate('+i*72+')">'+fn(i)+'</g>').join('');
const disk=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function formAt(t){
 const k=Math.min(6,Math.floor(t)),u=t-k;
 return forms[k].map((s,i)=>num(s+(forms[k+1][i]-s)*u));
}
function assemble(t){
 const [r,w,base,split,sl,sw,center,fil]=formAt(t);
 const height=r-base;
 // Petal tips are mirrored Bezier arcs. Each form has identical topology.
 // Limit both curves to a 72 degree sector so adjacent petals cannot cover each other.
 const y1=base+height*.19,y2=r-height*.35,y3=r-height*.15;
 const a=Math.min(.66*w,.712*y1),b=Math.min(w,.712*y2),c=Math.min(w*.8,.712*y3);
 const petal='M0 '+(-base)+' C'+[-a,-y1,-b,-y2,-c,-y3].map(num).join(' ')+
  ' Q'+[-w*.56,-r-height*.135,0,-r+split].map(num).join(' ')+
  ' Q'+[w*.56,-r-height*.135,c,-y3].map(num).join(' ')+
  ' C'+[b,-y2,a,-y1,0,-base].map(num).join(' ')+'Z';
 const leaf='M0 0 Q'+[-sw*1.16,-sl*.5,0,-sl].map(num).join(' ')+' Q'+[sw*1.16,-sl*.5,0,0].map(num).join(' ')+'Z';
 const tip=num(-base-height*.56);
 const vein='M0 '+(-base)+' Q'+[num(-w*.33),tip+2,0,tip].join(' ')+' Q'+[num(w*.33),tip+2,0,-base].join(' ')+'Z';
 // Reveal the leaves and stems by growing their geometry, without fading the paint.
 const stems=Math.max(0,Math.min(1,(t-2)/1.5,6.88-t));
 const back=t>0?five(()=>'<path d="'+leaf+'" transform="rotate(36) scale('+num(Math.min(1,t))+')" fill="var(--leaf)" stroke="'+bloomInk+'" stroke-width="1.45"/>'):'';
 const shafts=stems>0?five(()=>'<path d="M0 0 V-'+(base+4)+'" stroke="'+bloomInk+'" stroke-width="'+num(2.7*stems)+'"/>'):'';
 const flowers=five(()=>'<path d="'+petal+'" fill="var(--petal)" stroke="'+bloomInk+'" stroke-width="1.9" stroke-linejoin="round"/>'+
   '<path d="'+vein+'" fill="var(--vein)"/>');
 const stamens=fil>0?five(()=>'<path d="M0 0 L0 -'+fil+'" stroke="'+bloomInk+'" stroke-width="1.55"/>'+disk(0,-fil,1.87,'#d89668')):'';
 return back+shafts+flowers+stamens+disk(0,0,center,bloomInk)+disk(0,0,num(center*.62),'var(--center)');
}
const svgNS='http://www.w3.org/2000/svg';
const frames=document.getElementById('petal-frames');
frames.innerHTML='<g id="noModel"><path d="M0 -15 14 0 0 15 -14 0Z" fill="#fcf7ef" stroke="#746b75" stroke-width="3"/></g>';
function stamp(stage){
 if(stage<0)return '#noModel';
 const k=Math.round(Math.min(7,stage)*tickCount),id='bud-'+k;
 if(!defined.has(k)){
  const g=document.createElementNS(svgNS,'g');
  g.id=id;g.innerHTML=assemble(k/tickCount);frames.appendChild(g);defined.add(k);
 }
 return '#'+id;
}
function blossom(stage,size,angle=0){
 return '<svg aria-hidden="true" viewBox="-34 -34 68 68" width="'+size+'" height="'+size+'"><use class="flower-face" style="'+(stagePaint[stage]||'')+'" href="'+stamp(stage)+'" transform="rotate('+angle+')"/></svg>';
}
function spray(){
 return '<svg aria-hidden="true" viewBox="0 0 202 86"><g fill="#a8b486"><path d="M56 39 Q31 8 9 16 Q22 41 56 39 M110 54 Q144 50 151 80 Q123 76 110 54 M125 28 Q139 2 169 7 Q151 28 125 28 M49 58 Q42 81 18 80 Q23 57 49 58"/></g>'+
 [[58,47,5,.93],[102,37,6,1.13],[155,46,4,.72],[182,25,0,.57],[19,48,2,.42]].map(([x,y,k,z])=>'<use href="'+stamp(k)+'" style="'+stagePaint[k]+'" transform="translate('+x+' '+y+') rotate('+(x%54-23)+') scale('+z+')"/>').join('')+'</svg>';
}
