import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import {
  createInitialState,
  estimationReducer,
  type EstimationAction,
  type EstimationState,
} from './estimationReducer'
import type { Estimation } from '../types/estimation'

const EstimationStateContext = createContext<EstimationState | null>(null)
const EstimationDispatchContext = createContext<Dispatch<EstimationAction> | null>(null)

export function EstimationProvider({
  children,
  initial,
}: {
  children: ReactNode
  initial: Estimation
}) {
  const [state, dispatch] = useReducer(estimationReducer, initial, createInitialState)
  const value = useMemo(() => state, [state])
  return (
    <EstimationStateContext.Provider value={value}>
      <EstimationDispatchContext.Provider value={dispatch}>
        {children}
      </EstimationDispatchContext.Provider>
    </EstimationStateContext.Provider>
  )
}

export function useEstimationState(): EstimationState {
  const ctx = useContext(EstimationStateContext)
  if (!ctx) throw new Error('useEstimationState must be used within EstimationProvider')
  return ctx
}

export function useEstimationDispatch(): Dispatch<EstimationAction> {
  const ctx = useContext(EstimationDispatchContext)
  if (!ctx) throw new Error('useEstimationDispatch must be used within EstimationProvider')
  return ctx
}
