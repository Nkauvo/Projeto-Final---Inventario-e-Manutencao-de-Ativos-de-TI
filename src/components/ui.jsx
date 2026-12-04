import { Loader2, Monitor, Projector, Network, Cpu } from 'lucide-react'
import { STATUS } from '../services/chamados'

export const Spinner = ({ label = 'Carregando...' }) => (
  <div className="flex items-center justify-center gap-2 py-16 text-slate-500 text-sm">
    <Loader2 className="animate-spin" size={20} /> {label}
  </div>
)

export const ErrorBox = ({ msg, onRetry }) => (
  <div className="card p-4 text-sm text-red-600 flex items-center justify-between gap-3">
    <span>{msg}</span>
    {onRetry && <button className="btn-outline !py-2" onClick={onRetry}>Tentar de novo</button>}
  </div>
)

const badge = {
  aguardando_manutencao: 'bg-amber-50 text-amber-700 ring-amber-200',
  em_manutencao: 'bg-blue-50 text-blue-700 ring-blue-200',
  resolvido: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
}
export const StatusBadge = ({ status }) => (
  <span className={`inline-block shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${badge[status] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}>
    {STATUS[status] || status}
  </span>
)

export const TipoIcon = ({ tipo, size = 16 }) => {
  const I = { computador: Monitor, projetor: Projector, switch: Network }[tipo] || Cpu
  return <I size={size} />
}

export const StatCard = ({ icon: Icon, label, value, tone = 'text-brand bg-blue-50' }) => (
  <div className="card p-4 flex items-center gap-3">
    <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${tone}`}><Icon size={22} /></div>
    <div>
      <div className="text-2xl font-bold leading-none">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{label}</div>
    </div>
  </div>
)

export const Field = ({ label, error, children }) => (
  <div>
    <label className="label">{label}</label>
    {children}
    {error && <p className="err">{error}</p>}
  </div>
)

export const fmtData = (d) => new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
