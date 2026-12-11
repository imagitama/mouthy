import type { Integration } from './'

export const getClubId = (url: string): string | null => {
  const match = url.match(
    /\/manage\/club\/(grp_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i
  )
  return match ? match[1] : null
}

const integration: Integration = {
  name: 'vrcpop',
  label: 'VRC Pop!',
  getClubId,
  exampleUrl:
    'https://vrcpop.com/manage/club/grp_3cd9eaf5-e61d-4d74-a1a8-f10f1c9763c4/events',
  isBeta: true,
  compatibility: {
    fields: {
      vrchatinstanceid: false,
      name: true,
      description: true,
      posterurl: true,
      isadult: [false, 'You must set this yourself'],
      startsat: [true, 'Can start 1 hour before first performance'],
      endsat: true,
      genres: [true, 'Only the first genre is used'],
      tags: false,
      performances: [true, 'Only the first genre is used'],
    },
    otherFields: [
      'Energy',
      'Scene zone',
      'Twitch stream',
      'Open deck',
      'Quest compatible',
    ],
  },
}

export default integration
