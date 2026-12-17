'use strict';
document.documentElement.classList.add('js');
const $ = selector => document.querySelector(selector);
const cn = document.documentElement.lang === 'zh-CN';
const lang = (en, zh) => cn ? zh : en;
const menu = $('.menu');
const nav = $('#nav');
const toggleMenu = open => {
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
};
menu.hidden = false;
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click',event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
$('.mast').addEventListener('focusout',event => {
  if (!$('.mast').contains(event.relatedTarget)) toggleMenu(false);
});
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => $(link.hash));
const locale = $('.locale');
const alternate = locale.getAttribute('href');
const landmarks = [...document.querySelectorAll('main section[id],main article[id],#honors')];
function syncSection() {
  const top = $('.mast').offsetHeight + 60;
  const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  let index = 0;
  sections.forEach((section,i) => { if (bottom || section.getBoundingClientRect().top <= top) index=i; });
  links.forEach((a,i) => i===index ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
  const here = landmarks.filter(el => {
    const r = el.getBoundingClientRect();
    return r.top <= top && r.bottom > top;
  }).pop();
  const hash = bottom ? '#contact' : (here ? '#'+here.id : links[index].hash);
  locale.setAttribute('href',alternate+(hash==='#about' ? '' : hash));
}
let queued=false;
function schedule() {
  if (queued) return;
  queued=true;
  requestAnimationFrame(()=>{syncSection();queued=false});
}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
addEventListener('load',schedule);
syncSection();
const copyButton=$('#copy-email');
if (navigator.clipboard && window.isSecureContext) {
  copyButton.hidden=false;
  copyButton.addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText('Abraham0206@sjtu.edu.cn');
      $('#copy-status').textContent=lang('Email address copied.','已复制邮箱地址。');
    } catch {
      $('#copy-status').textContent=lang('Select and copy the email address above.','请选中上方邮箱地址手动复制。');
    }
  });
}
const details=$('.publication-details');
details.addEventListener('toggle',()=>{
  if (!details.open) details.querySelector('video').pause();
});
// User-triggered illustration. The second robot yields at the shared passage.
const play=$('#play');
const paths=['a','b'].map(key=>{
  const path=$('#route-'+key),cart=$('#cart-'+key),length=path.getTotalLength();
  return t=>{
    const {x,y}=path.getPointAtLength(length*Math.max(0,Math.min(1,t)));
    cart.setAttribute('transform','translate('+x+' '+y+')');
  };
});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let frame,atEnd=false;
function draw(a,b) {paths[0](a);paths[1](b);}
function state(label) {play.querySelector('span').textContent=label;}
function reset() {
  cancelAnimationFrame(frame);
  play.disabled=false;
  atEnd=false;
  draw(0,0);
  state(reduce.matches?lang('Show destinations','显示终点'):lang('Play paths','播放路径'));
}
play.hidden=false;
reduce.addEventListener('change',reset);
reset();
play.addEventListener('click',()=>{
  if(reduce.matches) {
    atEnd=!atEnd;
    draw(+atEnd,+atEnd);
    state(atEnd?lang('Show start','显示起点'):lang('Show destinations','显示终点'));
    return;
  }
  play.disabled=true;
  state(lang('Playing…','播放中…'));
  const start=performance.now();
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function move(time) {
    const t=(time-start)/1000;
    draw(smooth(t/3.5),.18*smooth(t/1.1)+.82*smooth((t-2.2)/3.1));
    if (t<5.3) frame=requestAnimationFrame(move);
    else {
      play.disabled=false;
      state(lang('Replay paths','重新播放'));
    }
  }
  frame=requestAnimationFrame(move);
});
