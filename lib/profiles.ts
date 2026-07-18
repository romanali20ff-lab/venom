import { supabase } from './supabase'

export type PublicProfile = Record<string, any>
export type ProfileLink = { id?: string; title: string; url: string; icon?: string | null; order_index?: number }

export async function getProfile(username: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()
    
  if (error) throw error
  return data
}

export async function updateProfile(userId: string, profileData: Partial<PublicProfile> & Record<string, any>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(profileData)
    .eq('user_id', userId)
    .select()
    .single()
    
  if (error) throw error
  return data
}

export async function getLinks(userId: string) {
  const { data, error } = await supabase
    .from('links')
    .select('*')
    .eq('user_id', userId)
    .order('order_index', { ascending: true })
    
  if (error) throw error
  return data
}

export async function updateLinks(userId: string, links: ProfileLink[]) {
  const { data, error } = await supabase
    .from('links')
    .upsert(
      links.map(l => ({ ...l, user_id: userId })),
      { onConflict: 'id' }
    )
    .select()
    
  if (error) throw error
  return data
}

export async function getAnalytics(username: string) {
  const { data, error } = await supabase
    .from('page_views')
    .select('*')
    .eq('username', username)
    
  if (error) throw error
  return data
}
