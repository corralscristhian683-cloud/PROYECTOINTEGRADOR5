import { Component } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { calendar, card, home, time, document, personCircle, checkmarkCircle } from 'ionicons/icons';

interface Payment {
  id: string;
  userName: string;
  service: string;
  date: string;
  paymentMethod: string;
  status: 'pagado' | 'pendiente' | 'rechazado';
  amount: string;
}

@Component({
  selector: 'app-payments',
  templateUrl: 'payments.page.html',
  styleUrls: ['payments.page.scss'],
  imports: [IonContent, IonIcon, CommonModule],
})
export class PaymentsPage {
  totalPaid: string = '$50.000';
  paymentCount: number = 1;

  // Datos de ejemplo - en producción vendrían de un servicio
  allPayments: Payment[] = [
    {
      id: '1',
      userName: 'Pedro Silva',
      service: 'Lavado Premium',
      date: '2026-01-22',
      paymentMethod: 'Tarjeta',
      status: 'pagado',
      amount: '$50.000'
    },
    {
      id: '2',
      userName: 'Carlos Mendoza',
      service: 'Lavado Básico',
      date: '2026-01-20',
      paymentMethod: 'Transferencia',
      status: 'pagado',
      amount: '$25.000'
    },
    {
      id: '3',
      userName: 'Carlos Mendoza',
      service: 'Lubricación',
      date: '2026-01-18',
      paymentMethod: 'Tarjeta',
      status: 'pagado',
      amount: '$80.000'
    }
  ];

  constructor(private router: Router) {
    addIcons({ calendar, card, home, time, document, personCircle, checkmarkCircle });
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'pagado':
        return '#10b981';
      case 'pendiente':
        return '#f59e0b';
      case 'rechazado':
        return '#ef4444';
      default:
        return '#0066cc';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'pagado':
        return 'checkmark-circle';
      default:
        return 'card';
    }
  }

  navigateToHome() {
    this.router.navigate(['/home']);
  }
}
