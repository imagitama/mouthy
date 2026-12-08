import { getClubId as getLippyClubId } from './lippy'
import { getClubId as getVrcTlClubId } from './vrc-tl'

export interface Integration {
  name: string
  label: string
  getClubId: (url: string) => string | null
}

const integrations: Integration[] = [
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
