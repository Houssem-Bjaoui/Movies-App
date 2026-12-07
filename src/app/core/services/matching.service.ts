import { inject, Injectable } from '@angular/core';

import { UserService } from './user.service';
import { FavoritesService } from './favorites';
import { FavoriteMovie } from '../../shared/interfaces/movie';
import { UserProfile } from '../../shared/interfaces/user.interface';

// Résultat de la comparaison avec un autre utilisateur
export interface MatchResult {
  user: UserProfile;
  score: number;          // score total (0 à 100)
  moviesScore: number;    // % de films en commun
  genresScore: number;    // % de genres en commun
  actorsScore: number;    // % d'acteurs en commun
  yearsScore: number;     // % de décennies en commun
  commonMovies: string[]; // titres des films en commun
}

// Score minimum pour être considéré comme compatible
const MIN_SCORE = 75;

@Injectable({
  providedIn: 'root'
})
export class MatchingService {

  private userService = inject(UserService);
  private favoritesService = inject(FavoritesService);

  // Trouver les utilisateurs compatibles avec l'utilisateur connecté
  async findMatches(currentUid: string): Promise<MatchResult[]> {

    // Mes favoris : si je n'en ai pas, on ne peut rien comparer
    const myFavorites = await this.favoritesService.getFavorites(currentUid);

    if (myFavorites.length <  3) {
      return [];
    }

    // Les autres utilisateurs (actifs, et pas moi)
    const users = await this.userService.getAllUsers();
    const others = users.filter(
      user => user.uid !== currentUid && user.status === 'active'
    );

    // On compare avec chacun
    const results = await Promise.all(
      others.map(async (user): Promise<MatchResult | null> => {
        const theirFavorites = await this.favoritesService.getFavorites(user.uid);

        if (theirFavorites.length <  3) {
          return null;
        }

        return this.compare(user, myFavorites, theirFavorites);
      })
    );

    // On garde les résultats valides au-dessus du seuil, du meilleur au moins bon
    return results
      .filter((result): result is MatchResult => result !== null)
      .filter(result => result.score >= MIN_SCORE)
      .sort((a, b) => b.score - a.score);
  }

  // Comparer mes favoris avec ceux d'un autre utilisateur
  private compare(
    user: UserProfile,
    mine: FavoriteMovie[],
    theirs: FavoriteMovie[]
  ): MatchResult {

    const movies = this.similarity(
      mine.map(movie => movie.id),
      theirs.map(movie => movie.id)
    );

    const genres = this.similarity(
      mine.flatMap(movie => movie.genre_ids),
      theirs.flatMap(movie => movie.genre_ids)
    );

    const actors = this.similarity(
      mine.flatMap(movie => movie.actor_ids),
      theirs.flatMap(movie => movie.actor_ids)
    );

    const years = this.similarity(
      this.getDecades(mine),
      this.getDecades(theirs)
    );

    // Score total avec les poids : films 40 %, genres 25 %, acteurs 20 %, années 15 %
    const score = movies * 0.4 + genres * 0.25 + actors * 0.2 + years * 0.15;

    // Titres des films que nous avons tous les deux
    const theirIds = new Set(theirs.map(movie => movie.id));
    const commonMovies = mine
      .filter(movie => theirIds.has(movie.id))
      .map(movie => movie.title);

    return {
      user,
      score: Math.round(score * 100),
      moviesScore: Math.round(movies * 100),
      genresScore: Math.round(genres * 100),
      actorsScore: Math.round(actors * 100),
      yearsScore: Math.round(years * 100),
      commonMovies
    };
  }

    // Similarité entre deux listes : éléments en commun ÷ taille de la plus petite liste
  // Résultat entre 0 et 1
  private similarity(listA: number[], listB: number[]): number {
    const setA = new Set(listA);
    const setB = new Set(listB);

    let common = 0;
    setA.forEach(item => {
      if (setB.has(item)) {
        common++;
      }
    });

    const smallest = Math.min(setA.size, setB.size);

    return smallest === 0 ? 0 : common / smallest;
  }

  // Décennies des films : 1994 devient 1990, 2008 devient 2000
  private getDecades(favorites: FavoriteMovie[]): number[] {
    return favorites
      .filter(movie => movie.release_date)
      .map(movie => Math.floor(Number(movie.release_date.slice(0, 4)) / 10) * 10);
  }
}