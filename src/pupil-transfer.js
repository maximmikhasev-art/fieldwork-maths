// A camera opens the official game with the pass in its URL fragment, which a
// browser omits from HTTP requests. This module never contacts a QR service.
import { normalisePupilCode } from './profiles.js';
import { qrcode } from './pupil-qr.js';

const APP = new URL('https://maximmikhasev-art.github.io/fieldwork-maths/');
const TRANSFER = '#/link-pupil/';

function atOfficialApp(url) {
  return url.origin === APP.origin && !url.username && !url.password &&
    (url.pathname === APP.pathname || url.pathname === APP.pathname + 'index.html');
}

export function makePupilTransfer(code, location = globalThis.location) {
  if (!atOfficialApp(new URL(location.href))) throw new Error('Use the private pass in the official game.');
  const compactCode = normalisePupilCode(code).replaceAll('-', '');
  const url = APP.href + TRANSFER + compactCode;
  const qr = qrcode(0, 'M');
  qr.addData(url, 'Byte');
  qr.make();
  // Include the four-module white quiet zone for the iPad camera, even in dark mode.
  const svg = qr.createSvgTag({cellSize: 4, scalable: true})
    .replace('<svg ', '<svg shape-rendering="crispEdges" ');
  return {url, image: 'data:image/svg+xml,' + encodeURIComponent(svg)};
}

export function consumePupilTransfer(location = globalThis.location, history = globalThis.history) {
  const url = new URL(location.href);
  if (!url.hash.startsWith(TRANSFER)) return null;
  const code = url.hash.slice(TRANSFER.length);
  // Even a malformed pass is removed before the app renders or prompts. Do not
  // preserve previous history.state as it belongs to the incoming navigation.
  try {
    history.replaceState(null, '', url.pathname);
  } catch {
    // Embedded or restricted browsers can block history edits. On those copies
    // a clean navigation discards the secret and the manual pass remains available.
    try { location.replace(url.pathname); } catch { /* Navigation can be restricted too. */ }
    return null;
  }
  if (!atOfficialApp(url) || !/^[0-9a-f]{32}$/i.test(code)) return null;
  return normalisePupilCode(code);
}
