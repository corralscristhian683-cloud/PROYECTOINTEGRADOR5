import { Component, OnInit } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DatabaseService, Reserva } from '../services/database.service';
import { addIcons } from 'ionicons';
import { calendar, time, car, home, document, personCircle, checkmarkCircle, hourglass, closeCircle, refresh } from 'ionicons/icons';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  active: boolean;
}

@Component({
  selector: 'app-reservations',
  templateUrl: 'reservations.page.html',
  styleUrls: ['reservations.page.scss'],
  imports: [IonContent, IonIcon, CommonModule],
})
export class ReservationsPage implements OnInit {
  filterStatus: 'todas' | 'pendiente' | 'confirmada' | 'cancelada' = 'todas';
  isLoading: boolean = false;
  backendConnected: boolean = false;

  navItems: NavItem[] = [
    { id: 'home', label: 'Inicio', icon: 'home', active: false },
    { id: 'schedule', label: 'Horarios', icon: 'time', active: true },
    { id: 'payments', label: 'Pagos', icon: 'document', active: false },
    { id: 'profile', label: 'Perfil', icon: 'person-circle', active: false }
  ];

  allReservations: Reserva[] = [];

  constructor(private router: Router, private databaseService: DatabaseService) {
    addIcons({ calendar, time, car, home, document, personCircle, checkmarkCircle, hourglass, closeCircle, refresh });
  }

  ngOnInit() {
    this.loadReservations();
  }

  async loadReservations() {
    console.log('📋 Cargando reservas del usuario...');
    this.isLoading = true;

    try {
      // Cargar desde el backend
      this.databaseService.getReservas().subscribe({
        next: (reservas) => {
          this.isLoading = false;
          this.allReservations = reservas;
          this.backendConnected = true;
          console.log('✅ Reservas cargadas desde BD:', this.allReservations.length);
        },
        error: (error) => {
          this.isLoading = false;
          console.error('❌ Error cargando reservas desde BD:', error);
          this.backendConnected = false;
          this.allReservations = [];
          alert('Error de conexión con el servidor. Verifique que el backend esté ejecutándose.');
        }
      });
    } catch (error) {
      this.isLoading = false;
      console.error('❌ Error:', error);
      this.backendConnected = false;
      this.allReservations = [];
    }
  }

  refreshReservations() {
    this.loadReservations();
  }

  formatTime(timeStr: string): string {
    if (!timeStr) return '';
    // Si viene en formato HH:MM:SS, tomar solo HH:MM
    return timeStr.substring(0, 5);
  }

  get filteredReservations(): Reserva[] {
    if (this.filterStatus === 'todas') {
      return this.allReservations;
    }
    return this.allReservations.filter(res => res.Estado === this.filterStatus);
  }

  setFilter(status: 'todas' | 'pendiente' | 'confirmada' | 'cancelada') {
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

  getStatusText(status: string): string {
    switch (status) {
      case 'confirmada':
        return 'APROBADA';
      case 'pendiente':
        return 'PENDIENTE';
      case 'cancelada':
        return 'CANCELADA';
      default:
        return 'PENDIENTE';
    }
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  navigateToHome() {
    this.router.navigate(['/home']);
  }

  navigateTo(navItem: NavItem) {
    // Actualizar estado activo
    this.navItems.forEach(item => item.active = false);
    navItem.active = true;
    
    // Navegar según el id
    switch (navItem.id) {
      case 'home':
        this.router.navigate(['/home']);
        break;
      case 'schedule':
        // Ya estamos en reservas/horarios
        break;
      case 'payments':
        this.router.navigate(['/payments']);
        break;
      case 'profile':
        this.router.navigate(['/profile']);
        break;
    }
  }

  viewReservationDetails(id: string) {
    console.log('Ver detalles de reserva:', id);
    // Aquí ir a detalles de la reserva
  }

  // Métodos para administradores
  isAdmin(): boolean {
    return this.databaseService.isAdmin();
  }

  async confirmarReserva(reserva: Reserva) {
    if (!this.isAdmin()) {
      alert('Solo los administradores pueden confirmar reservas');
      return;
    }

    if (confirm(`¿Está seguro de que desea confirmar la reserva de ${reserva.NombreUsuario}?`)) {
      this.databaseService.confirmarReserva(reserva.IdReserva!).subscribe({
        next: (response) => {
          alert('Reserva confirmada exitosamente');
          this.loadReservations();
        },
        error: (error) => {
          console.error('Error confirmando reserva:', error);
          alert('Error confirmando la reserva');
        }
      });
    }
  }

  async rechazarReserva(reserva: Reserva) {
    if (!this.isAdmin()) {
      alert('Solo los administradores pueden rechazar reservas');
      return;
    }

    const motivo = prompt('Motivo del rechazo (opcional):');
    if (motivo !== null) {
      this.databaseService.rechazarReserva(reserva.IdReserva!, motivo).subscribe({
        next: (response) => {
          alert('Reserva rechazada exitosamente');
          this.loadReservations();
        },
        error: (error) => {
          console.error('Error rechazando reserva:', error);
          alert('Error rechazando la reserva');
        }
      });
    }
  }
}