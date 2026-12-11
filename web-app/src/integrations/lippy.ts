import type { Integration } from './'

export const getClubId = (url: string): string | null => {
  try {
    const match = new URL(url).pathname.match(
      /\/clubs\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i
    )

    if (!match) return null

    return match[1]
  } catch (err) {
    return null
  }
}

const integration: Integration = {
  name: 'lippy',
  label: 'Lippy',
  getClubId,
  exampleUrl:
    'https://lippystreet.com/clubs/3f7a075b-844a-41f8-a640-ab98296f0fe1',
  compatibility: {
    fields: {
      vrchatinstanceid: true,
      name: true,
      description: true,
      posterurl: true,
      isadult: true,
      startsat: true,
      endsat: true,
      genres: true,
      tags: true,
      performances: true,
    },
    otherFields: ['Category'],
  },
}

export default integration
