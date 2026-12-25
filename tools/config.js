'use strict';
// Yig'ish vaqtida server manzili va versiyani ui/config.js ichiga yozadi.
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'ui', 'config.js');
let text = fs.readFileSync(file, 'utf8');
const put = (key, value) => {
  if (value) text = text.replace(new RegExp(`(\\b${key}: )'[^']*'`), (_, a) => a + `'${value.replace(/[^\w.:/-]/g, '')}'`);
};
put('server', process.env.SERVER_URL);
put('version', process.env.APP_VERSION);
fs.writeFileSync(file, text);
console.log('Sozlama yozildi');
