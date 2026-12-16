'use strict';

// Two views of one painted panorama. The light and camera position are independent.
(()=>{
const view=document.querySelector('#coast');
const output=view.getContext('2d');
const buttons=Array.from(document.querySelectorAll('.actions button'));
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const labels=['灯塔未亮，记住它的位置','用文字改变灯塔的状态','灯塔离开视野，镜头朝向大海','重访原位，检查灯光和布局'];
const W=1560,H=500;
const {PI,sin,cos,pow}=Math;
let seed=6818;
const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
const scene=document.createElement('canvas');scene.width=W*2;scene.height=H*2;
const c=scene.getContext('2d');
c.scale(2,2);c.lineCap='round';c.lineJoin='round';
output.scale(2,2);
function stops(g,colors){colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function grad(x,y,u,v,...colors){return stops(c.createLinearGradient(x,y,u,v),colors)}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function circle(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill();
}
function glow(x,y,r,color){
  circle(x,y,r,stops(c.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'42',color.slice(0,7)+'00']));
}
function trace(arr){
  c.beginPath();c.moveTo(arr[0],arr[1]);
  for(let i=2;i<arr.length;i+=2)c.lineTo(arr[i],arr[i+1]);
}
function line(arr,color,w=1){trace(arr);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function poly(arr,color){trace(arr);c.closePath();c.fillStyle=color;c.fill()}
function sky(){
  rect(0,0,W,308,grad(0,0,0,307,'#071222','#123051','#315687','#9b7795','#ff9769','#fed387'));
  glow(1176,268,253,'#ffd16aa0');
  circle(1176,239,45,'#fff2bd');
  for(let i=0;i<351;i++){
    const x=random()*W,y=188*random();
    circle(x,y,.45+pow(random(),5)*1.1,'#e1fffe99');
    if(i%28===0){line([x-4,y,x+4,y],'#fee9cfa3');line([x,y-4,x,y+4],'#fffdfa96')}
  }
  glow(566,109,96,'#dde7ff21');circle(566,109,23,'#fff4d6');
  for(let i=0;i<65;i++){
    const x=random()*W,y=125+random()*132,z=35+random()*129;
    poly([x-z,y,x-.13*z,y-4,x+z,y-random()*18,x+.35*z,y-1,x+.18*z,y+2],i%3?'#ffc6b733':'#ffcd9c7a');
  }
  for(let i=0;i<16;i++){
    const x=[214,625,1051,1222][i%4]+38*random(),y=129+(i%4)*12+30*random(),r=2+random()*4;
    line([x-r,y-2,x,y+1,x+r,y-3],'#182945',1.2);
  }
}
function mountain(base,amp,phase,color,rim){
  const p=[];
  for(let x=-8;x<=W+12;x+=5){
    const angle=x*.021+phase;
    const y=base+amp*(.43*sin(angle)+.24*cos(angle*1.7)+.18*cos(angle*2.8)+.09*sin(angle*7.1)+.1*(random()-.5));
    p.push(x,y);
  }
  poly([...p,W,310,0,310],color); line(p,rim,.85);
}
function sea(){
  rect(0,292,W,210,grad(0,292,0,485,'#b4879c','#397d9a','#29526d','#13334b','#081725'));
  for(let i=0;i<3200;i++){
    const x=random()*W,t=random(),y=293+t*t*195,len=2+random()*(13+40*t);
    const bright=Math.abs(x-1176)<(46+t*116)*random()||Math.abs(x-564)<(31+t*100)*random();
    const color=bright?(i%2?'#ffe2a2':'#f6ad77'):(i%3?'#9bd9e4':'#031e38');
    c.globalAlpha=(bright?.67:.33)*random()+.04;
    line([x,y,x+len,y+.3],color,.4+t*1.65);
  }
  c.globalAlpha=1;
}
function pine(x,y,h,color){
  rect(x-h*.019,y-h,h*.04,h,color);
  for(let k=0;k<7;k++){
    const y0=y-h+h*k*.108,r=h*(.052+.018*k);
    poly([x,y0,x+r,y0+.22*h,x+r*.3,y0+.19*h,x+r*.22,y0+.21*h,x-r,y0+.23*h,x-r*.34,y0+.14*h],color);
  }
}
function island(x,y,r,h,trees){
  const p=[x-r,y];
  for(let i=-10;i<=10;i++){
    const elev=(1-i*i/112)*h*(.65+random()*.45);
    p.push(x+r*i*.098,y-elev);
    if(trees&&elev>h*.35)pine(x+r*i*.098,y-elev+4,elev*random()+11,'#173547');
  }
  poly([...p,x+r,y],'#122f44');
  line([x-r*1.15,y,x+1.13*r,y],'#94d3dbab',1.5);
  line([x-r*.82,y+4,x+.55*r,y+4],'#6397b1aa',1.3);
}
function cliffs(){
  for(let i=0;i<107;i++){
    const x=63+random()*286,h=(356-x)*.19+random()*55;
    pine(x,323+h*.14,h,'#142b3c');
  }
  poly([0,283,98,280,195,298,255,306,286,290,318,300,346,279,418,282,458,289,493,318,496,342,575,379,562,406,0,420],'#0e2636');
  const ledge=[[12,300],[119,310],[174,313],[243,308],[294,304],[346,302],[390,296],[442,289],[460,302],[492,324],[508,352],[571,381],[589,397]];
  for(let i=0;i<ledge.length-1;i++){
    const [x,y]=ledge[i],[u,v]=ledge[i+1],high=425-random()*10;
    poly([x,y,u,v,u+15,high,x-19,high+4],i%3?'#19384a':'#102431');
    poly([u,v,x+10,y+(v-y)*.4,x-7,y+31,u-15,y+14,u-20,y+46],i%2?'#355863':'#233f50');
    poly([u,v,u-20,v+56,u-38,v+99,u+8,v+67],i%2?'#102738':'#0d2133');
    line([x,y,u,v],i>3?'#ee9d65':'#73938c',1.7);
  }
  poly([0,380,160,326,245,354,347,383,390,431,489,402,557,412,636,427,0,453],'#091c2a');
  for(let i=0;i<54;i++){
    const x=50+random()*247;
    pine(x,356+random()*46,31+random()*(95-x*.22),i%3?'#081d29':'#102633');
  }
  island(510,414,96,31,false);island(616,381,39,15,false);island(668,415,34,18,false);
}
function tower(){
  const x=399;c.save();c.translate(x,0);
  // keeper's house
  rect(-107,251,73,41,'#c19c80');rect(-78,251,57,41,'#72515b');
  poly([-117,255,-95,231,-56,231,-26,255],'#272638');
  poly([-117,255,-95,231,-76,255],'#fff0bb');
  poly([-96,231,-55,231,-23,255,-76,255],'#a54138');
  rect(-62,215,9,24,'#563641');rect(-64,214,13,4,'#252333');
  for(let i=0;i<3;i++){rect(-103+24*i,265,11,15,'#292637');rect(-101+24*i,267,7,10,'#ffb15c')}
  // whitewashed body with a painted stripe
  const paint=grad(-38,0,39,0,'#8b8294','#f4d5b3','#ffefe0','#dc9d77');
  poly([-37,291,-19,134,19,134,37,291],paint);
  poly([-37,291,-19,134,-5,134,-11,291],'#56647e77');
  poly([-28,207,-23,164,23,164,28,207],grad(-28,0,28,0,'#5c344b','#c24b44','#f07d54'));
  poly([-35,279,-31,244,31,244,35,279],grad(-35,0,35,0,'#662e40','#b1433a','#f16c49'));
  for(let i=0;i<3;i++){rect(3-i*5,146+36*i,7,13,'#1c2c3d');rect(4-i*5,147+36*i,3,9,'#9d7e71')}
  rect(-7,264,13,24,'#172532');rect(-41,281,82,9,'#293444');
  poly([-23,145,-37,132,37,132,23,145],'#152532');
  rect(-39,129,78,5,'#0a1924');
  for(let i=-38;i<=38;i+=7.6)rect(i,113,1.5,16,'#102030');
  rect(-39,113,78,2,'#172b37');
  rect(-19,88,38,40,'#101a2a');
  rect(-16,91,32,31,'#766466');
  poly([-29,88,0,66,29,88],'#a74a42');
  poly([-29,88,0,66,-7,88],'#202538');
  rect(-29,87,58,4,'#0b202e');rect(-1,54,2,21,'#253042');circle(0,67,3,'#18202f');
  c.restore();
  for(const [x,y,h] of [[317,297,54],[270,305,91],[261,301,72],[462,309,68],[480,322,43],[346,294,32],[239,309,68]])pine(x,y,h,'#102638');
}

function panorama(){
  sky();
  mountain(221,49,3,'#796983','#ffd29ea0');
  mountain(250,42,4,'#4a5575','#faad85aa');
  mountain(271,35,8,'#2a465d','#ee9e8799');
  sea();
  island(726,319,87,29,true);island(917,337,118,38,true);
  island(1340,333,126,35,true);island(1455,370,110,24,false);
  cliffs();tower();
  poly([1083,339,1160,339,1147,350,1096,350],'#132d41');
  rect(1124,252,2,90,'#263345');
  poly([1121,260,1121,333,1081,333],grad(1081,272,1121,331,'#fff5d6','#e19a63'));
  poly([1129,277,1129,334,1159,334],'#ffd596');line([1090,352,1250,352],'#efbe91b0',2);
  line([1097,357,1144,357],'#ae8b8aaa',3);
  for(let i=0;i<16;i++)line([1123-random()*38,360+i*2,1125+random()*29,360+i*2],'#ffc98477',1);
}
panorama();
let offset=0,lit=1,active=1,raf;
function draw(){
  const g=output;
  g.clearRect(0,0,800,H);
  g.drawImage(scene,offset*2,0,1600,1000,0,0,800,H);
  const x=399-offset,y=106;
  g.save();g.translate(x,y);
  g.globalAlpha=lit;
  const beam=stops(g.createLinearGradient(0,0,402,0),['#fff1b7de','#ffd57b6b','#ffd08100']);
  g.beginPath();g.moveTo(0,-8);g.lineTo(400,-66);g.lineTo(400,117);g.lineTo(0,9);g.closePath();g.fillStyle=beam;g.fill();
  g.fillStyle=stops(g.createRadialGradient(0,0,0,0,0,81),['#fffec8','#ffc45875','#ff962400']);
  g.fillRect(-87,-87,174,174);g.fillStyle='#fff8b7';g.fillRect(-16,-15,32,27);
  g.globalAlpha=1;g.fillStyle='#392430';for(const i of [-9,9])g.fillRect(i,-15,2,27);
  g.restore();
  if(active===3&&offset<.1){
    g.strokeStyle='#84ffdb';g.lineWidth=1.7;
    for(const a of [-1,1])for(const b of [-1,1]){
      g.beginPath();g.moveTo(x+28*a,y+18*b);g.lineTo(x+28*a,y+25*b);g.lineTo(x+20*a,y+25*b);g.stroke();
    }
  }
}
function select(i){
  active=i;buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
  document.querySelector('#scene-state').textContent=labels[i];
  view.setAttribute('aria-label',i===2?'灯塔离开视野，海面上有一艘白色帆船。':(i?'海岛上的灯塔向右投出暖色光束。':'海岛上的灯塔还未点亮。'));
  const start=performance.now(),from=offset,was=lit,to=i===2?720:0,light=i?1:0;
  cancelAnimationFrame(raf);
  function animate(now){
    const f=reduce.matches?1:Math.min(1,Math.max(0,(now-start)/(Math.abs(from-to)>0?800:340)));
    const k=.5-.5*Math.cos(f*PI);
    offset=from+(to-from)*k;
    lit=was+(light-was)*k;
    draw();if(f<1)raf=requestAnimationFrame(animate);
  }
  animate(start);
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
draw();
})();
