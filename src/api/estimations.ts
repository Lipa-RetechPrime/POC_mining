import { api } from './client'
import type { Estimation } from '../types/estimation'

export async function listEstimations(): Promise<Estimation[]> {
  const { data } = await api.get<Estimation[]>('/estimations')
  return data
}

export async function getEstimation(id: string): Promise<Estimation> {
  const { data } = await api.get<Estimation>(`/estimations/${id}`)
  return data
}

export async function createEstimation(body: Estimation): Promise<Estimation> {
  const { data } = await api.post<Estimation>('/estimations', body)
  return data
}

export async function updateEstimation(id: string, body: Estimation): Promise<Estimation> {
  const { data } = await api.put<Estimation>(`/estimations/${id}`, body)
  return data
}

export async function deleteEstimation(id: string): Promise<void> {
  await api.delete(`/estimations/${id}`)
}
