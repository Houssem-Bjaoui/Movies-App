import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonChip,
  IonSpinner,
  IonIcon,
  IonButton,
  ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  filmOutline,
  personOutline,
  heart,
  heartOutline
} from 'ionicons/icons';

import { TmdbService } from '../../../core/services/tmdb.service';
import { AuthService } from '../../../core/services/auth.service';
import { FavoritesService } from '../../../core/services/favorites';
import { CastMember, MovieDetails } from '../../../shared/interfaces/movie';

@Component({
  selector: 'app-movie-details',
  templateUrl: './movie-details.page.html',
  styleUrls: ['./movie-details.page.css'],
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonChip,
    IonSpinner,
    IonIcon,
    IonButton
  ],
})
export class MovieDetailsPage implements OnInit {

  private route = inject(ActivatedRoute);
  private tmdbService = inject(TmdbService);
  private authService = inject(AuthService);
  private favoritesService = inject(FavoritesService);
  private toastController = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);

  movie: MovieDetails | null = null;
  cast: CastMember[] = [];
  loading = true;
  errorMessage = '';

  isFavorite = false;
  savingFavorite = false;

  constructor() {
    addIcons({ alertCircleOutline, filmOutline, personOutline, heart, heartOutline });
  }

  async ngOnInit(): Promise<void> {
    await this.loadMovie();
  }

  async loadMovie(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    // On récupère l'id du film dans l'URL : /movie/123
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      this.errorMessage = 'Film introuvable.';
      this.loading = false;
      this.cdr.markForCheck();
      return;
    }

    try {
      // On lance les 2 appels TMDB en même temps
      const [movie, credits] = await Promise.all([
        this.tmdbService.getMovieDetails(id),
        this.tmdbService.getMovieCredits(id)
      ]);

      this.movie = movie;
      this.cast = credits.cast.slice(0, 10); // les 10 premiers acteurs

    } catch (error) {
      console.error('Erreur TMDB:', error);
      this.errorMessage = 'Impossible de charger le film.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }

    // Une fois le film affiché, on regarde s'il est déjà en favori
    await this.checkFavorite(id);
  }

  // Le film est-il déjà dans les favoris de l'utilisateur ?
  async checkFavorite(movieId: number): Promise<void> {
    try {
      const user = this.authService.getCurrentUser();

      if (!user) {
        return;
      }

      this.isFavorite = await this.favoritesService.isFavorite(user.uid, movieId);
      this.cdr.markForCheck();

    } catch (error) {
      console.error('Erreur favoris:', error);
    }
  }

  // Clic sur le cœur : ajouter ou retirer le favori
  async toggleFavorite(): Promise<void> {
    const user = this.authService.getCurrentUser();

    if (!user || !this.movie || this.savingFavorite) {
      return;
    }

    this.savingFavorite = true;
    this.cdr.markForCheck();

    try {
      if (this.isFavorite) {
        await this.favoritesService.removeFavorite(user.uid, this.movie.id);
        this.isFavorite = false;
        await this.showToast('Removed from favorites', 'success');
      } else {
        await this.favoritesService.addFavorite(user.uid, {
          id: this.movie.id,
          title: this.movie.title,
          poster_path: this.movie.poster_path,
          release_date: this.movie.release_date,
          vote_average: this.movie.vote_average,
          genre_ids: this.movie.genres.map(genre => genre.id),
          actor_ids: this.cast.map(actor => actor.id)
        });
        this.isFavorite = true;
        await this.showToast('Added to favorites', 'success');
      }
    } catch (error) {
      console.error('Erreur favoris:', error);
      await this.showToast('Unable to update favorites', 'danger');
    } finally {
      this.savingFavorite = false;
      this.cdr.markForCheck();
    }
  }

  async showToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 1500,
      position: 'bottom',
      color
    });

    await toast.present();
  }
}