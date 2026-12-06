export interface FiberPlan {
  id: string;
  name: string;
  speed: number;
  price: number;
  tier: 'home' | 'power';
  popular?: boolean;
  tagline: string;
  features: string[];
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
} as const;

export const NAV_LINKS = [
  { label: 'Plans', href: '#plans' },
  { label: 'Lifestyle', href: '#lifestyle' },
  { label: 'Why Us', href: '#benefits' },
  { label: 'How It Works', href: '#steps' },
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
    features: ['Web Browsing', 'Social Media', 'Online Class'],
  },
  {
    id: 'basic-35',
    name: 'Basic',
    speed: 35,
    price: 699,
    tier: 'home',
    tagline: 'Smooth daily home connectivity',
    features: ['Web Browsing', 'Social Media', 'Online Class'],
  },
  {
    id: 'standard-50',
    name: 'Standard',
    speed: 50,
    price: 999,
    tier: 'home',
    tagline: 'Built for family streaming & calls',
    features: ['Video Calls', 'HD Streaming', 'Multiple Devices'],
  },
  {
    id: 'premium-75',
    name: 'Premium',
    speed: 75,
    price: 1299,
    tier: 'home',
    tagline: 'Balanced speed for work & play',
    features: ['HD Streaming', 'Online Work', 'Low-Latency Gaming'],
  },
  {
    id: 'advanced-100',
    name: 'Advanced',
    speed: 100,
    price: 1499,
    tier: 'power',
    tagline: 'Dependable power for remote teams',
    features: ['4K Streaming', 'Work From Home', 'Multiple Users'],
  },
  {
    id: 'pro-150',
    name: 'Pro',
    speed: 150,
    price: 1799,
    tier: 'power',
    tagline: 'Headroom for connected households',
    features: ['Large Families', 'Heavy Streaming', 'Work From Home'],
  },
  {
    id: 'ultra-200',
    name: 'Ultra',
    speed: 200,
    price: 1999,
    tier: 'power',
    popular: true,
    tagline: 'Best value for high-demand homes',
    features: ['4K Streaming', 'Competitive Gaming', 'Content Creation'],
  },
  {
    id: 'max-300',
    name: 'Max',
    speed: 300,
    price: 2499,
    tier: 'power',
    tagline: 'Maximum throughput for home & business',
    features: ['Power Users', 'Large Households', 'Business Ready'],
  },
];

export const PLAN_INCLUSIONS = [
  'Unlimited Internet (No Data Caps)',
  'Free Installation',
  'No Lock-In Period',
  'Local Technical Support',
] as const;

export const USE_CASES = [
  {
    id: 'wfh',
    label: 'Work From Home',
    speedHint: 'Recommended: 75–150 Mbps',
    title: 'Stay productive, without dropouts.',
    description:
      'Consistent upload and download speeds keep video conferences crisp, cloud storage synced, and remote tools responsive all workday long.',
    highlights: ['Video Conferencing', 'Cloud Storage', 'Remote Access'],
  },
  {
    id: 'gaming',
    label: 'Gaming',
    speedHint: 'Recommended: 75–200 Mbps',
    title: 'Low-latency fiber for every match.',
    description:
      'Pure fiber routing reduces ping spikes and packet loss so you can game, stream, and download updates without slowing down the rest of the house.',
    highlights: ['Low Latency', 'Zero Throttling', 'Stable Ping'],
  },
  {
    id: 'students',
    label: 'Students',
    speedHint: 'Recommended: 35–75 Mbps',
    title: 'Seamless learning from home.',
    description:
      'Built for uninterrupted online classes, research, project uploads, and study sessions across laptops and tablets simultaneously.',
    highlights: ['Online Classes', 'Fast Uploads', 'Study & Research'],
  },
  {
    id: 'business',
    label: 'Business',
    speedHint: 'Recommended: 150–300 Mbps',
    title: 'Reliable uptime for local teams.',
    description:
      'Keep your POS terminals, CCTV monitoring, cloud applications, and guest or staff devices connected smoothly every business day.',
    highlights: ['POS & Cloud Apps', 'CCTV Ready', 'Multi-Device Load'],
  },
] as const;

export const BENEFITS = [
  {
    icon: 'infinity',
    title: 'Unlimited Internet',
    description: 'Truly unlimited data with zero caps and no bandwidth throttling—stream, download, and work freely.',
  },
  {
    icon: 'zap',
    title: 'Fast & Stable Fiber',
    description: 'Consistent fiber-optic performance engineered for smooth video calls, fast uploads, and reliable daily speed.',
  },
  {
    icon: 'wrench',
    title: 'Free Installation',
    description: 'Get connected without hidden setup charges. Our technicians handle your home fiber installation at no extra fee.',
  },
  {
    icon: 'unlock',
    title: 'No Lock-In Period',
    description: 'Stay because you love the connection, not because of a contract. Flexible monthly service with complete peace of mind.',
  },
  {
    icon: 'devices',
    title: 'Multi-Device Ready',
    description: 'Connect laptops, smartphones, tablets, smart TVs, and home cameras all at once without slowdowns.',
  },
  {
    icon: 'headset',
    title: 'Local Tuburan Support',
    description: 'Friendly, responsive technical assistance directly from the EKCOMZ I.T Solutions team right in your community.',
  },
] as const;

export const STEPS = [
  {
    number: '01',
    title: 'Check Availability',
    description: 'Share your barangay and address so our team can verify fiber coverage at your location.',
  },
  {
    number: '02',
    title: 'Choose Your Plan',
    description: 'Pick the speed tier—from 10 Mbps to 300 Mbps—that matches your household or business.',
  },
  {
    number: '03',
    title: 'Schedule Installation',
    description: 'Our local EKCOMZ installation crew coordinates a convenient time for your free setup.',
  },
  {
    number: '04',
    title: 'Get Connected',
    description: 'Go online immediately with fast, unlimited Express Home Fiber and zero lock-in.',
  },
] as const;

export const TESTIMONIALS = [
  {
    quote: 'Stable connection for work and gaming. Highly recommended!',
    name: 'Mark T.',
    role: 'Home User',
    initials: 'MT',
  },
  {
    quote: 'Perfect for online classes. No more lag!',
    name: 'Anna L.',
    role: 'Student',
    initials: 'AL',
  },
  {
    quote: 'Reliable internet for our business. Great support!',
    name: 'Jun R.',
    role: 'Business Owner',
    initials: 'JR',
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
