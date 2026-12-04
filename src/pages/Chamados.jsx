import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useChamados } from '../hooks/useChamados'
import { Spinner, ErrorBox } from '../components/ui'
import ChamadoCard from '../components/ChamadoCard'
import { STATUS, TIPOS } from '../services/chamados'

export default function Chamados() {
  const { chamados, loading, error, reload } = useChamados()
  const [busca, setBusca] = useState('')
  const [lab, setLab] = useState('')
  const [tipo, setTipo] = useState('')
  const [status, setStatus] = useState('')
  const [ordem, setOrdem] = useState('desc')

  const labs = useMemo(() => [...new Set(chamados.map((c) => c.laboratorio))].sort(), [chamados])
  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase()
    return chamados
      .filter((c) => (!q || c.patrimonio_tag.toLowerCase().includes(q)) && (!lab || c.laboratorio === lab) && (!tipo || c.tipo_equipamento === tipo) && (!status || c.status_equip === status))
      .sort((a, b) => (ordem === 'desc' ? 1 : -1) * (new Date(b.criado_em) - new Date(a.criado_em)))
  }, [chamados, busca, lab, tipo, status, ordem])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Chamados</h1>
      <div className="card p-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-1 sm:col-span-2">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Buscar patrimônio" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <select className="input" value={lab} onChange={(e) => setLab(e.target.value)}>
          <option value="">Todos os laboratórios</option>{labs.map((l) => <option key={l}>{l}</option>)}
        </select>
        <select className="input" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Todos os tipos</option>{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos os status</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="input" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
          <option value="desc">Mais recentes</option><option value="asc">Mais antigos</option>
        </select>
      </div>
      {error && <ErrorBox msg={error} onRetry={reload} />}
      {loading ? <Spinner /> : lista.length === 0
        ? <div className="card p-8 text-center text-sm text-slate-500">Nenhum chamado encontrado com esses filtros.</div>
        : <div className="grid gap-3 md:grid-cols-2">{lista.map((c) => <ChamadoCard key={c.id} c={c} />)}</div>}
    </div>
  )
}
