const shelf=$('#mount'),layout=document.createElement('div');
layout.className='layout';
layout.innerHTML='<button type="button" data-view="grid" aria-pressed="true" aria-label="Тор түрінде" title="Тор түрінде"><svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor"><rect x="2" y="2" width="7" height="7" rx="1.4"/><rect x="11" y="2" width="7" height="7" rx="1.4"/><rect x="2" y="11" width="7" height="7" rx="1.4"/><rect x="11" y="11" width="7" height="7" rx="1.4"/></svg></button><button type="button" data-view="list" aria-pressed="false" aria-label="Тізім түрінде" title="Тізім түрінде"><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"><path d="M3 4h1m4 0h9M3 10h1m4 0h9M3 16h1m4 0h9"/></svg></button>';
$('.rhead',shelf).append(layout);
layout.onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 shelf.classList.toggle('list',btn.dataset.view==='list');
 for(const item of layout.children)item.setAttribute('aria-pressed',String(item===btn));
};
shelf.addEventListener('click',e=>{
 const card=e.target.closest('.book');if(!card)return;
 const b=books.find(book=>book.id===card.dataset.id);
 $('#bookBody').innerHTML='<div class="art" style="--paperTone:'+editions[+b.id.slice(1)-1][0]+'">'+bookCover(b)+'</div>'+
 '<div class="description"><p class="eyebrow">'+b.category+'　/　'+b.id+'</p><h2 id="bookName">'+b.title+'</h2><p>'+b.author+'</p><div class="bookBottom"><b>'+price(b.price)+' ₸</b><span class="'+(b.stock?'avail':'unavail')+'">'+(b.stock?'Қолда бар':'Қолда жоқ')+'</span></div></div>';
 $('#detail').showModal();
});
$('#detail').onclick=e=>{if(e.target===$('#detail'))$('#detail').close()};
