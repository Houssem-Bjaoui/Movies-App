
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonSearchbar, IonCardContent, IonCardTitle, IonCard, IonCardHeader, IonButton , IonImg } from '@ionic/angular';
import { TmdbService } from '../../../core/services/tmdb.service';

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
    IonButton , 
    IonImg
],
})
export class AddMoviesPage {
  searchQuery = '';
  movies: any[] = [];
  selectedMovie: any = null;

 
  async searchMovies(): Promise<void> {

  const query = this.searchQuery.trim();

  if (!query) {
    this.movies = [];
    return;
  }

  try {
    this.movies = await this.tmdbService.searchMovies(query);

    console.log('Résultats TMDB :', this.movies);

  } catch (error) {
    console.error('Erreur lors de la recherche:', error);
  }
}


selectMovie(movie: any): void {
  this.selectedMovie = movie;
}

  constructor(private tmdbService: TmdbService) {}

  ngOnInit() {}
}
