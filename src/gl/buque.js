import * as THREE from 'three'

// Buquê em relevo: a foto recortada é projetada sobre uma malha curva,
// então gira com profundidade real. Também se dissolve em ruído na troca.
const RUIDO = `
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`

export const ALTURA = 5.7
export class Buque extends THREE.Group {
  constructor() {
    super()
    this.u = { map: { value: null }, uDis: { value: 1 }, uT: { value: 0 }, uLuz: { value: 0 }, uDir: { value: 1 } }
    const geo = new THREE.PlaneGeometry(ALTURA * 0.75, ALTURA, 90, 120)
    const vertex = `
      varying vec2 v; varying float vZ; uniform float uT,uDis,uDir; uniform sampler2D map;
      void main(){
        v=uv; vec3 p=position;
        vec2 d=(uv-vec2(.5,.66))/vec2(.5,.36);
        float copa=sqrt(max(0.,1.-dot(d,d)));
        vec2 l=(uv-vec2(.49,.345))/vec2(.3,.09);
        float laco=exp(-dot(l,l)*1.6);
        vec4 s=textureLod(map,uv,4.5);
        float lum=dot(s.rgb,vec3(.33));
        p.z+=copa*.85+laco*.32+lum*.22*copa;
        vZ=copa;
        float cauda=smoothstep(.34,.02,uv.y)*smoothstep(.1,.32,abs(uv.x-.48));
        p.x+=sin(uT*1.5+uv.y*7.)*.045*cauda; p.z+=cos(uT*1.2+uv.y*6.+uv.x*3.)*.12*cauda;
        p.x-=uDir*uDis*uDis*(.6+copa)*.5;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`
    this.malha = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, side: THREE.DoubleSide, vertexShader: vertex,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      fragmentShader: `
      varying vec2 v; varying float vZ; uniform sampler2D map; uniform float uDis,uLuz,uDir; ${RUIDO}
      void main(){
        vec4 c=texture2D(map,v);
        float k=n(v*vec2(17.,23.))*.55+n(v*vec2(42.,56.))*.25+(uDir>0.?v.x:1.-v.x)*.2;
        float a=smoothstep(uDis*1.12-.1,uDis*1.12,k+.001);
        c*=a; if(c.a<.04) discard;
        c.rgb*=1.+uLuz*(v.x-.5)*.9;
        gl_FragColor=c;
      }`,
    }))
    this.malha.renderOrder = 0
    this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(ALTURA * 0.75, ALTURA), new THREE.ShaderMaterial({
      uniforms: { ...this.u, uF: { value: 0.3 } }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D map;uniform float uDis,uF;
      void main(){float a=0.;for(int i=0;i<8;i++){float t=float(i)*.785;a+=textureLod(map,v+vec2(cos(t),sin(t))*.022,5.).a;}
        gl_FragColor=vec4(0.,0.,0.,a/8.*uF*(1.-uDis));}`,
    }))
    this.sombra.position.set(0.35, -0.22, -0.9); this.sombra.scale.setScalar(1.04)
    this.sombra.renderOrder = -1
    this.add(this.sombra, this.malha)
  }
}
