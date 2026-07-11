export function resolveProfileDisplayName(profile: {
  display_name: string | null
} | null | undefined): string {
  const name = profile?.display_name?.trim()
  if (name) return name

  return 'Colega'
}
