import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Home, ClipboardList, PlusCircle, User, LogOut, Wrench } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const items = [
  { to: '/', label: 'Início', icon: Home, end: true },
  { to: '/chamados', label: 'Chamados', icon: ClipboardList },
  { to: '/novo', label: 'Novo chamado', icon: PlusCircle },
  { to: '/perfil', label: 'Perfil', icon: User },
]

export default function Layout() {
  const { nome, signOut } = useAuth()
  const nav = useNavigate()
  const sair = async () => { await signOut(); nav('/login') }

  return (
    <div className="min-h-screen">
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col bg-navy text-white p-5">
        <div className="flex items-center gap-2 text-lg font-bold mb-8">
          <span className="h-9 w-9 rounded-xl bg-brand flex items-center justify-center"><Wrench size={20} /></span>
          PatrimônioFix TI
        </div>
        <nav className="flex flex-col gap-1 flex-1">
          {items.map(({ to, label, icon: I, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand text-white' : 'text-blue-100 hover:bg-white/10'}`}>
              <I size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 pt-4">
          <p className="text-xs text-blue-200 truncate mb-2">{nome}</p>
          <button onClick={sair} className="flex items-center gap-2 text-sm text-blue-100 hover:text-white"><LogOut size={16} /> Sair</button>
        </div>
      </aside>

      <header className="md:hidden sticky top-0 z-30 bg-navy text-white safe-top">
        <div className="flex items-center gap-2 px-4 py-3 font-bold"><Wrench size={18} className="text-blue-300" /> PatrimônioFix TI</div>
      </header>

      <main className="md:pl-64 pb-28 md:pb-10">
        <div className="max-w-5xl mx-auto p-4 md:p-8 animate-fadeIn"><Outlet /></div>
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 safe-bottom">
        <div className="grid grid-cols-4">
          {items.map(({ to, label, icon: I, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-brand' : 'text-slate-500'}`}>
              <I size={22} /> {label.replace(' chamado', '')}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
