import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { SHOWROOM_IMAGE } from '../../data/seed';

const AUTHORS = [
  {
    name: 'Tasnim Belhassen',
    initials: 'TB',
    role: 'Co-créatrice · Expérience & produit',
    bio: 'Co-créatrice de SAYARA.TN, Tasnim a imaginé l’identité de la marque, les parcours de visite et l’expérience de recherche. Son objectif : rendre l’achat automobile plus lisible, plus humain et plus élégant, du premier regard à la remise des clés.',
    focus: ['Identité de marque', 'Expérience utilisateur', 'Front office', 'Contenus'],
  },
  {
    name: 'Afli Molka',
    initials: 'AM',
    role: 'Co-créatrice · Architecture & fonctionnel',
    bio: 'Co-créatrice de SAYARA.TN, Afli a structuré les fonctionnalités du showroom : catalogue, comparateur, demandes d’essai et espace d’administration. Elle veille à ce que chaque détail du projet soit fonctionnel, cohérent et simple à comprendre.',
    focus: ['Architecture', 'Back office', 'Données & formulaires', 'Qualité'],
  },
];

const TIMELINE = [
  {
    year: '2011',
    title: 'Les débuts, rue de Marseille',
    text: 'Un premier atelier de conseil automobile, animé par une conviction simple : une voiture doit être choisie, pas seulement vendue.',
  },
  {
    year: '2016',
    title: 'Le showroom des Berges du Lac',
    text: 'SAYARA s’installe dans un espace pensé comme un salon, où l’on prend le temps de regarder, comparer et essayer.',
  },
  {
    year: '2021',
    title: 'La certification 152 points',
    text: 'Notre protocole d’inspection devient la signature de toutes nos voitures d’occasion certifiées, avec une garantie de 12 mois.',
  },
  {
    year: '2026',
    title: 'Une collection en ligne',
    text: 'Le showroom prend sa dimension digitale : recherche multicritère, comparateur, essais en ligne et accompagnement de proximité.',
  },
];

/** Page « À propos » : histoire, autrices et engagements. */
@Component({
  selector: 'app-about',
  imports: [RouterLink, LucideDynamicIcon],
  templateUrl: './about.html',
})
export class About {
  readonly showroomImage = SHOWROOM_IMAGE;
  readonly authors = AUTHORS;
  readonly timeline = TIMELINE;
}
