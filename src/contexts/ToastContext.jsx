import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, AlertCircle, Info } from 'lucide-react'

const Ctx = createContext(null)
export const useToast = () => useContext(Ctx)

const icon = { success: CheckCircle2, error: AlertCircle, info: Info }
const color = { success: 'bg-emerald-600', error: 'bg-red-600', info: 'bg-navy' }

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((type, msg) => {
    const id = Math.random()
    setItems((s) => [...s, { id, type, msg }])
    setTimeout(() => setItems((s) => s.filter((i) => i.id !== id)), 5000)
  }, [])
  const api = useMemo(() => ({ success: (m) => push('success', m), error: (m) => push('error', m), info: (m) => push('info', m) }), [push])
  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="fixed top-3 left-0 right-0 z-[100] flex flex-col items-center gap-2 px-3 safe-top pointer-events-none">
        {items.map((t) => {
          const I = icon[t.type]
          return (
            <div key={t.id} className={`${color[t.type]} text-white text-sm rounded-xl shadow-lg px-4 py-3 max-w-md w-full flex gap-2 items-start animate-fadeIn`}>
              <I size={18} className="mt-0.5 shrink-0" /> <span>{t.msg}</span>
            </div>
          )
        })}
      </div>
    </Ctx.Provider>
  )
}
