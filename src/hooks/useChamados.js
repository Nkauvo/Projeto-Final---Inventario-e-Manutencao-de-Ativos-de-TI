import { useCallback, useEffect, useState } from 'react'
import { listChamados } from '../services/chamados'

export function useChamados() {
  const [chamados, setChamados] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try { setChamados(await listChamados()) }
    catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { reload() }, [reload])
  return { chamados, loading, error, reload }
}
