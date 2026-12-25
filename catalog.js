// Оқу деректері. Баға бүтін теңгемен берілген. Кітаптар нөмірі бойынша реттеледі.
const books = [
  ['B01','Python негіздері','Мира Омарова','Код',4999,true,'#19534e','{ }'],
  ['B02','Python тәжірибеде','Арман Әлиев','Код',5000,true,'#eb713a','Py'],
  ['B03','Python алгоритмдері','Әлия Садықова','Код',5001,false,'#52529d','01'],
  ['B04','Талдаушыға арналған SQL','Арман Әлиев','Деректер',6200,true,'#b94332','SQL'],
  ['B05','Графиктер тілі','София Ким','Деректер',3400,true,'#3659a0','∑'],
  ['B06','Статистика негіздері','Мира Омарова','Деректер',4600,false,'#a85920','%'],
  ['B07','Түс пен пішін','Дина Исаева','Дизайн',3200,true,'#ae3d63','Aa'],
  ['B08','Интерфейс дизайны','София Ким','Дизайн',7100,true,'#206360','UI'],
  ['B09','Қаріп пен тор','Дина Исаева','Дизайн',2800,false,'#845699','Әә'],
  ['B10','Бағдарламаны тестілеу','Әлия Садықова','Тестілеу',3900,true,'#204c78','QA'],
  ['B11','Қателерді іздеу','Олег Пак','Тестілеу',5400,false,'#bd482e','?!'],
  ['B12','API тестілеу','Олег Пак','Тестілеу',6800,true,'#504081','API']
].map(([id,title,author,category,price,stock,color,mark]) =>
  ({id,title,author,category,price,stock,color,mark}));

// Екі нұсқаның айырмашылығы екі шартта.
// Тесттердің ақауды анықтайтынын тексеру үшін 1.0 нұсқасына әдейі қате енгізілді.
function selectBooks(data, fields, version) {
  const {query, category, min, max, stock} = fields;
  const from = min.trim(), to = max.trim();
  if ([from,to].some(s => s && (!/^\d+$/.test(s) || !Number.isSafeInteger(+s)))) {
    return {items:[], error:'Бағаны нөлден кем емес бүтін санмен көрсетіңіз.'};
  }
  if (from && to && +from > +to) {
    return {items:[], error:'Ең төменгі баға ең жоғарғы бағадан асып кетті.'};
  }
  // D01. 1.0 нұсқасында сұраудың әріп регистрі өзгермейді.
  const key = version === '1.0' ? query.trim() : query.trim().toLowerCase();
  const items = data.filter(book => {
    const match = [book.title, book.author].some(s => s.toLowerCase().includes(key));
    // D02. 1.0 нұсқасы бағасы шекке тең кітапты алып тастайды.
    const withinMax = !to || (version === '1.0' ? book.price < +to : book.price <= +to);
    return match && (!category || category === book.category)
      && (!from || book.price >= +from) && withinMax && (!stock || book.stock);
  });
  return {items,error:''};
}
if (typeof module !== 'undefined') module.exports = {books, selectBooks};
