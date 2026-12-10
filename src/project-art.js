// Original engineering illustrations. All shapes and labels below are authored
// constants. Only the project identifier and the bounded stage select a scene.
const p = (d, c = 'line') => '<path class="pa-' + c + '" d="' + d + '"/>';
const circle = (x, y, r, c = 'line') => '<circle class="pa-' + c + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
const rect = (x, y, w, h, c = 'line', rx = 0) => '<rect class="pa-' + c + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '"/>';
const group = (body, transform = '', c = '') => '<g' + (transform ? ' transform="' + transform + '"' : '') + (c ? ' class="pa-' + c + '"' : '') + '>' + body + '</g>';
const loop = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
const ground = y => p('M25 ' + y + 'H575', 'muted');
const grid = group(loop(24,i=>p('M'+(i*25)+' 0V260','grid')) + loop(11,i=>p('M0 '+(i*25)+'H600','grid')) +
  loop(4,i=>{const x=i%2?578:22,y=i<2?20:240;return p('M'+(x-4)+' '+y+'h8m-4 -4v8','muted');}));
const guide = d => p(d,'guide');
const dimensions = (a,b,y,top) => guide('M'+a+' '+top+'V'+(y+4)+'M'+b+' '+top+'V'+(y+4))+
  p('M'+a+' '+y+'H'+b+'m-6 -3 6 3-6 3M'+(a+6)+' '+(y-3)+'l-6 3 6 3','amber');
const cloud = (x,y,scale=1) => group(p('M0 7h25q4-12 16-8 8-18 25-8 6-4 13 2 11 0 13 13h20','distant'),'translate('+x+' '+y+') scale('+scale+')');
const hills = p('M-8 178 48 141 80 153 123 110 159 142 190 126 230 156 275 119 310 146 348 111 388 145 429 106 470 140 513 115 605 156V265H-8Z','terrain')+
  p('m90 146 33-36 14 26 9-8m260 6 23-28 17 25 7-6','distant');
const flowLines = (ys,amp=16) => group(ys.map((y,i)=>p('M17 '+y+'C90 '+y+' 111 '+(y+2)+' 159 '+(y-3)+'S250 '+(y-amp-i*2)+' 304 '+(y-amp)+' 412 '+(y+3)+' 466 '+y+' 545 '+(y-1)+' 584 '+(y+1),'flow')).join(''));
const tunnel = rect(25,35,550,181,'distant',12) + p('M45 35v18m508-18v18M45 199v17m508-17v17','muted');
const wheel = (cx,cy,r) => group(circle(0,0,r,'tire')+circle(0,0,r*.78,'hub')+
  group(loop(6,i=>group(p('M-1 -5 -6 '+(-r*.59)+' -2 '+(-r*.68)+' 4 -6Z','spoke'),'rotate('+(i*60)+')')),'','rotor')+circle(0,0,3.1,'glow'),'translate('+cx+' '+cy+')');
const lineStop = (x,y) => group(p('M-12 0h24M-7-2l6-18h3L8-2Z','marker')+p('M-4 -8h9','ink'),'translate('+x+' '+y+')');
const checkGate = group(rect(0,0,5,99,'steel')+p('M5 0q13-5 24 1t23-1v28q-11 4-23 0T5 28Z','shell')+
 loop(6,i=>rect(5+(i%3)*15+(Math.floor(i/3)%2)*7,3+Math.floor(i/3)*11,7,9,'flag')), 'translate(506 83)');

function carBody(stage) {
  const skin=stage===1?'wire':'shell';
  return group(
    p('M64 164l9-18 24-11 80-15 41-19q45-28 90-29 26 0 55 11l47 23 55 9 23 1 29 12 13 19-3 17-63 4q-3-31-36-31-31 0-35 32l-168 4q-2-35-36-35-31 0-36 35l-56-1-23-6Z',skin)+
    p('M204 119q50-39 101-41l-2 37-75 6Zm109-41q33 2 80 30l-79 7Z','glass')+
    p('M76 146q40-17 106-20l41-5m8 3 74-6 15 5-18 29-77 9-12-19m94 17 60-38 23-3-27 25-40 17Zm-77 10 156-10m71-36 32 8 17 16','panel')+
    p('m79 149 28-11 30-3-11 7-43 10Zm401-26 33 7 4 5-37-7Z','light')+
    p('m67 163 39 2 1 5-27-1Zm263-51 18-1m81-4 38 3 41 0 2-4-72-3Zm58 39 22 3-3 8-23-1Z','dark')+
    p('M229 161q79 4 130-9l-18 9-98 5Z','stripe')+
    (stage!==1?p('M105 136q68-17 107-14l-28 7-49 4Zm139-14 64-3-54 9-26 10Zm125-31 31 14-22-3Z','glint')+
      p('m218 118 24-13 35-14-28 17Zm100-34 19 5 33 16-38-12Z','glint')+
      p('M93 156l26-6m-22 8 24-6m-20 8 23-6m347-15 21 5m-23-2 19 4','detail'):'')+
    wheel(179,166,27)+wheel(426,162,26)+
    (stage>2?p('M354 134h12l-7 9h-14Z','light'):'')
  );
}
function car(stage) {
  let background='', foreground='', shift='';
  if(stage===1)background=dimensions(179,426,214,179)+guide('M39 165h515M178 117v81m248-86v79')+p('M47 73h48m-48 6h28','muted');
  if(stage===2){background=tunnel+flowLines([73,91,109],32)+ground(197);foreground=group(p('M27 159c58-12 91-13 125-29m319 17q54 2 104 21','flow'))+loop(2,i=>rect(145+i*246,195,67,8,'steel',3));}
  if(stage===3){background=ground(198)+p('M35 205h530m-515 15h60m40 0h60m40 0h60m40 0h60m40 0h60','track');foreground=lineStop(87,195)+lineStop(517,191);shift='advance';}
  if(stage===4){background=hills+checkGate+lineStop(82,194)+ground(199)+p('M10 225h580m-550-11h55m42 0h55m42 0h55m42 0h55m42 0h55','track');shift='advance';}
  return background+group(carBody(stage),'',shift)+foreground;
}

function satellite(stage) {
  const boom = (sign) => group(group(
    p('M22 -8h24v16H22Z','steel')+p('M42 -24 158-24 158 24 42 24Z',stage===1?'wire':'solar')+
    loop(8,i=>p('M'+(46+i*15)+' -23v45','cell'))+
    loop(4,i=>p('M44 '+(-18+12*i)+'h112','cell'))+p('M43 0h114','hi'),
    '',stage===2?'unfold':''),'scale('+sign+' 1)');
  return group(boom(1)+boom(-1)+p('m-24-19 26-11 23 15 1 43-25 11-25-16Z',stage===1?'wire':'shell')+
    p('m-24-19 23 15 26-11M-1-4l2 42','panel')+
    p('M-12 -24v-11l14-6 12 7-1 10','steel')+p('M-20 -49q16 31 47 11l-47-11Z','shell')+
    p('M3 -41 0-55m-3-1 6 1','hi')+circle(0,-55,2,'glow')+
    p('m8 15 0 9 10-4v-8z','glass')+
    p('m-8 31-6 13 10 4 5-12m10-5 3 12 9-3-4-13','dark'),
    'translate(300 125) rotate(-17) scale(1.18)');
}
function space(stage) {
  const stars=loop(25,i=>circle(28+((i*137)%550),25+((i*i*7+37*i)%178),i%4===0?1.8:.9,'star'));
  let bg=stars,fg='';
  if(stage===1)bg+=dimensions(123,486,220,179)+guide('M97 151 502 48M252 47l79 176');
  if(stage===2){
    bg=rect(49,35,502,176,'distant',10)+ground(217)+p('M277 203h46l-10-21h-26Z','steel');
    fg=group(guide('M-43-25l-13-35v51l13 36m86-51 13-35v51L43 26')+
      p('M-53-46q-30-1-53 20m3-8-3 8 10-1m149-19q30-1 53 20m-3-8 3 8-10-1','signal'),
      'translate(300 125) rotate(-17) scale(1.18)');
  }
  if(stage===3){bg+=p('M-25 273Q187 136 398 203q109 31 216 3','earth')+p('M-12 257Q188 132 400 194','hi')+guide('M33 178Q217-37 565 64')+circle(158,85,4,'glow')+circle(482,46,4,'glow');fg=p('m300 162-13 37 24-4Z','cone');}
  if(stage===4){bg+=p('M-12 269Q202 112 444 186q98 30 183 16V270Z','earth')+p('M-8 260Q202 103 445 178','hi')+
    p('M49 232 102 212 129 214 177 181l51 10 26-12 31 14-10 14-27 6-11 16-65 12m173-58 16 17 31 5 30 16 35-6 32 16','continent');
    fg=p('M312 150 405 204 459 192Z','cone')+p('M312 150 405 204m-93-54 147 42','beam')+
      p('m389 204 61-15 25 9-60 17Z','amber')+guide('m465 191 25-49')+
      rect(466,71,88,65,'inset',4)+rect(472,77,76,52,'glass',1)+
      p('m473 114 13-11 14 2 15-16 13 3 18-11v15l-12 10-15-2-13 14-15-4-18 12Z','continent')+
      p('M477 92V81h12m44 0h11v11m0 20v12h-12m-44 0h-11v-11','lightline');}
  return bg+group(satellite(stage),'',stage>=3?'orbit':'')+fg;
}

function rig() {
  return group(p('M203 133h171v9H203Z','steel')+p('M251 133 276 38h16l26 95Zm9-1h49l-25-88Z','shell')+
    p('m259 117 46-18-34-18 25-14-18-12m-21 68 52 0m-43-28h34m-26-19h21m-17-15h13','panel')+
    p('M274 34h21v6h-21Zm-6-5 30 0m-6 10 25 77','light')+
    rect(211,109,44,23,'shell',2)+p('M217 114h15v9h-15Z','glass')+p('M239 115h11m-11 4h11m-11 4h11','muted')+
    rect(322,109,44,24,'shell',2)+p('M323 107v-6h28v6m-23 10h15m-15 5h15m-9-15v-11','hi')+
    loop(4,i=>p('M'+(216+i*46)+' 142l-3 8h10l-3-8','steel'))+p('M282 42v93h4V42','amber'));
}
function rockBed(stage) {
  const layers=['M0 151q75-9 146-2t151-2q94-14 173 2t130 4v110H0Z','M0 176q105 13 187-1t172-2q129 21 241 6v85H0Z','M0 209q83-14 183-3t161-2q118-15 256 10v50H0Z','M0 243q111-13 205-7t165-4q126-12 230 5v30H0Z'];
  return layers.map((d,i)=>p(d,['strata1','strata2','strata3','strata4'][i])).join('')+
  loop(48,i=>{const x=12+((i*97)%575),y=157+((i*29)%88);return p('M'+x+' '+y+'l'+(i%3===0?12:4)+' '+(i%3===0?-2:0),'rock');})+
  (stage===4?p('M46 205q140-28 251 3t258 0','vein'):'');
}
function drill(stage) {
  let bg=stage===1?ground(151):rockBed(stage), fg='';
  if(stage===1)bg+=p('M18 173q107 11 196-2t171 1q97 12 196 5M18 205q96-15 181-2t162-2q99-16 222 3M18 229q130-8 207-2t177-8q86-7 179 4','muted')+
    guide('M284 22v213M176 137h232')+dimensions(209,373,154,145)+p('M284 203h58m-9-4 9 4-9 4','amber');
  if(stage===2)fg=guide('M292 175 397 114')+rect(392,43,160,79,'inset',5)+group(
    rect(4,7,100,31,'steel',7)+p('M2 13 9 8h19v7H12v15h16v8H9l-7-5Z','shell')+
    p('M30 12h59l8 3v15l-8 3H30Z','core')+
    p('m41 13 4 17m18-17 5 17m11-17 4 17','rockdark')+p('M28 9h72v6H28Zm0 22h72v6H28Z','steel')+
    p('M101 7h14v31h-14Z','shell'),'translate(411 58)');
  const bottom=stage===1?172:stage===2?180:stage===3?208:235;
  fg+=p('M279 140v'+(bottom-143)+'l5 7 6-7V140','casing')+
    group(loop(Math.floor((bottom-144)/8),i=>p('M281 '+(145+i*8)+'l7 4','amber'))+p('m278 '+(bottom-4)+' 6 8 7-8','hi'),'','bore');
  if(stage===3)fg+=p('M305 171v27m-5-6 5 7 5-7','light')+guide('M299 205h76');
  if(stage===4)fg+=guide('M294 226l68-11 26-79')+rect(386,67,146,70,'inset',5)+
    p('M407 107 491 80q12-1 14 13l-88 29q-12 0-10-15Z','core')+
    p('m417 103 7 16m12-22 8 15m12-22 8 15m12-22 7 15','rockdark')+p('M400 128h114','muted');
  return bg+rig()+fg;
}

function planeBody(stage) {
  return group(p('M65 124q8-10 43-15l127-4 95-62 27-1-54 64 100 2 52-35 17 0-26 41 38 4q12 2 17 7l-55 7 27 42-17 1-53-38-100-1 54 69-24-1-99-69-128-4q-33-2-40-7Z',stage===1?'wire':'shell')+
    p('M74 124h364m-203-18 50 4 46-49-67 45m-27 28 53-4 46 56-70-48m158-27 28-18-16 21m-13 16 27 21-14-23','panel')+
    p('M105 114q-12 5-13 9h15l12-10zm-14 11q3 6 15 7l11-1-11-6Z','glass')+
    (stage!==3?p('m260 79 24-2 9 1 3 7-5 5-28 3-10-3 1-6Zm0 81 26 3 7 3 1 6-6 3-29-3-8-4 1-5Z','steel'):'')+
    p('m303 90 19-4-12 16m-6 46 19 6-12-17M166 117h44m-44 11h44','hi')+
    p('M395 118h41l17 5-17 7h-42l25-7Z','stripe'),
    'translate(20 -5) rotate(-6 285 125)');
}
function plane(stage) {
  let bg='',fg='';
  if(stage===1)bg=dimensions(81,515,224,148)+guide('M61 129 539 78M329 24l21 193')+p('M95 62h44m-44 6h28','muted');
  if(stage===2){
    // A front elevation compares the unloaded reference with the flexed wing.
    return ground(211)+guide('M62 117H538')+p('M254 193h92l-18 17h-57Z','steel')+
      p('M282 148h36l12 48h-60Z','steel')+p('m299 116-234 27v9l224-18h23l222 18v-9l-234-27Z','shell')+
      p('M70 146q105-14 205-22m50 0q107 9 201 22','panel')+
      p('M289 120q-12-4-10-17l8-10 6-31h12l6 31 7 10q3 11-11 17Z','shell')+
      circle(299,124,24,'shell')+p('M285 116q13-12 28 0l-4 4h-19Z','glass')+
      [104,174,428,498].map(x=>group(p('M0 0v29m-6-7 6 7 6-7','signal'),'translate('+x+' 92)')).join('')+
      p('M548 117v32m-5-28 5-4 5 4m-10 24 5 4 5-4','amber');
  }
  if(stage===3){bg=rect(39,35,526,183,'distant',9)+ground(222)+guide('M132 164h89m140-3h85')+
    p('M213 190h159l10 9H203Zm15 11-9 14m144-14 9 14','steel');fg=p('M347 75v-12m-6 6 6 6 6-6m82 61v18m-5-5 5 5 5-5','signal');}
  if(stage===4){bg=hills+cloud(25,55,.7)+cloud(383,59,1.2)+guide('M61 118q86-69 176-62t145 18l136-25')+circle(66,113,3,'glow')+circle(516,49,3,'glow');fg=p('M469 103q48-14 110-11m-105 20q57-13 109-9','flow');}
  return bg+group(planeBody(stage),'',stage===4?'climb':'')+fg;
}

function subBody(stage) {
  return group(
    p('M136 112q10-28 56-35 47-10 113-5 85 1 125 30l32 27-20 22-38 14-191 6q-54 0-75-27l-7-14Z',stage===1?'wire':'shell')+
    p('M160 98q102-23 212-7 31 3 52 13M143 141q85 20 222 8l63-9m-249 20 11 14h147l16-13','panel')+
    p('M234 73l11-23h62l16 21m-82-22 9-7h38l10 7m-30-7V29h15v8h-9v5','steel')+
    p('M323 150l68-22 19 0-29 23-30 8Z','stripe')+
    circle(183,120,29,'steel')+circle(183,120,22,'glass')+circle(177,113,5,'light')+
    loop(3,i=>circle(244+i*37,112,10,'steel')+circle(244+i*37,112,6,'glass'))+
    p('m409 102 21-25 21 1-4 35m-8 38 17 21-26-1-20-18M451 123h23v7h-23','steel')+
    group(p('M0 3q-13-16-9-24 13 3 12 21m-2-1q17 14 10 21-12-1-13-16Z','shell'),'translate(476 126)')+
    p('M199 165l-9 16h150l11-14m-150 10h135','hi')+
    (stage===4?rect(246,165,56,9,'steel',2)+p('M250 174h48','amber'):'')
  );
}
function undersea(stage) {
  let bg='',fg='';
  if(stage===1)bg=dimensions(133,477,215,165)+guide('M92 130h418m-327-74v121');
  if(stage===2){bg=rect(54,40,491,158,'tank',50)+rect(65,49,470,139,'distant',42)+loop(9,i=>p('M'+(95+i*51)+' 42v10m0 131v13','muted'));fg=p('M85 94v28m-5-6 5 6 5-6m415 26v-28m-5 6 5-6 5 6','signal')+
      group(circle(0,0,16,'steel')+p('M-10 6a12 12 0 1 1 20 0M0 0l7-7','lightline')+circle(0,0,2,'glow'),'translate(80 62)');}
  if(stage===3)bg=p('M24 61v150q0 11 11 11h527q12 0 12-12V61','hi')+p('M25 63q27-7 55 0t55 0 55 0 55 0 55 0 55 0 55 0 55 0 55 0 55 0','muted')+
    loop(18,i=>p('M'+(38+i*30)+' 210v11','muted'))+guide('M75 181q87 38 271 4t188-83')+
    [75,520].map((x,i)=>circle(x,i?128:182,8,'amber')+circle(x,i?128:182,2,'glow')).join('');
  if(stage===4){bg=p('M-7 206 43 191 70 159 97 187 133 200 179 211 240 192 313 208 363 186 411 195 478 178 494 193 534 173 608 192v70H-7Z','terrain')+
    p('m36 199 18-25 6-32 7 30 14-12 7 28m399 5 6-28 7 13 3-23 9 31','steel');
    fg=p('M270 182 191 216 350 218Z','cone')+p('M270 182 191 216m79-34 80 36','beam')+
      p('m177 215 91-7 94 10-95 8Z','amber')+guide('M347 217l100-65')+
      rect(449,64,100,83,'inset',5)+loop(4,i=>rect(459+i*20,75,18,61,i===3?'core':'steel',1))+
      p('m461 112 19-5 20 5 19-17 18 4m-76 25 20-5 19 4 19-16 18 4','hi');}
  return bg+group(subBody(stage),stage>1?'translate(4 10) scale(.98)':'',stage>=3?'dive':'')+fg;
}

function trainBody(stage) {
  return group(
    p('M46 160q6-13 34-27l60-33q25-12 68-13h161v76H46Z',stage===1?'wire':'shell')+
    p('M376 87h175l8 9v67H376Z',stage===1?'wire':'shell')+
    p('M80 141q25-17 63-35l29-8-14 13-53 26Z','glass')+
    p('M60 150q25-6 63-21l53-11h192v8H177q-37 2-64 12l-36 15Zm316-32h182v8H376Z','stripe')+
    loop(7,i=>rect(173+i*22,99,15,11,'glass',2))+loop(6,i=>rect(390+i*25,99,17,11,'glass',2))+
    p('M327 97h26v46h-26Zm195 0h25v46h-25Z','panel')+
    p('M372 91v70m-327-1h511v7H68Z','steel')+p('M60 149q8-6 19-9l-2 5-18 7Z','light')+
    p('m268 85 9-10 15-6-13-7h-20m18 13 4 10m-19-24h30','hi')+
    [130,150,320,339,402,422,511,530].map(x=>wheel(x,165,9)).join('')
  );
}
function rail(stage) {
  let bg='',fg='';
  if(stage===1)bg=dimensions(48,557,209,172)+guide('M34 162h536M111 85h447');
  if(stage===2){bg=tunnel+ground(192);fg=loop(4,i=>group(circle(0,0,11,'steel')+circle(0,0,3,'glow')+p('m-9 0h18m-9-9v18','muted'),'translate('+[140,329,412,520][i]+' 181)'))+p('M59 181h43m-11-4 11 4-11 4','signal')+
    rect(410,40,123,38,'inset',4)+p('M421 46v24h100','muted')+
    p('M423 48q18-2 38 9t39 10h19','signal');}
  if(stage===3)bg=ground(177)+ground(186)+loop(16,i=>p('M'+(31+i*35)+' 177l-7 10','track'))+p('M61 64v110m-6-113h108M405 42v36m-344-16 344-20 151-2','muted')+p('M519 185v-53m-5-22h15v23h-15Z','steel')+circle(522,117,3,'glow');
  if(stage===4){fg=p('M521 174v-46h24v15h-24','steel')+p('m526 135 3 3 8-6','lightline');bg=hills+cloud(123,60,.67)+p('M-2 177h604v15H-2Z','steel')+p('M-5 195h612','hi')+
    loop(6,i=>p('M'+(i*105-8)+' 194v67m8 0v-26q0-38 44-38t44 38v26','track'))+
    p('M63 58v117m-7-117h159m229-18v133m-10-133h71M65 60q197 27 378-19','muted');}
  return bg+group(trainBody(stage),'',stage>=3?'advance':'')+fg;
}

// The starting concept uses a filled side/plan view and construction pencil arcs.
// A measured wire drawing first appears when the learner earns the blueprint.
function concept(key) {
  const leftGuide = p('M81 171a103 103 0 0 1 85-106m278 112a86 86 0 0 1 58-110','pencil')+
    p('M63 187h95m282 0h96M89 65h50m315 141h46','pencil')+
    loop(7,i=>p('M'+(88+i*6)+' 187v'+(i%3===0?7:3),'muted'));
  const backdrop = p('M35 176q71-40 131-37t164-29 233-28l-5 9q-107 1-212 49t-181 11q-72-13-130 31z','wash')+
    p('M53 181q69-27 124-22m155-39q109-39 212-40','pencil');
  const subjects={
    car:()=>group(carBody(0),'translate(-24 -12) scale(1.08)'),
    space:()=>satellite(0),
    drill:()=>group(rig()+p('M280 142v39l4 8 5-8v-39','steel')+loop(4,i=>p('m281 '+(147+i*8)+' 7 5','amber')),'translate(-43 -11) scale(1.19)'),
    plane:()=>planeBody(0),
    undersea:()=>subBody(0),
    rail:()=>trainBody(0)
  };
  return backdrop+leftGuide+subjects[key]();
}
const conceptLabels = {
  car:'The initial supercar concept shows a low body, curved roof and two large wheels.',
  space:'The satellite concept shows the central instrument body between two solar arrays.',
  drill:'The drilling concept shows the mast, winch platform and suspended drill string.',
  plane:'The aircraft concept shows the swept wings and two engines in plan view.',
  undersea:'The submersible concept shows the pressure hull, observation window and propeller.',
  rail:'The train concept shows a streamlined cab attached to the first carriage.'
};

const projects = {
  car:{draw:car,title:'Supercar',scenes:['A side-view blueprint shows the body, wheel centres and wheelbase.','Airflow traces curve over the car in a wind tunnel.','The assembled prototype is stationary on a test stand while its wheels rotate against paired rollers.','The finished supercar passes the flag on a marked mountain test circuit.']},
  space:{draw:space,title:'Space programme',scenes:['The satellite drawing shows the mounts, antenna and camera on the instrument body.','The two solar arrays open on either side of the satellite. Dashed lines mark their folded positions.','The simulated satellite follows an orbital arc with its camera pointing towards the model Earth.','An imaging cone meets a marked ground footprint. The inset shows the captured Earth image.']},
  drill:{draw:drill,title:'Core drilling',scenes:['A section drawing shows the rig above the planned borehole and the boundaries between rock layers.','An enlarged cutaway shows a cylindrical rock core sitting inside the core barrel.','The pilot borehole passes through the upper rock layers to its marked test interval.','A deeper bore meets the marked rock layer. A recovered cylindrical core is displayed above ground.']},
  plane:{draw:plane,title:'Aircraft',scenes:['A plan drawing shows the wings, engines and tail of an aircraft.','A front view shows downward test loads on the wings. The loaded wingtips bend below the dashed unloaded position.','The glider prototype sits on an assembly stand with its wings and tail fitted.','The aircraft flies above a mountain range along a test route with marked positions.']},
  undersea:{draw:undersea,title:'Submersible',scenes:['A side-view drawing locates observation equipment on the hull and the propeller at the stern.','The hull is enclosed in a simulated pressure-test chamber with a pressure gauge.','The prototype passes marked test points inside a tiled test pool.','A scanner projects a footprint on the seabed. An inset map shows the final survey strip beside three earlier strips.']},
  rail:{draw:rail,title:'High-speed rail',scenes:['A side-view drawing shows the streamlined cab, carriage and wheel positions.','A stand supports the train wheels on rollers. A falling speed trace marks the end of its simulated braking run.','The assembled prototype runs under an overhead line on a test track.','The finished train reaches the last marked point on a trial viaduct.']}
};

export function getProjectArt(projectId, stage) {
  const key = Object.hasOwn(projects,projectId) ? projectId : 'car';
  const level = Math.min(4, Math.max(0, Math.trunc(Number(stage)) || 0));
  const project = projects[key];
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid meet" class="project-art project-art--'+key+' project-art--s'+level+'" role="img" aria-label="'+project.title+'. '+(level===0?conceptLabels[key]:project.scenes[level-1])+'">'+
    '<rect width="600" height="260" class="pa-paper"/>'+grid+
    group(level===0?concept(key):project.draw(level),'',level===1?'drawing':'scene')+'</svg>';
}
