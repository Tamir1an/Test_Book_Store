// «Сөре» басылымдарының мұқабалары. Әр кітапқа жеке түстер мен өрнек берілген.
const editions=[
 ['#e4ebe5','#154b41','#fff8df','#b8e7b7','Python','негіздері'],
 ['#f2e7dc','#e96634','#241c19','#ffeec8','Python','тәжірибеде'],
 ['#e6e7ee','#272b51','#f5f0df','#aca6f6','Python','алгоритмдері'],
 ['#eeeae2','#f7efda','#24261f','#cd422d','Талдаушыға','арналған SQL'],
 ['#e3e9ec','#33588d','#f5f2e9','#b9e3eb','Графиктер','тілі'],
 ['#eee6d7','#dfa928','#23261d','#fcf4d5','Статистика','негіздері'],
 ['#f0e3e5','#e5a8b0','#401538','#ae232f','Түс пен','пішін'],
 ['#dfeae8','#076865','#f2f5da','#bedd94','Интерфейс','дизайны'],
 ['#ede7ef','#543665','#faf0da','#ddabf0','Қаріп','пен тор'],
 ['#e7e9e2','#324c3f','#e8f3d4','#c2de74','Бағдарламаны','тестілеу'],
 ['#f6e7dc','#f2d6b9','#3a201c','#cd4320','Қателерді','іздеу'],
 ['#e5e7ed','#314981','#fef6da','#f8a489','API','тестілеу']
];
const covers=new Map();
function bookCover(b){
 if(covers.has(b.id))return covers.get(b.id);
 const index=Number(b.id.slice(1))-1;
 const [paper,bg,ink,accent,a,c]=editions[index];
 const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
 const motifs=[
 ()=>repeat(24,i=>'<ellipse cx="108" cy="185" rx="89" ry="36" transform="rotate('+(i*6-60)+' 108 185)"/>'),
 ()=>repeat(9,i=>'<path d="M'+(14+i*20)+' 250v-'+(i*15+20)+'l20 -13v'+(i*15+20)+'Z" fill="'+(i%2?ink:accent)+'" stroke="none"/>'),
 ()=>repeat(27,i=>'<path d="M-10 '+(119+i*5)+' Q48 '+(240+i*2)+' 106 '+(144+i*3)+'T230 '+(140+i*6)+'"/>'),
 ()=>repeat(5,i=>'<path d="M33 '+(141+22*i)+'v-14a70 25 0 0 0 140 0v14a70 25 0 0 1-140 0" fill="'+(i%2?ink:accent)+'" stroke="none"/>')+'<ellipse cx="103" cy="127" rx="70" ry="25" fill="'+accent+'" stroke="none"/>',
 ()=>repeat(16,i=>'<path stroke-width="6" d="M'+(15+i*12)+' 255v-'+(88+54*Math.sin(.44*i))+'"/>'),
 ()=>repeat(22,i=>'<circle cx="105" cy="253" r="'+(i*7)+'" stroke="'+(i%3?ink:accent)+'" stroke-width="2"/>'),
 ()=>'<circle cx="74" cy="173" r="64" fill="'+accent+'"/><rect x="91" y="153" width="92" height="92" fill="'+ink+'" stroke="none"/><path d="M118 102 49 244h138Z" stroke="#ffedc5" stroke-width="3"/>',
 ()=>repeat(13,i=>'<rect x="'+(13+i*6)+'" y="'+(102+i*6)+'" width="'+(185-i*11)+'" height="'+(150-i*10)+'" rx="15"/>'),
 ()=>'<text x="8" y="235" font-family="Georgia" font-size="160" fill="'+accent+'">Әә</text>'+repeat(7,i=>'<path d="M0 '+(111+22*i)+'h205"/>'),
 ()=>repeat(30,i=>'<rect x="'+(20+i%6*29)+'" y="'+(110+Math.floor(i/6)*29)+'" width="22" height="22" fill="'+(i%7===0?accent:'none')+'"/>'),
 ()=>repeat(15,i=>'<circle cx="'+(94+i*3)+'" cy="176" r="'+(84-i*5)+'" stroke-width="2"/>'),
 ()=>repeat(12,i=>'<path stroke-width="3" d="M'+(i*10)+' 248l47-132h21l-47 132Z"/>')
 ];
 const titleSize=a==='Python'?48:Math.min(39,295/a.length);
 const out='<div class="cover" aria-hidden="true"><svg viewBox="0 0 210 290" xmlns="http://www.w3.org/2000/svg">'+
 '<rect width="210" height="290" fill="'+bg+'"/><g font-family="Manrope, Arial" fill="'+ink+'">'+
 '<text x="20" y="24" font-size="10" letter-spacing="1.1">'+b.author.toUpperCase()+'</text>'+
 '<text x="18" y="67" font-size="'+titleSize+'" font-weight="800" letter-spacing="-1.5">'+a+'</text>'+
 '<text x="20" y="93" font-size="'+Math.min(24,285/c.length)+'" font-weight="600">'+c+'</text>'+
 '<text x="20" y="276" font-weight="800" font-size="11" letter-spacing="2">СӨРЕ</text><text x="190" y="276" text-anchor="end" font-size="10">'+b.id+'</text></g>'+
 '<svg x="0" y="101" width="210" height="155" viewBox="0 101 210 155" overflow="hidden"><g fill="none" stroke="'+accent+'" stroke-width="1.45">'+motifs[index]()+'</g></svg></svg></div>';
 covers.set(b.id,out);return out;
}
