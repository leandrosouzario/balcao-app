export function resolveProfileDisplayName(profile: {
  display_name: string | null
  email: string
} | null | undefined): string {
  const name = profile?.display_name?.trim()
  if (name) return name

  const email = profile?.email?.trim()
  if (email) {
    const localPart = email.split('@')[0]?.trim()
    if (localPart) return localPart
  }

  return 'Colega'
}
