import { Ionicons } from '@expo/vector-icons';

import { Service } from '@/types/service';
import { localizeService } from '@/utils/serviceLocalization';

interface CategoryPresentation {
  id: string;
  tint: string;
}

export interface HomeCategory {
  id: string;
  name: string;
  supabaseIcon: string | null;
  ionIcon?: keyof typeof Ionicons.glyphMap;
  tint: string;
}

const categoryPresentationByServiceId: Record<string, CategoryPresentation> = {
  'ac-repair': { id: 'ac-repair', tint: '#EAF3FF' },
  electrical: { id: 'electrical', tint: '#FFF8D8' },
  plumbing: { id: 'plumbing', tint: '#EAF6F3' },
  painter: { id: 'painting', tint: '#FDECF4' },
  cctv: { id: 'cctv', tint: '#EEF7FF' },
  carpenter: { id: 'carpenter', tint: '#F6F4FF' },
  driver: { id: 'driver', tint: '#EEF8F2' },
  cleaning: { id: 'cleaning', tint: '#EEF7FF' },
  'home-appliance': { id: 'home-appliance', tint: '#F5F1FF' },
  gardening: { id: 'gardening', tint: '#EAF9F2' },
  'beauty-salon': { id: 'beauty-salon', tint: '#FFF1F7' },
};

export const categoryToServiceId: Record<string, string> = {
  'ac-repair': 'ac-repair',
  electrical: 'electrical',
  plumbing: 'plumbing',
  painting: 'painter',
  cctv: 'cctv',
  carpenter: 'carpenter',
  driver: 'driver',
  cleaning: 'cleaning',
  'home-appliance': 'home-appliance',
  gardening: 'gardening',
  'beauty-salon': 'beauty-salon',
};

export const moreCategory: HomeCategory = {
  id: 'more',
  name: 'More',
  supabaseIcon: '',
  ionIcon: 'ellipsis-horizontal',
  tint: '#F3F4F6',
};

export function getHomeCategories(
  services: Service[],
  language: string,
): HomeCategory[] {
  return services.map((service) => {
    const presentation = categoryPresentationByServiceId[service.id];
    const localizedService = localizeService(service, language);

    return {
      id: presentation?.id ?? service.id,
      name: localizedService.name,
      supabaseIcon: service.icon,
      tint: presentation?.tint ?? '#F3F4F6',
    };
  });
}
