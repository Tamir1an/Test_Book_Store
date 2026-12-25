'use strict';
const $ = (selector,root=document) => root.querySelector(selector);
const $$ = (selector,root=document) => Array.from(root.querySelectorAll(selector));
const price = n => n.toLocaleString('kk-KZ').replaceAll(',', ' ');
const idsText = ids => ids.length ? ids.join(', ') : 'Ештеңе табылмады';
const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
const versions=['1.0','1.1'];
let version='1.1';
function readForm(form) {
  const {query,category,min,max,stock} = form.elements;
  return {query:query.value,category:category.value,min:min.value,max:max.value,stock:stock.checked};
}
// Әр форманың өз өңдегіштері мен нәтиже аймағы бар.
function makeLibrary(parent, getVersion) {
  const form=$('#library').content.firstElementChild.cloneNode(true);
  const draw=()=>{
    const v=getVersion();
    const {items,error}=selectBooks(books,readForm(form),v);
    $('.count',form).textContent=items.length;
    $('.tag',form).textContent='Нұсқа '+v;
    const message=$('.message',form);
    message.hidden=items.length!==0;
    message.dataset.type=error?'error':'empty';
    message.innerHTML=items.length?'':'<h3>'+(error || 'Ештеңе табылмады')+'</h3><p>'+
      (error?'Баға сүзгісіндегі мәнді түзетіңіз.':'Сұрауды өзгертіңіз немесе сүзгілерді тазартыңыз.')+'</p>';
    // Карточка деректері тек books жиынынан алынады.
    $('.grid',form).innerHTML=items.map(b=>
      '<div class="book" data-id="'+b.id+'"><div class="art" style="--color:'+b.color+';--paperTone:'+editions[+b.id.slice(1)-1][0]+'">'+
      '<small>'+b.id+'</small>'+(parent.id==='mount'?bookCover(b):'')+'</div>'+
      '<div class="bookInfo"><p class="cat">'+b.category+'</p><h3>'+(parent.id==='mount'?'<button class="openBook" type="button">'+b.title+'</button>':b.title)+'</h3><p>'+b.author+'</p>'+
      '<div class="bookBottom"><b>'+price(b.price)+' ₸</b>'+
      (b.stock?'<span class="avail">Қолда бар</span>':'<span class="unavail">Қолда жоқ</span>')+
      '</div></div></div>').join('');
  };
  form.addEventListener('input',draw);
  form.addEventListener('change',draw);
  form.addEventListener('submit',event=>{event.preventDefault();draw();});
  $('.reset',form).onclick=()=>{form.reset();draw();};
  parent.append(form);draw();
  return {form,draw};
}
const screenLibrary=makeLibrary($('#mount'),()=>version);
function switchVersion(v) {
  version=v;
  $$('.versions button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===version)));
  screenLibrary.draw();
}
$$('.versions button').forEach(b=>b.onclick=()=>switchVersion(b.dataset.v));
function showSection() {
  const hash=['#catalog','#tests','#plan'].includes(location.hash)?location.hash:'#catalog';
  $$('main>section').forEach(s=>s.hidden='#'+s.id!==hash);
  $$('nav a').forEach(a=>{
    if(a.hash===hash) a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',showSection);showSection();
function enterData(form,values) {
  for(const [key,value] of Object.entries(values)) {
    const control=form.elements[key];
    if(key==='stock') control.checked=value;else control.value=value;
    control.dispatchEvent(new Event('input',{bubbles:true}));
    control.dispatchEvent(new Event('change',{bubbles:true}));
  }
}
function reproduce(t,v) {
  $('dialog').close();
  location.hash='catalog';showSection();
  switchVersion(v);
  $('.reset',screenLibrary.form).click();
  enterData(screenLibrary.form,t.input);
}
document.addEventListener('click',event=>{
  const link=event.target.closest('.reproduce');
  if(link)reproduce(cases[+link.dataset.t],link.dataset.version);
});

// Каталогтың DOM көшірмесін тексереміз. cases.js деректері selectBooks функциясына тәуелсіз.
function readOutput(form) {
  return {
    ids:$$('.book',form).map(card=>card.dataset.id),
    count:$('.count',form).textContent,
    message:$('.message',form).hidden?'':$('.message h3',form).textContent
  };
}
function evaluateCase(test,v) {
  const parent=document.createElement('div');
  parent.hidden=true;document.body.append(parent);
  try {
    const {form}=makeLibrary(parent,()=>v);
    const emptyForm=readForm(form);
    enterData(form,test.input);
    let resetOk=true;
    if(test.reset){
      const before=readOutput(form);
      $('.reset',form).click();
      resetOk=before.ids.length===0 && before.count==='0' && before.message==='Ештеңе табылмады'
        && same(readForm(form),emptyForm);
    }
    return checkForm(form,test,resetOk);
  } finally {parent.remove();}
}
function steps(t) {
  const f=t.input,actions=[];
  if(f.query)actions.push('сұрау енгізу «'+f.query.replace(/ /g,'␣')+'»');
  if(f.category)actions.push('санат таңдау «'+f.category+'»');
  if(f.min)actions.push('төменгі баға '+f.min);
  if(f.max)actions.push('жоғарғы баға '+f.max);
  if(f.stock)actions.push('«Қолда бар» тармағын белгілеу');
  if(t.reset)actions.push('бос тізімді тексеріп, «Тазарту» батырмасын басу');
  return 'Сүзгілерді тазарту'+(actions.length?', '+actions.join(', '):' және тізімді тексеру')+'.'+
    ((f.query||'').includes(' ')?' ␣ таңбасы бос орынды білдіреді.':'');
}
function expectedText(t){
  return (t.error || idsText(t.expected))+' ('+t.expected.length+')'+(t.reset?' — барлық өріс тазартылды':'');
}
let results=[];
function status(r) {
  if(!r)return '—';
  return r.pass?'<span class="pass">Өтті</span>':'<span class="fail">Қате</span>';
}
function renderCases(){
  const body=$('#rows');body.replaceChildren();
  let visible=0;
  cases.forEach((t,i)=>{
    const both=results[i]||[];
    if($('#failed').checked && !both.some(r=>!r.pass))return;
    visible++;
    const row=document.createElement('tr'),detail=document.createElement('tr');
    row.className='testRow';row.dataset.test=t.id;
    row.innerHTML='<td>'+t.id+'</td><td><button aria-expanded="false">'+t.title+'</button></td><td>'+t.kind+
      '</td><td>'+status(both[0])+'</td><td>'+status(both[1])+'</td><td aria-hidden="true">+</td>';
    detail.className='detail';detail.hidden=true;
    detail.innerHTML='<td colspan="6"><p><b>Талаптар</b> '+t.rule+' &nbsp; <b>Қадамдар</b> '+steps(t)+'</p>'+
      '<p><b>Күтілетін нәтиже</b> '+expectedText(t)+'</p>'+
      both.map((r,k)=>'<p><b>Нұсқа '+versions[k]+'</b> &nbsp;'+r.text+'</p>').join('')+
      '<button class="primary" data-play="'+i+'">▶ Тестті көрсету</button> '+versions.map(v=>'<button class="outline reproduce" data-version="'+v+'" data-t="'+i+'">Нұсқаны ашу '+v+'</button>').join('')+
      (t.reset?'Тексеруді аяқтау үшін «Тазарту» батырмасын басыңыз.':'')+'</td>';
    row.onclick=()=>{
      detail.hidden=!detail.hidden;
      row.classList.toggle('open',!detail.hidden);
      $('button',row).setAttribute('aria-expanded',String(!detail.hidden));
      row.lastElementChild.textContent=detail.hidden?'+':'−';
    };
    body.append(row,detail);
  });
  $('#nCases').textContent=($('#failed').checked?'Айырмашылықтар':'Барлық сценарий')+' ('+visible+')';
}
function runAll() {
  results=cases.map(t=>versions.map(v=>evaluateCase(t,v)));
  $('#metrics').innerHTML=versions.map((v,k)=>{
    const count=results.filter(pair=>pair[k].pass).length;
    const rate=Math.round(100*count/results.length);
    return '<div class="summary"><div class="sumhead"><h2>Нұсқа '+v+'</h2><strong>'+rate+
      ' %</strong></div><div class="progress"><div style="width:'+rate+'%"></div></div><p>Өткен тесттер '+count+
      ' / '+results.length+'. Айырмашылықтар — '+(results.length-count)+'.</p></div>';
  }).join('');
  $('#intro').hidden=true;$('#metrics').hidden=false;
  $('#failed').disabled=false;$('#export').disabled=false;$('#run').textContent='Қайта іске қосу';
  renderCases();
}
$('#run').onclick=runAll;
$('#failed').onchange=renderCases;
$('#export').onclick=()=>{
  const csv=[['Тест','Талаптар','Түрі','Сценарий','Қадамдар','Күтілетін нәтиже','Нұсқа','Нақты нәтиже','Нәтиже']];
  cases.forEach((t,i)=>versions.forEach((v,k)=>{
    const r=results[i][k];
    csv.push([t.id,t.rule,t.kind,t.title,steps(t),expectedText(t),v,r.text,r.pass?'Өтті':'Қате']);
  }));
  const data=csv.map(row=>row.map(s=>'"'+s.replaceAll('"','""')+'"').join(';')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));
  a.download='Polka-tests.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
$('#rules').innerHTML=rules.map(([id,title,desc])=>'<p><b>'+id+'. '+title+'.</b> '+desc+'</p>').join('');
$('#data').innerHTML=books.map(b=>'<tr>'+[b.id,b.title,b.author,b.category,price(b.price),b.stock?'Иә':'Жоқ']
  .map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('');
renderCases();

function checkForm(form,test,resetOk){
    const {ids,count,message}=readOutput(form);
    const expectedMessage=test.error || (test.expected.length?'':'Ештеңе табылмады');
    const pass=same(ids,test.expected) && message===expectedMessage && count===String(test.expected.length) && resetOk;
    return {pass,ids,count,message,resetOk,text:(message || idsText(ids))+' ('+count+')'+(resetOk?'':' — тазарту қатесі')};
}
