import { supercarArt } from './art-supercar.js';
import { researchArt } from './art-research.js';
import { engineeringArt } from './art-engineering.js';

// Each description covers the information conveyed by the still frame as well
// as the optional short animation. The same plates appear in the journal.
const plates = {
  car: [
    'Supercar. An Italian-style mid-engine concept has a low nose, sculpted side intakes and large ventilated wheels.',
    'Supercar blueprint. Side, front and plan views locate the wheels, bodywork and cabin. The wheelbase is 2.67 m and the overall length is 4.70 m.',
    'Wind-tunnel test. Airflow traces pass over the roof and behind the tail of a supercar in the test chamber.',
    'Rolling prototype. The red supercar stands on dynamometer rollers that support the wheels during a stationary test.',
    'Track trial. The assembled supercar runs through a marked section of the test circuit.'
  ],
  space: [
    'Space programme. A satellite has an instrument body between two solar arrays.',
    'Satellite layout. Technical views locate the solar panel hinges, communications antenna and camera.',
    'Solar-array test. Two panels unfold from the satellite chassis about their hinges.',
    'Orbit simulation. The satellite follows its plotted orbit above Earth.',
    'Earth imaging. The camera maps a swath on Earth, with the result visible in an inset.'
  ],
  drill: [
    'Core drilling. A steel mast supports the drill string above a layered rock section.',
    'Borehole plan. A geological section shows the planned hole and the target rock layer.',
    'Core-barrel test. A cutaway shows the cylindrical rock sample inside the barrel.',
    'Pilot borehole. The drilling assembly advances through the upper layers to its test interval.',
    'Rock core recovery. A recovered core can be matched to its source interval in the rock section.'
  ],
  plane: [
    'Aircraft design. A research aircraft with swept wings and two engines.',
    'Aircraft blueprint. Aligned engineering views locate the wings, tail, engines and fuselage.',
    'Wing-load test. A loaded model wing deflects below its unloaded position.',
    'Glider prototype. A flight-test model is fitted together on an assembly stand.',
    'Flight trial. The aircraft follows a marked route over a mountain landscape.'
  ],
  undersea: [
    'Ocean exploration. A research submersible has amber flotation pods, a camera, lights, thrusters and an articulated sampling arm.',
    'Submersible layout. Side and front views identify the camera, lamps, thrusters and skids.',
    'Pressure test. The instrumented pressure chamber encloses the hull while the gauge records the simulated load.',
    'Pool trial. The submersible follows a marked underwater test course.',
    'Seabed survey. The scanner covers a strip of the seabed. An inset map shows the survey coverage.'
  ],
  rail: [
    'High-speed rail. A streamlined electric train has an elongated nose and visible running gear.',
    'Train blueprint. A side elevation and front view show the cab and wheel assemblies.',
    'Braking test. A wheelset is supported on rollers and the speed trace drops to a stop.',
    'Rolling prototype. The assembled train runs beneath an overhead line on a test track.',
    'Route trial. The high-speed train reaches the last marked point on a trial viaduct.'
  ]
};

export function getProjectArt(projectId, stage) {
  const id = Object.hasOwn(plates, projectId) ? projectId : 'car';
  const level = Math.min(4, Math.max(0, Math.trunc(Number(stage)) || 0));
  const drawing = id === 'car' ? supercarArt(level)
    : id === 'undersea' || id === 'rail' ? engineeringArt(id, level)
    : researchArt(id, level);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 260" ' +
    'class="project-art project-art--' + id + ' project-art--s' + level + '" ' +
    'role="img" focusable="false" aria-label="' + plates[id][level] + '">' + drawing + '</svg>';
}
