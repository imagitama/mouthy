import { getClubId as getLippyClubId } from './lippy'
import { getClubId as getVrcTlClubId } from './vrc-tl'
import { getClubId as getVrchatClubId } from './vrchat'

export interface Integration {
  name: string
  label: string
  getClubId: (url: string) => string | null
  isBeta?: boolean
}

const integrations: Integration[] = [
  {
    name: 'vrchat',
    label: 'VRChat',
    getClubId: getVrchatClubId,
    isBeta: true,
  },
  {
    name: 'lippy',
    label: 'Lippy',
    getClubId: getLippyClubId,
  },
  {
    name: 'vrc.tl',
    label: 'Timeline (vrc.tl)',
    getClubId: getVrcTlClubId,
  },
]

export default integrations
