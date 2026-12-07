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
  IonButton
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  filmOutline,
  alertCircleOutline,
  personCircleOutline,
  shieldCheckmarkOutline,
  heartOutline
} from 'ionicons/icons';

import { MoviesService } from '../core/services/movies.service';
import { AuthService } from '../core/services/auth.service';
import { UserService } from '../core/services/user.service';
import { Movie } from '../shared/interfaces/movie';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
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
    
  ],
})
export class HomePage {
  movies: Movie[] = [];
  loading = true;
  errorMessage = '';
  isAdmin = false;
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
       heartOutline
    });
  }

    ionViewWillEnter(): void {
    void this.checkAdmin();
    void this.loadMovies();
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