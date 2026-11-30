import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http'; // 👈 Importante
import { ToastController } from '@ionic/angular';
import { Browser } from '@capacitor/browser';
import { PaymentService } from '../services/payment.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-pago-nuevo',
  templateUrl: './pago-nuevo.page.html',
  styleUrls: ['./pago-nuevo.page.scss'],
  standalone: false
})
export class PagoNuevoPage {
  servicioSeleccionado: string = '';
  itemSeleccionado: any = null;
  
  pendientes: any[] = [];
  isLoadingPendientes: boolean = false;
  
  private apiUrl = 'https://vetctrl.onrender.com/api/index.php';

  constructor(
    private paymentService: PaymentService,
    private toastCtrl: ToastController,
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getMonto(): number {
    if (this.servicioSeleccionado === 'consulta') return 10;
    if (this.servicioSeleccionado === 'vacuna') return 100;
    if (this.servicioSeleccionado === 'tratamiento') return 20;
    return 0;
  }

  cargarPendientes(event: any) {
    this.servicioSeleccionado = event.detail.value;
    this.itemSeleccionado = null;
    this.pendientes = [];
    this.isLoadingPendientes = true;

    // Hacemos la petición real al backend
    this.http.get(`${this.apiUrl}?resource=payments&action=pendientes&tipo=${this.servicioSeleccionado}`, {
      headers: this.authService.getAuthHeaders()
    }).subscribe({
      next: (res: any) => {
        if (res.success) {
          // Mapeamos los datos de la BD a lo que espera el HTML
          this.pendientes = res.data.map((item: any) => ({
            id: item.id,
            pet_name: item.pet_name,
            descripcion: item.descripcion || item.reason || 'Servicio pendiente',
            fecha: item.fecha || item.date,
            item_type: this.servicioSeleccionado
          }));
        }
        this.isLoadingPendientes = false;
      },
      error: (err) => {
        console.error('Error cargando pendientes:', err);
        this.isLoadingPendientes = false;
        this.mostrarError('No se pudieron cargar los pendientes.');
      }
    });
  }

  async pagarServicio() {
    if (!this.itemSeleccionado) return;

    const toast = await this.toastCtrl.create({
      message: 'Generando link de pago...',
      duration: 2000,
      color: 'primary'
    });
    toast.present();

    const monto = this.getMonto();
    const concepto = `${this.itemSeleccionado.item_type.toUpperCase()}: ${this.itemSeleccionado.pet_name} - ${this.itemSeleccionado.descripcion}`;

    this.paymentService.createPayment(this.itemSeleccionado.id, monto, concepto).subscribe({
      next: async (res) => {
        if (res.success && res.data && res.data.payment_link) {
          await Browser.open({ url: res.data.payment_link });
        } else {
          this.mostrarError('No se pudo generar el link.');
        }
      },
      error: (err) => {
        console.error(err);
        this.mostrarError('Error de conexión.');
      }
    });
  }

  async mostrarError(msg: string) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 2000,
      color: 'danger'
    });
    toast.present();
  }
}