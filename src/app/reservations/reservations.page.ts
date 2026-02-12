import { Component } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { calendar, time, car, home, document, personCircle, checkmarkCircle, hourglass, closeCircle } from 'ionicons/icons';

interface Reservation {
  id: string;
  userName: string;
  service: string;
  date: string;
  time: string;
  vehicle: string;
  status: 'confirmada' | 'pendiente' | 'cancelada';
  amount: string;
}

@Component({
  selector: 'app-reservations',
  templateUrl: 'reservations.page.html',
  styleUrls: ['reservations.page.scss'],
  imports: [IonContent, IonIcon, CommonModule],
})
export class ReservationsPage {
  filterStatus: 'todas' | 'pendiente' | 'confirmada' = 'todas';

  // Datos de ejemplo - en producción vendrían de un servicio
  allReservations: Reservation[] = [
    {
      id: '1',
      userName: 'Carlos Mendoza',
      service: 'Lavado Premium',
      date: '2026-01-24',
      time: '10:00 AM',
      vehicle: 'Toyota Corolla',
      status: 'confirmada',
      amount: '$50.000'
    },
    {
      id: '2',
      userName: 'Carlos Mendoza',
      service: 'Lubricación',
      date: '2026-01-25',
      time: '02:00 PM',
      vehicle: 'Chevrolet Onix',
      status: 'pendiente',
      amount: '$80.000'
    },
    {
      id: '3',
      userName: 'Carlos Mendoza',
      service: 'Encerado',
      date: '2026-01-26',
      time: '09:00 AM',
      vehicle: 'Hyundai Creta',
      status: 'confirmada',
      amount: '$35.000'
    },
    {
      id: '4',
      userName: 'Carlos Mendoza',
      service: 'Lavado Básico',
      date: '2026-01-20',
      time: '03:00 PM',
      vehicle: 'Ford Ranger',
      status: 'cancelada',
      amount: '$25.000'
    }
  ];

  constructor(private router: Router) {
    addIcons({ calendar, time, car, home, document, personCircle, checkmarkCircle, hourglass, closeCircle });
  }

  get filteredReservations(): Reservation[] {
    if (this.filterStatus === 'todas') {
      return this.allReservations;
    }
    return this.allReservations.filter(res => res.status === this.filterStatus);
  }

  setFilter(status: 'todas' | 'pendiente' | 'confirmada') {
    this.filterStatus = status;
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'confirmada':
        return 'checkmark-circle';
      case 'pendiente':
        return 'hourglass';
      case 'cancelada':
        return 'close-circle';
      default:
        return 'hourglass';
    }
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  navigateTo(id: string) {
    console.log('Ver detalles de reserva:', id);
    // Aquí ir a detalles de la reserva
  }

  navigateToHome() {
    this.router.navigate(['/home']);
  }
}
