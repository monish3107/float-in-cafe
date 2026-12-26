export type SectionId =
  | 'hero'
  | 'highlights'
  | 'menu'
  | 'experience'
  | 'about'
  | 'signatureSips'
  | 'gallery'
  | 'reviews'
  | 'findUs';

export interface SectionConfig {
  id: SectionId;
  navLabel: string;
  showInNav: boolean;
  visible: boolean;
}

export interface FontPreset {
  id: 'bricolage-dm' | 'outfit-jakarta' | 'jakarta-dm';
  label: string;
  displayFont: string;
  bodyFont: string;
}

export interface ThemeConfig {
  primaryColor: string;
  deepColor: string;
  surfaceColor: string;
  accentColor: string;
  skyColor: string;
  fontPreset: FontPreset['id'];
}

export interface BusinessDetails {
  name: string;
  hindiName: string;
  tagline: string;
  cityNeighbourhood: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  whatsappMessage: string;
  openingHours: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  logoUrl: string;
}

export interface HeroContent {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  backgroundImage: string;
  secondaryImage: string;
}

export interface ExperienceChapter {
  id: string;
  label: string;
  title: string;
  body: string;
  image: string;
}

export interface ExperienceContent {
  heading: string;
  intro: string;
  chapters: ExperienceChapter[];
}

export interface AboutContent {
  heading: string;
  story: string;
  secondParagraph: string;
  primaryImage: string;
  secondaryImage: string;
  statItems: Array<{ label: string; value: string }>;
}

export interface SignatureSipCard {
  id: string;
  title: string;
  subtitle: string;
  startingPrice: string;
  description: string;
  image: string;
}

export interface SignatureSipsContent {
  heading: string;
  intro: string;
  cards: SignatureSipCard[];
}

export interface MenuSizePrice {
  label: string;
  price: number;
}

export type SpiceLevel = 'none' | 'mild' | 'medium' | 'hot';

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  price?: number;
  sizes?: MenuSizePrice[];
  description?: string;
  tag?: string;
  featured?: boolean;
  isVeg?: boolean;
  spiceLevel?: SpiceLevel;
  image?: string;
  needsVerification?: boolean;
  verificationNote?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  subtitle?: string;
  image?: string;
}

export interface GalleryItem {
  id: string;
  image: string;
  title: string;
  caption: string;
  category: 'interior' | 'food' | 'exterior' | 'menu';
  rotate90?: boolean;
}

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  source: string;
  sourceUrl?: string;
}

export interface SiteData {
  version: number;
  updatedAt: string;
  business: BusinessDetails;
  theme: ThemeConfig;
  sections: SectionConfig[];
  hero: HeroContent;
  highlightsHeading: string;
  highlightsIntro: string;
  menuHeading: string;
  menuIntro: string;
  menuCategories: MenuCategory[];
  menuItems: MenuItem[];
  experience: ExperienceContent;
  about: AboutContent;
  signatureSips: SignatureSipsContent;
  galleryHeading: string;
  galleryIntro: string;
  gallery: GalleryItem[];
  reviewsHeading: string;
  reviews: ReviewItem[];
  findUsHeading: string;
  findUsIntro: string;
  storefrontImage: string;
  footerTagline: string;
  copyrightText: string;
}
