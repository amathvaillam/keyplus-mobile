import { useState, useCallback, useMemo } from 'react';
import { Service, BookedService, ServiceCategory } from '@/types/service.types';

const MOCK_SERVICES: Service[] = [
  {
    id: 'svc-1',
    name: 'House Cleaning',
    provider: 'Residence Plus',
    description: 'Professional apartment cleaning',
    category: 'cleaning',
    image: 'https://picsum.photos/id/160/600/400',
    rating: 4.8,
    reviewCount: 124,
    pricingType: 'fixed',
    price: 80,
    currency: 'USD',
    availability: 'Mon-Sat, 8AM-6PM',
  },
  {
    id: 'svc-2',
    name: 'Laundry Service',
    provider: 'Residence Plus',
    description: 'Pickup & drop-off included',
    category: 'cleaning',
    image: 'https://picsum.photos/id/103/600/400',
    rating: 4.6,
    reviewCount: 89,
    pricingType: 'fixed',
    price: 25,
    currency: 'USD',
    availability: 'Mon-Fri, 7AM-8PM',
  },
  {
    id: 'svc-3',
    name: 'Home Painting Service',
    provider: 'SwipePro Plus',
    description: 'Room and wall repainting',
    category: 'home_repair',
    image: 'https://picsum.photos/id/139/600/400',
    rating: 4.7,
    reviewCount: 56,
    pricingType: 'quote',
    currency: 'USD',
    availability: 'Approx. on requests',
  },
  {
    id: 'svc-4',
    name: 'Plumbing Repair',
    provider: 'FixIt Services',
    description: 'Pipe repair, leak fixing, drain cleaning',
    category: 'home_repair',
    image: 'https://picsum.photos/id/162/600/400',
    rating: 4.5,
    reviewCount: 78,
    pricingType: 'hourly',
    price: 60,
    currency: 'USD',
    availability: 'Mon-Sun, 24/7 Emergency',
  },
  {
    id: 'svc-5',
    name: 'Pet Care',
    provider: 'PawFriends',
    description: 'Pet sitting, walking, and grooming',
    category: 'pet_care',
    image: 'https://picsum.photos/id/169/600/400',
    rating: 4.9,
    reviewCount: 203,
    pricingType: 'hourly',
    price: 30,
    currency: 'USD',
    availability: 'Mon-Sun, 7AM-9PM',
  },
  {
    id: 'svc-6',
    name: 'Package Delivery',
    provider: 'QuickDeliver',
    description: 'Same-day delivery within the city',
    category: 'delivery',
    image: 'https://picsum.photos/id/178/600/400',
    rating: 4.4,
    reviewCount: 167,
    pricingType: 'fixed',
    price: 15,
    currency: 'USD',
    availability: 'Mon-Sat, 8AM-10PM',
  },
];

const MOCK_BOOKED_SERVICES: BookedService[] = [
  {
    id: 'bs-1',
    serviceId: 'svc-1',
    serviceName: 'House Cleaning',
    providerName: 'Residence Plus',
    status: 'active',
    scheduledDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    amount: 80,
    currency: 'USD',
  },
  {
    id: 'bs-2',
    serviceId: 'svc-2',
    serviceName: 'Laundry Service',
    providerName: 'Residence Plus',
    status: 'active',
    scheduledDate: new Date(Date.now() + 86400000).toISOString(),
    amount: 25,
    currency: 'USD',
  },
  {
    id: 'bs-3',
    serviceId: 'svc-4',
    serviceName: 'Plumbing Repair',
    providerName: 'FixIt Services',
    status: 'completed',
    scheduledDate: new Date(Date.now() - 7 * 86400000).toISOString(),
    completedDate: new Date(Date.now() - 7 * 86400000).toISOString(),
    amount: 120,
    currency: 'USD',
  },
];

export const useServices = () => {
  const [services] = useState<Service[]>(MOCK_SERVICES);
  const [bookedServices] = useState<BookedService[]>(MOCK_BOOKED_SERVICES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);

  const filteredServices = useMemo(() => {
    let filtered = services;
    if (selectedCategory) {
      filtered = filtered.filter(s => s.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.provider.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [services, selectedCategory, searchQuery]);

  const popularServices = useMemo(() => {
    return [...services].sort((a, b) => b.reviewCount - a.reviewCount);
  }, [services]);

  const activeBookings = useMemo(
    () => bookedServices.filter(b => b.status === 'active' || b.status === 'pending'),
    [bookedServices]
  );

  const pastBookings = useMemo(
    () => bookedServices.filter(b => b.status === 'completed' || b.status === 'cancelled'),
    [bookedServices]
  );

  const getServiceById = useCallback(
    (id: string) => services.find(s => s.id === id),
    [services]
  );

  return {
    services,
    filteredServices,
    popularServices,
    bookedServices,
    activeBookings,
    pastBookings,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    getServiceById,
  };
};
