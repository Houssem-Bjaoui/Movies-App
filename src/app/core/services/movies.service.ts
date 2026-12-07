
import { Injectable } from '@angular/core';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs
} from 'firebase/firestore';

import { db } from './firebase';
import { Movie } from '../../shared/interfaces/movie';

@Injectable({
  providedIn: 'root'
})
export class MoviesService {

  async addMovie(movie: Movie): Promise<void> {

    const movieRef = doc(db, 'movies', movie.id.toString());

    const existingMovie = await getDoc(movieRef);

    if (existingMovie.exists()) {
      throw new Error('Ce film existe déjà dans la base de données');
    }

    await setDoc(movieRef, {
      ...movie,
      addedAt: new Date()
    });
  }

  async getMovies(): Promise<Movie[]> {

    const moviesCollection = collection(db, 'movies');

    const snapshot = await getDocs(moviesCollection);

    return snapshot.docs.map(document => ({
      ...document.data(),
      id: Number(document.id)
    } as Movie));
  }
}
