interface IntegrationInfo {
  name: string
  label: string
  createEventUrl?: string
  getCreateEventUrl?: (data: Record<string, any>) => string
}

const integrationInfos: IntegrationInfo[] = [
  {
    name: 'vrchat',
    label: 'VRChat',
    getCreateEventUrl: (data) =>
      `https://vrchat.com/home/group/${data.clubId}/events`,
  },
  {
    name: 'lippy',
    label: 'Lippy',
    getCreateEventUrl: (data) =>
      `https://lippystreet.com/events/create?club=${data.clubId}`,
  },
  {
    name: 'vrc.tl',
    label: 'Timeline (vrc.tl)',
    getCreateEventUrl: (data) =>
      `https://vrc.tl/admin/event/create?categoryId=1&organizerId=${data.clubId}&promoted=0`,
  },
  {
    name: 'vrcpop',
    label: 'VRC Pop!',
    getCreateEventUrl: (data) =>
      `https://vrcpop.com/manage/club/${data.clubId}/events/new`,
  },
]

export default integrationInfos
