import * as T from "three";
import { ModelKit, type Finish, type Point } from "./modelKit";

const halfPi = Math.PI / 2;

function crate(k: ModelKit, g: T.Group, x: number, z: number, scale = 1, y = 0, f: Finish = "clay") {
  const box = k.group(g, x, y, z);
  box.scale.setScalar(scale);
  k.box(box, f, 0, .39, 0, 1.24, .76, .86, .045);
  for (const sx of [-.42, .42]) k.box(box, "iron", sx, .40, 0, .085, .8, .89);
  k.box(box, "dark", 0, .54, .438, .34, .075, .018);
  return box;
}

function pot(k: ModelKit, g: T.Group, x: number, y: number, z: number, scale: number, finish: Finish) {
  const a = k.group(g, x, y, z);
  a.scale.setScalar(scale);
  const profile = [[.18, 0], [.35, .06], [.46, .42], [.43, .68], [.26, .85], [.24, .96], [.31, .99], [.31, 1.05], [.24, 1.05]];
  k.mesh(a, new T.LatheGeometry(profile.map(([r, h]) => new T.Vector2(r, h)), 20), finish, 0, 0, 0);
  k.cyl(a, "dark", 0, .93, 0, .23, .23, .025);
}

function shutter(k: ModelKit, g: T.Group, x: number, y: number, z: number, width: number, height: number) {
  k.box(g, "clay", x, y, z, width + .16, height + .14, .12, .035);
  k.box(g, "dark", x, y, z + .08, width, height, .09);
  for (let i = 1; i < 5; i++)
    k.box(g, "iron", x, y - height / 2 + i * height / 5, z + .15, width * .93, .052, .085);
}

function hut(k: ModelKit, x: number, z: number, w: number, h: number, d: number, finish: Finish, yaw = 0) {
  const g = k.group(k.root, x, 0, z, yaw);
  k.box(g, finish, 0, h * .49 - .05, 0, w, h, d, .13);
  k.box(g, "dust", 0, .16, 0, w + .16, .40, d + .16, .08);
  k.box(g, finish, 0, h - .05, 0, w + .15, .20, d + .15, .055);
  return g;
}

function vaporator(k: ModelKit, x: number, z: number, scale: number, yaw: number) {
  const g = k.group(k.root, x, 0, z, yaw);
  g.scale.setScalar(scale);
  k.cyl(g, "clay", 0, .09, 0, .75, .91, .27, 8);
  k.cyl(g, "dust", 0, .31, 0, .56, .73, .36, 10);
  k.cyl(g, "iron", 0, .91, 0, .29, .45, 1.13);
  k.cyl(g, "white", 0, 2.45, 0, .20, .25, 2.49);
  for (const h of [1.18, 1.35, 1.64, 2.91, 3.19, 3.43, 3.58])
    k.cyl(g, h < 2 ? "dust" : "steel", 0, h, 0, .27, .29, .09);
  for (let i = 0; i < 6; i++)
    k.cyl(g, i % 2 ? "white" : "steel", 0, 3.67 + i * .12, 0, .43 - i * .022, .45 - i * .022, .056);
  k.cyl(g, "iron", 0, 4.52, 0, .105, .16, .73);
  k.cyl(g, "white", 0, 4.92, 0, .18, .16, .27);
  k.cyl(g, "steel", 0, 5.32, 0, .026, .046, .67, 8);
  for (let i = 0; i < 3; i++) {
    const a = .45 + i * Math.PI * 2 / 3, cx = Math.cos(a), sz = Math.sin(a);
    k.rod(g, "steel", [cx * .75, .35, sz * .75], [cx * .2, 1.38, sz * .2], .065);
    k.rod(g, "brass", [cx * .31, 1.4, sz * .31], [cx * .31, 2.68, sz * .31], .046);
    k.rod(g, "iron", [cx * .31, 2.68, sz * .31], [cx * .19, 2.9, sz * .19], .044);
  }
  k.rod(g, "white", [-.64, 2.83, 0], [.68, 2.83, 0], .052);
  k.cyl(g, "steel", .64, 3.12, 0, .045, .048, .59, 8);
  k.hose(g, "charcoal", [[-.22, 1.56, .1], [-.46, 1.28, .14], [-.43, .61, .28], [-.8, .12, .46], [-1.25, .043, .83]], .049);
}

function moistureFarm(k: ModelKit) {
  const farm = k.group(k.root, -.18, -.03, -.35, .17);
  k.cyl(farm, "dust", 0, .12, 0, 3.39, 3.63, .42, 48);
  k.cyl(farm, "chalk", 0, .49, 0, 3.30, 3.38, .62, 48);
  k.ellipsoid(farm, "chalk", 0, .73, 0, 3.31, 2.65, 3.23, true);
  k.cyl(farm, "cream", 0, 3.34, 0, .61, .67, .13, 30);
  k.cyl(farm, "dust", .04, 3.43, -.02, .38, .46, .13, 24);
  k.cyl(farm, "steel", .09, 3.53, -.03, .17, .24, .10);
  const portal = k.arch(farm, .03, .12, 2.69, 1.49, 1.94, 1.03, "cream", .80);
  for (const s of [-1, 1]) {
    const buttress = k.extrude(portal, "chalk", [[-.18, 0], [.19, 0], [.12, 1.47], [-.09, 1.59]], .98, s * .92, 0, .06);
    buttress.rotation.z = s * .055;
    k.box(portal, "dust", s * .91, .12, .92, .48, .25, .48, .03);
  }
  k.box(portal, "dust", 0, .00, 1.13, 1.98, .16, .53, .05);
  k.box(portal, "clay", 0, -.05, 1.52, 2.1, .10, .45, .05);
  k.box(portal, "iron", .95, 1.36, 1.08, .21, .29, .085, .028);
  k.box(portal, "lamp", .95, 1.38, 1.135, .12, .14, .025);
  const pump = k.group(farm, 2.66, 0, 1.04, .36);
  k.box(pump, "dust", 0, .54, 0, 1.13, 1.17, .87, .12);
  shutter(k, pump, 0, .76, .43, .75, .44);
  k.hose(pump, "copper", [[-.6, .3, -.14], [-.73, .45, -.31], [-.69, 1.07, -.46], [-1.12, 1.29, -.73]], .084);
  k.hose(farm, "iron", [[-1.42, 2.91, .83], [-1.98, 2.54, 1.03], [-2.57, 1.93, 1.05], [-2.96, 1.22, 1.12], [-3.23, .47, 1.32]], .058);
  const wing = hut(k, -3.58, -1.60, 2.45, 1.76, 2.38, "clay", -.12);
  k.ellipsoid(wing, "dust", 0, 1.73, -.13, .94, .46, .89, true);
  shutter(k, wing, -.07, 1.00, 1.19, 1.12, .47);
  // A low service well catches sand along its lip at the foot of the homestead.
  const well = k.group(farm, 3.78, .01, 2.45, -.22);
  k.cyl(well, "clay", 0, .04, 0, .91, 1.08, .20, 32);
  k.cyl(well, "dark", 0, .15, 0, .83, .83, .044, 32);
  k.ring(well, "dust", 0, .19, 0, .85, .105, 36).rotation.x = halfPi;
  for (const x of [-.50, -.28, -.06, .16, .38, .60])
    k.rod(well, "iron", [x, .21, -.58], [x, .21, .58], .034);
  k.hose(farm, "iron", [[2.74, .44, 1.49], [3.04, .15, 1.88], [3.33, .17, 2.12]], .064);
  vaporator(k, -5.34, 1.42, 1.04, .3);
  vaporator(k, 4.41, -.72, 1.16, -.72);
  vaporator(k, -3.65, -3.4, .71, .1);
  pot(k, farm, 1.73, .02, 2.97, .68, "clay");
  pot(k, farm, 2.05, .02, 2.75, .47, "umber");
  crate(k, k.root, -3.48, 1.72, .66);
  const stores = hut(k, 2.98, -6.73, 3.62, 1.37, 2.60, "dust", .07);
  k.ellipsoid(stores, "chalk", -.57, 1.36, -.20, 1.02, .44, .98, true);
  shutter(k, stores, .60, .75, 1.31, .75, .39);
  for (const x of [-1.03, .17]) k.cyl(stores, "clay", x, .58, 1.67, .30, .35, 1.15, 16);
  vaporator(k, -6.54, -6.49, .62, -.40);
  k.box(k.root, "dust", -3.77, .31, -5.31, 4.12, .80, .41, .13).rotation.y = .20;
}

function canvasAwning(k: ModelKit, g: T.Group, x: number, z: number, y: number, w: number, depth: number, finish: Finish) {
  const a = k.group(g, x, y, z);
  const columns = 22, rows = 9;
  const geometry = new T.PlaneGeometry(1, 1, columns, rows);
  const vertices = geometry.attributes.position;
  function elevation(u: number, v: number) {
    return -.48 * v - .29 * Math.sin(v * Math.PI) - .16 * Math.sin(Math.PI * u) +
      .047 * Math.sin(u * Math.PI * 12 + v * 1.1) * (.2 + v * .8);
  }
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) {
    const u = i / columns, v = j / rows;
    vertices.setXYZ(j * (columns + 1) + i, (u - .5) * w, elevation(u, v), v * depth);
  }
  geometry.computeVertexNormals();
  k.mesh(a, geometry, finish, 0, 0, 0);
  for (const side of [-1, 1]) {
    const sx = w * .5 * side;
    const h = y + elevation(side === -1 ? 0 : 1, 1);
    k.rod(g, "umber", [x + sx, 0, z + depth], [x + sx, h + .14, z + depth], .061);
    k.rod(a, "brass", [sx, .0, -.03], [sx, -.45, depth + .02], .025);
  }
  k.rod(a, "umber", [-w / 2, -.50, depth], [w / 2, -.50, depth], .046);
  for (let i = 0; i < 12; i++) {
    const u = (i + .5) / 12;
    const drop = .15 + (i % 3) * .026;
    k.box(a, finish, (u - .5) * w, elevation(u, 1) - drop * .5, depth + .01, w / 12 * .96, drop, .025);
  }
}

function counter(k: ModelKit, g: T.Group, x: number, z: number, w: number, accent: Finish) {
  k.box(g, "umber", x, .49, z, w, .88, .70, .035);
  k.box(g, "dust", x, .96, z, w + .19, .13, .90, .035);
  k.box(g, accent, x - w * .18, .66, z + .38, w * .3, .50, .052);
  for (let i = 0; i < 5; i++)
    pot(k, g, x + w * (i / 5 - .38), 1.02, z - (i % 2) * .14, .26 + (i % 3) * .10, i % 2 ? "brass" : "clay");
}

function market(k: ModelKit) {
  const a = hut(k, -3.05, -.83, 4.70, 2.64, 3.08, "dust", .06);
  k.ellipsoid(a, "chalk", -.75, 2.65, -.36, 1.48, .98, 1.40, true);
  k.arch(a, -.64, 0, 1.54, 1.05, 1.92, .22, "chalk");
  shutter(k, a, 1.05, 1.26, 1.53, .90, .7);
  canvasAwning(k, a, .0, 1.57, 2.55, 4.34, 2.24, "wine");
  counter(k, a, -.05, 3.16, 3.31, "saffron");
  const b = hut(k, 2.37, -1.75, 4.72, 3.58, 2.96, "chalk", -.17);
  k.box(b, "dust", .48, 3.98, -.13, 2.17, .90, 1.92, .16);
  k.ellipsoid(b, "cream", .48, 4.39, -.13, .89, .58, .77, true);
  shutter(k, b, .59, 3.96, .85, .8, .35);
  for (const sx of [-1.28, .61]) k.arch(b, sx, .0, 1.48, .86, 2.03, .24, "dust");
  canvasAwning(k, b, .04, 1.52, 2.92, 4.49, 2.33, "teal");
  counter(k, b, .06, 3.35, 3.42, "wine");
  const kiosk = k.group(k.root, 5.52, 0, .03, -.46);
  k.box(kiosk, "dust", 0, 1.12, -1.10, 1.9, 2.28, .55, .10);
  canvasAwning(k, kiosk, 0, -.78, 2.31, 1.93, 1.72, "saffron");
  pot(k, kiosk, -.48, .0, .52, .87, "copper"); pot(k, kiosk, .16, 0, .57, .60, "dust");
  k.rod(k.root, "iron", [-5.66, 0, -.94], [-5.66, 4.34, -.94], .072);
  const line: Point[] = [[-5.67, 4.17, -.85], [-2.1, 3.58, -.20], [1.0, 3.69, .18], [4.57, 4.47, -.88]];
  k.hose(k.root, "umber", line, .026);
  const guide = new T.CatmullRomCurve3(line.map(pt => new T.Vector3(...pt)));
  for (let i = 0; i < 13; i++) {
    const p = guide.getPoint((i + 1) / 14);
    k.extrude(k.root, (["wine", "saffron", "dust", "teal"] as const)[i % 4],
      [[-.15, 0], [.15, 0], [.025, -.48 + i % 3 * .07]], .015, p.x, p.y, p.z, 0);
  }
  crate(k, k.root, -5.25, 3.06, .83, 0, "teal");
  crate(k, k.root, -5.25, 3.06, .55, .67, "dust");
  pot(k, k.root, 4.48, 0, 2.89, .78, "clay");
  pot(k, k.root, 4.14, 0, 3.16, .48, "umber");
  // Low rooflines on both sides recede into a passage behind the front stalls.
  const west = hut(k, -6.04, -4.58, 3.46, 2.63, 3.14, "chalk", .24);
  k.ellipsoid(west, "dust", .20, 2.62, -.22, 1.06, .73, .98, true);
  k.arch(west, -.49, .0, 1.58, .92, 1.78, .18, "dust");
  shutter(k, west, .86, 1.43, 1.59, .66, .64);
  const east = hut(k, 4.62, -6.10, 4.09, 3.00, 2.77, "dust", -.15);
  k.ellipsoid(east, "chalk", -.55, 2.98, .04, 1.27, .73, 1.18, true);
  for (const sx of [-.98, .17, 1.32]) k.arch(east, sx, .0, 1.41, .66, 1.80, .16, "chalk");
  const minaret = k.group(k.root, -.87, -.08, -7.61);
  k.cyl(minaret, "dust", 0, 1.74, 0, .78, 1.24, 3.62, 12);
  k.cyl(minaret, "clay", 0, 3.64, 0, .93, .97, .35, 12);
  k.cyl(minaret, "chalk", 0, 4.04, 0, .68, .71, .58, 12);
  k.ellipsoid(minaret, "chalk", 0, 4.33, 0, .78, .47, .78, true);
  for (const [x, z, angle, shade] of [[-.14, 3.67, .43, "olive"], [-.70, 3.20, -.92, "chalk"], [3.78, 1.56, .28, "copper"]] as const) {
    const shopper = k.group(k.root, x, 0, z, angle);
    k.cyl(shopper, shade, 0, .54, 0, .14, .25, 1.03, 12);
    k.ellipsoid(shopper, "umber", 0, 1.15, 0, .132, .19, .145);
    k.ellipsoid(shopper, "dust", 0, 1.24, -.01, .16, .13, .16);
    k.rod(shopper, shade, [.115, .95, .01], [.20, .64, .09], .076);
  }
}

function turbine(k: ModelKit, g: T.Group, x: number) {
  const e = k.group(g, x, 1.30, .74);
  const tube = (f: Finish, z: number, front: number, rear: number, len: number) => {
    const part = k.cyl(e, f, 0, 0, z, front, rear, len, 24);
    part.rotation.x = halfPi;
    return part;
  };
  tube("charcoal", -.19, .67, .44, 2.92);
  tube("brass", .62, .77, .70, 1.10);
  tube("wine", 1.16, .79, .77, .21);
  tube("cream", 1.34, .82, .78, .19);
  tube("iron", 1.46, .74, .75, .10);
  tube("dark", 1.53, .69, .69, .035);
  k.ring(e, "steel", 0, 0, 1.57, .70, .075);
  for (let i = 0; i < 13; i++) {
    const a = i * Math.PI * 2 / 13;
    const fan = k.box(e, "steel", Math.sin(a) * .39, Math.cos(a) * .39, 1.56, .10, .45, .05);
    fan.rotation.set(.17, .15, -a - .24);
  }
  tube("brass", 1.64, .13, .23, .19);
  for (const z of [-1.34, -.99, -.64]) k.ring(e, "copper", 0, 0, z, .47 + (z + 1.34) * .08, .069);
  tube("copper", -1.68, .39, .51, .29);
  tube("dark", -1.83, .39, .39, .035);
  for (const side of [-1, 1])
    k.hose(e, "steel", [[side * .46, .31, -.96], [side * .63, .34, -.62], [side * .69, .36, .51], [side * .60, .40, .79]], .067);
  const fin = k.extrude(e, "wine", [[-.45, -.10], [.52, -.1], [.02, .38], [-.40, .31]], .092, x < 0 ? -.48 : .39, .50, -.16);
  fin.rotation.y = halfPi;
}

function racer(k: ModelKit) {
  const hangar = hut(k, -3.50, -2.80, 4.12, 2.19, 2.28, "dust", .10);
  k.box(hangar, "dark", .0, .99, 1.15, 2.94, 1.83, .06, .09);
  for (const x of [-1.52, 1.52]) k.box(hangar, "iron", x, 1.10, 1.27, .16, 2.20, .22);
  k.box(hangar, "saffron", 0, 2.14, 1.25, 3.40, .26, .28);
  k.cyl(hangar, "iron", 1.32, 2.58, -.20, .16, .20, .85);
  const p = k.group(k.root, .72, .03, .73, 1.56);
  p.scale.setScalar(1.18);
  turbine(k, p, -1.19); turbine(k, p, 1.19);
  k.rod(p, "iron", [-1.23, 1.13, 1.11], [1.23, 1.13, 1.11], .12);
  for (const x of [-1, 1]) {
    k.hose(p, "copper", [[x * 1.23, 1.05, -.74], [x * .88, .91, -1.21], [x * .55, .81, -2.27], [x * .42, .94, -2.74]], .082);
    k.hose(p, "iron", [[x * 1.09, 1.38, -.78], [x * .80, 1.09, -1.55], [x * .46, .96, -2.65]], .048);
  }
  k.ellipsoid(p, "brass", 0, .75, -3.25, .66, .35, 1.16);
  k.ellipsoid(p, "wine", 0, .86, -3.28, .64, .32, 1.06);
  k.ellipsoid(p, "dark", 0, 1.09, -3.52, .43, .14, .55);
  k.ellipsoid(p, "glass", 0, 1.10, -2.92, .47, .24, .37, true);
  k.box(p, "charcoal", 0, 1.22, -3.78, .56, .58, .12, .09).rotation.x = -.3;
  for (const x of [-1, 1]) {
    k.box(p, "brass", x * .64, .70, -3.38, .20, .22, .97, .075);
    k.rod(p, "iron", [x * .34, .82, -3.28], [x * .60, .68, -3.75], .045);
  }
  for (const [x, z, h] of [[-5.8, .26, 4.55], [3.83, -2.72, 4.16], [5.80, -1.7, 3.38]]) {
    k.cyl(k.root, "clay", x, .14, z, .38, .48, .34, 8);
    k.rod(k.root, "steel", [x, .20, z], [x, h, z], .07);
    k.rod(k.root, "brass", [x - .1, h - .18, z], [x + 1.09, h - .18, z], .044);
    const flag = k.extrude(k.root, x < 0 ? "wine" : "teal", [[0, 0], [.88, .0], [.81, -1.34], [.42, -1.73], [.10, -1.47]], .025, x + .08, h - .2, z, 0);
    flag.rotation.y = -.29;
    for (let i = 0; i < 3; i++)
      k.box(k.root, "cream", x + .34 + .16 * i, h - .56 - i * .12, z + .11 + i * .04, .16, .21, .03).rotation.y = -.29;
  }
  crate(k, k.root, -4.69, .26, .67, 0, "wine");
  // Scrutineering gantry and benches pick up the course as it winds behind the pits.
  const pit = k.group(k.root, 3.01, -.07, -6.52, -.16);
  for (let row = 0; row < 3; row++) {
    k.box(pit, row % 2 ? "dust" : "clay", 0, .21 + row * .25, -row * .47, 5.04, .42 + row * .50, .54, .055);
    k.box(pit, "umber", 0, .47 + row * .50, -row * .47, 5.14, .10, .54, .036);
  }
  for (const x of [-2.31, 2.31]) {
    k.rod(pit, "iron", [x, .0, -1.02], [x, 3.26, -1.02], .085);
    k.rod(pit, "steel", [x, 2.43, -1.02], [x, 3.02, .72], .046);
  }
  k.box(pit, "saffron", 0, 3.14, -.11, 5.78, .13, 2.04, .048).rotation.x = .075;
  for (const [x, z] of [[-5.75, -5.70], [-7.65, -7.94], [-8.73, -10.65]]) {
    k.cyl(k.root, "clay", x, .29, z, .24, .33, .77, 12);
    k.rod(k.root, "cream", [x, .55, z], [x, 1.83, z], .074);
    k.cyl(k.root, "wine", x, 1.52, z, .088, .088, .25, 12);
  }
  for (const x of [3.97, 4.62])
    k.cyl(k.root, "copper", x, .51, -1.06, .29, .33, .97, 14);
}

function droid(k: ModelKit, g: T.Group, x: number, z: number, scale: number, wheel: boolean) {
  const m = k.group(g, x, 0, z, -.16);
  m.scale.setScalar(scale);
  if (wheel) {
    for (const side of [-1, 1]) {
      const axle = k.cyl(m, "charcoal", side * .56, .34, 0, .35, .35, .22, 16);
      axle.rotation.z = halfPi;
      k.rod(m, "steel", [side * .58, .4, 0], [side * .45, 1.12, .04], .11);
    }
    k.cyl(m, "chalk", 0, 1.05, 0, .54, .49, 1.03);
    k.cyl(m, "blue", 0, 1.55, 0, .56, .56, .15);
    k.ellipsoid(m, "steel", 0, 1.65, 0, .52, .35, .52, true);
    k.box(m, "blue", 0, 1.12, .51, .53, .38, .09, .04);
    k.box(m, "glass", .08, 1.78, .46, .27, .15, .12, .03);
  } else {
    for (const side of [-1, 1]) {
      k.box(m, "iron", side * .28, .16, .08, .33, .28, .55, .04);
      k.rod(m, "steel", [side * .28, .25, 0], [side * .24, .98, -.04], .11);
      k.rod(m, "brass", [side * .51, 1.65, 0], [side * .69, 1.10, .12], .092);
      k.rod(m, "iron", [side * .69, 1.10, .12], [side * .66, .91, .27], .085);
    }
    k.box(m, "brass", 0, 1.30, 0, .82, .79, .57, .12);
    k.cyl(m, "iron", 0, 1.81, 0, .14, .18, .24);
    k.box(m, "saffron", 0, 2.02, .02, .53, .42, .48, .085);
    k.box(m, "glass", 0, 2.07, .27, .43, .11, .049);
  }
}

function workshop(k: ModelKit) {
  const h = hut(k, -.92, -1.22, 6.26, 3.39, 3.09, "clay", .04);
  k.box(h, "dark", -.61, 1.35, 1.59, 3.96, 2.66, .15, .12);
  for (const sx of [-2.64, 1.43]) {
    k.box(h, "iron", sx, 1.45, 1.78, .20, 2.89, .30);
    k.box(h, "brass", sx, 2.29, 1.98, .13, .63, .07);
  }
  k.box(h, "iron", -.60, 2.79, 1.88, 4.34, .27, .53);
  shutter(k, h, 2.23, 1.59, 1.55, .80, .79);
  k.cyl(h, "copper", 1.76, 4.04, -.48, .27, .39, 1.41);
  k.cyl(h, "iron", 1.76, 4.77, -.48, .40, .32, .16);
  k.rod(h, "iron", [-1.81, 2.83, 1.97], [-1.81, 2.83, 3.80], .115);
  k.rod(h, "brass", [-1.81, 2.80, 3.62], [-1.81, 1.64, 3.62], .032);
  k.ring(h, "iron", -1.81, 1.54, 3.62, .12, .039);
  droid(k, k.root, 1.38, 1.68, 1.48, false);
  droid(k, k.root, -1.21, 2.71, 1.26, true);
  droid(k, k.root, -3.88, 1.30, .86, false);
  const bench = k.group(k.root, 3.56, 0, -.10, -.37);
  k.box(bench, "iron", 0, 1.0, 0, 2.18, .19, 1.01, .05);
  for (const x of [-.88, .88]) for (const z of [-.34, .34]) k.box(bench, "iron", x, .47, z, .14, .97, .14);
  k.ring(bench, "brass", -.56, 1.46, 0, .37, .1);
  k.box(bench, "charcoal", .52, 1.25, .02, .47, .32, .51, .04);
  crate(k, k.root, 3.90, 1.53, .87);
  crate(k, k.root, -4.82, -.42, .88, 0, "blue");
}

function tablet(k: ModelKit, g: T.Group, x: number, y: number, z: number, w: number, h: number, f: Finish) {
  k.box(g, "brass", x, y, z, w + .13, h + .14, .11, .045);
  k.box(g, f, x, y, z + .074, w, h, .065, .03);
  for (let i = 0; i < 4; i++) {
    const length = (.42 + i % 3 * .13) * w;
    k.box(g, f === "dark" ? "brass" : "ice", x - w * .35 + length / 2, y + h * (.30 - i * .16), z + .115,
      length, h * .035, .016);
  }
}

function classroom(k: ModelKit) {
  const school = hut(k, -1.08, -1.73, 5.85, 2.97, 2.89, "chalk", .08);
  k.arch(school, -1.70, 0, 1.45, 1.02, 2.09, .24, "dust");
  tablet(k, school, .51, 1.75, 1.48, 2.58, 1.27, "glass");
  k.ellipsoid(school, "cream", -1.39, 2.92, -.41, 1.16, .63, 1.06, true);
  canvasAwning(k, school, .38, 1.64, 3.03, 4.79, 3.11, "olive");
  for (const z of [1.61, 3.03]) for (const x of [-1.9, .15, 2.20]) {
    const desk = k.group(k.root, x, 0, z, .05);
    k.box(desk, "clay", 0, .64, 0, 1.28, .14, .56, .035);
    k.box(desk, "dust", 0, .32, .09, .35, .61, .32);
    k.box(desk, "umber", 0, .36, .61, 1.08, .10, .31, .035);
    for (const side of [-.37, .37]) k.box(desk, "clay", side, .17, .61, .11, .34, .20);
    k.box(desk, "teal", .11, .74, .02, .39, .05, .29).rotation.y = .14;
  }
  const rack = k.group(k.root, 3.34, 0, -.78, -.33);
  for (const sx of [-.88, .88]) k.box(rack, "umber", sx, 1.27, 0, .13, 2.44, .63);
  for (let j = 0; j < 3; j++) {
    k.box(rack, "clay", 0, .26 + j * .75, 0, 1.79, .13, .62);
    for (let i = 0; i < 7; i++)
      k.box(rack, (["chalk", "clay", "teal", "saffron"] as const)[(i + j) % 4], -.71 + i * .21, .55 + j * .75, .04, .14, .41 + (i % 3) * .06, .36);
  }
  pot(k, k.root, -4.51, 0, .33, .76, "wine");
}

function dish(k: ModelKit, g: T.Group, x: number, y: number, z: number, radius: number, yaw: number, tilt: number) {
  k.cyl(g, "iron", x, y * .50, z, radius * .15, radius * .23, y);
  const a = k.group(g, x, y, z, yaw);
  const pivot = k.group(a, 0, 0, 0);
  pivot.rotation.x = tilt;
  const profile = [[.025, 0], [.2, .006], [.42, .045], [.65, .115], [.82, .21], [1, .34]];
  k.mesh(pivot, new T.LatheGeometry(profile.map(([r, h]) => new T.Vector2(radius * r, radius * h)), 42), "white", 0, 0, 0);

  const ring = k.ring(pivot, "steel", 0, radius * .34, 0, radius, .046);
  ring.rotation.x = halfPi;
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    const cx = Math.cos(angle), sz = Math.sin(angle);
    k.rod(pivot, "iron", [.16 * cx, -.14, .16 * sz], [radius * .91 * cx, radius * .24 - .04, radius * .91 * sz], .048);
    if (i % 2 === 0)
      k.rod(pivot, "steel", [radius * .83 * cx, radius * .22, radius * .83 * sz], [0, radius * .89, 0], .034);
  }
  k.cyl(pivot, "copper", 0, radius * .90, 0, radius * .085, radius * .10, radius * .21);
}

function relay(k: ModelKit) {
  const base = hut(k, -1.62, -1.05, 4.62, 1.69, 3.38, "clay", .06);
  shutter(k, base, .68, 1.00, 1.71, 1.24, .60);
  k.arch(base, -.91, 0, 1.68, .78, 1.49, .19, "dust");
  dish(k, base, -.22, 3.46, -.09, 2.18, .28, .95);
  k.cyl(k.root, "dust", 3.47, .20, 1.09, 1.07, 1.24, .43, 12);
  dish(k, k.root, 3.47, 1.50, 1.09, 1.20, -.48, 1.02);
  const mast = k.group(k.root, 3.04, 0, -2.49);
  const legs: Point[] = [[-.48, 0, .30], [.48, 0, .30], [0, 0, -.49]];
  for (let i = 0; i < 3; i++) {
    const [x, , z] = legs[i], [nx, , nz] = legs[(i + 1) % 3];
    k.rod(mast, "iron", [x, 0, z], [x * .41, 5.8, z * .41], .075);
    for (let j = 0; j < 5; j++) {
      const s = 1 - j * .118, n = s - .118;
      k.rod(mast, "steel", [x * s, j * 1.14 + .12, z * s], [nx * n, (j + 1) * 1.14, nz * n], .037);
    }
  }
  k.rod(mast, "white", [0, 5.52, 0], [0, 7.03, 0], .07);
  for (const y of [5.51, 5.84, 6.18, 6.52]) k.rod(mast, "iron", [-.52, y, 0], [.52, y, 0], .032);
  k.ellipsoid(mast, "lamp", 0, 7.03, 0, .09, .11, .09);
  crate(k, k.root, -3.92, 1.41, .70, 0, "teal");
}

function landingPad(k: ModelKit) {
  const pad = k.group(k.root, .80, 0, 1.07);
  k.cyl(pad, "clay", 0, .08, 0, 3.32, 3.51, .28, 12);
  k.cyl(pad, "iron", 0, .255, 0, 2.98, 3.17, .12, 12);
  const marking = k.ring(pad, "saffron", 0, .323, 0, 2.38, .041, 48);
  marking.rotation.x = halfPi;
  for (const x of [-.57, .57]) k.box(pad, "chalk", x, .328, 0, .12, .02, 1.48);
  k.box(pad, "chalk", 0, .329, 0, 1.16, .02, .10);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + .16, x = Math.cos(a) * 3.11, z = Math.sin(a) * 3.11;
    k.cyl(pad, "iron", x, .37, z, .11, .18, .26, 10);
    k.cyl(pad, "ice", x, .55, z, .080, .095, .16, 10);
  }
  const tower = k.group(k.root, -2.72, 0, -1.81, .10);
  k.cyl(tower, "clay", 0, .29, 0, 1.37, 1.66, .72, 8);
  k.cyl(tower, "chalk", 0, 2.18, 0, .90, 1.18, 3.31, 8);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    k.rod(tower, "dust", [Math.cos(a) * 1.21, .46, Math.sin(a) * 1.21], [Math.cos(a) * .95, 3.56, Math.sin(a) * .95], .085);
  }
  k.cyl(tower, "iron", 0, 3.83, 0, 1.58, 1.03, .47, 8);
  k.cyl(tower, "chalk", 0, 4.15, 0, 1.69, 1.58, .22, 8);
  k.cyl(tower, "glass", 0, 4.62, 0, 1.52, 1.6, .75, 8);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    k.rod(tower, "steel", [Math.cos(a) * 1.6, 4.18, Math.sin(a) * 1.6], [Math.cos(a) * 1.5, 5.04, Math.sin(a) * 1.5], .060);
  }
  k.cyl(tower, "dust", 0, 5.08, 0, 1.48, 1.74, .22, 8);
  k.cyl(tower, "cream", 0, 5.30, 0, .78, 1.42, .26, 8);
  k.rod(tower, "iron", [.24, 5.40, 0], [.24, 6.45, 0], .061);
  k.ellipsoid(tower, "lamp", .24, 6.46, 0, .10, .12, .10);
  for (const y of [5.66, 6.04]) k.rod(tower, "steel", [-.22, y, .02], [.66, y, .02], .035);
  const checkpoint = hut(k, 2.63, -2.48, 2.98, 2.12, 1.83, "dust", -.18);
  shutter(k, checkpoint, .0, 1.39, .93, 1.51, .55);
  crate(k, k.root, -4.85, .44, .75);
  k.rod(k.root, "iron", [4.24, .12, .21], [4.24, 2.89, .21], .075);
  k.box(k.root, "saffron", 4.24, 2.53, .21, 1.22, .39, .11, .03);
}

function archive(k: ModelKit) {
  const face = k.group(k.root, -.32, 0, -.83, -.07);
  // Overhanging strata frame the door and leave the cave entrance in permanent shade.
  const ledges = [
    { x: -4.27, z: -1.6, w: 3.37, h: 3.58, d: 3.24 }, { x: -2.48, z: -2.19, w: 2.78, h: 4.87, d: 3.35 },
    { x: -.57, z: -2.64, w: 3.62, h: 5.45, d: 3.42 }, { x: 1.75, z: -2.53, w: 3.31, h: 4.75, d: 3.49 },
    { x: 4.01, z: -2.15, w: 2.69, h: 3.97, d: 3.48 }, { x: 5.02, z: -.69, w: 1.69, h: 2.52, d: 2.04 },
  ];
  for (const [i, ledge] of ledges.entries()) {
    const { x, z, w, h, d } = ledge;
    const segments = 9;
    const rings = [[-.055, 1.10], [.13, 1.02], [.17, 1.045], [.21, .97], [.40, .89], [.44, .93], [.47, .86],
    [.66, .77], [.72, .81], [.76, .70], [.93, .62], [1.0, .48]];
    // Each seam follows the same weathered footprint. Narrow ledges interrupt the
    // inward erosion at three different heights, revealing the sedimentary layers.
    function point(level: number, ringIndex: number) {
      const [fraction, scale] = rings[level];
      const j = ringIndex % segments;
      const a = j * Math.PI * 2 / segments + .18 * i;
      const ripple = 1 + .11 * Math.sin(j * 6.29 / segments * 3 + i * 1.6);
      return new T.Vector3(
        x + Math.cos(a) * w * .63 * scale * ripple + Math.sin(fraction * 2 + i) * .19,
        h * fraction + .108 * Math.sin(a * 2 + i) + .040 * Math.sin(level * .7 + j),
        z + d * .48 + Math.sin(a) * d * .61 * scale * ripple + fraction * .16,
      );
    }
    for (let l = 0; l < rings.length - 1; l++) {
      const positions: number[] = [], uvs: number[] = [];
      function faceTriangle(a: T.Vector3, b: T.Vector3, c: T.Vector3) {
        for (const p of [a, b, c]) {
          positions.push(...p.toArray());
          uvs.push(p.x * .35 + p.z * .16, p.y * .37 + p.z * .04);
        }
      }
      for (let j = 0; j < segments; j++) {
        const a = point(l, j), b = point(l, j + 1), c = point(l + 1, j + 1), d = point(l + 1, j);
        faceTriangle(a, d, b); faceTriangle(b, d, c);
        if (l === rings.length - 2)
          faceTriangle(d, new T.Vector3(x, h + .07, z + ledge.d * .48), c);
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
      geometry.computeVertexNormals();
      k.mesh(face, geometry, l === 2 || l === 5 || l === 8 ? "dust" : "clay", 0, 0, 0);
    }
  }
  k.extrude(face, "clay", [[-2.00, 0], [2.00, 0], [1.92, 2.44], [1.49, 3.15], [-1.42, 3.18], [-1.93, 2.41]], .60, .14, 0, .65, .06);
  const vault = k.arch(face, .14, .12, 1.27, 2.10, 2.46, .36, "dust");
  for (const sx of [-.74, -.49, -.24, 0, .24, .49, .74])
    k.box(vault, "iron", sx, .89, .075, .038, 1.54, .035);
  k.box(vault, "brass", 0, 1.21, .105, 1.66, .08, .05);
  k.box(vault, "glass", 0, 1.21, .14, .39, .30, .05, .035);
  for (const sx of [-1.53, 1.54]) {
    const bank = k.group(face, sx, .0, 1.62);
    k.box(bank, "iron", 0, 1.13, 0, .46, 2.22, .37, .075);
    for (let j = 0; j < 6; j++) {
      k.box(bank, "brass", 0, .43 + j * .28, .21, .34, .18, .06);
      k.box(bank, "ice", j % 2 === 0 ? -.08 : .055, .44 + j * .28, .249, .09, .04, .019);
    }
  }
  for (let j = 0; j < 3; j++) k.box(face, "dust", .14, .20 - j * .065, 1.80 + j * .38, 3.47 + j * .22, .19, .56, .05);
  tablet(k, face, 2.65, 1.35, 1.51, .64, 1.12, "dark");
  for (const [x, z, s] of [[-4.77, 2.66, .75], [-4.12, 2.35, .49], [4.30, 1.97, .64], [5.41, 1.81, .50]])
    k.ellipsoid(face, "clay", x, .06, z, s, s * .49, s * .73, true);
}

function tracks(k: ModelKit, g: T.Group, x: number, z: number) {
  const bogie = k.group(g, x, 0, z);
  const tread = [[-1.36, .41], [-1.04, .15], [.93, .15], [1.29, .43], [1.40, .91], [1.12, 1.32], [-1.05, 1.32], [-1.39, .96]];
  k.extrude(bogie, "charcoal", tread, .56, 0, 0, -.28, .070);
  for (let j = 0; j < 4; j++) {
    const sx = -.91 + j * .59;
    k.cyl(bogie, "iron", sx, .73, .32, .34, .34, .13, 14).rotation.x = halfPi;
    k.cyl(bogie, "copper", sx, .73, .395, .15, .19, .06, 8).rotation.x = halfPi;
  }
  for (let i = 0; i < 10; i++) {
    const sx = -1.05 + i * .231;
    k.box(bogie, "iron", sx, .245, .31, .14, .11, .067);
    k.box(bogie, "iron", sx, 1.27, .31, .14, .10, .067);
  }
}

function sandcrawler(k: ModelKit) {
  const crawler = k.group(k.root, -.30, 0, -.39, .035);
  for (const sx of [-2.49, .34, 2.52]) {
    const pair = k.group(crawler, sx, 0, 0);
    if (sx === .34) pair.scale.x = .66;
    tracks(k, pair, 0, 1.30); tracks(k, pair, 0, -1.30);
  }
  k.box(crawler, "iron", -.03, 1.34, 0, 7.44, .55, 2.69, .09);
  const hull = [[-4.34, 1.69], [-3.73, 1.34], [3.41, 1.34], [4.07, 2.09], [4.58, 4.29], [4.13, 4.73],
  [-2.39, 4.71], [-3.86, 3.19], [-4.37, 2.45]];
  k.extrude(crawler, "copper", hull, 3.0, 0, 0, -1.50, .10);
  k.extrude(crawler, "clay", [[-3.46, 2.01], [-3.02, 1.75], [3.11, 1.75], [3.50, 2.10], [3.76, 3.50], [-2.20, 3.49]], .10, 0, 0, 1.53, .036);
  k.extrude(crawler, "umber", [[2.20, 4.01], [4.24, 4.01], [4.37, 4.43], [2.14, 4.41]], .12, 0, 0, 1.53, .033);
  for (const x of [2.41, 2.88, 3.35, 3.82]) k.box(crawler, "glass", x, 4.23, 1.694, .32, .15, .046);
  for (let i = 0; i < 8; i++) {
    const x = -2.69 + i * .68;
    k.box(crawler, i % 3 ? "copper" : "umber", x, 2.63, 1.69, .55, .88, .056, .028);
    k.box(crawler, "iron", x, 2.87, 1.733, .26, .055, .022);
    for (const side of [-.21, .21]) k.box(crawler, "brass", x + side, 2.27, 1.733, .042, .042, .020);
  }
  for (let i = 0; i < 3; i++) {
    const x = -1.90 + i * 1.03;
    k.box(crawler, "umber", x, 4.08, 1.56, .86, .54, .11, .025);
    for (let j = 0; j < 4; j++)k.box(crawler, "iron", x, 3.93 + j * .09, 1.635, .70, .033, .036);
  }
  k.box(crawler, "iron", -.14, 4.75, 0, 3.28, .12, 1.62, .04);
  for (const x of [-1.34, -.81, -.27, .28, .84]) k.box(crawler, "umber", x, 4.89, 0, .31, .20, 1.44, .03);
  k.rod(crawler, "iron", [1.37, 4.69, -.63], [1.37, 5.53, -.63], .05);
  k.hose(crawler, "umber", [[-3.92, 2.39, 1.52], [-3.44, 2.05, 1.66], [-2.47, 1.84, 1.70], [-1.27, 1.92, 1.68]], .055);
  const ramp = k.box(crawler, "iron", -2.24, .86, 2.38, 1.05, .14, 2.90, .03);
  ramp.rotation.x = .52;
  for (let i = 0; i < 9; i++) {
    const z = 1.38 + i * .26;
    k.box(crawler, "steel", -2.24, 1.48 - i * .15, z, .96, .095, .074).rotation.x = .52;
  }
  for (const [x, z, s] of [[.28, 3.03, 1], [1.44, 2.94, .75]]) {
    const trader = k.group(k.root, x, 0, z, .32);
    trader.scale.setScalar(s);
    k.cyl(trader, "umber", 0, .45, 0, .19, .36, .91, 9);
    k.ellipsoid(trader, "clay", 0, 1.01, 0, .26, .32, .29);
    k.ellipsoid(trader, "dark", 0, 1.03, .18, .17, .19, .14);
    for (const x of [-.076, .076]) k.ellipsoid(trader, "lamp", x, 1.07, .303, .025, .025, .018);
  }
  crate(k, k.root, 3.87, 2.11, .82, 0, "dust");
  crate(k, k.root, 4.87, 1.98, .61, 0, "clay");
}

const builders: Record<string, (kit: ModelKit) => void> = {
  loomind: moistureFarm, sticker: market, games: racer, artoo: workshop, acorncards: classroom,
  aerial: relay, pilotmeter: landingPad, pptx: archive, xstack: sandcrawler,
};

export function buildLandmark(id: string): T.Group {
  const kit = new ModelKit();
  (builders[id] ?? moistureFarm)(kit);
  return kit.finish(id);
}
