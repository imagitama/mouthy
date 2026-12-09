import { getClubId as getLippyClubId } from './lippy'
import { getClubId as getVrcTlClubId } from './vrc-tl'
import { getClubId as getVrchatClubId } from './vrchat'
import { getClubId as getVrcPopClubId } from './vrcpop'

export interface Integration {
  name: string
  label: string
  getClubId: (url: string) => string | null
  exampleUrl: string
  isBeta?: boolean
}

const integrations: Integration[] = [
  {
    name: 'vrchat',
    label: 'VRChat',
    getClubId: getVrchatClubId,
    exampleUrl:
      'https://vrchat.com/home/group/grp_3cd9eaf5-e61d-4d74-a1a8-f10f1c9763c4',
    isBeta: true,
  },
  {
    name: 'lippy',
    label: 'Lippy',
    getClubId: getLippyClubId,
    exampleUrl:
      'https://lippystreet.com/clubs/3f7a075b-844a-41f8-a640-ab98296f0fe1',
  },
  {
    name: 'vrc.tl',
    label: 'Timeline (vrc.tl)',
    getClubId: getVrcTlClubId,
    exampleUrl: 'https://vrc.tl/admin/organizer/detail/2336',
  },
  {
    name: 'vrcpop',
    label: 'VRC Pop!',
    getClubId: getVrcPopClubId,
    exampleUrl:
      'https://vrcpop.com/manage/club/grp_3cd9eaf5-e61d-4d74-a1a8-f10f1c9763c4/events',
    isBeta: true,
  },
]

export default integrations
