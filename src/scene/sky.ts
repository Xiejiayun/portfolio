import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import type { DesertPlace } from "./surface";

const fragmentShader = `
  uniform vec3 zenith, horizon, cloudColor, sunA, sunB;
  uniform float seed;
  varying vec3 direction;

  float hash(vec2 p) {
    p = fract(p * vec2(.1031, .11369));
    p += dot(p, p.yx + 19.19);
    return fract((p.x + p.y) * p.x);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
               mix(hash(i + vec2(0,1)), hash(i + vec2(1)), f.x), f.y);
  }
  float turbulence(vec2 p) {
    return .55*noise(p) + .28*noise(p*2.08+7.3) + .13*noise(p*4.25-2.6) + .04*noise(p*8.46);
  }
  void main() {
    vec3 dir = normalize(direction);
    float h = max(0.0, dir.y);
    vec3 sky = mix(horizon, zenith, 1.0-exp(-8.8*h));
    float a = length(dir-sunA), b = length(dir-sunB);
    sky += vec3(.24,.114,.044)*exp(-a*4.) + vec3(.18,.044,.022)*exp(-b*6.);

    // Thin banks stretch along the horizon with broken edges at different altitudes.
    float azimuth = atan(dir.x, -dir.z);
    vec2 uv = vec2(azimuth*2.6 + seed*.17, dir.y*12.0);
    uv.y += .40*sin(uv.x*1.7 + seed) + .32*noise(uv*1.6);
    float n = turbulence(uv*vec2(1.7,2.1));
    float width = smoothstep(.49, .72, n) * smoothstep(.005, .075, h);
    float filaments = turbulence(uv*vec2(3.1,7.8)+8.41);
    float density = width*(.37 + .80*filaments);
    vec3 litCloud = mix(cloudColor, horizon, .16+.36*(1.-n));
    sky = mix(sky, litCloud, density);
    sky += vec3(.22,.115,.063)*width*smoothstep(.55,.79,filaments);

    float coronaA = exp(-a*29.), coronaB = exp(-b*36.);
    sky += vec3(.75,.39,.11)*coronaA + vec3(.80,.18,.04)*coronaB;
    float edgeA = max(fwidth(a), .0002), edgeB = max(fwidth(b), .0002);
    float discA = 1.-smoothstep(.021-edgeA,.021+edgeA,a);
    float discB = 1.-smoothstep(.0145-edgeB,.0145+edgeB,b);
    sky = mix(sky, vec3(1.,.945,.717), discA*(1.-.13*density));
    sky = mix(sky, vec3(1.,.448,.175), discB*(1.-.17*density));
    sky += (hash(gl_FragCoord.xy)-.5) * .0028;
    gl_FragColor = vec4(sky, 1.);
    #include <colorspace_fragment>
  }
`;

export function buildSky(site: DesertPlace) {
  const material = new ShaderMaterial({
    side: BackSide, depthWrite: false, depthTest: false, toneMapped: false,
    uniforms: {
      zenith: { value: new Color(site.upperSky) }, horizon: { value: new Color(site.horizon) },
      cloudColor: { value: new Color(site.cloud) }, seed: { value: site.seed },
      sunA: { value: new Vector3() }, sunB: { value: new Vector3() },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader,
  });
  const sky = new Mesh(new SphereGeometry(175, 36, 20), material);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  return sky;
}

export function positionSuns(sky: ReturnType<typeof buildSky>, site: DesertPlace, aspect: number) {
  const scale = Math.min(1, aspect);
  const lead = site.seed === 81 ? .170 : .097 + (site.seed % 7) * .006;
  const set = (sun: Vector3, offset: number, elevation: number) => sun.set(
    -Math.sin(site.yaw) + offset * scale * Math.cos(site.yaw), elevation,
    -Math.cos(site.yaw) - offset * scale * Math.sin(site.yaw),
  ).normalize();
  set(sky.material.uniforms.sunA.value, lead, site.sunHeight);
  set(sky.material.uniforms.sunB.value, lead + .083, site.sunHeight - .048);
}
