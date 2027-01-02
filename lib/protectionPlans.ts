export type PlanCategory = 'iPhone' | 'Mac' | 'iPad' | 'Watch & Audio' | 'Home';
export type PlanBrand = 'APPLECARE_PLUS' | 'PROTECT_PLUS' | 'MICROSOFT';

export interface MicrosoftPlanItem {
  id: string;
  sku: string;
  name: string;
  priceInr: number;
  billing: string;
  usersDevices: string;
  apps: string;
  cloudStorage: string;
  highlights: string;
}

export const MICROSOFT_PLANS: readonly MicrosoftPlanItem[] = [
  {
    id: 'ms-365-personal',
    sku: '505164407054',
    name: 'Microsoft 365 Personal (12-Month Subscription)',
    priceInr: 6899,
    billing: '12 Months Subscription',
    usersDevices: '1 person · up to 5 devices at once (Mac, iPad, iPhone, PC)',
    apps: 'Word, Excel, PowerPoint, Outlook, OneNote, Microsoft Defender',
    cloudStorage: '1 TB OneDrive cloud storage',
    highlights: 'Best for individual Mac/iPad users; includes Copilot AI & ransomware protection.',
  },
  {
    id: 'ms-365-family',
    sku: '505164407415',
    name: 'Microsoft 365 Family',
    priceInr: 8199,
    billing: '12 Months Subscription',
    usersDevices: 'Up to 6 people · up to 5 devices each (Mac, iPad, iPhone, PC)',
    apps: 'Word, Excel, PowerPoint, Outlook, OneNote, Microsoft Defender, Family Safety',
    cloudStorage: '6 TB total OneDrive (1 TB per person)',
    highlights: 'Best value for families or multiple users; includes parental controls & shared cloud.',
  },
  {
    id: 'ms-365-business-standard',
    sku: '505164407271',
    name: 'Microsoft 365 Business Standard',
    priceInr: 9299,
    billing: '12 Months Subscription',
    usersDevices: '1 user · commercial/business use on Mac, PC, tablet & phone',
    apps: 'Desktop & web Word, Excel, PowerPoint, Outlook, Teams, SharePoint, Exchange',
    cloudStorage: '1 TB OneDrive for Business + custom business email',
    highlights: 'Built for business customers needing Teams meetings, custom domain email & GST/commercial licensing.',
  },
  {
    id: 'ms-office-home-2024',
    sku: '505164416525',
    name: 'Microsoft Office Home 2024',
    priceInr: 10999,
    billing: 'One-Time Lifetime Purchase',
    usersDevices: '1 Mac or PC (single device license)',
    apps: 'Classic 2024 versions of Word, Excel, PowerPoint, OneNote',
    cloudStorage: 'Not included (local install only; no Outlook)',
    highlights: 'No annual renewal — ideal for customers who want permanent Word/Excel/PowerPoint on 1 Mac.',
  },
];

export interface ProtectionPlanItem {
  id: string;
  category: PlanCategory;
  model: string;
  ac1Yr: string;
  ac2Yr: string;
  protect1Yr: string;
  protect2Yr: string;
  notes: string;
}

export const PLAN_CATEGORIES: readonly PlanCategory[] = [
  'iPhone',
  'Mac',
  'iPad',
  'Watch & Audio',
  'Home',
];

export const PROTECTION_PLANS: readonly ProtectionPlanItem[] = [
  // iPhone
  {
    id: 'iphone-duo',
    category: 'iPhone',
    model: 'iPhone Duo',
    ac1Yr: '₹29,999',
    ac2Yr: '₹51,900',
    protect1Yr: '~₹24,999–₹27,999',
    protect2Yr: '—',
    notes: 'AC+ 1-Yr includes Theft & Loss; AC+ 2-Yr standard',
  },
  {
    id: 'iphone-18-pro',
    category: 'iPhone',
    model: 'iPhone 18 Pro / 18 Pro Max',
    ac1Yr: '₹16,999',
    ac2Yr: '₹25,900',
    protect1Yr: '₹13,599–₹16,999',
    protect2Yr: '—',
    notes: 'Protect+ 1-Yr includes 50GB iCloud+',
  },
  {
    id: 'iphone-air',
    category: 'iPhone',
    model: 'iPhone Air',
    ac1Yr: '₹16,999',
    ac2Yr: '₹25,900',
    protect1Yr: '~₹13,599–₹15,999',
    protect2Yr: '—',
    notes: 'Protect+ 1-Yr includes 50GB iCloud+',
  },
  {
    id: 'iphone-17-16',
    category: 'iPhone',
    model: 'iPhone 17 / iPhone 16',
    ac1Yr: '₹13,999',
    ac2Yr: '₹19,900',
    protect1Yr: '₹9,999–₹11,999',
    protect2Yr: '—',
    notes: 'AC+ 1-Yr Theft & Loss; AC+ 2-Yr standard',
  },
  {
    id: 'iphone-17e',
    category: 'iPhone',
    model: 'iPhone 17e',
    ac1Yr: '₹12,499',
    ac2Yr: '₹16,900',
    protect1Yr: '~₹8,499–₹9,999',
    protect2Yr: '—',
    notes: 'Protect+ sold via Authorized Resellers',
  },

  // Mac
  {
    id: 'mbp-16-proled',
    category: 'Mac',
    model: 'MacBook Pro 16" (PROLED XDR)',
    ac1Yr: '₹23,988 (₹1,999/mo)',
    ac2Yr: '₹59,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '~₹32,999–₹37,999',
    notes: 'Mac AC+ upfront covers 3 yrs; Protect+ covers 2 yrs',
  },
  {
    id: 'mbp-16',
    category: 'Mac',
    model: 'MacBook Pro 16"',
    ac1Yr: '₹22,788 (₹1,899/mo)',
    ac2Yr: '₹55,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '~₹32,999–₹37,999',
    notes: 'Mac AC+ upfront covers 3 yrs; Protect+ covers 2 yrs',
  },
  {
    id: 'mbp-14-proled',
    category: 'Mac',
    model: 'MacBook Pro 14" (PROLED XDR)',
    ac1Yr: '₹20,388 (₹1,699/mo)',
    ac2Yr: '₹49,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '~₹24,999–₹29,999',
    notes: 'Mac AC+ upfront covers 3 yrs; Protect+ covers 2 yrs',
  },
  {
    id: 'mbp-14-m5',
    category: 'Mac',
    model: 'MacBook Pro 14" (M5 Pro / Max)',
    ac1Yr: '₹17,748 (₹1,479/mo)',
    ac2Yr: '₹43,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '~₹24,999–₹29,999',
    notes: 'Mac AC+ upfront covers 3 yrs; Protect+ covers 2 yrs',
  },
  {
    id: 'mbp-14-m6',
    category: 'Mac',
    model: 'MacBook Pro 14" (M6)',
    ac1Yr: '₹14,748 (₹1,229/mo)',
    ac2Yr: '₹36,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '~₹21,749–₹23,999',
    notes: 'Mac AC+ upfront covers 3 yrs; Protect+ covers 2 yrs',
  },
  {
    id: 'mba-15-m5',
    category: 'Mac',
    model: 'MacBook Air 15" (M5)',
    ac1Yr: '₹11,988 (₹999/mo)',
    ac2Yr: '₹29,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '₹18,499',
    notes: 'Mac AC+ upfront covers 3 yrs; Protect+ covers 2 yrs',
  },
  {
    id: 'mba-13-m5',
    category: 'Mac',
    model: 'MacBook Air 13" (M5)',
    ac1Yr: '₹10,788 (₹899/mo)',
    ac2Yr: '₹26,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '~₹15,999–₹16,999',
    notes: 'Reseller 1-Yr AC+ annual also offered at ₹8,999',
  },
  {
    id: 'macbook-neo',
    category: 'Mac',
    model: 'MacBook Neo',
    ac1Yr: '₹8,388 (₹699/mo)',
    ac2Yr: '₹18,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '~₹11,999–₹12,999',
    notes: 'Reseller 1-Yr AC+ annual also offered at ₹6,999',
  },
  {
    id: 'imac',
    category: 'Mac',
    model: 'iMac',
    ac1Yr: '₹9,108 (₹759/mo)',
    ac2Yr: '₹22,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '~₹11,799–₹13,999',
    notes: 'Mac AC+ upfront covers 3 yrs; Protect+ covers 2 yrs',
  },
  {
    id: 'mac-studio',
    category: 'Mac',
    model: 'Mac Studio',
    ac1Yr: '₹9,108 (₹759/mo)',
    ac2Yr: '₹22,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '~₹11,799–₹13,999',
    notes: 'Mac AC+ upfront covers 3 yrs; Protect+ covers 2 yrs',
  },
  {
    id: 'mac-mini',
    category: 'Mac',
    model: 'Mac mini',
    ac1Yr: '₹5,628 (₹469/mo)',
    ac2Yr: '₹13,900 (3 yrs)',
    protect1Yr: '—',
    protect2Yr: '₹9,359',
    notes: 'Mac AC+ upfront covers 3 yrs; Protect+ covers 2 yrs',
  },

  // iPad
  {
    id: 'ipad-pro-13',
    category: 'iPad',
    model: 'iPad Pro 13" (M5)',
    ac1Yr: '₹11,988 (₹999/mo)',
    ac2Yr: '₹19,900',
    protect1Yr: '₹14,999',
    protect2Yr: '—',
    notes: 'Protect+ 1-Yr includes 50GB iCloud+',
  },
  {
    id: 'ipad-pro-11',
    category: 'iPad',
    model: 'iPad Pro 11" (M5)',
    ac1Yr: '₹10,788 (₹899/mo)',
    ac2Yr: '₹17,900',
    protect1Yr: '₹12,999',
    protect2Yr: '—',
    notes: 'Protect+ 1-Yr includes 50GB iCloud+',
  },
  {
    id: 'ipad-air-13',
    category: 'iPad',
    model: 'iPad Air 13" (M4)',
    ac1Yr: '₹7,188 (₹599/mo)',
    ac2Yr: '₹11,900',
    protect1Yr: '₹6,599',
    protect2Yr: '—',
    notes: 'Protect+ 1-Yr includes 50GB iCloud+',
  },
  {
    id: 'ipad-air-11',
    category: 'iPad',
    model: 'iPad Air 11" (M4)',
    ac1Yr: '₹5,988 (₹499/mo)',
    ac2Yr: '₹9,900',
    protect1Yr: '₹5,299',
    protect2Yr: '—',
    notes: 'Protect+ 1-Yr includes 50GB iCloud+',
  },
  {
    id: 'ipad-a16',
    category: 'iPad',
    model: 'iPad (A16)',
    ac1Yr: '₹5,388–₹5,988',
    ac2Yr: '₹8,900–₹9,900',
    protect1Yr: '₹5,899',
    protect2Yr: '—',
    notes: 'AC+ monthly eq. ₹449–₹499/mo',
  },
  {
    id: 'ipad-mini',
    category: 'iPad',
    model: 'iPad mini',
    ac1Yr: '₹5,388–₹5,988',
    ac2Yr: '₹8,900–₹9,900',
    protect1Yr: '₹5,899',
    protect2Yr: '—',
    notes: 'AC+ monthly eq. ₹449–₹499/mo',
  },

  // Watch & Audio
  {
    id: 'watch-ultra-4',
    category: 'Watch & Audio',
    model: 'Apple Watch Ultra 4',
    ac1Yr: '~₹7,188 (~₹599/mo)',
    ac2Yr: '~₹10,900–₹11,900',
    protect1Yr: '₹6,899–₹7,499',
    protect2Yr: '—',
    notes: 'Accidental damage + battery service',
  },
  {
    id: 'watch-series-12',
    category: 'Watch & Audio',
    model: 'Apple Watch Series 12',
    ac1Yr: '₹5,388 (₹449/mo)',
    ac2Yr: '₹8,990',
    protect1Yr: '₹5,299–₹5,599',
    protect2Yr: '—',
    notes: 'Accidental damage + battery service',
  },
  {
    id: 'watch-se-3',
    category: 'Watch & Audio',
    model: 'Apple Watch SE 3',
    ac1Yr: '₹3,348 (₹279/mo)',
    ac2Yr: '₹5,590',
    protect1Yr: '₹4,299',
    protect2Yr: '—',
    notes: 'Accidental damage + battery service',
  },
  {
    id: 'airpods-max-2',
    category: 'Watch & Audio',
    model: 'AirPods Max 2',
    ac1Yr: '~₹4,188–₹4,788',
    ac2Yr: '~₹6,900–₹7,900',
    protect1Yr: '₹5,999',
    protect2Yr: '—',
    notes: 'AC+ monthly eq. ₹349–₹399/mo',
  },
  {
    id: 'airpods-pro-3',
    category: 'Watch & Audio',
    model: 'AirPods Pro 3',
    ac1Yr: '~₹2,988–₹3,588',
    ac2Yr: '~₹4,900–₹5,900',
    protect1Yr: '₹2,949',
    protect2Yr: '—',
    notes: 'AC+ monthly eq. ₹249–₹299/mo',
  },
  {
    id: 'airpods-5',
    category: 'Watch & Audio',
    model: 'AirPods 5',
    ac1Yr: '₹2,148 (₹179/mo)',
    ac2Yr: '₹3,390',
    protect1Yr: '₹1,699–₹2,049',
    protect2Yr: '—',
    notes: 'Reseller 1-Yr AC+ annual also offered at ₹1,799',
  },

  // Home
  {
    id: 'homepod-tv',
    category: 'Home',
    model: 'HomePod mini 2 / Apple TV 4K',
    ac1Yr: '~₹1,308–₹1,788',
    ac2Yr: '₹2,190–₹2,900',
    protect1Yr: '—',
    protect2Yr: '—',
    notes: 'AC+ monthly eq. ₹109–₹149/mo',
  },
];
