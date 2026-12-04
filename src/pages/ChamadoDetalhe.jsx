import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Navigation, Pencil, Trash2, Save, Loader2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { atualizarChamado, excluirChamado, getChamado, STATUS, TIPOS } from '../services/chamados'
import { urlMapa } from '../services/device'
import { Spinner, ErrorBox, StatusBadge, Field, fmtData } from '../components/ui'

export default function ChamadoDetalhe() {
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [c, setC] = useState(null)
  const [erro, setErro] = useState('')
  const [edit, setEdit] = useState(false)
  const [f, setF] = useState({})
  const [busy, setBusy] = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)

  useEffect(() => { getChamado(id).then(setC).catch((e) => setErro(e.message)) }, [id])
  if (erro) return <ErrorBox msg={erro} />
  if (!c) return <Spinner />

  const meu = c.user_id === user.id
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const iniciarEdicao = () => { setF({ patrimonio_tag: c.patrimonio_tag, laboratorio: c.laboratorio, tipo_equipamento: c.tipo_equipamento, descricao_defeito: c.descricao_defeito, status_equip: c.status_equip }); setEdit(true) }

  const salvar = async () => {
    if (!f.patrimonio_tag.trim() || !f.laboratorio.trim()) return toast.error('Patrimônio e laboratório são obrigatórios.')
    setBusy(true)
    try { setC(await atualizarChamado(c.id, { ...f, patrimonio_tag: f.patrimonio_tag.trim(), laboratorio: f.laboratorio.trim(), descricao_defeito: f.descricao_defeito.trim() })); setEdit(false); toast.success('Chamado atualizado!') }
    catch (e) { toast.error(e.message) }
    finally { setBusy(false) }
  }
  const mudarStatus = async (status_equip) => {
    setBusy(true)
    try { setC(await atualizarChamado(c.id, { status_equip })); toast.success('Status atualizado!') }
    catch (e) { toast.error(e.message) }
    finally { setBusy(false) }
  }
  const excluir = async () => {
    setBusy(true)
    try { await excluirChamado(c); toast.success('Chamado excluído.'); nav('/chamados', { replace: true }) }
    catch (e) { toast.error(e.message); setBusy(false); setConfirmDel(false) }
  }

  const Row = ({ k, v }) => <div className="flex justify-between gap-4 py-2.5 border-b border-slate-100 last:border-0 text-sm"><span className="text-slate-500">{k}</span><span className="font-medium text-right">{v}</span></div>

  return (
    <div className="space-y-4 max-w-2xl">
      <Link to="/chamados" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-navy"><ArrowLeft size={16} /> Voltar</Link>
      <a href={c.foto_url} target="_blank" rel="noreferrer"><img src={c.foto_url} alt={`Etiqueta ${c.patrimonio_tag}`} className="w-full max-h-[420px] object-contain rounded-2xl bg-slate-900/5" /></a>

      {!edit ? (
        <div className="card p-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <h1 className="text-xl font-bold">#{c.patrimonio_tag}</h1><StatusBadge status={c.status_equip} />
          </div>
          <Row k="Laboratório" v={c.laboratorio} />
          <Row k="Tipo" v={TIPOS[c.tipo_equipamento] || c.tipo_equipamento} />
          <Row k="Data de registro" v={fmtData(c.criado_em)} />
          <Row k="Técnico responsável" v={c.tecnico_nome || 'Técnico'} />
          <Row k="Latitude" v={c.latitude.toFixed(6)} />
          <Row k="Longitude" v={c.longitude.toFixed(6)} />
          <div className="pt-3 text-sm"><span className="text-slate-500">Descrição do problema</span><p className="mt-1 whitespace-pre-wrap">{c.descricao_defeito || '—'}</p></div>
        </div>
      ) : (
        <div className="card p-4 grid gap-4 sm:grid-cols-2">
          <Field label="Patrimônio"><input className="input" value={f.patrimonio_tag} onChange={set('patrimonio_tag')} /></Field>
          <Field label="Laboratório"><input className="input" value={f.laboratorio} onChange={set('laboratorio')} /></Field>
          <Field label="Tipo"><select className="input" value={f.tipo_equipamento} onChange={set('tipo_equipamento')}>{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <Field label="Status"><select className="input" value={f.status_equip} onChange={set('status_equip')}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <div className="sm:col-span-2"><Field label="Descrição"><textarea className="input min-h-[96px]" value={f.descricao_defeito} onChange={set('descricao_defeito')} /></Field></div>
          <div className="sm:col-span-2 flex gap-2">
            <button className="btn-primary flex-1" onClick={salvar} disabled={busy}>{busy ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Salvar alterações</button>
            <button className="btn-outline" onClick={() => setEdit(false)} disabled={busy}>Cancelar</button>
          </div>
        </div>
      )}

      <a className="btn-outline w-full" href={urlMapa(c.latitude, c.longitude, c.patrimonio_tag)} target="_blank" rel="noreferrer"><Navigation size={16} /> Abrir localização no mapa</a>

      {meu && !edit && (
        <div className="card p-4 space-y-3">
          <div>
            <label className="label">Atualizar status</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(STATUS).map(([k, v]) => (
                <button key={k} disabled={busy || c.status_equip === k} onClick={() => mudarStatus(k)}
                  className={`rounded-xl px-2 py-2 text-xs font-semibold border transition ${c.status_equip === k ? 'bg-brand text-white border-brand' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>{v}</button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-outline flex-1" onClick={iniciarEdicao} disabled={busy}><Pencil size={16} /> Editar</button>
            {!confirmDel
              ? <button className="btn-danger flex-1" onClick={() => setConfirmDel(true)} disabled={busy}><Trash2 size={16} /> Excluir</button>
              : <button className="btn-danger flex-1 !bg-red-600 !text-white" onClick={excluir} disabled={busy}>{busy ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />} Confirmar exclusão</button>}
          </div>
        </div>
      )}
      {!meu && <p className="text-xs text-slate-500 text-center">Este chamado foi aberto por outro técnico: somente leitura.</p>}
    </div>
  )
}
