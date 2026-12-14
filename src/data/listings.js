export const listings = [
  {
    id: '1',
    title: 'Sac à dos noir',
    category: 'Bagages',
    location: 'Bibliothèque centrale',
    status: 'Perdu',
    date: 'Aujourd’hui',
    owned: false,
    description:
      'Sac à dos noir aperçu près de la bibliothèque. Il contient peut-être des affaires personnelles. Contactez l’auteur de l’annonce si vous avez des informations.',
  },
  {
    id: '2',
    title: 'Écouteurs sans fil',
    category: 'Électronique',
    location: 'Amphi A',
    status: 'Retrouvé',
    date: 'Il y a 2 heures',
    owned: false,
    description:
      'Une paire d’écouteurs sans fil a été retrouvée dans l’Amphi A. Ils sont déposés auprès de l’accueil du campus.',
  },
  {
    id: '3',
    title: 'Portefeuille marron',
    category: 'Accessoires',
    location: 'Cafétéria',
    status: 'Perdu',
    date: 'Hier',
    owned: true,
    description:
      'Portefeuille marron en cuir perdu à la cafétéria. Il contient des cartes mais aucune preuve d’identité ne doit être envoyée dans la conversation.',
  },
  {
    id: '4',
    title: 'Clés avec porte-clés bleu',
    category: 'Clés',
    location: 'Campus nord',
    status: 'Retrouvé',
    date: '12 juin',
    owned: true,
    description:
      'Clés retrouvées près du bâtiment principal du campus nord. Le trousseau comporte un porte-clés bleu.',
  },
  {
    id: '5',
    title: 'Veste grise à capuche',
    category: 'Vêtements',
    location: 'Gymnase',
    status: 'Perdu',
    date: '10 juin',
    description:
      'Veste grise à capuche perdue aux vestiaires du gymnase. Taille moyenne, avec une poche intérieure fermée.',
    owned: false,
  },
];

export function addListing({ title, category, location, status, description, photoUri }) {
  const listing = {
    id: String(Date.now()),
    title: title.trim(),
    category,
    location: location.trim(),
    status,
    date: 'À l’instant',
    description: description.trim() || 'Informations disponibles dans l’annonce.',
    photoUri,
    owned: true,
  };

  listings.unshift(listing);
  return listing;
}

