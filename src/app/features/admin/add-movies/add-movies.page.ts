
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonSearchbar, IonCardContent, IonCardTitle, IonCard, IonCardHeader, IonButton } from '@ionic/angular';

@Component({
  selector: 'app-add-movies',
  templateUrl: './add-movies.page.html',
  styleUrls: ['./add-movies.page.css'],
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonSearchbar,
    IonCardContent,
    IonCardTitle,
    IonCard,
    IonCardHeader,
    IonButton
],
})
export class AddMoviesPage {
  searchQuery = '';
  movies: any[] = [];
  selectedMovie: any = null;

  searchMovies(): void {

    // ne5dhou l query w na3mlou trim bch na7iw l'espace mn l'awel w l'akher
  const query = this.searchQuery.trim();


  // kn query vide, ma na3mlou 7atta chay
  if (!query) {
    return;
  }

  console.log('Searching for movie:', query);
}


selectMovie(movie: any): void {
  this.selectedMovie = movie;
}

  constructor() {}

  ngOnInit() {}
}
