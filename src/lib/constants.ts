// Design System Constants for Khandwa News Portal

export const FEATURE_FLAGS: {
  enableVideos: boolean;
} = {
  enableVideos: false,
};

export const SITE_CONFIG = {
  name: 'Khandwa News Portal',
  shortName: 'KNP',
  tagline: 'Voice of Khandwa & Nimar Region',
  region: 'Khandwa, Madhya Pradesh',
  contactEmail: 'editorial@khandwanews.in',
  privacyEmail: 'privacy@khandwanews.in',
  legalEmail: 'legal@khandwanews.in',
  phone: '+91-9691-57-3040',
  institution: 'Dr. C. V. Raman University, Khandwa (M.P.)',
  program: 'MERN Full Stack Internship Program',
} as const;

// Color System (White Theme - Crimson/Indigo Accent)
export const colors = {
  background: '#FFFFFF',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  accent: '#DC2626',
  accentHover: '#B91C1C',
} as const;

// Core News Categories
export const categories = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'local-news', label: 'Local News', href: '/category/local-news' },
  { id: 'politics', label: 'Politics', href: '/category/politics' },
  { id: 'education', label: 'Education', href: '/category/education' },
  { id: 'sports', label: 'Sports', href: '/category/sports' },
  { id: 'business', label: 'Business', href: '/category/business' },
  { id: 'khandwa', label: 'Khandwa', href: '/region/khandwa' },
  { id: 'archive', label: 'Archive', href: '/archive' },
] as const;

// Regional Beats
export const regions = [
  { id: 'khandwa', label: 'Khandwa', href: '/region/khandwa' },
  { id: 'nimar', label: 'Nearby Regions', href: '/region/nimar' },
  { id: 'madhya-pradesh', label: 'Madhya Pradesh', href: '/region/madhya-pradesh' },
  { id: 'india', label: 'India', href: '/region/india' },
] as const;

// Footer Links
export const footerLinks = {
  categories: [
    { id: 'local-news', label: 'Local News', href: '/category/local-news' },
    { id: 'politics', label: 'Politics', href: '/category/politics' },
    { id: 'education', label: 'Education', href: '/category/education' },
    { id: 'sports', label: 'Sports', href: '/category/sports' },
    { id: 'business', label: 'Business', href: '/category/business' },
    { id: 'archive', label: 'News Archive', href: '/archive' },
  ],
  about: [
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Journalist Login', href: '/author-login' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
  ],
  social: [
    { label: 'Twitter', href: 'https://twitter.com', icon: 'twitter' },
    { label: 'Facebook', href: 'https://facebook.com', icon: 'facebook' },
    { label: 'LinkedIn', href: 'https://linkedin.com', icon: 'linkedin' },
  ],
} as const;
