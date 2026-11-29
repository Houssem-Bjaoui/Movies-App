import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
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
  IonAvatar,
  IonTitle,
  ToastController,
  ActionSheetController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  film,
  person,
  personOutline,
  mailOutline,
  lockClosedOutline,
  shieldCheckmarkOutline,
  calendarOutline,
  camera,
  personAddOutline,
} from 'ionicons/icons';


@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.css'],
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
export class RegisterPage implements OnInit {
private router = inject(Router);
private toastController = inject(ToastController);
private authService = inject(AuthService);
private userService = inject(UserService);



  firstName ='';
  lastName ='';
  age: number | null = null;
  email ='';
  password ='';
  confirmPassword ='';
  

  constructor() {
    addIcons({
      film,
      person,
      personOutline,
      mailOutline,
      lockClosedOutline,
      shieldCheckmarkOutline,
      calendarOutline,
      camera,
      personAddOutline,
    });
  }


  validateForm(): string | null {
    // verifie les champs sont remplis
    if(
      !this.firstName.trim() ||
      !this.lastName.trim() ||
      this.age === null ||
      !this.email.trim() ||
      !this.password ||
      !this.confirmPassword
    ) {
      return 'Please fill in all fields.';
    }

    // verifie si l'age est un nombre positif 
    if (this.age < 13 || this.age > 120) {
      return 'Please enter a valid age (between 13 and 120).';
    }

    // verifie si le mot de passe et la confirmation sont identiques
    if (this.password !== this.confirmPassword) {
      return 'Passwords do not match.';
    }

   
  if (this.password.length < 8) {
    return 'Password must contain at least 8 characters.';
}

    return null; // Form is valid
  }

  async showToast(
  message: string,
  color: 'danger' | 'success'
): Promise<void> {
  const toast = await this.toastController.create({
    message,
    duration: 3000,
    position: 'bottom',
    color,
    buttons: [
      {
        text: 'OK',
        role: 'cancel',
      },
    ],
  });

  await toast.present();
}
  

 async checkForm(): Promise<void> {
  // nchekiw form
  const error = this.validateForm();

  if (error) {
    await this.showToast(error, 'danger');
    return;
  }

  try {
    // na3mlou compte jdid f firebase
    const credential = await this.authService.register(
      this.email.trim(),
      this.password
    );

    try {
      // nsajlou profil jdid f firestore
      await this.userService.createUserProfile({
        uid: credential.user.uid,
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        age: this.age!,
      });
    } catch {
      // si la creation du profil echoue, on supprime le compte firebase
      try {
        await this.authService.deleteAccount(credential.user);

        await this.showToast(
          'Profile creation failed. Your account has been removed. Please try again.',
          'danger'
        );
      } catch {
        // si la suppression du compte échoue
        await this.authService.logout();

        await this.showToast(
          'Profile creation and account cleanup failed. Please contact support.',
          'danger'
        );
      }

      return;
    }

    // on affiche message de success
    await this.showToast('Account created successfully!', 'success');

    // nemchiw l home 
    await this.router.navigateByUrl('/home');

  } catch (error) {

    const errorCode = (error as { code?: string }).code;

    if (errorCode?.startsWith('auth/')) {
      await this.showToast(
        this.authService.getAuthErrorMessage(errorCode),
        'danger'
      );
    } else {
      await this.showToast(
        'Unable to create your account. Please try again.',
        'danger'
      );
    }
  }
}



  ngOnInit() {}
}
