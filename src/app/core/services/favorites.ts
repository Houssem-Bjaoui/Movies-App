import { Injectable } from '@angular/core';
import {
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  getDocs,
  collection
} from 'firebase/firestore';

import { db } from './firebase';
import { FavoriteMovie } from '../../shared/interfaces/movie';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {

  // Ajouter un film dans les favoris : users/{uid}/favorites/{movieId}
  async addFavorite(uid: string, movie: FavoriteMovie): Promise<void> {
    const favoriteRef = doc(db, 'users', uid, 'favorites', movie.id.toString());

    await setDoc(favoriteRef, {
      ...movie,
      addedAt: new Date()
    });
  }

  // Retirer un film des favoris
  async removeFavorite(uid: string, movieId: number): Promise<void> {
    const favoriteRef = doc(db, 'users', uid, 'favorites', movieId.toString());

    await deleteDoc(favoriteRef);
  }

  // Savoir si un film est déjà dans les favoris
  async isFavorite(uid: string, movieId: number): Promise<boolean> {
    const favoriteRef = doc(db, 'users', uid, 'favorites', movieId.toString());

    const snapshot = await getDoc(favoriteRef);

    return snapshot.exists();
  }

  // Récupérer tous les favoris d'un utilisateur
  async getFavorites(uid: string): Promise<FavoriteMovie[]> {
    const favoritesCollection = collection(db, 'users', uid, 'favorites');

    const snapshot = await getDocs(favoritesCollection);

    return snapshot.docs.map(document => document.data() as FavoriteMovie);
  }
}