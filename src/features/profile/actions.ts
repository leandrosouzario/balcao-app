'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/auth'
import {
  BALCAO_APP_ID,
  buildAppThemePreferencesUpdate,
  parseProfilePreferences,
  type ThemePreference,
} from '@/lib/preferences'

export type ThemeActionResult = {
  error?: string
}

export async function updateAppTheme(
  theme: ThemePreference
): Promise<ThemeActionResult> {
  if (theme !== 'light' && theme !== 'dark') {
    return { error: 'Tema inválido.' }
  }

  const { supabase, user } = await requireUser()

  const { data: profile, error: fetchError } = await supabase
    .from('profiles')
    .select('preferences')
    .eq('id', user.id)
    .maybeSingle()

  if (fetchError || !profile) {
    return { error: 'Não foi possível carregar seu perfil.' }
  }

  const current = parseProfilePreferences(profile.preferences)
  const nextPreferences = buildAppThemePreferencesUpdate(
    current,
    BALCAO_APP_ID,
    theme
  )

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ preferences: nextPreferences })
    .eq('id', user.id)

  if (updateError) {
    return { error: updateError.message }
  }

  revalidatePath('/', 'layout')
  revalidatePath('/menu')

  return {}
}
