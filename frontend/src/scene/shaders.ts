// src/scene/shaders.ts — ruido compartido y sombreadores de Sol, Cori y auroras
const noise = /* glsl */ `
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
float fb2(vec3 p){return (.5*vn(p)+.25*vn(p*2.03+7.1))*1.25;}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
`;

export const quadVert = /* glsl */ `
varying vec2 vUv;void main(){vUv=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

// Sol: esfera con granulación viva
export const sunVert = /* glsl */ `
varying vec3 n;varying vec3 e;void main(){n=normalize(position);vec4 m=modelViewMatrix*vec4(position,1.);e=normalize(normalMatrix*normal);
 gl_Position=projectionMatrix*m;}`;
export const sunFrag = noise + /* glsl */ `
varying vec3 n;varying vec3 e;uniform float t;uniform float hit;
void main(){
 vec3 q=n*3.;vec3 w=vec3(fb2(q+t*.05),fb2(q+4.7-t*.04),fb2(q+9.1+t*.03));
 float f=fbm(n*3.4+w*2.4+.02);float g=fb2(n*11.+w*3.-t*.07);
 vec3 col=mix(vec3(.95,.2,.02),vec3(1.,.55,.08),smoothstep(.28,.52,f));
 col=mix(col,vec3(1.,.82,.26),smoothstep(.48,.72,f));
 col=mix(col,vec3(1.,.97,.72),smoothstep(.55,.78,g)*.8);
 float rim=pow(clamp(1.-e.z,0.,1.),2.2);col=mix(col,vec3(1.,.44,.1),rim*.7);
 float k=1.+.5*smoothstep(.5,.75,g)+hit*.5;
 gl_FragColor=vec4(lin(col)*k,1.);

 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;
// Corona: rayos suaves alrededor del disco (radio del disco = 0.42)
export const coronaFrag = noise + /* glsl */ `
varying vec2 vUv;uniform float t;uniform float o;uniform float hit;
void main(){
 float r=max(length(vUv),.0001),R=.40;float d=clamp((r-R)/(1.-R),0.,1.);vec2 q=vUv/max(r,.001);
 if(r<R-.03||r>1.)discard;float ray=fb2(vec3(q*3.4,r*2.4-t*.2))*.7+fb2(vec3(q*9.,r*3.-t*.3))*.45;
 float c=pow(1.-d,3.4)*(.3+1.1*ray)*(1.+hit*.6);
 vec3 col=mix(vec3(1.,.28,.04),vec3(1.,.74,.3),c);
 gl_FragColor=vec4(lin(col)*(1.+c*.5),clamp(c,0.,1.)*smoothstep(1.,.8,r)*o);

 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;
// Arcos de plasma que salen del borde
export const loopFrag = noise + /* glsl */ `
varying vec2 vUv;uniform float t;uniform float o;
void main(){vec2 u=vUv*.5+.5;float f=fbm(vec3(u.x*9.-t*.9,u.y*3.,t*.2));float a=smoothstep(.25,.7,f)*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);
 gl_FragColor=vec4(lin(mix(vec3(1.,.35,.05),vec3(1.,.85,.4),f))*1.7,a*o);
 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;

// Cori: núcleo brillante con bordes de llama y una cola que sigue la dirección "d"
export const coriFrag = noise + /* glsl */ `
varying vec2 vUv;uniform float t;uniform vec2 d;uniform float len;uniform float o;uniform float hit;
void main(){
 vec2 p=vUv*2.2;float along=dot(p,-d);float side=dot(p,vec2(-d.y,d.x));
 float back=max(along,0.);
 float w=fbm(vec3(p*1.5+d*t*.9,t*.35))-.5;
 side+=w*(.12+back*.8);
 float shape=length(vec2(back>0.?back/(1.+len):along,side*(1.+back*.32)));
 float body=shape+w*(.24+min(back,1.)*.3)-.05*sin(atan(p.y,p.x)*7.+t*1.3);
 float a=smoothstep(.86,.42,body);
 float h=smoothstep(.86,.12,body);
 vec3 col=mix(vec3(.93,.2,.06),vec3(1.,.55,.1),smoothstep(.05,.45,h));
 col=mix(col,vec3(1.,.83,.3),smoothstep(.4,.75,h));
 col=mix(col,vec3(1.,.96,.72),smoothstep(.75,1.,h)*.8);
 float glow=exp(-3.1*max(0.,shape-.35))*.42;
 float al=clamp(a+glow*(1.-a),0.,1.)*smoothstep(2.2,1.6,length(p));
 float r=length(p),ahead=smoothstep(.15,.95,dot(p/max(r,.001),d));
 float n2=fbm(vec3(p*2.4-d*t*.7,t*.3));float rr=r+(n2-.5)*.16;
 float wave=(exp(-(rr-1.28)*(rr-1.28)*64.)*.4)*ahead*(.2+n2)+exp(-(r-.7-hit*1.4)*(r-.7-hit*1.4)*81.)*hit*(1.-hit)*2.4;
 vec3 c=mix(vec3(1.,.42,.1),col,a);c=mix(c,vec3(1.,.66,.28),wave*(1.-a));
 gl_FragColor=vec4(lin(c)*(.96+hit*.6),clamp(al+wave*(1.-al),0.,1.)*o);

 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;

export const auroraVert = /* glsl */ `
varying vec2 vUv;uniform float t;
void main(){vUv=uv;vec3 p=position;float k=uv.y;
 p.xz*=1.+k*.10+.035*sin(uv.x*37.7+t*.8)*(.4+k)+.02*sin(uv.x*81.7-t*1.1);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
export const auroraFrag = noise + /* glsl */ `
varying vec2 vUv;uniform float t;uniform float o;
void main(){
 float x=vUv.x*6.2831853;vec2 c=vec2(cos(x),sin(x));
 float curt=fbm(vec3(c*4.,t*.12));float ray=vn(vec3(c*20.,t*.45));
 float y=vUv.y;
 float a=smoothstep(0.,.08,y)*pow(max(0.,1.-y),1.5)*smoothstep(.2,.6,curt)*(.5+.8*ray);
 vec3 col=mix(vec3(.2,1.,.55),vec3(.95,.25,.75),smoothstep(.2,.8,y));
 gl_FragColor=vec4(lin(col)*1.7,a*o);

 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;


// Estrellas y nebulosa: se dibujan una sola vez en un cubo y luego solo se leen
export const starsVert = /* glsl */ `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const starsFrag = noise + /* glsl */ `
varying vec3 d;
float star(vec3 v,float s,float th){vec3 p=v*s,i=floor(p),f=fract(p)-.5;float h=hash(i+.37);if(h<th)return 0.;vec3 o=(vec3(hash(i+3.1),hash(i+7.7),hash(i+5.3))-.5)*.5;
 float k=(h-th)/(1.-th);return smoothstep(.17*(.35+k),.0,length(f-o))*(.35+k);}
void main(){vec3 v=normalize(d);float n=fbm(v*2.6+3.),m=fbm(v*5.-2.);vec3 c=vec3(.07,.022,.11)*smoothstep(.42,.75,n)+vec3(.01,.05,.12)*smoothstep(.45,.8,m);
 float s=star(v,58.,.93)+star(v,120.,.95)*.7+star(v,24.,.965)*1.3;c+=s*mix(vec3(.75,.86,1.),vec3(1.,.86,.66),hash(floor(v*40.)))*1.25;gl_FragColor=vec4(sqrt(max(c,0.)),1.);}`;
// Cielo: degradado según la vertical del lugar; las estrellas se apagan de día
export const skyVert = /* glsl */ `
varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}`;
export const skyFrag = /* glsl */ `
varying vec3 d;uniform vec3 up;uniform vec3 top;uniform vec3 mid;uniform vec3 low;uniform float stars;uniform float hor;uniform samplerCube map;
void main(){vec3 v=normalize(d);float y=dot(v,up)-hor;
 vec3 c=mix(low,mid,smoothstep(-.02,.22,y));c=mix(c,top,smoothstep(.15,.75,y));c=mix(c,low*.55,smoothstep(-.02,-.35,y)*(1.-stars*.8));
 if(stars>.01){vec3 s=textureCube(map,v).rgb;c+=s*s*stars;}
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.004;gl_FragColor=vec4(max(c,0.),1.);
 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;

// Bruma que cruza la pantalla entre un lugar y otro
export const mistVert = /* glsl */ `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const mistFrag = noise + /* glsl */ `
varying vec2 vUv;uniform float o;uniform float t;uniform float wide;uniform vec3 mid;uniform vec3 low;
void main(){float n=fb2(vec3(vUv.x*wide*2.2+t*.25,vUv.y*2.6,t*.18));float a=smoothstep(n*.62,n*.62+.38,o);
 gl_FragColor=vec4(mix(low,mid,smoothstep(.25,.9,vUv.y))*(.94+n*.14),a);
#include <colorspace_fragment>
}`;

// Cortinas de aurora vistas desde el suelo
export const curtainVert = /* glsl */ `
varying vec2 vUv;uniform float t;uniform float ph;
void main(){vUv=uv;vec3 p=position;float x=p.x*.05;p.z+=sin(x*1.7+t*.22+ph)*9.+sin(x*4.3-t*.31+ph*2.)*3.2;p.y+=sin(x*1.1+t*.17+ph)*2.2;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
export const curtainFrag = noise + /* glsl */ `
varying vec2 vUv;uniform float t;uniform float o;uniform float ph;uniform float hit;
void main(){float x=vUv.x*26.+ph*5.,y=vUv.y;
 float fold=fb2(vec3(x*.32,t*.1,ph));float ray=vn(vec3(x*3.1,t*.5,ph))*.6+vn(vec3(x*8.,t*.8,ph))*.4;
 float base=.06+.1*fold;float a=smoothstep(base-.06,base+.05,y)*pow(max(0.,1.-y),1.55)*smoothstep(.34,.72,fold)*(.2+.85*ray)*smoothstep(0.,.1,vUv.x)*smoothstep(1.,.9,vUv.x);
 vec3 c=mix(vec3(.25,1.,.55),vec3(.15,.85,.9),smoothstep(.15,.45,y));c=mix(c,vec3(.85,.3,.95),smoothstep(.35,.8,y));c=mix(c,vec3(.8,1.,.7),smoothstep(base+.1,base,y)*.6);
 gl_FragColor=vec4(lin(c)*(.95+hit),a*o);
 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;

// Halo de aire alrededor de la Tierra
export const airVert = /* glsl */ `varying vec3 n;varying vec3 p;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);p=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
export const airFrag = noise + /* glsl */ `varying vec3 n;varying vec3 p;uniform float o;uniform vec3 col;void main(){float f=clamp(dot(-n,p),0.,1.);gl_FragColor=vec4(lin(col)*1.3,pow(f,2.6)*2.4*o);
 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;
// Escudo: borde brillante y malla de hexágonos
export const shieldFrag = noise + /* glsl */ `varying vec3 n;varying vec3 p;varying vec3 q;uniform float o;uniform float t;uniform float hit;
float hx(vec2 u){vec2 s=vec2(1.,1.732);vec4 c=floor(vec4(u,u-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(u-c.xy*s,u-(c.zw+.5)*s);vec2 a=abs(dot(h.xy,h.xy)<dot(h.zw,h.zw)?h.xy:h.zw);return max(dot(a,s*.5),a.x);}
void main(){float f=clamp(1.-abs(dot(n,p)),0.,1.);float g=smoothstep(.44,.5,hx(q.xy*1.05));float w=smoothstep(.35,0.,abs(fract(q.x*.07-t*.18)-.5));
 float a=pow(f,3.)*.95+g*(.05+.35*pow(f,1.4)+w*.16)+hit*(g*.5+.1);gl_FragColor=vec4(lin(vec3(.35,.86,1.))*(.8+hit),a*.62*o);
 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;
export const shieldVert = /* glsl */ `varying vec3 n;varying vec3 p;varying vec3 q;void main(){q=position*8.;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);p=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;

// Viento solar: corre en la dirección -b → +b dentro de una caja que acompaña a la cámara
export const windVert = /* glsl */ `
attribute vec4 seed;uniform float t;uniform vec3 at;uniform vec3 size;uniform vec3 dir;uniform float px;varying float v;
void main(){vec3 s=seed.xyz*size+dir*t*(18.+30.*seed.w)*size.x*.012;vec3 p=mod(s-at+size*.5,size)-size*.5;v=(.3+.7*seed.w)*smoothstep(.5,.3,max(abs(p.x)/size.x,max(abs(p.y)/size.y,abs(p.z)/size.z)));
 vec4 m=viewMatrix*vec4(p+at,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(px*size.x*.9*(.4+seed.w*seed.w)/-m.z,1.,px*5.);}`;
export const windFrag = noise + /* glsl */ `
varying float v;uniform float o;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(lin(mix(vec3(1.,.5,.15),vec3(1.,.9,.6),v))*1.5,smoothstep(.5,.0,r)*v*o);
 gl_FragColor=clamp(gl_FragColor,0.,8.);
#include <colorspace_fragment>
}`;
