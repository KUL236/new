import { CONFIG } from '../config'

export type ProjectLink = { label: string; url: string }
export type Project = {
  slug: string
  title: string
  category: string
  group: 'client' | 'own'
  status: string
  summary: string
  overview: string[]
  highlights: string[]
  image: string
  imageAlt: string
  tech: string[] // ONLY technologies that are confirmed
  links: ProjectLink[]
  scrollPreview?: boolean
}

const only = (links: ProjectLink[]) => links.filter((l) => l.url)

// Facts here come from the supplied screenshots / links. Add more only when confirmed.
export const PROJECTS: Project[] = [
  {
    slug: 'karewa-honey',
    title: 'Karewa Honey',
    category: 'Client Website Project',
    group: 'client',
    status: 'Live',
    summary: 'A website project developed for the Karewa Honey brand.',
    overview: [
      'A website developed for Karewa Honey, a honey and beeswax brand from Kota, Rajasthan. This is a client project delivered by IS LOOPX.',
    ],
    highlights: [
      'Product pages for the honey range and a Bulk & wholesale section',
      'Language switch and light / dark theme toggle',
      'Sections for the brand process, Bee Pedia and client enquiries',
      'Links out to marketplace listings and a free samples call to action',
    ],
    image: '/assets/karewa.webp',
    imageAlt: 'Screenshot of the Karewa Honey website homepage',
    tech: [],
    scrollPreview: true,
    links: only([{ label: 'Visit Live Website', url: CONFIG.KAREWA_HONEY_URL }]),
  },
  {
    slug: 'goonj',
    title: 'Goonj',
    category: 'Our Digital Product',
    group: 'own',
    status: 'Available to download',
    summary: 'Goonj is a digital application project developed by IS LOOPX.',
    overview: [
      'Goonj is an entertainment app that brings songs, movies and live TV together in one place, with chatrooms where friends can chat, listen to songs or watch movies together.',
    ],
    highlights: [
      'Home feed with language filters, trending songs and playlists',
      'Music player with queue, likes and comments',
      'Movies and Live TV tabs, plus live match links',
      'Public and private chatrooms with watch-together and chat',
    ],
    image: '/assets/goonj.webp',
    imageAlt: 'Goonj app screens: home, music player, chatrooms, live TV and movies',
    tech: [],
    links: only([
      { label: 'Explore Project', url: CONFIG.GOONJ_WEBSITE_URL },
      { label: 'Get it on Google Play', url: CONFIG.GOONJ_PLAY_STORE_URL },
    ]),
  },
  {
    slug: 'pixi-agent-os',
    title: 'Pixi Autonomous Agent',
    category: 'AI Development',
    group: 'own',
    status: 'Our product',
    summary: 'An AI agent project focused on intelligent task execution and automation, built into the Agent OS automation platform.',
    overview: [
      'Agent OS is an AI automation suite where you describe a goal and the agent plans it, runs it, saves progress and shows every step. Pixi is its voice-enabled assistant that understands Hindi and English.',
    ],
    highlights: [
      'Agent Tasks with a live neural map of planning, research, browser, files, email and video steps',
      'Pixi voice assistant with conversational and report modes',
      'Dashboard, AI chat, research, browser automation, file manager, memory, workflows and autopilot',
      'Connected accounts and a choice of models and providers',
    ],
    image: '/assets/agent-os.webp',
    imageAlt: 'Agent OS interface showing the Agent Tasks live neural map and the Pixi voice assistant',
    tech: [],
    links: only([{ label: 'Explore Project', url: CONFIG.PIXI_PROJECT_URL }]),
  },
  {
    slug: 'ai-privacy-auditor',
    title: 'AI Privacy Auditor',
    category: 'AI and Privacy Technology',
    group: 'own',
    status: 'Concept · In development',
    summary: 'A concept focused on analyzing application permissions and helping users understand app privacy practices.',
    overview: [
      'AI Privacy Auditor is a concept in development. The goal is to analyze the permissions an application asks for and explain, in plain language, what that means for the user\'s privacy.',
      'It is not yet a working product, and we will update this page when it is.',
    ],
    highlights: [
      'Reads and explains application permissions',
      'Plain-language privacy summaries for everyday users',
      'Status: concept / in development',
    ],
    image: '/assets/code-ai.webp',
    imageAlt: 'Concept visual of an AI system connecting local files and databases',
    tech: [],
    links: [],
  },
]

export const getProject = (slug?: string) => PROJECTS.find((p) => p.slug === slug)
