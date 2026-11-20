/**
 * Constantes du site (images, marques, listes des formulaires).
 * Les données (voitures, demandes, admins) sont dans db.json, servi par le serveur JSON.
 */
const img = (id: string) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1400&h=900`;

export const SHOWROOM_IMAGE = img('18108314');
export const EDITORIAL_NEW = img('10987310');
export const EDITORIAL_USED = img('20695288');
export const HERO_IMAGE = '/images/hero-sayara.jpg';

export const BRANDS = [
  'BMW',
  'Mercedes-Benz',
  'Audi',
  'Porsche',
  'Volkswagen',
  'Peugeot',
  'Renault',
  'Volvo',
  'Range Rover',
  'Tesla',
  'Dacia',
];

export const CARBURANTS = ['Essence', 'Diesel', 'Hybride', 'Électrique'];
export const CATEGORIES = ['SUV', 'Berline', 'Compacte', 'Coupé', 'Cabriolet', 'Sportive'];
export const TRANSMISSIONS = ['Automatique', 'Manuelle', 'DSG7', 'PDK', 'EAT8', 'Geartronic', '7-tronic'];
