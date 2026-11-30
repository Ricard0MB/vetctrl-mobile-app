import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PagoNuevoPage } from './pago-nuevo.page';

const routes: Routes = [
  {
    path: '',
    component: PagoNuevoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PagoNuevoPageRoutingModule {}
