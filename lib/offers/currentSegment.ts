export interface SegmentModel {
  name: string;
  /** Category stored in StoreOffer / BankOffer (`OFFER_CATEGORIES`). */
  offerCategory: 'iPhone' | 'Mac' | 'iPad' | 'Watch' | 'AirPods' | 'HomePod' | 'Other';
}

export interface SegmentGroup {
  id: string;
  label: string;
  models: SegmentModel[];
}

export const CURRENT_SEGMENTS: readonly SegmentGroup[] = [
  {
    id: 'iphone',
    label: 'iPhone',
    models: [
      { name: 'iPhone Duo', offerCategory: 'iPhone' },
      { name: 'iPhone 18 Pro', offerCategory: 'iPhone' },
      { name: 'iPhone 18 Pro Max', offerCategory: 'iPhone' },
      { name: 'iPhone Air', offerCategory: 'iPhone' },
      { name: 'iPhone 17', offerCategory: 'iPhone' },
      { name: 'iPhone 17e', offerCategory: 'iPhone' },
      { name: 'iPhone 16', offerCategory: 'iPhone' },
    ],
  },
  {
    id: 'mac',
    label: 'Mac',
    models: [
      { name: 'MacBook Neo', offerCategory: 'Mac' },
      { name: 'MacBook Air', offerCategory: 'Mac' },
      { name: 'MacBook Pro', offerCategory: 'Mac' },
      { name: 'iMac', offerCategory: 'Mac' },
      { name: 'Mac mini', offerCategory: 'Mac' },
      { name: 'Mac Studio', offerCategory: 'Mac' },
    ],
  },
  {
    id: 'ipad',
    label: 'iPad',
    models: [
      { name: 'iPad Pro', offerCategory: 'iPad' },
      { name: 'iPad Air', offerCategory: 'iPad' },
      { name: 'iPad', offerCategory: 'iPad' },
      { name: 'iPad mini', offerCategory: 'iPad' },
    ],
  },
  {
    id: 'watch',
    label: 'Apple Watch',
    models: [
      { name: 'Apple Watch Series 12', offerCategory: 'Watch' },
      { name: 'Apple Watch Ultra 4', offerCategory: 'Watch' },
      { name: 'Apple Watch SE 3', offerCategory: 'Watch' },
    ],
  },
  {
    id: 'airpods',
    label: 'AirPods',
    models: [
      { name: 'AirPods 5', offerCategory: 'AirPods' },
      { name: 'AirPods 5 with Wireless Charging Case', offerCategory: 'AirPods' },
      { name: 'AirPods Pro 3', offerCategory: 'AirPods' },
      { name: 'AirPods Max 2', offerCategory: 'AirPods' },
    ],
  },
  {
    id: 'tv-home',
    label: 'TV & Home',
    models: [
      { name: 'Apple TV 4K', offerCategory: 'Other' },
      { name: 'HomePod', offerCategory: 'HomePod' },
      { name: 'HomePod mini 2', offerCategory: 'HomePod' },
    ],
  },
];
