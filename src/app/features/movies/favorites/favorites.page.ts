import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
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
import { alertCircleOutline, filmOutline, heartOutline } from 'ionicons/icons';

import { AuthService } from '../../../core/services/auth.service';
import { FavoritesService } from '../../../core/services/favorites';
import { FavoriteMovie } from '../../../shared/interfaces/movie';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.css'],
  imports: [
    CommonModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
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
export class FavoritesPage {

  private authService = inject(AuthService);
  private favoritesService = inject(FavoritesService);
  private cdr = inject(ChangeDetectorRef);

  favorites: FavoriteMovie[] = [];
  loading = true;
  errorMessage = '';

  constructor() {
    addIcons({ alertCircleOutline, filmOutline, heartOutline });
  }

  // On recharge la liste à chaque fois que la page s'ouvre
  // (un film a pu être ajouté ou retiré depuis la page détails)
  ionViewWillEnter(): void {
    void this.loadFavorites();
  }

  async loadFavorites(): Promise<void> {
    // Le spinner s'affiche seulement s'il n'y a encore rien à montrer
    if (this.favorites.length === 0) {
      this.loading = true;
    }
    this.errorMessage = '';
    this.cdr.markForCheck();

    try {
      const user = this.authService.getCurrentUser();

      if (!user) {
        return;
      }

      this.favorites = await this.favoritesService.getFavorites(user.uid);

    } catch (error) {
      console.error('Erreur favoris:', error);
      this.errorMessage = 'Impossible de charger vos favoris.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }
}