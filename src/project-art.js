// The raster views are the illustrated exhibits. All descriptions, dimensions
// and instrument diagrams remain selectable, high-resolution SVG text/geometry.
const manuals = {
  car: {
    title:'Mid-engine supercar', outside:'Exterior perspective', inside:'Chassis & powertrain', elevation:'Side elevation',
    exterior:'A low sports coupé with its engine behind the cabin.', interior:'The cutaway reveals the tan cabin, tubular chassis and rear engine.',
    design:'Follow the power from the engine to the rear wheels.', maths:'Compare the wheelbase with the full length of the car.',
    partNames:['Body shell','Mid-mounted engine','Wheelbase'], partNotes:['Forms the outer surface.','Sits behind the cabin.','Distance between axles.'],
    spec:'Wheelbase and length', specLines:['2.67 m between axle centres','4.70 m from nose to tail'], specFoot:'Dimensions for the classroom design.',
    stages:[
      ['Supercar blueprint','The classroom design is 4.70 m long. The 2.67 m wheelbase is the distance between its axle centres.'],
      ['Wind-tunnel test','Air moves past the scale car in the tunnel. The example plots drag force against air speed.','Drag force','At 10 m/s the model drag is 2 N.','At 20 m/s it rises to 8 N.'],
      ['Rolling prototype','The wheels turn on the test rollers while the car body stays in place.','Roller contact','At the contact point the surfaces move together.','The wheel and roller rotate in opposite directions.'],
      ['Track trial','A helmeted driver takes the coupé past a circuit kerb. The route diagram marks the gates of a measured track sector.','Track sector','The first gate starts the measured section.','The second gate marks the end.']
    ]
  },
  space: {
    title:'Earth-observation satellite', outside:'Spacecraft exterior', inside:'Instrument bay', elevation:'Front elevation',
    exterior:'Solar arrays extend from the instrument body.', interior:'Inside the spacecraft, the payload and supporting systems share a compact structure.',
    design:'Assemble an orbiting camera for observing Earth.', maths:'Find how the number of panels affects the power available.',
    partNames:['Solar array','Camera','Antenna'], partNotes:['Supplies electrical power.','Records images of Earth.','Sends data by radio.'],
    spec:'Panel arrangement', specLines:['A hinge connects each array','to the main instrument body.'], specFoot:'The panels open after launch.',
    stages:[
      ['Satellite layout','A pair of hinged solar arrays flank the instrument body. The camera points towards Earth during imaging.'],
      ['Solar-array test','The array opens on its hinge. In the bench model, two equally lit panels supply a total of 25 watts.','Array output','Each connected panel supplies 12.5 W.','Two equally lit panels supply 25 W.'],
      ['Orbit simulation','A gimbal supports the satellite in an attitude test. The separate orbit plot traces a simulated pass around Earth.','Orbital pass','The curved line traces a simulated orbit.','The dot marks the spacecraft’s position.'],
      ['First Earth image','The spacecraft images a strip of the surface as it moves along its ground track.','Imaging swath','The strip shows the ground covered by the camera.','Successive frames build up one image.']
    ]
  },
  drill: {
    title:'Scientific core drilling', outside:'Drilling rig', inside:'Rotary drive', elevation:'Rig and borehole section',
    exterior:'The mast supports the drill string above the borehole.', interior:'A cutaway of the rotary head exposes the gear train and hollow spindle.',
    design:'Recover a rock sample and record where it came from.', maths:'Use depth and core length to track a sample.',
    partNames:['Mast','Drill string','Core barrel'], partNotes:['Supports the string.','Connects surface to bit.','Collects the rock sample.'],
    spec:'Borehole section', specLines:['The vertical line marks','the planned sampling interval.'], specFoot:'Rock layers are shown in section.',
    stages:[
      ['Borehole plan','The rig stands over the planned hole. The section indicates a deep sampling interval below the upper layers.'],
      ['Core-barrel test','A cylindrical rock core fits inside the barrel. Four complete runs in the classroom model produce three metres of core.','Recovered length','Each full run recovers 0.75 m of core.','Four runs give 3.00 m in this model.'],
      ['Pilot borehole','The drill follows the planned hole through the upper layers towards the sampling interval.','Pilot-hole section','Read downwards from the ground surface.','The red end point lies in the target layer.'],
      ['Rock core recovery','The recovered core is matched with the interval in the rock section where it was collected.','Core record','The shaded interval marks the original depth.','Keep the sample in order along the tray.']
    ]
  },
  plane: {
    title:'Research aircraft', outside:'Airframe exterior', inside:'Airframe cutaway', elevation:'Plan view',
    exterior:'The wings extend either side of the fuselage.', interior:'Spars and closely spaced ribs support the outer wing surface.',
    design:'Build a flight-test model and examine how its wing bends.', maths:'Measure the wingtip relative to its unloaded position.',
    partNames:['Fuselage','Wing spar','Tailplane'], partNotes:['Forms the main body.','Carries loads in the wing.','Helps control pitch.'],
    spec:'Measuring span', specLines:['Measure straight across','from one wingtip to the other.'], specFoot:'The dashed marks locate the tips.',
    stages:[
      ['Aircraft blueprint','The outer shape and the wing structure are shown separately. Wingspan is measured straight across between the wingtips.'],
      ['Wing-load test','A loaded wingtip bends below its unloaded position. In the classroom model, a 100 g mass produces 4 mm of deflection.','Wingtip deflection','The dashed line marks the unloaded wing.','A 100 g mass gives a 4 mm bend here.'],
      ['Glider prototype','The wing and tail are assembled on a glider model. The alignment check compares both wingtips against the centreline.','Wing alignment','Use the fuselage centreline as the reference.','Check corresponding points on both wings.'],
      ['Flight trial','The aircraft flies above snowy mountains. The example plot joins successive positions in time order.','Recorded flight path','Plot successive positions in time order.','Join them to see the route taken.']
    ]
  },
  undersea: {
    title:'Research submersible', outside:'Vehicle exterior', inside:'Hull and equipment', elevation:'Side elevation',
    exterior:'A compact underwater vehicle carries instruments to the seabed.', interior:'A pressure housing protects equipment from the surrounding water.',
    design:'Test the vehicle and use it to survey the seabed.', maths:'Plot positions and map the strips covered by a survey.',
    partNames:['Pressure housing','Thruster','Camera'], partNotes:['Protects instruments.','Moves the vehicle.','Records underwater views.'],
    spec:'Thrust direction', specLines:['The thruster drives water','backwards to move forwards.'], specFoot:'Arrows show the opposite directions.',
    stages:[
      ['Submersible layout','The exterior, internal equipment and vehicle layout show the submersible. Thrust comes from pushing water in the opposite direction.'],
      ['Pressure test','The chamber simulates pressure at depth. In the classroom model, the gauge reads 60 kPa at a simulated depth of 6 m.','Gauge pressure','The model adds 10 kPa for each metre.','At 6 m the gauge reads 60 kPa.'],
      ['Pool trial','The vehicle travels through the pool between test points. Its route can be read as horizontal and vertical moves on a plan.','Pool route','Read the route from the open circle.','Follow the turns to the solid end point.'],
      ['Seabed survey','The illuminated vehicle reaches for a seabed sample. The survey diagram shows how neighbouring passes map adjacent strips.','Survey coverage','Each pass scans a strip of the seabed.','Adjacent strips cover the survey area.']
    ]
  },
  rail: {
    title:'High-speed train', outside:'Train exterior', inside:'Carriage cutaway', elevation:'Side elevation',
    exterior:'A streamlined nose leads the train along the track.', interior:'The wheel assemblies under the carriage guide it along the rails.',
    design:'Assemble a train and measure its response to braking.', maths:'Trace the change in wheel speed as braking time increases.',
    partNames:['Cab','Bogie','Wheelset'], partNotes:['Houses the driver.','Supports the carriage.','Links two wheels by an axle.'],
    spec:'Wheelset layout', specLines:['One axle connects the wheels.','Each wheel runs on its own rail.'], specFoot:'Front section through a wheelset.',
    stages:[
      ['Train blueprint','The cab, carriage body and running gear form the train. A wheelset consists of two wheels on one axle.'],
      ['Braking test','The test stand records the speed of the wheel rim. This model slows from 2 metres per second to a stop in eight seconds.','Braking trace','The wheel starts at 2 m/s on the stand.','After 8 s its speed reaches zero.'],
      ['Rolling prototype','The raised pantograph meets the overhead wire. The rolling-wheel diagram shows how the wheel turns as the train advances.','Rolling wheelset','The wheel turns as its centre moves forwards.','The rail provides the running surface.'],
      ['Route trial','The silver passenger train crosses an arched viaduct. In the route diagram, the final marker records the end of the trial.','Route markers','Pass the markers in sequence along the route.','The solid dot marks the final checkpoint.']
    ]
  }
};

const details = {
  car: {cover:['The cabin sits ahead','of the exposed engine.'], parts:[['Powertrain','Delivers torque to the wheels.'],['Suspension corner','Allows controlled wheel travel.']]},
  space: {cover:['The lens assembly directs','light onto the detector.'], parts:[['Imaging telescope','Collects light for the camera.'],['Array hinge','Lets the solar array fold.']]},
  drill: {cover:['The gear train turns','the hollow spindle.'], parts:[['Coring bit','Cuts around a rock cylinder.'],['Mast feed drive','Advances the drill head.']]},
  plane: {cover:['Ribs shape the wing','around its main spars.'], parts:[['Wing rib','Supports the wing profile.'],['Landing gear','Supports the aircraft on land.']]},
  undersea: {cover:['The pressure housing','protects the camera.'], parts:[['Ducted thruster','Accelerates water for thrust.'],['Sampling gripper','Closes around a specimen.']]},
  rail: {cover:['The body rests on','sprung wheel assemblies.'], parts:[['Bogie','Carries the sprung wheelsets.'],['Pantograph','Collects power from overhead.']]}
};

const views = ['hero','elevation','test','prototype','trial'];

function escapeArt(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

function caption(x, y, value, name, anchor) {
  return '<text x="'+x+'" y="'+y+'" class="ma-'+name+'"'+(anchor?' text-anchor="'+anchor+'"':'')+'>'+escapeArt(value)+'</text>';
}

function photo(id, view, x, y, w, h) {
  const key = 'manual-'+id+'-'+view;
  const url = typeof FIELD_ASSETS !== 'undefined' && FIELD_ASSETS[key] || 'public/art/manual/'+id+'/'+view+'.webp';
  return '<image class="ma-image ma-image--'+view+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet" href="'+escapeArt(url)+'"/>';
}

function line(x1, y1, x2, y2, kind='ma-rule') {
  return '<line class="'+kind+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
}

function heading(title, category) {
  return caption(32,48,title,'title') + caption(768,44,category,'section','end') + line(18,65,782,65);
}

function frame(height) {
  return '<rect width="800" height="'+height+'" fill="white"/><rect x="13" y="12" width="774" height="'+(height-24)+'" class="ma-outline"/>'+
    '<rect x="18" y="17" width="764" height="'+(height-34)+'" class="ma-hair"/>';
}

function path(d, name='ma-ink', animation='') {
  return '<path d="'+d+'" class="'+name+(animation?' '+animation:'')+'"'+(animation==='ma-write'?' pathLength="100"':'')+'/>';
}
function dot(x, y, r=4, name='ma-point') {
  return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+name+'"/>';
}
function group(x, y, content, scale=1) {
  return '<g transform="translate('+x+' '+y+') scale('+scale+')">'+content+'</g>';
}
function motion(x, y, content, name, delta) {
  return '<g transform="translate('+x+' '+y+')"><g class="'+name+'"'+(delta?' style="'+delta+'"':'')+'>'+content+'</g></g>';
}
function rect(x, y, w, h, name) {
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" class="'+name+'"/>';
}
function wheel(x, y, r, name='ma-wheel') {
  return group(x,y,dot(0,0,r,'ma-outline') + dot(0,0,r-3,'ma-hair') + '<g class="'+name+'">'+
    path('M '+(-r+3)+' 0 H '+(r-3)+' M0 '+(-r+3)+' V '+(r-3)+' M '+(-r*.54)+' '+(-r*.54)+' L '+(r*.54)+' '+(r*.54),'ma-ink')+'</g>'+dot(0,0,2));
}
function dim(x1, x2, y) {
  return path('M'+x1+' '+(y-8)+' v15 M'+x2+' '+(y-8)+' v15','ma-guide')+
    path('M'+x1+' '+y+' H'+x2,'ma-measure','ma-write')+
    path('M'+(x1+6)+' '+(y-3)+' l-6 3 6 3 M'+(x2-6)+' '+(y-3)+' l6 3 -6 3','ma-measure');
}
function section() {
  return rect(25,13,147,16,'ma-layer-a')+rect(25,29,147,19,'ma-layer-b')+rect(25,48,147,22,'ma-layer-c')+
    path('M25 13 H172 M25 29 H172 M25 48 H172 M25 70 H172','ma-guide');
}

// Each diagram uses the same 210 × 84 coordinate space. Animated strokes
// resolve to the complete measurement or path shown in the resting frame.
function designDiagram(id) {
  switch (id) {
    case 'car':
      return path('M15 49 H199 M15 41 V65 M199 41 V65','ma-guide')+
        dot(52,41,5,'ma-outline')+dot(157,41,5,'ma-outline')+
        dim(52,157,26)+dim(15,199,61);
    case 'space':
      return rect(88,27,34,33,'ma-part')+
        motion(88,43,rect(-69,-9,65,18,'ma-grid-panel')+path('M-53 -9 V9 M-37 -9 V9 M-21 -9 V9','ma-guide'),'ma-hinge')+
        motion(122,43,rect(4,-9,65,18,'ma-grid-panel')+path('M21 -9 V9 M37 -9 V9 M53 -9 V9','ma-guide'),'ma-hinge')+
        dot(88,43,3)+dot(122,43,3);
    case 'drill':
      return section()+path('M94 10 V61','ma-ink','ma-write')+path('M100 49 h6 v14 h-6','ma-measure');
    case 'plane':
      return path('M103 21 Q105 11 107 21 L109 40 182 52 V56 L109 51 109 63 120 69 120 71 105 68 90 71 90 69 101 63 101 51 28 56 V52 L101 40Z','ma-part')+
        path('M28 49 V22 M182 49 V22','ma-dashed')+dim(28,182,22);
    case 'undersea':
      return caption(37,73,'Vehicle','tick','middle')+caption(167,73,'Water','tick','middle')+group(210,0,'<g transform="scale(-1 1)">'+path('M69 43 H20 l9 -6 M20 43 l9 6 M134 43 H186 l-9 -6 M186 43 l-9 6','ma-measure','ma-write')+
        path('M77 33 Q96 18 122 33 Q141 43 122 53 Q96 68 77 53Z','ma-part')+
        path('M78 33 v20 M78 43 h-9 m0 -7 v14','ma-ink')+dot(115,41,4,'ma-outline')+'</g>');
    case 'rail':
      return path('M40 65 h32 M138 65 h32','ma-guide')+rect(51,26,11,35,'ma-part')+
        rect(148,26,11,35,'ma-part')+path('M62 38 H148 M62 47 H148','ma-ink','ma-write')+
        path('M48 57 V62 H62 M162 57 V62 H148','ma-ink');
  }
}

function sector(route, stops) {
  return path(route,'ma-route-base')+path(route,'ma-route','ma-write')+
    stops.map(([x,y],i)=>dot(x,y,i===stops.length-1?5:4,i===stops.length-1?'ma-end':'ma-open')).join('');
}
function axes(x, y, maxX, maxY) {
  return path('M'+x+' '+maxY+' V'+y+' H'+maxX,'ma-guide');
}
function measureDiagram(id, stage) {
  if (stage===1) return designDiagram(id);
  switch (id+'-'+stage) {
    case 'car-2':
      return axes(32,64,181,12)+path('M32 64 Q98 64 164 17','ma-route','ma-write')+
        dot(98,52,3)+dot(164,17,3)+caption(30,79,'0','tick')+caption(94,79,'10','tick')+caption(157,79,'20 m/s','tick')+
        caption(12,53,'2','tick')+caption(6,20,'8 N','tick');
    case 'car-3':
      return wheel(105,31,23)+wheel(105,69,15,'ma-counterwheel')+
        path('M134 19 q9 14 2 27 m-3 -7 3 7 7 -3 M127 62 q6 9 1 17 m-2 -6 2 6 5 -3','ma-guide');
    case 'car-4':
      return path('M13 59 C58 59 60 22 98 22 H198 M13 70 C58 70 65 33 98 33 H198','ma-guide')+
        path('M30 55 l6 17 M171 19 v17','ma-ink')+
        sector('M33 64 C58 60 68 28 98 28 H171',[[33,64],[171,28]]);
    case 'space-2':
      return rect(10,33,30,26,'ma-part')+group(40,46,'<g class="ma-hinge">'+rect(1,-14,62,28,'ma-grid-panel')+
        rect(67,-14,62,28,'ma-grid-panel')+path('M32 -14 V14 M98 -14 V14 M1 0 H63 M67 0 h62','ma-guide')+'</g>')+
        caption(71,77,'12.5 W','tick','middle')+caption(138,77,'12.5 W','tick','middle')+dot(40,46,3);
    case 'space-3':
      return dot(103,43,25,'ma-globe')+path('M80 36 Q95 46 125 39 M85 57 Q101 56 117 62','ma-guide')+
        sector('M33 58 C62 21 146 1 178 21 C194 33 164 57 126 70',[[33,58],[126,70]]);
    case 'space-4':
      return path('M19 64 L160 15 192 31 50 80Z','ma-map')+
        ['M25 61 l31 15 26 -9 -31 -15Z','M57 50 l31 15 26 -9 -31 -15Z','M89 39 l31 15 26 -9 -31 -15Z','M121 28 l31 15 26 -9 -31 -15Z'].map((d,i)=>'<g class="ma-sequence ma-step-'+i+'">'+path(d,'ma-scan')+'</g>').join('')+
        path('M30 55 L157 11','ma-route','ma-write');
    case 'drill-2':
      return path('M19 28 V56 H176 V28 M20 53 H175','ma-guide')+
        [20,60,100,140].map((x,i)=>'<g class="ma-sequence ma-step-'+i+'">'+rect(x,33,35,15,'ma-core')+path('M'+(x+5)+' 34 l11 12 m3 -12 10 10','ma-guide')+'</g>').join('')+
        dim(20,55,65);
    case 'drill-3':
      return section()+path('M91 14 V58','ma-bore','ma-write')+dot(91,58,4,'ma-end');
    case 'drill-4':
      return group(4,12,section(),.72)+path('M72 50 H125 V39 H148','ma-route','ma-write')+
        rect(154,21,20,40,'ma-core')+path('M154 32 l20 6 M154 46 l20 6','ma-guide')+path('M148 16 V66 H179 V16','ma-ink');
    case 'plane-2':
      return rect(12,21,15,43,'ma-part')+path('M27 31 H171','ma-dashed')+
        path('M27 31 Q110 31 171 53','ma-route','ma-write')+path('M179 31 v22 m-3 -4 3 4 3 -4','ma-measure')+
        caption(155,74,'4 mm','tick');
    case 'plane-3':
      return path('M102 10 v65','ma-dashed')+path('M98 19 q4 -13 8 0 l2 20 72 12 v6 l-72 -7 -1 12 12 8 v2 l-17 -4 -17 4 v-2 l12 -8 -1 -12 -72 7 v-6 l72 -12Z','ma-part')+
        path('M25 51 H179','ma-route','ma-write')+dot(25,51,3)+dot(179,51,3);
    case 'plane-4':
      return axes(16,71,194,9)+sector('M25 57 L66 39 94 45 144 23 178 29',[[25,57],[66,39],[94,45],[144,23],[178,29]]);
    case 'undersea-2':
      return path('M50 66 A55 55 0 0 1 160 66','ma-outline')+
        path('M56 65 h8 M63 42 l7 3 M82 23 l4 7 M105 18 v8 M129 23 l-4 7 M148 42 l-7 3 M153 65 h-8','ma-guide')+
        group(105,65,'<g class="ma-needle">'+path('M0 0 L-26 -34','ma-route')+'</g>')+dot(105,65,4,'ma-end')+
        caption(43,81,'0','tick')+caption(151,81,'200 kPa','tick');
    case 'undersea-3':
      return rect(18,9,174,64,'ma-map')+path('M52 10 V73 M86 10 V73 M120 10 V73 M154 10 V73 M18 31 H191 M18 52 H191','ma-grid')+
        sector('M52 52 H86 V31 H154',[[52,52],[86,52],[86,31],[154,31]]);
    case 'undersea-4':
      return rect(24,10,159,63,'ma-map')+
        [37,55,73,91,109,127,145,163].map((x,i)=>'<g class="ma-sequence ma-step-'+Math.floor(i/2)+'">'+rect(x,18,14,47,'ma-scan')+'</g>').join('')+
        path('M44 19 v45 h18 V19 h18 v45 h18 V19 h18 v45 h18 V19 h18 v45 h18 V19','ma-route','ma-write');
    case 'rail-2':
      return axes(38,62,185,10)+sector('M38 14 L170 62',[[38,14],[170,62]])+
        caption(7,18,'2 m/s','tick')+caption(30,79,'0','tick')+caption(160,79,'8 s','tick');
    case 'rail-3':
      return path('M17 62 H191 M17 66 H191 M31 68 v7 M57 68 v7 M83 68 v7 M109 68 v7 M135 68 v7 M161 68 v7','ma-guide')+
        motion(145,41,wheel(0,0,20),'ma-roll-travel')+path('M61 22 h48 l-6 -5 m6 5 -6 5','ma-measure');
    case 'rail-4':
      return path('M15 55 H59 Q78 55 99 39 Q116 25 135 25 H194 M15 65 H59 Q82 65 104 48 Q118 35 135 35 H194','ma-guide')+
        sector('M29 60 H59 Q80 60 102 43 Q117 30 135 30 H178',[[29,60],[72,58],[126,31],[178,30]]);
  }
}

function cover(id, m) {
  const notes = details[id].cover;
  return heading(m.title,'Design study')+caption(32,92,m.outside,'sub')+caption(542,92,m.inside,'sub')+
    line(519,65,519,385,'ma-hair')+
    photo(id,'hero',24,103,489,260)+photo(id,'cutaway',526,111,249,162)+
    caption(542,306,notes[0],'note')+caption(542,328,notes[1],'note')+
    line(18,385,782,385)+caption(32,415,'Design brief','section')+caption(32,441,m.design,'copy')+
    caption(32,465,m.maths,'note');
}

// The side view is drawn from one verified orthographic asset. The classroom
// dimensions sit on its axle centres and bumpers; the plate is not a scale ruler.
function carElevation() {
  const elevation = '<svg x="28" y="327" width="449" height="128" viewBox="0 61 768 219" overflow="hidden">'+
    photo('car','elevation',0,0,768,356)+'</svg>';
  const dimension = (x1,x2,y,label,width) => dim(x1,x2,y)+rect((x1+x2-width)/2,y-7,width,14,'ma-paper')+
    caption((x1+x2)/2,y+4,label,'dimension','middle');
  return elevation+path('M142 434 v31 M388 434 v31 M36 435 v43 M465 435 v43','ma-witness')+
    dimension(142,388,459,'2.67 m',50)+dimension(36,465,479,'4.70 m',50);
}

function blueprint(id, m) {
  const parts = details[id].parts;
  return heading(m.stages[0][0],'Engineering drawing')+
    caption(32,92,m.outside,'sub')+caption(414,92,m.inside,'sub')+
    photo(id,'hero',25,99,367,186)+photo(id,'cutaway',406,99,367,186)+line(400,65,400,297,'ma-hair')+
    line(18,297,782,297)+caption(32,324,m.elevation,'sub')+caption(506,324,m.spec,'sub')+
    (id==='car'? carElevation() : photo(id,'elevation',26,330,452,156))+
    line(489,297,489,492,'ma-hair')+group(513,329,measureDiagram(id,1),1.11)+
    caption(506,447,m.specLines[0],'copy')+caption(506,469,m.specLines[1],'copy')+
    line(18,492,782,492)+line(266,492,266,693,'ma-hair')+line(516,492,516,693,'ma-hair')+
    parts.map(([name,note],i)=>{
      const x = 32+i*250;
      return caption(x,521,name,'sub')+photo(id,i?'detail-b':'detail-a',x-3,529,225,120)+caption(x,675,note,'small');
    }).join('')+
    caption(531,521,'Component guide','sub')+
    m.partNames.map((name,i)=>caption(531,550+i*46,name,'part-name')+caption(531,569+i*46,m.partNotes[i],'small')).join('')+
    line(18,693,782,693)+caption(32,711,m.specFoot,'fine');
}

// Coordinates are in the native, uncropped image space. Scene markings are
// transient explanatory overlays and disappear again before the replay ends.
function scene(id, stage) {
  const view = views[stage];
  let overlay = '';
  if (id==='car' && stage===2) {
    const streams = [
      'M30 110 C136 111 219 91 300 66 S436 49 500 52 S626 74 727 73',
      'M30 128 C123 127 223 103 300 78 S435 56 500 61 S632 85 727 84',
      'M31 149 C119 146 220 116 300 90 S429 66 500 74 S630 104 727 101'
    ];
    overlay = '<g class="ma-scene-cue ma-airflow">'+streams.map((d,i)=>
      '<path class="ma-tracer ma-lane-'+i+'" pathLength="100" d="'+d+'"/>').join('')+'</g>';
  } else if (id==='space' && stage===4) {
    overlay = '<g class="ma-scene-cue ma-exposure">'+
      path('M440 181 L486 267 M450 181 L562 281','ma-field-ray')+
      path('M475 272 L522 255 572 278 525 298Z','ma-field-print')+
      path('M481 273 l47 21 M493 268 l50 21 M505 263 l51 22','ma-field-grid')+'</g>';
  } else if (id==='undersea' && stage===4) {
    // The two-finger gripper holds this specific pale rock, just above the bed.
    overlay = group(219,272,'<g class="ma-scene-cue ma-sample-lock">'+
      path('M-26 -8 V-19 H-13 M13 -19 H26 V-8 M26 8 V19 H13 M-13 19 H-26 V8','ma-site-cross')+'</g>');
  }
  if (!overlay) return photo(id,view,26,70,748,267);
  const sourceHeight = id==='car' ? 356 : 350;
  return '<svg x="26" y="70" width="748" height="267" viewBox="0 0 768 '+sourceHeight+
    '" overflow="hidden">'+photo(id,view,0,0,768,sourceHeight)+overlay+'</svg>';
}

function result(id, m, stage) {
  const step = m.stages[stage-1];
  return heading(step[0],m.title)+scene(id,stage)+line(18,339,782,339)+
    caption(32,369,step[2],'sub')+caption(32,404,step[3],'copy')+caption(32,429,step[4],'copy')+
    line(507,339,507,463,'ma-hair')+group(527,354,measureDiagram(id,stage),1.13);
}

export function getProjectArt(projectId, stage) {
  const id = Object.hasOwn(manuals,projectId) ? projectId : 'car';
  const m = manuals[id];
  const level = Math.min(4,Math.max(0,Math.trunc(Number(stage)) || 0));
  const height = [490,730,480,480,480][level];
  let description;
  if (level===0) {
    description = [m.exterior,m.interior,m.design,m.maths].join(' ');
  } else if (level===1) {
    const parts = details[id].parts.map(([part,note])=>part+'. '+note);
    const key = m.partNames.map((part,i)=>part+'. '+m.partNotes[i]);
    description = [m.stages[0][1],...parts,...key,m.specFoot].join(' ');
  } else {
    const step = m.stages[level-1];
    description = [step[1],step[2]+'.',step[3],step[4]].join(' ');
  }
  const title = level===0 ? m.title : m.stages[level-1][0];
  const label = title+'. '+description;
  const drawing = level===0 ? cover(id,m) : level===1 ? blueprint(id,m) : result(id,m,level);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 '+height+'" '+
    'class="project-art project-art--'+id+' project-art--s'+level+'" role="img" focusable="false" aria-label="'+escapeArt(label)+'">'+
    '<title>'+escapeArt(title)+'</title><desc>'+escapeArt(description)+'</desc>'+frame(height)+drawing+'</svg>';
}
