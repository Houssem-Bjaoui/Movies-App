
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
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
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { film, mailOutline, lockClosedOutline, logInOutline } from 'ionicons/icons';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.css'],
imports: [
    IonContent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonInput,
    IonInputPasswordToggle,
  ],
})
export class LoginPage implements OnInit {

  private authService = Inject(AuthService);
  private router = Inject(Router);

  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
 

  constructor() {
     addIcons({ film, mailOutline, lockClosedOutline, logInOutline });
  }

  ngOnInit() {}

  // Houni naamlou login lel utilisateur b email w password
  async login(){
    this.isLoading = true;
    this.errorMessage = '';

    try {
      await this.authService.login(
        this.email.trim(),
        this.password
      );

    // apres login, on redirige user vers la page d'accueil
      await this.router.navigate(['/home']);
    } catch (error) {
      // Houni njibou l'error code mel error object w nbadlouh b message
      const errorCode = (error as { code?: string }).code ?? '';
      this.errorMessage = this.authService.getAuthErrorMessage(errorCode);

    } finally {
      this.isLoading = false;
    }
  }

}
