export function formatPrice(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatMemberSince(value: string) {
  const month = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(
    new Date(value)
  )
  const capitalizedMonth = month.charAt(0).toUpperCase() + month.slice(1)
  const year = new Intl.DateTimeFormat('pt-BR', { year: 'numeric' }).format(
    new Date(value)
  )

  return `Cadastrado desde ${capitalizedMonth} de ${year}`
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function formatChatInboxTime(value: string) {
  const date = new Date(value)
  const diffMs = Date.now() - date.getTime()

  if (diffMs < MS_PER_DAY) {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (diffMs < 7 * MS_PER_DAY) {
    const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(
      date
    )
    const shortName = weekday.split('-')[0]
    return shortName.charAt(0).toUpperCase() + shortName.slice(1)
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}
