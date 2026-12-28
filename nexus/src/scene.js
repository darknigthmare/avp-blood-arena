// Rendu : HDR, ciel et nuages volumétriques, météo, lumières, réflexions, post-traitement, résolution dynamique.
import * as T from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { bake, maps, albedo, SAMPLE } from './maps.js';
import { TEX, TEXGLSL } from './library.js';

export const QUALITY = {
  low: { name: 'Basse', scale: .7, shadow: 1024, msaa: 0, cloud: 14, cloudW: 512, mirror: 0, crowd: 700, drops: 2500, ao: 0, radius: 4, grass: .35, fog: 0, tex: 256, soft: 0, spot: 0 },
  medium: { name: 'Moyenne', scale: .85, shadow: 2048, msaa: 2, cloud: 24, cloudW: 768, mirror: .35, crowd: 1600, drops: 6000, ao: 6, radius: 5, grass: .7, fog: 10, tex: 512, soft: 1, spot: 0 },
  high: { name: 'Élevée', scale: 1, shadow: 2048, msaa: 4, cloud: 36, cloudW: 1024, mirror: .5, crowd: 2600, drops: 11000, ao: 10, radius: 6, grass: 1, fog: 16, tex: 1024, soft: 1, spot: 2 },
  ultra: { name: 'Ultra', scale: 1.25, shadow: 4096, msaa: 4, cloud: 52, cloudW: 1536, mirror: .75, crowd: 3600, drops: 18000, ao: 16, radius: 8, grass: 1.3, fog: 26, tex: 1024, soft: 1, spot: 4 },
};
export const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

/** Micro-relief des personnages, par matière (KIND de sculpt.js) : hD hauteur en mètres, tC teinte, rD rugosité, mD métal. */
const KINDS = /* glsl */`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float v3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h31(i),h31(i+e.yxx),f.x),mix(h31(i+e.xyx),h31(i+e.yyx),f.x),f.y),mix(mix(h31(i+e.xxy),h31(i+e.yxy),f.x),mix(h31(i+e.xyy),h31(i+1.),f.x),f.y),f.z);}
vec2 cel(vec3 p){vec3 i=floor(p-.5);float a=9.,b=9.;for(int k=0;k<8;k++){vec3 q=i+vec3(k&1,k>>1&1,k>>2);float d=distance(p,q+.2+.6*vec3(h31(q),h31(q+17.),h31(q+41.)));if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b);}
void kinds(int K,vec3 p,vec3 n,float cv,float px,inout vec3 c,inout float hD,inout float rD,inout float mD,inout float al){
  float f1=1.-smoothstep(.0012,.004,px),f2=1.-smoothstep(.004,.014,px),lo=v3(p*9.),md=v3(p*31.);
  if(K==1){float ow=vLay>.5?.25:1.;c*=mix(vec3(1.),mix(vec3(.9,.84,.8),vec3(1.08,.98,.95),lo),ow);c=mix(c,c*vec3(1.12,.86,.8),smoothstep(.55,.8,md)*.45*ow);float g=v3(p*420.);hD=(g-.5)*.0005*f1;rD=(g-.5)*.15*f1+(lo-.5)*.12;}
  else if(K==2){vec2 v=cel(p*vec3(26.,19.,26.)),s=cel(p*vec3(150.,190.,150.));float sp=smoothstep(.42,.24,v.x+(md-.5)*.28)*smoothstep(.3,.62,lo+n.z*-.18+.12);c*=mix(vec3(1.12,1.06,.95),vec3(.3,.27,.24),sp*.82);float e=smoothstep(.02,.22,s.y-s.x);c*=mix(1.,.86+.17*e,f2);hD=e*.0006*f2;rD=-.12*e*f2+(lo-.5)*.16;}
  else if(K==3||K==10){float s=v3(p*vec3(130.,24.,60.)),t=v3(p*vec3(38.,90.,38.));float g=abs(s-.5)*2.;c*=.62+.55*g+.25*(t-.5);c=mix(c,c*vec3(.9,1.08,1.12),lo);hD=(g*.002+t*.0014)*f2*(K==10?1.7:1.);rD=(.5-g)*.24+(md-.5)*.12;}
  else if(K==4||K==7){if(K==7){float a=v3(p*vec3(11.,14.,11.)+3.),b=v3(p*vec3(17.,21.,17.)+9.),d=v3(p*vec3(24.,30.,24.)+21.);vec3 o=c;float wv=(md-.5)*.34+(v3(p*70.)-.5)*.16;a+=wv;b-=wv;d+=wv;c=o*1.08;c=mix(c,o*vec3(1.5,1.32,1.02),smoothstep(.5,.53,a));c=mix(c,o*vec3(.62,.68,.6),smoothstep(.55,.58,b));c=mix(c,o*vec3(.26,.27,.27),smoothstep(.65,.68,d));}
    vec3 q=p*900.;float w=(abs(n.y)>.7?sin(q.x)*sin(q.z):sin(q.y)*sin(abs(n.x)>.7?q.z:q.x));hD=w*.0003*f1;c*=1.+w*.1*f1+(lo-.5)*.24;rD=(md-.5)*.08;}
  else if(K==5){float s=v3(p*vec3(300.,16.,300.)),t=v3(p*vec3(20.,260.,26.));float g=smoothstep(.72,.86,max(s,t));float ed=smoothstep(18.,70.,cv);c*=.78+.4*md;c=mix(c,c*1.6+.05,ed*.7);c=mix(c,vec3(.16,.12,.09)*c*3.,smoothstep(.58,.82,lo)*.4*(1.-ed));hD=-g*.0004*f1;rD=(md-.5)*.3+g*.12*f1-ed*.12;}
  else if(K==6){float ch=smoothstep(.0,.08,v3(p*96.)*.62+md*.38+smoothstep(14.,60.,cv)*.24-.81);c*=.86+.28*lo;c=mix(c,vec3(.24,.24,.22),ch*.8);mD=ch*.85;rD=(md-.5)*.2-ch*.15;hD=-ch*.0008*f2;c*=1.-.3*smoothstep(.55,.85,v3(p*vec3(26.,7.,26.)));}
  else if(K==8){vec2 v=cel(p*170.);float e=smoothstep(.0,.2,v.y-v.x);c*=mix(1.,.7+.36*e,f1)*(.8+.4*lo);c=mix(c,c*1.7+.012,smoothstep(16.,60.,cv)*.45);hD=e*.0006*f1;rD=(md-.5)*.24;}
  else if(K==9){float y=p.y*46.;vec2 q=abs(fract(vec2(vSurf.w+y*.5,vSurf.w-y*.5))-.5);float d=min(q.x,q.y),w=fwidth(y)*.6;al=w>.5?1.:1.-smoothstep(.13,.13+max(w,.02),.5-max(q.x,q.y));hD=.0;c*=.8+.5*md;}
  else if(K==11){float cr=smoothstep(.47,.5,v3(p*vec3(60.,30.,60.)))*smoothstep(.53,.5,v3(p*vec3(60.,30.,60.)));c*=mix(vec3(.72,.6,.45),vec3(1.08),smoothstep(.2,.7,lo*.6+md*.4));c*=1.-.35*cr*f2;hD=(md-.5)*.0014*f2-cr*.0006*f2;rD=(md-.5)*.2;}
  else if(K==12){float s=v3(p*vec3(420.,40.,90.));c*=.55+.9*s;hD=s*.0009*f2;rD=(s-.5)*.3;}
}`;
/** Ombres directionnelles douces : la pénombre s'élargit avec la distance entre l'objet et son ombre. Le rayon > 1.5 active la recherche. */
{ const S = T.ShaderChunk, a = S.shadowmap_pars_fragment, i = a.indexOf('vec2 radius = shadowRadius * texelSize;'), j = a.indexOf(') * 0.2;', i); if (i < 0 || j < 0) throw Error('Ombres : version de Three.js inattendue'); S.shadowmap_pars_fragment = a.slice(0, i) + /* glsl */`float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2; float R = shadowRadius * texelSize.x;
				if ( shadowRadius > 1.5 ) { float hit = 0., far = 0.;
					for ( int i = 0; i < 6; i ++ ) { vec2 o = vogelDiskSample( i, 6, phi ) * .0065; hit += 1. - texture( shadowMap, vec3( shadowCoord.xy + o, shadowCoord.z ) ); far += 1. - texture( shadowMap, vec3( shadowCoord.xy + o, shadowCoord.z - ( float( i ) + .5 ) * .0085 ) ); }
					R = mix( .00045, .0075, hit > 0. ? clamp( far / hit, 0., 1. ) : 0. ); shadow = 0.;
					for ( int i = 0; i < 14; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 14, phi ) * R, shadowCoord.z ) ); shadow /= 14.;
				} else { shadow = 0.; for ( int i = 0; i < 5; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 5, phi ) * R, shadowCoord.z ) ); shadow *= .2; }` + a.slice(j + 8); }
/** Caustiques : lumière refocalisée par l'eau, projetée sur le sol et le bas des décors. xyz = teinte, w = force. */
export const caus = { value: new T.Vector4(.5, .9, 1, 0) }, rim = { value: new T.Color() }, wallL = { value: 0 }, landL = { value: 4 };
export const CAUS = /* glsl */`uniform vec4 uCaus;float caustic(vec2 u,float t){vec2 p=mod(u*.9,6.28318)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c=1.17-pow(c/4.,1.4);return min(3.,pow(abs(c),8.)*1.6);}`;
/** Diffusion sous la surface (peau, chitine, os) : la lumière contourne le terminateur et traverse les bords fins. */
const SSS = /* glsl */`vec4 sssK=vec4(0.);void RE_Skin(const in IncidentLight l,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 cn,const in PhysicalMaterial m,inout ReflectedLight o){RE_Direct_Physical(l,p,n,v,cn,m,o);if(sssK.w>0.){float nl=dot(n,l.direction),w=max(0.,(nl+.5)/1.5);w=max(0.,w*w-max(nl,0.));float b=pow(saturate(dot(v,-normalize(l.direction+n*.4))),5.)*pow(1.-saturate(dot(n,v)),1.5);o.directDiffuse+=l.color*m.diffuseColor*RECIPROCAL_PI*sssK.xyz*sssK.w*(w*1.5+b*2.5);}}
#undef RE_Direct
#define RE_Direct RE_Skin
vec4 sssOf(int K){return K==1?vec4(1.,.3,.16,1.):K==2?vec4(1.,.5,.22,.7):K==3||K==10?vec4(.35,.6,.55,.4):K==11?vec4(1.,.75,.5,.6):vec4(0.);}`;
/** Injecte grain, usure, humidité et relief procéduraux dans un matériau standard. */
export const wet = { value: 0 }, clock = { value: 0 }, snowy = { value: 0 };
export function surface(mat, { scale = 1, bump = .4, grime = .35, snow = 1, attr = false, kinds = false, land = false } = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uWet: wet, uSnow: snowy, uTime: clock, uCaus: caus, uRim: rim, uMaps: maps, uAlb: albedo, uLay: land ? landL : wallL }, kinds && { uTexA: TEX.uA, uTexN: TEX.uN });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${attr ? 'attribute vec4 surf;varying vec4 vSurf;' : ''}${kinds ? 'attribute float kind;attribute vec4 tuv;flat varying int vKind;varying vec3 vTuv;flat varying float vLay;' : ''}varying vec3 vOP,vWN,vWP,vON;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvOP=position;vON=normal;${attr ? 'vSurf=surf;' : ''}${kinds ? 'vKind=int(kind+.5);vTuv=tuv.xyw;vLay=tuv.z;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wpS=vec4(transformed,1.);vec3 nS=objectNormal;
      #ifdef USE_INSTANCING\nwpS=instanceMatrix*wpS;nS=mat3(instanceMatrix)*nS;\n#endif\nvWP=(modelMatrix*wpS).xyz;vWN=normalize(mat3(modelMatrix)*nS);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uWet,uSnow,uTime,uLay;uniform vec3 uRim;varying vec3 vOP,vWN,vWP,vON;${attr ? 'varying vec4 vSurf;' : ''}${kinds ? 'flat varying int vKind;' : ''}${NOISE}${CAUS}${kinds ? TEXGLSL + KINDS : `uniform mat3 normalMatrix;${SAMPLE}`}
      float tri(vec3 p,vec3 n){return fbm(p.xz+p.y*vec2(.73,.61));}`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${kinds ? SSS : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat aoM=1.,mH=.5,rBase=${attr ? 'vSurf.x' : 'roughness'};vec4 mT=vec4(0.);float gr=tri(vOP*${(2.2 * scale).toFixed(2)},normalize(${kinds ? 'vON' : 'vWN'})+.001),hD=0.,rD=0.,mD=0.;
      ${kinds ? 'float px=length(fwidth(vOP)),aD=1.;kinds(vKind,vOP,normalize(vON),length(fwidth(normalize(vON)))/max(px,1e-5),px,diffuseColor.rgb,hD,rD,mD,aD);if(aD<.5)discard;sssK=sssOf(vKind);vec2 tN=vec2(0.);{vec3 q=vec3(vTuv.xy,max(vLay-1.,0.));vec4 A=texture(uTexA,q),N=texture(uTexN,q);if(vLay>.5){if(A.a<.4)discard;diffuseColor.rgb*=pow(A.rgb,vec3(2.2))*2.;tN=(N.xy*2.-1.)*vec2(1.,1.);aoM*=N.b;}aoM*=vTuv.z;diffuseColor.rgb*=.5+.5*vTuv.z;}' : `{float lay=${attr ? 'floor(vSurf.x*.5+.001)' : '0.'};rBase-=lay*2.;float L=lay>.5?lay-1.:${attr ? 'vSurf.y>.25?(rBase<.42?3.:2.):uLay' : land ? 'uLay' : 'metalness>.25?2.:uLay'};mT=mapT(${land ? 'vWP*.125' : 'vOP*.42'},normalize(vON)+1e-4,L,mH);${attr ? 'mT=mix(mT,vec4(0.,0.,0.,1.),step(.01,vSurf.z)*.85);mH=mix(mH,.6,step(.01,vSurf.z));' : ''}aoM=mT.w;if(uAlb>0.){vec4 al=mapA(${land ? 'vWP*.125' : 'vOP*.42'},normalize(vON)+1e-4,L);float k=${attr ? '.8*step(vSurf.z,.01)' : '.8'};diffuseColor.rgb*=mix(vec3(1.),al.rgb,k);rD+=al.a*.3*k;}diffuseColor.rgb*=(.62+.7*mH)*mix(.45,1.,aoM);rD+=(.55-mH)*.35;}`}
      diffuseColor.rgb*=1.-${grime.toFixed(2)}*smoothstep(.42,.75,gr);diffuseColor.rgb*=mix(1.,.72,uWet);
      float sn=uSnow*${snow.toFixed(2)}*smoothstep(.45,.8,vWN.y+gr*.35-.1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.56,.63),sn);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=rBase;roughnessFactor=clamp(roughnessFactor+(gr-.5)*${kinds ? '.2' : '.45'}+rD,.05,1.);roughnessFactor=mix(roughnessFactor,roughnessFactor*${kinds ? '.66' : '.38'},uWet*(1.-sn));`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor=${attr ? 'vSurf.y' : 'metalness'};metalnessFactor=max(metalnessFactor,mD)*(1.-sn);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${kinds ? 'if(vLay>.5){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec2 s=dFdx(vTuv.xy),t=dFdy(vTuv.xy);vec3 p1=cross(b,normal),p0=cross(normal,a),Tn=p1*s.x+p0*t.x,Bn=p1*s.y+p0*t.y;float k=max(dot(Tn,Tn),dot(Bn,Bn));k=k>0.?inversesqrt(k):0.;normal=normalize((Tn*tN.x+Bn*tN.y)*k*faceDirection+normal);}' : ''}{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hh=gr*${(bump * (kinds ? .03 : .16)).toFixed(3)}+hD,hx=dFdx(hh),hy=dFdy(hh);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
      vec3 g=sign(dt)*(hx*r1+hy*r2);normal=normalize(max(abs(dt),1e-5)*normal-g);${kinds ? '' : `normal=normalize(normal+normalMatrix*mT.xyz*${land ? '1.6*exp(-length(vViewPosition)*.012)' : '1.15'});`}}`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n{vec3 dn=fwidth(normal);material.roughness=min(1.,sqrt(material.roughness*material.roughness+min(.35,dot(dn,dn)*.7)));}')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.directSpecular/=1.+reflectedLight.directSpecular*${kinds ? '.35' : '1.4'};reflectedLight.indirectDiffuse*=aoM;reflectedLight.indirectSpecular*=aoM;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {float f=1.-max(dot(normal,normalize(vViewPosition)),0.);${attr ? `totalEmissiveRadiance+=vColor.rgb*vSurf.z;totalEmissiveRadiance+=${kinds ? '(vKind==9?0.:vSurf.w)' : 'vSurf.w'}*pow(f,2.)*(.25+.2*cos(6.283*(f*1.4+vOP.y*.6+vec3(0.,.33,.67))));` : ''}
      ${kinds ? 'totalEmissiveRadiance+=uRim*pow(f,3.5)*(.35+.65*smoothstep(-.4,.7,vWN.y))*(.25+diffuseColor.rgb*2.2);' : ''}
      if(uCaus.w>.01&&vWP.y<9.)totalEmissiveRadiance+=(diffuseColor.rgb+.04)*uCaus.rgb*uCaus.w*3.4*caustic(vWP.xz*1.25+vWP.y*vec2(.95,.7),uTime*.8)*exp(-max(vWP.y,0.)*.28);}`);
  };
  mat.customProgramCacheKey = () => [scale, bump, grime, snow, attr, kinds, land].join();
  return mat;
}

/** Diffusion atmosphérique : Rayleigh, Mie et ozone le long du rayon, l'ombre de la planète comprise. Une petite carte du ciel, refaite quand le soleil bouge. */
const AIR = /* glsl */`varying vec2 vUv;uniform vec3 uSun,uTint;uniform float uHaze;const float R=6360e3,A=6420e3;const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6),bO=vec3(.65e-6,1.88e-6,.085e-6);
vec2 hit(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,q=b*b-c;if(q<0.)return vec2(1e9,-1e9);q=sqrt(q);return vec2(-b-q,-b+q);}
vec3 den(float h){return vec3(exp(-h/8000.),exp(-h/1200.),max(0.,1.-abs(h-25000.)/15000.));}
void main(){float az=vUv.x*6.28318,el=vUv.y*vUv.y*1.5708;vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az)),o=vec3(0.,R+60.,0.);float bM=4e-6*uHaze,L=hit(o,d,A).y,mu=dot(d,uSun),t=0.;vec3 dp=vec3(0.),sR=vec3(0.),sM=vec3(0.);
for(int i=0;i<20;i++){float a=float(i)/20.,b=float(i+1)/20.,st=L*(b*b-a*a);vec3 p=o+d*(t+st*.5);t+=st;vec3 D=den(length(p)-R)*st;dp+=D;if(hit(p,uSun,R).x>0.&&hit(p,uSun,R).x<1e8)continue;float l=hit(p,uSun,A).y/6.;vec3 dl=vec3(0.);for(int j=0;j<6;j++)dl+=den(length(p+uSun*l*(float(j)+.5))-R)*l;
vec3 T=exp(-(bR*(dp.x+dl.x)+bM*1.1*(dp.y+dl.y)+bO*(dp.z+dl.z)));sR+=T*D.x;sM+=T*D.y;}
float g=.76,k=1.+g*g-2.*g*mu;vec3 c=sR*bR*(.0597*(1.+mu*mu))*1.35+sM*bM*.0796*(1.-g*g)*(1.+mu*mu)/((2.+g*g)*.6667*k*sqrt(k));gl_FragColor=vec4(min(c*uTint*17.,vec3(2.6)),1.);}`;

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
      uT: clock, uNoise: { value: tex }, uA: { value: null }, uB: { value: null }, uMix: { value: 0 }, uAur: { value: 0 }, uFlash: { value: 0 }, uWind: { value: 1 }, uFogC: { value: new T.Color() }, uPlanet: { value: 1 }, uAir: { value: null }, uAK: { value: 0 } };
    this.airT = new T.WebGLRenderTarget(256, 96, { type: T.HalfFloatType, depthBuffer: false, wrapS: T.RepeatWrapping }); U.uAir.value = this.airT.texture; this.air = new FullScreenQuad(new T.ShaderMaterial({ uniforms: { uSun: U.uSun, uHaze: { value: 1 }, uTint: { value: new T.Color() } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: AIR, depthTest: false }));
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
      varying vec3 vD;uniform vec3 uSun,uMoon,uZen,uHor,uSunC,uFogC;uniform float uNight,uT,uMix,uAur,uFlash,uPlanet,uCover,uAK,uDark;uniform sampler2D uA,uB,uAir;${NOISE}
      vec4 cl(sampler2D t,vec3 d){float e=sqrt(asin(clamp(d.y,0.,1.))*1.5708)/1.5708,u=atan(d.z,d.x)/6.28318;return textureLod(t,vec2(fract(u),clamp(e,.002,.998)),0.);}
      void main(){vec3 d=normalize(vD);float h=max(d.y,0.),mu=dot(d,uSun);vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,h),.55));
        c+=uSunC*(pow(max(mu,0.),6.)*.22+pow(max(mu,0.),90.)*.5)*(1.-uNight*.8);c+=uSunC*exp(-h*7.)*pow(max(dot(normalize(d.xz+1e-4),normalize(uSun.xz+1e-4)),0.),3.)*.35*(1.-uNight);if(uAK>0.)c=mix(c,cl(uAir,d).rgb*mix(1.,.4,uDark),uAK);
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
    wet.value = this.S.wet; const L = a.mat || {}; wallL.value = L.wall ?? 0; landL.value = L.land ?? 4; caus.value.set(...(L.caus || [.6, .8, 1, this.S.wet * .1])); snowy.value = weather === 'snow' ? 1 : 0; this.U.uAur.value = a.biome === 'ice' ? 1 : 0; this.U.uPlanet.value = a.biome === 'orbit' ? 2 : a.biome === 'cavern' ? 0 : 1; this.U.uCover.value = a.biome === 'cavern' ? 1 : this.S.cover; this.U.uDens.value = a.biome === 'orbit' ? 0 : a.biome === 'cavern' ? 2 : this.S.dens; // le vide n'a pas de nuages ; la voûte masque le ciel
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
    U.uFogC.value.copy(U.uHor.value).multiplyScalar(.95); this.fog.color.copy(U.uFogC.value); this.fog.density = S.fog * (this.q.fog ? .42 : .62); rim.value.copy(U.uHor.value).multiplyScalar(.55);
    const L = night > .6 ? U.uMoon.value : U.uSun.value; this.sun.position.copy(L).setY(Math.max(L.y, .22)).normalize().multiplyScalar(110);
    if (night > .6) { this.sun.color.setRGB(.5, .66, 1); this.sun.intensity = 1.25 * (1 - S.dark * .5); } else { this.sun.color.copy(U.uSunC.value).multiplyScalar(1 / Math.max(.05, U.uSunC.value.r)); this.sun.intensity = 4.6 * S.sun * sm(-.05, .14, el) + .15; }
    this.hemi.color.copy(U.uZen.value).lerp(U.uHor.value, .6).multiplyScalar(1.6); this.hemi.groundColor.set(this.a.land).multiplyScalar(.25 + day * .5); this.hb = .5 + .5 * night; this.hemi.intensity = this.hb;
    this.power = Math.max(sm(.35, .02, el), S.dark * 1.1); for (const l of this.lamps) l.intensity = 260 * this.power; rim.value.addScalar(.16 * this.power); this.scene.environmentIntensity = .85;
    // Diffusion atmosphérique : ni dans le vide, ni sous la voûte ; la nuit garde son propre ciel ; un quart de la teinte de l'arène
    U.uAK.value = ['orbit', 'cavern'].includes(this.a.biome) ? 0 : (1 - night) * mix(1, .5, S.dark); const hz = .3 + S.fog * 170, ti = this.air.material.uniforms.uTint.value, tk = this.a.fog + hz; ti.copy(tint).multiplyScalar(3 / Math.max(.01, tint.r + tint.g + tint.b)).lerp(new T.Color(1, 1, 1), .75); if (U.uAK.value && (!this.airS || this.airH !== tk || this.airS.distanceToSquared(U.uSun.value) > 2e-6)) { this.airS = (this.airS || new T.Vector3()).copy(U.uSun.value); this.airH = tk; this.air.material.uniforms.uHaze.value = hz; const o = this.r.getRenderTarget(); this.r.setRenderTarget(this.airT); this.air.render(this.r); this.r.setRenderTarget(o); }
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
    const sn = 9000, sg = new T.BufferGeometry(), sp = new Float32Array(sn * 3); for (let i = 0; i < sn; i += 6) { const a = Math.random(), b = Math.random(); for (let j = 0; j < 6; j++) sp.set([a, b, j + Math.random() * .6], (i + j) * 3); } sg.setAttribute('position', new T.BufferAttribute(sp, 3)); // six gouttelettes par impact, en couronne
    this.splash = new T.Points(sg, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'uniform float uT,uPx;uniform vec3 uWind;varying float a;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}void main(){vec3 s=position;float T=uT*(1.7+s.y)+s.x*9.,i=floor(T),f=fract(T)*1.5,g=s.z*1.047+i;vec3 q=vec3((h(vec2(s.x+i*.137,s.y))-.5)*66.,.05,(h(vec2(s.y,s.x+i*.219))-.5)*44.);float k=.6+.8*h(vec2(s.z,i));q+=vec3(cos(g)*f*.2*k+uWind.x*.02*f,max(0.,(f-f*f)*1.5*k),sin(g)*f*.2*k);a=step(f,1.)*(1.-f*.7);vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(.034*k*uPx/-m.z,1.,9.);}', fragmentShader: 'uniform vec3 uCol;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uCol,a*.55*smoothstep(.5,.15,d));}' }));
    for (const o of [this.rain, this.dust, this.splash]) { o.frustumCulled = false; o.renderOrder = 20; this.scene.add(o); }
  }
  setParticles() {
    const w = this.weather, P = this.PU, n = this.q.drops, w3 = SKY[w].wind, set = (fall, len, col, a, size, swirl, k) => { P.uFall.value = fall; P.uLen.value = len; P.uCol.value.set(col); P.uA.value = a; P.uSize.value = size; P.uSwirl.value = swirl; P.uWind.value.set(w3 * 1.3, 0, w3 * .5); this.rain.geometry.setDrawRange(0, n * 2 * k); this.dust.geometry.setDrawRange(0, n * k); };
    this.rain.visible = w === 'rain' || w === 'storm'; this.dust.visible = !this.rain.visible; this.splash.geometry.setDrawRange(0, n * .7 / 6 * (w === 'storm' ? 6 : 4) | 0);
    if (w === 'rain') set(27, .75, '#9db9d6', .3, 0, 0, .8); else if (w === 'storm') set(33, 1.05, '#b2cbe6', .36, 0, 0, 1);
    else if (w === 'snow') set(2.1, 0, '#e6f1ff', .85, .13, 1.1, .8); else if (w === 'sand') set(.5, 0, '#c79a63', .22, .22, .7, .9); else if (w === 'ember') set(-1.5, 0, '#ff7a26', 2.6, .085, 1.5, .1);
    else if (w === 'mist') set(.05, 0, '#d6ff7a', 2.4, .11, 3, .035); else set(.12, 0, '#fff0d0', .25, .05, 1, .08);
  }

  // ---------- Post-traitement ----------
  post() {
    this.bloom = new UnrealBloomPass(new T.Vector2(256, 256), .3, .5, 1.25);
    const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    // Demi-résolution : brouillard volumétrique (rgb = lumière diffusée, a = transmittance) et occlusion ambiante, puis flou bilatéral.
    const V3 = n => Array.from({ length: n }, () => new T.Vector3());
    this.volU = { d: { value: null }, uS0: { value: null }, uS3: { value: null }, uX0: { value: new T.Matrix4() }, uX3: { value: new T.Matrix4() }, uSM: { value: null }, uSMx: { value: new T.Matrix4() }, uP: { value: new T.Matrix4() }, uI: { value: new T.Matrix4() }, uW: { value: new T.Matrix4() }, uC: { value: new T.Vector3() }, uL: { value: new T.Vector3() }, uLC: { value: new T.Color() }, uAmb: { value: new T.Color() }, uDen: { value: 0 }, uLP: { value: V3(4) }, uLD: { value: V3(4) }, uLI: { value: 0 }, uPP: { value: V3(4) }, uPC: { value: V3(4) }, uT: clock, uNoise: this.U.uNoise, uWind: this.U.uWind };
    this.vol = new FullScreenQuad(new T.ShaderMaterial({ glslVersion: T.GLSL3, defines: { AO: 10, FOG: 16, SPOT: 0 }, uniforms: this.volU, vertexShader: vs.replace('varying', 'out'), depthTest: false, fragmentShader: /* glsl */`precision highp sampler3D;precision highp sampler2DShadow;
      in vec2 vUv;layout(location=0) out vec4 oF;layout(location=1) out vec4 oA;uniform sampler2D d;uniform sampler2DShadow uSM;
      #if SPOT>0
      uniform sampler2DShadow uS0,uS3;uniform mat4 uX0,uX3;float lit(sampler2DShadow s,mat4 m,vec3 q){vec4 c=m*vec4(q,1.);c.xyz/=c.w;return all(lessThan(abs(c.xyz-.5),vec3(.5)))?texture(s,c.xyz):1.;}
      #endif
      uniform sampler3D uNoise;uniform mat4 uSMx,uP,uI,uW;uniform vec3 uC,uL,uLC,uAmb,uLP[4],uLD[4],uPP[4],uPC[4];uniform float uDen,uLI,uT,uWind;
      vec3 vp(vec2 u){vec4 p=uI*vec4(vec3(u,textureLod(d,u,0.).r)*2.-1.,1.);return p.xyz/p.w;}
      float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(12.566*k*sqrt(k));}
      void main(){float z=textureLod(d,vUv,0.).r,n=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));vec3 p=vp(vUv);oF=vec4(0.,0.,0.,1.);oA=vec4(1.,-p.z,0.,1.);
      #if AO>0
      if(z<.9999){vec2 px=1./vec2(textureSize(d,0));vec3 a1=vp(vUv+vec2(px.x,0.))-p,a2=p-vp(vUv-vec2(px.x,0.)),b1=vp(vUv+vec2(0.,px.y))-p,b2=p-vp(vUv-vec2(0.,px.y));vec3 N=normalize(cross(abs(a1.z)<abs(a2.z)?a1:a2,abs(b1.z)<abs(b2.z)?b1:b2));float o=0.,r=1.1;
        for(int i=0;i<AO;i++){float a=(float(i)+n)*2.39996,q=(float(i)+.5)/float(AO);vec2 u=vUv+vec2(cos(a),sin(a))*q*r*vec2(uP[0][0],uP[1][1])*.5/-p.z;vec3 v=vp(u)-p;float l=length(v);o+=max(0.,dot(N,v/(l+1e-4))-.1)*smoothstep(r*1.6,0.,l);}oA.r=1.-min(.8,o*2.3/float(AO));}
      #endif
      #if FOG>0
      vec3 w=(uW*vec4(p,1.)).xyz-uC;float D=min(length(w),95.);vec3 r=normalize(w);float st=D/float(FOG),T=1.,mu=dot(r,uL),ph=hg(mu,.62)*.8+.05;vec3 S=vec3(0.);
      for(int i=0;i<FOG;i++){vec3 q=uC+r*st*(float(i)+n);if(q.y<-6.||q.y>40.)continue;float dn=uDen*(.35+1.9*exp(-max(q.y,0.)*.3))*(.35+1.3*smoothstep(.3,.75,texture(uNoise,q*vec3(.018,.03,.018)+uT*vec3(.012+uWind*.006,.003,.006)).r));
        vec3 sc=uSMx[3].xyz+mat3(uSMx)*q;float sh=all(lessThan(abs(sc-.5),vec3(.5)))?texture(uSM,sc):1.;vec3 li=uAmb+uLC*sh*ph;
        for(int k=0;k<4;k++){vec3 e=q-uLP[k];float l=length(e),o=1.;e/=l;
      #if SPOT>0
      if(uLI>1.){if(k==0)o=lit(uS0,uX0,q);else if(k==3)o=lit(uS3,uX3,q);}
      #endif
      li+=vec3(1.,.95,.86)*uLI*o*smoothstep(.86,.965,dot(e,uLD[k]))/pow(l,1.1)*(hg(dot(r,-e),.45)+.03);vec3 g=q-uPP[k];li+=uPC[k]/(1.+dot(g,g)*.5);}
        float a=exp(-dn*st);S+=T*(1.-a)*li;T*=a;}
      oF=vec4(min(S,vec3(8.)),T);
      #endif
      }` }));
    this.blur = new FullScreenQuad(new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: { f: { value: null }, a: { value: null } }, vertexShader: vs.replace('varying', 'out'), depthTest: false, fragmentShader: /* glsl */`in vec2 vUv;layout(location=0) out vec4 oF;layout(location=1) out vec4 oA;uniform sampler2D f,a;
      void main(){ivec2 c=ivec2(gl_FragCoord.xy),m=textureSize(f,0)-1;float z=texelFetch(a,c,0).g,k=0.;vec4 F=vec4(0.);float A=0.;for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){ivec2 q=clamp(c+ivec2(x,y),ivec2(0),m);vec2 t=texelFetch(a,q,0).rg;float w=exp(-abs(t.g-z)*4./(1.+z*.08))+1e-4;F+=texelFetch(f,q,0)*w;A+=t.r*w;k+=w;}oF=F/k;oA=vec4(A/k,z,0.,1.);}` }));
    this.optics = new FullScreenQuad(new T.ShaderMaterial({ defines: { HALF: 1 }, uniforms: { t: { value: null }, d: { value: null }, f: { value: null }, a: { value: null }, uI: this.volU.uI, uS: { value: new T.Vector3() }, uSC: { value: new T.Color() }, uAir: this.U.uAir, uAK: this.U.uAK, uAP: { value: 1 }, uW: this.volU.uW }, vertexShader: vs, depthTest: false, fragmentShader: /* glsl */`
      varying vec2 vUv;uniform sampler2D t,d,f,a;uniform sampler2D uAir;uniform float uAK,uAP;uniform mat4 uI,uW;uniform vec3 uS,uSC;
      void main(){vec3 c=texture2D(t,vUv).rgb;float z=texture2D(d,vUv).r;float n=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      if(uAK>0.&&z<.9999){vec4 q=uI*vec4(vec3(vUv,z)*2.-1.,1.);vec3 v=q.xyz/q.w;float e=length(v);if(e>45.){vec3 w=mat3(uW)*(v/e);float y=sqrt(asin(clamp(w.y,.004,1.))*1.5708)/1.5708;vec3 k=exp(-(e-45.)*uAP*uAK*vec3(.5,.95,1.9)*1e-3);c=c*k+textureLod(uAir,vec2(fract(atan(w.z,w.x)/6.28318),y),0.).rgb*(1.-k);}}
      #if HALF
      {vec4 q=uI*vec4(vec3(vUv,z)*2.-1.,1.);float e=-q.z/q.w,k=0.;vec2 s=vec2(textureSize(a,0)),u=vUv*s-.5,g=fract(u);ivec2 b=ivec2(floor(u));vec4 F=vec4(0.);float A=0.;for(int i=0;i<4;i++){ivec2 o=ivec2(i&1,i>>1),x=clamp(b+o,ivec2(0),ivec2(s)-1);vec2 v=texelFetch(a,x,0).rg;vec2 l=mix(1.-g,g,vec2(o));float w=(l.x*l.y+.001)/(1e-3+abs(v.g-e)/(1.+e*.05));F+=texelFetch(f,x,0)*w;A+=v.r*w;k+=w;}F/=k;A/=k;
        float lu=dot(c,vec3(.33));c*=mix(A,1.,smoothstep(1.,3.,lu));c=c*F.a+F.rgb;}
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
    const VM = this.vol.material; VM.defines.AO = q.ao; VM.defines.FOG = q.fog; VM.defines.SPOT = q.fog ? q.spot : 0; [0, 3, 1, 2].forEach((n, i) => { const l = this.lamps[n], s = l.shadow; l.castShadow = i < q.spot; s.map?.dispose(); s.map = null; s.mapSize.set(1024, 1024); s.autoUpdate = false; s.bias = -.0008; s.normalBias = .06; s.radius = 1.4; s.camera.near = 6; }); VM.needsUpdate = true; this.optics.material.defines.HALF = q.ao || q.fog ? 1 : 0; this.optics.material.needsUpdate = true; this.sun.shadow.radius = q.soft ? 2 : 1; bake(this.r, q.tex); albedo.value = id === 'low' ? 0 : 1; TEX.init(this.r, q.tex >= 512 ? 1024 : 512); this.dyn = 1; this.size(); if (this.a) { this.setParticles(); this.clouds(true); }
  }
  size() {
    const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio, 2) * this.q.scale * this.dyn, W = Math.max(2, w * k | 0), H = Math.max(2, h * k | 0);
    this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.rt?.dispose(); this.rt2?.dispose(); this.rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: this.q.msaa, depthTexture: new T.DepthTexture(W, H) }); this.rt2 = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthBuffer: false });
    this.half?.forEach(t => t.dispose()); this.half = this.q.ao || this.q.fog ? [0, 1].map(() => new T.WebGLRenderTarget(Math.max(1, W >> 1), Math.max(1, H >> 1), { type: T.HalfFloatType, count: 2, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter })) : null; this.bloom.setSize(W, H); this.final.material.uniforms.uR.value.set(W, H); this.PU.uPx.value = H * 1.4;
    this.mirror?.dispose(); this.mirror = this.q.mirror ? new T.WebGLRenderTarget(Math.max(2, W * this.q.mirror | 0), Math.max(2, H * this.q.mirror | 0), { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }) : null; if (this.floorU) this.floorU.uMir.value = this.mirror?.texture || null;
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
    this.fn = (this.fn || 0) + 1; this.lamps.forEach((l, i) => { if (l.castShadow) l.shadow.needsUpdate = !l.shadow.map || this.power > .04 && (this.fn + i) % 2 === 0; }); this.splash.visible = this.rain.visible && !!this.floorU; // une ombre de projecteur sur deux par image
    this.clouds(); this.reflect(); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, c);
    const o = this.optics.material.uniforms, nt = this.U.uNight.value, s = (nt > .5 ? this.U.uMoon : this.U.uSun).value.clone().multiplyScalar(500).add(c.position).project(c); o.t.value = this.rt.texture; o.d.value = this.rt.depthTexture; o.uI.value.copy(c.projectionMatrixInverse); if (this.half) this.volume(c); o.uS.value.set(s.x * .5 + .5, s.y * .5 + .5, s.z < 1 && Math.abs(s.x) < 1.6 && Math.abs(s.y) < 1.6 ? Math.abs(1 - 2 * nt) : 0); if (nt > .5) o.uSC.value.setRGB(.5, .68, 1).multiplyScalar(1.6 * (1 - this.S.dark)); else o.uSC.value.copy(this.U.uSunC.value); o.uW.value.copy(c.matrixWorld); o.uAP.value = .45;
    r.setRenderTarget(this.rt2); this.optics.render(r); this.bloom.render(r, null, this.rt2, dt, false);
    const F = this.final.material.uniforms; F.t.value = this.rt2.texture; F.uE.value = this.expo; F.uHit.value = this.shake; r.setRenderTarget(null); this.final.render(r);
    c.position.x -= sx; c.position.y -= sy;
  }
  volume(c) { // brouillard et occlusion à demi-résolution
    const u = this.volU, r = this.r, [A, B] = this.half, night = this.U.uNight.value > .6; u.d.value = this.rt.depthTexture; u.uSM.value = this.sun.shadow.map?.depthTexture || null; u.uSMx.value.copy(this.sun.shadow.matrix); if (this.q.spot) for (const [n, i] of [['0', 0], ['3', 3]]) { const s = this.lamps[i].shadow; u['uS' + n].value = s.map?.depthTexture || null; u['uX' + n].value.copy(s.matrix); } u.uP.value.copy(c.projectionMatrix); u.uW.value.copy(c.matrixWorld); u.uC.value.copy(c.position);
    u.uL.value.copy(this.sun.position).normalize(); u.uLC.value.copy(this.sun.color).multiplyScalar(this.sun.intensity * (night ? 1.6 : 1.1)); u.uAmb.value.copy(this.U.uFogC.value).multiplyScalar(.45); u.uDen.value = this.S.fog * .3 * (this.murk ?? 1); u.uLI.value = 120 * this.power;
    this.lamps.forEach((l, i) => { u.uLP.value[i].copy(l.position); u.uLD.value[i].copy(l.target.position).sub(l.position).normalize(); }); this.pts.forEach((l, i) => { u.uPP.value[i].copy(l.position); u.uPC.value[i].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity * .12); });
    if (this.q.fog && (!u.uSM.value || this.q.spot && !(u.uS0.value && u.uS3.value))) return; r.setRenderTarget(A); this.vol.render(r); const b = this.blur.material.uniforms, o = this.optics.material.uniforms; b.f.value = A.textures[0]; b.a.value = A.textures[1]; r.setRenderTarget(B); this.blur.render(r); o.f.value = B.textures[0]; o.a.value = B.textures[1];
  }
  adapt(dt) { // résolution dynamique
    this.fps += (1 / Math.max(dt, .001) - this.fps) * .05; if ((this.ad = (this.ad || 0) + dt) < 2.5) return; this.ad = 0;
    const d = this.fps < 42 ? this.dyn - .12 : this.fps > 57 ? this.dyn + .06 : this.dyn, n = Math.min(1, Math.max(.45, d)); if (Math.abs(n - this.dyn) > .03) { this.dyn = n; this.size(); }
  }
}
