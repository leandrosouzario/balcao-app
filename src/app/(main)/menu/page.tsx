import { createClient } from '@/lib/supabase/server'
import { PublicShell } from '@/components/layout/PublicShell'
import { MenuPageClient } from '@/components/layout/MenuPageClient'

export default async function MenuPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <PublicShell>
      <MenuPageClient isLoggedIn={Boolean(user)} />
    </PublicShell>
  )
}
