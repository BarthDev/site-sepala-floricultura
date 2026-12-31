import { useCallback, useEffect, useRef, useState } from 'react'
import { Palco } from './gl/palco'
import { CENAS, TOTAL, tema } from './data/cenas'
import { MARCA, SLOGAN } from './config'
import { useLoja } from './loja'
import CenaTexto from './components/CenaTexto'
import Moldura from './components/Moldura'
import Cartao from './components/Cartao'
import Painel from './components/Painel'

export default function App() {
  const fundo = useRef(null), frente = useRef(null), palco = useRef(null)
  const { fase, cena, saindo, escolhido, painel, set } = useLoja()
  const [primeira, setPrimeira] = useState(true)
  const [falha, setFalha] = useState(false)

  const ir = useCallback((i, foto) => {
    const s = useLoja.getState()
    if (s.ocupado || s.fase !== 'pronto' || i < 0 || i > TOTAL) return
    const mesma = i === s.cena
    if (mesma && (foto === undefined || foto === s.escolhido)) return
    const alvo = foto ?? (i < TOTAL ? i : s.escolhido)
    const dir = mesma ? (alvo > s.escolhido ? 1 : -1) : i > s.cena ? 1 : -1
    set({ ocupado: true, saindo: !mesma, escolhido: alvo })
    setPrimeira(false)
    const trocar = () => { if (!mesma) set({ cena: i, saindo: false }) }
    const liberar = () => set({ ocupado: false })
    if (palco.current?.pet) palco.current.vai(i, dir, alvo, trocar, liberar)
    else { trocar(); liberar() }   // sem WebGL: troca simples
  }, [set])

  useEffect(() => {
    let p
    try { p = new Palco(fundo.current, frente.current) } catch { setFalha(true); set({ fase: 'pronto', ocupado: false }); return }
    palco.current = p
    if (import.meta.env.DEV) window.__palco = p
    const q = Number(new URLSearchParams(location.search).get('cena'))
    p.carrega().then(() => {
      if (!p.vivo) return
      if (q >= 1 && q <= TOTAL + 1) {   // atalho: ?cena=3 abre direto
        p.direto(q - 1); set({ cena: q - 1, escolhido: Math.min(q - 1, TOTAL - 1), fase: 'pronto', ocupado: false }); return
      }
      p.abertura({
        aoMontar: () => set({ fase: 'montando' }),
        aoMergulhar: () => set({ fase: 'mergulho' }),
        aoChegar: () => { set({ fase: 'pronto' }); setTimeout(() => set({ ocupado: false }), 900) },
      })
    }).catch(() => { setFalha(true); set({ fase: 'pronto', ocupado: false }) })
    return () => p.destroi()
  }, [set])

  // roda do mouse, teclado e toque trocam de cena
  useEffect(() => {
    let soma = 0, ultimo = 0, y0 = 0, x0 = 0, dentro = false
    const passo = (d) => ir(useLoja.getState().cena + d)
    const rolavel = (alvo, d) => {
      const el = alvo.closest?.('[data-rola]'); if (!el) return false
      if (el.tagName === 'DIALOG') return true
      return d > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2
    }
    const roda = (e) => {
      if (e.ctrlKey || rolavel(e.target, e.deltaY)) return
      const agora = performance.now(); if (agora - ultimo > 220) soma = 0
      ultimo = agora; soma += e.deltaY
      if (Math.abs(soma) > 45) { passo(Math.sign(soma)); soma = 0 }
    }
    const tecla = (e) => {
      if (useLoja.getState().painel || /INPUT|TEXTAREA/.test(e.target.tagName)) return
      const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key]
      if (d) { e.preventDefault(); passo(d) }
    }
    const toca = (e) => { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dentro = false }
    const solta = (e) => {
      const dy = y0 - e.changedTouches[0].clientY, dx = x0 - e.changedTouches[0].clientX
      const d = Math.abs(dy) > Math.abs(dx) ? dy : dx
      if (Math.abs(d) > 48 && !dentro && !(d === dy && rolavel(e.target, dy))) passo(Math.sign(d))
    }
    addEventListener('wheel', roda, { passive: true }); addEventListener('keydown', tecla)
    addEventListener('touchstart', toca, { passive: true }); addEventListener('touchend', solta, { passive: true })
    return () => { removeEventListener('wheel', roda); removeEventListener('keydown', tecla); removeEventListener('touchstart', toca); removeEventListener('touchend', solta) }
  }, [ir])

  const pronto = fase === 'pronto'
  const alvo = tema(cena)
  useEffect(() => {
    const r = document.documentElement.style
    if (pronto) { r.setProperty('--tinta', alvo.tinta); r.setProperty('--destaque', alvo.destaque) }
  }, [pronto, alvo])

  return (
    <main className="fixed inset-0 overflow-hidden">
      <canvas ref={fundo} className="absolute inset-0 size-full" aria-hidden="true" />
      {falha && <div className="absolute inset-0" style={{ background: alvo.fundo[0] }} />}

      {pronto && cena < TOTAL && (
        <CenaTexto key={cena} c={CENAS[cena]} i={cena} saindo={saindo} atraso={primeira ? 0.15 : 0.5} onEscolher={() => ir(TOTAL, cena)} />
      )}

      <canvas ref={frente} className="pointer-events-none absolute inset-0 z-10 size-full" aria-hidden="true" />
      {falha && cena < TOTAL && <img src={CENAS[cena].img} alt="" className="pointer-events-none absolute left-[58%] top-1/2 h-[80vh] -translate-x-1/2 -translate-y-1/2" />}

      {pronto && cena === TOTAL && (
        <div className="absolute inset-0 z-20">
          <Cartao saindo={saindo} escolhido={escolhido} onEscolher={(i) => ir(TOTAL, i)} onEnviar={() => palco.current?.pet && palco.current.festa()} />
        </div>
      )}

      {!pronto && (
        <div className={`absolute inset-x-0 top-[72%] z-20 text-center text-[#2a1c19] transition-all duration-700 ${fase === 'montando' ? 'opacity-100' : 'translate-y-2 opacity-0 blur-sm'}`}>
          <h1 className="font-display text-6xl italic leading-none">{MARCA}</h1>
          <p className="mt-4 text-sm">{SLOGAN}</p>
        </div>
      )}

      <Moldura cena={cena} ir={ir} abrir={(p) => set({ painel: p })} visivel={pronto} />
      <Painel tipo={painel} fechar={() => set({ painel: null })} ir={ir} />
    </main>
  )
}
