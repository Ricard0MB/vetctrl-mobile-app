import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-cita-nueva',
  templateUrl: './cita-nueva.page.html',
  styleUrls: ['./cita-nueva.page.scss'],
  standalone: false
})
export class CitaNuevaPage implements OnInit {
  mascotas: any[] = [];
  veterinarios: any[] = [];
  
  petId: number | null = null;
  vetId: number | null = null;
  fecha: string = '';
  motivo: string = '';
  
  isLoading: boolean = true;
  isSaving: boolean = false;

  private apiBaseUrl = 'https://vetctrl.onrender.com/api/index.php';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.isLoading = true;
    
    // Cargar mascotas
    this.http.get(`${this.apiBaseUrl}?resource=pets`, { headers: this.authService.getAuthHeaders() })
      .subscribe({
        next: (res: any) => {
          if (res.success) this.mascotas = res.data;
        }
      });

    // Cargar veterinarios (Usando la nueva ruta que creaste)
    this.http.get(`${this.apiBaseUrl}?resource=vets&action=list`, { headers: this.authService.getAuthHeaders() })
      .subscribe({
        next: (res: any) => {
          if (res.success) {
            this.veterinarios = res.data;
          }
          this.isLoading = false;
        },
        error: () => this.isLoading = false
      });
  }

  agendarCita() {
    if (!this.petId || !this.vetId || !this.fecha || !this.motivo) {
      this.mostrarToast('Todos los campos son obligatorios', 'warning');
      return;
    }

    this.isSaving = true;
    const dateForApi = this.fecha.replace('T', ' ') + ':00';

    const payload = {
      pet_id: this.petId,
      vet_id: this.vetId,
      appointment_date: dateForApi,
      reason: this.motivo
    };

    this.http.post(`${this.apiBaseUrl}?resource=appointments`, payload, {
      headers: this.authService.getAuthHeaders()
    }).subscribe({
      next: (res: any) => {
        this.isSaving = false;
        this.mostrarToast('Cita agendada correctamente', 'success');
        this.router.navigate(['/tabs/tab1']);
      },
      error: (err: any) => {
        this.isSaving = false;
        // 👇 AQUÍ ATRAPAMOS EL ERROR DE DOBLE RESERVA (ERROR 409)
        if (err.status === 409) {
          this.mostrarToast('El veterinario no está disponible en esa hora. Elige otra.', 'danger');
        } else {
          this.mostrarToast(err.error?.message || 'Error al agendar la cita.', 'danger');
        }
      }
    });
  }

  async mostrarToast(message: string, color: 'success' | 'danger' | 'warning') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}