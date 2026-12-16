'use strict';

const el = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const refs = (href,label)=>'<a class="cite" href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const classes=['hy','ge','li'];
const fmt=n=>n+'%';
const sign=n=>n>0?'+'+n:n.toString().replace('-','−');
function tabset(kind,data,makeLabel,show){
  const bar=el('#'+kind+'-tabs');
  const panel=el('#'+kind+'-panel');
  let active=0;
  const buttons=data.map((obj,i)=>{
    const b=document.createElement('button');
    b.type='button'; b.id=kind+'-'+i; b.setAttribute('role','tab');
    b.setAttribute('aria-controls',panel.id);
    b.innerHTML=makeLabel(obj,i);
    b.addEventListener('click',()=>choose(i));
    bar.append(b); return b;
  });
  function choose(i){
    active=i;
    buttons.forEach((button,k)=>{
      button.tabIndex=i===k?0:-1;
      button.setAttribute('aria-selected',String(i===k));
    });
    panel.setAttribute('aria-labelledby',buttons[i].id);
    show(data[i],i,panel);
  }
  bar.addEventListener('keydown',event=>{
    const len=buttons.length;
    const keys={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1};
    let next;
    if(event.key==='Home')next=0;
    else if(event.key==='End')next=len-1;
    else if(Object.hasOwn(keys,event.key)) next=(active+len+keys[event.key])%len;
    else return;
    event.preventDefault(); choose(next);
    buttons[next].focus({preventScroll:true});
  });
  choose(0);
}


function drawScheme(i){
  const start='<svg viewBox="0 0 294 80" aria-hidden="true">';
  const arrow=x=>'<path d="M'+x+' 40h18m-5-5 5 5-5 5"/>';
  function frame(x,y,w){
    return '<g transform="translate('+x+' '+y+') scale('+w/64+')"><rect width="64" height="46" rx="4" fill="var(--wash)"/><path d="M3 34l14-13 11 9 12-17 20 21M4 39h56"/><circle cx="19" cy="13" r="4" fill="currentColor"/></g>';
  }
  let content='';
  if(i===0){
    content='<rect x="9" y="17" width="62" height="47" rx="6"/><path d="M19 29h41m-41 10h28m-28 10h36"/>'+arrow(80)+
      '<path d="M111 18h163m-163 0v42h163" opacity=".5"/>'+
      [0,1,2].map((n)=>'<g transform="translate('+(117+54*n)+' 0)"><rect y="25" width="45" height="10" rx="2" opacity=".4" fill="currentColor"/><rect y="42" x="'+(n*9)+'" width="26" height="12" rx="2" fill="currentColor"/><path d="M0 66h45" stroke-dasharray="3 4"/></g>').join('');
  }else if(i===1){
    content=frame(9,17,64)+arrow(84)+frame(115,17,64)+arrow(191)+frame(221,17,64)+
      '<path d="M37 10Q140-7 252 10" stroke-dasharray="4 6" opacity=".7"/>';
  }else{
    content='<path d="M16 21h22l8 7 9-17 9 10h20M19 52h13l10 11h47M16 39h72M97 21q21 0 21 18m-21 24q21 0 21-23M95 40h25"/>'+
      '<g fill="currentColor"><circle cx="15" cy="21" r="3"/><circle cx="15" cy="39" r="3"/><circle cx="15" cy="52" r="3"/></g>'+
      [0,1,2].map(n=>'<rect x="'+(124+n*16)+'" y="21" width="10" height="38" rx="3" fill="currentColor" fill-opacity="'+(.3+n*.3)+'"/>').join('')+
      arrow(175)+frame(227,9,55)+frame(215,20,55)+frame(203,31,55);
  }
  return start+content+'</svg>';
}
all('.diagram').forEach((e,i)=>e.innerHTML=drawScheme(i));

tabset('lens',lens,obj=>obj.name,({question,text},index,panel)=>{
  panel.innerHTML='<h3 class="subhead">'+question+'</h3><div class="three">'+text.map(([summary,detail,limit,url,label],i)=>
    '<article class="'+classes[i]+'"><small>'+titles[i]+'</small><h4>'+summary+'</h4><p>'+detail+'</p><p class="limit">'+limit+'</p>'+refs(url,label)+'</article>').join('')+'</div>';
});

let peer=0,net=false;
function matchRow([name,k,win,tie,loss]){
  const delta=Math.round((win-loss)*10)/10;
  const total='<div class="stack" aria-hidden="true"><i style="width:'+win+'%"></i><i style="width:'+tie+'%"></i><i style="width:'+loss+'%"></i></div>';
  const diff='<div class="diff" aria-hidden="true"><i style="left:'+minFromCenter(delta)+'%;width:'+Math.abs(delta)/2+'%"></i></div>';
  const numbers='<div class="triplet"><span><span class="sr">Hy-Nomas 获胜 </span>'+fmt(win)+'</span><span><span class="sr">平局 </span>'+fmt(tie)+'</span><span><span class="sr">对手获胜 </span>'+fmt(loss)+'</span></div>';
  const note='<div class="delta">'+sign(delta)+' <small>个百分点</small></div>';
  return '<div class="match '+classes[k]+(net?' net':'')+(delta<0?' neg':'')+'"><div class="match-name"><b>'+name+'</b><small>对比 '+titles[k]+'</small></div>'+(net?diff+note:total+numbers)+'</div>';
}
function minFromCenter(n){return Math.min(50,50+n/2)}
function renderPairs(){
  el('#pair-note').innerHTML=net?
    '<span>净胜差 = Hy-Nomas 胜率 − 对手胜率，中心为 0。向右表示 Hy-Nomas 领先，向左表示对手领先。</span>':
    '<b class="hy">Hy-Nomas 胜</b><b class="tie">平局</b>'+(peer!==2?'<b class="ge">Genie 3 胜</b>':'')+(peer!==1?'<b class="li">LingBot-World v2 胜</b>':'');
  const order=[1,3,0,2];
  el('#matchups').innerHTML=order.map(index=>{
    const t=tests[index],rows=t.rows.filter(row=>!peer||row[1]===peer);
    return '<section class="event"><div class="event-title"><h3>'+t.name+'<small>'+t.total+' '+t.unit+'</small></h3>'+
      refs(source.pdf+'#page='+t.page,'图 '+t.fig)+'</div><p>'+t.protocol+'</p>'+
      (rows.length?rows.map(matchRow).join(''):'<p class="unavailable">Genie 3 未参评。测试所用接口没有提供该任务需要的自由文本控制。</p>')+'</section>';
  }).join('');
}
function group(selector,change){
  const btns=all(selector+' button');
  btns.forEach((btn,k)=>btn.addEventListener('click',()=>{
    btns.forEach((b,i)=>b.setAttribute('aria-pressed',String(k===i)));
    change(k);renderPairs();
  }));
}
group('#pair',n=>peer=n);
group('#format',n=>net=n===1);
renderPairs();

function scoreRow([metric,a,b,explanation],digits){
  const plot=(v,id)=>'<div class="score '+classes[id]+'"><span class="sr">'+titles[id]+'</span>'+
    (v===null?'<div class="missing"></div><b class="muted">未报告</b>':'<div class="scale"><i style="width:'+v+'%"></i></div><b>'+v.toFixed(digits)+'</b>')+'</div>';
  return '<div class="score-row"><div><strong>'+metric+'</strong><small>'+explanation+'</small></div><div class="plot">'+plot(a,1)+plot(b,2)+'</div></div>';
}
tabset('score',independent,obj=>obj.id,(d,i,panel)=>{
  panel.innerHTML='<div class="comparison"><aside><div class="section-tag">'+d.date+'<span></span>'+refs(d.url,d.link)+'</div>'+
    '<h3>'+d.label+'</h3><small>'+d.version+'</small><p>'+d.note+'</p><div class="takeaway"><b>读图结论</b><p>'+d.result+'</p></div></aside>'+
    '<div class="scores"><div class="legend"><b class="ge">Genie 3</b><b class="li">LingBot-World v2 '+(i?'14B':'Fast')+'</b></div>'+
    d.rows.map(row=>scoreRow(row,d.digits)).join('')+'</div></div>';
});

// Preserve each benchmark's units and missing observations in the offline export.
function exportCSV(){
  const out=[['来源','任务或版本','指标','Hy-Nomas 胜 (%)','平局 (%)','对手胜 (%)','净胜差 (百分点)','对手','Genie 3 分数','LingBot-World v2 分数','案例范围','原始资料']];
  for(const t of tests)for(const [name,k,w,tie,l] of t.rows){
    out.push(['Hy-Nomas-Bench',t.name,name,w,tie,l,((w-l).toFixed(1)),titles[k],'','',t.total+t.unit,source.pdf+'#page='+t.page]);
  }
  for(const d of independent)for(const [name,g,l] of d.rows){
    out.push([d.id+' '+d.date,d.version,name,'','','','','',g===null?'':g.toFixed(d.digits),l.toFixed(d.digits),d.label,d.url]);
  }
  const csv=out.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  a.download='world-models-2026-12-16.csv';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
el('#download').addEventListener('click',exportCSV);

const toggle=el('#toggle'),nav=el('#sections');
function menu(open){
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'收起导航':'打开导航');
  nav.classList.toggle('visible',open);
}
toggle.addEventListener('click',()=>menu(!nav.classList.contains('visible')));
document.addEventListener('click',event=>{if(!toggle.contains(event.target))menu(false)});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav.classList.contains('visible')){menu(false);toggle.focus()}
});
const chapters=all('#sections a').map(a=>[a,el(a.hash)]);
function highlight(){
  let id='';
  for(const [a,section] of chapters)if(section.getBoundingClientRect().top<Math.min(220,innerHeight*.32))id=a.hash;
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)id='#sources';
  for(const [a] of chapters){
    if(a.hash===id)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();
