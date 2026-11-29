import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PhotoService } from '../../../core/services/photo.service';
import { UserService } from '../../../core/services/user.service';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonAvatar,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  ToastController,
  ActionSheetController,
 
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  person,
  personOutline,
  mailOutline,
  calendarOutline,
  createOutline,
  logOutOutline,
  checkmarkOutline,
  cameraOutline,
imagesOutline,
closeOutline,
  camera
} from 'ionicons/icons';
@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.css'],
  imports: [
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonAvatar,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    FormsModule
],
})
export class ProfilePage implements OnInit {

   private authService = inject(AuthService);
  private userService = inject(UserService);
  private photoService = inject(PhotoService);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private actionSheetController = inject(ActionSheetController);
  private cdr = inject(ChangeDetectorRef);
 

  // store the user profile data and profile photo URL
userProfile: any = null;
profilePhoto: string | null = null;
userEmail = '';
isLoading = true;


  constructor() {
    addIcons({
      person,
      personOutline,
      mailOutline,
      calendarOutline,
      createOutline,
      logOutOutline,
      checkmarkOutline,
      camera,
      cameraOutline,
      imagesOutline,
      closeOutline,
    });
  }


  // njibou les données mte3 user

async loadProfile(): Promise<void> {
  try {
    // Njibou user deja connecté
    const user = this.authService.getCurrentUser();

    if (!user) {
      return;
    }

    this.userEmail = user.email ?? '';

    // Njibou les donnees mte3 user ml Firestore
    this.userProfile = await this.userService.getUserProfile(user.uid);

    // Njibou taswira ml stockage local
    this.profilePhoto = await this.photoService.getProfilePhoto(user.uid);

  } catch (error) {
    console.error('Error loading profile:', error);
  } finally {
    this.isLoading = false;
    this.cdr.markForCheck();
  }
}




  // Naffichiw Action Sheet bech user yekhtar source mta3 taswira.
  async showPhotoOptions(): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: 'Profile Photo',
      subHeader: 'Choose how you want to add your photo',
      buttons: [
        {
          text: 'Take a Photo',
          icon: 'camera-outline',
          handler: () => {
            void this.takeProfilePhoto();
          },
        },
        {
          text: 'Choose from Gallery',
          icon: 'images-outline',
          handler: () => {
            void this.chooseProfilePhoto();
          },
        },
        {
          text: 'Cancel',
          icon: 'close-outline',
          role: 'cancel',
        },
      ],
    });

    await actionSheet.present();
  }



  async logout(): Promise<void> {
    try {
      await this.authService.logout();

      await this.router.navigateByUrl('/welcome');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }



  // ne5dhou taswira mel camera 

  async takeProfilePhoto(): Promise<void> {
    try {
      const user = this.authService.getCurrentUser();

      if (!user) {
        return;
      }

      this.profilePhoto = await this.photoService.takeAndSaveProfilePhoto(user.uid);

      this.cdr.markForCheck();

      await this.showToast('Profile photo updated successfully!', 'success');

    }catch (error) {
      console.error('Error taking profile photo:', error);
      await this.showToast('Error updating profile photo.', 'danger');
    }
  }


  // ne5dhou taswira mel gallery
  async chooseProfilePhoto(): Promise<void> {
    try {
      const user = this.authService.getCurrentUser();

      if (!user) {
        return;
      }

      const photo = await this.photoService.chooseAndSaveProfilePhoto(user.uid);

      if (!photo) {

        return;
      }

      this.profilePhoto = photo;
      this.cdr.markForCheck();
      await this.showToast('Profile photo updated successfully!', 'success');
    } catch (error) {
      console.error('Error choosing profile photo:', error);
      await this.showToast('Error updating profile photo.', 'danger');
    }
  }



  // Naffichiw message lel user.
  async showToast(
    message: string,
    color: 'success' | 'danger'
  ): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'bottom',
      color,
    });

    await toast.present();
  }

  
  ngOnInit() {
    // k page tt7al njibou les données mte3 user
    void this.loadProfile();
  }
}
