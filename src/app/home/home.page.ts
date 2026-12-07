import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonSpinner,
  IonIcon,
  IonButton
} from '@ionic/angular';

import { MoviesService } from '../core/services/movies.service';
import { Movie } from '../shared/interfaces/movie';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonSpinner,
    IonIcon,
    IonButton
  ],
})
export class HomePage {
  movies: Movie[] = [];
  loading = true;
  errorMessage = '';

  constructor(private moviesService: MoviesService) {}

  async ionViewWillEnter(): Promise<void> {
    await this.loadMovies();
  }

  async loadMovies(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    try {
      this.movies = await this.moviesService.getMovies();
    } catch (error) {
      console.error('Erreur Firebase:', error);
      this.errorMessage = 'Impossible de charger les films.';
    } finally {
      this.loading = false;
    }
  }
}