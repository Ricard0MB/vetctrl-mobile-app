import { Component, Input, OnInit } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-edit-pet-modal',
  templateUrl: './edit-pet-modal.component.html',
  styleUrls: ['./edit-pet-modal.component.scss'],
  standalone: false
})
export class EditPetModalComponent implements OnInit {
  @Input() pet: any; 
  private apiBaseUrl = 'https://vetctrl.onrender.com/api/index.php';

  constructor(
    private modalCtrl: ModalController,
    private http: HttpClient,
    private authService: AuthService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    // Aseguramos que la fecha tenga el formato que espera el ion-datetime (YYYY-MM-DD)
    if (this.pet.date_of_birth) {
      this.pet.date_of_birth = this.pet.date_of_birth.split('T')[0];
    }
  }

  dismiss() {
    this.modalCtrl.dismiss();
  }

  saveChanges() {
    if (!this.pet.name) return;

    this.http.put(`${this.apiBaseUrl}?resource=pets&id=${this.pet.id}`, this.pet, {
      headers: this.authService.getAuthHeaders()
    }).subscribe({
      next: async (res: any) => {
        const toast = await this.toastCtrl.create({
          message: 'Paciente actualizado correctamente',
          duration: 2000,
          color: 'success'
        });
        toast.present();
        this.modalCtrl.dismiss(this.pet, 'confirm');
      },
      error: async (err) => {
        const toast = await this.toastCtrl.create({
          message: 'Error al actualizar el paciente',
          duration: 2000,
          color: 'danger'
        });
        toast.present();
      }
    });
  }
}