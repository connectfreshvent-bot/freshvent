/* Contact details and navigation. Kept free of image imports so client scripts can use it. */

export const site = {
  name: 'Freshvent',
  url: 'https://freshvent.in',
  tagline: 'Engineering Better Kitchen Airflow.',
  summary:
    'Professional commercial kitchen exhaust systems through reliable mechanical and electrical installation expertise.',
  phone: '+919315761382',
  phoneDisplay: '+91 93157 61382',
  email: 'connectfreshvent@gmail.com',
  /** Email for display, with a soft break before the @ so it wraps cleanly on narrow screens */
  emailDisplay: 'connectfreshvent<wbr>@gmail.com',
  whatsappNumber: '919315761382',
  base: 'Greater Noida',
  region: 'Uttar Pradesh',
  serviceArea: 'Pan-India',
} as const;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${site.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const nav = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/projects', label: 'Projects' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
] as const;

