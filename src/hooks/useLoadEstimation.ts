import { useCallback, useEffect, useState } from 'react'
import { deleteEstimation, getEstimation, listEstimations } from '../api/estimations'
import { useEstimationDispatch } from '../context/EstimationContext'
import type { Estimation } from '../types/estimation'

export function useEstimationList() {
  const [items, setItems] = useState<Estimation[]>([])
  const dispatch = useEstimationDispatch()

  const refresh = useCallback(async () => {
    const list = await listEstimations()
    setItems(list)
    return list
  }, [])

  useEffect(() => {
    let cancelled = false
    void listEstimations().then((list) => {
      if (!cancelled) setItems(list)
    })
    return () => {
      cancelled = true
    }
  }, [])

  async function open(id: string) {
    dispatch({ type: 'SET_STATUS', status: 'loading', message: 'Loading…' })
    const estimation = await getEstimation(id)
    dispatch({ type: 'SET_ESTIMATION', payload: estimation })
    dispatch({ type: 'SET_STATUS', status: 'idle', message: '' })
  }

  async function remove(id: string) {
    await deleteEstimation(id)
    await refresh()
  }

  return { items, refresh, open, remove }
}
