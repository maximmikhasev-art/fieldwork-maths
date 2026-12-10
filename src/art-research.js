// Field drawings use a fixed 600 × 260 plate. Geometry, labels and palettes are
// authored locally. No object IDs are needed when a dashboard repeats a plate.
const path = (d, fill = 'none', stroke = 'none', width = 1, extra = '') =>
  '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" '+extra+'/>';
const line = (d, colour='#b9e4f1', width=1, extra='') => path(d,'none',colour,width,extra);
const group = (body, transform='', cls='') =>
  '<g'+(transform?' transform="'+transform+'"':'')+(cls?' class="'+cls+'"':'')+'>'+body+'</g>';
const rect = (x,y,w,h,fill,stroke='none',r=0) =>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const oval = (x,y,rx,ry,fill,stroke='none',sw=1) =>
  '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const label = (x,y,caption,align='start') =>
  '<text class="research-label" x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="#dff4ff" font-family="monospace" font-size="10">'+caption+'</text>';
const repeat = (count, make) => Array.from({length:count},(_,i)=>make(i)).join('');
const round = n => Math.round(n*10)/10;
const coord = pair => pair.map(round).join(' ');
const polygon = (pairs,fill,stroke,width=1) => path('M'+pairs.map(coord).join('L')+'Z',fill,stroke,width);
const datum = d => line(d,'#72c5dc',.85,'stroke-dasharray="5 4"');
function sky(top,bottom,height) {
  const rgb = hex => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const a=rgb(top), b=rgb(bottom), rows=22;
  return repeat(rows,i=>{
    const colour='#'+a.map((v,j)=>Math.round(v+(b[j]-v)*i/(rows-1)).toString(16).padStart(2,'0')).join('');
    return rect(0,round(i*height/rows),600,round(height/rows)+1,colour);
  });
}
function drawingPaper() {
  return rect(0,0,600,260,'#102f4a')+
    repeat(30,i=>line('M'+(i*20)+' 0v260','#24617a',.45))+
    repeat(13,i=>line('M0 '+(i*20)+'h600','#24617a',.45))+
    line('M13 24V12h14m546 0h14v12m0 212v12h-14m-546 0H13v-12','#76afc5',1);
}
function leader(points,caption,x,y,align='start') {
  const dot=points[0];
  return line('M'+points.map(coord).join('L'),'#8bdaef',.9)+
    oval(dot[0],dot[1],2,2,'#b5f1ff')+label(x,y,caption,align);
}
function horizontalDimension(x1,x2,y,caption) {
  return line('M'+x1+' '+(y-5)+'v10m0-5h'+(x2-x1)+'m0-5v10','#8dd4e0',.9)+
    path('M'+x1+' '+y+'l6-2v4zM'+x2+' '+y+'l-6-2v4z','#c5f1fb')+
    (caption?label((x1+x2)/2,y-6,caption,'middle'):'');
}
const tickStrip = (x,y,n,step) => repeat(n,i=>line('M'+(x+i*step)+' '+y+'v'+(i%5===0?7:3),'#86b5bd',.8));

// Solar-array hinges are based at the bus. The outer section, its rails and all
// cells travel together. The foil folds and baffle rings belong to separate faces.
function solarWing() {
  let body=path('M30 -15H222V18H30Z','#182e55','#a3c7da',1.6);
  for(let panel=0;panel<4;panel++) {
    const x=32+panel*47;
    body+=rect(x,-13,45,28,panel%2?'#324888':'#435b9b','#a1b7cc');
    for(let r=0;r<3;r++) for(let c=0;c<6;c++) {
      const px=x+1.6+c*7,py=-11+r*8.4;
      body+=path('M'+px+' '+py+'h5.5l.6 .8v5.5l-.7 .7h-5.1l-.7-.7v-5.4Z',
        ['#5176be','#5473b2','#394d85','#5264a4'][(c+3*r+panel)%4]);
    }
    body+=line('M'+(x+1)+' 0h42','#b9d2e9',.65)+rect(x+20,14,7,2,'#e4bd70');
  }
  return path('M5 -3h26v7H5Z','#b8c0c3','#313f51')+oval(27,0,4.5,5,'#caa96a','#e1ce8b')+
    group(body,'','research-array');
}
function satelliteModel() {
  const wings=group(solarWing(),'matrix(1 -0.26 0.44 1 10 -9)')+
    group(solarWing(),'matrix(-1 0.26 0.44 1 -7 13)');
  const back=path('M-32-29 17-43 49-20 48 21 4 39-32 13Z','#65472d','#ead99c',1.1);
  const foil=path('M-32-29 4-8 4 39-32 13Z','#bf8a35','#efc16c')+
    path('M4-8 49-20 48 21 4 39Z','#aa7336','#e3b86b')+
    path('M-32-29 17-43 49-20 4-8Z','#f2d58a','#fff2ba')+
    path('M-30-26l18 14-9 2 14 12-17-8 6 11-11-5Zm34 17 14-18 13 6-11-3 16 11-18 2Zm3 3 20-2-11 8 10-3-5 14-15 6 11-13-7 3Z','#f3c56a')+
    line('M-29-22l14 17-6 7 17 16m7-24 15-6 12 5 15-10M12 28l10-11 14 2 9-15','#775326',.85)+
    line('M-27-23l14 10m-5 10 11 9m17-31 8 2 8 8m-9 28 9-9 12-3','#fff1bd',1.4);
  const folds=repeat(11,i=>{
    const x=8+(i*11)%32,y=-7+(i*7)%19;
    return line('M'+x+' '+y+'l4-2 3 1 5-2',i%3?'#e0a656':'#755438',.65);
  })+repeat(6,i=>line('M'+(-28+(i*3)%18)+' '+(-15+i*4)+'l3 2 3-1 2 4','#e9b55e',.8));
  const harness=line('m-31-20-6 5 4 8 8 4m52-17 9 3 5 6','#242e3e',1.6)+
    path('m-18 22 2 8 5 3 3-1-1-5-5-4Z','#6a7683','#cad4cf',.8);
  const radiator=polygon([[-26,-23],[-9,-13],[-9,3],[-26,-7]],'#9bb0b7','#d1dde0',.8)+
    repeat(6,i=>line('M-25 '+(-20+i*2)+'l15 9','#485866',.8));
  const optics=path('M7 22l17-6 18 21-17 11Z','#303f52','#d7dfe3',1)+
    path('M11 23l15-5 13 15-14 8Z','#657987')+
    group(oval(0,0,13,8,'#1c2635','#c0d0d9',1.4)+oval(0,0,9.1,5.8,'#111e36','#718eaf',1)+
      oval(-1,0,6,4.1,'#315980')+oval(-2,-1,2.7,1.2,'#88d8ef'),'translate(34 41) rotate(-22)');
  const antenna=path('M-10-29l-11-26 4-1 14 25Z','#99a2a4','#d5e1de')+
    group(path('M-23 0q22 24 47 0Z','#8b8f98','#ced6d6',1.2)+oval(0,0,24,5,'#e0ddd2','#fff1d2')+
      line('M-19 0 0-14 19 0M0 -14V2','#586775',1.3)+oval(0,-14,2,1.5,'#e4b96c'),'translate(-19 -52) rotate(-13)');
  return wings+back+foil+folds+radiator+harness+optics+antenna;
}
function stars() {
  return repeat(33,i=>oval(12+(i*83)%580,12+(i*i*3+i*29)%184,i%7===0?1.45:.8,i%7===0?1.45:.8,['#c7d8f0','#8d9fb9','#7c92ae'][i%3]));
}
function earth() {
  // A single horizon curve underpins the sea, cloud bands and atmospheric limb.
  return path('M-12 239Q213 83 612 214V270H-12Z','#285473')+
    path('M-12 239Q213 83 612 214','none','#507791',10)+
    line('M-12 235Q213 79 612 210','#93c1ce',2)+
    path('M45 216l24-14 37-8 13-8 46-8 38 5 30-3-21 14-35 1-16 12-39 4-9 12-24-4-26 10-41 1ZM343 170l40 1 40 9 17 7 41 3 18 10-42-2-31 3-23-9-23-1-27-12-13 1Z','#5b837d')+
    line('M-17 252q107-51 160-45t111-14m5-4q45-12 111-4t85 7m10 23q55 0 112 19','#c2ced0',4,'opacity=".68"')+
    line('M-10 246q102-45 165-43m68-11q49-14 98-12m44 10q59-3 96 11m22 11 45 7','#e1dcd4',1.4,'opacity=".83"');
}
function foldedReference() {
  return datum('M257 148l-14-53-1-24 13 42Zm93-30 11-49 10-20-4 45Z')+
    line('M246 98q-22 0-36 16m5-1-5 1 1-5M364 72q23-4 42 6m-2-4 2 4-5 1','#f1c66f',1.5);
}
function mapTile() {
  return group(rect(0,0,82,61,'#133142','#90c7ca',3)+rect(4,4,74,53,'#477d80')+
    path('M4 20l14-7 9 2 10-10 14 0 6 5 21-1v13l-12-1-17 9-5 9-8 1-14 10-7-1-11 6Z','#bcaa68')+
    path('M4 30l11-7 8-3 7-3 6-9 15-2 6 6 14-4-7 6-12 2-8 8-4 10-13-1-8 8-15 7Z','#7c975e')+
    line('M10 45l12-13 13-3 7-12 11-4 8-8','#addbd2',2)+
    line('M7 16V7h10m48 0h10v9m0 28v10h-10m-48 0H7V44','#fff3c5',1.2),'translate(478 42)','research-image');
}
function spaceStage(stage) {
  if(stage===1) return drawingPaper()+group(satelliteModel(),'translate(270 142) scale(.89)','research-plate-model')+
    group(leader([[252,93],[211,39],[137,39]],'Radio dish',138,33)+
    leader([[296,178],[350,203],[411,203]],'Camera',359,197)+
    horizontalDimension(63,479,229,'Deployed span')+
    group(line('M0 0h52m-26-11v24M0-4H15v8H0zm37 0h15v8H37zm-20 0 8-4 9 4v8l-9 3-8-5Z','#d8f4ff',1.5)+label(26,27,'End view','middle'),'translate(488 90)'),'','research-plate-guides');
  if(stage===2) return rect(0,0,600,260,'#1a3247')+
    line('M24 207h552M25 213h550M43 37v162m512-162v162','#466377')+
    path('M260 205l22-44 22-8 27 52Z','#4f626c','#95adb3')+
    path('M275 202l16-29 16 30Z','#263c48')+rect(259,204,75,5,'#97a5a7')+
    foldedReference()+group(satelliteModel(),'translate(301 142) scale(.97)')+
    leader([[478,77],[489,49],[550,49]],'Hinge test',550,42,'end');
  const base=rect(0,0,600,260,'#142039')+stars()+earth();
  const position=stage===4?'translate(254 111) scale(.87)':'translate(300 119) scale(1.04)';
  const footprint=stage===4?path('M283 148l88 55 54-13Z','#9de6d1','none',0,'opacity=".18"')+
    line('M283 148l88 55 53-13Z','#a4dfc8',1)+polygon([[363,202],[407,187],[430,192],[380,211]],'#bdd482','#e1eeb0',1)+
    line('M424 192l31-18 42-71','#9cdace',.85,'stroke-dasharray="4 3"')+mapTile():'';
  const trail=stage===3?datum('M15 171Q175 47 333 49t204 10')+
    oval(88,123,3,3,'none','#c8e9ff')+oval(490,50,3,3,'none','#c8e9ff'):'';
  return base+trail+footprint+
    group(group(satelliteModel(),position),'',stage===3?'research-orbit':'')+
    (stage===3?label(23,226,'Simulated orbit'):'');
}

// Project a twin-engine research aeroplane into an elevated three-quarter view.
// Stations define the actual taper around both the nose and the tail cone.
const aircraftStations=[[-201,1,0],[-197,4,1],[-188,8,2],[-174,11,4],[-161,13,6],[-146,15,7],[-132,16,7],[-92,16,6],[10,15.5,6],[68,14,7],[114,11,9],[149,7.5,11],[176,4.1,13],[193,1,14]];
const project = ([x,y,z])=>[x+y*.41,y*.48-z-x*.075];
const face = (pts,fill,stroke='none',width=.8)=>polygon(pts.map(project),fill,stroke,width);
const seam = (pts,stroke='#526d7b',width=.9)=>line('M'+pts.map(q=>coord(project(q))).join('L'),stroke,width);
function wing(side,isTail=false) {
  const shape=isTail?[[125,3,12],[167,53,18],[181,55,20],[159,6,13]]:
    [[-70,5,4],[29,142,11],[61,167,17],[72,165,17],[57,104,13],[41,17,6],[24,5,5]];
  const mirrored = pts=>pts.map(([x,y,z])=>[x,y*side,z]);
  const surf=(pts,c,s,w)=>face(mirrored(pts),c,s,w);
  const mark=(pts,c,w)=>seam(mirrored(pts),c,w);
  let output=surf(shape,isTail?'#c1d1d8':side<0?'#9fb6c4':'#d5dfe1','#526f81',1.1);
  if(isTail) return output+mark([[145,12,13],[176,50,18]],'#758f9c');
  output+=surf([[-66,8,4],[29,142,11],[59,165,17],[40,148,13],[-47,16,5]],'#eaf0e9');
  output+=surf([[52,155,16],[61,167,17],[72,165,17],[68,154,16]],'#df7950');
  output+=mark([[-39,18,6],[37,125,12],[52,152,15]],'#8da4af')+
    mark([[31,17,6],[47,97,13],[58,133,15]],'#708b9b')+
    mark([[43,67,10],[49,68,10]],'#7b96a3')+
    mark([[48,97,12],[55,99,12]],'#7b96a3');
  return output;
}
function nacelle(y) {
  const centre=project([-5,y,-6]);
  const pylon=face([[-12,y,6],[20,y,7],[18,y,-5],[-16,y,-7]],'#91a7b4','#6c8592');
  const hood=path('M-23-8Q-12-12 9-9l15 4 6 4-1 4-15 4-32 2q-6-2-5-9Z','#99aeb9','#354e61',1.1)+
    path('M-20-8Q0-11 13-6l9 3-36 1-6 2Z','#d8e3e6')+
    path('M-18 4l41-3-7 5-24 2Z','#688497')+
    oval(-20,0,4.5,8.5,'#2a4250','#d9e6e6',1.8)+oval(-21,0,1.6,4.7,'#132733');
  return pylon+group(hood,'translate('+coord(centre)+') rotate(-4)');
}
function aircraftBody() {
  // Back-to-front strips around the visible fuselage make a shaded curved skin.
  const shades=['#879faa','#a0b5c0','#b7c9d0','#d6e0e1','#eaf0ed','#f4f3ec','#dce4e4','#bdcfd4','#adc0c9','#95adb9','#698798','#516d80'];
  const stripPoint=(station,angle)=>{
    const [x,r,mid]=station, t=angle*Math.PI/180;
    return [x,r*Math.sin(t),mid+r*Math.cos(t)];
  };
  let skin='';
  for(let band=0;band<shades.length;band++){
    const a=-73+band*14;
    const forward=aircraftStations.map(st=>stripPoint(st,a));
    const backward=aircraftStations.slice().reverse().map(st=>stripPoint(st,a+14.2));
    skin+=face([...forward,...backward],shades[band],shades[band],.45);
  }
  const stripe=[
    [-179,7,2],[-156,12,1],[-132,14,-.8],[-79,15,0],[33,14,5],[115,10,10],[166,5,14],
    [114,10,8],[20,15,.8],[-88,15,-3.2],[-144,14,-2],[-169,10,0]
  ];
  skin+=face(stripe,'#21667d')+
    face([[-155,12,-2],[-100,15,-4],[21,14,-.2],[105,10,6],[18,15,-1.5],[-110,15,-5]],'#e68c59');
  const windscreen=[[-173,1,14],[-164,-3,17],[-152,-5,19],[-141,-4,20],[-143,7,20],[-149,12,15],[-167,10,12]];
  skin+=face(windscreen,'#24475e','#7f9aa4',.8)+
    seam([[-166,2,15],[-157,8,16],[-149,12,15]],'#c5d8d9',1.1)+seam([[-150,-4,19],[-154,8,17]],'#9cb3b8',1);
  for (const x of [-122,-109,-96,-83,-70]) {
    skin+=face([[x,13,15],[x+7,13,15],[x+7,14,11],[x,14,11]],'#46677d','#d9e1de',.65);
  }
  skin+=seam([[-131,10,17],[-132,14,1],[-119,15,0],[-118,11,16],[-131,10,17]],'#7c929e',.8);
  const fin=[[103,0,16],[150,0,66],[166,0,68],[156,0,48],[155,0,18],[176,0,14]];
  skin+=face(fin,'#7494ab','#3e596b',1)+
    face([[122,0,35],[150,0,66],[166,0,68],[161,0,56],[141,0,35]],'#36a1bc')+
    face([[146,0,59],[150,0,66],[166,0,68],[163,0,60]],'#f38d56')+
    seam([[160,0,55],[149,0,19]],'#526e80');
  return skin;
}
function aircraftModel(engines=true) {
  // On the assembly bench each part travels from its rack to the fuselage.
  const fitted=(geometry,near)=>engines?geometry:group(geometry,'',near?'research-fit-near':'research-fit-far');
  return fitted(wing(-1)+wing(-1,true),false)+(engines?nacelle(-55):'')+aircraftBody()+
    fitted(wing(1),true)+(engines?nacelle(55):'')+fitted(wing(1,true),true);
}
function planDrawing() {
  const half=side=>group(path('M-62-5 8-108 25-126 32-125 17-69 26-7Z','#204c69','#d1edee',1.25)+
    line('M-46-9 11-99 24-120m-8 57L6-48l9 38m-20-54 13 2m-29 20 23 3','#75b6cc',.8)+
    path('M91-5l38-47h12l-25 47Z','#234d68','#c8ebef',1.1)+
    path('M-19-55q-6 0-6 4t6 5H9l8-4-8-5Z','#285974','#bfdfeb',1)+line('M-19-54v7','#7dcadb'),
    'scale(1 '+side+')');
  return half(1)+half(-1)+
    path('M-163 0q3-4 15-6 16-9 43-9l123 2q55 2 98 9l20 4-20 4q-43 7-98 9l-123 2q-27 0-43-9-12-2-15-6Z','#2b5972','#e6f4f5',1.6)+
    path('M-140-3q11-8 24-8l5 7-12 4 12 4-5 7q-13-1-24-8Z','#79a7b9')+
    datum('M-160 0h294')+line('M84 0l45-3m-31 1 34 4','#f2b973',1.3);
}
function mountains() {
  return rect(0,0,600,260,'#8cabb6')+sky('#6388a5','#a3bec4',155)+
    path('M0 151 74 119 101 127 154 97 194 120 232 107 292 133 359 92 390 115 426 100 475 119 531 85 604 121V260H0Z','#8fa9b0')+
    path('M0 181 40 159 67 163 122 131 159 161 193 155 239 183 316 129 350 151 376 141 418 159 475 111 514 133 552 120 608 149V260H0Z','#6f909c')+
    path('M0 214 76 185 108 193 162 161 203 168 233 152 280 175 319 169 354 141 410 171 463 147 494 153 553 124 608 149V260H0Z','#426a78')+
    path('M0 245 99 209 137 213 174 195 207 201 230 191 280 198 320 188 362 194 415 175 454 178 509 158 557 168 604 153v108H0Z','#315564')+
    path('M111 140l11-9 19 17-12-5-5 3-4-8Zm197-5 8-6 16 11-11-3-4 3-3-5Zm149-7 18-17 18 10-10-1-4 3-5-6-11 11Z','#93a8aa')+
    path('M343 152l11-11 23 15-14-5-5 3-4-3-11 5Zm197-17 13-11 14 5-9-1-5 4-3-2Z','#6f8b91')+
    line('M4 93q23-5 49-4t61-2m309-49q46-5 69-1t67-3','#c7d6d7',2.4,'opacity=".8"');
}
function wingTest() {
  const half=side=>group(group(path('M0 0q-75 5-184 23l-18 .5 1-5q100-20 199-27Z','#aac2cb','#d5e6e5',1.35)+
    line('M-21-.3q-78 7-169 23','#68899c',1.4)+
    repeat(2,i=>{const x=-106-i*70, y=11+i*10;return line('M'+x+' '+y+'v24','#bcc8c6',1.2)+
      rect(x-8,y+22,16,13,'#efa269','#895841',2)+line('M'+(x-5)+' '+(y+27)+'h10','#ffe7ae',1);}),
    '','research-wing'),'translate(300 118) scale('+side+' 1)');
  return rect(0,0,600,260,'#1c3546')+
    line('M24 194H576m-552 6h552M36 44h82M36 49h36','#647f8a')+
    path('M270 190l14-52h32l14 52Z','#78909b','#b8cbce')+
    path('M280 188l13-35 15 0 10 35Z','#344e60')+rect(263,190,75,5,'#adb6b3')+
    datum('M91 118H509')+half(1)+half(-1)+
    path('M294 102l4-42h4l5 43Z','#94b0bb','#d5e4e4')+
    oval(300,119,18,20,'#b9cad1','#e0e9e4',1.5)+path('M286 114q14-14 28 0l-4 4-10-2-10 2Z','#344e60')+
    line('M523 118v23m-4-20 4-3 4 3m-8 17 4 3 4-3','#efb46c',1.3)+
    leader([[521,135],[549,165],[572,165]],'Tip bend',572,181,'end')+
    leader([[126,155],[94,175],[52,175]],'Test mass',52,170);
}
function planeStage(stage) {
  if(stage===1)return drawingPaper()+group(planDrawing(),'translate(232 131) scale(.87)','research-plate-model')+
    group(leader([[217,86],[177,43],[92,43]],'Engine nacelle',93,37)+
    datum('M255 21h113m-113 219h113')+line('M366 22v218m-3-214 3-4 3 4m-6 211 3 4 3-4','#9edce5',1)+
    label(375,137,'Span')+
    group(path('M0 14q4-8 19-10h76l23-27 7-1-4 28 13 6-62 5H19Z','#214d68','#cce6ea',1.35)+
      path('M16 5l10-2 8 1-2 5H15Z','#72a9be')+line('M45 12l42 8 7-3-22-8','#c4e4ec',1.2)+
      horizontalDimension(0,133,38,'')+label(68,58,'Side view','middle'),'translate(415 113)'),'','research-plate-guides');
  if(stage===2)return wingTest();
  if(stage===3) return rect(0,0,600,260,'#324a57')+
    line('M16 185h565M17 190h566M45 44h508m-508 5h508','#73909a',.9)+
    path('M189 207l30-69h14l-24 69Zm161-1 18-64h13l-10 64Z','#c29564','#e5c5a5')+
    line('M193 206h26m138 1h25M215 179l145 3','#697c80',3)+
    group(aircraftModel(false),'translate(301 135) scale(1.1)')+
    leader([[447,82],[477,45],[552,45]],'Tail fitted',549,39,'end');
  return mountains()+(stage===4?datum('M24 90q74-43 139-44t148 4')+
    oval(45,80,3,3,'none','#e6f0e9')+oval(146,47,3,3,'none','#eff4e5'):'')+
    group(group(aircraftModel(),'translate(307 141) scale(1.22)'),'',
      stage===4?'research-flight':'');
}

// Isometric land rig. The crown block, travelling block, cable, drawworks and
// drill string share an axis through the drill floor.
function pumpHouse(x,y,colour) {
  const shell=path('M0 0l15-8h36v24l-13 7H0Z',colour,'#3f5861',.9)+
    path('M0 0l15-8h36L38 0Z','#d2d6c8','#647676',.8)+
    path('M38 0l13-8v24l-13 7Z','#728684')+
    rect(4,3,13,9,'#334f60','#a8c3c5')+line('M10 3v9','#a8c3c5',.7)+
    repeat(4,i=>line('M22 '+(5+i*3)+'h11','#4f676d',1.1))+
    line('M41 1l6-4m-6 8 6-4m-6 8 6-4','#4e6367',1.1);
  return group(shell,'translate('+x+' '+y+')');
}
function rigModel() {
  const width=y=>6+(y-6)*.22;
  const braces=repeat(6,i=>{
    const y1=8+i*15,y2=y1+15, a=width(y1),b=width(y2);
    return line('M'+round(-a)+' '+y1+'L'+round(b)+' '+y2+'H'+round(-b)+'L'+round(a)+' '+y1,
      i===1||i===2||i===4?'#e9b76d':'#a9b7b9',1.45);
  });
  const deck=path('M-128 108l28-17H151l-25 17Z','#819490','#3a5058')+
    path('M-128 108h254v7h-254Z','#465d66','#afbbb5')+
    path('M126 108l25-17v7l-25 17Z','#344b56')+
    [-110,-51,67,113].map(x=>path('M'+x+' 116h8l-2 9h-8Z','#657a80','#3e5665')).join('')+
    line('M-126 105v-8h67m-59 6v-6m15 6v-6m15 6v-6m190 0h21v5m-14 0v-6','#dfad69',1.1);
  const mastBack=path('M-21 93L-2 1h11l30 92h-5L7 7H2l-18 86Z','#80939a','#a7b3b4',.9)+
    line('M7 8l9 11L2 32l21 11-26 16 34 13-39 19','#88999e',1.25)+
    line('M6 4l65 81M8 7l64 78','#2e4750',.9);
  const mastFront=path('M-30 100L-8 6h3l-20 94Zm53 0L4 6l4-1 24 95Z','#f1ba68','#765a3a',.85)+braces+
    path('M-10 4l8-5h14l-5 6Z','#e6c08c','#a6b5b4')+
    path('M-10 4h18v5h-18Z','#c78245','#674d3c')+
    line('M-13 2v-5H8v4M-1-3v4','#d0b27d',.9)+
    path('M-19 46l7-5h35l-6 5Z','#a7b6af')+rect(-19,46,36,4,'#566f77')+
    line('M-19 45v-6h35v5m-23 0v-5m12 6v-5','#ddb478',1)+
    line('M-7 10v48m4-48v48m6-48v48m3-48v48','#2c414b',.95)+
    group(path('M-8 57h14v12l-4 4v8h-6v-8l-4-4Z','#e5a54d','#8b623a',1)+
      rect(-4,58,7,10,'#566971')+line('M-1 80v22','#cfbd88',2),'','research-hook');
  const hoist=path('M48 87l8-9h18l13 10v10H48Z','#56717a','#374c55')+
    rect(51,86,28,13,'#465a63')+repeat(6,i=>line('M'+(54+i*4)+' 85v11','#c39862',1.6))+oval(50,91,3,7,'#83999b');
  return deck+mastBack+pumpHouse(-100,82,'#b3bbab')+hoist+
    pumpHouse(83,76,'#aebcac')+mastFront+
    path('M-46 105l9-11h29l6 9v4h-45Z','#537983','#394d54')+
    line('M-40 104l8-7h18','#bad0c7',1.5)+
    path('M28 100h11l7 6H22Z','#b8b8a0','#5c7172')+
    line('M24 101v-9h16v10','#d9ac66',1.4);
}
const beds=[
  ['M0 153q70-11 137-5t118-4q77-11 138-2t101-3q52-5 106 6v115H0Z','#a48762','#d2b386'],
  ['M0 170q67-7 132-3t124-4q74-10 141-3t107-2q53-4 96 6v96H0Z','#795c51','#b38a70'],
  ['M0 190q67-8 143-7t137-8q56-6 113-1t111-4q40-7 96 1v89H0Z','#c49b6d','#dec098'],
  ['M0 216q76-9 158-6t137-8q76-10 123-4t100-4q45-5 82 0v66H0Z','#646a70','#a9a9a0'],
  ['M0 229q85-11 155-7t143-8q73-10 129-4t104-3q34-6 69-3v56H0Z','#ad805b','#c8a07c'],
  ['M0 249q67-10 156-8t156-7q65-7 116-2t108-6q39-6 64-4v38H0Z','#675849','#a18c74']
];
function section(blue=false) {
  const fills=blue?['#25516a','#2f5c72','#335f73','#25485d','#38647a','#29546c']:beds.map(b=>b[1]);
  const strata=beds.map(([d,,edge],i)=>path(d,fills[i],blue?'#85bbce':edge,.8)).join('');
  const bedding=Array.from({length:5},(_,i)=>{
    const y=[165,178,195,218,238][i];
    return repeat(12,j=>{
      const x=5+j*52+((i*11+j*17)%21), yy=y-(x/600)*22+Math.sin(x/83)*2.7;
      return line('M'+round(x)+' '+round(yy)+'q8-2 14-1m3 0 4-1',blue?'#72a4ba':['#c2a583','#957764','#967751','#9b9da0','#c4a683'][i],.85);
    });
  }).join('');
  return strata+bedding;
}
function borehole(depth,x=274,target=false) {
  const water=path('M-6 0h12v'+(depth-3)+'l-2 3h-8l-2-3Z','#34434a','#d5b68b',.8);
  const tube=path('M-2 1v'+(depth-7)+'l1 4h2l2-4V1Z','#aeb4a3','#5a605c',.75)+
    repeat(Math.floor((depth-4)/12),i=>rect(-2.2,7+12*i,5,2.2,'#697879'))+
    path('M-3 '+(depth-5)+'h7v4l-2 2-1-2-1 2-2-2Z','#d4b679','#777057',.7);
  return group(water+group(tube,'',target?'research-string':''),'translate('+x+' 143)');
}
function barrelSample() {
  return group(
    path('M0 18l10-10h143l14 5v30l-11 5H10L0 40Z','#8fa0a5','#e0e3d5',1.15)+
    path('M8 16h133v24H8Z','#2b4650')+
    group(path('M25 19h102l6 5v8l-6 5H25Z','#be9569','#e3c69a',1)+
    oval(25,28,3.7,8.7,'#d8b58a','#a27e5a')+
    path('M39 20l7 15m21-16 7 16m20-16 9 16m11-16 5 10','none','#826b59',1.3),'','research-core-fit')+
    path('M0 18l9-9h134v6H10v5H0Zm1 18 9 5h135v5H9l-8-6Z','#c1cdd0')+
    rect(143,8,10,39,'#6b7d83','#c7d0c7',1)+
    repeat(4,i=>line('M'+(155+i*2.5)+' 14v28','#53666b',1))+
    line('M14 7h107m-112 42h100','#d6bc87',.8),'translate(391 70) scale(.97)');
}
function coreSample() {
  let specimen=path('M5 7h106l7 3v14l-7 5H5Z','#ad815c','#583f37')+
    path('M7 8h105l4 4-11 3H5Z','#d6ad7d')+oval(6,18,4,10,'#c29b72','#80614d',.7)+
    repeat(6,i=>line('M'+(16+i*16)+' 10l'+(2+i%3)+' 7 6 8',i%2?'#765f56':'#947765',1.45))+
    repeat(18,i=>oval(12+(i*17)%95,13+(i*3)%12,i%2?.7:1.2,.85,'#eee0ad'));
  return group(path('M-9 1l129-5 15 39-132 4Z','#626c72','#b8bdad',1.3)+
    path('M-5 4l122-4 13 31-126 4Z','#394e56')+group(specimen,'','research-core')+
    line('M9 42h111','#b6b4a8',.8)+tickStrip(10,42,20,5.5),'translate(405 73) rotate(-9)');
}
function drillStage(stage) {
  const back=stage===0?sky('#3e6b82','#a7b6a8',155):sky('#233948','#4c6b74',155);
  const landscape=back+
    path('M0 130l61-24 34 5 65-23 49 18 42-19 56 18 51-32 42 18 29-8 49 26 68-16 54 26v26H0Z',stage===0?'#819a98':'#47636d')+
    path('M0 148l94-27 47 3 67-15 76 14 55-17 86 11 48-7 54 13 73-17v43H0Z',stage===0?'#586f70':'#405a61');
  const rig=group(rigModel(),'translate(274 36) scale(.96)');
  if(stage===1) return drawingPaper()+section(true)+group(rig+borehole(34),'','research-plate-model')+
    group(datum('M274 178v55')+line('M263 219h22m-11-7v13','#f5c989',1.3)+
    leader([[278,218],[332,224],[408,224]],'Target bed',410,227)+
    leader([[266,45],[213,29],[119,29]],'Crown block',119,24)+
    leader([[316,146],[385,105],[458,105]],'Drill floor',460,108),'','research-plate-guides');
  const body=landscape+section()+borehole(stage===3?63:stage===4?79:stage===2?40:49,274,stage===3||stage===4)+rig;
  if(stage===2)return body+
    line('M278 179l71-26 31-27','#e5c390',1.2,'stroke-dasharray="4 3"')+
    rect(365,43,211,91,'#233f4a','#7c9da0',4)+barrelSample()+
    label(378,61,'Core barrel cutaway');
  if(stage===3)return body+
    line('M284 205h90','#f1c683',1.5,'stroke-dasharray="4 3"')+
    path('M384 197l-9 8 9 8Z','#f4c789')+label(395,208,'Pilot interval');
  if(stage===4)return body+rect(366,38,212,99,'#243f4b','#809ba0',4)+
    line('M280 221l62-15 38-62','#e6d6a7',1.1,'stroke-dasharray="4 3"')+
    coreSample()+label(379,56,'Recovered core');
  return body;
}

export function researchArt(projectId,stage) {
  if(projectId==='space')return spaceStage(stage);
  if(projectId==='plane')return planeStage(stage);
  if(projectId==='drill')return drillStage(stage);
  return '';
}
