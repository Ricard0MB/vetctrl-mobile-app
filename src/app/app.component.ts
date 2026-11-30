import { Component, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { App, URLOpenListenerEvent } from '@capacitor/app';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false
})
export class AppComponent {
  constructor(private router: Router, private zone: NgZone) {
    this.initializeApp();
  }

  initializeApp() {
    App.addListener('appUrlOpen', (event: URLOpenListenerEvent) => {
      this.zone.run(() => {
        // Ejemplo: si Wayu Pay redirige a vetctrl://pago-resultado?status=approved
        const url = new URL(event.url);
        const ruta = url.host || url.pathname.replace('/', '');
        if (ruta) {
          this.router.navigateByUrl('/' + ruta + url.search);
        }
      });
    });
  }
}