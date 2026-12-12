// Original enamel miniatures. Shared SVG definitions keep hundreds of blooms lightweight.
const tones=[
 ['#ffdfdb','#ee8293','#a73352'],['#ffc2d3','#e94776','#882044'],
 ['#ff9da8','#d3214d','#7e1032'],['#ffe3e8','#fa99b5','#aa4471'],
 ['#ffc4b7','#e95663','#963544'],['#ffccdc','#bd2964','#701542'],
 ['#ddfffb','#50cfc4','#13697d'],['#8be1ff','#1b8fd8','#153977'],
 ['#8dbbff','#2350bd','#18246b'],['#b2f5ff','#59b8dd','#194985'],
 ['#93f6ec','#2592ae','#0d4c74'],['#8ddaf8','#2845a4','#19154d']
];
const stageNames=['Dormant','Green buds','Florets visible','Florets extend','Stems lengthen','Puffy white','Peak bloom','Petal fall'];
const ink=(id)=>'url(#'+id+')';
const R=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function gradient(id,colors,radial=false) {
 const tag=radial?'radialGradient':'linearGradient';
 return '<'+tag+' id="'+id+'" '+(radial?'cx="32%" cy="24%" r="82%"':'x1="0%" y1="0%" x2="82%" y2="95%"')+'>'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>';
}
function defs(){
 let str=gradient('au',['#692c22','#f7be94','#fffce0','#b26948','#ffe5b4','#774026'])+
 gradient('ag',['#243a56','#efffff','#ffffff','#7794a4','#f5ffff','#15304f'])+
 gradient('jade',['#c8f0c3','#48a58b','#125447'],true)+
 gradient('gem',['#fffefa','#ffde67','#c57916','#713212'],true)+
 gradient('pearl',['#fff','#fff9f4','#d5ccc7','#77646f'],true);
 for(const [i,pal] of tones.entries()){
  const met=i<6?'au':'ag';
  str+=gradient('p'+i,pal,true)+gradient('q'+i,[pal[2],pal[1],pal[0]])+
  '<g id="petal'+i+'"><path d="M0 2 C-8 -3 -18 -14 -14 -22 Q-10 -31 0 -25 Q11 -32 14 -22 C18 -11 7 -4 0 2Z" fill="url(#p'+i+')" stroke="url(#'+met+')" stroke-width="1.5"/><path d="M-11 -14 Q-15 -28 -3 -24 Q-11 -23 -11 -14" fill="white" opacity=".82"/><path d="M0 1 Q3 -12 12 -17 Q9 -8 0 1" fill="url(#q'+i+')" opacity=".78"/></g>';
  for(let k=0;k<8;k++){
   let g='<g id="j'+i+'s'+k+'" stroke-linejoin="round" stroke="url(#'+met+')" stroke-width="1.6">';
   const leaf='<path d="M0 17Q-22 19 -26 -4 Q-5 -4 0 17" fill="url(#jade)"/><path d="M-24 -3L-1 16" stroke-width="1" fill="none"/>';
   if(k===0||k===1){
    g+='<path d="M-8 27 Q1 21 0 11" stroke-width="4" fill="none"/>'+leaf;
    if(k===1)g+='<g transform="scale(-1 1)">'+leaf+'</g>';
    g+='<path d="M0 -25 C-34 -8 -12 18 0 18 C13 18 33 -9 0 -25" fill="url(#'+(k?'jade':'p'+i)+')"/><path d="M0 -24Q17 -4 0 17Q-9 -3 0 -24" fill="url(#'+(k?'p'+i:'q'+i)+')"/><path d="M-12 -4 Q-12 -12 -5 -16" stroke="#fff" stroke-width="2" opacity=".8" fill="none"/>';
   }else if(k<=4){
    g+='<path d="M0 27Q-2 16 0 9" stroke-width="4" fill="none"/>';
    if(k===4)g+='<g transform="translate(-2 2) scale(.7)">'+leaf+'</g>';
    g+=R(3,n=>'<g transform="translate(0 '+(k===4?-17:12)+') rotate('+((n-1)*(22+(k-2)*11)+(k===4?180:0))+')"><path d="M0 0L0 '+(-5-(k-2)*5)+'" stroke-width="3"/><g transform="translate(0 '+(-6-(k-2)*5)+') scale(.60 .74)"><use href="#petal'+i+'"/><circle cy="-9" r="4" fill="url(#pearl)" stroke-width=".8"/></g></g>');
   }else{
    if(k===7)g+='<g transform="translate(-4 -4) rotate(-40)">'+leaf+'</g>';
    const count=k===7?3:5;
    g+=R(count,n=>'<use href="#petal'+i+'" transform="rotate('+(72*n+8)+') scale('+(k===5?'.82 .73':'.97 1')+')"/>');
    if(k===5) g+=R(5,n=>'<use href="#petal'+i+'" transform="rotate('+(72*n+44)+') scale(.66 .56)" opacity=".96"/>');
    if(k===7)g+='<use href="#petal'+i+'" transform="translate(-16 16) rotate(-61) scale(.49)"/>';
    if(k===6)g+=R(10,n=>'<g transform="rotate('+(36*n)+')"><path d="M0 0V-12" stroke-width="1"/><circle cy="-12" r="1.65" fill="#f9dc90" stroke-width=".6"/></g>');
    g+='<circle r="'+(k===5?11:8)+'" fill="url(#'+(k===5?'pearl':'gem')+')" stroke-width="2"/>'+R(6,n=>'<circle cy="-5" transform="rotate('+(n*60)+')" r="2.55" stroke-width=".6" fill="url(#'+(i%3===0||k===5?'pearl':'gem')+')"/>')+'<circle r="2.9" fill="#fff9cf" stroke-width=".7"/>';
   }
   str+=g+'</g>';
  }
 }
 return str+'<g id="noModel"><path d="M0 -16 14 0 0 16 -14 0Z" fill="url(#pearl)" stroke="#705964" stroke-width="2.5"/></g>';
}
function jewel(stage,tone,size,angle=0){
 return '<svg aria-hidden="true" viewBox="-34 -34 68 68" width="'+size+'" height="'+size+'"><use href="#j'+tone+'s'+stage+'" transform="rotate('+angle+')"/></svg>';
}
function spray(c){
 return '<svg role="img" aria-label="A spray of enamel cherry blossoms" viewBox="0 0 285 153"><g fill="none" stroke="url(#au)" stroke-linecap="round"><path d="M-6 130 Q122 93 174 50T286 29 M88 100 Q115 63 81 12 M156 64 Q184 87 248 93" stroke-width="6"/><path d="M49 114Q49 78 17 61 M191 42 Q177 32 177 3 M124 84Q144 105 137 132" stroke-width="3"/></g>'+
 [[21,60,2,1,.93],[67,104,6,0,1.61],[93,36,6,2,1.19],[143,71,5,4,1.18],[172,16,1,3,.64],[212,44,6,3,1.49],[244,98,4,5,.91],[139,127,6,1,.75],[268,27,0,5,.86]].map(([x,y,k,i,z])=>'<use href="#j'+(i+c)+'s'+k+'" transform="translate('+x+' '+y+') rotate('+(x%60-26)+') scale('+z+')"/>').join('')+'</svg>';
}
document.getElementById('metals').innerHTML='<defs>'+defs()+'</defs>';
