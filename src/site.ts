// Shared facts for Lobsang Solutions LLC. Every value here comes from the
// live site or from the business as briefed. Do not add claims, prices, or
// testimonials that are not already on the live site.

// Two calendars, one per audience (Dec 13, 2026). Automation pages book
// the Discovery Call; enterprise/staffing pages book Staffing and
// Solutions. Never send one audience to the other calendar.
export const AUTOMATION_BOOKING_URL =
  'https://api.leadconnectorhq.com/widget/booking/2Yr9PIOoUICb0g0ESBBB';
export const STAFFING_BOOKING_URL =
  'https://api.leadconnectorhq.com/widget/booking/rvHMrcj5QZsVc9W12LCz';
// Back-compat alias: the original calendar is the automation one.
export const BOOKING_URL = AUTOMATION_BOOKING_URL;
export const PHONE_DISPLAY = '+1 (737) 271-0776';
export const PHONE_TEL = 'tel:+17372710776';
export const PHONE_SMS = 'sms:+17372710776';
export const EMAIL = 'contact@lobsangsolutions.com';
export const ADDRESS = '1005 Congress Avenue, Suite 925, Austin, TX';
export const FACEBOOK_URL = 'https://www.facebook.com/LobsangSolutions';
export const SITE_URL = 'https://lobsangsolutions.com';

// Booking buttons always link OUT to the booking calendar in a new tab.
// HighLevel blocks its widget from being framed, so the calendar is never
// embedded in an iframe anywhere on this site.
export const AUTOMATION_BOOKING_PROPS = {
  href: AUTOMATION_BOOKING_URL,
  target: '_blank',
  rel: 'noopener',
} as const;
export const STAFFING_BOOKING_PROPS = {
  href: STAFFING_BOOKING_URL,
  target: '_blank',
  rel: 'noopener',
} as const;
export const BOOKING_PROPS = AUTOMATION_BOOKING_PROPS;

/** Shared chrome (header, chat) follows the page audience. */
export function bookingPropsForPath(raw: string) {
  const pathname = raw.length > 1 ? raw.replace(/\/+$/, '') : raw;
  return pathname === '/enterprise' ||
    pathname === '/staffing' ||
    pathname === '/careers' ||
    pathname.startsWith('/careers/')
    ? STAFFING_BOOKING_PROPS
    : AUTOMATION_BOOKING_PROPS;
}
/* One phone per audience, never listed together (Dec 15). The local
   automation number is for automation/local pages only. The enterprise
   toll-free number is NOT published anywhere until routing is verified
   (it is deliberately absent from this codebase), so enterprise,
   staffing and careers pages show calendar/email/form only. */
export const ENTERPRISE_PHONE_VERIFIED = false;
/* Self-serve pilot signup is a draft (submits nowhere) and NOT approved
   for live (Dec 16, 2026). While false: no Sign up nav, calculator CTA
   books a call instead, /pilot-signup is noindex + robots-disallowed.
   Flip only after Tenzin approves look/copy AND backend E2E passes. */
export const PILOT_SIGNUP_LIVE = false;
export function phoneForPath(raw: string) {
  const pathname = raw.length > 1 ? raw.replace(/\/+$/, '') : raw;
  if (
    pathname === '/enterprise' ||
    pathname === '/staffing' ||
    pathname === '/careers' ||
    pathname.startsWith('/careers/') ||
    pathname === '/staffing-discovery-call' ||
    pathname.startsWith('/confirmation')
  ) {
    return null;
  }
  return { display: PHONE_DISPLAY, tel: PHONE_TEL, sms: PHONE_SMS };
}

export interface SeoData {
  title: string;
  description: string;
  canonical: string;
  noindex?: boolean;
}

export const SEO: Record<string, SeoData> = {
  home: {
    title: 'Lobsang Solutions LLC | Missed-Call Assistant & IT Staffing in Texas',
    description:
      'Lobsang Solutions LLC, Austin, TX: missed-call assistant for local businesses (texts back in under a minute, books the job) and IT staffing across Texas.',
    canonical: SITE_URL + '/',
  },
  automation: {
    title: 'Missed-Call Assistant for Local Businesses in Austin, TX | Lobsang Solutions LLC',
    description:
      'Missed-call assistant for Austin local businesses: answers in your business name, texts back in under a minute, books the job. Free missed-call audit.',
    canonical: SITE_URL + '/automation',
  },
  enterprise: {
    title: 'IT Staffing for Government & Enterprise in Texas | Lobsang Solutions LLC',
    description:
      'IT staffing for government and enterprise teams in Texas and nationwide: senior architects, cloud, AI and forward-deployed engineers, web developers.',
    canonical: SITE_URL + '/enterprise',
  },
  staffing: {
    title: 'IT Staffing Services for Texas Teams | Lobsang Solutions LLC',
    description:
      'IT staffing for government and enterprise teams in Texas and nationwide: senior architects, engineers, cloud, AI and forward-deployed engineers, web and front-end developers, on 1099 or W2.',
    canonical: SITE_URL + '/staffing',
  },
  careers: { title:'Careers & Contract Roles | Lobsang Solutions LLC', description:'Contract roles and talent pool for engineers and Epic analysts. Apply with your resume.', canonical:SITE_URL+'/careers' },
  calculator: { title:'Revenue Leak Calculator | Lobsang Solutions LLC', description:'See what missed calls and follow-up leaks cost your shop. Free 30-day pilot, $495/month after.', canonical:SITE_URL+'/missed-call-calculator' },
  audit: {
    title: 'Book a free missed-call audit | Lobsang Solutions',
    description:
      'Your phone rang while you were on a job. Book a free 30-minute missed-call audit and see what missed calls cost your shop.',
    canonical: SITE_URL + '/audit',
  },
  discoveryCall: {
    title: 'Book a Discovery Call | Lobsang Solutions LLC',
    description:
      'Book a discovery call with Lobsang Solutions LLC. Pick a time that works for you and we will send a confirmation email with your Zoom link.',
    canonical: SITE_URL + '/discovery-call',
    noindex: true,
  },
  staffingDiscoveryCall: {
    title: 'Book a Staffing and Solutions Discovery Call | Lobsang Solutions LLC',
    description:
      'Book a staffing and solutions discovery call with Lobsang Solutions LLC. Pick a time that works for you and we will send a confirmation email with your Zoom link.',
    canonical: SITE_URL + '/staffing-discovery-call',
    noindex: true,
  },
  confirmation: {
    title: 'Booking Confirmed | Lobsang Solutions LLC',
    description: 'Your discovery call is confirmed.',
    canonical: SITE_URL + '/confirmation-493436',
    noindex: true,
  },
  privacy: {
    title: 'Privacy Policy | Lobsang Solutions LLC',
    description: 'Privacy Policy for Lobsang Solutions LLC.',
    canonical: SITE_URL + '/privacy-policy',
  },
  terms: {
    title: 'Terms of Service | Lobsang Solutions LLC',
    description: 'Terms of Service for Lobsang Solutions LLC.',
    canonical: SITE_URL + '/terms-of-service',
  },
  pilotSignup: {
    title: 'Start Your Free Pilot | Lobsang Solutions LLC',
    description: 'Start your free 30-day missed-call pilot. $0 setup, no card.',
    canonical: SITE_URL + '/pilot-signup',
    noindex: true,
  },
  fbLeadConfig: {
    title: 'FB Lead Master Config | Lobsang Solutions LLC',
    description: 'Internal client config form for the Facebook Lead Master template.',
    canonical: SITE_URL + '/admin/fb-lead-config',
    noindex: true,
  },
  notFound: {
    title: 'Page Not Found | Lobsang Solutions LLC',
    description: 'The page you are looking for is not here.',
    canonical: SITE_URL + '/',
    noindex: true,
  },
};
