import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  const user = session?.user ?? null
  const value = {
    user,
    loading,
    nome: user?.user_metadata?.nome || user?.email?.split('@')[0] || '',
    signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    signUp: (nome, email, password) => supabase.auth.signUp({ email, password, options: { data: { nome } } }),
    signOut: () => supabase.auth.signOut(),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
