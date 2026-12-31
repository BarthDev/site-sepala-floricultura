import { useEffect, useRef } from 'react'
import { CENAS, reais } from '../data/cenas'
import { ENTREGA } from '../config'

export default function Painel({ tipo, fechar, ir }) {
  const ref = useRef(null)
  useEffect(() => { if (tipo) ref.current.showModal(); else ref.current.close() }, [tipo])
  return (
    <dialog ref={ref} onClose={fechar} onClick={(e) => e.target === ref.current && ref.current.close()} data-rola
      className="m-0 ml-auto h-dvh max-h-none w-[min(34rem,100vw)] max-w-none translate-x-0 bg-(--papel) p-8 text-[#2a1c19] opacity-100 transition-[translate,opacity] duration-500 backdrop:bg-black/45 starting:translate-x-16 starting:opacity-0">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="font-display text-4xl italic">{tipo === 'entrega' ? 'Entrega' : 'Buquês'}</h2>
        <button onClick={() => ref.current.close()} className="min-h-11 text-sm underline underline-offset-8">Fechar</button>
      </div>
      {tipo === 'entrega' ? (
        <dl className="space-y-7">{ENTREGA.map(([t, d]) => <div key={t}><dt className="font-display text-2xl">{t}</dt><dd className="mt-1 leading-relaxed">{d}</dd></div>)}</dl>
      ) : (
        <ul>
          {CENAS.map((c, i) => (
            <li key={c.id}>
              <button onClick={() => { ref.current.close(); ir(i) }} className="group flex w-full items-center gap-6 border-t border-black/15 py-3 text-left">
                <img src={c.mini} alt="" className="h-20 w-15 object-contain transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
                <span className="flex-1"><span className="block font-display text-2xl">{c.nome}</span><span className="text-sm">{c.flores}</span></span>
                <span className="font-display text-lg">{reais(c.preco)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  )
}
