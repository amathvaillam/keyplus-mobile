export type ServiceCategory = 'cleaning' | 'home_repair' | 'delivery' | 'pet_care' | 'moving' | 'other';
export type ServiceStatus = 'active' | 'completed' | 'cancelled' | 'pending' | 'confirmed';
export type PricingType = 'fixed' | 'quote' | 'hourly';

export interface Service {
  id: string;
  name: string;
  provider: string;
  description: string;
  category: ServiceCategory;
  image: string;
  rating: number;
  reviewCount: number;
  pricingType: PricingType;
  price?: number;
  minHours?: number;
  currency: string;
  availability: string;
}

export interface BookedService {
  id: string;
  serviceId: string;
  serviceName: string;
  providerName: string;
  status: ServiceStatus;
  scheduledDate: string;
  endDate?: string;
  completedDate?: string;
  amount?: number;
  currency: string;
}
