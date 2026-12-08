import {
  BufferGeometry, Color, DataTexture, DodecahedronGeometry, Float32BufferAttribute,
  Group, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial,
  Object3D, PlaneGeometry, RepeatWrapping, RGBAFormat,
} from "three";

export interface DesertPlace {
  landform: "erg" | "basin" | "badlands" | "canyon";
  upperSky: string;
  horizon: string;
  cloud: string;
  sand: string;
  brightSand: string;
  stone: string;
  seed: number;
  cliffs: number;
  dunes: number;
  yaw: number;
  sunHeight: number;
}

function place(landform: DesertPlace["landform"], sky: string[], soil: string[], seed: number, cliffs: number, dunes: number, yaw: number, sunHeight: number): DesertPlace {
  return {
    upperSky: sky[0], horizon: sky[1], cloud: sky[2],
    sand: soil[0], brightSand: soil[1], stone: soil[2],
    landform, seed, cliffs, dunes, yaw, sunHeight,
  };
}

const places: Record<string, DesertPlace> = {
  loomind: place("erg", ["#485872", "#ffbe83", "#a76d76"], ["#a65f3c", "#eab978", "#98513e"], 81, .68, 1.32, .40, .100),
  sticker: place("basin", ["#527e92", "#ffd39c", "#c48d84"], ["#bc8358", "#f0cf9a", "#ae6754"], 26, .72, .82, .31, .135),
  games: place("canyon", ["#576983", "#ffbb72", "#ac6871"], ["#955237", "#dfa566", "#854333"], 196, 1.08, .95, .52, .100),
  artoo: place("badlands", ["#364569", "#e9a485", "#796681"], ["#976653", "#cead87", "#83594f"], 47, .88, .81, .35, .080),
  acorncards: place("badlands", ["#63899d", "#ffdab0", "#b79087"], ["#ae845d", "#ebce93", "#9e694c"], 68, 1.03, .76, .43, .148),
  aerial: place("badlands", ["#304e71", "#e7a97b", "#84718b"], ["#976d53", "#dbbb8a", "#845946"], 102, .64, .99, .36, .088),
  pilotmeter: place("basin", ["#736c84", "#ffc889", "#b2777e"], ["#9b6144", "#d8aa7e", "#95513f"], 153, .86, .68, .51, .117),
  pptx: place("canyon", ["#574f72", "#f4b086", "#92687c"], ["#975e48", "#d39e71", "#77423c"], 197, 1.33, .71, .34, .075),
  xstack: place("erg", ["#777a76", "#f8c989", "#ab8371"], ["#9f7144", "#e3bf7b", "#8c5c43"], 58, .47, 1.75, .47, .109),
};

export function getPlace(id: string) {
  return places[id] ?? places.loomind;
}

function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function smooth(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function terrainHeight(x: number, z: number, site: DesertPlace) {
  // Keep the architecture and landing aprons level. Beyond them, broad crests
  // break into smaller, asymmetric dunes across the prevailing wind.
  const open = smooth(.96, 2.8, Math.hypot(x / 8.9, z / 6));
  const u = x * .083 + z * .127 + site.seed;
  const crest = Math.sin(u + 1.24 * Math.sin(z * .069) + .70 * Math.cos(x * .058));
  const rolling = .5 + .5 * Math.sin(x * .055 - z * .080 + site.seed);
  const lee = Math.max(0, .6 + crest) ** 2.2;
  return -.075 + open * site.dunes * (.96 * lee + 1.24 * rolling - .52);
}

function sandTexture(seed: number) {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const random = randomSource(seed);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = 2 * Math.PI * x / size;
      const v = 2 * Math.PI * y / size;
      const phase = 13 * v + 3 * u + 2.3 * Math.sin(u) + .9 * Math.sin(2 * u - v) + .6 * Math.sin(u + v);
      const ripple = Math.sin(phase) + .25 * Math.sin(2 * phase);
      const grain = 219 + ripple * (10 + 7 * Math.cos(u + v)) + 23 * (random() - .5);
      const offset = (y * size + x) * 4;
      data[offset] = data[offset + 1] = data[offset + 2] = grain;
      data[offset + 3] = 255;
    }
  }
  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(23, 23);
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function dunes(site: DesertPlace) {
  const geometry = new PlaneGeometry(208, 208, 132, 132);
  geometry.rotateX(-Math.PI / 2);
  const pos = geometry.getAttribute("position");
  const colors: number[] = [];
  const dark = new Color(site.sand);
  const light = new Color(site.brightSand);
  const color = new Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const height = terrainHeight(x, z, site);
    pos.setY(i, height);
    const swirls = Math.sin(x * .22 + z * .28 + Math.sin(x * .12) + .65 * Math.cos(z * .14));
    const wash = Math.sin(x * .13 - z * .07 + site.seed);
    const windward = terrainHeight(x + .4, z + .7, site) - height;
    const t = Math.min(1, Math.max(0, .42 + .12 * height + .135 * swirls + .13 * wash + .68 * windward));
    color.copy(dark).lerp(light, t);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const texture = sandTexture(site.seed);
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, map: texture, roughness: 1 }));
  mesh.receiveShadow = true;
  return mesh;
}

// Each mesa has the same strata all the way around its perimeter. The widths
// vary by layer, leaving alternating shelves and vertical, sun-catching faces.
function mesaRidges(site: DesertPlace) {
  const random = randomSource(site.seed);
  const positions: number[] = [], colors: number[] = [];
  const base = new Color(site.stone);
  const sediment = new Color(site.brightSand);
  const sideX = Math.cos(site.yaw), sideZ = -Math.sin(site.yaw);
  const forwardX = -Math.sin(site.yaw), forwardZ = -Math.cos(site.yaw);
  const canyon = site.landform === "canyon";
  const count = { erg: 6, basin: 9, badlands: 14, canyon: 22 }[site.landform];
  for (let m = 0; m < count; m++) {
    const sideSign = (m % 2 === 0 ? -1 : 1);
    const side = canyon ? sideSign * (17 + random() * 14 + m * .55)
      : (m / (count - 1) - .55) * 125 + (random() - .5) * 13;
    const depth = canyon ? 12 + m * 2.9 + random() * 7 : 43 + random() * 37;
    const x = side * sideX + depth * forwardX;
    const z = side * sideZ + depth * forwardZ;
    const valley = .29 + .71 * smooth(6, 27, Math.abs(side - 6));
    const needle = random() < (canyon ? .37 : .22);
    const h = (4.4 + random() ** .85 * 10 + (needle ? 3 : 0)) * site.cliffs * (canyon ? 1 : valley);
    const rx = needle ? 1.3 + random() * 2.5 : 3.2 + random() ** 1.6 * (canyon ? 9 : 15);
    const rz = needle ? 1.7 + random() * 2.4 : 3 + random() * 7;
    const n = 13 + Math.floor(random() * 6);
    const phase = random() * Math.PI;
    const terrace = .29 + random() * .35;
    const ledge = .59 + random() * .22;
    const crown = needle ? .08 + random() * .23 : .30 + random() * .48;
    const layers = [[0, 1.30 + random() * .35], [terrace * .57, 1.07], [terrace, .85],
      [terrace + .04, .81], [ledge - .04, .74], [ledge, .78], [ledge + .034, .72],
      [.94, crown + .03], [1, crown]];
    const rim = Array.from({ length: n }, (_, j) => {
      const angle = phase + (j + .28 * random()) / n * Math.PI * 2;
      return {
        x: Math.cos(angle) * rx * (.70 + .57 * random()),
        z: Math.sin(angle) * rz * (.76 + .47 * random()),
        crown: .81 + .19 * Math.sin(angle + phase) + .21 * random(),
        fracture: random() * 6.28, seam: random() * .065,
      };
    });
    const lean = (random() - .5) * h * .38;
    const rings = layers.map(([t, radius]) => rim.map(p => [
      x + p.x * (radius + .055 * Math.sin(p.fracture + t * 9)) + lean * t,
      -.9 + h * (t * p.crown + p.seam * Math.sin(t * 3.14)),
      z + p.z * (radius + .06 * Math.sin(p.fracture + t * 7)),
    ]));
    for (let k = 1; k < rings.length; k++) {
      const tint = base.clone().lerp(sediment, .04 + .22 * k / layers.length + (k === 3 || k === 6 ? .14 : 0));
      for (let j = 0; j < n; j++) {
        const next = (j + 1) % n;
        const a = rings[k - 1][j], b = rings[k - 1][next], c = rings[k][next], d = rings[k][j];
        positions.push(...a, ...d, ...b, ...d, ...c, ...b);
        const sideTint = tint.clone().multiplyScalar(.83 + .23 * random());
        for (let i = 0; i < 6; i++) colors.push(sideTint.r, sideTint.g, sideTint.b);
      }
    }
    const top = rings[rings.length - 1];
    const tint = base.clone().lerp(sediment, .52);
    for (let j = 1; j < n - 1; j++) {
      positions.push(...top[0], ...top[j + 1], ...top[j]);
      for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
}

function foothills(site: DesertPlace) {
  const random = randomSource(site.seed * 17);
  const n = 99;
  const geometry = new PlaneGeometry(320, 65, n, 4);
  geometry.rotateX(-Math.PI / 2);
  const vertices = geometry.getAttribute("position");
  const ridge = Array.from({length: n + 1}, (_, i) =>
    2 + 11 * Math.abs(Math.sin(i * .121 + site.seed) * Math.sin(i * .053)) + 3.7 * random()
  );
  const dark = new Color(site.cloud).lerp(new Color(site.stone), .42);
  const light = new Color(site.brightSand);
  const colors: number[] = [];
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i <= n; i++) {
      const index = j * (n + 1) + i;
      const side = vertices.getX(index) + (random() - .5) * 3.5;
      const depth = 94 + vertices.getZ(index) + (random() - .5) * 4.5;
      const saddle = .42 + .58 * smooth(5, 28, Math.abs(side - 11));
      const height = [-2, .82, 1, .34, -.4][j] * ridge[i] * saddle * (site.landform === "erg" ? .48 : .8);
      vertices.setXYZ(index, Math.cos(site.yaw) * side - Math.sin(site.yaw) * depth,
        Math.max(-2, height) - 1, -Math.sin(site.yaw) * side - Math.cos(site.yaw) * depth);
      const tint = dark.clone().lerp(light, .12 + .25 * random());
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  // The ridge's local depth axis runs away from the camera, so its upward
  // faces have the opposite winding to the original horizontal plane.
  const indices = geometry.getIndex()!;
  for (let i = 0; i < indices.count; i += 3) {
    const b = indices.getX(i + 1);
    indices.setX(i + 1, indices.getX(i + 2));
    indices.setX(i + 2, b);
  }
  geometry.computeVertexNormals();
  return new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
}

function scree(site: DesertPlace) {
  const random = randomSource(site.seed * 137);
  const count = 260;
  const mesh = new InstancedMesh(new DodecahedronGeometry(1), new MeshStandardMaterial({ roughness: 1, flatShading: true }), count);
  const obj = new Object3D();
  const base = new Color(site.stone), light = new Color(site.brightSand);
  let clusterX = 0, clusterZ = 0, clusterSize = 1;
  for (let i = 0; i < count; i++) {
    if (i % 5 === 0) {
      clusterX = (random() - .5) * 70;
      clusterZ = -32 + random() * 56;
      clusterSize = .24 + random() ** 2 * .70;
    }
    let x = clusterX + (random() - .5) * 4;
    const z = clusterZ + (random() - .5) * 3.3;
    if (Math.abs(x) < 8.9 && Math.abs(z) < 6.2) x += x < 0 ? -9 : 9;
    const size = .042 + clusterSize * (i % 5 === 0 ? .9 : random() ** 2 * .54);
    obj.position.set(x, terrainHeight(x, z, site) + size * .14, z);
    obj.scale.set(size * (1.1 + random()), size * (.44 + .55 * random()), size);
    obj.rotation.set(random() * .28, random() * 6.28, random() * .24);
    obj.updateMatrix();
    mesh.setMatrixAt(i, obj.matrix);
    mesh.setColorAt(i, base.clone().lerp(light, random() * .66));
  }
  mesh.receiveShadow = mesh.castShadow = true;
  return mesh;
}

export function buildSurface(site: DesertPlace) {
  const group = new Group();
  group.add(dunes(site), foothills(site), mesaRidges(site), scree(site));
  return group;
}
