// Original project plates. Gradients use a per-instance prefix because several
// rewards for the same project can be visible in one pupil's dashboard.
let plateNumber = 0;
const path = (d, fill, stroke = 'none', width = 1, extra = '') =>
  '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '" ' + extra + '/>';
const line = (d, colour, width = 1, extra = '') => path(d, 'none', colour, width, extra);
const box = (x,y,w,h,fill,rx=0,stroke='none',width=1) =>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const ellipse = (x,y,rx,ry,fill,stroke='none',width=1) =>
  '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const group = (art, transform='', classes='') =>
  '<g'+(transform?' transform="'+transform+'"':'')+(classes?' class="'+classes+'"':'')+'>'+art+'</g>';
const label = (x,y,value,colour='#cfecf7',size=10,anchor='start') =>
  '<text x="'+x+'" y="'+y+'" font-family="Arial, sans-serif" font-size="'+size+'" font-weight="600" fill="'+colour+'" text-anchor="'+anchor+'">'+value+'</text>';
const repeat = (count,draw) => Array.from({length:count},(_,i)=>draw(i)).join('');

function platePaint() {
  const prefix='en-plate-'+(++plateNumber)+'-';
  const stops = {
    sea:['#239499','#116379','#103950','#071e35'], pool:['#bedfcf','#61bcbf','#288a9f','#164e72'],
    amber:['#fff0a1','#f9c34e','#ec8d27','#a55524'], titanium:['#f3efda','#c5d4cd','#657f88','#3c515e'],
    steel:['#9fb8bb','#5b7883','#254354','#152b3d'], glass:['#a1e6ee','#3d7789','#143a53','#172d41'],
    train:['#fff9de','#e2eeec','#a6c1c9','#758a9a'], roof:['#fff4d2','#d4e7e5','#8caeb9'],
    stripe:['#6fe0cc','#249ba8','#12687e'], sky:['#9ac6cf','#c4d8cd','#f4cf9c','#ecd0b1'],
    dusk:['#618ba9','#a2bac1','#f1cdad','#f4cf93'], bed:['#306c6a','#264e56','#163541'],
    lab:['#203e50','#142c3b','#102430']
  };
  const used = new Set();
  return {
    get(key) { used.add(key); return 'url(#'+prefix+key+')'; },
    get defs() {
      if (!used.size) return '';
      return '<defs>'+[...used].map(key=>'<linearGradient id="'+prefix+key+'" x2="0" y2="1">'+
        stops[key].map((c,i)=>'<stop offset="'+(i/(stops[key].length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('')+'</defs>';
    }
  };
}

const ink='#213f4d', white='#d7f4ff', draft='#86c6de', mark='#ffd27b';
const dashed='stroke-dasharray="5 4"';
function drawingSheet() {
  return box(0,0,600,260,'#133d56')+
    repeat(31,i=>line('M'+(i*20)+' 0v260','#1b4a64',.65))+
    repeat(14,i=>line('M0 '+(i*20)+'h600','#1b4a64',.65))+
    line('M14 26v-12h12m548 0h12v12m0 208v12h-12m-548 0H14v-12','#689ab0',1.1);
}
function dimension(x1,x2,y,from,caption) {
  return group(line('M'+x1+' '+from+'V'+(y+4)+'M'+x2+' '+from+'V'+(y+4),draft,.7)+
    line('M'+x1+' '+y+'H'+x2+'M'+x1+' '+y+'l6-2v4zM'+x2+' '+y+'l-6-2v4z',mark,.9)+
    label((x1+x2)/2,y+13,caption,mark,10,'middle'),'','en-dimension');
}
function fan(x,y,r,paint) {
  const blades=repeat(5,i=>group(path('M-1 -1C-10 -6-9 -13-5 -15C-2 -14 1 -9 2 -2Z','#94acac')+line('M-2-3q-6-5-4-11','#bdccbc',.7),'rotate('+(i*72)+')'));
  return group(ellipse(0,0,r*1.08,r,paint('steel'),'#1b323e',1.8)+ellipse(-1,0,r*.78,r*.74,'#102a3a','#9aabaa',1.3)+
    group(group(blades,'','en-fan'),'scale('+(r*.045)+')')+ellipse(-.5,0,r*.16,r*.15,'#c2c6a4'),
    'translate('+x+' '+y+')');
}
function instrument(x,y,r,paint) {
  return group(ellipse(0,0,r,r,paint('steel'),'#18333f',1.1)+ellipse(0,0,r*.74,r*.74,'#11293a','#acc5be',1)+
    ellipse(-.4,-.3,r*.49,r*.5,paint('glass'))+ellipse(-r*.21,-r*.18,r*.16,r*.12,'#a9f1e7'),'translate('+x+' '+y+')');
}
function lamp(x,y,paint) {
  return group(ellipse(0,0,8,7,paint('steel'),ink,1.3)+ellipse(0,0,5.8,4.7,'#fef9cc','#9cb8b3',.8)+
    line('m-3 0 5-2m-3 4 4-2','#eab86f',.65),'translate('+x+' '+y+')');
}
function submarine(paint) {
  // Bow faces left. The upper flotation blocks, midwater thrusters, sealed
  // pressure tube and the low ballast skids form four distinct vertical layers.
  const frame=colour=>line('M37 97 56 46 82 35 214 50 246 71 238 118 221 137 73 123 37 97Zm0 0 150 14 34 26m-34-26 12-50m-126 62 11-62M55 46l144 15 47 10',colour,colour===ink?7:3);
  const foam=group(
    path('M32 49 68 23Q74 18 85 19L182 29 219 44 207 55 56 65Z',paint('amber'),'#734c2f',1.2)+
    path('M35 48 69 26Q76 21 86 22L180 32 202 39 170 42 78 31Z','#ffe198')+
    path('M35 49 58 54 172 45 207 51 205 62 60 76 32 65Z',paint('amber'),'#9d6c35',1)+
    path('M58 54l2 22 19-2-2-21Z','#d98426')+line('m57 58 138-9','#ffde88',1.2)+
    path('M122 37 154 40 176 35 148 33Z',ink)+repeat(4,i=>line('M'+(131+i*6)+' '+(37+i*.25)+'l11-2','#738488',.7))+
    path('m76 47 16-2 6 3-17 2Z','#283f45')+ellipse(111,30,6,2.2,'#4a6569')+
    line('M106 30V17l6-4 7 3v14','#38606a',2.2)+line('M206 43V31l-7-5v16','#42606b',2));
  const hull=path('M65 68Q52 71 51 81 52 94 72 100l111 12q18 0 20-15 3-15-14-20Z',paint('titanium'),ink,1.5)+
    [81,126,175].map((x,i)=>line('M'+x+' '+(70+i*5)+'q-9 13-4 30', '#4b6570',2)).join('')+
    path('M73 75q53 2 108 12','#dde7dc')+
    path('M87 104 177 114l18-3-7 14-90-9Z','#2f4852')+line('m91 106 83 9','#92a39b',1)+
    path('m69 87 14 1 4 6-17-2Z','#538d96');
  const skid=path('M32 118q-1 6 7 8l152 16q13 1 22-5l23-16m-172 3-5 8m117 6-6 7','none','#182b35',7)+
    line('M32 117q-1 6 7 8l152 16q13 1 22-5l23-16','#a4b9b7',3.1)+
    line('M55 134l131 14q9 0 21-8','#b1c4bf',3.4);
  const arm=line('M87 104 68 119 44 108 20 124',ink,7.5)+line('M87 104 68 119 44 108 20 124','#e5a044',4)+
    [ [87,104],[68,119],[44,108] ].map(([x,y])=>ellipse(x,y,4,4,'#5e7178','#c6d3bd',1)).join('')+
    line('M21 124l-9 4-6-5m15 1-1 9-6 3',ink,3);
  return skid+frame(ink)+hull+frame('#779597')+fan(218,92,21,paint)+
    path('m201 68 11-15 14 2 6 18-9-4-4-7-6 8Z','#b6c2ac',ink,1.6)+foam+
    path('m34 68 19 5 3 18-20-4Z',paint('steel'),ink,1)+instrument(38,80,9,paint)+
    lamp(29,66,paint)+lamp(59,74,paint)+fan(159,93,13.5,paint)+arm+
    path('m82 44 14-2 5 3-15 2Z','#26485c')+
    line('M94 45l48 4m-42-7 36 4','#df9438',.7)+
    [[39,94],[74,121],[190,111],[222,135],[199,61],[65,53],[174,49],[57,45]].map(([x,y])=>ellipse(x,y,1.7,1.5,'#d8d2ac','#576365',.65)).join('')+
    line('M106 101q5 7 14 8l23 3m-40-10q4 9 12 10l24 3','#38525c',1.1);
}

function ocean(paint) {
  return box(0,0,600,260,paint('sea'))+
    path('M28 0h61L276 204 157 147Z','#b7fedf','none',1,'opacity=".095"')+
    path('M132 0h27l158 167-100-59Z','#c1ffe5','none',1,'opacity=".07"')+
    path('M-10 31q80-25 167-18t178-8 189-5', 'none','#77c8bf',1,'opacity=".45"')+
    path('M-6 201Q39 194 81 197t93-9q47-10 92 0t98-8 128 4q47-1 118-20v101H-6Z','#205463')+
    path('M-5 223q62-11 108-6 51-17 92-4 44 12 96 3 42-9 108-6 35 0 98-14 51-13 108-8v78H-5Z',paint('bed'))+
    repeat(28,i=>{const x=(31+i*67)%600,y=33+(i*31)%136;return ellipse(x,y,i%5===0?1.55:.8,i%5===0?1.25:.8,'#70b2bc','none',1);})+
    line('M-4 235q70-15 126-7 30-10 76-4m187-3q40 4 104-14m46-8 65-3','#4f7874',1);
}
function seaSheet() {
  const hull=line('M71 133V98l23-13h172l26 11 19 16v21M78 105h195l27 9M79 133h204m-190-30-9 53h213l12-22m-196-30v49m127-49v50M88 85l13-12h127l21 11M123 73v-8h19v8',white,1.6)+
    path('M78 98 94 86h158l20 9-5 9h-182Z','#26627a',white,1)+
    line('M111 111h128q14 0 16 12-1 11-16 11H111q-14-2-14-11t14-12Z',white,1)+
    [125,166,213].map(x=>line('M'+x+' 111v23',draft,.8)).join('')+
    ellipse(273,121,17,17,'#19455b',white,1.7)+ellipse(273,121,13,13,'none',draft,1)+
    repeat(5,i=>group(path('m0-2-4-8q4-2 7 1l-2 7z',draft),'translate(273 121) rotate('+(i*72)+')'))+
    ellipse(79,115,7,7,'#153a51',white,1.2)+ellipse(79,115,4.3,4.3,'none',draft,1)+
    ellipse(72,108,3,3,mark)+line('M120 135l-24 15-13-12-18 8m0 0-8 2m8-2-2 8',white,2.2);
  const front=group(line('M-41 24-38-21l12-12h52l12 12 3 45-11 8h-59Z',white,1.5)+
    path('M-36-18l8-12h13v24h-19Zm51-12h13l8 12-2 12H15Z','#26627a',white,1)+
    ellipse(-3,2,15,15,'none',white,1.2)+ellipse(-3,2,11,11,'none',draft,1)+
    [-27,26].map(x=>ellipse(x,6,7,7,'none',draft,1)+ellipse(x,-13,4,4,'none',mark,1)).join('')+
    line('M-43 28h87m-38-71v83m-58-36H53',draft,.65,dashed),'translate(459 117) scale(1.13)');
  return drawingSheet()+hull+front+line('M36 121h290M273 92v53',draft,.7,dashed)+
    line('M73 108 57 68H27m52 49L55 170H29m246-49 24-48h52',mark,1,'class="en-callouts" pathLength="1"')+
    label(26,62,'LAMP',mark)+label(25,183,'CAMERA',mark)+label(299,67,'THRUSTER',mark)+
    dimension(83,295,185,161,'SKID LENGTH')+label(459,190,'FRONT VIEW',draft,10,'middle');
}

function chamber(paint) {
  const shell=box(49,53,386,135,paint('steel'),57,'#9abbb8',2)+
    box(62,61,359,118,paint('sea'),47,'#dbe8d3',2)+
    path('M73 112q8-39 42-45h256q22 3 35 23-47-15-89-7H107Z','#8cd5cc','none',1,'opacity=".23"')+
    [86,396].map(x=>line('M'+x+' 68q-27 48 0 102','#9fb9b8',4)).join('')+
    path('m104 183-10 18h39l7-18Zm246 0 5 18h38l-10-18Z',paint('steel'),'#9cb3b5',1.3)+
    line('M423 110h20V79h22m-48 52h35v20h12','#9ebabe',3)+
    repeat(11,i=>ellipse(100+i*26,59,1.7,1.7,'#ebecd2'))+
    line('M80 203h346','#6f8e95',1.5);
  const gauge=group(ellipse(0,0,34,34,paint('steel'),'#aec3c2',1.5)+ellipse(0,0,29,29,'#ebedce','#243e51',1.1)+
    repeat(9,i=>group(line('M0 -24v4',ink,1.3),'rotate('+(-126+i*31.5)+')'))+
    path('M5 13c5-4 9-7 13-11','none','#24868b',3)+
    group(line('M-2 3 15-11',ink,2.4),'','en-needle')+ellipse(0,0,3,3,ink)+label(0,16,'kPa','#345565',7.5,'middle'),
    'translate(497 112)');
  const arrows=repeat(3,i=>line('M'+(144+i*61)+' 77v10m-3-3 3 3 3-3M'+(144+i*61)+' 167v-9m-3 3 3-3 3 3','#a2e6e0',1.5));
  return box(0,0,600,260,paint('lab'))+line('M17 213h560m-550 3h299','#426476',.9)+shell+
    group(submarine(paint),'translate(133 69) scale(.61)')+arrows+gauge+label(497,169,'PRESSURE',white,10,'middle');
}

function pool(paint) {
  const tiles=repeat(14,i=>line('M'+(i*48-20)+' 48v112l-25 59','#92d2d2',.8))+
    repeat(5,i=>line('M0 '+(65+i*20)+'h600','#83cbd0',.8));
  return box(0,0,600,260,paint('pool'))+path('M0 0h600v45q-31-5-62 1t-61 0-64 1-62 0-62 0-62 1-64-1-64 0-63-1Z','#adc9b9')+
    line('M0 46q32-5 62 0t62 0 63 1 63 0 62 0 63 0 62-1 63 0 66 0','#d8f5dd',2)+
    group(tiles,'','en-water-grid')+path('M0 160h600v100H0Z','#277595','none',1,'opacity=".48"')+
    line('M0 160h600','#a8d4ca',1)+
    [35,133,235,350,470,590].map(x=>line('M'+x+' 161l-55 100','#70aeb6',1)).join('')+
    line('M-2 182h605m-605 33h605','#77acac',1)+
    line('M76 173q100-7 168 0t150-7 127-11','#d4efc9',1.6,'stroke-dasharray="5 5"')+
    [[84,173,'A'],[511,157,'B']].map(([x,y,v])=>group(ellipse(0,0,15,5,'none','#f5d793',2)+
      line('M0 0v-24','#eaeed9',2)+box(-7,-36,15,13,'#174864',2,'#f7d38e')+label(.5,-26,v,'#fff2c2',9,'middle'),'translate('+x+' '+y+')')).join('')+
    group(group(submarine(paint),'translate(127 42) scale(.93)'),'','en-pool-run');
}

function survey(paint) {
  const map=group(box(0,0,100,77,'#0c3444',3,'#66a4a8',1.1)+
    repeat(4,i=>box(7+i*21,8,19,60,['#426e79','#41818a','#549494','#deb76b'][i]))+
    repeat(5,i=>line('M7 '+(15+10*i)+'q13-7 22-4t19-4 19 2 22-5','#bbdfd1',.85))+
    line('M67 8v60m2-50h12m-11 44h12','#f4dfa5',.85),'translate(464 31)');
  const scan=path('m254 140-142 72 211 8z','#6bd9ba','none',1,'opacity=".21"')+
    line('M254 140 112 212l211 8-69-80','#76c8b8',1.1)+
    group(group(path('M0 0-77 75l70 3Z','#a1f3c7','none',1,'opacity=".36"'),'','en-sonar'),'translate(254 140)')+
    line('M112 212q42-8 98 0l113 8-58 9-153-17Z','#a6d7a9',1);
  return ocean(paint)+scan+group(submarine(paint),'translate(119 31) scale(.83)')+map;
}

function hills(paint,dusk=false) {
  return box(0,0,600,260,paint(dusk?'dusk':'sky'))+
    ellipse(dusk?502:93,52,22,22,dusk?'#ffe0ab':'#f8e5b5')+
    path('M0 121 37 102 62 108 106 75 148 103 188 73 210 77 242 51 283 88 318 79 344 87 378 48 409 65 427 57 463 80 502 47 535 66 559 52 600 71V185H0Z',dusk?'#778b99':'#829f9e')+
    path('m171 86 17-13 22 4 33-26 21 19-23-9-24 29-12-6-23 4Zm191-18 16-20 32 17-17-3-14-8-14 18Zm121-4 19-17 18 12-16-5-11 10Z','#c9cebc')+
    path('M0 150 43 121 81 126 138 104 177 106 208 94 249 112 302 90 348 117 397 104 422 106 495 80 536 85 576 68 600 75v111H0Z',dusk?'#53747b':'#587f7b')+
    path('M0 153q62-23 108-13 58-21 113-8t127-6q65-17 112-10 63-23 140-28v113H0Z','#3c6266');
}
function masonryDeck() {
  // A gently receding viaduct has tapered spans and a separate near parapet.
  return path('M0 149q77-17 162-8 85 10 134-1 80-18 170-17 70-11 134-21v158H0Z','#527971')+
    path('M0 219q120-25 208-17 71 11 115 7 81-7 157-35 58-20 120-20v106H0Z','#729886')+
    path('M81 260q91-24 190-25 68-2 108-15 80-29 128-36-56 16-123 43-44 14-104 18-63 4-101 15Z','#9fcbd0')+
    line('m235 247 53-5m84-18 45-13m-8-1 43-12','#c8dfce',.85)+
    path('M-8 192 609 127v13L-8 215Z','#5f7e80')+
    path('M-8 207 611 136v13L-8 225Z','#c0b6a0')+
    path('M-8 224 609 148v7L-8 237Z','#5f7072')+
    [[25,225,44],[165,207,36],[281,191,30],[372,179,24],[452,169,20],[518,161,17],[569,155,14]].map(([x,y,w])=>
      path('M'+x+' '+y+'l'+w+' -5 -5 15 -5 42 -9 4 -1-46Z','#9b9985','#6b7d7b',.7)).join('')+
    line('M-8 203 605 132','#e8c99f',2)+line('M-8 197 604 130','#52626c',1.1);
}

function railVehicle(paint) {
  const bogies=[[141,169,1],[284,148,.82],[388,136,.7],[507,120,.5]];
  const wheels=bogies.map(([x,y,s])=>group(
    path('M-16-9h37l3 11-39 7Z','#2d414c')+
    [-10,14].map(a=>ellipse(a,0,6.3,7.3,'#27323b','#8b9797',1.4)+ellipse(a,-.5,2.3,3,'#819097')).join(''),
    'translate('+x+' '+y+') scale('+s+') rotate(-7)')).join('');
  const skin=path('M43 160Q46 148 74 137q31-14 59-38 31-26 67-31l23-2 108 1 29 8v64l-231 34-38 4q-34 2-46-6Z',paint('train'),ink,1.6)+
    path('M360 77l70-5 8 3v54l-78 11Z',paint('train'),ink,1.1)+
    path('m439 74 80-8 5 2v51l-85 11Z',paint('train'),ink,1.1)+
    path('m525 67 60-5 6 2v46l-66 10Z',paint('train'),ink,1.1)+
    path('M49 157q55-20 86-52 28-26 65-32 18-4 44-4l86 1-33 4-95 4-48 18-54 35Z',paint('roof'))+
    path('m225 68 102-1 31 8-92 8-66-1Z','#d0e1df')+
    path('m362 76 65-6 10 4-65 7Zm79-3 74-9 9 3-70 8Zm87-8 56-5 6 3-53 7Z','#cddbd7')+
    path('M49 161q39 0 68-8l50-19 420-49v10l-413 53q-93 29-124 22Z',paint('stripe'))+
    path('M71 166q35-4 76-18l29-11 410-47v2l-409 49q-52 22-105 28Z','#82e1c2')+
    path('M44 166q15 11 48 9l29-5 461-63v7l-442 65-43 6q-38 3-49-10Z','#50616c',ink,1.1)+
    line('M71 176q20 4 46-1l472-65','#d9b082',1.3);
  const cab=path('M100 133q37-30 69-47 13-6 36-6l26 3-30 6-36 16-30 18Z',paint('glass'),ink,1.5)+
    path('M111 128q40-30 66-40l19-5 11 1-28 6-46 27Z','#a6c6c7')+
    line('m162 106 11-17m27-1 5-7','#254951',1.7)+
    path('m74 147 18-7 16-3-10 8-23 5Zm48-17 15-10 17-6-10 9Z','#405768',ink,1.1)+
    line('m77 147 22-7m28-10 18-10','#ffeab0',1.7)+
    line('M48 161q22-3 41-9m9 9q22-3 47-15','#94aeb2',1)+
    path('m54 166 23-3 18 2-22 4Z','#c2d0cc')+
    line('m55 172 19 2m26-9 18-3','#da7056',1.4);
  const sideGlass=path('M181 109q16-13 36-17l134-13v17l-153 19Z','#1d414e')+
    path('m367 79 67-6v15l-67 8Zm78-6 74-6v14l-74 9Zm85-7 56-5v12l-56 8Z','#294b57');
  const windows=[212,230,248,266,284,302,320,338,376,390,404,418,451,465,479,493,507,538,551,564,577].map(x=>{
    const y=95-(x-212)*.095, w=x<360?11:8, h=x<360?10.5:8.5;
    return path('M'+x+' '+y+'l'+w+' -1v'+h+'l-'+w+' 1.2Z',paint('glass'))+
      line('M'+(x+1.5)+' '+(y+1)+'l'+(w-3)+' -.7','#93b6b8',.6);}).join('');
  const door=(x,y,w,h)=>line('M'+x+' '+y+'l'+w+' -1v'+h+'l-'+w+' 1.5Z','#667d85',.85)+
    path('M'+(x+2)+' '+(y+5)+'l'+(w-4)+' -.8v7l-'+(w-4)+' .8Z','#284653');
  return wheels+skin+cab+sideGlass+windows+door(198,100,9,40)+door(341,87,10,34)+door(421,80,7.5,31)+
    line('M357 77v62m3-62v62m76-67v57m3-57v57m84-62v51m2-52v52','#475d65',1.3)+
    path('m291 65 36-1 7 3-39 2Z','#526770')+repeat(5,i=>line('M'+(298+i*5)+' 65l-2 2','#abbcb9',.65))+
    line('M378 73l8-2 10-8-12-8 20 1m-17 15 13-9-12-7','#364e58',1.4)+line('m381 55 25 1','#d4d7c7',1.2);
}

function trainSheet() {
  const profile=group(
    path('M9 71q2-7 24-15 20-8 41-26 17-14 39-15h131v60H16q-10 0-7-4Z','#204e65',white,1.6)+
    path('M247 15h80l6 4v55h-86Z','#204e65',white,1.4)+
    line('M19 66q36-8 59-28l14-7q13-5 26-5l-14 10-28 13-26 10Zm84-30h138m8 0h79M16 70h314',white,1)+
    repeat(8,i=>box(119+i*13,24,8,10,'none',1,draft,.85))+
    repeat(5,i=>box(251+i*14,24,8,10,'none',1,draft,.85))+
    [193,221,309].map(x=>box(x,25,10,35,'none',1,draft,.8)).join('')+
    [63,193,265,306].map(x=>group(line('M-9-5h18',white,1)+[-6,6].map(v=>ellipse(v,0,4.2,4.2,'#234960',white,1)+ellipse(v,0,1.4,1.4,draft)).join(''),'translate('+x+' 75)')).join('')+
    line('M149 14l4-6 9-5-9-7m-6-1h20',draft,1),'translate(23 84) scale(1.1)');
  const front=group(path('M-35 30q-5-11-4-26 1-25 10-34 8-7 29-7t29 7q9 11 10 35 0 13-4 25l-12 8h-46Z','#204e65',white,1.4)+
    path('M-29-10q3-16 12-18 17-5 33 0 9 3 12 18-32 7-57 0Z','none',draft,1)+
    line('M-35 13l20 7 7-2m43-5-20 7-7-2m-25 15h36m-19-82v98M-48 25h96',draft,.8,dashed)+
    path('m-30 8 12 4-5 3-10-3Zm60 0-12 4 5 3 10-3Z',mark)+
    ellipse(-21,38,4,6,'none',white,1)+ellipse(21,38,4,6,'none',white,1),
    'translate(490 129) scale(1.12)');
  return drawingSheet()+profile+front+line('M21 172h381M93 153v27m145-27v27',draft,.7,dashed)+
    line('M238 165l17 15h56m-169-77 21-29h44',mark,.9,'class="en-callouts" pathLength="1"')+label(255,193,'BOGIE',mark)+label(168,68,'CAR BODY',mark)+
    dimension(92.3,235.3,192,170,'BOGIE CENTRES')+label(490,200,'FRONT VIEW',draft,10,'middle');
}
function testWheel(x,y,r,paint) {
  const rim=ellipse(0,0,r,r,paint('titanium'),'#182e38',2.4)+ellipse(0,0,r-4,r-4,'#849798','#dae1ca',1)+
    ellipse(0,0,r*.73,r*.73,paint('steel'),'#709098',1.6);
  const rotor=repeat(10,i=>group(ellipse(0,-r*.54,r*.055,r*.09,'#203b49','#6c8589',.5),'rotate('+(36*i)+')'))+
    path('M-2 -'+(r*.8)+'h4v'+(r*.16)+'h-4Z','#f2d38f')+ellipse(0,0,r*.23,r*.23,'#8da3a1',ink,1.2);
  return group(rim+group(rotor,'','en-brake-rotor'),'translate('+x+' '+y+')');
}
function brakingRig(paint) {
  const steel=paint('steel'), silver=paint('titanium');
  const roller=(x)=>group(path('M-20 12-9-8h17l14 20Z',steel,ink,1.3)+ellipse(0,-8,10,10,silver,ink,1.3)+ellipse(0,-8,4,4,steel),'translate('+x+' 184)');
  const rig=path('M38 192h326l20 9-13 8H41l-14-8Z',silver,ink,1.3)+
    path('M40 202h329v9H41Z',steel,ink,1)+[77,122,238,283].map(roller).join('')+
    testWheel(99,136,39,paint)+testWheel(260,136,39,paint)+
    path('M69 91l19-14h181l19 15-10 16-46-5-13 13h-78l-16-13-43 5Z',steel,'#a8b9b2',1.6)+
    path('M87 81h182l8 5-193 2Z','#cad1c0')+
    [113,236].map(x=>group(line('M0 0v22',ink,8)+repeat(5,i=>line('M-7 '+(2+4*i)+'l14 2','#b5c8be',1.5)),'translate('+x+' 91)')).join('')+
    line('M103 131l30-27m122 28-27-28','#6c8790',6)+
    path('m70 110 8-7 10 3-6 19-11 3-5-9Z',paint('amber'),ink,1)+path('m289 110-8-7-10 3 6 19 11 3 5-9Z',paint('amber'),ink,1);
  const chart=box(385,51,175,144,'#142e3b',6,'#789698',1.3)+label(402,75,'RIM SPEED',white,10)+
    line('M418 91v69h119m-119-34h115',draft,.8)+
    line('M420 94l104 65',mark,2.7,'class="en-brake-trace"')+
    ellipse(524,159,3.5,3.5,mark)+label(410,97,'2',white,9,'end')+label(410,163,'0',white,9,'end')+
    label(419,179,'0 s',draft,9,'middle')+label(524,179,'8 s',draft,9,'middle')+label(535,77,'m/s',draft,9,'end');
  return box(0,0,600,260,paint('lab'))+line('M14 216h566','#385e6c',1)+rig+chart;
}

function testTrack(paint,final) {
  const wire=line('M-6 61q78 11 130-1t126-13q72 9 145-10 102-2 210-18','#4e666b',.9);
  const posts=group([ [41,58,156],[286,43,116],[475,30,99] ].map(([x,y,h])=>
    line('M'+x+' '+(y+h)+'v-'+(h+9)+'l5-1v'+h+'m-5-'+(h-13)+' 29-9m-28 4 18 7m-17-9 29-5','#4c686e',1.3)).join('')+wire);
  const sleepers=repeat(22,i=>{const x=i*29-10,y=201-x*.112;return line('M'+x+' '+y+'l-8 7','#6d706a',2.8);});
  const track=path('M-5 191 606 127v18L-5 221Z','#a49b86')+sleepers+
    line('M-4 203 605 133','#e3ddd0',2.1)+line('M-4 199 605 130','#556a6c',1.6);
  const marker=(x,y,v)=>group(line('M0 0v-32','#d7d4aa',3)+box(-9,-43,18,14,'#204a50',1,'#e4d4a0')+
    label(0,-32,v,'#f5e8c4',10,'middle'),'translate('+x+' '+y+')');
  return hills(paint,final)+(final?masonryDeck():path('M0 185q112-21 204-14 121-28 219-23 82-17 177-27v139H0Z','#57736b'))+
    posts+track+group(group(railVehicle(paint),'translate(6 19)'),'','en-train-run')+
    (final?marker(68,218,'B')+marker(554,158,'A'):marker(519,152,'T'))+
    (final?'':path('M0 249q219-50 358-65 101-28 242-36v112H0Z','#4d6c65'));
}

export function engineeringArt(projectId,stage) {
  const materials=platePaint(), paint=materials.get;
  let scene;
  if(projectId==='undersea') {
    if(stage===1) scene=seaSheet();
    else if(stage===2) scene=chamber(paint);
    else if(stage===3) scene=pool(paint);
    else if(stage===4) scene=survey(paint);
    else scene=ocean(paint)+group(submarine(paint),'translate(95 13) scale(1.46)');
  } else if(projectId==='rail') {
    if(stage===1) scene=trainSheet();
    else if(stage===2) scene=brakingRig(paint);
    else if(stage===3 || stage===4) scene=testTrack(paint,stage===4);
    else scene=hills(paint)+masonryDeck()+group(railVehicle(paint),'translate(-10 12) scale(1.04)');
  } else return '';
  return materials.defs+'<g class="en-scene">'+scene+'</g>';
}
