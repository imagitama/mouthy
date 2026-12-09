export const getClubId = (url: string): string | null => {
  try {
    const match = new URL(url).pathname.match(
      /\/group\/(grp_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i
    )

    return match ? match[1] : null
  } catch {
    return null
  }
}

export const nsfwHint = ''
