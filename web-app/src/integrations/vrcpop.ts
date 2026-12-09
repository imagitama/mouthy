export const getClubId = (url: string): string | null => {
  const match = url.match(
    /\/manage\/club\/(grp_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i
  )
  return match ? match[1] : null
}

export const nsfwHint = ''
