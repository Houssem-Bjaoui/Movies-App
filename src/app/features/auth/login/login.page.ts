
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { film, mailOutline, lockClosedOutline, logInOutline } from 'ionicons/icons';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.css'],
imports: [
  CommonModule,
  FormsModule,
  RouterLink,
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonInput,
  IonInputPasswordToggle
],
})
export class LoginPage implements OnInit {

  private authService = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);
  private toastController = inject(ToastController);

  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
 

  constructor() {
     addIcons({ film, mailOutline, lockClosedOutline, logInOutline });
  }

  ngOnInit() {}

  // Houni naamlou login lel utilisateur b email w password
async login(): Promise<void> {
  // nthabtou edha les champs ferghin
  if (!this.email.trim() || !this.password.trim()) {
    await this.showToast(
      'Please enter your email and password.',
      'danger'
    );
    return;
  }

  // valider format d'email
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
    await this.showToast(
      'Please enter a valid email address.',
      'danger'
    );
    return;
  }

  this.isLoading = true;

  try {
    const credential = await this.authService.login(
      this.email.trim(),
      this.password
    );

    const profile = await this.userService.getUserProfile(credential.user.uid);
    if (profile?.status === 'disabled') {
      await this.authService.logout();
      await this.showToast(
        'Your account has been disabled by the administrator. Please contact the administrator for assistance.',
        'danger',
        'Account disabled'
      );
      return;
    }

    await this.showToast(
      'Login successful!',
      'success'
    );

    // redirect vers home page
    await this.router.navigate(['/home']);

  } catch (error) {
    // njibou l'error code
    const errorCode = (error as { code?: string }).code ?? '';

    await this.showToast(
      this.authService.getAuthErrorMessage(errorCode),
      'danger'
    );

  } finally {
    this.isLoading = false;
  }
}


  
async showToast(
  message: string,
  color: 'success' | 'danger',
  header?: string
): Promise<void> {
  const toast = await this.toastController.create({
    header,
    message,
    duration: 3000,
    position: 'bottom',
    color,
    buttons: [
      {
        text: 'OK',
        role: 'cancel'
      }
    ]
  });

  await toast.present();
}
}
