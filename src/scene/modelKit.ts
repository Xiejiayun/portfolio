import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Point = [number, number, number];

const colors = {
  chalk: 0xe7ca9e, cream: 0xf3dcaa, dust: 0xc49b70, clay: 0xad7754,
  umber: 0x684636, dark: 0x251f1b, iron: 0x5d5750, steel: 0x92948c,
  brass: 0xb19155, copper: 0xa96448, white: 0xe3d5b9, charcoal: 0x343b3c,
  blue: 0x3c7581, teal: 0x427d77, saffron: 0xd7a253, wine: 0x924e45,
  olive: 0x797645, glass: 0x31535b, lamp: 0xffb363, ice: 0x82ced0,
} as const;

export type Finish = keyof typeof colors;

function weathering() {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  let seed = 41;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grain = seed / 0x100000000;
      const scuff = Math.sin(x * 0.147 + y * 0.098) * Math.sin(y * 0.147 - x * 0.049);
      const value = Math.round(235 + grain * 15 + scuff * 4 - (grain > .963 ? 32 : 0));
      const i = (y * size + x) * 4;
      pixels[i] = pixels[i + 1] = pixels[i + 2] = value;
      pixels[i + 3] = 255;
    }
  }
  const texture = new T.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = T.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// Static scenic meshes are combined by finish, so rivets, shutters and fins share draw calls.
export class ModelKit {
  readonly root = new T.Group();
  private materials = new Map<Finish, T.MeshStandardMaterial>();
  private primitives = new Map<string, T.BufferGeometry>();
  private surface = weathering();

  group(parent: T.Group, x: number, y: number, z: number, yaw = 0) {
    const group = new T.Group();
    group.position.set(x, y, z);
    group.rotation.y = yaw;
    parent.add(group);
    return group;
  }

  private material(finish: Finish) {
    let material = this.materials.get(finish);
    if (!material) {
      const metallic = ["iron", "steel", "brass", "copper", "charcoal"].includes(finish);
      const luminous = finish === "lamp" || finish === "ice";
      material = new T.MeshStandardMaterial({
        color: colors[finish], roughness: finish === "glass" ? .26 : metallic ? .64 : .93,
        metalness: metallic || finish === "glass" ? .32 : .02,
        emissive: luminous ? colors[finish] : 0x000000, emissiveIntensity: luminous ? .5 : 0,
        map: this.surface, side: T.DoubleSide,
      });
      this.materials.set(finish, material);
    }
    return material;
  }

  private cached(key: string, create: () => T.BufferGeometry) {
    let geometry = this.primitives.get(key);
    if (!geometry) { geometry = create(); this.primitives.set(key, geometry); }
    return geometry;
  }

  mesh(parent: T.Group, geometry: T.BufferGeometry, finish: Finish, x: number, y: number, z: number) {
    const mesh = new T.Mesh(geometry, this.material(finish));
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  box(parent: T.Group, f: Finish, x: number, y: number, z: number, w: number, h: number, d: number, bevel = 0) {
    const geometry = bevel
      ? this.cached(`box-${w}-${h}-${d}-${bevel}`, () => new RoundedBoxGeometry(w, h, d, 1, bevel))
      : this.cached("cube", () => new T.BoxGeometry());
    const mesh = this.mesh(parent, geometry, f, x, y, z);
    if (!bevel) mesh.scale.set(w, h, d);
    return mesh;
  }

  cyl(parent: T.Group, f: Finish, x: number, y: number, z: number, top: number, bottom: number, height: number, segments = 20) {
    const geometry = this.cached(`c-${top}-${bottom}-${height}-${segments}`,
      () => new T.CylinderGeometry(top, bottom, height, segments));
    return this.mesh(parent, geometry, f, x, y, z);
  }

  ellipsoid(parent: T.Group, f: Finish, x: number, y: number, z: number, rx: number, ry: number, rz: number, dome = false) {
    const g = this.cached(dome ? "dome" : "sphere",
      () => new T.SphereGeometry(1, 40, dome ? 14 : 16, 0, Math.PI * 2, 0, dome ? Math.PI / 2 : Math.PI));
    const mesh = this.mesh(parent, g, f, x, y, z);
    mesh.scale.set(rx, ry, rz);
    return mesh;
  }

  ring(parent: T.Group, f: Finish, x: number, y: number, z: number, r: number, thickness: number, segments = 32) {
    return this.mesh(parent, this.cached(`r-${r}-${thickness}-${segments}`,
      () => new T.TorusGeometry(r, thickness, 6, segments)), f, x, y, z);
  }

  rod(parent: T.Group, f: Finish, from: Point, to: Point, radius: number, segments = 8) {
    const a = new T.Vector3(...from), b = new T.Vector3(...to);
    const delta = b.clone().sub(a);
    const length = delta.length();
    const m = this.cyl(parent, f, 0, 0, 0, 1, 1, 1, segments);
    m.position.copy(a).lerp(b, .5);
    m.scale.set(radius, length, radius);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
    return m;
  }

  hose(parent: T.Group, f: Finish, points: Point[], radius: number) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    return this.mesh(parent, new T.TubeGeometry(path, points.length * 5, radius, 6, false), f, 0, 0, 0);
  }

  extrude(parent: T.Group, f: Finish, polygon: number[][], depth: number, x: number, y: number, z: number, bevel = .04) {
    const shape = new T.Shape(polygon.map(([px, py]) => new T.Vector2(px, py)));
    return this.mesh(parent, new T.ExtrudeGeometry(shape, {
      depth, bevelEnabled: bevel > 0,
      bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 16
    }), f, x, y, z);
  }

  // Local facade lies in XY, with the entrance opening towards +Z.
  arch(parent: T.Group, x: number, y: number, z: number, w: number, h: number, depth: number, finish: Finish = "chalk", doorZ = .018) {
    const g = this.group(parent, x, y, z);
    const radius = w * .5, trim = w * .14, spring = h - radius;
    const shape = new T.Shape();
    shape.moveTo(-radius - trim, 0);
    shape.lineTo(-radius - trim, spring);
    shape.absarc(0, spring, radius + trim, Math.PI, 0, true);
    shape.lineTo(radius + trim, 0); shape.lineTo(radius, 0);
    shape.lineTo(radius, spring); shape.absarc(0, spring, radius, 0, Math.PI, false);
    shape.lineTo(-radius, 0); shape.closePath();
    this.mesh(g, new T.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelSize: .045, bevelThickness: .04,
      bevelSegments: 1, curveSegments: 18
    }), finish, 0, 0, 0);
    const door = new T.Shape();
    door.moveTo(-radius, 0); door.lineTo(-radius, spring); door.absarc(0, spring, radius, Math.PI, 0, true);
    door.lineTo(radius, 0); door.closePath();
    this.mesh(g, new T.ShapeGeometry(door), "dark", 0, 0, doorZ);
    this.box(g, "iron", 0, h * .33, doorZ + .019, .033, h * .64, .022);
    return g;
  }

  finish(name: string) {
    const byMaterial = new Map<T.Material, T.BufferGeometry[]>();
    const originals = new Set<T.BufferGeometry>();
    this.root.updateMatrixWorld(true);
    this.root.traverse(object => {
      if (!(object instanceof T.Mesh)) return;
      const source = object.geometry as T.BufferGeometry;
      originals.add(source);
      const geo = source.index ? source.toNonIndexed() : source.clone();
      geo.applyMatrix4(object.matrixWorld);
      const batch = byMaterial.get(object.material) ?? [];
      batch.push(geo);
      byMaterial.set(object.material, batch);
    });
    const output = new T.Group();
    output.name = name;
    for (const [material, geometries] of byMaterial) {
      const merged = mergeGeometries(geometries);
      if (!merged) throw Error("Incompatible landmark geometry");
      const mesh = new T.Mesh(merged, material);
      mesh.castShadow = mesh.receiveShadow = true;
      output.add(mesh);
      for (const geometry of geometries) geometry.dispose();
    }
    for (const geo of originals) geo.dispose();
    return output;
  }
}
