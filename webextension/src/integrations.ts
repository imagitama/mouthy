interface IntegrationInfo {
  name: string
  createEventUrl?: string
  getCreateEventUrl?: (data: Record<string, any>) => string
}

const integrationInfos: IntegrationInfo[] = [
  {
    name: 'lippy',
    getCreateEventUrl: (data) =>
      `https://lippystreet.com/events/create?club=${data.clubId}`,
  },
  {
    name: 'vrc.tl',
    getCreateEventUrl: (data) =>
      `https://vrc.tl/admin/event/create?categoryId=1&organizerId=${data.clubId}&promoted=0`,
  },
]

export default integrationInfos
