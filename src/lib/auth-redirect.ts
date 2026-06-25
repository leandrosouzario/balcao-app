export function buildLoginRedirectUrl(pathname: string, search = '') {
  const loginBase = process.env.NEXT_PUBLIC_AUTH_LOGIN_URL
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')

  if (!loginBase || !siteUrl) {
    return loginBase ?? '/'
  }

  const returnTo = new URL(`${pathname}${search}`, siteUrl).toString()
  const loginUrl = new URL(loginBase)
  loginUrl.searchParams.set('next', returnTo)
  return loginUrl.toString()
}
