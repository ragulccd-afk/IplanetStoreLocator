export interface MrpEntry {
  segment: string;
  model: string;
  variant: string;
  priceInr: number;
  startsAt?: boolean;
  connectivity?: 'wifi' | 'cell';
  screen?: '11' | '13';
}

export const APPLE_INDIA_MRP_LIST: readonly MrpEntry[] = [
  // iPhone
  { segment: 'iPhone', model: 'iPhone Duo', variant: '256GB', priceInr: 299900 },
  { segment: 'iPhone', model: 'iPhone Duo', variant: '512GB', priceInr: 324900 },
  { segment: 'iPhone', model: 'iPhone Duo', variant: '1TB', priceInr: 374900 },
  { segment: 'iPhone', model: 'iPhone Duo', variant: '2TB', priceInr: 449900 },
  { segment: 'iPhone', model: 'iPhone 18 Pro', variant: '256GB', priceInr: 164900 },
  { segment: 'iPhone', model: 'iPhone 18 Pro', variant: '512GB', priceInr: 189900 },
  { segment: 'iPhone', model: 'iPhone 18 Pro', variant: '1TB', priceInr: 239900 },
  { segment: 'iPhone', model: 'iPhone 18 Pro', variant: '2TB', priceInr: 314900 },
  { segment: 'iPhone', model: 'iPhone 18 Pro Max', variant: '256GB', priceInr: 179900 },
  { segment: 'iPhone', model: 'iPhone 18 Pro Max', variant: '512GB', priceInr: 204900 },
  { segment: 'iPhone', model: 'iPhone 18 Pro Max', variant: '1TB', priceInr: 254900 },
  { segment: 'iPhone', model: 'iPhone 18 Pro Max', variant: '2TB', priceInr: 329900 },
  { segment: 'iPhone', model: 'iPhone Air', variant: '256GB', priceInr: 149900 },
  { segment: 'iPhone', model: 'iPhone Air', variant: '512GB', priceInr: 174900 },
  { segment: 'iPhone', model: 'iPhone Air', variant: '1TB', priceInr: 224900 },
  { segment: 'iPhone', model: 'iPhone 17', variant: '256GB', priceInr: 99900 },
  { segment: 'iPhone', model: 'iPhone 17', variant: '512GB', priceInr: 124900 },
  { segment: 'iPhone', model: 'iPhone 17e', variant: '256GB', priceInr: 79900 },
  { segment: 'iPhone', model: 'iPhone 17e', variant: '512GB', priceInr: 104900 },
  { segment: 'iPhone', model: 'iPhone 16', variant: '128GB', priceInr: 89900 },

  // iPad (Wi-Fi entries strictly marked connectivity: 'wifi' so CELL models never show Wi-Fi prices)
  { segment: 'iPad', model: 'iPad Pro', variant: '256GB', priceInr: 139900, connectivity: 'wifi', screen: '11' },
  { segment: 'iPad', model: 'iPad Pro', variant: '512GB', priceInr: 163900, connectivity: 'wifi', screen: '11' },
  { segment: 'iPad', model: 'iPad Pro', variant: '1TB', priceInr: 211900, connectivity: 'wifi', screen: '11' },
  { segment: 'iPad', model: 'iPad Pro', variant: '2TB', priceInr: 271900, connectivity: 'wifi', screen: '11' },
  { segment: 'iPad', model: 'iPad Pro', variant: '', priceInr: 139900, startsAt: true, connectivity: 'wifi', screen: '11' },
  { segment: 'iPad', model: 'iPad Pro', variant: '', priceInr: 163900, startsAt: true, connectivity: 'cell', screen: '11' },
  { segment: 'iPad', model: 'iPad Pro', variant: '', priceInr: 199900, startsAt: true, connectivity: 'cell', screen: '13' },

  { segment: 'iPad', model: 'iPad Air', variant: '128GB', priceInr: 89900, connectivity: 'wifi', screen: '11' },
  { segment: 'iPad', model: 'iPad Air', variant: '256GB', priceInr: 101900, connectivity: 'wifi', screen: '11' },
  { segment: 'iPad', model: 'iPad Air', variant: '512GB', priceInr: 125900, connectivity: 'wifi', screen: '11' },
  { segment: 'iPad', model: 'iPad Air', variant: '1TB', priceInr: 161900, connectivity: 'wifi', screen: '11' },
  { segment: 'iPad', model: 'iPad Air', variant: '', priceInr: 89900, startsAt: true, connectivity: 'wifi', screen: '11' },

  { segment: 'iPad', model: 'iPad', variant: '128GB', priceInr: 49900, connectivity: 'wifi' },
  { segment: 'iPad', model: 'iPad', variant: '256GB', priceInr: 61900, connectivity: 'wifi' },
  { segment: 'iPad', model: 'iPad', variant: '512GB', priceInr: 85900, connectivity: 'wifi' },
  { segment: 'iPad', model: 'iPad', variant: '128GB', priceInr: 67900, connectivity: 'cell' },
  { segment: 'iPad', model: 'iPad', variant: '', priceInr: 67900, startsAt: true, connectivity: 'cell' },

  { segment: 'iPad', model: 'iPad mini', variant: '128GB', priceInr: 82900, connectivity: 'wifi' },
  { segment: 'iPad', model: 'iPad mini', variant: '256GB', priceInr: 106900, connectivity: 'wifi' },
  { segment: 'iPad', model: 'iPad mini', variant: '512GB', priceInr: 130900, connectivity: 'wifi' },

  // AirPods
  { segment: 'AirPods', model: 'AirPods 5', variant: 'Standard charging case', priceInr: 14900 },
  { segment: 'AirPods', model: 'AirPods 5', variant: 'Wireless Charging Case', priceInr: 17900 },
  { segment: 'AirPods', model: 'AirPods Pro 3', variant: 'MagSafe USB-C case', priceInr: 27900 },
  { segment: 'AirPods', model: 'AirPods Max 2', variant: 'Over-ear headphones', priceInr: 74900 },

  // TV & Home
  { segment: 'TV & Home', model: 'Apple TV 4K', variant: '', priceInr: 39900 },
  { segment: 'TV & Home', model: 'HomePod (2nd generation)', variant: '', priceInr: 44900 },
  { segment: 'TV & Home', model: 'HomePod', variant: '', priceInr: 44900 },
  { segment: 'TV & Home', model: 'HomePod mini 2', variant: '', priceInr: 18900 },
  { segment: 'TV & Home', model: 'Apple HomeView', variant: '', priceInr: 39900 },

  // Displays
  { segment: 'Displays', model: 'Studio Display', variant: '', priceInr: 189900 },
  { segment: 'Displays', model: 'Studio Display XDR', variant: '', priceInr: 349900 },

  // Mac
  { segment: 'Mac', model: 'MacBook Neo', variant: '256GB', priceInr: 79900 },
  { segment: 'Mac', model: 'MacBook Neo', variant: '512GB', priceInr: 89900 },
  { segment: 'Mac', model: 'MacBook Air 13', variant: '512GB', priceInr: 149900 },
  { segment: 'Mac', model: 'MacBook Air 13', variant: '1TB', priceInr: 185900 },
  { segment: 'Mac', model: 'MacBook Air 15', variant: '512GB', priceInr: 179900 },
  { segment: 'Mac', model: 'MacBook Air 15', variant: '1TB', priceInr: 215900 },
  { segment: 'Mac', model: 'MacBook Pro 14', variant: '', priceInr: 239900, startsAt: true },
  { segment: 'Mac', model: 'MacBook Pro 16', variant: '', priceInr: 359900, startsAt: true },
  { segment: 'Mac', model: 'iMac 24', variant: '256GB', priceInr: 174900 },
  { segment: 'Mac', model: 'iMac 24', variant: '512GB', priceInr: 198900 },
  { segment: 'Mac', model: 'iMac', variant: '256GB', priceInr: 174900 },
  { segment: 'Mac', model: 'iMac', variant: '512GB', priceInr: 198900 },
  { segment: 'Mac', model: 'Mac mini', variant: '256GB', priceInr: 99900 },
  { segment: 'Mac', model: 'Mac mini', variant: '512GB', priceInr: 123900 },
  { segment: 'Mac', model: 'Mac mini', variant: '1TB', priceInr: 159900 },
  { segment: 'Mac', model: 'Mac Studio', variant: '512GB', priceInr: 279900 },
  { segment: 'Mac', model: 'Mac Studio', variant: '1TB', priceInr: 315900 },

  // Apple Watch
  { segment: 'Apple Watch', model: 'Apple Watch Series 12', variant: '42mm', priceInr: 56900, startsAt: true },
  { segment: 'Apple Watch', model: 'Apple Watch Series 12', variant: '46mm', priceInr: 62900, startsAt: true },
  { segment: 'Apple Watch', model: 'Apple Watch Ultra 4', variant: '49mm', priceInr: 109900 },
  { segment: 'Apple Watch', model: 'Apple Watch SE 3', variant: '40mm', priceInr: 29900, startsAt: true },
  { segment: 'Apple Watch', model: 'Apple Watch SE 3', variant: '44mm', priceInr: 33900, startsAt: true },
];

function cleanText(s: string): string {
  return s
    .toLowerCase()
    .replace(/(\d+)\s*(inch|in|")/g, '$1')
    .replace(/(\d+)\s*(gb|tb|mm)/g, '$1$2')
    .replace(/\b(ssd|wi-fi|wifi|gps|cellular|m4|m5|m6|pro|max|ultra|a16|a18)\b/g, (m) => m)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function findBestMrpEntry(deviceName: string): MrpEntry | null {
  const hay = ` ${cleanText(deviceName)} `;
  const isCell = hay.includes(' cell ') || hay.includes(' cellular ');
  const isWifi = hay.includes(' wifi ') || hay.includes(' wi fi ');
  const has13 = hay.includes(' 13 ');
  const has11 = hay.includes(' 11 ');
  let best: { entry: MrpEntry; score: number } | null = null;

  for (const entry of APPLE_INDIA_MRP_LIST) {
    const modelTokens = cleanText(entry.model).split(' ').filter(Boolean);
    if (!modelTokens.every((t) => hay.includes(` ${t} `))) continue;

    // Avoid "iPhone 17" matching "iPhone 17e", "iPad" matching "iPad Pro/Air/mini", "HomePod" matching "HomePod mini 2"
    if (entry.model === 'iPhone 17' && hay.includes(' 17e ')) continue;
    if (entry.model === 'iPhone 18 Pro' && hay.includes(' pro max ')) continue;
    if (entry.model === 'iPad' && (hay.includes(' pro ') || hay.includes(' air ') || hay.includes(' mini '))) continue;
    if (entry.model === 'HomePod' && hay.includes(' mini ')) continue;
    if (entry.model === 'Studio Display' && hay.includes(' xdr ')) continue;

    // Strictly separate Wi-Fi vs Cellular and 11" vs 13" iPads
    if (entry.connectivity === 'wifi' && isCell) continue;
    if (entry.connectivity === 'cell' && (isWifi || !isCell)) continue;
    if (entry.screen === '11' && has13) continue;
    if (entry.screen === '13' && (has11 || !has13)) continue;

    let score = modelTokens.join(' ').length * 10;
    if (entry.connectivity) score += 15;
    if (entry.screen) score += 15;

    if (entry.variant) {
      const varTokens = cleanText(entry.variant).split(' ').filter(Boolean);
      const matchedVar = varTokens.every((t) => hay.includes(` ${t} `));
      if (!matchedVar) continue;
      score += varTokens.join(' ').length * 20;
    }

    if (!best || score > best.score) {
      best = { entry, score };
    }
  }

  return best ? best.entry : null;
}

export function getDeviceMrpNumber(deviceName: string): number | null {
  return findBestMrpEntry(deviceName)?.priceInr ?? null;
}

/**
 * Matches a catalogue product name (e.g. "iPhone 18 Pro 256GB", "MacBook Air 13\" 512GB")
 * against the Apple Product Price List and returns a formatted MRP label like "MRP ₹1,64,900".
 */
export function formatDeviceMrp(deviceName: string): string | null {
  const entry = findBestMrpEntry(deviceName);
  if (!entry) return null;
  const formatted = `₹${entry.priceInr.toLocaleString('en-IN')}`;
  return entry.startsAt ? `MRP From ${formatted}` : `MRP ${formatted}`;
}
