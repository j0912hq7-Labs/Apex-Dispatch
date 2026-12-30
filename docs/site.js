import {grade,clean} from './core.js';
import {stage} from './scene.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,lang=root.lang;
const SEATS={S:1,M:2,L:3,XL:4},calm=matchMedia('(prefers-reduced-motion: reduce)');
let scene=null;try{scene=stage($('#stage'),{onReady:()=>$('.stage').classList.add('live')})}catch(e){console.warn('scene off:',e.message)}
if(!scene)$('#motion').hidden=true;

// hero: the product's own grading, live
const line=$('#line'),samples=JSON.parse(line.dataset.samples);let last='',own=false,timer=0;
function show(text){const g=grade(text);$('#tier').textContent=g;$('#seats').textContent=SEATS[g];$$('#grade .dots i').forEach((d,i)=>d.classList.toggle('on',i<SEATS[g]));if(g!==last){root.dataset.tier=g;scene?.grade(g);last=g}}
function mine(){if(own)return;own=true;clearTimeout(timer);$('#grade').setAttribute('aria-live','polite')}
line.addEventListener('focus',()=>{if(!own){mine();line.select()}});
line.addEventListener('input',()=>{mine();show(line.value)});
function play(i){if(own)return;const s=samples[i%samples.length];let n=0;
 if(calm.matches){line.value=s;show(s);return}
 (function type(){if(own)return;line.value=s.slice(0,++n);if(n<s.length)timer=setTimeout(type,46);else{show(s);timer=setTimeout(()=>play(i+1),3600)}})()}
const forced=new URLSearchParams(location.search).get('still');
if(forced){own=true;const s=samples[{S:0,M:1,L:2,XL:3}[forced]??3];line.value=s;show(s);scene?.still(Number(new URLSearchParams(location.search).get('t'))||2.2);globalThis.apexScene=scene;root.classList.add('still')}
else play(2);
if(scene&&!scene.playing){const b=$('#motion');b.classList.add('off');b.setAttribute('aria-label',b.dataset.play)}
$('#motion').addEventListener('click',e=>{const b=e.currentTarget,on=scene.toggle();b.setAttribute('aria-label',on?b.dataset.pause:b.dataset.play);b.classList.toggle('off',!on);if(!on)mine()});

// copy the one prompt
const prompt=$('#prompt').textContent;
$$('[data-copy]').forEach(b=>{const label=b.querySelector('span'),old=label.textContent;b.addEventListener('click',async()=>{
 const target=(b.dataset.copyTarget?$(b.dataset.copyTarget):null)||$('#prompt'),text=target.textContent;
 try{await navigator.clipboard.writeText(text)}catch{const r=document.createRange();r.selectNodeContents(target);const s=getSelection();s.removeAllRanges();s.addRange(r);if(!document.execCommand('copy')){target.scrollIntoView();return}s.removeAllRanges()}
 label.textContent=b.dataset.copy;b.classList.add('ok');setTimeout(()=>{label.textContent=old;b.classList.remove('ok')},2600)})});

// calls for a hundred messages
const hard=$('#hard');function calls(){const n=+hard.value,c=100+2*n;$('#hardOut').value=n;$('#calls').value=c;$('.us').style.setProperty('--w',c/4+'%');hard.style.setProperty('--v',n+'%');$('#less').textContent=Math.round((400-c)/4)+'%'}
hard.addEventListener('input',calls);calls();

// the guard, live
const gate=$('.gate'),say=JSON.parse(gate.dataset.say),ex=JSON.parse(gate.dataset.ex),ask=$('#ask'),tabs=$$('.tabs button');
function check(){const r=clean(ask.value),v=$('#verdict'),[b,c]=[v.querySelector('b'),v.querySelector('code')];
 v.dataset.kind=r.error?'stop':r.masked?'mask':'ok';b.textContent=r.error?say[r.error]:r.masked?say.mask.replace('{n}',r.masked):say.ok;c.textContent=r.masked?r.text:''}
tabs.forEach((t,i)=>t.addEventListener('click',()=>{tabs.forEach(x=>x.setAttribute('aria-pressed',x===t));ask.value=ex[i];check()}));
ask.addEventListener('input',()=>{tabs.forEach(x=>x.setAttribute('aria-pressed','false'));check()});check();

const viewer=$('#viewer');$('#expand').addEventListener('click',()=>viewer.showModal());viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{threshold:.35});$$('.race').forEach(x=>seen.observe(x));
$$('.langs a').forEach(a=>{const base=a.getAttribute('href'),keep=()=>{a.href=base+location.hash};addEventListener('hashchange',keep);keep()});
