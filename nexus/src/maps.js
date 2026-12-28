// Textures PBR procédurales : relief, normale, occlusion, albédo et rugosité de douze matières, calculés une fois sur la carte graphique.
import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

/** Couches du tableau de textures. */
export const MAP = { concrete: 0, tread: 1, hull: 2, steel: 3, rock: 4, sand: 5, forest: 6, ice: 7, resin: 8, bark: 9, glyph: 10, cobble: 11 };
const N = 12, DEEP = [.5, .7, .8, .25, 1.6, .9, 1.3, .6, 1.8, 1.7, 1.2, 1.5]; // force du relief par couche

const LIB = /* glsl */`varying vec2 vUv;uniform int uL;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 e=vec2(0,1);return mix(mix(h(mod(i,P)),h(mod(i+e.yx,P)),f.x),mix(h(mod(i+e.xy,P)),h(mod(i+e.yy,P)),f.x),f.y);}
float F(vec2 u,float P){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(u*P+float(i)*7.,P);P*=2.;a*=.5;}return s;}
vec3 V(vec2 u,float P){vec2 p=u*P,i=floor(p);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 q=i+vec2(x,y),m=mod(q,P);float d=distance(p,q+.15+.7*vec2(h(m),h(m+31.7)));if(d<a){b=a;a=d;id=h(m+5.3);}else b=min(b,d);}return vec3(a,b,id);}
float bx(vec2 p,vec2 s,float w){vec2 d=abs(p)-s;return 1.-smoothstep(-w,w,max(d.x,d.y));}
float dot2(vec2 p,float r,float w){return 1.-smoothstep(r-w,r+w,length(p));}
float line(float d,float w){return 1.-smoothstep(w*.4,w,abs(d));}
float lf(vec2 u,float P){vec2 p=u*P,i=floor(p);float m=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 q=i+vec2(x,y),c=mod(q,P);vec2 d=p-q-.5-.7*(vec2(h(c),h(c+9.1))-.5);float a=h(c+4.4)*6.283;d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;d.x/=.85;float e=abs(d.y)-.24*(1.-d.x*d.x*2.2);float k=(1.-smoothstep(-.03,.02,e))*step(abs(d.x),.67);m=max(m,k*(.55+.4*h(c+2.2)-.18*line(d.y,.05)-.5*abs(d.y)));}return m;}
`, HEIGHT = LIB + /* glsl */`void main(){vec2 u=vUv;float r=.5,f=F(u,6.),g=F(u+.37,24.);
if(uL==0){vec2 q=abs(fract(u*2.)-.5);float j=line(.5-max(q.x,q.y),.012);vec3 v=V(u+(f-.5)*.05,5.);float ck=line(v.y-v.x,.03)*smoothstep(.5,.66,F(u+.6,4.));vec3 pz=V(u,34.);float pit=step(.7,pz.z)*(1.-smoothstep(.08,.26,pz.x));r=.6+.16*(f-.5)+.1*(g-.5)-j*.35-ck*.4-pit*.12-dot2(abs(q-.0)-vec2(.36),.022,.006)*.35;}
else if(uL==1){vec2 p=u*12.,c=floor(p),q=fract(p)-.5;float s=mod(c.x+c.y,2.)*2.-1.;q=mat2(.707,s*.707,-s*.707,.707)*q;float d=1.-smoothstep(.0,.2,length(q*vec2(1.,5.2))-.34);vec2 e=abs(u-.5);r=.42+.34*d+.07*(g-.5)-line(.5-max(e.x,e.y),.008)*.3;}
else if(uL==2){vec2 p=u*4.;float k=0.;r=.55;for(int i=0;i<3;i++){vec2 c=floor(p),z=vec2(h(mod(c,4.*exp2(float(i)))+float(i)*9.),h(mod(c,4.*exp2(float(i)))+3.7));vec2 q=fract(p)-.5;float b=bx(q,vec2(.44)-z*.06*float(i),.012);float on=step(float(i)*.33,z.x+.01);r+=(b-.5)*.17*on*(z.y>.45?1.:-.6)/float(i+1);if(z.y>.62&&i==1)r-=.16*on*b*step(.5,fract(q.y*7.));vec2 a=abs(q)-.385;r+=on*.14*dot2(a,.025,.008)/float(i+1);p*=2.;}r+=.05*(g-.5);}
else if(uL==3){float s=n(u*vec2(4.,260.),260.)*.5+n(u*vec2(9.,130.)+3.,130.)*.5;float d=smoothstep(.62,.8,F(u+.2,5.));float sc=line(fract(u.x*3.+u.y*7.+f*.4)-.5,.006)*step(.6,n(u*8.,8.));r=.5+.12*(s-.5)-.16*d*g-sc*.12+.06*(f-.5);}
else if(uL==4){float a=1.-abs(2.*F(u,3.)-1.),b=1.-abs(2.*F(u+.41,7.)-1.);vec3 v=V(u+(f-.5)*.18,6.);r=.2+.42*a*a+.22*b+.25*smoothstep(0.,.35,v.y-v.x)*(.5+.5*v.z)+.1*(g-.5);}
else if(uL==5){float w=sin(6.28318*(u.y*11.+F(u,3.)*2.2));r=.5+.2*pow(.5+.5*w,1.6)*(.45+f)+.14*(f-.5)+.1*(n(u*200.,200.)-.5);vec3 v=V(u,13.);r+=.22*step(.86,v.z)*(1.-smoothstep(.1,.24,v.x));}
else if(uL==6){r=.3+.4*f+.12*(g-.5);r=max(r*.8,max(lf(u,10.),lf(u+.31,15.)*.9));float rt=line(F(u+.15,3.)-.5,.028);r+=rt*.38;}
else if(uL==7){vec3 v=V(u+(f-.5)*.12,4.),w=V(u+(g-.5)*.03+.3,11.);r=.68+.07*(f-.5)-.42*line(v.y-v.x,.05)-.16*line(w.y-w.x,.05)*smoothstep(.45,.6,f)+.03*v.z;}
else if(uL==8){float w=F(u,3.);float a=.5+.5*sin(6.28318*(u.x*9.+w*2.6)),b=.5+.5*sin(6.28318*(u.y*22.+w*3.));float t=pow(a,.7);r=.18+.5*t+.16*b*t+.12*(f-.5);vec3 v=V(u+(f-.5)*.1,5.);r+=.3*smoothstep(.36,.1,v.x)*step(.55,v.z);}
else if(uL==9){float w=F(u,4.);float a=1.-abs(2.*n(vec2(u.x*22.+w*4.-2.,u.y*4.+2.),22.)-1.);vec3 v=V(vec2(u.x+(w-.5)*.12,u.y),7.);r=.2+.5*smoothstep(.1,.8,a)*(.5+f)+.12*(g-.5);r=mix(r,.42+.25*(v.x),dot2(vec2(v.x,0.),.2,.06)*step(.8,v.z));}
else if(uL==10){vec2 p=u*vec2(2.,4.);p.x+=mod(floor(p.y),2.)*.5;vec2 c=mod(floor(p),vec2(2.,4.)),q=fract(p)-.5;float j=1.-bx(q,vec2(.475,.45),.015);r=.62+.1*(f-.5)+.09*(g-.5)+.05*h(c);vec2 z=q*vec2(8.,4.);vec2 gc=floor(z),gq=fract(z)-.5;float id=h(gc+c*7.);float on=step(abs(q.x),.37)*step(abs(q.y),.25);float gl=max(max(line(gq.x,.09)*step(.3,id)*step(abs(gq.y),.34),line(gq.y-(id-.5)*.5,.09)*step(id,.7)*step(abs(gq.x),.34)),line(abs(gq.x)+abs(gq.y)-.33,.08)*step(.78,id));r-=.2*gl*on*step(.35,h(c+2.));r=mix(r,.14,j);r-=.2*smoothstep(.6,.75,F(u+.7,5.));}
else{vec3 v=V(u+(f-.5)*.03,8.);float d=v.y-v.x;r=.12+.6*smoothstep(0.,.34,d)*(.75+.25*v.z)+.1*(g-.5)+.08*(f-.5);}
gl_FragColor=vec4(clamp(r,0.,1.));}`;
/** Albédo : teinte relative (1 = couleur du décor, codée sur la moitié de l'échelle) et écart de rugosité en alpha. Suit le relief déjà calculé. */
const ALBEDO = LIB + /* glsl */`uniform sampler2D t;
void main(){vec2 u=vUv;float H=texture2D(t,u).r,f=F(u+.13,5.),g=F(u+.61,22.),s=F(u+.29,3.),q=0.;vec3 c=vec3(1.);const vec3 rust=vec3(1.5,.78,.42),moss=vec3(.74,1.12,.5);
if(uL==0){c=mix(vec3(1.06,1.04,1.),vec3(.78,.74,.68),smoothstep(.45,.68,f));c=mix(c,vec3(1.2,.86,.62),smoothstep(.62,.74,F(vec2(u.x*3.,u.y)+.4,4.))*.55);c*=.92+.2*g;q=(f-.5)*.3;}
else if(uL==1){c=mix(vec3(.74,.68,.6),vec3(1.2,1.2,1.22),smoothstep(.45,.72,H));c=mix(c,rust*.8,smoothstep(.58,.7,f)*(1.-smoothstep(.5,.7,H))*.8);q=.3*(.6-H);}
else if(uL==2){vec2 k=mod(floor(u*4.),4.);c*=.86+.28*h(k);c=mix(c,c*vec3(1.1,.98,.84),step(.6,h(k+7.)));float w=smoothstep(.55,.72,f)*(1.-smoothstep(.42,.6,H));c=mix(c,rust*.75,w*.85);c*=1.-.22*smoothstep(.5,.75,F(vec2(u.x*4.,u.y)+.2,4.));q=w*.4;}
else if(uL==3){float w=smoothstep(.56,.72,f+(g-.5)*.3);c=mix(vec3(1.02,1.03,1.06),rust*(.6+.5*g),w*.8);c*=.9+.2*n(u*vec2(3.,120.),120.);q=w*.5-.06;}
else if(uL==4){float b=.5+.5*sin(6.28318*(u.y*5.+s*3.));c=mix(vec3(.88,.92,1.02),vec3(1.16,1.02,.86),b);c=mix(c,vec3(1.25,1.22,1.1),smoothstep(.66,.74,V(u+(g-.5)*.05,9.).z)*.22);c=mix(c,moss,smoothstep(.56,.72,f)*.5*smoothstep(.4,.7,H));q=(g-.5)*.2;}
else if(uL==5){c=mix(vec3(.84,.78,.74),vec3(1.12,1.08,1.),smoothstep(.35,.75,H));c=mix(c,vec3(.62,.56,.56),smoothstep(.7,.8,n(u*160.,160.))*.45);c*=.94+.14*s;}
else if(uL==6){vec3 v=V(u,12.);vec3 l=v.z<.3?vec3(.7,1.1,.5):v.z<.55?vec3(1.3,1.02,.5):v.z<.8?vec3(1.25,.74,.45):vec3(.8,.7,.62);c=mix(vec3(.6,.55,.5),l,smoothstep(.38,.62,H));c=mix(c,moss,smoothstep(.52,.66,f)*.6);q=-.12*smoothstep(.5,.7,H);}
else if(uL==7){c=mix(vec3(.5,.78,1.02),vec3(1.1,1.08,1.05),smoothstep(.3,.66,H));c=mix(c,vec3(1.35,1.32,1.28),smoothstep(.54,.68,f+(g-.5)*.4)*.6);q=smoothstep(.54,.68,f)*.5-.08;}
else if(uL==8){c=mix(vec3(1.35,.86,.5),vec3(.84,.9,.94),smoothstep(.2,.55,H));c=mix(c,vec3(.7,1.02,.66),smoothstep(.6,.74,f)*.5);q=-.15*smoothstep(.55,.2,H);}
else if(uL==9){c=mix(vec3(.62,.5,.42),vec3(1.14,1.04,.94),smoothstep(.2,.6,H));c=mix(c,moss*1.05,smoothstep(.5,.66,f)*.75);c=mix(c,vec3(1.22,1.25,1.16),smoothstep(.72,.78,V(u,16.).z)*smoothstep(.45,.6,s)*.4);}
else if(uL==10){vec2 p=u*vec2(2.,4.);p.x+=mod(floor(p.y),2.)*.5;vec2 k=mod(floor(p),vec2(2.,4.));c=mix(vec3(.9,.9,.96),vec3(1.14,1.,.82),h(k+1.));c=mix(vec3(.62,.54,.46),c,smoothstep(.24,.5,H));c=mix(c,vec3(1.1,.62,.42),smoothstep(.56,.5,H)*smoothstep(.36,.44,H)*step(.35,h(k+2.))*.6);c=mix(c,moss,smoothstep(.6,.74,f)*.45);}
else{vec3 v=V(u+(F(u,6.)-.5)*.03,8.);c=mix(vec3(.84,.9,1.),vec3(1.2,1.02,.84),v.z);c*=.9+.2*h(vec2(v.z*91.,3.));c=mix(moss*.62,c,smoothstep(.16,.42,H));q=(v.z-.5)*.2;}
c*=.93+.14*g;gl_FragColor=vec4(clamp(c*.5,0.,1.),clamp(.5+q*.5,0.,1.));}`;
const PACK = /* glsl */`varying vec2 vUv;uniform sampler2D t;uniform float uPx,uK;float H(vec2 o){return texture2D(t,vUv+o*uPx).r;}
void main(){float c=H(vec2(0.));vec2 g=vec2(H(vec2(1,0))-H(vec2(-1,0)),H(vec2(0,1))-H(vec2(0,-1)))+.5*vec2(H(vec2(2,0))-H(vec2(-2,0)),H(vec2(0,2))-H(vec2(0,-2)));
float o=0.;for(int i=0;i<24;i++){float a=float(i)*2.39996,r=2.+float(i)*1.1;o+=clamp((H(vec2(cos(a),sin(a))*r*(1./(uPx*512.)))-c)*7.*uK,0.,1.);}
vec3 n=normalize(vec3(-g*uK/(uPx*170.),1.));gl_FragColor=vec4(n.xy*.5+.5,c,1.-.85*o/24.);}`;

const share = { value: null }; export const maps = share, albedo = { value: 1 }; let size = 0;
/** Calcule le tableau : couches 0 à 11, rg = normale, b = hauteur, a = occlusion ; couches 12 à 23, albédo et rugosité. Refait seulement si la taille change. */
export function bake(r, px) {
  if (px === size) return; size = px; share.value?.renderTarget?.dispose?.();
  const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', old = r.getRenderTarget();
  const tmp = new T.WebGLRenderTarget(px, px, { type: T.HalfFloatType, depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
  const out = new T.WebGLArrayRenderTarget(px, px, N * 2, { depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, anisotropy: 8 });
  const a = new FullScreenQuad(new T.ShaderMaterial({ uniforms: { uL: { value: 0 } }, vertexShader: vs, fragmentShader: HEIGHT, depthTest: false })), b = new FullScreenQuad(new T.ShaderMaterial({ uniforms: { t: { value: tmp.texture }, uPx: { value: 1 / px }, uK: { value: 1 } }, vertexShader: vs, fragmentShader: PACK, depthTest: false })), c = new FullScreenQuad(new T.ShaderMaterial({ uniforms: { uL: { value: 0 }, t: { value: tmp.texture } }, vertexShader: vs, fragmentShader: ALBEDO, depthTest: false }));
  for (let i = 0; i < N; i++) { a.material.uniforms.uL.value = i; r.setRenderTarget(tmp); a.render(r); b.material.uniforms.uK.value = DEEP[i]; out.texture.generateMipmaps = false; r.setRenderTarget(out, i); b.render(r); c.material.uniforms.uL.value = i; out.texture.generateMipmaps = i === N - 1; r.setRenderTarget(out, i + N); c.render(r); }
  r.setRenderTarget(old); tmp.dispose(); for (const q of [a, b, c]) { q.material.dispose(); q.dispose(); } share.value = out.texture;
}
/** Lecture : `mapT` projette une couche sur les trois axes et renvoie (perturbation de normale en xyz, occlusion) ; `mH` la hauteur. */
export const SAMPLE = /* glsl */`uniform mediump sampler2DArray uMaps;
/* teinte relative (rgb) et écart de rugosité (a), lus une fois sur l'axe dominant */uniform float uAlb;vec4 mapA(vec3 p,vec3 n,float L){vec3 a=abs(n),dx=dFdx(p),dy=dFdy(p);vec4 c;if(a.x>a.y&&a.x>a.z)c=textureGrad(uMaps,vec3(p.zy,L+12.),dx.zy,dy.zy);else if(a.y>a.z)c=textureGrad(uMaps,vec3(p.xz,L+12.),dx.xz,dy.xz);else c=textureGrad(uMaps,vec3(p.xy,L+12.),dx.xy,dy.xy);return vec4(c.rgb*2.,c.a*2.-1.);}
vec4 mapT(vec3 p,vec3 n,float L,out float mH){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec4 x=texture(uMaps,vec3(p.zy,L)),y=texture(uMaps,vec3(p.xz,L)),z=texture(uMaps,vec3(p.xy,L));mH=x.b*w.x+y.b*w.y+z.b*w.z;
vec3 d=vec3(0.,x.y-.5,x.x-.5)*w.x+vec3(y.x-.5,0.,y.y-.5)*w.y+vec3(z.x-.5,z.y-.5,0.)*w.z;return vec4(d*2.,x.a*w.x+y.a*w.y+z.a*w.z);}`;
