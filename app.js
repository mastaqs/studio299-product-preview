'use strict';
const id=(s)=>document.getElementById(s);
const dialog=id('booking'),form=id('lead'),mobile=id('mobile'),done=id('done'),error=id('form-error');
function clear(){form.reset();form.hidden=false;done.hidden=true;error.hidden=true;mobile.removeAttribute('aria-invalid');}
for(const trigger of document.querySelectorAll('[data-book]'))trigger.addEventListener('click',()=>{clear();dialog.showModal();mobile.focus();});
id('close').addEventListener('click',()=>dialog.close());
id('finish').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',clear);
form.addEventListener('submit',e=>{
  e.preventDefault();
  const entered=mobile.value.replace(/[٠-٩]/g,x=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(x))).replace(/[۰-۹]/g,x=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x))).replace(/[\s()-]/g,'');
  if(!/^(?:05\d{8}|\+?9665\d{8})$/.test(entered)){
    error.textContent='أدخل رقمًا بصيغة 05 متبوعة بثمانية أرقام.';
    error.hidden=false;mobile.setAttribute('aria-invalid','true');mobile.focus();return;
  }
  form.reset();form.hidden=true;done.hidden=false;id('finish').focus();
});

const story=id('story-scroll');
const storyMq=matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 490px)');
if(story){
  const scenes=[...story.querySelectorAll('.scene')],ticks=[...story.querySelectorAll('.ticks i')];
  const captionTrack=story.querySelector('.story-caption');
  const captions=scenes.map(scene=>{
    const role=scene.querySelector('.next-label, .dialogue h3');
    const caption=document.createElement('span');
    const text=role?.textContent.trim()??'';
    const image=document.createElement('img');
    image.src='type/'+scene.dataset.captionArt+'.webp';
    image.alt=text;
    caption.append(image);
    captionTrack.append(caption);
    return caption;
  });
  let active=-1,raf=0;
  function paint(){
    raf=0;if(!storyMq.matches)return;
    const bounds=story.getBoundingClientRect(),pin=story.querySelector('.story-pin');
    const p=Math.max(0,Math.min(.9999,(pin.getBoundingClientRect().top-bounds.top)/Math.max(1,bounds.height-pin.offsetHeight)));
    const engage=Math.max(0,Math.min(1,(Math.max(72,(innerHeight-pin.offsetHeight)/2)+102-bounds.top)/102));
    captionTrack.style.setProperty('--label-scale',String(1+engage*.20));
    const index=Math.min(scenes.length-1,Math.floor(p*scenes.length));if(index===active)return;active=index;
    scenes.forEach((x,i)=>{x.classList.toggle('current',i===index);x.querySelector('[data-book]')?.setAttribute('tabindex',i===index?'0':'-1');});
    ticks.forEach((x,i)=>x.classList.toggle('on',i<=index));
    captions.forEach((caption,i)=>caption.classList.toggle('current',i===index));
    id('scene-count').textContent=String(index+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');
  }
  function schedule(){if(storyMq.matches&&!raf)raf=requestAnimationFrame(paint);}
  function sync(){active=-1;story.classList.toggle('animated',storyMq.matches);if(!storyMq.matches)story.querySelector('[data-book]')?.removeAttribute('tabindex');schedule();}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
  storyMq.addEventListener('change',sync);sync();
}


const puzzle=id('puzzle-closing');
if(story&&puzzle){
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const clamp=n=>Math.max(0,Math.min(1,n));
  const smooth=n=>n*n*(3-2*n);
  const page=puzzle.closest('main');
  const pieces=[
    {name:'b',start:.10,end:.76,arc:-19,sway:-9},
    {name:'d',start:.25,end:.98,arc:22,sway:9},
  ].map(p=>({...p,seed:id('story-puzzle-'+p.name),socket:id('puzzle-socket-'+p.name),traveler:id('puzzle-travel-'+p.name)}));
  let frame=0;
  const draw=()=>{
    frame=0;
    const h=innerHeight,box=puzzle.getBoundingClientRect(),bounds=story.getBoundingClientRect();
    const narrow=innerWidth<=680;
    const animate=motion.matches&&story.classList.contains('animated');
    const entry=smooth(clamp((h*.81-bounds.top)/Math.max(narrow?210:290,h*(narrow?.39:.42))));
    const minScale=narrow?.84:.70;
    const start=h*.98;
    const finish=Math.min(start-35,Math.max(h*.32,h-box.height+24));
    const raw=animate?clamp((start-box.top)/(start-finish)):1;
    const exit=animate?smooth(clamp((raw-.22)/.70)):0;
    story.style.setProperty('--story-grow',animate?String(minScale+(1-minScale)*entry):'1');
    story.style.setProperty('--story-leave',String(1-(narrow?.27:.34)*exit));
    story.style.setProperty('--story-fade',String(1-.92*exit));
    puzzle.style.setProperty('--loose-a',String(1-smooth(clamp((raw-.04)/.55))));
    puzzle.style.setProperty('--loose-c',String(1-smooth(clamp((raw-.17)/.65))));
    for(const p of pieces){
      if(!p.seed||!p.socket||!p.traveler)continue;
      const t=clamp((raw-p.start)/(p.end-p.start));
      const status=!animate?'static':t===0?'waiting':t===1?'fitted':'moving';
      page.dataset['handoff'+p.name.toUpperCase()]=status;
      if(status!=='moving')continue;
      const a=p.seed.getBoundingClientRect(),b=p.socket.getBoundingClientRect();
      const k=smooth(t),w=a.width+(b.width-a.width)*k;
      const x=a.left+(b.left-a.left)*k+Math.sin(Math.PI*k)*p.arc;
      const y=Math.max(a.top,h*.055)+(b.top-Math.max(a.top,h*.055))*k-Math.sin(Math.PI*k)*15;
      p.traveler.style.width=w+'px';
      p.traveler.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+(Math.sin(Math.PI*k)*p.sway)+'deg)';
    }
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw);};
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  motion.addEventListener('change',schedule);
  storyMq.addEventListener('change',schedule);
  schedule();
}


const gallery=id('systems-gallery');
if(gallery){
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const bridge=gallery.querySelector('.gallery-transition');
  let frame=0;
  const draw=()=>{
    frame=0;
    const top=bridge.getBoundingClientRect().top;
    const span=Math.max(180,innerHeight*.29);
    const amount=motion.matches?Math.max(0,Math.min(1,(innerHeight*.94-top)/span)):1;
    bridge.style.setProperty('--gallery-draw',String(amount));
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw);};
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  motion.addEventListener('change',schedule);
  schedule();
}
