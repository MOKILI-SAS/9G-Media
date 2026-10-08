const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

html = html.replace(/9G M%DIA/g, '9G MEDIA');
html = html.replace(/L\?TAfrique/g, "L'Afrique");
html = html.replace(/m?dia/g, 'm?dia');
html = html.replace(/bas? /g, 'bas? ?');
html = html.replace(/?conomie/g, '?conomie');
html = html.replace(/actualit?/g, 'actualit?');
html = html.replace(/M?dia/g, 'M?dia');
html = html.replace(/r?els/g, 'r?els');
html = html.replace(/concrtes/g, 'concr?tes');
html = html.replace(/r?f?rence/g, 'r?f?rence');
html = html.replace(/ /g, '? ');
html = html.replace(//g, '-');
html = html.replace(/L'Afrique se raconte/g, "L'Afrique se raconte");
html = html.replace(/-\?"/g, '-');

fs.writeFileSync('index.html', html, 'utf8');
