import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // 👈 Vital para los inputs
import { IonicModule } from '@ionic/angular';

import { CitaNuevaPageRoutingModule } from './cita-nueva-routing.module';
import { CitaNuevaPage } from './cita-nueva.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CitaNuevaPageRoutingModule
  ],
  declarations: [CitaNuevaPage]
})
export class CitaNuevaPageModule {}