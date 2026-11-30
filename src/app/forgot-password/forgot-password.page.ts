import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: false
})
export class ForgotPasswordPage {
  email = '';
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  private apiBaseUrl = 'https://vetctrl.onrender.com/api/index.php';

  constructor(private http: HttpClient) {}

  onSubmit() {
    if (!this.email) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.http.post(`${this.apiBaseUrl}?resource=forgot-password`, { email: this.email })
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          if (res.success) {
            this.successMessage = res.data.message;
          } else {
            this.errorMessage = res.message || 'Ocurrió un error.';
          }
        },
        error: (err) => {
          this.isLoading = false;
          
          // 👇 ESTO NOS DIRÁ EXACTAMENTE QUÉ PASA
          console.error('ERROR REAL DEL BACKEND:', err); 

          // Si el backend devuelve un JSON con un mensaje
          if (err.error?.message) {
            this.errorMessage = err.error.message;
          } 
          // Si el backend devuelve código HTML (error de PHP)
          else if (err.error?.text) {
            this.errorMessage = 'Error interno en el servidor. Revisa la consola (F12) y los logs de Render.';
          } 
          // Error de red
          else {
            this.errorMessage = 'Error de conexión. Verifica tu internet.';
          }
        }
      });
  }
}