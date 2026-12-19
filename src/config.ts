const e = import.meta.env

// All values below are configurable from .env (see .env.example)
export const CONFIG = {
  siteUrl: (e.VITE_SITE_URL as string) || '',
  COMPANY_VIDEO_URL: (e.VITE_COMPANY_VIDEO_URL as string) || '/media/company-intro.mp4',
  KAREWA_HONEY_URL: (e.VITE_KAREWA_HONEY_URL as string) || 'https://karewahoney.com/',
  GOONJ_WEBSITE_URL: (e.VITE_GOONJ_WEBSITE_URL as string) || 'https://goonnj.netlify.app/download.html',
  GOONJ_PLAY_STORE_URL: (e.VITE_GOONJ_PLAY_STORE_URL as string) || '',
  PIXI_PROJECT_URL: (e.VITE_PIXI_PROJECT_URL as string) || '',
  email: (e.VITE_CONTACT_EMAIL as string) || 'contactishvitainnovations@gmail.com',
  social: {
    LinkedIn: (e.VITE_LINKEDIN_URL as string) || '',
    Instagram: (e.VITE_INSTAGRAM_URL as string) || '',
    GitHub: (e.VITE_GITHUB_URL as string) || '',
  },
  supabaseUrl: (e.VITE_SUPABASE_URL as string) || '',
  supabaseAnonKey: (e.VITE_SUPABASE_ANON_KEY as string) || '',
}

export const PROJECT_TYPES = [
  'AI Development',
  'Software Development',
  'Website Development',
  'Mobile Application',
  'Business Automation',
  'Other',
] as const

export const NAV = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/#about' },
  { label: 'Services', to: '/#services' },
  { label: 'Our Work', to: '/#work' },
  { label: 'Contact', to: '/#contact' },
]
