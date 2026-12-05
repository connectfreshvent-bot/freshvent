import type { ImageMetadata } from 'astro';

import heroKitchen from '../assets/photos/commercial-kitchen-exhaust-hood-india.jpg';
import hoodLighting from '../assets/photos/commercial-kitchen-exhaust-hood-lighting.jpg';
import hoodDuctwork from '../assets/photos/commercial-kitchen-hood-ductwork.jpg';
import decorativeCanopy from '../assets/photos/decorative-canopy-exhaust-hood.jpg';
import gasRange from '../assets/photos/exhaust-hood-grease-filters-gas-range.jpg';
import braisingPans from '../assets/photos/exhaust-hood-over-braising-pans.jpg';
import restaurantCanopies from '../assets/photos/restaurant-canopy-exhaust-hoods.jpg';
import liveCounterHall from '../assets/photos/restaurant-kitchen-canopy-hoods-installation.jpg';

export { site, whatsappLink, nav } from './contact';

/* ------------------------------------------------------------------ */
/* Photography                                                         */
/* ------------------------------------------------------------------ */

export interface Photo {
  src: ImageMetadata;
  alt: string;
  caption: string;
  category: 'kitchen' | 'restaurant';
}

export const photos = {
  heroKitchen: {
    src: heroKitchen,
    alt: 'Stainless steel exhaust hood with baffle filters running the full length of a commercial kitchen cooking line',
    caption: 'Full-length exhaust hood over a commercial cooking line',
    category: 'kitchen',
  },
  liveCounterHall: {
    src: liveCounterHall,
    alt: 'Restaurant dining hall with canopy exhaust hoods above live cooking counters',
    caption: 'Canopy hoods above live counters in a restaurant hall',
    category: 'restaurant',
  },
  braisingPans: {
    src: braisingPans,
    alt: 'Stainless steel exhaust hood with grease filters above tilting braising pans in a commercial kitchen',
    caption: 'Heavy-duty hood over tilting braising pans',
    category: 'kitchen',
  },
  gasRange: {
    src: gasRange,
    alt: 'Commercial kitchen exhaust hood with grease filters above a gas burner range',
    caption: 'Baffle-filter hood above a gas burner range',
    category: 'kitchen',
  },
  decorativeCanopy: {
    src: decorativeCanopy,
    alt: 'Decorative canopy exhaust hood above a restaurant cooking counter',
    caption: 'Decorative canopy above an open-kitchen counter',
    category: 'restaurant',
  },
  restaurantCanopies: {
    src: restaurantCanopies,
    alt: 'Row of canopy exhaust hoods above a restaurant cooking area',
    caption: 'A run of canopy hoods across a restaurant cooking area',
    category: 'restaurant',
  },
  hoodDuctwork: {
    src: hoodDuctwork,
    alt: 'Commercial kitchen exhaust hood canopy and ductwork above the cooking line',
    caption: 'Hood canopy and ductwork above a busy cooking line',
    category: 'kitchen',
  },
  hoodLighting: {
    src: hoodLighting,
    alt: 'Commercial kitchen exhaust hood with integrated lighting and baffle filters over a cooking range',
    caption: 'Hood with integrated lighting over the range',
    category: 'kitchen',
  },
} satisfies Record<string, Photo>;

/** Order used by the project gallery */
export const gallery: Photo[] = [
  photos.liveCounterHall,
  photos.braisingPans,
  photos.gasRange,
  photos.decorativeCanopy,
  photos.heroKitchen,
  photos.hoodDuctwork,
  photos.restaurantCanopies,
  photos.hoodLighting,
];

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export type IconName =
  | 'hood' | 'fan' | 'bolt' | 'duct' | 'gauge' | 'shield' | 'layers' | 'target' | 'check-circle' | 'route';

export interface Service {
  id: string;
  short: string;
  title: string;
  icon: IconName;
  summary: string;
  description: string;
  bullets: string[];
  photo: Photo;
}

export const services: Service[] = [
  {
    id: 'exhaust-hood-installation',
    short: 'Exhaust hoods',
    title: 'Commercial Exhaust Hood Installation',
    icon: 'hood',
    summary: 'Stainless steel exhaust hoods supplied and installed to suit your kitchen layout and cooking line.',
    description:
      'Freshvent supplies and installs stainless steel commercial exhaust hoods designed around your kitchen layout and cooking line. A correctly installed hood captures heat, smoke and grease-laden vapour at the source, keeping the kitchen cleaner and more comfortable for your team.',
    bullets: [
      'Stainless steel hoods suited to your cooking equipment',
      'Hood canopies, filters and fittings installed neatly',
      'Secure mounting with clean connections to the duct system',
    ],
    photo: photos.gasRange,
  },
  {
    id: 'mechanical-ventilation',
    short: 'Mechanical ventilation',
    title: 'Mechanical Ventilation Works',
    icon: 'fan',
    summary: 'Fans, duct connections and airflow components that move exhaust air out and fresh air in.',
    description:
      'Our mechanical ventilation works cover the fans, duct connections and airflow components that move exhaust air out and fresh air in. We install each element with attention to dependable airflow and long-term performance.',
    bullets: [
      'Exhaust and supply air system installation',
      'Fan and equipment mounting and connection',
      'Coordination with hood and duct work on site',
    ],
    photo: photos.hoodLighting,
  },
  {
    id: 'electrical-installation',
    short: 'Electrical',
    title: 'Electrical Installation Services',
    icon: 'bolt',
    summary: 'Wiring, controls and panels for ventilation equipment, so mechanical and electrical work as one.',
    description:
      'Ventilation systems depend on reliable electrical integration. Freshvent handles wiring, controls and panels for kitchen ventilation equipment so the mechanical and electrical sides work together.',
    bullets: [
      'Wiring for fans and ventilation equipment',
      'Control panel and switchboard connections',
      'Electrical work coordinated with mechanical installation',
    ],
    photo: photos.braisingPans,
  },
  {
    id: 'duct-fabrication',
    short: 'Duct fabrication',
    title: 'Exhaust Duct Fabrication & Installation',
    icon: 'duct',
    summary: 'Ductwork fabricated to specification and installed in clean, well-supported runs.',
    description:
      'We fabricate exhaust ductwork to specification and install it with precision, connecting hoods to discharge points through clean, well-supported duct runs.',
    bullets: [
      'Custom fabricated ductwork',
      'Neat, secure installation with proper supports',
      'Careful jointing along the full duct run',
    ],
    photo: photos.hoodDuctwork,
  },
  {
    id: 'testing-commissioning',
    short: 'Testing & commissioning',
    title: 'System Testing & Commissioning',
    icon: 'gauge',
    summary: 'Every system tested and commissioned, so it is checked and running properly before handover.',
    description:
      'Before handover, each system is tested and commissioned so you can be confident it performs as intended. Integrated testing is part of how Freshvent delivers a complete ventilation system.',
    bullets: [
      'Functional checks of fans, controls and electrical connections',
      'Operation checks before sign-off',
      'Handover once the system is running properly',
    ],
    photo: photos.liveCounterHall,
  },
];

/* ------------------------------------------------------------------ */
/* Process                                                             */
/* ------------------------------------------------------------------ */

export const process = [
  { title: 'Fabricate', text: 'Exhaust ductwork and hoods made to specification for your layout and equipment.' },
  { title: 'Install', text: 'Hoods and duct runs fitted with precision, properly supported and carefully jointed.' },
  { title: 'Integrate', text: 'Fans, controls and panels wired in, so mechanical and electrical run as one system.' },
  { title: 'Commission', text: 'Fans, controls and connections tested and checked before the system is handed over.' },
];

/* ------------------------------------------------------------------ */
/* Case studies                                                        */
/* ------------------------------------------------------------------ */

export const caseStudies = [
  {
    title: 'Live-Counter Restaurant Hall',
    tags: ['Canopy hoods', 'Ductwork', 'Electrical', 'Commissioning'],
    brief:
      'The owner wanted guests to watch the cooking without the dining hall filling with smoke. We installed canopy hoods over each live counter, ran the ducting above the false ceiling and wired the fans to one control panel the staff can reach easily.',
    result:
      'The hall stays clear during peak service, and the system was tested and handed over before opening day.',
    photo: photos.liveCounterHall,
  },
  {
    title: 'High-Volume Production Kitchen',
    tags: ['Heavy-duty hood', 'Grease filters', 'Mechanical ventilation'],
    brief:
      'Large tilting braising pans throw off a lot of steam and grease. We sized a long stainless steel hood with removable baffle filters to cover the full cooking line, and matched it with a fan that could keep up with the load.',
    result:
      'Cooler working conditions for the kitchen team, and filters that can be pulled out and cleaned in minutes.',
    photo: photos.braisingPans,
  },
  {
    title: 'Open-Kitchen Restaurant Counter',
    tags: ['Decorative canopy', 'Duct fabrication', 'Testing'],
    brief:
      'In an open kitchen the hood is part of the interior, so it had to look good as well as work. We fabricated a decorative canopy to suit the counter, routed the duct neatly out of sight and balanced the airflow on site.',
    result:
      'A clean-looking counter that guests notice for the right reasons, with smoke and odour drawn away from the seating area.',
    photo: photos.decorativeCanopy,
  },
];

/* ------------------------------------------------------------------ */
/* Principles (About)                                                  */
/* ------------------------------------------------------------------ */

export const principles: { title: string; text: string; icon: IconName }[] = [
  { title: 'Mechanical & electrical expertise', text: 'Both disciplines handled by one contractor, so nothing falls between two teams.', icon: 'layers' },
  { title: 'Precision installation', text: 'Careful attention to every component, support and connection along the run.', icon: 'target' },
  { title: 'Safety-focused practices', text: 'Safety-minded working practices on every site, from fabrication to final wiring.', icon: 'shield' },
  { title: 'Integrated testing & commissioning', text: 'Fans, controls and connections checked and signed off before handover.', icon: 'check-circle' },
  { title: 'Reliable project execution', text: 'Systems installed to perform dependably, service after service.', icon: 'route' },
];

/* ------------------------------------------------------------------ */
/* FAQ: every answer is drawn from Freshvent's own published guidance */
/* ------------------------------------------------------------------ */

export const faqs = [
  {
    q: 'Do you work outside Delhi NCR?',
    a: 'Yes. Freshvent is based in Greater Noida and installs and services commercial kitchen ventilation across India.',
  },
  {
    q: 'Can you take on just one part of the job?',
    a: 'Yes. Hood installation, duct fabrication, mechanical ventilation, electrical work and testing can each be delivered on their own or as part of a complete system. That said, the hood, duct, fan and controls perform best when they are planned together.',
  },
  {
    q: 'What do you need from me to prepare a quote?',
    a: 'Your kitchen layout and a list of the cooking equipment that will sit under the hood. Tell us how hard each piece runs at peak time, because that decides the airflow, filter type and fan size more than anything else. Site photos and your city help too.',
  },
  {
    q: 'When should we bring you into a new restaurant project?',
    a: 'Before the ceiling goes in. The duct route, fan location, fresh air supply and power points are far easier to plan while the ceiling is still open, and a short site visit at the right time can save a lot of rework.',
  },
  {
    q: 'Which grease filters do you recommend?',
    a: 'For most Indian commercial kitchens, stainless steel baffle filters. They catch grease well, handle high heat and lift out to be washed in a sink. Mesh filters are cheaper but clog quickly in heavy-frying kitchens.',
  },
  {
    q: 'Do you upgrade existing kitchens as well as new fit-outs?',
    a: 'Yes. We work on new restaurant fit-outs and on upgrades to existing kitchens, from replacing a hood to sorting out a system that no longer keeps up.',
  },
  {
    q: 'Is the system tested before handover?',
    a: 'Always. Fans, controls and electrical connections are checked, the system is run and adjusted, and it is handed over only once it is working properly. We also recommend leaving a few days of buffer before opening day.',
  },
];
