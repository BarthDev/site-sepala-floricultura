import * as THREE from 'three'
import { Fundo } from './fundo'

const FORA = 0, FLOR = 1, LIVRE = 2, SOLTA = 3
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), X = new THREE.Vector3(1, 0, 0)

// Todas as pétalas do site: flor da abertura, vento ambiente e tempestades.
export class Petalas {
  constructor(atlas, { total, flor, ambiente }) {
    this.n = total; this.nFlor = flor; this.nAmb = ambiente
    this.progresso = 0      // 0 espalhadas → 1 flor montada
    this.zoom = 1           // mergulho da câmera na flor
    this.centro = new THREE.Vector3(0, 0.55, 0)
    this.vento = new THREE.Vector3(-0.35, -0.32, 0)
    this.meia = { x: 6, y: 3.4 }
    this.cores = [new THREE.Color(1, 0, 0)]
    this.altPx = 800
    this.p = Array.from({ length: total }, () => ({
      modo: FORA, pos: new THREE.Vector3(), vel: new THREE.Vector3(), q: new THREE.Quaternion(),
      eixo: V.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().clone(), giro: rnd(0.5, 2.2),
      s: 0.3, alvoS: 0.3, cor: new THREE.Color(), cel: 0, a: 0, idade: 0, atraso: 0, fase: rnd(6.28), casa: null, luz: 1,
    }))
    this.ordem = this.p.map((_, i) => i)

    const g = new THREE.InstancedBufferGeometry()
    const base = new THREE.PlaneGeometry(1, 1, 6, 6)
    g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv
    g.instanceCount = 0
    const at = (nome, t) => {
      const b = new THREE.InstancedBufferAttribute(new Float32Array(total * t), t)
      b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, b); return b
    }
    this.at = { iP: at('iP', 4), iQ: at('iQ', 4), iV: at('iV', 4), iC: at('iC', 4), iM: at('iM', 4) }
    this.malha = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { map: { value: atlas } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `
      attribute vec4 iP,iQ,iV,iC; attribute vec4 iM;
      varying vec2 v; varying vec4 c; varying float vB,vL;
      vec3 gira(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
      void main(){
        vec3 p=position; float r=dot(p.xy,p.xy);
        p.z+=r*.7*iM.z; vec3 no=normalize(vec3(-p.xy*1.4*iM.z,1.));
        p=gira(iQ,p); no=gira(iQ,no);
        p+=iV.xyz*dot(p,iV.xyz)*iV.w;
        vL=.9+.2*abs(dot(no,normalize(vec3(-.4,.6,.8))));
        vL*=mix(1.,.34+.95*smoothstep(-.42,.34,position.y),iM.w);
        vec2 cel=vec2(mod(iM.x,4.),3.-floor(iM.x/4.));
        v=(cel+uv)*.25; c=iC; vB=iM.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(iP.xyz+p*iP.w,1.);
      }`,
      fragmentShader: `
      varying vec2 v; varying vec4 c; varying float vB,vL; uniform sampler2D map;
      void main(){
        vec4 t;
        if(vB<.8) t=textureLod(map,v,vB);
        else{ float o=exp2(vB)/1024.*.62;
          t=(textureLod(map,v+vec2(o,o*.4),vB)+textureLod(map,v+vec2(-o*.4,o),vB)+textureLod(map,v-vec2(o,o*.4),vB)+textureLod(map,v-vec2(-o*.4,o),vB))*.25; }
        if(t.a<.01) discard;
        gl_FragColor=vec4(t.rgb*c.rgb*vL,t.a)*c.a;
      }`,
    }))
    this.malha.frustumCulled = false; this.malha.renderOrder = 2

    // casas da flor: filotaxia, de dentro para fora
    for (let i = 0; i < flor; i++) {
      const k = i / flor, p = this.p[i]
      const ang = i * 2.39996, r = 0.01 + 1.0 * Math.pow(k, 0.72) + (i % 4 === 0 ? 0.04 : 0)
      p.modo = FLOR
      p.casa = { ang, r, z: 0.75 * (1 - k), s: (0.24 + 0.82 * Math.pow(k, 0.6)) * rnd(0.88, 1.14), incl: i < 8 ? 0.35 : 0.95 - 0.8 * k + rnd(-0.12, 0.12), r0: rnd(1.6, 4.2), v: rnd(1.6, 3.2), z0: rnd(-2, 3.5), k }
      p.cel = [0, 3, 4][i % 3]; p.luz = 0.72 + 0.38 * k + rnd(-0.1, 0.16)
      p.atraso = k * 0.35 + rnd(0.12)
      p.q0 = new THREE.Quaternion().random()
    }
  }
  paleta(cores) { this.cores = cores.map((h) => { const c = new THREE.Color(); Fundo.cor(c, h); return c }) }
  pinta(p, folhas = 0.16) {
    if (Math.random() < folhas) { p.cel = 6 + ((Math.random() * 3) | 0); p.cor.setRGB(1.05, 1.1, 0.95) }
    else { p.cel = (Math.random() * 6) | 0; p.cor.copy(this.cores[(Math.random() * this.cores.length) | 0]) }
    p.luz = rnd(0.85, 1.08)
  }
  pintaFlor() { for (let i = 0; i < this.nFlor; i++) this.p[i].cor.copy(this.cores[i % 7 === 0 ? 1 : i % 5 === 0 ? 2 : 0]) }
  z() { return Math.random() < 0.16 ? rnd(3.2, 6) : rnd(-4.5, 1.8) }
  // abre a flor: as pétalas voam para longe do centro, passando pela câmera
  explode() {
    for (let i = 0; i < this.nFlor; i++) {
      const p = this.p[i]; if (p.modo !== FLOR) continue
      p.modo = LIVRE; V.copy(p.pos).sub(this.centro); V.z = 0; V.normalize()
      p.vel.set(V.x * rnd(5, 17), V.y * rnd(5, 17), rnd(-9, 7)); p.alvoS = rnd(0.24, 0.6)
      p.giro = rnd(1, 4); p.vida = 1
      if (Math.random() < 0.18) { p.cel = 6 + ((Math.random() * 3) | 0); p.cor.setRGB(1.05, 1.1, 0.95) }
    }
  }
  semeia(n = this.nAmb) {
    let k = 0
    for (const p of this.p) {
      if (k >= n) break
      if (p.modo !== FORA) continue
      p.modo = LIVRE; p.pos.set(rnd(-7, 7), rnd(-4, 4), this.z()); p.vel.copy(this.vento); p.s = 0; p.alvoS = rnd(0.2, 0.46)
      p.a = 0; p.q.random(); p.giro = rnd(0.4, 1.8); this.pinta(p); k++
    }
  }
  livres() { return this.p.filter((p) => p.modo === FORA) }
  // pétalas que se soltam do buquê, mantendo a silhueta por um instante
  desfaz(centro, esc, dir, n) {
    const l = this.livres()
    for (let i = 0; i < Math.min(n, l.length); i++) {
      const p = l[i]; this.pinta(p, 0.14)
      const a = rnd(6.283), r = Math.sqrt(Math.random())
      if (Math.random() < 0.8) p.pos.set(Math.cos(a) * r * 1.75, 0.95 + Math.sin(a) * r * 1.4, rnd(0.2, 1.3))
      else p.pos.set(rnd(-0.8, 0.8), rnd(-2.5, -0.6), rnd(0, 0.5))
      const px = p.pos.x
      p.pos.multiplyScalar(esc).add(centro)
      p.modo = SOLTA; p.idade = 0; p.a = 0; p.s = 0.1; p.alvoS = rnd(0.2, 0.42) * esc; p.q.random(); p.giro = rnd(2, 6)
      p.atraso = 0.1 + (dir > 0 ? 1.75 - px : px + 1.75) * 0.035 + rnd(0.12); p.dir = dir
      p.vel.set(rnd(-0.8, 0.8), rnd(-0.4, 1), rnd(-0.5, 1.5))
    }
  }
  rajada(dir, n) {
    const l = this.livres()
    for (let i = 0; i < Math.min(n, l.length); i++) {
      const p = l[i]; this.pinta(p, 0.15)
      const perto = Math.random() < 0.38
      p.modo = LIVRE; p.a = 1; p.idade = 0
      p.pos.set(dir * rnd(this.meia.x + 1, this.meia.x + 13), rnd(-4.4, 4.4), perto ? rnd(3, 6.3) : rnd(-4, 2))
      p.vel.set(-dir * rnd(15, 30), rnd(-2, 2), 0); p.s = p.alvoS = rnd(0.26, perto ? 0.72 : 0.52)
      p.q.random(); p.giro = rnd(2, 7); p.rajada = rnd(0.35, 0.75); p.dirR = dir
    }
  }
  atualiza(dt, t, cam) {
    const n = this.n; let sopro = 0; const amort = Math.exp(-2.1 * dt)
    let ativos = 0
    for (const p of this.p) if (p.modo === LIVRE) ativos++
    sopro = 1 + 6 * clamp((ativos - this.nAmb * 1.15) / 90) // sobras saem mais rápido
    for (let i = 0; i < n; i++) {
      const p = this.p[i]
      if (p.modo === FORA) continue
      if (p.modo === FLOR) {
        const c = p.casa, e = easeInOut(clamp((this.progresso * 1.5 - p.atraso) / 1))
        const ang = c.ang + (1 - e) * c.v + t * 0.12, r = c.r * e + c.r0 * (1 - e) * (1 + 0.1 * Math.sin(t * 2 + p.fase))
        const resp = 1 + Math.sin(t * 1.6 - c.k * 3) * 0.012, g = this.zoom
        p.pos.set(Math.cos(ang) * r * g * resp, Math.sin(ang) * r * g * resp, (c.z * e + c.z0 * (1 - e)) * Math.min(g, 5)).multiplyScalar(0.82).add(this.centro)
        Q.setFromAxisAngle(Z, ang - Math.PI / 2 + (i % 3 === 1 ? 0.25 : 0)); Q2.setFromAxisAngle(X, c.incl); Q.multiply(Q2)
        Q2.setFromAxisAngle(p.eixo, t * p.giro * 1.4).multiply(p.q0)
        p.q.copy(Q2).slerp(Q, e)
        p.s = (0.3 + (c.s - 0.3) * e) * g * 0.95; p.a = clamp(this.progresso * 9 - p.atraso * 2.5)
        p.vel.set(-Math.sin(ang), Math.cos(ang), 0).multiplyScalar((1 - e) * e * 7)
        continue
      }
      p.idade += dt
      if (p.modo === SOLTA) {
        const u = p.idade - p.atraso
        p.a = clamp(p.idade * 9 + 0.0); p.s += (p.alvoS - p.s) * Math.min(1, dt * 12)
        const f = clamp(u / 0.5)
        if (u > 0) {
          p.vel.x += (-p.dir * (9 + Math.sin(p.fase) * 4) - p.vel.x) * dt * 2.4 * f
          p.vel.y += (Math.sin(p.pos.x * 1.1 + t * 3 + p.fase) * 3.4 - p.vel.y) * dt * 2.2
          if (u > 0.75) { p.modo = LIVRE; p.rajada = 0 }
        }
      } else {
        if (p.rajada > 0) { p.rajada -= dt; p.vel.y += Math.sin(p.pos.x * 0.8 + p.fase) * 9 * dt }
        else {
          const ax = this.vento.x * sopro * (1 + 0.5 * Math.sin(p.fase)) + Math.sin(t * 0.7 + p.fase) * 0.22
          const ay = this.vento.y * (1 + 0.4 * Math.cos(p.fase)) + Math.cos(t * 0.9 + p.fase * 2) * 0.16
          p.vel.x = ax + (p.vel.x - ax) * amort; p.vel.y = ay + (p.vel.y - ay) * amort; p.vel.z *= amort
        }
        p.a = Math.min(1, p.a + dt * 2); p.s += (p.alvoS - p.s) * Math.min(1, dt * 4.5)
      }
      p.pos.addScaledVector(p.vel, dt)
      Q.setFromAxisAngle(p.eixo, p.giro * dt * (0.5 + Math.min(3, p.vel.length() * 0.25))); p.q.premultiply(Q)
      // saiu do quadro: volta com a cor da cena atual, ou descansa
      const esc = (10 - p.pos.z) / 10, mx = this.meia.x * esc + 1, my = this.meia.y * esc + 0.8
      const saiu = (p.pos.x < -mx && p.vel.x < 0) || (p.pos.x > mx && p.vel.x > 0) || (p.pos.y < -my && p.vel.y < 0) || (p.pos.y > my && p.vel.y > 0) || p.pos.z > 8.6
      if (saiu && p.modo === LIVRE && !(p.rajada > 0 && p.dirR * p.pos.x > 0)) {
        if (ativos > this.nAmb) { p.modo = FORA; ativos-- }
        else {
          p.pos.z = this.z(); const e2 = (10 - p.pos.z) / 10
          if (Math.random() < 0.55) p.pos.set(rnd(-1, 1) * this.meia.x * e2, this.meia.y * e2 + 0.7, p.pos.z)
          else p.pos.set(-Math.sign(this.vento.x || -1) * (this.meia.x * e2 + 0.9), rnd(-0.6, 1) * this.meia.y * e2, p.pos.z)
          p.vel.copy(this.vento); p.alvoS = p.s = rnd(0.2, 0.46); p.rajada = 0; this.pinta(p)
        }
      }
    }
    this.ordem.sort((a, b) => this.p[a].pos.z - this.p[b].pos.z)
    const { iP, iQ, iV, iC, iM } = this.at
    let k = 0
    for (const i of this.ordem) {
      const p = this.p[i]; if (p.modo === FORA || p.a <= 0.003) continue
      const vel = p.vel.length(), dist = Math.max(0.4, cam.position.z - p.pos.z)
      iP.setXYZW(k, p.pos.x, p.pos.y, p.pos.z, p.s); iQ.setXYZW(k, p.q.x, p.q.y, p.q.z, p.q.w)
      const iv = vel > 0.01 ? 1 / vel : 0
      iV.setXYZW(k, p.vel.x * iv, p.vel.y * iv, p.vel.z * iv, Math.min(2.4, Math.max(0, vel - 2) * 0.085))
      const px = (p.s / dist) * this.altPx * 1.6, nitido = Math.max(0, Math.log2(256 / Math.max(px, 1)))
      const foco = p.modo === FLOR ? (1 - clamp(this.progresso * 1.6)) * Math.abs(p.pos.z) * 0.5 : p.pos.z > 1.8 ? (p.pos.z - 1.8) * 1.15 : Math.max(0, -p.pos.z - 1.2) * 0.6
      const borr = Math.min(5, Math.max(nitido, foco + Math.max(0, vel - 5) * 0.11))
      iC.setXYZW(k, p.cor.r * p.luz, p.cor.g * p.luz, p.cor.b * p.luz, p.a * (p.pos.z > 3 ? 0.88 : 1))
      iM.setXYZW(k, p.cel, borr, p.modo === FLOR ? 0.7 : 1, p.modo === FLOR ? this.progresso : 0)
      k++
    }
    this.malha.geometry.instanceCount = k
    for (const b of [iP, iQ, iV, iC, iM]) b.needsUpdate = true
  }
}
