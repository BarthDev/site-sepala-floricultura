import * as THREE from 'three'
import gsap from 'gsap'
import { ATLAS, CENAS, TOTAL, tema } from '../data/cenas'
import { Fundo } from './fundo'
import { Buque } from './buque'
import { Fita } from './fita'
import { Petalas } from './petalas'

const calmo = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export class Palco {
  constructor(cvFundo, cvFrente) {
    this.fundo = new Fundo(cvFundo)
    this.r = new THREE.WebGLRenderer({ canvas: cvFrente, alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.r.setClearColor(0, 0)
    this.cena = new THREE.Scene()
    this.cam = new THREE.PerspectiveCamera(35, 1, 0.1, 60); this.cam.position.z = 10
    this.ancora = new THREE.Vector3(); this.escala = 1
    this.mouse = { x: 0, y: 0, sx: 0, sy: 0 }
    this.m = { ry: 0, esc: 1, fy: 0 }   // valores animados do buquê
    this.buque = new Buque(); this.fita = new Fita()
    this.eixo = new THREE.Group(); this.eixo.add(this.buque, this.fita); this.cena.add(this.eixo)
    this.buque.visible = false
    this.tex = []; this.t = 0; this.vivo = true
  }
  async carrega(onProgresso) {
    const L = new THREE.TextureLoader()
    let feito = 0; const passo = () => onProgresso?.(++feito / 2)
    const ler = async (url) => {
      const t = await L.loadAsync(url)
      t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter
      t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace
      return t
    }
    this.ler = (i) => (this.tex[i] ??= ler(CENAS[i].img))
    const [atlas] = await Promise.all([ler(ATLAS).then((t) => (passo(), t)), this.ler(0).then(passo)])
    const pequeno = innerWidth < 768
    this.pet = new Petalas(atlas, pequeno ? { total: 330, flor: 110, ambiente: 34 } : { total: 720, flor: 132, ambiente: 78 })
    this.cena.add(this.pet.malha)
    this.tamanho()
    addEventListener('resize', this.tamanho)
    addEventListener('pointermove', this.move, { passive: true })
    gsap.ticker.lagSmoothing(100, 33)
    gsap.ticker.add(this.quadro)
    // as outras fotos carregam em segundo plano e já sobem para a GPU
    ;(async () => { for (let i = 1; i < TOTAL; i++) { const t = await this.ler(i); if (this.vivo) this.r.initTexture(t) } })()
  }
  tamanho = () => {
    const w = innerWidth, h = innerHeight, asp = w / h
    this.r.setPixelRatio(Math.min(devicePixelRatio, w < 768 ? 2 : 1.75)); this.r.setSize(w, h, false)
    this.fundo.tamanho(w, h)
    this.cam.aspect = asp; this.cam.updateProjectionMatrix()
    const my = Math.tan((35 * Math.PI) / 360) * 10, mx = my * asp
    this.pet.meia = { x: mx, y: my }; this.pet.altPx = h * this.r.getPixelRatio()
    this.retrato = asp < 0.9
    if (this.retrato) { this.escala = Math.min(0.62, (mx * 2) / 4.9); this.ancora.set(0, my * 0.36, 0) }
    else { this.escala = Math.min(0.96, asp / 1.75); this.ancora.set(mx * 0.17, 0.05, 0); if (h < 500) { this.escala = 0.8; this.ancora.set(mx * 0.12, -0.3, 0) } }
    this.colocar(this.noFinal)
  }
  colocar(final) {
    this.noFinal = final
    const mx = this.pet.meia.x
    this.alvo = final && !this.retrato ? { x: mx * 0.48, y: 0.05, s: this.escala * 0.9 }
      : final ? { x: mx * 0.66, y: this.pet.meia.y * 0.66, s: 0.2 }
      : { x: this.ancora.x, y: this.ancora.y, s: this.escala }
  }
  move = (e) => { this.mouse.x = (e.clientX / innerWidth) * 2 - 1; this.mouse.y = (e.clientY / innerHeight) * 2 - 1 }
  quadro = (_, dms) => {
    const dt = Math.min(0.04, dms / 1000); this.t += dt
    const { mouse: m, t } = this, k = 1 - Math.exp(-4 * dt)
    m.sx += (m.x - m.sx) * k; m.sy += (m.y - m.sy) * k
    this.cam.position.set(m.sx * 0.45, -m.sy * 0.28, 10); this.cam.lookAt(0, 0, 0)
    const e = this.eixo; e.position.set(this.alvo.x, this.alvo.y + Math.sin(t * 0.9) * 0.05, 0); e.scale.setScalar(this.alvo.s)
    const b = this.buque
    b.rotation.set(m.sy * 0.1, this.m.ry + Math.sin(t * 0.55) * 0.2 + m.sx * 0.28, -0.05 + Math.sin(t * 0.7) * 0.018)
    b.scale.setScalar(this.m.esc)
    b.u.uT.value = t; b.u.uLuz.value = Math.sin(b.rotation.y) * -0.9
    this.fita.u.uT.value = t
    this.pet.atualiza(dt, t, this.cam)
    this.fundo.render(t); this.r.render(this.cena, this.cam)
  }
  poeBuque(i) {
    const f = this.tex[i]; this.foto = i
    f.then((t) => { if (this.foto === i) { this.buque.u.map.value = t; this.buque.visible = true } })
  }
  entraBuque(tl, em, dir) {
    const u = this.buque.u
    tl.set(u.uDir, { value: -dir }, em)
      .fromTo(u.uDis, { value: 1 }, { value: 0, duration: 0.8, ease: 'power2.out' }, em)
      .fromTo(this.m, { ry: dir * 1.25, esc: 0.86 }, { ry: 0, esc: 1, duration: 1.5, ease: 'power3.out' }, em)
  }
  /* Abertura: redemoinho → flor → mergulho → primeira cena */
  abertura({ aoMontar, aoMergulhar, aoChegar }) {
    const t0 = tema(0), p = this.pet, F = this.fundo, f = this.fita.u
    F.define('a', { fundo: ['#f8f5ec', '#ebe6d8'], nuvem: '#f3efe4' }); F.define('b', t0)
    p.paleta(t0.petalas); p.pintaFlor(); this.fita.cor(t0.fita); this.ler(0); this.poeBuque(0)
    if (calmo()) { this.direto(0); aoMergulhar(); aoChegar(); return }
    const tl = (this.tl = gsap.timeline())
    tl.to(p, { progresso: 1, duration: 2.5, ease: 'power1.inOut' }, 0)
      .call(aoMontar, null, 0.5)
      .call(aoMergulhar, null, 3.05)
      .to(p, { zoom: 9.5, duration: 1.15, ease: 'expo.in' }, 3.1)
      .to(p.centro, { y: 0, duration: 1.1, ease: 'power2.in' }, 3.1)
      .set(F.u.uMix, { value: 1 }, 4.2)
      .call(() => { p.explode(); p.semeia(26) }, null, 4.25)
      .set(f.uSolta, { value: 1 }, 4.3)
      .fromTo(f.uB, { value: 0 }, { value: 1, duration: 0.7, ease: 'power2.out' }, 4.35)
      .to(f.uSolta, { value: 0, duration: 1.3, ease: 'power3.inOut' }, 4.55)
      .call(aoChegar, null, 4.95)
    this.entraBuque(tl, 4.85, 1)
  }
  direto(i) {
    const c = tema(i), p = this.pet; this.temaAtual = c
    this.fundo.define('b', c); this.fundo.define('a', c); this.fundo.u.uMix.value = 1
    p.p.forEach((x) => (x.modo = 0)); p.paleta(c.petalas); p.semeia(); this.fita.cor(tema(Math.min(i, TOTAL - 1)).fita); this.fita.u.uB.value = 1
    this.colocar(i >= TOTAL); this.ler(Math.min(i, TOTAL - 1)); this.poeBuque(Math.min(i, TOTAL - 1)); this.buque.u.uDis.value = 0
    this.m.ry = 0; this.m.esc = 1
  }
  /* Tempestade de pétalas entre cenas. foto: qual buquê aparece (no cartão, o escolhido) */
  vai(i, dir, foto, aoTrocar, aoLiberar) {
    this.tl?.progress(1); gsap.killTweensOf(this.fundo.u.uFluxo)
    const c = tema(i), p = this.pet, F = this.fundo, f = this.fita.u, u = this.buque.u, leve = innerWidth < 768
    this.ler(foto)
    if (calmo()) { this.direto(i); this.ler(foto); this.poeBuque(foto); aoTrocar(); aoLiberar(); return }
    F.define('a', this.temaAtual ?? tema(0)); F.define('b', c); this.temaAtual = c
    F.u.uMix.value = 0; F.u.uDir.value = dir
    const corFita = new THREE.Color(); Fundo.cor(corFita, CENAS[foto].fita)
    const tl = (this.tl = gsap.timeline())
    tl.call(aoTrocar, null, 0.38).call(aoLiberar, null, 1.5)
    const centro = new THREE.Vector3(this.alvo.x, this.alvo.y, 0)
    p.desfaz(centro, this.alvo.s, dir, leve ? 90 : 190)
    p.paleta(c.petalas)
    tl.set(u.uDir, { value: dir }, 0)
      .to(u.uDis, { value: 1, duration: 0.5, ease: 'power1.in' }, 0.04)
      .to(this.m, { ry: -dir * 0.7, duration: 0.55, ease: 'power2.in' }, 0)
      .to(f.uA, { value: 1, duration: 0.5, ease: 'power2.in' }, 0)
      .call(() => p.rajada(dir, leve ? 90 : 270), null, 0.12)
      .to(F.u.uMix, { value: 1, duration: 1.05, ease: 'power1.inOut' }, 0.22)
      .to(F.u.uFluxo, { value: `+=${dir * 1.6}`, duration: 2, ease: 'power2.out' }, 0.05)
      .to(p.vento, { x: -dir * 1.1, duration: 0.4 }, 0.1)
      .to(p.vento, { x: -dir * 0.35, duration: 1.4 }, 1)
      .call(() => { this.colocar(i >= TOTAL); this.poeBuque(foto); f.uA.value = 0; f.uB.value = 0; f.cor.value.copy(corFita) }, null, 0.62)
      .set(f.uSolta, { value: 0.55 }, 0.63)
      .to(f.uB, { value: 1, duration: 1, ease: 'power2.out' }, 0.66)
      .to(f.uSolta, { value: 0, duration: 1.1, ease: 'power3.out' }, 0.66)
    this.entraBuque(tl, 0.72, dir)
  }
  festa() { this.pet.rajada(1, 110); this.pet.rajada(-1, 110) }
  destroi() {
    this.vivo = false; this.tl?.kill(); gsap.ticker.remove(this.quadro)
    removeEventListener('resize', this.tamanho); removeEventListener('pointermove', this.move)
    this.r.dispose(); this.fundo.r.dispose()
  }
}
