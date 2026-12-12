// Ghép các phần trong src/ thành game.js:  node build.js
const fs = require('fs'), path = require('path');
const parts = ['a-core', 'a2-audio', 'a3-fun', 'qb', 'b-models', 'c-st1', 'd-st2', 'e-st3', 'f0-end', 'f-end', 'g-room', 'g-admin', 'h-boot'];
const src = parts.map(p => fs.readFileSync(path.join(__dirname, 'src', p + '.js'), 'utf8')).join('\n');
fs.writeFileSync(path.join(__dirname, 'game.js'), '{\n' + src + '\n}\n');
new Function(fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8')); // kiểm tra cú pháp
console.log('game.js OK');
