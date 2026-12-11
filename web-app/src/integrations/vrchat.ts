import type { Integration } from './'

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

const integration: Integration = {
  name: 'vrchat',
  label: 'VRChat',
  getClubId,
  exampleUrl:
    'https://vrchat.com/home/group/grp_3cd9eaf5-e61d-4d74-a1a8-f10f1c9763c4',
  isBeta: true,
  compatibility: {
    fields: {
      vrchatinstanceid: false,
      name: true,
      description: true,
      posterurl: [true, 'VRChat will probably crop the image to 16:9'],
      isadult: [false, 'VRChat does not permit any adult events'],
      startsat: true,
      endsat: true,
      genres: true,
      tags: [true, 'Maximum 5 tags'],
      performances: [false, 'Can append to description'],
    },
    otherFields: ['Category', 'Platform', 'Languages'],
  },
}

export default integration
