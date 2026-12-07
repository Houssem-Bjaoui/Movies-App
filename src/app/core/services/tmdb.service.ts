
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CastMember, MovieDetails } from '../../shared/interfaces/movie';
@Injectable({
  providedIn: 'root'
})
export class TmdbService {

  private baseUrl = environment.tmdb.baseUrl;
  private apiKey = environment.tmdb.apiKey;

  // Films populaires
  async getPopularMovies(): Promise<any[]> {
    const url = `${this.baseUrl}/movie/popular?api_key=${this.apiKey}&language=fr-FR`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Erreur lors du chargement des films');
    }

    const data = await response.json();
    return data.results;
  }

  // Recherche de films
  async searchMovies(query: string): Promise<any[]> {
    const url = `${this.baseUrl}/search/movie?api_key=${this.apiKey}&query=${encodeURIComponent(query)}&language=fr-FR`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Erreur lors de la recherche');
    }

    const data = await response.json();
    return data.results;
  }

  // Détails d'un film
  async getMovieDetails(movieId: number): Promise<MovieDetails> {
    const url = `${this.baseUrl}/movie/${movieId}?api_key=${this.apiKey}&language=fr-FR`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Erreur lors du chargement des détails');
    }

    return await response.json();
  }

  // Acteurs d'un film
  async getMovieCredits(movieId: number): Promise<{ cast: CastMember[] }> {
    const url = `${this.baseUrl}/movie/${movieId}/credits?api_key=${this.apiKey}&language=fr-FR`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Erreur lors du chargement des acteurs');
    }

    return await response.json();
  }
}
