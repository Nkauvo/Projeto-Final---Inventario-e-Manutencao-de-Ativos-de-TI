import { Link } from 'react-router-dom'
import { HardDrive, AlertTriangle, Wrench, CheckCircle2, PlusCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useChamados } from '../hooks/useChamados'
import { Spinner, ErrorBox, StatCard } from '../components/ui'
import ChamadoCard from '../components/ChamadoCard'

export default function Dashboard() {
  const { nome } = useAuth()
  const { chamados, loading, error, reload } = useChamados()
  const n = (s) => chamados.filter((c) => c.status_equip === s).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Olá, {nome.split(' ')[0]}!</h1>
          <p className="text-sm text-slate-500">Resumo dos equipamentos da instituição.</p>
        </div>
        <Link to="/novo" className="btn-primary"><PlusCircle size={18} /> Abrir novo chamado</Link>
      </div>

      {error && <ErrorBox msg={error} onRetry={reload} />}
      {loading ? <Spinner /> : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={HardDrive} label="Equipamentos registrados" value={chamados.length} />
            <StatCard icon={AlertTriangle} label="Chamados abertos" value={n('aguardando_manutencao')} tone="text-amber-600 bg-amber-50" />
            <StatCard icon={Wrench} label="Em manutenção" value={n('em_manutencao')} />
            <StatCard icon={CheckCircle2} label="Resolvidos" value={n('resolvido')} tone="text-emerald-600 bg-emerald-50" />
          </div>
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold">Chamados recentes</h2>
              <Link to="/chamados" className="text-sm text-brand font-semibold">Ver todos</Link>
            </div>
            {chamados.length === 0
              ? <div className="card p-8 text-center text-sm text-slate-500">Nenhum chamado ainda. Abra o primeiro em “Novo chamado”.</div>
              : <div className="grid gap-3 md:grid-cols-2">{chamados.slice(0, 6).map((c) => <ChamadoCard key={c.id} c={c} />)}</div>}
          </section>
        </>
      )}
    </div>
  )
}
