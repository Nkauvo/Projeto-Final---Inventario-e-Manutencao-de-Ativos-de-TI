import { Wrench } from 'lucide-react'
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex bg-navy text-white p-12 flex-col justify-between">
        <div className="flex items-center gap-2 text-xl font-bold">
          <span className="h-10 w-10 rounded-xl bg-brand flex items-center justify-center"><Wrench size={22} /></span> PatrimônioFix TI
        </div>
        <div>
          <h2 className="text-3xl font-bold leading-snug max-w-sm">Cada equipamento com defeito, registrado e acompanhado.</h2>
          <p className="text-blue-200 mt-3 max-w-sm text-sm">Foto da etiqueta, localização e status do chamado em um só lugar.</p>
        </div>
        <p className="text-xs text-blue-300">Suporte de TI</p>
      </div>
      <div className="flex items-center justify-center p-5 safe-top">
        <div className="w-full max-w-sm animate-fadeIn">
          <div className="md:hidden flex items-center gap-2 font-bold text-lg mb-6">
            <span className="h-9 w-9 rounded-xl bg-navy text-white flex items-center justify-center"><Wrench size={18} /></span> PatrimônioFix TI
          </div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-slate-500 mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  )
}
