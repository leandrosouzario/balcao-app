import { createClient } from '@/lib/supabase/server'
import { PROFILE_FIELDS, type UserProfile } from '@/lib/profile'

export async function getOwnProfile(): Promise<UserProfile | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_FIELDS)
    .eq('id', user.id)
    .maybeSingle()

  if (error) {
    console.error('[getOwnProfile]', error.message)
    return null
  }

  return (data as UserProfile | null) ?? null
}
