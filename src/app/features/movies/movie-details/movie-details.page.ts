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
  IonButton
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { alertCircleOutline, filmOutline, personOutline } from 'ionicons/icons';

import { TmdbService } from '../../../core/services/tmdb.service';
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
  private cdr = inject(ChangeDetectorRef);
  movie: MovieDetails | null = null;
  cast: CastMember[] = [];
  loading = true;
  errorMessage = '';

  constructor() {
    addIcons({ alertCircleOutline, filmOutline, personOutline });
  }

  async ngOnInit(): Promise<void> {
    await this.loadMovie();
  }

  async loadMovie(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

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
  }
}