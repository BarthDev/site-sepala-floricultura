import * as THREE from 'three'

// Fundo: degradê + nuvens desfocadas. A troca de cor varre a tela junto com o vento.
export class Fundo {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' })
    this.r.setPixelRatio(0.5)
    this.cena = new THREE.Scene()
    this.cam = new THREE.Camera()
    const c = () => ({ value: new THREE.Color() })
    this.u = {
      a1: c(), a2: c(), an: c(), b1: c(), b2: c(), bn: c(),
      uMix: { value: 0 }, uDir: { value: 1 }, uT: { value: 0 }, uAsp: { value: 1 }, uFluxo: { value: 0 },
    }
    this.cena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: this.u, depthTest: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `
      varying vec2 v; uniform vec3 a1,a2,an,b1,b2,bn; uniform float uMix,uDir,uT,uAsp,uFluxo;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
      vec3 tela(vec3 c1,vec3 c2,vec3 cn){
        vec2 p=(v-vec2(.58,.56))*vec2(uAsp,1.);
        vec3 c=mix(c1,c2,smoothstep(.05,1.05,length(p)));
        float k=fbm(vec2(v.x*uAsp*1.6+uFluxo+uT*.03,v.y*2.2-uT*.02));
        return mix(c,cn,smoothstep(.48,.86,k)*.55);
      }
      void main(){
        float x=uDir>0.?1.-v.x:v.x;
        float m=smoothstep(0.,.45,uMix*1.75-x*.8-fbm(v*vec2(uAsp,1.)*2.5+uFluxo)*.5);
        vec3 c=mix(tela(a1,a2,an),tela(b1,b2,bn),m);
        c+=(h(gl_FragCoord.xy+uT)-.5)/160.;
        gl_FragColor=vec4(c,1.);
      }`,
    })))
  }
  // cores em sRGB direto (o shader não converte)
  static cor(alvo, hex) {
    const n = parseInt(hex.slice(1), 16)
    alvo.r = (n >> 16) / 255; alvo.g = ((n >> 8) & 255) / 255; alvo.b = (n & 255) / 255
  }
  define(lado, t) {
    Fundo.cor(this.u[lado + '1'].value, t.fundo[0])
    Fundo.cor(this.u[lado + '2'].value, t.fundo[1])
    Fundo.cor(this.u[lado + 'n'].value, t.nuvem)
  }
  tamanho(w, h) { this.r.setSize(w, h, false); this.u.uAsp.value = w / h }
  render(t) { this.u.uT.value = t; this.r.render(this.cena, this.cam) }
}
