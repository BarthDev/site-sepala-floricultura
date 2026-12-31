import { reais } from '../data/cenas'

function Linha({ texto, inicio, className = '' }) {
  let n = inicio
  return (
    <span aria-hidden="true" className={`block whitespace-nowrap ${className}`}>
      {[...texto].map((l, i) => <span key={i} className="letra" style={{ '--i': n++ }}>{l}</span>)}
    </span>
  )
}

export default function CenaTexto({ c, i, saindo, atraso, onEscolher }) {
  const [a, b, d] = c.linhas
  const em = (s) => ({ '--em': `${atraso + s}s` })
  return (
    <div className={saindo ? 'saindo' : ''}>
      <p aria-hidden="true" style={em(0.5)}
        className="fantasma pointer-events-none absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 select-none font-display text-[27vw] italic leading-none max-md:top-[26%] max-md:text-[38vw]">
        {c.nome}
      </p>

      <section aria-live="polite"
        className="absolute left-[5vw] top-1/2 max-w-[44vw] -translate-y-1/2 max-md:inset-x-6 max-md:bottom-24 max-md:top-auto max-md:max-w-none max-md:translate-y-0">
        <p className="baixo-some rotulo surge mb-5 flex items-center gap-4 max-md:mb-3" style={em(0)}>
          <span>Nº {String(i + 1).padStart(2, '0')}</span><span className="h-px w-12 bg-current opacity-60" /><span>{c.rotulo}</span>
        </p>
        <h2 aria-label={c.linhas.join(' ')} style={em(0.05)}
          className="font-display text-[clamp(2.6rem,min(6.1vw,11.5vh),7.5rem)] leading-[.98] tracking-[-.015em]">
          <Linha texto={a} inicio={0} className="uppercase" />
          <Linha texto={b} inicio={a.length} className="uppercase" />
          <Linha texto={d} inicio={a.length + b.length} className="italic text-destaque" />
        </h2>
        <p className="baixo-some surge mt-6 max-w-[21rem] text-[15px] leading-relaxed max-md:mt-3" style={em(0.5)}>{c.texto}</p>
        <div className="surge mt-7 max-md:mt-4" style={em(0.62)}>
          <button onClick={onEscolher} className="group pointer-events-auto flex min-h-11 items-center gap-4 text-[13px] font-semibold tracking-wide">
            Enviar este buquê
            <span className="font-display text-xl font-normal text-destaque">{reais(c.preco)}</span>
            <svg className="seta" width="44" height="10" viewBox="0 0 44 10" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 5h43M38 .8 43 5l-5 4.2" /></svg>
          </button>
        </div>
      </section>

      <dl className="absolute right-[4vw] top-1/2 w-[15vw] min-w-44 -translate-y-1/2 space-y-6 max-lg:hidden">
        {[['No buquê', c.flores], ['Para', c.ocasiao], ['No cartão', `“${c.cartao}”`]].map(([t, v], k) => (
          <div key={t} className="surge" style={em(0.55 + k * 0.1)}>
            <dt className="rotulo mb-1.5 opacity-75">{t}</dt>
            <dd className={k === 2 ? 'font-display text-xl italic leading-snug text-destaque' : 'text-sm leading-relaxed'}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
