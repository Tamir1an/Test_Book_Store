// Көрсетілімде екі нұсқаның нақты формалары қатар тексеріледі.
const live=$('#live'), suite=$('#suite'), pauseButton=$('#pause');
cases.forEach((t,i)=>suite.add(new Option(t.id+' — '+t.title,String(i))));
let playback=0, paused=false, finished=false;
function setPaused(value){
  paused=value;
  pauseButton.textContent=paused?'▶ Жалғастыру':'Ⅱ Кідірту';
}
function waitForStep(ms,token){
  return new Promise(resolve=>{
    let last=performance.now();
    function tick(){
      if(token!==playback||!live.open)return resolve(false);
      const now=performance.now();
      if(!paused && !document.hidden)ms-=Math.min(now-last,100)*Number($('#pace').value);
      last=now;
      if(ms<=0)return resolve(true);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
const fieldNames={query:'Іздеу сұрауы',min:'Ең төменгі баға',max:'Ең жоғары баға',category:'Санат',stock:'Қолда бар'};
const cause={
 TC03:'1.0 нұсқасы бас және кіші әріптерді ажыратады. 1.1 нұсқасы үш кітапты да тапты.',
 TC10:'B02 дәл 5 000 теңге тұрады. 1.0 нұсқасы «<», ал 1.1 нұсқасы «≤» шартын қолданады.',
 TC11:'Екі шек те 5 000 теңге. Аралыққа бағасы дәл осы сомаға тең B02 кіреді.',
 TC20:'«ТЕСТІЛЕУ» сұрауын кіші әріпке ауыстырғаннан кейін B10 және B12 табылды.'
};
function preparePane(v,i){
 const node=document.createElement('div');
 node.className='pane';
 node.innerHTML='<div class="compareHead"><b>'+v+' · '+(i?'Түзетуден кейін':'Түзетуге дейін')+'</b><span class="verdict">Тексерілуде…</span></div>';
 $('.twins').append(node);
 const {form}=makeLibrary(node,()=>v);
 form.inert=true;
 $('.rhead h2',form).removeAttribute('aria-live');
 return {node,form,empty:readForm(form),resetOk:true};
}
function paintResult(p,t,r){
 p.node.classList.add(r.pass?'good':'bad');
 $('.verdict',p.node).innerHTML=status(r);
 const missing=t.expected.filter(id=>!r.ids.includes(id));
 if(missing.length){
  const m=document.createElement('div');m.className='missing';
  m.textContent='Табылмады — '+missing.join(', ');
  $('.grid',p.form).append(m);
 }
}
async function startPlayback(){
 const token=++playback;
 const sleep=ms=>waitForStep(ms,token);
 const batch=suite.value==='all'?cases:suite.value==='demo'?[9,2,10,19].map(i=>cases[i]):[cases[Number(suite.value)]];
 const counts=[0,0];
 setPaused(false);finished=false;
 live.scrollTop=0;
 $('#rail').innerHTML=batch.map(()=>'<span></span>').join('');
 function updateScore(n){
   $('#totals').textContent='Өткен тесттер　1.0  —  '+counts[0]+' / '+n+'　　 1.1  —  '+counts[1]+' / '+n;
 }
 $('#totals').textContent='Екі нұсқаға да бірдей шарттар беріледі.';
 for(const [j,t] of batch.entries()){
  const bar=$$('#rail span')[j];bar.className='now';
  $('#sequence').textContent=(j+1)+' / '+batch.length+'　'+t.kind+' тест';
  $('#caseName').textContent=t.id+'　'+t.title;
  $('#expect').textContent='Күтілетін нәтиже — '+expectedText(t);
  $('#action').textContent='Бастапқы тізім тексерілуде…';
  $('#reason').textContent='';
  $('.twins').replaceChildren();
  const panes=versions.map(preparePane);
  if(!await sleep(640))return;
  for(const [key,value] of Object.entries(t.input)){
   $('#action').textContent=fieldNames[key]+' → '+(key==='stock'?'✓':'«'+value.replaceAll(' ','␣')+'»');
   for(const {form} of panes){
    const control=form.elements[key];
    (key==='query'?control.parentElement:key==='category'?control:control.closest('label')).classList.add('focusField');
   }
   const typing=['query','min','max'].includes(key);
   if(!await sleep(160))return;
   for(let n=1;n<=(typing?value.length:1);n++){
    for(const {form} of panes)enterData(form,{[key]:typing?value.slice(0,n):value});
    if(!await sleep(typing?155:440))return;
   }
   if(!await sleep(320))return;
   $$('.focusField',live).forEach(el=>el.classList.remove('focusField'));
  }
  if(t.reset){
    $('#action').textContent='Сүзгілер тазартылуда…';
    for(const p of panes){
      const before=readOutput(p.form);
      $('.reset',p.form).click();
      p.resetOk=!before.ids.length && before.count==='0' && before.message==='Ештеңе табылмады' && same(readForm(p.form),p.empty);
    }
    if(!await sleep(600))return;
  }
  $('#action').textContent='Кітап нөмірлері, саны және хабарлар салыстырылуда…';
  if(!await sleep(560))return;
  const verdicts=panes.map((p,k)=>{
    const r=checkForm(p.form,t,p.resetOk);
    paintResult(p,t,r);if(r.pass)counts[k]++;
    return r;
  });
  updateScore(j+1);bar.className='done';
  const mismatch=verdicts.some(r=>!r.pass);
  $('#action').textContent=mismatch?'Күтілетін нәтижеден айырмашылық табылды.':'Екі нұсқа да тесттен өтті.';
  $('#reason').textContent=mismatch?(cause[t.id]||'Нәтиже күтілетін мәнге сәйкес келмеді.'):(t.error?'Қате мәнге дұрыс жауап берілді. Теріс тест сәтті өтті.':'Екі нұсқаның нәтижесі де күтілетін мәнге сәйкес келеді.');
  if(j+1<batch.length && !await sleep(mismatch?3000:1550))return;
 }
 finished=true;pauseButton.textContent='▶ Қайталау';
 $('#sequence').textContent='Аяқталды　'+batch.length+' / '+batch.length;
}
function openPlayback(mode){
 suite.value=mode;
 if(!live.open)live.showModal();
 startPlayback();
}
document.addEventListener('click',event=>{
 const play=event.target.closest('[data-play]');
 if(play)openPlayback(play.dataset.play);
});
pauseButton.onclick=()=>finished?startPlayback():setPaused(!paused);
$('#again').onclick=startPlayback;
suite.onchange=startPlayback;
$('#dismiss').onclick=()=>live.close();
live.addEventListener('close',()=>{playback++;$('.twins').replaceChildren();});
$('#report').onclick=()=>{
 live.close();location.hash='tests';showSection();$('#failed').checked=false;runAll();
};
