// Кез келген қалтадан іске қосылады. Тек Node.js қажет.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'\n</style>')
  .replace(/<script src="(\w+\.js)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>');
fs.writeFileSync(process.argv[2]||path.join(__dirname,'Polka.html'),html);
