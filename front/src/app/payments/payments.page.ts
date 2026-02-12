import { Component, OnInit } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DatabaseService, Pago } from '../services/database.service';
import { addIcons } from 'ionicons';
import { calendar, card, home, time, document, personCircle, checkmarkCircle, closeCircle, refresh } from 'ionicons/icons';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  active: boolean;
}

@Component({
  selector: 'app-payments',
  templateUrl: 'payments.page.html',
  styleUrls: ['payments.page.scss'],
  imports: [IonContent, IonIcon, CommonModule],
})
export class PaymentsPage implements OnInit {
  totalPaid: string = '$0';
  paymentCount: number = 0;
  isLoading: boolean = false;
  backendConnected: boolean = false;

  navItems: NavItem[] = [
    { id: 'home', label: 'Inicio', icon: 'home', active: false },
    { id: 'schedule', label: 'Horarios', icon: 'time', active: false },
    { id: 'payments', label: 'Pagos', icon: 'document', active: true },
    { id: 'profile', label: 'Perfil', icon: 'person-circle', active: false }
  ];

  allPayments: Pago[] = [];

  constructor(private router: Router, private databaseService: DatabaseService) {
    addIcons({ calendar, card, home, time, document, personCircle, checkmarkCircle, closeCircle, refresh });
  }

  ngOnInit() {
    this.loadPayments();
  }

  async loadPayments() {
    console.log('💰 Cargando pagos del usuario...');
    this.isLoading = true;

    try {
      // Cargar desde el backend
      this.databaseService.getPagos().subscribe({
        next: (pagos) => {
          this.isLoading = false;
          this.allPayments = pagos;
          this.backendConnected = true;
          console.log('✅ Pagos cargados desde BD:', this.allPayments.length);
          
          this.calculateTotals();
        },
        error: (error) => {
          this.isLoading = false;
          console.error('❌ Error cargando pagos desde BD:', error);
          this.backendConnected = false;
          this.allPayments = [];
          alert('Error de conexión con el servidor. Verifique que el backend esté ejecutándose.');
        }
      });
    } catch (error) {
      this.isLoading = false;
      console.error('❌ Error:', error);
      this.backendConnected = false;
      this.allPayments = [];
    }
  }

  loadPaymentsFromLocal() {
    console.log('📱 Cargando pagos desde localStorage...');
    const savedPayments = localStorage.getItem('userPayments');
    if (savedPayments) {
      this.allPayments = JSON.parse(savedPayments);
      console.log('📱 Pagos de usuario cargados:', this.allPayments.length);
    } else {
      this.allPayments = [];
      console.log('📱 No hay pagos locales');
    }
    this.backendConnected = false;
    this.calculateTotals();
  }

  calculateTotals() {
    const paidPayments = this.allPayments.filter(p => p.Estado === 'pagado');
    this.paymentCount = paidPayments.length;
    
    const total = paidPayments.reduce((sum, payment) => {
      return sum + (payment.Monto || 0);
    }, 0);
    
    this.totalPaid = `$${total.toLocaleString()}`;
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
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
      case 'pendiente':
        return 'time';
      case 'rechazado':
        return 'close-circle';
      default:
        return 'card';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pagado':
        return 'PAGADO';
      case 'pendiente':
        return 'PENDIENTE';
      case 'rechazado':
        return 'RECHAZADO';
      default:
        return status?.toUpperCase() || 'PENDIENTE';
    }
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
        this.router.navigate(['/reservations']);
        break;
      case 'payments':
        // Ya estamos en pagos
        break;
      case 'profile':
        this.router.navigate(['/profile']);
        break;
    }
  }

  // Métodos para administradores
  isAdmin(): boolean {
    return this.databaseService.isAdmin();
  }

  async aprobarPago(pago: Pago) {
    if (!this.isAdmin()) {
      alert('Solo los administradores pueden aprobar pagos');
      return;
    }

    if (confirm(`¿Está seguro de que desea aprobar el pago de ${pago.NombreUsuario}?`)) {
      this.databaseService.aprobarPago(pago.IdPago!).subscribe({
        next: (response) => {
          alert('Pago aprobado exitosamente');
          this.loadPayments();
        },
        error: (error) => {
          console.error('Error aprobando pago:', error);
          alert('Error aprobando el pago');
        }
      });
    }
  }

  async rechazarPago(pago: Pago) {
    if (!this.isAdmin()) {
      alert('Solo los administradores pueden rechazar pagos');
      return;
    }

    const motivo = prompt('Motivo del rechazo:');
    if (motivo) {
      this.databaseService.rechazarPago(pago.IdPago!, motivo).subscribe({
        next: (response) => {
          alert('Pago rechazado exitosamente');
          this.loadPayments();
        },
        error: (error) => {
          console.error('Error rechazando pago:', error);
          alert('Error rechazando el pago');
        }
      });
    }
  }

  refreshPayments() {
    console.log('🔄 Refrescando pagos...');
    this.loadPayments();
  }

  // Método para que el admin pueda refrescar desde la página de pagos
  refreshFromAdmin() {
    if (this.backendConnected) {
      this.loadPayments();
    } else {
      this.loadPaymentsFromLocal();
    }
  }
}