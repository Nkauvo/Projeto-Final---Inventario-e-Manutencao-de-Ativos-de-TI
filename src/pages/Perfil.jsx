import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Mail, User, ClipboardList } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { contarMeus } from '../services/chamados'

export default function Perfil() {
  const { user, nome, signOut } = useAuth()
  const nav = useNavigate()
  const [total, setTotal] = useState(null)
  useEffect(() => { contarMeus(user.id).then(setTotal).catch(() => setTotal('—')) }, [user.id])

  const Item = ({ icon: I, k, v }) => (
    <div className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0">
      <div className="h-10 w-10 rounded-xl bg-blue-50 text-brand flex items-center justify-center"><I size={18} /></div>
      <div className="min-w-0"><div className="text-xs text-slate-500">{k}</div><div className="font-semibold truncate">{v}</div></div>
    </div>
  )
  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Perfil</h1>
      <div className="card p-4">
        <Item icon={User} k="Nome" v={nome} />
        <Item icon={Mail} k="E-mail" v={user.email} />
        <Item icon={ClipboardList} k="Chamados registrados por você" v={total ?? '...'} />
      </div>
      <button className="btn-danger w-full" onClick={async () => { await signOut(); nav('/login') }}><LogOut size={16} /> Sair da conta</button>
    </div>
  )
}
