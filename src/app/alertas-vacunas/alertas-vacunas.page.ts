import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular'; // 👈 Importado
import { VaccinesService } from '../services/vaccines.service';

@Component({
  selector: 'app-alertas-vacunas',
  templateUrl: './alertas-vacunas.page.html',
  styleUrls: ['./alertas-vacunas.page.scss'],
  standalone: false
})
export class AlertasVacunasPage implements OnInit {

  alertas: any[] = [];
  isLoading: boolean = true;

  constructor(
    private vaccinesService: VaccinesService,
    private router: Router,
    private alertCtrl: AlertController // 👈 Inyectado
  ) {}

  ngOnInit() {
    this.cargarAlertas();
  }

  ionViewWillEnter() {
    this.cargarAlertas();
  }

  cargarAlertas() {
    this.isLoading = true;
    this.vaccinesService.getVaccineAlerts().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.alertas = res.data.sort((a: any, b: any) => 
            new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime()
          );
        }
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  getDiasRestantes(fechaStr: string): number {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fecha = new Date(fechaStr);
    fecha.setHours(0, 0, 0, 0);
    const diffTime = fecha.getTime() - hoy.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  irAAplicarVacuna(petId: number) {
    this.router.navigate(['/vacuna-nueva', petId]);
  }

  // 👇 NUEVA FUNCIÓN PARA EDITAR
  async editarVacuna(alerta: any) {
    const alert = await this.alertCtrl.create({
      header: 'Editar Vencimiento',
      subHeader: `${alerta.pet_name} - ${alerta.vaccine_name}`,
      inputs: [
        {
          name: 'fecha',
          type: 'date',
          value: alerta.next_due_date ? alerta.next_due_date.split('T')[0] : ''
        }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (data) => {
            if (data.fecha) {
              // AQUÍ DEBES PONER LA LLAMADA A TU SERVICIO PARA ACTUALIZAR
              // Ejemplo: 
              // this.vaccinesService.updateVaccine(alerta.id, { next_due_date: data.fecha }).subscribe(() => this.cargarAlertas());
              console.log('Actualizar vacuna', alerta.id, 'a la fecha:', data.fecha);
              this.cargarAlertas(); // Simulamos que recarga
            }
          }
        }
      ]
    });
    await alert.present();
  }

  // 👇 NUEVA FUNCIÓN PARA ELIMINAR
  async eliminarVacuna(id: number) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar Registro',
      message: '¿Estás seguro de que deseas eliminar esta vacuna del historial?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            // AQUÍ DEBES PONER LA LLAMADA A TU SERVICIO PARA ELIMINAR
            // Ejemplo:
            // this.vaccinesService.deleteVaccine(id).subscribe(() => this.cargarAlertas());
            console.log('Eliminar vacuna ID:', id);
            this.cargarAlertas(); // Simulamos que recarga
          }
        }
      ]
    });
    await alert.present();
  }
}