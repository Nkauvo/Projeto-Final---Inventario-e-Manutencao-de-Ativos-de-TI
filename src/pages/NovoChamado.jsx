import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, MapPin, Loader2, Send, RefreshCw } from 'lucide-react'
import { Field } from '../components/ui'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { criarChamado, listChamados, STATUS, TIPOS } from '../services/chamados'
import { tirarFoto, obterLocalizacao, notificarNovoChamado, pedirPermissaoNotificacao, isNative, MSG_NATIVO } from '../services/device'

export default function NovoChamado() {
  const { user } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [f, setF] = useState({ patrimonio: '', laboratorio: '', tipo: 'computador', descricao: '', status: 'aguardando_manutencao' })
  const [foto, setFoto] = useState(null)
  const [geo, setGeo] = useState(null)
  const [errs, setErrs] = useState({})
  const [labs, setLabs] = useState([])
  const [busyFoto, setBusyFoto] = useState(false)
  const [busyGeo, setBusyGeo] = useState(false)
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  useEffect(() => {
    pedirPermissaoNotificacao().catch(() => {})
    listChamados().then((l) => setLabs([...new Set(l.map((c) => c.laboratorio))])).catch(() => {})
  }, [])

  const onFoto = async () => {
    setBusyFoto(true)
    try { setFoto(await tirarFoto()); setErrs((e) => ({ ...e, foto: '' })) }
    catch (e) { if (!/cancel/i.test(e.message)) toast.error(e.message) }
    finally { setBusyFoto(false) }
  }
  const onGeo = async () => {
    setBusyGeo(true)
    try { setGeo(await obterLocalizacao()); setErrs((e) => ({ ...e, geo: '' })) }
    catch (e) { toast.error('Não foi possível obter a localização: ' + e.message) }
    finally { setBusyGeo(false) }
  }

  const submit = async (e) => {
    e.preventDefault()
    const v = {}
    if (!f.patrimonio.trim()) v.patrimonio = 'Informe o número do patrimônio.'
    if (!f.laboratorio.trim()) v.laboratorio = 'Informe o laboratório ou bloco.'
    if (f.descricao.trim().length < 5) v.descricao = 'Descreva o defeito (mínimo 5 caracteres).'
    if (!foto) v.foto = 'Tire a foto da etiqueta patrimonial.'
    if (!geo) v.geo = 'Capture a localização do equipamento.'
    setErrs(v)
    if (Object.keys(v).length) return toast.error('Corrija os campos destacados.')

    setSaving(true)
    try {
      await criarChamado({ user, ...f, patrimonio: f.patrimonio, latitude: geo.latitude, longitude: geo.longitude, fotoBlob: foto.blob })
    } catch (err) {
      setSaving(false)
      return toast.error(err.message)
    }
    toast.success('Chamado registrado com sucesso!')
    try { await notificarNovoChamado(f.laboratorio.trim()) }
    catch (err) { toast.info('Chamado salvo, mas a notificação não foi exibida: ' + err.message) }
    setSaving(false)
    nav('/chamados')
  }

  return (
    <form onSubmit={submit} className="space-y-5 max-w-2xl" noValidate>
      <h1 className="text-2xl font-bold">Novo chamado</h1>
      {!isNative() && <p className="text-sm bg-amber-50 text-amber-800 rounded-xl px-4 py-3">{MSG_NATIVO} (Câmera e notificações nativas não funcionam no navegador.)</p>}

      <div className="card p-4 grid gap-4 sm:grid-cols-2">
        <Field label="Patrimônio (nº da etiqueta)" error={errs.patrimonio}><input className="input" value={f.patrimonio} onChange={set('patrimonio')} placeholder="Ex.: 004512" /></Field>
        <Field label="Laboratório / bloco" error={errs.laboratorio}>
          <input className="input" list="labs" value={f.laboratorio} onChange={set('laboratorio')} placeholder="Ex.: Laboratório 3 - Bloco B" />
          <datalist id="labs">{labs.map((l) => <option key={l} value={l} />)}</datalist>
        </Field>
        <Field label="Tipo de equipamento"><select className="input" value={f.tipo} onChange={set('tipo')}>{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Status"><select className="input" value={f.status} onChange={set('status')}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <div className="sm:col-span-2"><Field label="Descrição do defeito" error={errs.descricao}><textarea className="input min-h-[96px]" value={f.descricao} onChange={set('descricao')} placeholder="Explique o problema encontrado" /></Field></div>
      </div>

      <div className="card p-4 space-y-3">
        <h2 className="font-bold">Foto da etiqueta patrimonial</h2>
        {foto && <img src={foto.dataUrl} alt="Pré-visualização da etiqueta" className="w-full max-h-72 object-contain rounded-xl bg-slate-100" />}
        <button type="button" className="btn-outline w-full" onClick={onFoto} disabled={busyFoto}>
          {busyFoto ? <Loader2 className="animate-spin" size={16} /> : foto ? <RefreshCw size={16} /> : <Camera size={16} />} {foto ? 'Tirar outra foto' : 'Tirar foto da etiqueta'}
        </button>
        {errs.foto && <p className="err">{errs.foto}</p>}
      </div>

      <div className="card p-4 space-y-3">
        <h2 className="font-bold">Localização</h2>
        {geo && (
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl bg-navy-50 p-3"><div className="text-xs text-slate-500">Latitude</div><b>{geo.latitude.toFixed(6)}</b></div>
            <div className="rounded-xl bg-navy-50 p-3"><div className="text-xs text-slate-500">Longitude</div><b>{geo.longitude.toFixed(6)}</b></div>
          </div>
        )}
        <button type="button" className="btn-outline w-full" onClick={onGeo} disabled={busyGeo}>
          {busyGeo ? <Loader2 className="animate-spin" size={16} /> : <MapPin size={16} />} {geo ? 'Atualizar localização' : 'Capturar localização'}
        </button>
        {errs.geo && <p className="err">{errs.geo}</p>}
      </div>

      <button className="btn-primary w-full" disabled={saving}>
        {saving ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} {saving ? 'Registrando...' : 'Registrar chamado'}
      </button>
    </form>
  )
}
