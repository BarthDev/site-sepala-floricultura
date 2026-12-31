import { MARCA } from '../config'
import { TOTAL } from '../data/cenas'

// Navegação, contador e controles fixos
export default function Moldura({ cena, ir, abrir, visivel }) {
  const link = 'min-h-11 text-[13px] underline-offset-8 hover:underline decoration-1'
  const v = `transition-opacity duration-1000 ${visivel ? 'opacity-100' : 'pointer-events-none opacity-0'}`
  const inerte = !visivel
  return (
    <div inert={inerte}>
      <header className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between px-[5vw] py-5 max-md:px-6 max-md:py-3 ${v}`}>
        <button onClick={() => ir(0)} className="font-display text-[28px] italic leading-none" aria-label={`${MARCA}, voltar ao início`}>{MARCA}</button>
        <nav className="flex items-center gap-9 max-md:gap-5" aria-label="Principal">
          <button className={link} onClick={() => abrir('buques')}>Buquês</button>
          <button className={`${link} max-md:hidden`} onClick={() => abrir('entrega')}>Entrega</button>
          <button className={link} onClick={() => ir(TOTAL)}>Escrever cartão</button>
        </nav>
      </header>

      <div className={`fixed bottom-8 left-[5vw] z-30 flex items-baseline gap-2 max-md:bottom-6 max-md:left-6 ${v} ${cena >= TOTAL ? 'invisible' : ''}`} aria-hidden="true">
        <span className="rotulo">Nº</span>
        <span className="block h-[1.1em] overflow-hidden font-display text-3xl leading-[1.1]">
          <span className="block transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)]" style={{ transform: `translateY(${(-cena * 100) / (TOTAL + 1)}%)` }}>
            {Array.from({ length: TOTAL + 1 }, (_, i) => <span key={i} className="block h-[1.1em]">{i < TOTAL ? `0${i + 1}` : '✉\uFE0E'}</span>)}
          </span>
        </span>
        <span className="rotulo">/ 0{TOTAL}</span>
      </div>

      <div className={`fixed bottom-7 right-[5vw] z-30 flex items-center gap-4 max-md:bottom-4 max-md:right-6 ${v} ${cena >= TOTAL ? 'max-md:hidden' : ''}`}>
        <div className="flex">
          {Array.from({ length: TOTAL + 1 }, (_, i) => (
            <button key={i} onClick={() => ir(i)} aria-label={i < TOTAL ? `Buquê ${i + 1}` : 'Cartão'} aria-current={i === cena}
              className="group flex h-11 items-center px-[3px]">
              <span className={`block h-px bg-current transition-all duration-700 ${i === cena ? 'w-10 opacity-100 max-md:w-7' : 'w-5 opacity-45 group-hover:opacity-100 max-md:w-3'}`} />
            </button>
          ))}
        </div>
        <button onClick={() => ir(cena >= TOTAL ? 0 : cena + 1)} aria-label={cena >= TOTAL ? 'Voltar ao primeiro buquê' : 'Próximo'}
          className="grid size-11 place-items-center rounded-full border border-current transition-transform duration-300 hover:scale-110">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" aria-hidden="true"
            className={`transition-transform duration-500 ${cena >= TOTAL ? 'rotate-180' : ''}`}><path d="M7 1v12M2 8l5 5 5-5" /></svg>
        </button>
      </div>
    </div>
  )
}
