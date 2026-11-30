export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
}

export interface ProductVariant {
  id: number;
  productId: number;
  size: string;
  price: string | null;
  availability: string;
}

export interface ProductImage {
  id: number;
  productId: number;
  imageUrl: string;
  displayOrder: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  categoryId: number | null;
  category?: Category | null;
  basePrice: string | null;
  imageUrl: string;
  availability: string;
  featured: boolean;
  customizationAvailable: boolean;
  egglessAvailable: boolean;
  sugarFreeAvailable: boolean;
  customizationNotes: string;
  variants: ProductVariant[];
  images: ProductImage[];
}

export interface ReviewItem {
  id: number;
  customerName: string;
  rating: number;
  reviewText: string;
  reviewDate: string;
  verified: boolean;
  published: boolean;
}

export interface GalleryItem {
  id: number;
  imageUrl: string;
  caption: string;
  category: string;
  displayOrder: number;
}

export interface BusinessSettings {
  id: number;
  businessName: string;
  tagline: string;
  heroHeading: string;
  heroSubheading: string;
  address: string;
  latitude: string;
  longitude: string;
  phone: string;
  email: string;
  whatsapp: string;
  openingHours: string;
  instagramUrl: string;
  facebookUrl: string;
  googleMapsUrl: string;
  googleRating: string;
  googleReviewCount: number;
  logoUrl: string;
  egglessConfirmed: boolean;
  sugarFreeConfirmed: boolean;
  customCakesConfirmed: boolean;
  occasionOrdersConfirmed: boolean;
}

export interface OrderDraft {
  productId: number;
  productName: string;
  selectedSize: string;
  quantity: number;
  customization: string;
  unitPrice: string | null;
}

export interface OrderRecord {
  id: number;
  customerId: number | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  totalAmount: string | null;
  orderStatus: string;
  paymentStatus: string;
  fulfillmentMethod: string;
  preferredDate: string;
  notes: string;
  createdAt: string;
  items: Array<{
    id: number;
    productId: number | null;
    productName: string;
    quantity: number;
    selectedSize: string;
    unitPrice: string | null;
    customization: string;
  }>;
}
