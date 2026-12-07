import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonCard,
  IonCardContent,
  IonProgressBar,
  IonSpinner,
  IonIcon,
  IonButton
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { alertCircleOutline, peopleOutline } from 'ionicons/icons';

import { AuthService } from '../../../core/services/auth.service';
import { MatchingService, MatchResult } from '../../../core/services/matching.service';
import { UserProfile } from '../../../shared/interfaces/user.interface';

@Component({
  selector: 'app-matches',
  templateUrl: './matches.page.html',
  styleUrls: ['./matches.page.css'],
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonCard,
    IonCardContent,
    IonProgressBar,
    IonSpinner,
    IonIcon,
    IonButton
  ],
})
export class MatchesPage {

  private authService = inject(AuthService);
  private matchingService = inject(MatchingService);
  private cdr = inject(ChangeDetectorRef);

  matches: MatchResult[] = [];
  loading = true;
  errorMessage = '';

  constructor() {
    addIcons({ alertCircleOutline, peopleOutline });
  }

  // On recalcule à chaque ouverture : mes favoris ont pu changer
  ionViewWillEnter(): void {
    void this.loadMatches();
  }

  async loadMatches(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    try {
      const user = this.authService.getCurrentUser();

      if (!user) {
        return;
      }

      this.matches = await this.matchingService.findMatches(user.uid);

    } catch (error) {
      console.error('Erreur matching:', error);
      this.errorMessage = 'Impossible de calculer les correspondances.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  // Initiales affichées à la place de la photo (comme dans le dashboard)
  getInitials(user: UserProfile): string {
    return (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
  }
}