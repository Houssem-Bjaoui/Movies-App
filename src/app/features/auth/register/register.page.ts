import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
    IonInputPasswordToggle,
    IonAvatar
],
})
export class RegisterPage implements OnInit {
  
private toastController = inject(ToastController);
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
  // verificcation du formulaire
  const error = this.validateForm();

  // si fema erreur on affiche toast
  if (error) {
    await this.showToast(error, 'danger');
    return;
  }

 
  await this.showToast('Form is valid!', 'success');
}
 

  ngOnInit() {}
}
