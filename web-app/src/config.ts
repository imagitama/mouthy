export const BUSINESS_NAME = '' // privacy policy, TOS, DMCA, etc.
export const BUSINESS_DESC = ''
export const WEBSITE_FULL_URL = 'https://mouthy.work' // never www.
export const DISCORD_URL = 'https://discord.gg/aEDgpQ3KWm' // lippy
export const EMAIL = 'contact@lippystreet.com'
export const GITHUB_REPO_URL = 'https://github.com/imagitama/mouthy'
export const DEFAULT_PAGE_DESC =
  'Create an event once and pre-fill fields on VRChat, Lippy, Timeline and VRC Pop using a tiny browser extension.'

export const CONTENT_MAX_WIDTH_PX = 700

export const BANNER_WIDTH = 1280
export const BANNER_HEIGHT = 300

export const THUMBNAIL_WIDTH = 300
export const THUMBNAIL_HEIGHT = 300

export const PROMO_WIDTH = 512
export const PROMO_HEIGHT = 512

export const AVATAR_WIDTH = THUMBNAIL_WIDTH
export const AVATAR_HEIGHT = THUMBNAIL_HEIGHT

export const formHideDelay = 2000

export const nsfwRules = `"Adult" means NSFW (Not Safe For Work). In general it means anything that your boss wouldn't want you to look at while at work. This includes:

- sexual acts
- sex toys
- nudity (male/female genitals, female breasts with nipples, including toony x-anuses)
- clearly outlined genitals in clothing (underwear, bras, etc.)
- "extreme" fetishes (eg. heavy BDSM like whips, muzzles, chastity - harnesses are OK)
- suggestive poses (where focus is on the genital area or butt or some sexual act)
- gore (some realistic blood is OK)`

export const adultSearchTerms = [
  // general
  'nsfw',
  'fetish',
  // sexual acts
  'sex',
  'cum',
  // sex toys
  'sex toy',
  // nudity
  'penis',
  'dick',
  'cock',
  'vagina',
  'pussy',
  'anus',
  'anal',
  'genital',
  'genitals',
  'sheath',
  // extreme fetishes
  'muzzle',
  'whip',
  'chastity',
  'cock cage',
  'vore',
  // gore
  'blood',
]

export const colorPalette = {
  positive: 'rgb(200, 255, 200)',
  negative: 'rgb(255, 200, 200)',
  warning: 'rgb(255, 255, 200)',
  selectedBg: 'rgb(50, 50, 0)',
  selectedBoxShadow: '0 0 0 2px rgb(100, 100, 0)',
}

export const discordPurple = '#5865F2'

export const viewVrchatAvatarUrlWithVar =
  'https://vrchat.com/home/avatar/:avatarId'

export const shortIdLength = 4

export const allowedLocales = {
  'en-US': 'English (US)',
  es: 'Spanish',
  'zh-CN': 'Chinese', // simplified but shortened for output
  ja: 'Japanese',
}
