import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastController, AlertController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-admin-panel',
  templateUrl: './admin-panel.page.html',
  styleUrls: ['./admin-panel.page.scss'],
  standalone: false
})
export class AdminPanelPage implements OnInit {
  segment: string = 'metricas';
  metricas: any = {};
  bitacora: any[] = [];
  precios: Array<{ id?: number; service_key: string; label: string; price_usd: number }> = [];
  guardandoPrecios: boolean = false;
  isLoading: boolean = true;

  // Variables para Veterinarios
  veterinarios: any[] = [];
  statsVetSeleccionado: any = null;
  isVetModalOpen: boolean = false;
  editandoVet: boolean = false;
  nuevoVet: any = {
    id: null,
    username: '',
    email: '',
    password: '',
    specialty: '',
    license_number: '',
    phone: ''
  };

  private apiBaseUrl = 'https://vetctrl.onrender.com/api/index.php';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.cargarMetricas();
    this.cargarBitacora();
    this.cargarPrecios();
    this.cargarVeterinarios();
  }

  cargarMetricas() {
    this.http.get(`${this.apiBaseUrl}?resource=reports&action=metrics`, {
      headers: this.authService.getAuthHeaders()
    }).subscribe({
      next: (res: any) => {
        if (res.success) this.metricas = res.data;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  cargarBitacora() {
    this.http.get(`${this.apiBaseUrl}?resource=reports&action=logs`, {
      headers: this.authService.getAuthHeaders()
    }).subscribe({
      next: (res: any) => {
        if (res.success) this.bitacora = Array.isArray(res.data) ? res.data : (res.data.logs || []);
      }
    });
  }

  cargarPrecios() {
    this.http.get(`${this.apiBaseUrl}?resource=prices&action=list`, {
      headers: this.authService.getAuthHeaders()
    }).subscribe({
      next: (res: any) => {
        if (res.success && Array.isArray(res.data)) {
          this.precios = res.data.map((item: any) => ({ ...item, price_usd: Number(item.price_usd) }));
        }
      }
    });
  }

  guardarPrecios() {
    if (this.guardandoPrecios) return;
    const payload = { prices: this.precios.map(p => ({ service_key: p.service_key, price_usd: Number(p.price_usd) })) };
    this.guardandoPrecios = true;

    this.http.post(`${this.apiBaseUrl}?resource=prices&action=update`, payload, {
      headers: this.authService.getAuthHeaders()
    }).subscribe({
      next: async (res: any) => {
        this.guardandoPrecios = false;
        this.mostrarToast(res.success ? 'Tarifas actualizadas.' : 'Error al guardar', res.success ? 'success' : 'danger');
      },
      error: async (err) => {
        this.guardandoPrecios = false;
        this.mostrarToast('Error de conexión', 'danger');
      }
    });
  }

  // --- LÓGICA DE VETERINARIOS ---
  cargarVeterinarios() {
    this.http.get(`${this.apiBaseUrl}?resource=vets&action=list`, {
      headers: this.authService.getAuthHeaders()
    }).subscribe({
      next: (res: any) => {
        if (res.success) this.veterinarios = res.data;
      }
    });
  }

  abrirModalVet(vet?: any) {
    if (vet) {
      this.editandoVet = true;
      // Hacemos una copia y limpiamos la contraseña por seguridad
      this.nuevoVet = { ...vet, password: '' }; 
    } else {
      this.editandoVet = false;
      this.nuevoVet = { id: null, username: '', email: '', password: '', specialty: '', license_number: '', phone: '' };
    }
    this.isVetModalOpen = true;
  }

  cerrarModalVet() {
    this.isVetModalOpen = false;
  }

  guardarVet() {
    if (!this.nuevoVet.username || !this.nuevoVet.email) {
      this.mostrarToast('Nombre y correo son obligatorios', 'warning');
      return;
    }

    const metodo = this.editandoVet ? 'PUT' : 'POST';
    
    // 👇 CORREGIDO AQUÍ: Usando resource=vets
    const url = this.editandoVet 
      ? `${this.apiBaseUrl}?resource=vets&id=${this.nuevoVet.id}` 
      : `${this.apiBaseUrl}?resource=vets`;

    // Enviamos el payload con el rol forzado por si acaso
    const payload = { ...this.nuevoVet, role_id: 1, role_name: 'Veterinario' };

    this.http.request(metodo, url, { body: payload, headers: this.authService.getAuthHeaders() })
      .subscribe({
        next: (res: any) => {
          if (res.success) {
            this.mostrarToast(this.editandoVet ? 'Veterinario actualizado' : 'Veterinario registrado', 'success');
            this.cerrarModalVet();
            this.cargarVeterinarios();
          } else {
            this.mostrarToast(res.message || 'Error al guardar', 'danger');
          }
        },
        error: (err) => {
          this.mostrarToast(err.error?.message || 'Error de conexión', 'danger');
        }
      });
  }

  verEstadisticas(vetId: number) {
    this.statsVetSeleccionado = null;
    this.http.get(`${this.apiBaseUrl}?resource=vets&action=stats&id=${vetId}`, {
      headers: this.authService.getAuthHeaders()
    }).subscribe({
      next: (res: any) => {
        if (res.success) {
          const vet = this.veterinarios.find(v => v.id === vetId);
          this.statsVetSeleccionado = { ...res.data, vet_name: vet?.username || 'Veterinario' };
        }
      },
      error: () => this.mostrarToast('Error al cargar estadísticas', 'danger')
    });
  }

  async eliminarVet(vetId: number) {
    const alert = await this.alertController.create({
      header: 'Eliminar Veterinario',
      message: '¿Estás seguro de que deseas eliminar este perfil? Esta acción no se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            // 👇 CORREGIDO AQUÍ: Usando resource=vets
            this.http.delete(`${this.apiBaseUrl}?resource=vets&id=${vetId}`, {
              headers: this.authService.getAuthHeaders()
            }).subscribe({
              next: (res: any) => {
                if (res.success) {
                  this.mostrarToast('Veterinario eliminado', 'success');
                  this.cargarVeterinarios();
                  this.statsVetSeleccionado = null;
                }
              },
              error: () => this.mostrarToast('No se pudo eliminar', 'danger')
            });
          }
        }
      ]
    });
    await alert.present();
  }

  async mostrarToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      color,
      position: 'bottom'
    });
    await toast.present();
  }

  segmentChanged(event: any) {
    this.segment = event.detail.value;
    if (this.segment === 'precios' && this.precios.length === 0) this.cargarPrecios();
    if (this.segment === 'veterinarios' && this.veterinarios.length === 0) this.cargarVeterinarios();
  }
}