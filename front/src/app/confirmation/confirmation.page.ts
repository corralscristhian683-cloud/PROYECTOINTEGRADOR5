import { Component, OnInit } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { checkmarkCircle } from 'ionicons/icons';

@Component({
  selector: 'app-confirmation',
  templateUrl: 'confirmation.page.html',
  styleUrls: ['confirmation.page.scss'],
  imports: [IonContent, IonIcon, CommonModule],
})
export class ConfirmationPage implements OnInit {

  constructor(private router: Router) {
    addIcons({ checkmarkCircle });
  }

  ngOnInit() {
    // Auto-redirect después de 5 segundos si el usuario no hace clic
    setTimeout(() => {
      this.goToHome();
    }, 5000);
  }

  goToHome() {
    this.router.navigate(['/home']);
  }
}