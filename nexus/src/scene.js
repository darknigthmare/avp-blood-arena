// Rendu : HDR, ciel et nuages volumétriques, météo, lumières, réflexions, post-traitement, résolution dynamique.
import * as T from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

export const QUALITY = {
  low: { name: 'Basse', scale: .7, shadow: 1024, msaa: 0, cloud: 14, cloudW: 512, mirror: 0, crowd: 700, drops: 2500, ao: 0, radius: 4, grass: .35 },
  medium: { name: 'Moyenne', scale: .85, shadow: 2048, msaa: 2, cloud: 24, cloudW: 768, mirror: .35, crowd: 1600, drops: 6000, ao: 6, radius: 5, grass: .7 },
  high: { name: 'Élevée', scale: 1, shadow: 2048, msaa: 4, cloud: 36, cloudW: 1024, mirror: .5, crowd: 2600, drops: 11000, ao: 10, radius: 6, grass: 1 },
  ultra: { name: 'Ultra', scale: 1.25, shadow: 4096, msaa: 4, cloud: 52, cloudW: 1536, mirror: .75, crowd: 3600, drops: 18000, ao: 16, radius: 8, grass: 1.3 },
};
export const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

/** Injecte grain, usure, humidité et relief procéduraux dans un matériau standard. */
export const wet = { value: 0 }, clock = { value: 0 }, snowy = { value: 0 };
export function surface(mat, { scale = 1, bump = .4, grime = .35, snow = 1, attr = false } = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uWet: wet, uSnow: snowy, uTime: clock });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${attr ? 'attribute vec4 surf;varying vec4 vSurf;' : ''}varying vec3 vOP,vWN,vWP;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvOP=position;${attr ? 'vSurf=surf;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wpS=vec4(transformed,1.);vec3 nS=objectNormal;
      #ifdef USE_INSTANCING\nwpS=instanceMatrix*wpS;nS=mat3(instanceMatrix)*nS;\n#endif\nvWP=(modelMatrix*wpS).xyz;vWN=normalize(mat3(modelMatrix)*nS);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uWet,uSnow,uTime;varying vec3 vOP,vWN,vWP;${attr ? 'varying vec4 vSurf;' : ''}${NOISE}
      float tri(vec3 p,vec3 n){n=pow(abs(n),vec3(4.));n/=n.x+n.y+n.z;return fbm(p.yz)*n.x+fbm(p.xz)*n.y+fbm(p.xy)*n.z;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat gr=tri(vOP*${(2.2 * scale).toFixed(2)},normalize(vWN)+.001);
      diffuseColor.rgb*=1.-${grime.toFixed(2)}*smoothstep(.42,.75,gr);diffuseColor.rgb*=mix(1.,.72,uWet);
      float sn=uSnow*${snow.toFixed(2)}*smoothstep(.45,.8,vWN.y+gr*.35-.1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.88,.95),sn);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=${attr ? 'vSurf.x' : 'roughness'};roughnessFactor=clamp(roughnessFactor+(gr-.5)*.45,.05,1.);roughnessFactor=mix(roughnessFactor,roughnessFactor*.38,uWet*(1.-sn));`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor=${attr ? 'vSurf.y' : 'metalness'};metalnessFactor*=1.-sn;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(gr),hy=dFdy(gr);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
      vec3 g=sign(dt)*(hx*r1+hy*r2);normal=normalize(max(abs(dt),1e-5)*normal-${(bump * .16).toFixed(3)}*g);}`)
      .replace('#include <emissivemap_fragment>', attr ? `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vSurf.z;
      {float f=1.-max(dot(normal,normalize(vViewPosition)),0.);totalEmissiveRadiance+=vSurf.w*pow(f,2.)*(.25+.2*cos(6.283*(f*1.4+vOP.y*.6+vec3(0.,.33,.67))));}` : '#include <emissivemap_fragment>');
  };
  mat.customProgramCacheKey = () => [scale, bump, grime, snow, attr].join();
  return mat;
}

const SKY = {
  rain: { cover: .82, dens: 1.1, dark: .5, sun: .18, fog: .011, wet: 1, wind: 3.5 }, storm: { cover: .95, dens: 1.5, dark: .72, sun: .1, fog: .012, wet: 1, wind: 7 },
  clear: { cover: .36, dens: .8, dark: 0, sun: 1, fog: .0028, wet: 0, wind: 1 }, snow: { cover: .6, dens: .8, dark: .12, sun: .55, fog: .008, wet: .1, wind: 1.6 },
  sand: { cover: .3, dens: .5, dark: .1, sun: .75, fog: .011, wet: 0, wind: 9 }, ember: { cover: .7, dens: 1.2, dark: .45, sun: .4, fog: .009, wet: 0, wind: 2 }, mist: { cover: .55, dens: .6, dark: .05, sun: .6, fog: .015, wet: .35, wind: .6 },
};
const mix = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

export class Stage {
  constructor(canvas, q = 'high') {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    if (!r.capabilities.isWebGL2) throw Error('WebGL2 requis');
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping; r.info.autoReset = false;
    this.q = { ...QUALITY[q], id: q }; this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(38, 1, .3, 1600);
    this.time = 0; this.hour = 12; this.flash = 0; this.dyn = 1; this.fps = 60; this.weather = 'clear'; this.shake = 0; this.opt = { shake: 1, flash: 1 };
    this.fog = this.scene.fog = new T.FogExp2(0x223344, .006);
    this.sun = new T.DirectionalLight(0xffffff, 3); this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, { left: -44, right: 44, top: 36, bottom: -36, near: 10, far: 220 }); this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .05;
    this.hemi = new T.HemisphereLight(0xffffff, 0x222222, 1); this.scene.add(this.sun, this.sun.target, this.hemi);
    this.lamps = [-1, 1].flatMap(x => [-1, 1].map(z => { const l = new T.SpotLight(0xffffff, 0, 110, .55, .6, 1.1); l.position.set(x * 33, 27, z * 25); l.target.position.set(x * 9, 0, z * 5); this.scene.add(l, l.target); return l; }));
    this.pts = Array.from({ length: 4 }, () => { const l = new T.PointLight(0xffffff, 0, 22, 1.8); l.life = 0; this.scene.add(l); return l; });
    this.sky(); this.particles(); this.post(); this.quality(q);
  }
  light(p, color, power = 60, life = .35) { const l = this.pts.reduce((a, b) => a.life < b.life ? a : b); l.position.copy(p); l.color.set(color); l.pow = power * (this.opt.flash ? 1 : .35); l.life = l.max = life; }

  // ---------- Ciel ----------
  sky() {
    const n = 48, d = new Uint8Array(n ** 3 * 2), g = (p, s) => { // bruit 3D tuilable, deux octaves de base
      const R = Array.from({ length: p ** 3 }, (_, i) => { const x = Math.sin((i + 1) * 12.9898 * s) * 43758.5453; return x - Math.floor(x); });
      return (x, y, z) => { const f = v => { const q = v * p, i = Math.floor(q), t = q - i; return [i % p, (i + 1) % p, t * t * (3 - 2 * t)]; }, [a, A, u] = f(x), [b, B, v] = f(y), [c, C, w] = f(z), h = (i, j, k) => R[i + p * (j + p * k)];
        return mix(mix(mix(h(a, b, c), h(A, b, c), u), mix(h(a, B, c), h(A, B, c), u), v), mix(mix(h(a, b, C), h(A, b, C), u), mix(h(a, B, C), h(A, B, C), u), v), w); };
    };
    const o = [g(4, 1), g(8, 2), g(16, 3), g(24, 4)]; let i = 0;
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = o.map(f => f(x / n, y / n, z / n)); d[i++] = 255 * (v[0] * .55 + v[1] * .3 + v[2] * .15); d[i++] = 255 * (v[2] * .55 + v[3] * .45); }
    const tex = new T.Data3DTexture(d, n, n, n); Object.assign(tex, { format: T.RGFormat, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, wrapR: T.RepeatWrapping, minFilter: T.LinearFilter, magFilter: T.LinearFilter, unpackAlignment: 1, needsUpdate: true });
    const U = this.U = { uSun: { value: new T.Vector3(0, 1, 0) }, uMoon: { value: new T.Vector3(.4, .55, -.7).normalize() }, uZen: { value: new T.Color() }, uHor: { value: new T.Color() }, uSunC: { value: new T.Color() }, uNight: { value: 0 }, uCover: { value: .5 }, uDens: { value: 1 }, uDark: { value: 0 },
      uT: clock, uNoise: { value: tex }, uA: { value: null }, uB: { value: null }, uMix: { value: 0 }, uAur: { value: 0 }, uFlash: { value: 0 }, uWind: { value: 1 }, uFogC: { value: new T.Color() }, uPlanet: { value: 1 } };
    const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.cloudMat = new T.ShaderMaterial({ uniforms: { ...U, uSteps: { value: 32 } }, vertexShader: vs, depthTest: false, fragmentShader: /* glsl */`precision highp sampler3D;
      varying vec2 vUv;uniform vec3 uSun,uMoon,uSunC,uZen,uHor;uniform float uNight,uCover,uDens,uDark,uT,uSteps,uWind;uniform sampler3D uNoise;
      float D(vec3 p){float h=(p.y-900.)/900.;if(h<0.||h>1.)return 0.;vec3 w=vec3(uT*9.*(.4+uWind*.25),0.,uT*3.);vec2 n=texture(uNoise,(p+w)/5200.).rg;vec2 m=texture(uNoise,(p+w*1.6)/1500.).rg;
        float s=n.r*.72+m.r*.28;float prof=smoothstep(0.,.18,h)*smoothstep(1.,.35,h);float c=smoothstep(1.-uCover*.72-.12,1.-uCover*.72+.2,s*prof+.12*prof);return max(0.,c-m.g*.32*(1.-c))*uDens;}
      void main(){float az=vUv.x*6.28318,el=vUv.y*1.5708;el=el*el/1.5708;vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));if(d.y<.012){gl_FragColor=vec4(0.,0.,0.,1.);return;}
        float a=900./d.y,b=min(1800./d.y,a+5200.),st=(b-a)/uSteps,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 L=uNight>.5?uMoon:uSun;vec3 lc=mix(uSunC*3.2,vec3(.10,.15,.26),uNight);
        vec3 amb=mix(uHor,uZen,.45)*.95+vec3(.01,.013,.02);float tr=1.;vec3 c=vec3(0.);float mu=dot(d,L),ph=mix(.35,1.,pow(max(mu,0.),6.))+1.6*pow(max(mu,0.),48.);
        for(float i=0.;i<uSteps;i++){vec3 p=d*(a+st*(i+j));float q=D(p);if(q>.004){float s=0.;for(float k=1.;k<4.5;k++)s+=D(p+L*k*k*38.)*k;float be=exp(-s*.75)*(1.-.6*exp(-q*5.));
          float h=clamp((p.y-900.)/900.,0.,1.);vec3 lit=(lc*be*ph*1.9+amb*(.35+.75*h))*mix(1.,.28,uDark);float al=1.-exp(-q*st*.0065);c+=tr*al*lit;tr*=1.-al;if(tr<.02)break;}}
        float f=smoothstep(.012,.16,d.y);gl_FragColor=vec4(c*f,mix(1.,tr,f));}` });
    this.cq = new FullScreenQuad(this.cloudMat);
    this.dome = new T.Mesh(new T.SphereGeometry(1, 32, 20), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: true, fog: false,
      vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: /* glsl */`
      varying vec3 vD;uniform vec3 uSun,uMoon,uZen,uHor,uSunC,uFogC;uniform float uNight,uT,uMix,uAur,uFlash,uPlanet,uCover;uniform sampler2D uA,uB;${NOISE}
      vec4 cl(sampler2D t,vec3 d){float e=sqrt(asin(clamp(d.y,0.,1.))*1.5708)/1.5708,u=atan(d.z,d.x)/6.28318;return textureLod(t,vec2(fract(u),clamp(e,.002,.998)),0.);}
      void main(){vec3 d=normalize(vD);float h=max(d.y,0.),mu=dot(d,uSun);vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,h),.55));
        c+=uSunC*(pow(max(mu,0.),6.)*.22+pow(max(mu,0.),90.)*.5)*(1.-uNight*.8);c+=uSunC*exp(-h*7.)*pow(max(dot(normalize(d.xz+1e-4),normalize(uSun.xz+1e-4)),0.),3.)*.35*(1.-uNight);
        vec3 sp=d*210.;vec2 g=vec2(atan(d.z,d.x)*90.,d.y*150.);float s=h21(floor(g));vec2 q=fract(g)-.5;float st=step(.985,s)*smoothstep(.28,0.,length(q))*(.5+.5*sin(uT*2.+s*900.));c+=uNight*st*vec3(.8,.9,1.1)*smoothstep(.02,.3,h)*1.6;
        c+=uNight*vec3(.09,.075,.13)*pow(fbm(d.xz/(abs(d.y)+.35)*2.4+3.),3.)*1.3;
        float m=dot(d,uMoon);float disc=smoothstep(.9993,.9995,m);c=mix(c,vec3(.95,.93,.86)*(.75+.5*fbm(d.xy*60.))*1.8,disc*uNight);c+=uNight*vec3(.2,.26,.4)*pow(max(m,0.),220.)*.8;
        if(uPlanet>.5){vec3 P=normalize(vec3(-.62,.42,.5));float k=dot(d,P),R=uPlanet>1.5?.8:.985;if(k>R){vec3 n=normalize(d/k*1.-P)*sqrt((1.-k)/(1.-R));vec3 N=normalize(n-P*sqrt(max(0.,1.-dot(n,n))));float li=max(dot(N,normalize(uSun+uMoon*uNight)),0.);
          float band=fbm(vec2(N.y*9.+fbm(N.xz*3.)*1.4,N.x*1.2));vec3 pc=mix(vec3(.52,.36,.3),vec3(.8,.67,.52),band);c=mix(c,c*.55+pc*(li*.9+.02),mix(.55,.95,uNight));}}
        if(uAur>0.){vec2 p=d.xz/(d.y+.25);float f=0.;for(float i=0.;i<4.;i++){float w=p.y*1.1+i*.55+fbm(vec2(p.x*1.1+uT*.03,i))*1.9;f+=exp(-abs(fract(w*.5)-.5)*13.)*(.5+.5*fbm(vec2(p.x*7.+uT*.25,i*4.)));}c+=uAur*uNight*f*smoothstep(.04,.4,h)*mix(vec3(.08,.9,.5),vec3(.45,.2,.95),h*1.3)*.42;}
        vec4 k=mix(cl(uA,d),cl(uB,d),uMix);c+=uSunC*smoothstep(.99955,.9998,mu)*22.*(1.-uNight);c=c*k.a+k.rgb;c+=uFlash*vec3(.6,.7,1.)*(.25+1.4*(1.-k.a));
        c=mix(uFogC,c,smoothstep(-.02,.14,d.y));gl_FragColor=vec4(c,1.);}` }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10; this.scene.add(this.dome);
  }
  /** Les nuages sont recalculés bande par bande, puis fondus : coût lissé sur plusieurs images. */
  clouds(all) {
    const N = 24, r = this.r, old = r.getRenderTarget(), auto = r.autoClear; r.autoClear = false;
    const strip = i => { const t = this.ct[this.ci]; t.scissorTest = true; t.scissor.set(Math.floor(i * t.width / N), 0, Math.ceil(t.width / N) + 1, t.height); r.setRenderTarget(t); this.cq.render(r); };
    if (all) { for (let i = 0; i < N; i++) strip(i); const t = this.ct[this.ci]; this.U.uA.value = this.U.uB.value = t.texture; this.ci = (this.ci + 1) % 3; this.cn = 0; this.U.uMix.value = 1; }
    else {
      strip(this.cn++); this.U.uMix.value = Math.min(1, this.cn / N);
      if (this.cn >= N) { this.U.uA.value = this.U.uB.value; this.U.uB.value = this.ct[this.ci].texture; this.U.uMix.value = 0; this.ci = (this.ci + 1) % 3; this.cn = 0; }
    }
    r.setRenderTarget(old); r.autoClear = auto;
  }
  bakeEnv() {
    const p = this.pmrem ||= new T.PMREMGenerator(this.r), s = this.envS ||= new T.Scene(); this.scene.remove(this.dome); s.add(this.dome);
    const t = p.fromScene(s, 0, .1, 10); this.scene.add(this.dome); this.scene.environment = t.texture; this.envT?.dispose(); this.envT = t;
  }
  setAtmosphere(a, weather, hour) {
    this.a = a; this.weather = weather; this.hour = hour; this.S = SKY[weather]; clock.value = this.time;
    wet.value = this.S.wet; snowy.value = weather === 'snow' ? 1 : 0; this.U.uAur.value = a.biome === 'ice' ? 1 : 0; this.U.uPlanet.value = a.biome === 'orbit' ? 2 : a.biome === 'cavern' ? 0 : 1; this.U.uCover.value = a.biome === 'cavern' ? 1 : this.S.cover; this.U.uDens.value = a.biome === 'orbit' ? 0 : a.biome === 'cavern' ? 2 : this.S.dens; // le vide n'a pas de nuages ; la voûte masque le ciel
    this.U.uWind.value = this.S.wind;
    this.daylight(); this.setParticles(); this.clouds(true); this.bakeEnv();
  }
  daylight() {
    const h = this.hour % 24, S = this.S, U = this.U, el = Math.sin((h - 6) / 12 * Math.PI), az = (h - 6) / 12 * Math.PI, day = sm(-.12, .28, el), dusk = Math.exp(-((el - .04) ** 2) * 22), night = 1 - sm(-.2, .06, el);
    U.uSun.value.set(Math.cos(az) * .8, el * .85, .52).normalize(); U.uNight.value = night; U.uDark.value = S.dark;
    const c = (o, a, b, d) => o.setRGB(...[0, 1, 2].map(i => (mix(b[i], a[i], day) + d[i] * dusk) * mix(1, .34, S.dark))), tint = new T.Color(this.a.fog);
    c(U.uZen.value, [.075, .2, .52], [.007, .012, .034], [.03, .02, .06]); c(U.uHor.value, [.42, .58, .8], [.026, .04, .078], [.62, .24, .07]);
    U.uHor.value.lerp(tint.clone().multiplyScalar(.12 + day * .95), S.fog > .007 ? .5 : .18);
    U.uSunC.value.setRGB(1, mix(.42, .93, sm(.02, .5, el)), mix(.16, .82, sm(.02, .55, el))).multiplyScalar(sm(-.09, .06, el) * mix(1, .25, S.dark));
    if (this.a.biome === 'cavern') { U.uZen.value.multiplyScalar(.2); U.uHor.value.multiplyScalar(.35); U.uSunC.value.multiplyScalar(.5); } if (this.a.biome === 'orbit') { U.uZen.value.multiplyScalar(.08); U.uHor.value.multiplyScalar(.12); }
    U.uFogC.value.copy(U.uHor.value).multiplyScalar(.95); this.fog.color.copy(U.uFogC.value); this.fog.density = S.fog * .62;
    const L = night > .6 ? U.uMoon.value : U.uSun.value; this.sun.position.copy(L).setY(Math.max(L.y, .22)).normalize().multiplyScalar(110);
    if (night > .6) { this.sun.color.setRGB(.5, .66, 1); this.sun.intensity = 1.25 * (1 - S.dark * .5); } else { this.sun.color.copy(U.uSunC.value).multiplyScalar(1 / Math.max(.05, U.uSunC.value.r)); this.sun.intensity = 4.6 * S.sun * sm(-.05, .14, el) + .15; }
    this.hemi.color.copy(U.uZen.value).lerp(U.uHor.value, .6).multiplyScalar(1.6); this.hemi.groundColor.set(this.a.land).multiplyScalar(.25 + day * .5); this.hb = .5 + .5 * night; this.hemi.intensity = this.hb;
    this.power = Math.max(sm(.35, .02, el), S.dark * 1.1); for (const l of this.lamps) l.intensity = 260 * this.power; this.scene.environmentIntensity = .85;
    this.expo = mix(1.15, .68, day) * mix(1, 1.2, S.dark);
  }

  // ---------- Particules météo (GPU, enroulées autour de la caméra) ----------
  particles() {
    const n = QUALITY.ultra.drops, p = new Float32Array(n * 6), k = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) p[i * 6 + j] = p[i * 6 + 3 + j] = Math.random(); k[i * 2 + 1] = 1; }
    const u = this.PU = { uT: clock, uC: { value: new T.Vector3() }, uWind: { value: new T.Vector3() }, uFall: { value: 20 }, uLen: { value: .5 }, uCol: { value: new T.Color() }, uA: { value: .4 }, uSize: { value: 3 }, uSwirl: { value: 0 }, uPx: { value: 1 } };
    const wrap = 'uniform float uT,uFall,uLen,uSwirl,uSize,uPx;uniform vec3 uC,uWind;const vec3 B=vec3(64.,34.,64.);vec3 W(vec3 s){vec3 v=vec3(uWind.x,-uFall,uWind.z)*(.75+.5*s.x);vec3 q=s*B+v*uT+uSwirl*vec3(sin(uT*.9+s.y*40.),sin(uT*.7+s.x*50.),cos(uT*.8+s.z*40.));return mod(q-uC+B*.5,B)-B*.5+uC;}';
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(p, 3)); lg.setAttribute('k', new T.BufferAttribute(k, 1));
    this.rain = new T.LineSegments(lg, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `${wrap}attribute float k;varying float a;void main(){vec3 q=W(position);vec3 dir=normalize(vec3(uWind.x,-uFall,uWind.z));q-=dir*k*uLen;a=(1.-k)*step(0.,q.y);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`, fragmentShader: 'uniform vec3 uCol;uniform float uA;varying float a;void main(){gl_FragColor=vec4(uCol,a*uA);}' }));
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(p.filter((_, i) => i % 6 < 3), 3));
    this.dust = new T.Points(pg, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `${wrap}varying float a;void main(){vec3 q=W(position);a=step(0.,q.y)*(.4+.6*fract(position.x*91.))*(uSwirl>2.5?pow(.5+.5*sin(uT*1.7+position.z*90.),4.):1.);vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uSize*(.5+position.y)*uPx/-m.z,1.,60.);}`, fragmentShader: 'uniform vec3 uCol;uniform float uA;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uCol,a*uA*smoothstep(.5,.05,d));}' }));
    for (const o of [this.rain, this.dust]) { o.frustumCulled = false; o.renderOrder = 20; this.scene.add(o); }
  }
  setParticles() {
    const w = this.weather, P = this.PU, n = this.q.drops, w3 = SKY[w].wind, set = (fall, len, col, a, size, swirl, k) => { P.uFall.value = fall; P.uLen.value = len; P.uCol.value.set(col); P.uA.value = a; P.uSize.value = size; P.uSwirl.value = swirl; P.uWind.value.set(w3 * 1.3, 0, w3 * .5); this.rain.geometry.setDrawRange(0, n * 2 * k); this.dust.geometry.setDrawRange(0, n * k); };
    this.rain.visible = w === 'rain' || w === 'storm'; this.dust.visible = !this.rain.visible;
    if (w === 'rain') set(27, .75, '#9db9d6', .3, 0, 0, .8); else if (w === 'storm') set(33, 1.05, '#b2cbe6', .36, 0, 0, 1);
    else if (w === 'snow') set(2.1, 0, '#e6f1ff', .85, .13, 1.1, .8); else if (w === 'sand') set(.5, 0, '#c79a63', .22, .22, .7, .9); else if (w === 'ember') set(-1.5, 0, '#ff7a26', 2.6, .085, 1.5, .1);
    else if (w === 'mist') set(.05, 0, '#d6ff7a', 2.4, .11, 3, .035); else set(.12, 0, '#fff0d0', .25, .05, 1, .08);
  }

  // ---------- Post-traitement ----------
  post() {
    this.bloom = new UnrealBloomPass(new T.Vector2(256, 256), .3, .5, 1.25);
    const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.optics = new FullScreenQuad(new T.ShaderMaterial({ defines: { AO: 10 }, uniforms: { t: { value: null }, d: { value: null }, uP: { value: new T.Matrix4() }, uI: { value: new T.Matrix4() }, uS: { value: new T.Vector3() }, uSC: this.U.uSunC, uR: { value: new T.Vector2() } }, vertexShader: vs, depthTest: false, fragmentShader: /* glsl */`
      varying vec2 vUv;uniform sampler2D t,d;uniform mat4 uP,uI;uniform vec3 uS,uSC;uniform vec2 uR;
      vec3 vp(vec2 u){vec4 p=uI*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);return p.xyz/p.w;}
      void main(){vec3 c=texture2D(t,vUv).rgb;float z=texture2D(d,vUv).r;float n=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      #if AO>0
      if(z<.9999){vec3 p=vp(vUv),N=normalize(cross(dFdx(p),dFdy(p)));float o=0.,r=.9;for(int i=0;i<AO;i++){float a=(float(i)+n)*2.39996,q=sqrt((float(i)+.5)/float(AO));vec2 u=vUv+vec2(cos(a),sin(a))*q*r*vec2(uP[0][0],uP[1][1])*.5/-p.z;vec3 v=vp(u)-p;float l=length(v);o+=max(0.,dot(N,v/(l+1e-4))-.12)*smoothstep(r*1.6,0.,l);}c*=1.-min(.72,o*1.9/float(AO));}
      #endif
      if(uS.z>0.){vec2 s=(uS.xy-vUv)/20.;vec2 u=vUv+s*n;float a=0.;for(int i=0;i<20;i++){a+=step(.9999,texture2D(d,u).r)*min(1.,dot(texture2D(t,u).rgb,vec3(.33))*.35);u+=s;}c+=uSC*a/20.*uS.z*.3*smoothstep(1.1,0.,length(uS.xy-vUv));}
      gl_FragColor=vec4(c,1.);}` }));
    this.final = new FullScreenQuad(new T.ShaderMaterial({ uniforms: { t: { value: null }, uE: { value: 1 }, uT: clock, uV: { value: 0 }, uHit: { value: 0 }, uR: { value: new T.Vector2(1, 1) } }, vertexShader: vs, depthTest: false, fragmentShader: /* glsl */`
      varying vec2 vUv;uniform sampler2D t;uniform float uE,uT,uHit;uniform vec2 uR;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
      void main(){vec2 q=vUv-.5;float r=dot(q,q);vec2 o=q*r*(.006+uHit*.03);vec3 c=vec3(texture2D(t,vUv+o).r,texture2D(t,vUv).g,texture2D(t,vUv-o).b);
      vec2 px=1./uR;vec3 bl=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb)*.25;c=max(vec3(0.),c+clamp(c-bl,-.3,.3)*.35);
      c=aces(c*uE*1.25);c=mix(c,c*c*(3.-2.*c),.22);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.12);c*=1.-r*.75;c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(vUv+fract(uT))-.5)*.022;gl_FragColor=vec4(c,1.);}` }));
  }
  quality(id) {
    this.q = { ...QUALITY[id], id }; const q = this.q; this.sun.shadow.mapSize.set(q.shadow, q.shadow); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null;
    this.cloudMat.uniforms.uSteps.value = q.cloud; this.ct?.forEach(t => t.dispose()); this.ci = this.cn = 0;
    this.ct = [0, 1, 2].map(() => new T.WebGLRenderTarget(q.cloudW, q.cloudW * .375 | 0, { type: T.HalfFloatType, depthBuffer: false, wrapS: T.RepeatWrapping }));
    this.optics.material.defines.AO = q.ao; this.optics.material.needsUpdate = true; this.dyn = 1; this.size(); if (this.a) { this.setParticles(); this.clouds(true); }
  }
  size() {
    const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio, 2) * this.q.scale * this.dyn, W = Math.max(2, w * k | 0), H = Math.max(2, h * k | 0);
    this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.rt?.dispose(); this.rt2?.dispose(); this.rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: this.q.msaa, depthTexture: new T.DepthTexture(W, H) }); this.rt2 = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthBuffer: false });
    this.bloom.setSize(W, H); this.final.material.uniforms.uR.value.set(W, H); this.PU.uPx.value = H * 1.4;
    this.mirror?.dispose(); this.mirror = this.q.mirror ? new T.WebGLRenderTarget(Math.max(2, W * this.q.mirror | 0), Math.max(2, H * this.q.mirror | 0), { type: T.HalfFloatType }) : null; if (this.floorU) this.floorU.uMir.value = this.mirror?.texture || null;
  }
  reflect() { // réflexion planaire du sol mouillé ou verglacé
    if (!this.mirror || !this.floorU || this.floorU.uGloss.value < .05) return;
    const c = this.cam, m = this.mc ||= new T.PerspectiveCamera(); m.copy(c, false); m.matrixAutoUpdate = false; const R = new T.Matrix4().makeScale(1, -1, 1);
    m.matrixWorld.copy(R).multiply(c.matrixWorld).multiply(R); m.matrixWorldInverse.copy(m.matrixWorld).invert(); m.matrixWorldAutoUpdate = false; m.projectionMatrix.copy(c.projectionMatrix); m.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    const hide = this.noMirror?.filter(o => o.visible) || []; hide.forEach(o => { o.visible = false; }); const sh = this.r.shadowMap.autoUpdate; this.r.shadowMap.autoUpdate = false;
    this.r.setRenderTarget(this.mirror); this.r.clear(); this.r.render(this.scene, m); this.r.shadowMap.autoUpdate = sh; hide.forEach(o => { o.visible = true; });
  }
  bolt() { // éclair ramifié
    const pts = [], a = Math.random() * 6.28, d = 130 + Math.random() * 160; let p = new T.Vector3(Math.cos(a) * d, 120, Math.sin(a) * d);
    const go = (p, n, s) => { for (let i = 0; i < n && p.y > 0; i++) { const q = p.clone().add(new T.Vector3((Math.random() - .5) * s, -120 / 16, (Math.random() - .5) * s)); pts.push(p, q); if (Math.random() < .2 && n > 6) go(q, 5, s * 1.6); p = q; } }; go(p, 17, 12);
    this.boltM?.geometry.dispose(); this.boltM ||= this.scene.add(new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: new T.Color(6, 7, 10), transparent: true, fog: false }))) && this.scene.children.at(-1);
    this.boltM.geometry = new T.BufferGeometry().setFromPoints(pts); this.boltM.visible = true; this.flash = 1; this.onThunder?.(d);
  }
  frame(dt) {
    this.time += dt * (this.tempo ?? 1); clock.value = this.time; const r = this.r, c = this.cam; r.info.reset();
    this.hour += dt * .006; if ((this.dl = (this.dl || 0) + dt) > .5) { this.dl = 0; this.daylight(); }
    if (this.weather === 'storm' && this.opt.flash && Math.random() < dt * .1) this.bolt();
    this.flash = Math.max(0, this.flash - dt * 2.6); const f = this.flash * (Math.sin(this.time * 70) > -.3 ? 1 : .3); this.U.uFlash.value = f * 1.3; this.hemi.intensity = this.hb + f * 5; if (this.boltM) this.boltM.visible = f > .25;
    for (const l of this.pts) { l.life = Math.max(0, l.life - dt); l.intensity = l.life ? l.pow * (l.life / l.max) ** 2 : 0; }
    this.shake = Math.max(0, this.shake - dt * 2.4); const k = this.shake ** 2 * this.opt.shake * .5; const sx = Math.sin(this.time * 61) * k, sy = Math.sin(this.time * 73 + 1) * k; c.position.x += sx; c.position.y += sy; c.updateMatrixWorld();
    this.PU.uC.value.copy(c.position).add(c.getWorldDirection(new T.Vector3()).multiplyScalar(24));
    this.clouds(); this.reflect(); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, c);
    const o = this.optics.material.uniforms, s = this.U.uSun.value.clone().multiplyScalar(500).add(c.position).project(c); o.t.value = this.rt.texture; o.d.value = this.rt.depthTexture; o.uP.value.copy(c.projectionMatrix); o.uI.value.copy(c.projectionMatrixInverse); o.uS.value.set(s.x * .5 + .5, s.y * .5 + .5, s.z < 1 && Math.abs(s.x) < 1.6 && Math.abs(s.y) < 1.6 ? 1 - this.U.uNight.value : 0);
    r.setRenderTarget(this.rt2); this.optics.render(r); this.bloom.render(r, null, this.rt2, dt, false);
    const F = this.final.material.uniforms; F.t.value = this.rt2.texture; F.uE.value = this.expo; F.uHit.value = this.shake; r.setRenderTarget(null); this.final.render(r);
    c.position.x -= sx; c.position.y -= sy;
  }
  adapt(dt) { // résolution dynamique
    this.fps += (1 / Math.max(dt, .001) - this.fps) * .05; if ((this.ad = (this.ad || 0) + dt) < 2.5) return; this.ad = 0;
    const d = this.fps < 42 ? this.dyn - .12 : this.fps > 57 ? this.dyn + .06 : this.dyn, n = Math.min(1, Math.max(.45, d)); if (Math.abs(n - this.dyn) > .03) { this.dyn = n; this.size(); }
  }
}
