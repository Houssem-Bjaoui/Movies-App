
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  peopleOutline,
  personOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  refreshOutline
} from 'ionicons/icons';

import { UserService } from '../../../core/services/user.service';
import { UserProfile } from '../../../shared/interfaces/user.interface';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.page.html',
  styleUrls: ['./admin-dashboard.page.css'],
  imports: [
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    RouterLink,
    IonBadge
],
})
export class AdminDashboardPage implements OnInit {

  private userService = inject(UserService);
  private toastController = inject(ToastController);
  private changeDetector = inject(ChangeDetectorRef);
  private readonly operationTimeoutMs = 15000;

  users: UserProfile[] = [];
  isLoading = false;
  loadError = false;
  updatingUid: string | null = null;

  totalUsers = 0;
  activeUsers = 0;
  disabledUsers = 0;
  adminUsers = 0;

  // Nsajlou les icones elli nestaamlouhom fel dashboard.
  constructor() {
    addIcons({
      peopleOutline,
      personOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      refreshOutline
    });
  }

  // Njibou les users mel Firestore w n7asbou les statistiques mte3hom.
  async loadUsers(): Promise<boolean> {
    // Nbaynou elli fama chargement w nfas5ou ay erreur 9dima.
    this.isLoading = true;
    this.loadError = false;
    this.changeDetector.markForCheck();
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    try {
      // N7ottou wa9t max bech l'affichage ma yab9ach yestanna bla nihaya.
      this.users = await Promise.race([
        this.userService.getAllUsers(),
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(
            () => reject(new Error('Loading users timed out.')),
            this.operationTimeoutMs
          );
        })
      ]);
      // N7asbou 9addech fama user actif, désactivé w admin.
      this.totalUsers = this.users.length;
      this.activeUsers = this.users.filter(user => user.status === 'active').length;
      this.disabledUsers = this.users.filter(user => user.status === 'disabled').length;
      this.adminUsers = this.users.filter(user => user.role === 'admin').length;
      this.changeDetector.markForCheck();
      return true;
    } catch (error) {
      // Ken el lecture tfa8ech, nbaynou l'erreur w n3almou el admin.
      console.error('Error loading users:', error);
      this.loadError = true;
      this.changeDetector.markForCheck();
      await this.showToast('Unable to load users.', 'danger');
      return false;
    } finally {
      // Nsakrou el chargement w nfas5ou timer fi kol 7ala.
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      this.isLoading = false;
      this.changeDetector.markForCheck();
    }
  }

  // N3awdou njibou les users ki l'admin yenzel refresh.
  async refreshUsers(): Promise<void> {
    // Nestaamlou nafs el méthode bech n7adthou liste w statistiques ma3 ba3dhhom.
    await this.loadUsers();
  }

  // Nbadlou status mta3 user w n7addthou el liste ba3d.
  async toggleUserStatus(user: UserProfile): Promise<void> {
    // Ma nkhaliwsh zouz opérations ykhdmou fi nafs el wa9t.
    if (this.isLoading || this.updatingUid !== null) {
      return;
    }

    // El user actif ywali désactivé, w el désactivé ywali actif.
    const newStatus = user.status === 'active' ? 'disabled' : 'active';
    this.updatingUid = user.uid;
    this.changeDetector.markForCheck();
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    try {
      // Nbadlou el status fi Firestore w n7ottou délai lel réponse.
      await Promise.race([
        this.userService.updateUserStatus(user.uid, newStatus),
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(
            () => reject(new Error('Updating user timed out.')),
            this.operationTimeoutMs
          );
        })
      ]);

      // Ba3d el update, n3awdou njibou liste bech compteurs w status yet7aynou.
      const usersLoaded = await this.loadUsers();
      if (usersLoaded) {
        // Nwarriw succes ken el liste t3awdet t7amlet b najah.
        await this.showToast(
          newStatus === 'disabled'
            ? 'User disabled successfully!'
            : 'User activated successfully!',
          'success'
        );
      }
    } catch (error) {
      // Ma na3tabroush el update naj7a ken Firestore ma 2akkedhech.
      console.error('Error updating user status:', error);
      await this.showToast(
        'Unable to confirm the status update. Refresh the list and check the status.',
        'danger'
      );
    } finally {
      // Nfas5ou timer w nraja3ou el boutons ykhdmou.
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      this.updatingUid = null;
      this.changeDetector.markForCheck();
    }
  }

  // Nwarriw message lel admin 7asb natijet el operation.
  async showToast(
    message: string,
    color: 'success' | 'danger'
  ): Promise<void> {
    // N7adhrou toast b el message w el couleur elli t3attawlna.
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'bottom',
      color
    });

    // Naffichiw el message lel admin.
    await toast.present();
  }

  // Awel ma tet7al el page, nbdew njibou les users.
  ngOnInit(): void {
    // El void ykhalli el chargement yet3ada bla ma nstannaw fih houni.
    void this.loadUsers();
  }
}
