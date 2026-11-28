
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonButton, IonIcon } from '@ionic/angular';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.css'],
  imports: [IonContent, IonButton, IonIcon, RouterLink],
})
export class WelcomePage {

  constructor() {

  }
}
