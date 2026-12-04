import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AuthShell from '../components/AuthShell'
import PasswordInput from '../components/PasswordInput'
import { Field } from '../components/ui'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

export default function Login() {
  const { signIn } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setErro('')
    if (!email.trim() || !senha) return setErro('Informe e-mail e senha.')
    setLoading(true)
    const { error } = await signIn(email.trim(), senha)
    setLoading(false)
    if (error) {
      setErro(error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message)
      return
    }
    toast.success('Login realizado com sucesso!')
    nav('/', { replace: true })
  }

  return (
    <AuthShell title="Entrar" subtitle="Acesse com sua conta de técnico.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="E-mail"><input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tecnico@escola.com" /></Field>
        <Field label="Senha"><PasswordInput autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha" /></Field>
        {erro && <p className="text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">{erro}</p>}
        <button className="btn-primary w-full" disabled={loading}>{loading && <Loader2 className="animate-spin" size={16} />} Entrar</button>
      </form>
      <p className="text-sm text-slate-500 mt-5 text-center">Não tem conta? <Link to="/cadastro" className="text-brand font-semibold">Criar conta</Link></p>
    </AuthShell>
  )
}
