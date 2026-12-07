
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { filmOutline, alertCircleOutline } from 'ionicons/icons';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonSearchbar,
  IonCardContent,
  IonCardTitle,
  IonCard,
  IonCardHeader,
  IonButton,
  IonIcon,
  ToastController
} from '@ionic/angular';

import { TmdbService } from '../../../core/services/tmdb.service';
import { MoviesService } from '../../../core/services/movies.service';
import { Movie } from '../../../shared/interfaces/movie';

@Component({
  selector: 'app-add-movies',
  templateUrl: './add-movies.page.html',
  styleUrls: ['./add-movies.page.css'],
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonSearchbar,
    IonCardContent,
    IonCardTitle,
    IonCard,
    IonCardHeader,
    IonButton,
    IonIcon
  ],
})
export class AddMoviesPage implements OnInit {

  searchQuery = '';
  movies: Movie[] = [];

  // IDs des films déjà enregistrés dans Firebase
  addedMovieIds = new Set<number>();

  // ID du film en cours d'ajout
  savingMovieIds = new Set<number>();

  constructor(
    private tmdbService: TmdbService,
    private moviesService: MoviesService,
    private toastController: ToastController
  ) { addIcons({ filmOutline, alertCircleOutline });}

  // Charger les films Firebase à l'ouverture de la page
  async ngOnInit(): Promise<void> {
    await this.loadAddedMovies();
  }

  // Récupérer les films déjà enregistrés
  async loadAddedMovies(): Promise<void> {
    try {
      const savedMovies = await this.moviesService.getMovies();

      this.addedMovieIds.clear();

      savedMovies.forEach(movie => {
        this.addedMovieIds.add(movie.id);
      });

    } catch (error) {
      await this.showToast(
        'Erreur lors du chargement des films enregistrés',
        'danger'
      );
    }
  }

  // Rechercher les films sur TMDB
  async searchMovies(): Promise<void> {

    const query = this.searchQuery.trim();

    if (!query) {
      this.movies = [];
      return;
    }

    try {
      // Actualiser les IDs depuis Firebase
      await this.loadAddedMovies();

      // Rechercher sur TMDB
      this.movies = await this.tmdbService.searchMovies(query);

    } catch (error) {
      await this.showToast(
        'Erreur lors de la recherche des films',
        'danger'
      );
    }
  }

  // Ajouter un film dans Firebase
  

async selectMovie(movie: Movie): Promise<void> {

  // Éviter les doubles clics sur le même film
  if (
    this.addedMovieIds.has(movie.id) ||
    this.savingMovieIds.has(movie.id)
  ) {
    return;
  }

  try {

    // Activer uniquement le bouton de ce film
    this.savingMovieIds = new Set([
      ...this.savingMovieIds,
      movie.id
    ]);

    // Enregistrer dans Firebase
    await this.moviesService.addMovie(movie);

    // Changer immédiatement le statut
    this.addedMovieIds = new Set([
      ...this.addedMovieIds,
      movie.id
    ]);

    await this.showToast(
      `${movie.title} ajouté avec succès !`,
      'success'
    );

  } catch (error) {

    const message = error instanceof Error
      ? error.message
      : "Erreur lors de l'ajout du film";

    await this.showToast(message, 'danger');

    await this.loadAddedMovies();

  } finally {

    // Libérer uniquement le bouton de ce film
    const updatedIds = new Set(this.savingMovieIds);
    updatedIds.delete(movie.id);
    this.savingMovieIds = updatedIds;

  }
}


  // Toast Ionic
  async showToast(
    message: string,
    color: 'success' | 'danger'
  ): Promise<void> {

    const toast = await this.toastController.create({
      message: message,
      duration: 2500,
      position: 'top',
      color: color,
      animated: true
    });

    await toast.present();
  }
}
