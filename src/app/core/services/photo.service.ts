
import { Injectable } from '@angular/core';
import {Camera} from '@capacitor/camera';
import {
  Directory,
  Filesystem,
} from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';
@Injectable({
  providedIn: 'root',
})

export class PhotoService {
  private readonly photoDirectory = 'profile-photos';

  // Houni na9raw taswira mel téléphone wala navigateur.
  private async readPhotoAsBase64(photo: {
    uri?: string;
    webPath?: string;
  }): Promise<string> {
    // Kenna 3al téléphone.
    if (photo.uri) {
      const imageData = await Filesystem.readFile({
        path: photo.uri,
      });

      if (typeof imageData.data !== 'string') {
        throw new Error('Impossible de lire les données de la photo.');
      }

      return imageData.data;
    }

    // Kenna 3al navigateur.
    if (photo.webPath) {
      const response = await fetch(photo.webPath);

      if (!response.ok) {
        throw new Error('Impossible de récupérer la photo du navigateur.');
      }

      const blob = await response.blob();

      return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
          if (typeof reader.result !== 'string') {
            reject(new Error('Impossible de convertir la photo.'));
            return;
          }

          resolve(reader.result.split(',')[1]);
        };

        reader.onerror = () => {
          reject(new Error('Erreur pendant la lecture de la photo.'));
        };

        reader.readAsDataURL(blob);
      });
    }

    throw new Error('Aucun chemin de photo disponible.');
  }

  // Houni nsajlou taswira fel stockage local.
  private async savePhoto(
    photo: {
      uri?: string;
      webPath?: string;
      metadata?: { format?: string };
    },
    uid: string
  ): Promise<string> {
    const imageData = await this.readPhotoAsBase64(photo);

    const extension = photo.metadata?.format || 'jpeg';
    const fileName = `${uid}-${Date.now()}.${extension}`;
    const filePath = `${this.photoDirectory}/${fileName}`;

    await Filesystem.writeFile({
      path: filePath,
      data: imageData,
      directory: Directory.Data,
      recursive: true,
    });

    const preferenceKey = `profile_photo_${uid}`;

    const oldPhoto = await Preferences.get({
      key: preferenceKey,
    });

    await Preferences.set({
      key: preferenceKey,
      value: filePath,
    });

    if (oldPhoto.value && oldPhoto.value !== filePath) {
      try {
        await Filesystem.deleteFile({
          path: oldPhoto.value,
          directory: Directory.Data,
        });
      } catch {
        // Ken taswira l9dima ma3adech mawjoud, nkamlou.
      }
    }

    const mimeType =
      extension.toLowerCase() === 'png' ? 'image/png' : 'image/jpeg';

    return `data:${mimeType};base64,${imageData}`;
  }

  // Houni nakhdhou taswira bel caméra.
  async takeAndSaveProfilePhoto(uid: string): Promise<string> {
    const photo = await Camera.takePhoto({
      quality: 80,
      editable: 'in-app',
      includeMetadata: true,
    });

    return this.savePhoto(photo, uid);
  }

  // Houni nakhtarou taswira mel galerie.
  async chooseAndSaveProfilePhoto(uid: string): Promise<string | null> {
    const { results } = await Camera.chooseFromGallery({
      quality: 80,
      editable: 'in-app',
      includeMetadata: true,
    });

    if (!results.length) {
      return null;
    }

    return this.savePhoto(results[0], uid);
  }

  // Houni njibou taswira deja msajla.
  async getProfilePhoto(uid: string): Promise<string | null> {
    const preferenceKey = `profile_photo_${uid}`;

    const savedPhoto = await Preferences.get({
      key: preferenceKey,
    });

    if (!savedPhoto.value) {
      return null;
    }

    try {
      const imageData = await Filesystem.readFile({
        path: savedPhoto.value,
        directory: Directory.Data,
      });

      if (typeof imageData.data !== 'string') {
        throw new Error('Impossible de lire la photo enregistrée.');
      }

      const extension = savedPhoto.value.split('.').pop()?.toLowerCase();
      const mimeType = extension === 'png' ? 'image/png' : 'image/jpeg';

      return `data:${mimeType};base64,${imageData.data}`;
    } catch {
      await Preferences.remove({
        key: preferenceKey,
      });

      return null;
    }
  }

  // Houni nfaskhou taswira mel stockage local.
  async deleteProfilePhoto(uid: string): Promise<void> {
    const preferenceKey = `profile_photo_${uid}`;

    const savedPhoto = await Preferences.get({
      key: preferenceKey,
    });

    if (savedPhoto.value) {
      try {
        await Filesystem.deleteFile({
          path: savedPhoto.value,
          directory: Directory.Data,
        });
      } catch {
        // Ken taswira ma3adech mawjoud, nkamlou.
      }
    }

    await Preferences.remove({
      key: preferenceKey,
    });
  }
}
