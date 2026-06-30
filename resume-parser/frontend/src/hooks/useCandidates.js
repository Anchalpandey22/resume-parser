import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'

export function useCandidates(filters) {
  return useQuery({
    queryKey: ['candidates', filters],
    queryFn: async () => (await api.get('/candidates', { params: filters })).data,
    keepPreviousData: true,
  })
}

export function useCandidate(id) {
  return useQuery({
    queryKey: ['candidate', id],
    queryFn: async () => (await api.get(`/candidates/${id}`)).data.candidate,
    enabled: !!id,
  })
}

export function useUpdateCandidate(id) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload) => (await api.put(`/candidates/${id}`, payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['candidate', id] })
      qc.invalidateQueries({ queryKey: ['candidates'] })
    },
  })
}

export function useDeleteCandidate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/candidates/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['candidates'] }),
  })
}
