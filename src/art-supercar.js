// All views describe the same original two-seat, mid-engine concept. Side-view
// wheel centres and vehicle dimensions are reused on the technical drawing.
const path = (d, fill = 'none', stroke = 'none', width = 1) =>
  '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const circle = (x,y,r,fill,stroke='none',width=1) =>
  '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const ellipse = (x,y,rx,ry,fill) =>
  '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
const group = (body,transform='',className='') =>
  '<g'+(transform?' transform="'+transform+'"':'')+(className?' class="'+className+'"':'')+'>'+body+'</g>';
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const label = (x,y,s,anchor='start',cls='sc-label') =>
  '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cls+'">'+s+'</text>';
const gradient = (id,xy,stops) => '<linearGradient id="'+id+'" '+xy+'>'+stops.map(([offset,color])=>
  '<stop offset="'+offset+'%" stop-color="'+color+'"/>').join('')+'</linearGradient>';
const vertical = 'x1="0%" y1="0%" x2="0%" y2="100%"';
const diagonal = 'x1="0%" y1="0%" x2="90%" y2="100%"';
let drawingCount = 0;

function paints(id) {
  const defs = [
    ['paint',vertical,[[0,'#ffb07c'],[14,'#ff7040'],[38,'#e84124'],[51,'#981c1e'],[72,'#d62a21'],[100,'#661522']]],
    ['hood',diagonal,[[0,'#fb673b'],[31,'#ff9970'],[58,'#f34b2a'],[77,'#c92320'],[100,'#7f1920']]],
    ['flank',vertical,[[0,'#f25234'],[23,'#ff754b'],[46,'#c7352b'],[56,'#872126'],[80,'#b82622'],[100,'#5b1924']]],
    ['glass',diagonal,[[0,'#bdd4da'],[23,'#7697ac'],[46,'#3f566c'],[57,'#263746'],[100,'#101923']]],
    ['sideglass',vertical,[[0,'#54748a'],[50,'#2d4152'],[100,'#121d2b']]],
    ['grille',vertical,[[0,'#050b11'],[68,'#19232b'],[100,'#38444c']]],
    ['rim',diagonal,[[0,'#e1e6e9'],[26,'#85909a'],[50,'#404d59'],[66,'#a3aeb6'],[100,'#4b5663']]],
    ['studio',vertical,[[0,'#102032'],[32,'#2e4957'],[46,'#647980'],[48,'#52676a'],[68,'#42555b'],[100,'#23353f']]],
    ['sky',vertical,[[0,'#679ab0'],[57,'#e9c79d'],[100,'#d78e70']]],
    ['asphalt',vertical,[[0,'#4d555f'],[100,'#172837']]],
    ['night',diagonal,[[0,'#131f30'],[55,'#284255'],[100,'#182735']]]
  ].map(([name,xy,stops])=>gradient(id+name,xy,stops)).join('');
  return {defs:'<defs>'+defs+'</defs>', ink:name=>'url(#'+id+name+')'};
}
const white='#eaf2f1',cyan='#94dfea',pale='#518aa2',dark='#101923',bright='#ffb66b';
const frontAxle=104,rearAxle=383,axleY=88,tyre=34;
const outline='M2 91Q5 80 22 72L55 62Q72 54 87 49Q98 44 117 44L151 45Q169 46 186 39L249 9Q264 2 290 2L320 3Q335 4 354 14L393 33Q415 36 463 36L481 33 489 37 486 44 492 53 489 81 483 91 448 101 422 104Q423 85 417 71Q407 50 383 50Q348 49 345 86L345 102 143 108 141 90Q139 54 106 53Q76 52 68 81Q65 92 68 105L14 105 2 101Z';
const canopy='M183 46L248 13Q262 6 286 6L312 7Q328 8 347 18L378 34 363 42 214 48Z';
const door='M196 49Q189 59 181 75L163 94Q169 101 182 101L285 97Q300 94 308 81L337 43';
const scoop='M270 87Q297 76 322 56Q336 46 357 44L342 53Q335 60 327 77L316 91 282 97 246 97Z';
const lamp='M11 79Q22 73 35 70L66 62 59 70 29 79 17 82Z';
const under='M0 102L21 102 53 97 67 99 66 106 17 110 0 108ZM142 103L208 101 323 95 345 89 343 105 289 110 143 111ZM423 99L448 93 481 83 487 79 482 95 452 106 421 107Z';

function wheel(cx,cy,r,ink,wire=false) {
  const transform='translate('+cx+' '+cy+') scale('+(r/34)+')';
  if(wire) return group(circle(0,0,34,'#183851',cyan,1.3)+circle(0,0,29,'none',pale,.8)+circle(0,0,24,'none',cyan,.8)+
    circle(0,0,19,'none',pale,.7)+repeat(5,i=>group(path('M-2-4 -9-23 -4-20 1-8 9-20 13-22 4-4','none',cyan,.8),'rotate('+i*72+')'))+
    circle(0,0,4,'#183851',cyan,1),transform);
  const rotor = circle(0,0,23,ink('rim'),'#6d7b84',.7)+circle(0,0,19,'none','#424d57',.7)+
    repeat(15,i=>group(circle(0,-19,.95,'#3c444d')+circle(2.2,-16.8,.7,'#464d55'),'rotate('+(i*24)+')'));
  const spokes = repeat(5,i=>group(
    path('M-3-4 -10-25 -6.7-24 -1-12 2-9 7-20 13-24 8-15 4-4Z',ink('rim'),'#3c4851',.8)+
    path('M-8-24 -2-9M11-23 4-10','none','#c4cdd2',.8),'rotate('+(i*72+8)+')'));
  return group(circle(0,0,34,'#0d121a','#31343a',1)+circle(0,0,31,'none','#414650',.8)+
    circle(0,0,28,'#182129','#87959e',1.7)+circle(0,0,25,'#121a21','#37414a',1)+rotor+
    path('M15-15Q23-14 23-4L22 1 17 0 15-6 13-8Z','#eeb238','#5e4225',.8)+
    group(spokes+circle(0,0,6,ink('rim'),'#27323b',1)+repeat(5,i=>group(circle(0,-3.6,.75,'#29343d'),'rotate('+(i*72)+')'))+circle(0,0,2,'#202a35'),'','sc-spokes'),transform);
}

function side(ink,wire=false) {
  const body=wire?'#173950':ink('paint'),line=wire?cyan:'#561d24',fine=wire?pale:'#67252b';
  const gloss=wire?'none':ink('hood');
  return wheel(frontAxle,axleY,tyre,ink,wire)+wheel(rearAxle,axleY,tyre,ink,wire)+
    path(outline,body,line,wire?1.4:1)+
    path('M12 79Q53 62 84 57Q97 52 113 51Q127 51 140 58L163 64 215 58Q190 58 163 49L122 46Q101 44 85 52L53 63Z',gloss,wire?pale:'none',.7)+
    path('M148 68Q181 67 233 55L306 45 345 42Q319 53 288 70L228 89 158 96Z',wire?'none':ink('flank'),wire?pale:'none',.8)+
    path(canopy,wire?'#203f54':ink('sideglass'),line,1.45)+
    path('M197 44 250 16Q263 9 284 9L275 40 222 46Z',wire?'none':ink('glass'),wire?cyan:'#203746',1)+
    path('M282 39 291 10 309 11Q327 12 344 21L360 31 334 37Z',wire?'none':ink('sideglass'),wire?cyan:'#121d27',1)+
    path('M251 16Q261 11 283 10m11 1 16 1','none',wire?pale:'#b6ccd5',1)+
    path('M198 44 250 17 218 37Z',wire?'none':'#9daeb9')+
    path('M341 14Q360 20 393 33L439 37 405 41 366 37 377 33Z',gloss,wire?pale:'none',.7)+
    path('M387 31 412 34 442 33 459 35 439 38 397 36Z',wire?'none':'#283039',wire?pale:'none',.7)+
    path('M388 32l10 2m0-2 11 3m2-2 11 2m0-2 10 2','none',wire?pale:'#849196',.8)+
    path(scoop,wire?'#173348':ink('grille'),wire?cyan:'#722a2b',1)+
    path('M270 87Q298 77 326 55L351 46M280 97l32-8 14-15','none',wire?pale:'#f76c43',1.2)+
    path('M316 80l7-13m-10 13 6-10m-9 11 5-8','none',wire?pale:'#46545b',.8)+
    path(door,'none',line,1)+path('M196 49 282 43 327 40','none',wire?pale:'#ff9563',1)+
    path('M303 51l12-2-1.2 2.7-11 1.4Z',wire?'none':'#793033',fine,.8)+
    path(under,wire?'none':'#181e27',line,1)+
    path('M143 105l81-1 65-4 45-7M2 105l21 1 36-5','none',wire?pale:'#a3473b',.8)+
    path('M4 92 35 82 59 77 57 82 43 86 31 98 10 101 3 99Z',wire?'none':ink('grille'),line,1)+
    path('M19 93l22-7m-26 11 24-7m-17 8 13-4','none',wire?pale:'#69717b',.8)+
    path(lamp,wire?'none':'#303d47',line,1)+path('M14 79 32 74 60 66l-6 4-26 8','none',wire?white:'#d2eff2',1.5)+
    path('M458 42l26-4-2 4-24 4Z',wire?'none':'#3d1925',line,.8)+
    path('M460 43l21-3','none',wire?white:'#ff6b56',1.4)+
    path('M448 63l40-8-4 18-27 7-13-2Z',wire?'none':ink('grille'),line,.8)+
    path('m455 66 26-6m-24 10 23-5m-24 9 18-4','none',wire?pale:'#536169',.8)+
    path('M181 48l3-6 11-6 13 1-4 5-10 2-6 5Z',wire?'#173950':ink('hood'),line,1.2)+
    path('M74 65q14-20 38-17m237 23q9-25 35-27 17-1 31 8','none',wire?cyan:'#ff8a61',1.3)+
    path('M9 84l13-5m118-24q15 7 29 8m53 18 37-12M421 46l24-4','none',wire?pale:'#f67850',.95);
}

function planView() {
  const half='M-79 0Q-79-11-71-20L-57-25-34-26-15-23 9-22 29-27 54-29 74-27 80-23 81 0';
  const detail='M-72-5-65-17-49-22-32-22M-60-17-39-14-24-12M-34-16-17-20 11-19 25-15 28-5M-15-16 8-16 15-12M29-22 48-24 65-20 68-5M42-17l10 4m-15-2 13 4m-18-3 13 4M-74-11l14-5';
  return group(path(half+'V0H-79Z','#21445d')+group(path(half+'V0H-79Z','#21445d'),'scale(1 -1)')+
    path(half,'none',cyan,1.25)+group(path(half,'none',cyan,1.25),'scale(1 -1)')+
    path(detail,'none',cyan,.85)+group(path(detail,'none',cyan,.85),'scale(1 -1)')+
    path('M-36-16Q-28-5-36 16M-18-18Q-12-2-18 18M10-17Q21-4 10 17M26-14Q34-3 26 14M58-21Q73-6 58 21','none',cyan,.8)+path('M-84 0H86','none',pale,.65),'translate(449 65) scale(.96)');
}
function frontView() {
  const half='M0-20Q-16-21-23-18L-33-9-46-5-49 3-47 15-38 18H0';
  const lines='M0-16q-19-1-22 3l-8 7 30 1m-46 3 14-2 6 4-17 1Zm0 7 14 2 6 8-18-2Zm44 1-23-2 7 11H0';
  return group(path(half+'V-20Z','#21445d')+group(path(half+'V-20Z','#21445d'),'scale(-1 1)')+
    path(half,'none',cyan,1.15)+group(path(half,'none',cyan,1.15),'scale(-1 1)')+
    path(lines,'none',cyan,.85)+group(path(lines,'none',cyan,.85),'scale(-1 1)'),'translate(277 62) scale(.97)');
}
function register() {
  const grid=repeat(32,i=>path('M'+(i*20)+' 0v260','none',i%5===0?'#32536a':'#29485e',i%5===0?.85:.4))+
    repeat(14,i=>path('M0 '+(i*20)+'h600','none',i%5===0?'#32536a':'#29485e',i%5===0?.85:.4));
  return path('M0 0H600V260H0Z','#17344a')+grid+path('M16 29V15H31m538 0h15v14m0 202v14h-15m-538 0H16v-14','none',pale,1.3);
}
function dimension(x1,x2,y) {
  return path('M'+x1+' '+y+'H'+x2+'m-6-2 6 2-6 2m'+(12-x2+x1)+'-4-6 2 6 2','none',bright,1);
}
function blueprint(ink) {
  // Uniform model scale. Wheelbase is 279 of the 492 drawing units, rounded
  // to 2 decimal places after applying the same 4.70 m overall model length.
  return register()+label(27,36,'BODY LAYOUT','start','sc-title')+label(27,54,'DESIGN STUDY  /  01')+
    label(27,86,'SIDE ELEVATION')+frontView()+label(277,88,'FRONT','middle')+planView()+label(449,104,'PLAN','middle')+
    path('M25 204h535m-437-24v36m255-42v42','none',pale,.8)+
    group(side(ink,true),'translate(45 94) scale(.91)')+
    path('M139.64 183v46M393.53 183v46','none',pale,.7)+
    group(dimension(139.64,393.53,220)+path('M229 213h77v14h-77Z','#17344a')+label(267,224,'2.67 m','middle','sc-dim'),'','sc-dimline')+
    path('M45 198v44m448-44v44','none',pale,.7)+dimension(45,493,239)+
    path('M231 232h74v14h-74Z','#17344a')+label(268,243,'4.70 m','middle','sc-dim');
}

function perspective(ink) {
  // Three-quarter front view: the front axle, far headlamp and rear wheel use
  // different projected widths. Keep the wheel hubs parallel to the sill.
  const outline='M50 150Q55 136 75 126Q94 113 115 106L143 100 174 90Q194 75 227 57Q244 47 260 45Q288 41 315 48L350 58 384 61Q416 59 444 66L475 69 488 67 493 72 489 77 501 86 500 111 488 127 471 134 469 121Q471 98 454 97Q432 98 427 126L426 140 260 187 259 168Q260 138 239 136Q216 134 207 162L204 185 176 198 144 204 88 192 58 178 47 167Z';
  const tyreBank = group(wheel(0,0,30,ink),'matrix(.55 -.17 .05 .82 83 153)')+
    group(wheel(0,0,32,ink),'matrix(.59 -.13 .05 .89 450 123)')+
    group(wheel(0,0,35,ink),'matrix(.72 -.15 .04 1.00 234 170)');
  const deck=path('M56 139Q92 114 132 107L168 103 207 109 256 113 220 124Q190 139 171 153L145 163 89 151Z',ink('hood'))+
    path('M71 133 107 113 145 106 172 103 151 109 111 120Z','#ff8254')+
    path('M93 145 154 113 179 106 155 120 125 137Z','#e3482e')+
    path('M123 153Q157 140 181 126L204 115 224 112Q188 131 166 154L151 160Z','#ff7746')+
    path('M140 162Q161 159 179 140L195 124 207 117M84 143q28-17 60-28','none','#8c302c',.9)+
    path('M180 143Q198 122 224 117L248 113 268 115 272 120Q247 121 234 128 217 131 204 148Z','#ff6742');
  const windshield=path('M158 99Q187 77 227 57Q245 48 262 46L317 54 283 108 268 116 222 112Z','#1a2630','#632526',1.2)+
    path('M168 97Q201 72 241 56Q248 53 262 52L307 58 277 104 265 111 228 106Z',ink('glass'),'#8299a1',.85)+
    path('M168 97Q204 72 242 56L255 54 219 76 197 96 190 101Z','#b0c2c9')+
    path('M173 98Q218 97 264 110l-37-4Z','#344450')+
    path('M186 99l33-1 12 4m6 4 20-4 12 4','none','#17252c',1)+
    path('M238 54Q260 42 281 46L321 52 333 57 308 59 269 52Z',ink('hood'))+
    path('M273 112Q287 86 307 58L319 58 298 89 285 110Z','#f06342')+
    path('M287 110Q299 84 321 59Q345 58 366 69L374 74 350 89 316 104Z',ink('sideglass'),'#2a2630',1.5)+
    path('M298 103q10-22 25-39l14-1 11 2-15 22Z','#3d5262')+
    path('M345 67l18 4 6 3-23 13-9 1Z','#263744')+
    path('M290 110l27-9 34-14 24-13M322 61l13 1','none','#859aa6',1)+
    path('M368 71Q381 67 396 66L442 70 464 73 414 77 382 84 361 88 374 76Z',ink('hood'))+
    path('M383 69q27-5 53 0l13 3-37 1-16 4Z','#26333b')+
    path('M392 69l10 4m0-4 11 4m0-4 10 3m0-3 10 3','none','#86939b',.9);
  const front=path('M48 150 81 151 111 160 148 168Q167 166 188 154L210 143 201 169 185 189 149 200 106 192 64 177 47 164Z',ink('flank'),'#853227',.8)+
    path('M51 148 76 143 90 142 80 149 59 154 49 155Z',ink('grille'),'#672525',1)+
    path('M53 151l19-7 10-1-8 4-19 6Z','#e0f3ee')+
    path('M160 161Q177 153 187 143L211 136 207 147 191 161 168 171 154 171Z',ink('grille'),'#692525',1.1)+
    path('M160 168 177 161 190 149 204 143 194 151 182 163 165 170Z','#d2eeef')+
    path('M196 152l5-2-5 5-6 3Z','#a0cee0')+
    path('M55 160 77 159 87 164 84 175 68 172 56 166Z',ink('grille'),'#662a27',1)+
    path('M87 164Q112 173 141 174L133 188 104 184 87 175Z',ink('grille'),'#6a2727',1)+
    path('M139 189l11-14 18-4 20-8-8 13-11 8Z',ink('grille'),'#63232a',1.2)+
    path('M92 168l45 11m-44-7 41 10m-40-6 36 9m23-7 24-7m-26 11 24-7','none','#415560',.8)+
    path('M43 165 62 175 111 190 143 194 177 186 199 172 194 182 177 194 143 202 105 194 59 180 44 171Z','#242a32','#55272b',1)+
    path('M46 174 89 189 143 203 173 196M65 175l47 15 25 3','none','#ae644e',.95);
  const flank = path('M263 128Q282 118 314 106L372 87 419 78 451 78 471 81 448 84Q421 88 402 100L357 137 283 159 260 165Z',ink('flank'))+
    path('M272 154Q307 148 333 133L370 108 391 99 420 94 403 109 386 129 369 143 296 163 263 171Z',ink('grille'),'#81282a',1.3)+
    path('M267 154Q305 146 340 126L370 106 401 96 417 94M289 164l66-21 34-21','none','#ee623f',1.5)+
    path('M384 128l12-17m-16 18 11-15m-15 15 10-13','none','#465762',1)+
    path('M284 115q-6 7-12 20l-11 22 3 11 48-14 43-18q12-10 20-28l10-17','none','#6a272a',1.05)+
    path('M262 174l56-16 53-14 45-22 6-3-2 17-48 17-112 34Z','#212a34','#61262a',1)+
    path('M265 178l57-17 44-12 49-19','none','#ca5b46',1.4)+
    path('M274 117l-1-4 8-6 11-3 9 2 1 4-8 4-11 2-5 4Z',ink('hood'),'#77282a',1)+
    path('M281 115l5-3 13-4','none','#bfc6c7',.9)+
    path('m362 102 12-4 2 1-11 5Z','#703032','#75292b',.6)+
    path('M208 152q9-20 28-21 14-1 22 12m172-34q12-21 30-18m8 30 18-7','none','#ff9b65',1.25)+
    path('M474 82l22-5-2 3-18 6Z','#ff8d6b','#82242b',.7)+path('m480 112 19-10-3 12-14 8-10 4Z','#202b33');
  const shadow=path('M44 174Q58 183 94 195L138 207Q156 214 188 213L240 206Q305 191 371 169L454 151Q485 143 511 130L487 124 422 130 199 170Z','#182b34')+
    path('M68 177 144 201 194 206 240 201 377 159 466 139 491 126 412 131 163 179Z','#14212b');
  const farMirror=path('M158 101l-3-5-7-1-1-3 5-2 9 1 7 6-2 3Z',ink('hood'),'#623030',.7);
  const details=path('M139 117q9-5 20-8m-9 6 13-6','none','#94302d',.75)+
    path('M278 108q13-23 29-43','none','#b5c2c6',.65)+
    path('M382 80q21-7 44-6m-31 7 24-4','none','#ef6644',.85)+
    path('M476 94q5-1 8-3l-1 4-8 3Z','none','#a33e34',.65)+
    path('M231 141q7-4 13-2m198-36q6-5 12-4','none','#fd9f62',.8)+
    path('M230 114q8-4 16-3l-5 2-10 2Z','none','#c14f37',.65);
  return shadow+tyreBank+path(outline,ink('paint'),'#48242a',1.15)+farMirror+deck+windshield+front+flank+details;
}

function studio(ink) {
  return path('M0 0H600V260H0Z',ink('studio'))+
    path('M31 45 120 25h139l-54 8-113 5Z','#506572')+path('M396 33l102-10h58l-93 11Z','#637b82')+
    path('M10 247 243 124m122 136 58-136m96 136-11-136','none','#53686d',.65)+

    group(perspective(ink),'translate(15 -21) scale(1.12)');
}

function tunnel(ink) {
  const room = path('M0 0H600V260H0Z',ink('night'))+
    path('M26 40h546v162H26Z','none','#617787',1.15)+
    path('M26 40 48 53h504l20-13M26 202l20-14h506l20 14M48 53v135m504-135v135','none','#435a68',.9)+
    group(repeat(7,i=>path('M'+(28+i*4)+' 79v73','none','#526575',1)))+
    path('M65 193h471v10H65Z','#414f59','#78898b',1)+
    path('M80 206h440M76 212h448','none','#364651',1.2)+
    repeat(5,i=>circle(86+i*106,198,1.6,'#a3b3af'));
  const stream=(d,opacity)=>'<g opacity="'+opacity+'">'+path(d,'none','#4f8da3',1.6)+
    '<path class="sc-flow" d="'+d+'" fill="none" stroke="#bce9df" stroke-width="1.35" stroke-dasharray="9 70"/></g>';
  const flows=stream('M32 64C102 64 145 65 210 57S300 43 358 47 474 69 568 67',.78)+
    stream('M32 84C89 85 151 82 204 69S292 52 344 56 426 79 478 81 533 82 568 85',.9)+
    stream('M32 106C88 106 144 100 196 83S276 60 325 62 410 85 462 94 533 94 568 98',.82)+
    stream('M32 127C70 127 116 112 164 101S236 72 290 66 360 73 405 93 505 113 568 112',.88);
  return room+flows+ellipse(300,191,218,5,'#13202c')+group(side(ink),'translate(69 78) scale(.92)')+
    path('M42 227h26l-7-4m7 4-7 4','none',cyan,1.5)+label(80,231,'AIRFLOW');
}
function roller(ink) {
  const room=path('M0 0H600V260H0Z',ink('night'))+path('M0 38h600M0 150h600','none','#415769',1.3)+
    repeat(8,i=>path('M'+(i*88-12)+' 42v103l51-103m-46 2h43','none','#32495b',1.15))+
    repeat(4,i=>path('M'+(55+i*145)+' 27h51','none','#a3b6b7',2))+
    path('M0 184h600v76H0Z',ink('asphalt'))+path('M49 212h505l-14 12H29Z','#151f2b')+
    path('M57 198h491v11H57Z','#505e66','#8b9b9a',1.1)+
    path('M59 204h484','none','#283a45',1.2);
  const stand = x=>group(path('M-39 2h78l-4 16h-70Z','#0c1c28','#8b9390',1)+
    [-13,13].map(dx=>group(circle(0,0,9,'#4c5964','#9ba8ab',1.2)+group(path('M-6 0H6m-6-6V6','none','#9ca9ad',1.3),'','sc-drum')+circle(0,0,2,'#18242c'),'translate('+dx+' 4)')).join('')+
    path('M-36 15h72','none','#bd9662',1),'translate('+x+' 196)');
  return room+stand(69+frontAxle*.92)+stand(69+rearAxle*.92)+group(side(ink),'translate(69 85) scale(.92)')+
    path('M31 239h12m4 0h5','none',bright,2)+label(61,243,'ROLLER TEST');
}
function track(ink) {
  const distant=path('M0 0H600V173H0Z',ink('sky'))+
    path('M0 127 31 112 49 115 84 91 99 99 143 70 188 101 229 74 253 88 302 54 339 77 366 59 407 91 438 78 481 97 518 64 568 83 600 67V152H0Z','#767e86')+
    path('m103 99 40-29 15 11-15-5-12 12Zm177-23 22-22 19 12-16-4-10 8Zm221 5 17-17 24 9-20-3Z','#c5b9ad')+
    path('M0 138 54 119 94 126 151 98 178 116 210 103 245 126 311 91 352 111 402 94 441 112 498 86 554 99 600 91V161H0Z','#5d6b70')+
    path('M0 146Q79 133 150 135T284 131Q384 125 469 122T600 114V159H0Z','#414f52')+
    path('M-10 156 610 122v138H-10Z',ink('asphalt'))+
    path('M0 150 600 118M0 154l600-33','none','#bcc4bb',1.5)+
    path('M-10 250C83 196 162 188 254 175S457 151 610 141L610 145Q391 162 257 181 97 204-10 260Z','#d3c7ac')+
    repeat(10,i=>{const x=i*67;const y=148-x*.053;return path('M'+x+' '+y+'v-6','none','#adb2a7',1.2);});
  const kerb=path('M-5 250Q68 214 180 193l-5 3Q56 223-5 260Z','#c5624f');
  return distant+group(kerb,'','sc-kerb')+

    group(group(perspective(ink),'translate(30 -8) scale(1.03)'),'','sc-corner')+
    group(path('M0 0v42','none','#26323c',2)+path('M1 0q12-5 28-2v16q-15-3-28 2Z','#d9dbcb','#667278',.6)+repeat(6,i=>{
      const x=1+(i%3)*8+((i>2)?4:0),y=Math.floor(i/3)*7-1;
      return path('M'+x+' '+y+'l4-1v7l-4 1Z','#364455');}),'translate(542 97)');
}

export function supercarArt(stage) {
  const ink=paints('sc'+(++drawingCount)+'-');
  const views=[studio,blueprint,tunnel,roller,track];
  return ink.defs+views[stage](ink.ink);
}
