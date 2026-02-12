import { Component } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { car, mail, lockClosed } from 'ionicons/icons';

@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrls: ['login.page.scss'],
  imports: [IonContent, IonIcon, FormsModule, CommonModule],
})
export class LoginPage {
  email: string = '';
  password: string = '';

  constructor(private router: Router) {
    addIcons({ car, mail, lockClosed });
  }

  onLogin() {
    if (this.email && this.password) {
      console.log('Login con:', { email: this.email, password: this.password });
      // Simular autenticación exitosa
      localStorage.setItem('loginToken', 'token_' + Date.now());
      localStorage.setItem('userEmail', this.email);
      // Navegar a home
      this.router.navigate(['/home']);
    }
  }

  onSignup(event: Event) {
    event.preventDefault();
    console.log('Ir a registro');
    // Aquí irá la navegación al registro
  }
}
