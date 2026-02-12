import { Component, OnInit } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DatabaseService, Reserva, Pago } from '../services/database.service';
import { addIcons } from 'ionicons';
import {
  calendar,
  checkmarkCircle,
  time,
  person,
  car,
  card,
  logOut,
  chevronForward,
  chevronBack,
  today,
  cash,
  closeCircle,
  people,
  settings,
  warning,
  flask,
  addCircle
} from 'ionicons/icons';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: 'admin-dashboard.page.html',
  styleUrls: ['admin-dashboard.page.scss'],
  imports: [IonContent, IonIcon, CommonModule],
})
export class AdminDashboardPage implements OnInit {
  currentDate: Date = new Date();
  selectedDate: Date = new Date();
  todayReservations: Reserva[] = [];
  pendingReservations: Reserva[] = []; // Reservas pendientes de confirmación
  pendingPayments: Pago[] = [];
  allUsers: any[] = [];
  backendConnected: boolean = false;
  connectionError: string = '';
  showReservationsPanel: boolean = false;

  // Datos del calendario
  calendarDays: any[] = [];
  currentMonth: string = '';
  currentYear: number = 0;

  constructor(private router: Router, private databaseService: DatabaseService) {
    addIcons({
      calendar,
      checkmarkCircle,
      time,
      person,
      car,
      card,
      logOut,
      chevronForward,
      chevronBack,
      today,
      cash,
      closeCircle,
      people,
      settings,
      warning,
      flask,
      addCircle
    });
  }

  ngOnInit() {
    console.log('🚀 Iniciando Admin Dashboard...');
    this.checkUserPermissions();
    this.checkBackendConnection();

    this.generateCalendar();

    // Abrir panel de reservas por defecto
    this.showReservationsPanel = true;
  }

  checkBackendConnection() {
    // Intentar obtener reservas para verificar conexión
    this.databaseService.getReservas().subscribe({
      next: (reservas) => {
        this.backendConnected = true;
        this.connectionError = '';
        console.log('Backend conectado correctamente');
        // Cargar datos cuando el backend esté conectado
        this.loadAllUsers();
        this.loadTodayReservationsFromDB();
        this.loadPendingPaymentsFromDB();
        this.loadPendingReservationsFromDB();
      },
      error: (error) => {
        this.backendConnected = false;
        this.connectionError = 'Backend no disponible. Inicie el servidor con "npm run dev" en la carpeta back.';
        console.error('Backend no disponible:', error);
      }
    });
  }

  loadAllUsers() {
    this.databaseService.getUsuarios().subscribe({
      next: (usuarios) => {
        this.allUsers = usuarios;
        console.log('Usuarios cargados:', this.allUsers.length);
      },
      error: (error) => {
        console.error('Error cargando usuarios:', error);
      }
    });
  }

  loadTodayReservationsFromDB() {
    this.databaseService.getReservas().subscribe({
      next: (reservas: Reserva[]) => {
        const today = this.formatDate(new Date());
        this.todayReservations = reservas.filter(r => r.FechaReserva === today);
        console.log('Reservas de hoy cargadas:', this.todayReservations.length);
      },
      error: (error: any) => {
        console.error('Error cargando reservas:', error);
        this.todayReservations = [];
      }
    });
  }

  loadPendingPaymentsFromDB() {
    this.databaseService.getPagos().subscribe({
      next: (pagos: Pago[]) => {
        // Solo mostrar pagos pendientes en el admin dashboard
        this.pendingPayments = pagos.filter(p => p.Estado === 'pendiente');
        console.log('Pagos pendientes cargados:', this.pendingPayments.length);
      },
      error: (error: any) => {
        console.error('Error cargando pagos:', error);
        this.pendingPayments = [];
      }
    });
  }

  loadPendingReservationsFromDB() {
    console.log('📋 Cargando reservas pendientes desde BD...');
    this.databaseService.getReservasPendientes().subscribe({
      next: (reservas: Reserva[]) => {
        this.pendingReservations = reservas;
        console.log('✅ Reservas pendientes cargadas desde BD:', this.pendingReservations.length);
      },
      error: (error: any) => {
        console.error('❌ Error cargando reservas pendientes desde BD:', error);
        this.pendingReservations = [];
        alert('Error cargando reservas pendientes. Verifique la conexión con el servidor.');
      }
    });
  }

  loadPendingReservations() {
    console.log('📋 Cargando reservas pendientes desde localStorage...');

    // Fallback para datos locales (si no hay backend)
    const savedReservations = localStorage.getItem('reservations');
    if (savedReservations) {
      const allReservations: any[] = JSON.parse(savedReservations);
      console.log('📋 Total reservas en localStorage:', allReservations.length);

      this.pendingReservations = allReservations.filter(reservation =>
        reservation.status === 'pendiente'
      );

      console.log('⏳ Reservas pendientes encontradas:', this.pendingReservations.length);
      console.log('📝 Reservas pendientes:', this.pendingReservations);
    } else {
      console.log('⚠️ No hay reservas en localStorage');
      this.pendingReservations = [];
    }
  }

  confirmReservation(reserva: any) {
    console.log('✅ Confirmando reserva:', reserva);

    if (this.backendConnected) {
      // Confirmar en el backend
      const reservaId = reserva.IdReserva || reserva.id;
      this.databaseService.confirmarReserva(reservaId).subscribe({
        next: (response) => {
          console.log('✅ Reserva confirmada en BD');

          alert(`✅ Reserva aprobada exitosamente!\n\nCliente: ${reserva.NombreUsuario || reserva.userName}\nServicio: ${reserva.NombreServicio || reserva.serviceName}\nFecha: ${this.formatDisplayDate(reserva.FechaReserva || reserva.date)}\n\n💰 Se ha creado un pago pendiente para esta reserva.`);

          // Recargar reservas
          this.refreshReservations();
        },
        error: (error) => {
          console.error('❌ Error confirmando reserva:', error);
          alert('❌ Error confirmando la reserva. Verifique la conexión con el servidor.');
        }
      });
    } else {
      alert('❌ Error: No hay conexión con el servidor. Verifique que el backend esté ejecutándose.');
    }
  }

  updateReservationStatusLocally(reserva: any, newStatus: string) {
    console.log('🔄 Actualizando estado de reserva localmente:', reserva.id || reserva.IdReserva, 'a', newStatus);

    // Actualizar en reservations
    const savedReservations = localStorage.getItem('reservations');
    if (savedReservations) {
      const allReservations = JSON.parse(savedReservations);
      const reservationIndex = allReservations.findIndex((r: any) =>
        (r.id === reserva.id) || (r.IdReserva === reserva.IdReserva) ||
        (r.id === reserva.IdReserva) || (r.IdReserva === reserva.id)
      );

      if (reservationIndex !== -1) {
        allReservations[reservationIndex].status = newStatus;
        allReservations[reservationIndex].Estado = newStatus;
        localStorage.setItem('reservations', JSON.stringify(allReservations));
        console.log('✅ Actualizado en reservations');
      }
    }

    // Actualizar en userReservations
    const savedUserReservations = localStorage.getItem('userReservations');
    if (savedUserReservations) {
      const userReservations = JSON.parse(savedUserReservations);
      const userIndex = userReservations.findIndex((r: any) =>
        (r.id === reserva.id) || (r.IdReserva === reserva.IdReserva) ||
        (r.id === reserva.IdReserva) || (r.IdReserva === reserva.id)
      );

      if (userIndex !== -1) {
        userReservations[userIndex].status = newStatus;
        userReservations[userIndex].Estado = newStatus;
        localStorage.setItem('userReservations', JSON.stringify(userReservations));
        console.log('✅ Actualizado en userReservations');
      }
    }
  }

  createPaymentForReservationLocal(reserva: any) {
    console.log('💰 Creando pago local para reserva:', reserva);

    const payment = {
      id: Date.now().toString(),
      IdPago: Date.now(),
      IdReserva: reserva.IdReserva || reserva.id,
      IdUsuario: reserva.IdUsuario,
      userName: reserva.NombreUsuario || reserva.userName,
      service: reserva.NombreServicio || reserva.serviceName,
      date: reserva.FechaReserva || reserva.date,
      paymentMethod: 'Pendiente de Pago',
      status: 'pendiente',
      Estado: 'pendiente',
      amount: reserva.amount || `$${reserva.Precio?.toLocaleString()}`,
      Monto: reserva.Precio || this.parseAmount(reserva.amount),
      createdAt: new Date().toISOString(),
      FechaPago: null,
      EstadoPago: 'pendiente'
    };

    // Guardar en payments
    const existingPayments = localStorage.getItem('payments');
    let payments = existingPayments ? JSON.parse(existingPayments) : [];
    payments.unshift(payment);
    localStorage.setItem('payments', JSON.stringify(payments));
    console.log('✅ Pago local creado');
  }

  createPaymentForReservation(reserva: any) {
    const pagoData = {
      IdReserva: reserva.IdReserva,
      IdUsuario: reserva.IdUsuario,
      Monto: reserva.Precio || 0,
      IdMetodoPago: 1, // Efectivo por defecto
      IdEstadoPago: 1 // Pendiente
    };

    console.log('💰 Creando pago para reserva:', pagoData);

    this.databaseService.crearPago(pagoData).subscribe({
      next: (response) => {
        if (response.success) {
          console.log('✅ Pago creado exitosamente:', response.data);
        } else {
          console.error('❌ Error creando pago:', response.error);
        }
      },
      error: (error) => {
        console.error('❌ Error de conexión creando pago:', error);
      }
    });
  }

  rejectReservation(reserva: any) {
    const motivo = prompt('Ingrese el motivo del rechazo (opcional):') || 'Sin motivo especificado';

    console.log('❌ Rechazando reserva:', reserva.IdReserva, 'Motivo:', motivo);

    if (this.backendConnected) {
      // Rechazar en el backend
      this.databaseService.rechazarReserva(reserva.IdReserva, motivo).subscribe({
        next: (response) => {
          console.log('❌ Reserva rechazada en BD');
          alert(`❌ Reserva rechazada.\n\nCliente: ${reserva.NombreUsuario}\nMotivo: ${motivo}`);

          // Recargar reservas pendientes
          this.loadPendingReservationsFromDB();
        },
        error: (error) => {
          console.error('❌ Error rechazando reserva:', error);
          alert('❌ Error de conexión al rechazar la reserva');
        }
      });
    } else {
      alert('❌ Error: No hay conexión con el servidor. Verifique que el backend esté ejecutándose.');
    }
  }

  refreshReservations() {
    console.log('🔄 Refrescando reservas...');

    // Cargar desde BD
    if (this.backendConnected) {
      this.loadPendingReservationsFromDB();
    } else {
      // Verificar conexión del backend
      this.checkBackendConnection();
    }
  }

  viewAllReservations() {
    console.log('📋 Mostrando todas las reservas...');

    // Mostrar todas las reservas (pendientes, confirmadas, canceladas)
    const savedReservations = localStorage.getItem('reservations');
    if (savedReservations) {
      const allReservations = JSON.parse(savedReservations);
      console.log('📊 Total de reservas:', allReservations.length);

      // Agrupar por estado
      const byStatus = {
        pendiente: allReservations.filter((r: any) => r.status === 'pendiente').length,
        confirmada: allReservations.filter((r: any) => r.status === 'confirmada').length,
        cancelada: allReservations.filter((r: any) => r.status === 'cancelada').length
      };

      alert(`📊 Resumen de Reservas:\n\n` +
        `⏳ Pendientes: ${byStatus.pendiente}\n` +
        `✅ Confirmadas: ${byStatus.confirmada}\n` +
        `❌ Canceladas: ${byStatus.cancelada}\n\n` +
        `📋 Total: ${allReservations.length} reservas`);
    } else {
      alert('📋 No hay reservas registradas en el sistema');
    }
  }

  createTestReservation() {
    console.log('🧪 Creando reserva de prueba...');

    const testReservation = {
      id: Date.now().toString(),
      IdReserva: Date.now(),
      userName: 'Usuario Prueba',
      NombreUsuario: 'Usuario Prueba',
      service: '1',
      serviceName: 'Lavado Básico',
      NombreServicio: 'Lavado Básico',
      date: new Date().toISOString().split('T')[0],
      FechaReserva: new Date().toISOString().split('T')[0],
      time: '10:00',
      HoraReserva: '10:00:00',
      vehicle: '1',
      vehicleName: 'Toyota Corolla',
      NombreVehiculo: 'Toyota Corolla',
      status: 'pendiente',
      Estado: 'pendiente',
      amount: '$25.000',
      Precio: 25000,
      observations: 'Reserva de prueba creada por el administrador',
      Observaciones: 'Reserva de prueba creada por el administrador',
      createdAt: new Date().toISOString(),
      FechaCreacion: new Date().toISOString(),
      IdUsuario: 2 // Usuario de prueba
    };

    // Guardar en localStorage
    const savedReservations = localStorage.getItem('reservations');
    let reservations = savedReservations ? JSON.parse(savedReservations) : [];
    reservations.unshift(testReservation);
    localStorage.setItem('reservations', JSON.stringify(reservations));

    // También guardar en userReservations
    const savedUserReservations = localStorage.getItem('userReservations');
    let userReservations = savedUserReservations ? JSON.parse(savedUserReservations) : [];
    userReservations.unshift(testReservation);
    localStorage.setItem('userReservations', JSON.stringify(userReservations));

    console.log('✅ Reserva de prueba creada');
    alert('✅ Reserva de prueba creada exitosamente!\n\nPuedes verla en la lista de reservas pendientes.');

    // Recargar reservas
    this.refreshReservations();
  }

  // Método para probar la creación de reserva en BD
  testCreateReservationInDB() {
    console.log('🧪 Probando creación de reserva en BD...');

    const testReservaData = {
      IdUsuario: 2, // Usuario de prueba
      IdServicio: 1, // Servicio básico
      IdVehiculo: 1, // Vehículo básico
      FechaReserva: new Date().toISOString().split('T')[0],
      HoraReserva: '14:00:00',
      Observaciones: 'Reserva de prueba desde admin dashboard'
    };

    console.log('📤 Enviando reserva de prueba:', testReservaData);

    this.databaseService.createReserva(testReservaData).subscribe({
      next: (reserva) => {
        console.log('📥 Respuesta de prueba:', reserva);
        alert('✅ Reserva de prueba creada en BD exitosamente!\n\nID: ' + reserva.IdReserva);
        this.refreshReservations();
      },
      error: (error) => {
        console.error('❌ Error en prueba de reserva:', error);
        alert('❌ Error de conexión en prueba de reserva: ' + error.message);
      }
    });
  }

  parseAmount(amountStr: string): number {
    if (!amountStr) return 0;
    // Remover símbolos y convertir a número
    return parseInt(amountStr.toString().replace(/[^0-9]/g, '')) || 0;
  }

  toggleReservationsPanel() {
    this.showReservationsPanel = !this.showReservationsPanel;
    if (this.showReservationsPanel) {
      // Recargar reservas pendientes cuando se abre el panel
      this.refreshReservations();
    }
  }

  formatTime(timeStr: string): string {
    if (!timeStr) return '';
    // Si viene en formato HH:MM:SS, tomar solo HH:MM
    return timeStr.substring(0, 5);
  }

  formatPrice(price: number): string {
    return `$${price.toLocaleString()}`;
  }

  getUserRoleName(idRol: number): string {
    switch (idRol) {
      case 1: return 'Administrador';
      case 2: return 'Cliente';
      default: return 'Usuario';
    }
  }

  checkUserPermissions() {
    const userRole = localStorage.getItem('userRole');
    const userEmail = localStorage.getItem('userEmail');

    // Verificar que el usuario sea realmente un administrador
    if (userRole !== 'sa_admin' && userRole !== 'admin') {
      console.log('Acceso denegado: Usuario no es administrador');
      alert('Acceso denegado. Solo los administradores pueden acceder a esta sección.');
      this.router.navigate(['/login']);
      return;
    }

    // Si es SA, permitir acceso completo
    if (userRole === 'sa_admin' && userEmail === 'sa') {
      console.log('Acceso SA confirmado');
      return;
    }

    // Si es admin creado, verificar que exista en la lista
    if (userRole === 'admin') {
      const savedCredentials = localStorage.getItem('adminCredentials');
      if (savedCredentials) {
        const credentials = JSON.parse(savedCredentials);
        const adminExists = credentials.some((c: any) => c.email === userEmail && c.role === 'admin');

        if (!adminExists) {
          console.log('Acceso denegado: Admin no encontrado en credenciales');
          alert('Acceso denegado. Credenciales de administrador no válidas.');
          this.router.navigate(['/login']);
          return;
        }
      } else {
        console.log('Acceso denegado: No hay credenciales de admin guardadas');
        alert('Acceso denegado. No se encontraron credenciales de administrador.');
        this.router.navigate(['/login']);
        return;
      }
    }

    console.log('Acceso de administrador confirmado');
  }

  loadTodayReservations() {
    const savedReservations = localStorage.getItem('reservations');
    if (savedReservations) {
      const allReservations: any[] = JSON.parse(savedReservations);
      const today = this.formatDate(new Date());

      this.todayReservations = allReservations.filter(reservation =>
        reservation.date === today && reservation.status === 'confirmada'
      );
    }
  }

  loadPendingPayments() {
    const savedPayments = localStorage.getItem('payments');
    if (savedPayments) {
      const allPayments: any[] = JSON.parse(savedPayments);
      this.pendingPayments = allPayments.filter(payment =>
        payment.status === 'pendiente' || payment.Estado === 'pendiente'
      );
    }
  }

  generateCalendar() {
    const year = this.selectedDate.getFullYear();
    const month = this.selectedDate.getMonth();

    this.currentMonth = this.selectedDate.toLocaleDateString('es-ES', { month: 'long' });
    this.currentYear = year;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    this.calendarDays = [];
    const savedReservations = localStorage.getItem('reservations');
    const allReservations: any[] = savedReservations ? JSON.parse(savedReservations) : [];

    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);

      const dateStr = this.formatDate(date);
      const reservationsCount = allReservations.filter(r => r.date === dateStr).length;

      this.calendarDays.push({
        date: date,
        day: date.getDate(),
        isCurrentMonth: date.getMonth() === month,
        isToday: this.isToday(date),
        hasReservations: reservationsCount > 0,
        reservationsCount: reservationsCount
      });
    }
  }

  previousMonth() {
    this.selectedDate.setMonth(this.selectedDate.getMonth() - 1);
    this.generateCalendar();
  }

  nextMonth() {
    this.selectedDate.setMonth(this.selectedDate.getMonth() + 1);
    this.generateCalendar();
  }

  selectDate(day: any) {
    if (day.isCurrentMonth) {
      this.selectedDate = new Date(day.date);
      this.loadReservationsForDate(day.date);
    }
  }

  loadReservationsForDate(date: Date) {
    const savedReservations = localStorage.getItem('reservations');
    if (savedReservations) {
      const allReservations: any[] = JSON.parse(savedReservations);
      const dateStr = this.formatDate(date);

      const dayReservations = allReservations.filter(reservation =>
        reservation.date === dateStr
      );

      if (dayReservations.length > 0) {
        // Mostrar detalles de las reservas del día
        console.log('Reservas para', dateStr, dayReservations);
      }
    }
  }

  approvePayment(payment: Pago) {
    if (!this.backendConnected) {
      alert('Error: No hay conexión con el servidor');
      return;
    }

    if (confirm(`¿Está seguro de que desea aprobar el pago de ${payment.NombreUsuario || 'Usuario'} por $${payment.Monto?.toLocaleString()}?`)) {
      this.databaseService.aprobarPago(payment.IdPago!).subscribe({
        next: (response) => {
          console.log('✅ Pago aprobado en BD');
          alert('✅ Pago aprobado exitosamente');

          // Recargar pagos pendientes
          this.loadPendingPaymentsFromDB();
        },
        error: (error) => {
          console.error('❌ Error aprobando pago:', error);
          alert('❌ Error aprobando el pago. Verifique la conexión con el servidor.');
        }
      });
    }
  }

  rejectPayment(payment: Pago) {
    if (!this.backendConnected) {
      alert('Error: No hay conexión con el servidor');
      return;
    }

    const motivo = prompt('Ingrese el motivo del rechazo (opcional):') || 'Sin motivo especificado';

    if (motivo !== null) {
      this.databaseService.rechazarPago(payment.IdPago!, motivo).subscribe({
        next: (response) => {
          console.log('❌ Pago rechazado en BD');
          alert(`❌ Pago rechazado.\n\nMotivo: ${motivo}`);

          // Recargar pagos pendientes
          this.loadPendingPaymentsFromDB();
        },
        error: (error) => {
          console.error('❌ Error rechazando pago:', error);
          alert('❌ Error rechazando el pago. Verifique la conexión con el servidor.');
        }
      });
    }
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  formatDisplayDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  navigateToAdminUsers() {
    this.router.navigate(['/admin-users']);
  }
}