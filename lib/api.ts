// Thin replacement for the old @workspace/api-client-react generated hooks.
// Talks directly to the Cloudflare Pages Functions under /api/* (same origin).
import { useQuery, useMutation, type UseQueryOptions } from '@tanstack/react-query'

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}) as any)
    throw new Error((body as any)?.error || `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export type UsernameCheck = { available: boolean; username: string }

export function useCheckUsername(
  params: { username: string },
  options?: { query?: Partial<UseQueryOptions<UsernameCheck>> }
) {
  return useQuery({
    queryKey: ['check-username', params.username],
    queryFn: () =>
      apiFetch<UsernameCheck>(`/api/check-username?username=${encodeURIComponent(params.username)}`),
    ...options?.query,
  })
}

export type LeaderboardEntry = {
  username: string
  display_name: string | null
  avatar_url: string | null
  views_count: number
  is_pro: boolean
  template: string | null
}

export type LeaderboardResponse = {
  entries: LeaderboardEntry[]
  total: number
  page: number
  limit: number
}

export function useGetLeaderboard(params?: { limit?: number; page?: number }) {
  const search = new URLSearchParams()
  if (params?.limit) search.set('limit', String(params.limit))
  if (params?.page) search.set('page', String(params.page))
  const qs = search.toString() ? `?${search}` : ''
  return useQuery({
    queryKey: ['leaderboard', params?.limit, params?.page],
    queryFn: () => apiFetch<LeaderboardResponse>(`/api/leaderboard${qs}`),
  })
}

export function useGetPublicProfile(
  username: string,
  options?: { query?: Partial<UseQueryOptions<any>> }
) {
  return useQuery({
    queryKey: ['public-profile', username],
    queryFn: () => apiFetch<any>(`/api/profiles/${encodeURIComponent(username)}`),
    enabled: !!username,
    ...options?.query,
  })
}

export function useRecordProfileView() {
  return useMutation({
    mutationFn: ({
      username,
      data,
    }: {
      username: string
      data: { referrer?: string | null; country?: string | null }
    }) =>
      apiFetch<{ ok: boolean }>(`/api/profiles/${encodeURIComponent(username)}/view`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  })
}
