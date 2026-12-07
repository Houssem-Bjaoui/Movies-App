import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonSpinner,
  IonIcon,
  IonButton, 
  IonSearchbar
  
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  filmOutline,
  alertCircleOutline,
  personCircleOutline,
  shieldCheckmarkOutline,
  heartOutline,
  peopleOutline
} from 'ionicons/icons';

import { MoviesService } from '../core/services/movies.service';
import { AuthService } from '../core/services/auth.service';
import { UserService } from '../core/services/user.service';
import { Movie } from '../shared/interfaces/movie';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.css'],
  imports: [
    CommonModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonSpinner,
    IonIcon,
    IonButton,
    IonSearchbar
    
  ],
})
export class HomePage {
  movies: Movie[] = [];
  loading = true;
  errorMessage = '';
  isAdmin = false;
  searchText = '';
private cdr = inject(ChangeDetectorRef);
  constructor(
    private moviesService: MoviesService,
    private authService: AuthService,
    private userService: UserService
  ) {
    addIcons({
      filmOutline,
      alertCircleOutline,
      personCircleOutline,
      shieldCheckmarkOutline,
     heartOutline, 
     peopleOutline
    });
  }

    ionViewWillEnter(): void {
    void this.checkAdmin();
    void this.loadMovies();
  }

    // Liste des films filtrée selon le texte tapé dans la barre de recherche
  get filteredMovies(): Movie[] {
    const text = this.searchText.trim().toLowerCase();

    if (!text) {
      return this.movies;
    }

    return this.movies.filter(movie =>
      movie.title.toLowerCase().includes(text)
    );
  }

  // Appelée à chaque fois que l'utilisateur tape une lettre
  handleSearch(event: Event): void {
    const value = (event as CustomEvent).detail.value;
    this.searchText = value ?? '';
  }

  // On regarde si l'utilisateur est admin pour afficher le bouton dashboard
  async checkAdmin(): Promise<void> {
    try {
      const user = this.authService.getCurrentUser();
      if (!user) {
        return;
      }
      const profile = await this.userService.getUserProfile(user.uid);
      this.isAdmin = profile?.role === 'admin';
      this.cdr.markForCheck();
    } catch (error) {
      console.error('Erreur profil:', error);
    }
  }

  async loadMovies(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    try {
      this.movies = await this.moviesService.getMovies();
    } catch (error) {
      console.error('Erreur Firebase:', error);
      this.errorMessage = 'Impossible de charger les films.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }
}