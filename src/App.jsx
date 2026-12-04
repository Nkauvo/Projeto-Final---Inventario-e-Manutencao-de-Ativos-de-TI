import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { isConfigured } from './services/supabase'
import Layout from './components/Layout'
import { Spinner } from './components/ui'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Chamados from './pages/Chamados'
import NovoChamado from './pages/NovoChamado'
import ChamadoDetalhe from './pages/ChamadoDetalhe'
import Perfil from './pages/Perfil'

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  return user ? children : <Navigate to="/login" replace />
}
function PublicOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  return user ? <Navigate to="/" replace /> : children
}

export default function App() {
  if (!isConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="card p-6 max-w-md text-sm">
          <h1 className="text-lg font-bold mb-2">Supabase não configurado</h1>
          <p>Crie o arquivo <code>.env</code> a partir do <code>.env.example</code> com <b>VITE_SUPABASE_URL</b> e <b>VITE_SUPABASE_ANON_KEY</b> e reinicie.</p>
        </div>
      </div>
    )
  }
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/cadastro" element={<PublicOnly><Register /></PublicOnly>} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="chamados" element={<Chamados />} />
        <Route path="chamados/:id" element={<ChamadoDetalhe />} />
        <Route path="novo" element={<NovoChamado />} />
        <Route path="perfil" element={<Perfil />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
