const assert = require('node:assert/strict');
const vm = require('node:vm');
global.window = global;
require('../data.js');
require('../rules.js');
const source = require('fs').readFileSync(__dirname + '/../game.js','utf8');
const classes = new Set(['away']);
const card = {style:{}, classList:{
  remove(key){ classes.delete(key) },
  toggle(key,on){ if(on) classes.add(key); else classes.delete(key) }
}};
const guest = {who:'fox', lines:[{t:'bday',v:[7,28]}],
  card:{name:0,bday:[9,21],fav:'red',up:6,bed:9}};
const draw = source.slice(source.indexOf('const factCard='),source.indexOf('function drawLines('));
vm.runInNewContext(draw+';drawCard(guest)',{
  guest, Rules, MONTHS, NAMES, P:{card}, S:{N:NIGHTS[5]},
  cut:()=>'',icon:()=>'',place(){},front(){}
});
assert.equal(classes.has('away'),false);
assert.equal(card.hidden,false);
assert.match(card.innerHTML,/September 21st/);
assert.doesNotMatch(card.innerHTML,/July 28th/);
