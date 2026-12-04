import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AuthShell from '../components/AuthShell'
import PasswordInput from '../components/PasswordInput'
import { Field } from '../components/ui'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

export default function Register() {
  const { signUp } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [f, setF] = useState({ nome: '', email: '', senha: '', confirma: '' })
  const [errs, setErrs] = useState({})
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErro(''); setAviso('')
    const v = {}
    if (f.nome.trim().length < 3) v.nome = 'Informe o nome completo.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) v.email = 'E-mail inválido.'
    if (f.senha.length < 6) v.senha = 'A senha deve ter ao menos 6 caracteres.'
    if (f.senha !== f.confirma) v.confirma = 'As senhas não conferem.'
    setErrs(v)
    if (Object.keys(v).length) return
    setLoading(true)
    const { data, error } = await signUp(f.nome.trim(), f.email.trim(), f.senha)
    setLoading(false)
    if (error) return setErro(error.message)
    if (data.session) { toast.success('Conta criada com sucesso!'); nav('/', { replace: true }) }
    else setAviso('Conta criada! Confirme seu e-mail pelo link enviado e depois faça login.')
  }

  return (
    <AuthShell title="Criar conta" subtitle="Cadastre-se como técnico de suporte.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Nome completo" error={errs.nome}><input className="input" value={f.nome} onChange={set('nome')} autoComplete="name" /></Field>
        <Field label="E-mail" error={errs.email}><input className="input" type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label="Senha" error={errs.senha}><PasswordInput value={f.senha} onChange={set('senha')} autoComplete="new-password" /></Field>
        <Field label="Confirmar senha" error={errs.confirma}><PasswordInput value={f.confirma} onChange={set('confirma')} autoComplete="new-password" /></Field>
        {erro && <p className="text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">{erro}</p>}
        {aviso && <p className="text-sm text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2">{aviso}</p>}
        <button className="btn-primary w-full" disabled={loading}>{loading && <Loader2 className="animate-spin" size={16} />} Cadastrar</button>
      </form>
      <p className="text-sm text-slate-500 mt-5 text-center">Já tem conta? <Link to="/login" className="text-brand font-semibold">Entrar</Link></p>
    </AuthShell>
  )
}
