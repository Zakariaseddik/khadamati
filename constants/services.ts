export const SERVICES_CATEGORIES = [
  {
    id: 'plombier',
    name: 'Plombier',
    icon: 'wrench',
    description: 'Réparation, installation, dépannage',
  },
  {
    id: 'electricien',
    name: 'Électricien',
    icon: 'zap',
    description: 'Installation électrique, dépannage',
  },
  {
    id: 'peintre',
    name: 'Peintre',
    icon: 'paintbrush',
    description: 'Peinture intérieure et extérieure',
  },
  {
    id: 'menage',
    name: 'Ménage',
    icon: 'sparkles',
    description: 'Nettoyage et entretien',
  },
  {
    id: 'jardinage',
    name: 'Jardinage',
    icon: 'flower',
    description: 'Entretien espaces verts',
  },
  {
    id: 'menuisier',
    name: 'Menuisier',
    icon: 'hammer',
    description: 'Travaux de menuiserie',
  },
  {
    id: 'climatisation',
    name: 'Climatisation',
    icon: 'wind',
    description: 'Installation et réparation AC',
  },
  {
    id: 'serrurier',
    name: 'Serrurier',
    icon: 'key',
    description: 'Serrures et dépannage urgence',
  },
] as const;

export type ServiceCategory = typeof SERVICES_CATEGORIES[number]['id'];
