export interface FiberPlan {
  id: string;
  name: string;
  speed: number;
  price: number;
  tier: 'home' | 'power';
  popular?: boolean;
  tagline: string;
  devices: string;
  features: string[];
  accent: string;
  accentLight: string;
  glow: string;
  gradient: string;
}

export const SITE = {
  company: 'EKCOMZ',
  companyFull: 'EKCOMZ I.T Solutions',
  product: 'Express Home Fiber',
  location: 'Tuburan, Cebu',
  tagline: 'Faster. Stronger. Closer to Your Home.',
  phones: [
    { display: '0966 248 2651', href: 'tel:+639662482651', sms: 'sms:+639662482651' },
    { display: '0977 802 9938', href: 'tel:+639778029938', sms: 'sms:+639778029938' },
  ],
  facebook: {
    label: 'facebook.com/ekcomztuburan',
    url: 'https://www.facebook.com/ekcomztuburan',
    messengerUrl: 'https://m.me/ekcomztuburan',
  },
  portalUrl: 'https://portal.ekcomztuburan.com/',
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'Plans', href: '#plans' },
  { label: 'Lifestyle', href: '#lifestyle' },
  { label: 'Why Us', href: '#benefits' },
  { label: 'Coverage', href: '#availability' },
  { label: 'FAQs', href: '#faqs' },
] as const;

export const PLANS: FiberPlan[] = [
  {
    id: 'starter-10',
    name: 'Starter',
    speed: 10,
    price: 499,
    tier: 'home',
    tagline: 'Essential everyday browsing',
    devices: '2–4 Devices',
    features: ['Web Browsing', 'Social Media', 'Online Class'],
    accent: '#10B981',
    accentLight: '#6EE7B7',
    glow: 'rgba(16, 185, 129, 0.48)',
    gradient: 'linear-gradient(145deg, #059669 0%, #10B981 55%, #34D399 100%)',
  },
  {
    id: 'basic-35',
    name: 'Basic',
    speed: 35,
    price: 699,
    tier: 'home',
    tagline: 'Smooth daily home connectivity',
    devices: '4–6 Devices',
    features: ['Web Browsing', 'Social Media', 'Online Class'],
    accent: '#0EA5E9',
    accentLight: '#7DD3FC',
    glow: 'rgba(14, 165, 233, 0.5)',
    gradient: 'linear-gradient(145deg, #0284C7 0%, #0EA5E9 55%, #38BDF8 100%)',
  },
  {
    id: 'standard-50',
    name: 'Standard',
    speed: 50,
    price: 999,
    tier: 'home',
    tagline: 'Built for family streaming & calls',
    devices: '6–9 Devices',
    features: ['Video Calls', 'HD Streaming', 'Multiple Devices'],
    accent: '#F97316',
    accentLight: '#FDBA74',
    glow: 'rgba(249, 115, 22, 0.52)',
    gradient: 'linear-gradient(145deg, #EA580C 0%, #F97316 55%, #FB923C 100%)',
  },
  {
    id: 'premium-75',
    name: 'Premium',
    speed: 75,
    price: 1299,
    tier: 'home',
    tagline: 'Balanced speed for work & play',
    devices: '8–12 Devices',
    features: ['HD Streaming', 'Online Work', 'Low-Latency Gaming'],
    accent: '#F43F5E',
    accentLight: '#FDA4AF',
    glow: 'rgba(244, 63, 94, 0.52)',
    gradient: 'linear-gradient(145deg, #E11D48 0%, #F43F5E 55%, #FB7185 100%)',
  },
  {
    id: 'advanced-100',
    name: 'Advanced',
    speed: 100,
    price: 1499,
    tier: 'power',
    tagline: 'Dependable power for remote teams',
    devices: '12–16 Devices',
    features: ['4K Streaming', 'Work From Home', 'Multiple Users'],
    accent: '#8B5CF6',
    accentLight: '#C4B5FD',
    glow: 'rgba(139, 92, 246, 0.55)',
    gradient: 'linear-gradient(145deg, #6D28D9 0%, #8B5CF6 55%, #A78BFA 100%)',
  },
  {
    id: 'pro-150',
    name: 'Pro',
    speed: 150,
    price: 1799,
    tier: 'power',
    tagline: 'Headroom for connected households',
    devices: '16–22 Devices',
    features: ['Large Families', 'Heavy Streaming', 'Work From Home'],
    accent: '#2563EB',
    accentLight: '#93C5FD',
    glow: 'rgba(37, 99, 235, 0.58)',
    gradient: 'linear-gradient(145deg, #1D4ED8 0%, #2563EB 50%, #00D4FF 100%)',
  },
  {
    id: 'ultra-200',
    name: 'Ultra',
    speed: 200,
    price: 1999,
    tier: 'power',
    popular: true,
    tagline: 'Best value for high-demand homes',
    devices: '22–30 Devices',
    features: ['4K Streaming', 'Competitive Gaming', 'Content Creation'],
    accent: '#EC22B8',
    accentLight: '#F9A8D4',
    glow: 'rgba(236, 34, 184, 0.65)',
    gradient: 'linear-gradient(145deg, #C026D3 0%, #EC22B8 52%, #FF3B9A 100%)',
  },
  {
    id: 'max-300',
    name: 'Max',
    speed: 300,
    price: 2499,
    tier: 'power',
    tagline: 'Maximum throughput for home & business',
    devices: '30+ Devices',
    features: ['Power Users', 'Large Households', 'Business Ready'],
    accent: '#F59E0B',
    accentLight: '#FDE68A',
    glow: 'rgba(245, 158, 11, 0.62)',
    gradient: 'linear-gradient(145deg, #D97706 0%, #F59E0B 52%, #FACC15 100%)',
  },
];

export const DEFAULT_PLAN_INDEX = 6; // Ultra 200 Mbps (Most Popular)

export const PLAN_INCLUSIONS = [
  'Unlimited Internet (No Data Caps)',
  'Free Installation',
  'No Lock-In Period',
  'Local Technical Support',
] as const;

export const USE_CASES = [
  {
    id: 'gaming',
    label: 'Gaming',
    metric: 'Low-Latency Fiber',
    recommendedPlanId: 'ultra-200',
    speedHint: 'Recommended: 75–200 Mbps',
    title: 'Zero lag. Instant reflexes.',
    description:
      'Pure fiber routing slashes ping spikes and packet loss so you dominate ranked matches, stream live, and pull massive game patches without slowing down anyone else at home.',
    highlights: ['Ultra-Low Ping', 'Zero Throttling', 'Multi-Player Ready'],
    accent: '#00D4FF',
  },
  {
    id: 'wfh',
    label: 'Work From Home',
    metric: 'Consistent Upload & Download',
    recommendedPlanId: 'advanced-100',
    speedHint: 'Recommended: 75–150 Mbps',
    title: 'Stay productive, never dropped.',
    description:
      'Crystal-clear video conferences, instant cloud backups, and rock-solid remote desktop access all workday—even when the rest of the household is streaming.',
    highlights: ['Video Conferencing', 'Cloud Storage', 'Remote Access'],
    accent: '#3B82F6',
  },
  {
    id: 'students',
    label: 'Students',
    metric: 'Smooth Daily Learning',
    recommendedPlanId: 'standard-50',
    speedHint: 'Recommended: 35–75 Mbps',
    title: 'Uninterrupted online classes.',
    description:
      'Engineered for clear live lectures, fast project uploads, collaborative research, and simultaneous study sessions across laptops and tablets.',
    highlights: ['Online Classes', 'Fast Uploads', 'Study & Research'],
    accent: '#A78BFA',
  },
  {
    id: 'business',
    label: 'Business',
    metric: 'Dependable Local Uptime',
    recommendedPlanId: 'max-300',
    speedHint: 'Recommended: 150–300 Mbps',
    title: 'Built to power local teams.',
    description:
      'Keep your POS terminals, cloud inventory, HD CCTV cameras, and staff or customer Wi-Fi running seamlessly with responsive neighborhood support from EKCOMZ.',
    highlights: ['POS & Cloud Apps', 'CCTV Ready', 'Multi-Device Load'],
    accent: '#FACC15',
  },
] as const;

export const BENEFITS = [
  {
    icon: 'infinity',
    eyebrow: '01 / NO CAPS',
    title: 'Unlimited Internet',
    description: 'Truly unlimited fiber data with zero caps and zero throttling—stream, upload, and game freely every day.',
    accent: '#00D4FF',
  },
  {
    icon: 'zap',
    eyebrow: '02 / PURE FIBER',
    title: 'Fast & Stable Speeds',
    description: 'Consistent upload and download performance built for smooth 4K video calls, large file transfers, and low-ping gaming.',
    accent: '#FACC15',
  },
  {
    icon: 'wrench',
    eyebrow: '03 / ZERO SETUP FEE',
    title: 'Free Installation',
    description: 'Get connected without extra installation charges. Our trained EKCOMZ technicians handle your home fiber setup.',
    accent: '#EC22B8',
  },
  {
    icon: 'unlock',
    eyebrow: '04 / FLEXIBLE',
    title: 'No Lock-In Period',
    description: 'Stay because you love the speed—never because of a rigid 24-month contract. Pure monthly freedom.',
    accent: '#34D399',
  },
  {
    icon: 'devices',
    eyebrow: '05 / WHOLE HOME',
    title: 'Multi-Device Ready',
    description: 'Connect laptops, smartphones, smart TVs, tablets, gaming consoles, and CCTV cameras simultaneously.',
    accent: '#8B5CF6',
  },
  {
    icon: 'headset',
    eyebrow: '06 / NEIGHBORHOOD TEAM',
    title: 'Local Tuburan Support',
    description: 'Real, friendly technical assistance right here in Tuburan—no endless call-center hold music.',
    accent: '#38BDF8',
  },
] as const;

export const STEPS = [
  {
    number: '01',
    title: 'Check Availability',
    description: 'Select your barangay or send your address so our team verifies fiber line readiness right at your door.',
  },
  {
    number: '02',
    title: 'Choose Your Plan',
    description: 'Pick the speed tier—from 10 Mbps to 300 Mbps—that matches your household or business lifestyle.',
  },
  {
    number: '03',
    title: 'Schedule Installation',
    description: 'Our local technical crew coordinates a fast, convenient schedule for your free fiber installation.',
  },
  {
    number: '04',
    title: 'Get Connected',
    description: 'Jump online immediately with fast, unlimited Express Home Fiber and zero lock-in contracts.',
  },
] as const;

export const COVERAGE_NODES = [
  { name: 'Daan Lungsod', x: 35, y: 34, primary: false },
  { name: 'Apalan', x: 54, y: 20, primary: false },
  { name: 'Bagasawe', x: 26, y: 52, primary: false },
  { name: 'Putat', x: 60, y: 74, primary: false },
  { name: 'Tominjao', x: 44, y: 78, primary: false },
  { name: 'Sandayung', x: 74, y: 40, primary: false },
  { name: 'Kabkaban', x: 68, y: 26, primary: false },
  { name: 'Siotes', x: 20, y: 38, primary: false },
  { name: 'Macupa', x: 78, y: 54, primary: false },
  { name: 'Lusong', x: 66, y: 66, primary: false },
  { name: 'Poblacion', x: 50, y: 48, primary: true },
  { name: 'Cogon', x: 32, y: 66, primary: false },
  { name: 'Alegria', x: 42, y: 22, primary: false },
  { name: 'Gemama', x: 62, y: 36, primary: false },
  { name: 'Mangga', x: 72, y: 58, primary: false },
  { name: 'Jagbuaya', x: 28, y: 24, primary: false },
  { name: 'Caridad', x: 38, y: 58, primary: false },
  { name: 'Fortalisa', x: 50, y: 64, primary: false },
] as const;

export const TESTIMONIALS = [
  {
    quote: 'Stable connection for work and gaming. Highly recommended!',
    name: 'Mark T.',
    role: 'Home User · Tuburan',
    planTag: 'Ultra 200 Mbps',
    initials: 'MT',
    accent: '#00D4FF',
  },
  {
    quote: 'Perfect for online classes. No more lag!',
    name: 'Anna L.',
    role: 'Student · Tuburan',
    planTag: 'Standard 50 Mbps',
    initials: 'AL',
    accent: '#EC22B8',
  },
  {
    quote: 'Reliable internet for our business. Great support!',
    name: 'Jun R.',
    role: 'Business Owner · Tuburan',
    planTag: 'Max 300 Mbps',
    initials: 'JR',
    accent: '#FACC15',
  },
] as const;

export const FAQS = [
  {
    question: 'Is installation really free?',
    answer:
      'Yes! Standard installation for Express Home Fiber is free of charge so you can get connected without extra upfront installation fees. Reach out to confirm coverage for your exact address.',
  },
  {
    question: 'Is there a lock-in period?',
    answer:
      'No. All Express Home Fiber plans come with no lock-in period, giving you flexible monthly service without long-term contracts.',
  },
  {
    question: 'What speeds are available?',
    answer:
      'We offer 8 flexible fiber tiers starting from Starter 10 Mbps (₱499/mo) and Basic 35 Mbps (₱699/mo) all the way up to Ultra 200 Mbps (₱1,999/mo) and Max 300 Mbps (₱2,499/mo).',
  },
  {
    question: 'How long does installation take?',
    answer:
      'Once your location is verified and your schedule is confirmed, our local EKCOMZ technical team typically completes home fiber installation within 1 to 3 days depending on your barangay.',
  },
  {
    question: 'Can I upgrade my plan later?',
    answer:
      'Absolutely. You can upgrade your speed tier anytime as your household or business needs grow—just message us on Facebook or call our hotline.',
  },
  {
    question: 'Do you provide technical support?',
    answer:
      'Yes. Because EKCOMZ I.T Solutions is locally based in Tuburan, you get direct, friendly technical support by phone or Facebook Messenger whenever you need assistance.',
  },
  {
    question: 'Can I use Express Home Fiber for online gaming?',
    answer:
      'Yes! Fiber-optic connectivity provides low latency and stable ping for competitive and casual gaming. For gamers and multi-user homes, we recommend Premium (75 Mbps), Advanced (100 Mbps), or Ultra (200 Mbps).',
  },
  {
    question: 'Can I connect multiple devices at the same time?',
    answer:
      'Yes. All plans are multi-device ready with unlimited data and no throttling—ideal for connecting laptops, phones, smart TVs, tablets, POS systems, and CCTV cameras simultaneously.',
  },
] as const;
