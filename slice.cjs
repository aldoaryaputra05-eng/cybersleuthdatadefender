const fs = require('fs');
const file = process.argv[2];
const from = parseInt(process.argv[3], 10);
const to = parseInt(process.argv[4], 10);
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
console.log(lines.slice(from - 1, to).map((s, i) => (i + from) + ': ' + s).join('\n'));
