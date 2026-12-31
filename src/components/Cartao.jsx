import { useState } from 'react'
import { CENAS, reais } from '../data/cenas'
import { MARCA, WHATSAPP } from '../config'

// Final em dois passos: escreve o cartão, depois diz para onde vai.
export default function Cartao({ saindo, escolhido, onEscolher, onEnviar }) {
  const [passo, setPasso] = useState(0)
  const [f, setF] = useState({ para: '', msg: '', de: '', bairro: '', data: '' })
  const [erro, setErro] = useState('')
  const c = CENAS[escolhido]
  const muda = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErro('') }

  const seguir = (e) => {
    e.preventDefault()
    if (passo === 0) {
      if (!f.para.trim()) return setErro('Escreva o nome de quem vai receber.')
      return setPasso(1)
    }
    if (!f.bairro.trim()) return setErro('Informe o endereço ou bairro da entrega.')
    const data = f.data ? f.data.split('-').reverse().join('/') : 'a combinar'
    const texto = [
      `Olá, ${MARCA}! Quero enviar o buquê ${c.nome} (${reais(c.preco)}).`,
      `Para: ${f.para}`, `Cartão: “${f.msg.trim() || c.cartao}”`, f.de && `Assinado: ${f.de}`,
      `Entrega: ${f.bairro}`, `Data: ${data}`,
    ].filter(Boolean).join('\n')
    onEnviar()
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener')
    setPasso(2)
  }

  return (
    <section data-rola className={`absolute inset-0 overflow-y-auto ${saindo ? 'saindo' : ''}`}>
      <div className="flex min-h-full w-[min(35rem,46vw)] flex-col justify-center py-24 pl-[5vw] max-md:w-full max-md:justify-start max-md:px-6 max-md:pb-12 max-md:pt-24">
        <h2 aria-label="Agora, as suas palavras." style={{ '--em': '.75s' }} className="font-display text-[clamp(2.3rem,min(4.6vw,8.5vh),5.2rem)] leading-none tracking-[-.015em] max-md:max-w-[62vw]">
          <span aria-hidden="true" className="block uppercase">{[...'Agora, as'].map((l, i) => <span key={i} className="letra" style={{ '--i': i }}>{l}</span>)}</span>
          <span aria-hidden="true" className="block italic text-destaque">{[...'suas palavras.'].map((l, i) => <span key={i} className="letra" style={{ '--i': i + 9 }}>{l}</span>)}</span>
        </h2>

        <form onSubmit={seguir} noValidate className="surge pointer-events-auto mt-8" style={{ '--em': '1.15s' }}>
          <fieldset className="mb-7 flex flex-wrap gap-2">
            <legend className="mb-2 text-sm">Buquê: <strong className="font-semibold">{c.nome}, {reais(c.preco)}</strong></legend>
            {CENAS.map((x, i) => (
              <button type="button" key={x.id} onClick={() => onEscolher(i)} aria-pressed={i === escolhido} aria-label={x.nome}
                className={`h-16 w-12 rounded-lg border p-1 transition-colors ${i === escolhido ? 'border-destaque bg-white/70' : 'border-transparent hover:bg-white/50'}`}>
                <img src={x.mini} alt="" className="size-full object-contain" />
              </button>
            ))}
          </fieldset>

          {passo === 0 && (
            <div className="space-y-5">
              <label className="block text-sm">Para quem?<input className="campo" value={f.para} onChange={muda('para')} placeholder="Nome de quem recebe" autoComplete="off" aria-invalid={!!erro} /></label>
              <label className="block text-sm">O que o cartão diz?
                <textarea className="campo resize-none font-display text-2xl italic" rows={2} maxLength={140} value={f.msg} onChange={muda('msg')} placeholder={c.cartao} />
              </label>
              <label className="block text-sm">Quem assina?<input className="campo" value={f.de} onChange={muda('de')} placeholder="Deixe vazio para enviar em segredo" /></label>
            </div>
          )}
          {passo === 1 && (
            <div className="space-y-5">
              <label className="block text-sm">Onde entregamos?<input className="campo" value={f.bairro} onChange={muda('bairro')} placeholder="Rua, número e bairro" autoComplete="street-address" aria-invalid={!!erro} /></label>
              <label className="block text-sm">Em que dia?<input type="date" className="campo" value={f.data} onChange={muda('data')} /></label>
            </div>
          )}
          {passo === 2 && (
            <p className="max-w-sm text-lg leading-relaxed" role="status">O pedido abriu no WhatsApp. Envie a mensagem por lá para confirmarmos a entrega para {f.para}.</p>
          )}

          <p role="alert" className="mt-3 min-h-5 text-sm text-destaque">{erro}</p>
          <div className="mt-3 flex items-center gap-7">
            {passo < 2 && <button className="min-h-12 rounded-full bg-tinta px-7 text-sm font-semibold text-(--papel) transition-transform hover:scale-[1.03]">{passo === 0 ? 'Continuar para a entrega' : 'Enviar pelo WhatsApp'}</button>}
            {passo > 0 && <button type="button" onClick={() => setPasso(0)} className="min-h-12 text-sm underline underline-offset-8">{passo === 1 ? 'Voltar ao cartão' : 'Escrever outro cartão'}</button>}
          </div>
        </form>
      </div>
    </section>
  )
}
