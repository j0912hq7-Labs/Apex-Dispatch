import {compileGroup,previewGroup} from './rules.js';

const get = id => document.getElementById(id);
const language = document.documentElement.lang;
const buttons = Array.from(document.querySelectorAll('.choices button'));
const slots = {
  base: 'codex/gpt-6-luna', fast: 'gemini/gemini-3.8-flash',
  code: 'codex/gpt-6.2-sol', deep: 'codex/gpt-6.3-astra',
  vision: 'codex/gpt-6.1-terra', long: 'gemini/gemini-3-pro'
};
const models = ['GPT-6 Luna','Gemini 3.8 Flash','GPT-6.2 Sol','GPT-6.3 Astra','GPT-6.1 Terra','Gemini 3 Pro'];
const labels = Object.fromEntries(Object.values(slots).map((id,i) => [id,models[i]]));
const config = {
  id:'jx-demo', name:'Apex Dispatch', slots, strategy:'economy',
  effort:true, lean:true, threshold:96000,
  keywords:language === 'ko'
    ? {fast:['번역해'], code:['함수를 구현'], deep:['교착 상태','근본 원인']}
    : {deep:['架构设计','跨模块','根因','死锁','root cause','deadlock']}
};
const {group} = compileGroup(config);
const levels = get('level').dataset.values.split('|');
function selectTask(index, animate=true) {
  const choice=buttons[index], text=choice.dataset.input;
  const sample={text, images:index===4, tokens:index===5 ? config.threshold : 512};
  const result=previewGroup(config,sample);
  const effort=group.rules.find(rule=>!rule.compact && rule.use===result.model)?.useEffort;
  const intensity=['low','medium','high'].indexOf(effort);
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
  get('question').textContent=text;
  get('extra').textContent=sample.images?get('extra').dataset.image:index===5?'96,000 tokens':'';
  get('model').textContent=labels[result.model];
  get('model').dataset.slot=result.slot;
  get('level').textContent=levels[intensity];
  get('level').parentElement.dataset.n=intensity+1;
  get('why').textContent=choice.dataset.why;
  if(animate) {
    const signal=document.querySelector('.signal');
    signal.classList.remove('fire');
    void signal.offsetWidth;
    signal.classList.add('fire');
  }
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>selectTask(i)));
selectTask(2,false);

// Same synthetic CRLF sample and length estimator as the Windows jx tool.
const slider=get('repeat'), heading=document.querySelector('.log h2');
const headingText=heading.innerHTML;
const line='2026-12-01 08:45:00 INFO device connected 123  \r\n';
const error='ERROR disk full 408\r\n';
function estimate(s) {
  let cjk=0;
  for(let i=0;i<s.length;i++){
    const code=s.charCodeAt(i);
    if(code>=0x2e80 && code<=0x9fff)cjk++;
  }
  return Math.ceil(cjk*1.1+(s.length-cjk)/3.6);
}
function logs() {
  const n=Number(slider.value), note='（此行连续出现 '+n+' 次）';
  const before=estimate(line.repeat(n)+error);
  const after=estimate(line+note+'\r\n'+error);
  const saved=((1-after/before)*100).toFixed(1)+'%';
  heading.innerHTML=headingText.replace('42',String(n));
  slider.style.setProperty('--v',100*(n-slider.min)/(slider.max-slider.min)+'%');
  get('count').value=n;
  get('repetition').textContent=note;
  get('inCount').textContent=before.toLocaleString(language);
  get('outCount').textContent=after.toLocaleString(language);
  get('saved').textContent=saved;
  get('fill').style.width=saved;
}
slider.addEventListener('input',logs);
logs();

const modal=get('viewer');
get('expand').addEventListener('click',()=>modal.showModal());
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
for(const link of document.querySelectorAll('.langs a')){
  const href=link.getAttribute('href');
  const rememberSection=()=>{link.href=href+location.hash};
  window.addEventListener('hashchange',rememberSection);
  rememberSection();
}

