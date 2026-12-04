import { Link } from 'react-router-dom'
import { MapPin, Calendar, User } from 'lucide-react'
import { StatusBadge, TipoIcon, fmtData } from './ui'
import { TIPOS } from '../services/chamados'

export default function ChamadoCard({ c }) {
  return (
    <Link to={`/chamados/${c.id}`} className="card p-3 flex gap-3 hover:shadow-lg transition">
      <img src={c.foto_url} alt={`Etiqueta ${c.patrimonio_tag}`} loading="lazy" className="h-24 w-24 rounded-xl object-cover bg-slate-100 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold truncate">#{c.patrimonio_tag}</h3>
          <StatusBadge status={c.status_equip} />
        </div>
        <p className="text-sm text-slate-600 line-clamp-2 mt-0.5">{c.descricao_defeito || 'Sem descrição'}</p>
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1"><TipoIcon tipo={c.tipo_equipamento} size={13} />{TIPOS[c.tipo_equipamento] || c.tipo_equipamento}</span>
          <span className="flex items-center gap-1"><MapPin size={13} />{c.laboratorio}</span>
          <span className="flex items-center gap-1"><Calendar size={13} />{fmtData(c.criado_em)}</span>
          <span className="flex items-center gap-1"><User size={13} />{c.tecnico_nome || 'Técnico'}</span>
        </div>
      </div>
    </Link>
  )
}
