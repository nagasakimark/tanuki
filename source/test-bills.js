const assert = require('node:assert/strict');
const vm = require('node:vm');
global.window = global;
require('../data.js');
require('../rules.js');
const source = require('fs').readFileSync(__dirname + '/../game.js', 'utf8');
function openBills(coins, owe = 0, night = 4) {
  const W = {coins, owe};
  const nodes = {};
  function el(tag, cls, innerHTML) {
    return nodes[cls] = {innerHTML, dataset:{}, children:[],
      classList:{toggle(){}}, append(...items){ this.children.push(...items) }};
  }
  const start = source.indexOf('function bills(');
  vm.runInNewContext(source.slice(start, source.indexOf('/*', start)) + '\nbills()', {
    W, Rules, S:{n:night,N:{}}, GATE, PRICES, WISHES:{}, el, $:()=>el('div','end'),
    icon:()=>'', has:()=>false, Sound:{paper(){}, tap(){}, thud(){}}, startNight(){}
  });
  return {W, nodes};
}
(async()=>{
  for (const debt of [0, GATE[3]]) {
    const due = GATE[4] + debt;
    const {W,nodes} = openBills(due,debt);
    assert.equal(nodes.ev, undefined);
    assert.equal(nodes.bills.children[0].disabled,true);
    assert.ok(nodes.wallet.innerHTML.endsWith('Wallet '+due+'   |   Bills '+due+'   |   Left 0'));
    await nodes.big.onclick();
    assert.equal(W.coins,0);
    assert.equal(W.owe,0);
    assert.match(openBills(due-1,debt).nodes.ev.innerHTML,/もちこし/);
  }
  const partial = openBills(16,16,5);
  await partial.nodes.big.onclick();
  assert.equal(partial.W.coins,0);
  assert.equal(partial.W.owe,18);
  const short = openBills(16,0,5);
  short.nodes.bills.children[1].onclick();
  short.nodes.bills.children[2].onclick();
  await short.nodes.big.onclick();
  assert.equal(short.W.coins,2);
  assert.equal(short.W.owe,18);
  assert.match(openBills(15,16,5).nodes.ev.innerHTML,/あと 1 コイン/);
  const {W,nodes} = openBills(GATE[4]+PRICES.oil);
  nodes.bills.children[1].onclick();
  assert.match(nodes.wallet.innerHTML,/Left 0$/);
  await nodes.big.onclick();
  assert.equal(W.oil,true);
  assert.equal(W.coins,0);
})().catch(error=>{console.error(error); process.exitCode=1});
