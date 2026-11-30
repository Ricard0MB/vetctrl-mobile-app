import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // 👈 Vital para ngModel
import { IonicModule } from '@ionic/angular';

import { PagoNuevoPageRoutingModule } from './pago-nuevo-routing.module';
import { PagoNuevoPage } from './pago-nuevo.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule, // 👈 Agregado
    IonicModule,
    PagoNuevoPageRoutingModule
  ],
  declarations: [PagoNuevoPage]
})
export class PagoNuevoPageModule {}