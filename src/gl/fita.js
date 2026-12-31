import * as THREE from 'three'
import { Fundo } from './fundo'

// Fita de cetim que orbita o buquê: passa por trás e pela frente.
export class Fita extends THREE.Mesh {
  constructor() {
    const u = { uT: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, uR: { value: 2.35 }, uSolta: { value: 0 }, cor: { value: new THREE.Color() } }
    super(new THREE.PlaneGeometry(1, 1, 220, 2), new THREE.ShaderMaterial({
      uniforms: u, side: THREE.DoubleSide, transparent: true,
      vertexShader: `
      varying vec2 v; varying float vL; uniform float uT,uA,uB,uR,uSolta;
      vec3 c(float s){
        float a=s*8.2+uT*.22+2.2;
        float r=uR+sin(s*5.+uT*.6)*.16;
        vec3 o=vec3(cos(a)*r,(.5-s)*1.5+sin(a*1.5+uT*.7)*.22,sin(a)*r*.92);
        vec3 f=vec3((s-.5)*15.,sin(s*7.+uT*2.)*.5+(.5-s)*1.2,2.2+sin(s*4.)*1.);
        return mix(o,f,uSolta);
      }
      void main(){
        v=uv; float s=mix(uA,uB,uv.x);
        vec3 p=c(s),q=normalize(c(s+.004)-p);
        float g=s*9.+uT*.5;
        vec3 w=normalize(cross(q,normalize(vec3(sin(g)*.55,.25,cos(g)))));
        if(w.y<0.)w=-w;
        float larg=.145*smoothstep(0.,.05,uv.x)*smoothstep(1.,.95,uv.x);
        p+=w*(uv.y-.5)*larg;
        vL=abs(dot(normalize(cross(q,w)),normalize(vec3(.35,.5,.9))));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `varying vec2 v;varying float vL;uniform vec3 cor;uniform float uA,uB;
      void main(){ if(uB-uA<.004)discard;
        float fio=sin(v.y*60.)*.02;
        vec3 c=cor*(.52+.5*vL+fio)+pow(vL,18.)*.22;
        gl_FragColor=vec4(c,1.);}`,
    }))
    this.u = u; this.frustumCulled = false; this.renderOrder = 1
  }
  cor(hex) { Fundo.cor(this.u.cor.value, hex) }
}
