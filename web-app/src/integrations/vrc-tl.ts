import type { Integration } from './'

export const getClubId = (url: string): string | null => {
  const match = url.match(/\/organizer\/detail\/(\d+)/)
  return match ? match[1] : null
}

const integration: Integration = {
  name: 'vrc.tl',
  label: 'Timeline (vrc.tl)',
  getClubId,
  exampleUrl: 'https://vrc.tl/admin/organizer/detail/2336',
  compatibility: {
    fields: {
      vrchatinstanceid: [
        false,
        'You can have their bot inside your VRChat group',
      ],
      name: true,
      description: true,
      posterurl: true,
      isadult: [false, 'You must set this yourself'],
      startsat: [
        true,
        'Must be the same as first performance or between 15 and 60 mins',
      ],
      endsat: true,
      genres: false,
      tags: false,
      performances: [true, 'Performer genres not supported'],
    },
    otherFields: ['Event tags'],
  },
}

export default integration
