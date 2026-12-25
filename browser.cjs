// Playwright арқылы қосымша тексеру. Орнату реті README.md файлында.
// Нұсқа «Автотесттер» батырмасынан тәуелсіз таңдалады.
const {chromium}=require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL}=require('node:url');
const {cases}=require('./cases.js');
const target=pathToFileURL(process.argv[2]||path.join(__dirname,'index.html')).href;
(async()=>{
  const browser=await chromium.launch({headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const log={browser:'Chromium '+browser.version(),runs:[]};
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(target);
    const form=page.locator('#mount form');
    for(const v of ['1.0','1.1']){
      await page.locator('[data-v="'+v+'"]').click();
      for(const test of cases) {
        await form.locator('.reset').click();
        for(const [field,value] of Object.entries(test.input)){
          const widget=form.locator('[name="'+field+'"]');
          if(field==='category')await widget.selectOption({label:value});
          else if(field==='stock')await widget.setChecked(value);
          else await widget.fill(value);
        }
        let resetOk=true;
        if(test.reset){
          resetOk=await form.locator('.book').count()===0 &&
            await form.locator('.message h3').innerText()==='Ештеңе табылмады' &&
            await form.locator('.count').innerText()==='0';
          await form.locator('.reset').click();
          resetOk=resetOk && await form.evaluate(f=>Array.from(f.querySelectorAll('input,select'))
            .every(e=>e.type==='checkbox'?!e.checked:e.value===''));
        }
        const actual=await form.locator('.book').evaluateAll(cards=>cards.map(c=>c.dataset.id));
        const count=await form.locator('.count').innerText();
        const message=await form.locator('.message').isVisible()?await form.locator('.message h3').innerText():'';
        const expectedMessage=test.error || (test.expected.length?'':'Ештеңе табылмады');
        const pass=actual.join()===test.expected.join() && count===String(test.expected.length)
          && expectedMessage===message && resetOk;
        log.runs.push({version:v,id:test.id,expected:test.expected,actual,count,expectedMessage,message,resetOk,pass});
      }
      const failed=log.runs.filter(r=>r.version===v && !r.pass).map(r=>r.id);
      console.log(v,'өткен тесттер',cases.length-failed.length,'/',cases.length,failed);
      if(failed.join()!==(v==='1.0'?'TC03,TC10,TC11,TC20':'')) process.exitCode=1;
    }
    await page.locator('nav a[href="#tests"]').click();
    await page.locator('#run').click();
    const fromUI=await page.locator('.testRow').evaluateAll(rows=>rows.map(r=>[r.dataset.test,
      ...[3,4].map(i=>r.cells[i].innerText==='Өтті')]));
    if(fromUI.length!==cases.length) throw Error('Барлық жол көрсетілмеді');
    for(const r of log.runs)if(fromUI.find(row=>row[0]===r.id)[r.version==='1.0'?1:2]!==r.pass)
      throw Error('Автотест пен Playwright нәтижелері сәйкес емес '+r.id);
    const [csv]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
    const out=process.argv[3]||path.join(__dirname,'results');
    fs.mkdirSync(out,{recursive:true});
    await csv.saveAs(path.join(out,'Polka-tests.csv'));
    fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify(log,null,2)+'\n');
    if(errors.length)throw Error(errors.join('\n'));
    console.log('Кіріктірілген тест пен Playwright нәтижелері сәйкес келді.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
