import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CitaNuevaPage } from './cita-nueva.page';

const routes: Routes = [
  {
    path: '',
    component: CitaNuevaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CitaNuevaPageRoutingModule {}
