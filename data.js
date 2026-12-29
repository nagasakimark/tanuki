/* Words, rules, prices, nights and story text. Edit here to change what students read. */
window.ICON = { // word -> picture (shown in the book, or when a word is held)
  red:'red', blue:'blue', green:'green', yellow:'yellow', black:'black', pink:'pink',
  hat:'hat', bag:'bag', fan:'fan', ribbon:'ribbon', hats:'hat', bags:'bag', fans:'fan', ribbons:'ribbon',
  two:'two', three:'three', four:'four', five:'five',
  apples:'apple', bananas:'banana', strawberries:'strawberry', peaches:'peach',
  carrots:'carrot', onions:'onion', cucumbers:'cucumber', cucumber:'cucumber',
  soccer:'soccer ball', baseball:'baseball', cats:'cat', cat:'cat', rabbit:'rabbit', rabbits:'rabbit', bird:'bird', birds:'bird', fish:'fish', rain:'rain',
  pen:'pen', eraser:'eraser', ruler:'ruler', notebook:'notebook', stapler:'stapler', magnet:'magnet', magnets:'magnet',
  swim:'swim', sing:'sing', cook:'cook', dance:'dance', run:'run', ski:'ski', jump:'jump', fly:'fly',
  birthday:'cake', drum:'drum', drums:'drum', kite:'kite', flowers:'flowers', goldfish:'goldfish', 'shaved ice':'ice'
};
window.NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
window.MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/* next to each other = a pair that a tanuki can mix up */
window.NAMES = [['Momo','モモ'],['Moko','モコ'],['Riku','リク'],['Rika','リカ'],['Hana','ハナ'],['Hina','ヒナ'],['Sora','ソラ'],['Sara','サラ'],['Yuki','ユキ'],['Yuka','ユカ'],['Kiki','キキ'],['Koko','ココ'],['Taro','タロ'],['Toro','トロ'],['Nami','ナミ'],['Nana','ナナ']];

/* Tonight's rules are drawn from these. fx is the chaos if you let the guest in. */
window.RULES = {
  bag:   {t:'item', color:'red',  obj:'bag',    text:'No red bags.',     why:'ししまいが 食べちゃうから', fx:'lion', boss:'ししまいが 来たー！！'},
  pinkbag:{t:'item',color:'pink', obj:'bag',    text:'No pink bags.',    why:'ししまいが さくらもちと まちがえるから', fx:'lion', boss:'ししまいが 来たー！！'},
  fan:   {t:'item', obj:'fan',                  text:'No fans.',         why:'ちょうちんの 火が きえるから', fx:'wind', boss:'火が きえたー！！'},
  hat:   {t:'item', obj:'hat',                  text:'No hats.',         why:'花火が 見えなくなるから', fx:'hats', boss:'ぼうしが とんでくー！！'},
  ribbon:{t:'item', color:'blue', obj:'ribbon', text:'No blue ribbons.', why:'金魚が エサと まちがえるから', fx:'fish', boss:'金魚が とび出したー！！'},
  blackhat:{t:'item',color:'black',obj:'hat',   text:'No black hats.',   why:'よる、ぜんぜん 見えないから', fx:'hats', boss:'ぶつかって ぼうしが とんだー！！'},
  magnet:{t:'have', obj:'magnet',               text:'No magnets.',      why:'まつりの かねに くっつくから', fx:'bell', boss:'かねが 止まらないー！！'},
  banana:{t:'count',obj:'bananas',              text:'No bananas.',      why:'みんな すべって ころぶから', fx:'toss', boss:'すべるー！！ みんな 気をつけろー！！'},
  tengu: {t:'who',  who:'tengu',                text:'No tengu.',        why:'こんやは 羽の 風が 強すぎるから', fx:'wind', boss:'すごい 風だー！！'},
  kasa:  {t:'who',  who:'kasa',                 text:'No umbrellas.',    why:'こんやは 雨が ふっちゃうから', fx:'rain', boss:'雨が ふってきたー！！'},
  cat:   {t:'who',  who:'cat',                  text:'No cats.',         why:'こんやは 金魚すくいの 日だから', fx:'fish', boss:'金魚が ねらわれてるー！！'}
};
window.PRICES = { oil:8, ink:6, dango:10, fines:[0,0,5,7,9,11], offer:6, pon:2, wish:6, eat:3, wanted:8, steal:8, easy:7 };
window.GATE = [0,0,0,14,16,18,19,20,21,0];      // the gate, night by night
window.PARTY = [9,9,9,4,4,4,4,4,4,3];            // this many tanuki inside in one night ends the game
window.CAUGHT = 3;                               // bribes found this many times ends the game

const LIKE=['carrots','onions','cucumbers','bananas','soccer','baseball','cats','rabbits'];
window.NIGHTS = [
  { level:'red bag', book:['red','blue','green','yellow','hat','bag','fan','ribbon'], total:6, colors:['red','blue','green','yellow'],
    boss:'しょうたいじょうと 同じなら OK！',
    script:[
      { who:'kappa', lines:[{t:'item',obj:'bag',color:'red'}], stamps:['ok'] },
      { who:'fox', lines:[{t:'item',obj:'bag',color:'red',seenColor:'blue'}], glow:true, boss:'あれ？ ちがう！ TANUKI! を おそう！' },
      { who:'kasa', lines:[{t:'item',obj:'hat',color:'blue'},{t:'item',obj:'fan',color:'green',seenColor:'yellow'}], boss:'ちがう ことばに スタンプ！' },
      { who:'tengu', shifty:true, lines:[{t:'item',obj:'hat',color:'yellow'},{t:'item',obj:'ribbon',color:'blue'}], boss:'あやしい？ でも よーく 見て！' }
    ], gen:[['item','item']], first:'ここからは まかせたぞ！' },
  { level:'I like peaches.', book:['two','three','four','five','apples','bananas','strawberries','peaches'], moon:16, total:10,
    boss:'「？」を タップして きいてみよう！', ask:'I like peaches.|Do you like peaches?', gen:[['count','like']], tip:'きくと、月が ひとつ すすむぞ',
    like:['apples','bananas','strawberries','peaches'] },
  { level:'No red bags.', book:['pen','eraser','ruler','notebook','stapler','magnet','ribbon','fan'], moon:16, total:10, pay:true,
    rules:[['bag','fan','hat','ribbon']], boss:'こんやから 「きまり」が あるぞ！', gen:[['item','have']], tip:'きまりを やぶる お客さんは NO！' },
  { level:'I can swim.', book:['swim','sing','cook','dance','run','ski','jump','fly'], moon:16, total:10, pay:true, bills:true, pon:true,
    rules:[['bag','fan','hat','ribbon','blackhat']], boss:'おわったら お金を はらうんだぞ！', ask:'I can swim.|Can you swim?', gen:[['item','can']], tip:'門の お金が 2回 はらえないと…？' },
  { level:'Here you are.', book:['carrots','onions','cucumbers','soccer','baseball','cats','rabbits','magnet'], moon:16, total:10, pay:true, bills:true, offers:true, child:true, wish:0,
    rules:[['bag','fan','hat','ribbon','magnet'],['tengu','kasa']], boss:'きまりが ふたつ！ コインにも 気をつけろ！',
    gen:[['item','like'],['item','have'],['item','can']], tip:'コインを もらう？ もらわない？', like:LIKE },
  { level:'My name is Momo.', book:['birthday','red','blue','green','yellow','black','pink','cucumber'], moon:22, total:12, pay:true, bills:true, offers:true, id:true, friend:0, wish:1, gag:0,
    rules:[['bag','fan','hat','ribbon','blackhat','pinkbag'],['cat','kasa','tengu']], boss:'つくえが いっぱいだ！ 紙は うごかせるぞ！', sample:['My name is Momo.','My birthday is May 5th.'],
    gen:[['name','item'],['bday','can'],['bday','item'],['name','like']], tip:'誕生日を タップ！ 妖怪カードと 月か 日が ちがえば TANUKI!', like:LIKE },
  { level:'WANTED', book:['carrots','onions','bananas','soccer','baseball','cats','rabbits','fly'], moon:22, total:12, pay:true, bills:true, offers:true, id:true, wanted:true, pon:true, wish:2,
    rules:[['bag','fan','hat','ribbon','banana','pinkbag']], boss:'大だぬきが 来るぞ！ ポスターを 見ろ！', sample:['I like blue.','WANTED'],
    gen:[['fav','item'],['fav','can'],['bday','like'],['item','can'],['count','fav']], tip:'大だぬきの へんそうは かんぺきだ！<br>ポスターと 同じ お客さんを さがせ！<br>まちがいの ちゅういは こんやから 1回だけ！', like:LIKE },
  { level:'I get up at six.', book:['swim','sing','cook','dance','run','ski','jump','fly'], moon:22, total:12, pay:true, bills:true, offers:true, id:true, q:'choose', mid:5, friend:1, wish:3, gag:1,
    rules:[['bag','fan','hat','ribbon','blackhat','magnet']], boss:'とちゅうで きまりが かわるかもしれん！', sample:['I get up at six.','I go to bed at ten.'],
    gen:[['up','can'],['bed','like'],['up','item'],['bed','have'],['bday','can']], tip:'こんやから しつもんは 自分で えらぶ！', like:LIKE },
  { level:'a blue cat', book:['cat','rabbit','bird','fish','red','blue','yellow','black'], moon:24, total:12, pay:true, bills:true, offers:true, id:true, q:'choose', seal:true, twins:true, pon:true, invite:true, wish:4,
    rules:[['bag','fan','hat','ribbon','banana','magnet'],['cat','kasa','tengu']], boss:'にせの ハンコが 出まわっているぞ！', 
    gen:[['up','item'],['bday','can'],['fav','like'],['name','have'],['bed','count']], tip:'ハンコも チェック！ ちがったら ハンコに TANUKI!', like:LIKE },
  { level:'Do you like cats?', book:['birthday','drums','swim','dance','carrots','onions','cat','rabbit'], moon:26, total:12, pay:true, offers:true, id:true, q:'build', seal:true, wanted:true, rush:true, gag:2, last:true,
    rules:[['bag','fan','hat','ribbon','blackhat','banana','pinkbag','magnet'],['cat','kasa','tengu']], boss:'さいごの 夜だ！ たぬきが いっぱい 来るぞ！', 
    gen:[['item','can','bday'],['item','like','fav'],['item','have','up'],['item','can','bed'],['count','like','name']], tip:'しつもんは 自分で つくる！ たぬきが 3びき 入ったら おしまいだ！', like:LIKE }
];
/* the endless night: rules change every six guests, three slips and it's over */
window.LONG = { level:'Long Night', book:['swim','dance','carrots','onions','pen','magnet','cat','birthday'], total:6, moon:14, pay:true, id:true, long:true, boss:'朝まで がんばれ！', like:LIKE,
  rules:[['bag','fan','hat','ribbon','blackhat','banana','pinkbag','magnet']], rules2:['cat','kasa','tengu'],
  gen:[['item','can'],['item','like'],['item','have'],['bday','can'],['fav','like'],['name','item'],['up','item'],['bed','can'],['count','fav']] };
window.WHOS = [['kappa','fox','kasa','tengu'],['ghost'],[],['cat'],[],['snow']];   // who joins the queue, and when
window.POOL = {
  color:['red','blue','green','yellow','black','pink'], obj:['hat','bag','fan','ribbon'],
  count:['apples','bananas','strawberries','peaches'], like:['carrots','onions','cucumbers','bananas'],
  have:['pen','eraser','ruler','notebook','stapler','magnet'], can:['swim','sing','cook','dance','run','ski','jump','fly'],
  seal:{color:['red','blue','yellow','black'],animal:['cat','rabbit','bird','fish']}
};
/* These never decide a case: easy to mix up by eye, or in Japanese. */
window.CONFUSE = [['blue','green'],['red','pink'],['red','green']];

/* one regular a night makes a wish. gift: how they help you afterwards */
window.WISHES = [
  { who:'kasa',  say:['I don’t like rain.','I want a kite.'],        want:'kite',     gift:'oil',  jp:'お礼に ランプを くれた！ もう 油は いらない！' },
  { who:'kappa', say:['I can swim.','I want a goldfish.'],           want:'goldfish', gift:'moon', jp:'お礼に 月を ひっぱってくれる！（まいばん ＋4）' },
  { who:'fox',   say:['I like red.','I want flowers.'],              want:'flowers',  gift:'slip', jp:'お礼に まちがいを 1つ ごまかしてくれる！（まいばん）' },
  { who:'cat',   say:['I can dance.','I want a drum.'],              want:'drum',     gift:'tip',  jp:'お礼に いい お客さんが 1コイン 多く くれる！' },
  { who:'snow',  say:['I don’t like hot days.','I want shaved ice.'],want:'ice',      gift:'moon2',jp:'さいごの 夜を ながく してくれる！（＋6）' } ];
window.WISHPIC = { kite:'a kite', goldfish:'a goldfish', flowers:'flowers', drum:'a drum', ice:'shaved ice' };

/* leaves from the forest: a tanuki you may let in on purpose */
window.FRIENDS = [
  { from:'I am Pon’s mom.', say:['I like the festival.','Please open the gate!'], jp:'ポンの お母さんだ。こんや、この もちもので 来るらしい。' },
  { from:'I am Pon’s grandpa.', say:['I can play the drums.','Please open the gate!'], jp:'ポンの おじいさんだ。こんや、この もちもので 来るらしい。' } ];

window.NEWS = {
  lion:['lion0','Lion! Lion!','I like bags!'], wind:['tengu_q0','No lights!','I can’t see!'], hats:['kasa_q0','Hats! Hats! Hats!','Where is my hat?'],
  fish:['cat_q1','Fish in the sky!','I like fish!'], bell:['ghost_q0','Ding! Dong! Ding!','I can’t sleep!'], rain:['snow_q0','Rain! Rain! Rain!','I don’t like rain!'],
  toss:['fox_q0','Bananas!','I can’t run!'], tanuki:['tanuki_eatq','Tanuki at the festival!','I like takoyaki!'], perfect:['boss2','A great gatekeeper!','Thank you!'],
  pon:['pon_q1','A small tanuki!','I like rice balls!'], a:['cat_q1','Happy festival!','I can dance!'], b:['ghost_q1','A big moon!','I like the moon!'], c:['kappa_q1','Happy festival!','I like cucumbers!']
};
window.ENDS = [ // id, title, English line, Japanese line, hint while it's still secret
  ['gate','The gate is closed.','“No coins. No festival.”','門の お金が はらえなかった…','I don’t have coins.'],
  ['party','Tanuki party!','“Takoyaki! Takoyaki!”','たぬきが いっぱい！ まつりは たぬきだらけに なった！','Four tanuki in one night'],
  ['coins','Goodbye, gatekeeper.','“Look! Many, many leaves!”','コインを もらいすぎて、門番を やめることに なった…','I want more coins!'],
  ['end','Good night, gatekeeper.','“Thank you! See you!”','十の夜が 終わった。でも、森から たいこの 音が 聞こえる…','Ten nights'],
  ['star','A gold gatekeeper!','“You are great!”','こんなに すごい 門番は 百年ぶりだ！','Four gold nights (4–10)'],
  ['dance','Tanuki can dance!','“We can play the drums!”','たぬきの たいこで、まつりは 大もりあがり！ もう へんそうは いらない。','Tanuki are my friends.'],
  ['all','Everyone, let’s dance!','“I like this festival!”','妖怪も、たぬきも、迷子の きつねも、みんなで おどった。さいこうの 夜だ！','Everyone is my friend.'],
  ['tanuki','I am a tanuki!','“Me, too! Let’s go!”','じつは、きみも たぬきだった…！？ 森で 楽しく くらしましたとさ。','A letter from the forest']
];
/* Real voices later: put e.g. voice/yes-i-do.mp3 in a voice folder and add 'yes-i-do' here.
   Any line not listed keeps its babble. */
window.VOICES = [];
