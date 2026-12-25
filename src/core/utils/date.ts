export const toIsoNow = (): string => new Date().toISOString()

export const formatDateTime = (
  iso: string | null | undefined,
  locale?: string
): string => {
  if (!iso) {
    return "-"
  }

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return "-"
  }

  return date.toLocaleString(locale)
}
