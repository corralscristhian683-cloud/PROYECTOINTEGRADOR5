import { Component } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { DatabaseService } from '../services/database.service';
import { addIcons } from 'ionicons';
import { arrowBack, calendar, time, document, car, home, personCircle } from 'ionicons/icons';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  active: boolean;
}

interface Reservation {
  id: string;
  userName: string;
  service: string;
  serviceName: string;
  date: string;
  time: string;
  vehicle: string;
  vehicleName: string;
  status: 'confirmada' | 'pendiente' | 'cancelada';
  amount: string;
  observations?: string;
  createdAt: string;
}

@Component({
  selector: 'app-schedule',
  templateUrl: 'schedule.page.html',
  styleUrls: ['schedule.page.scss'],
  imports: [IonContent, IonIcon, FormsModule, CommonModule, HttpClientModule],
})
export class SchedulePage {
  selectedService: string = '';
  selectedDate: string = '';
  selectedTime: string = '';
  selectedVehicle: string = '';
  observations: string = '';
  minDate: string = '';
  isLoading: boolean = false;

  navItems: NavItem[] = [
    { id: 'home', label: 'Inicio', icon: 'home', active: false },
    { id: 'schedule', label: 'Horarios', icon: 'time', active: true },
    { id: 'payments', label: 'Pagos', icon: 'document', active: false },
    { id: 'profile', label: 'Perfil', icon: 'person-circle', active: false }
  ];

  services = [
    { id: 'basic', name: 'Lavado Básico', price: '$25.000' },
    { id: 'premium', name: 'Lavado Premium', price: '$50.000' },
    { id: 'lubrication', name: 'Lubricación', price: '$80.000' },
    { id: 'waxing', name: 'Encerado', price: '$35.000' },
  ];

  times = [
    '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];

  vehicles = [
    { id: 'toyota-corolla', name: 'Toyota Corolla' },
    { id: 'toyota-yaris', name: 'Toyota Yaris' },
    { id: 'toyota-hilux', name: 'Toyota Hilux' },
    { id: 'toyota-fortuner', name: 'Toyota Fortuner' },
    { id: 'chevrolet-aveo', name: 'Chevrolet Aveo' },
    { id: 'chevrolet-onix', name: 'Chevrolet Onix' },
    { id: 'chevrolet-tracker', name: 'Chevrolet Tracker' },
    { id: 'chevrolet-d-max', name: 'Chevrolet D-Max' },
    { id: 'hyundai-i10', name: 'Hyundai i10' },
    { id: 'hyundai-elantra', name: 'Hyundai Elantra' },
    { id: 'hyundai-creta', name: 'Hyundai Creta' },
    { id: 'hyundai-santa-fe', name: 'Hyundai Santa Fe' },
    { id: 'kia-picanto', name: 'Kia Picanto' },
    { id: 'kia-rio', name: 'Kia Rio' },
    { id: 'kia-sportage', name: 'Kia Sportage' },
    { id: 'kia-sorento', name: 'Kia Sorento' },
    { id: 'nissan-versa', name: 'Nissan Versa' },
    { id: 'nissan-qashqai', name: 'Nissan Qashqai' },
    { id: 'nissan-navara', name: 'Nissan Navara' },
    { id: 'ford-fiesta', name: 'Ford Fiesta' },
    { id: 'ford-ecosport', name: 'Ford EcoSport' },
    { id: 'ford-ranger', name: 'Ford Ranger' },
    { id: 'honda-civic', name: 'Honda Civic' },
    { id: 'honda-crv', name: 'Honda CR-V' },
    { id: 'volkswagen-polo', name: 'Volkswagen Polo' },
    { id: 'volkswagen-golf', name: 'Volkswagen Golf' },
    { id: 'volkswagen-tiguan', name: 'Volkswagen Tiguan' },
    { id: 'otro', name: 'Otro vehículo' },
  ];

  constructor(
    private router: Router, 
    private route: ActivatedRoute,
    private databaseService: DatabaseService
  ) {
    addIcons({ arrowBack, calendar, time, document, car, home, personCircle });
    this.setMinDate();
    
    // Si viene con un servicio preseleccionado
    this.route.queryParams.subscribe(params => {
      if (params['service']) {
        this.selectedService = params['service'];
      }
    });

    // Cargar servicios y vehículos desde la base de datos
    this.loadServicesFromDB();
    this.loadVehiclesFromDB();
  }

  loadServicesFromDB() {
    this.databaseService.getServicios().subscribe({
      next: (servicios) => {
        // Mapear servicios de la BD al formato local
        this.services = servicios.map(service => ({
          id: service.IdServicio?.toString() || '',
          name: service.NombreServicio,
          price: `$${service.Precio.toLocaleString()}`
        }));
        console.log('✅ Servicios cargados desde BD:', this.services);
      },
      error: (error) => {
        console.error('❌ Error cargando servicios, usando datos por defecto:', error);
      }
    });
  }

  loadVehiclesFromDB() {
    this.databaseService.getVehiculos().subscribe({
      next: (vehiculos) => {
        // Mapear vehículos de la BD al formato local
        this.vehicles = vehiculos.map(vehicle => ({
          id: vehicle.IdVehiculo?.toString() || '',
          name: vehicle.NombreVehiculo
        }));
        console.log('✅ Vehículos cargados desde BD:', this.vehicles);
      },
      error: (error) => {
        console.error('❌ Error cargando vehículos, usando datos por defecto:', error);
      }
    });
  }

  setMinDate() {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  getServicePrice(): string {
    const service = this.services.find(s => s.id === this.selectedService);
    return service ? service.price : '-';
  }

  async confirmCita() {
    console.log('🔍 INICIO confirmCita()');
    
    if (this.selectedService && this.selectedDate && this.selectedTime && this.selectedVehicle) {
      this.isLoading = true;

      // Obtener datos del servicio y vehículo
      const service = this.services.find(s => s.id === this.selectedService);
      const vehicle = this.vehicles.find(v => v.id === this.selectedVehicle);
      const userName = this.getUserName();
      const userId = this.getUserId();
      const authToken = localStorage.getItem('token'); // Cambiar de 'authToken' a 'token'

      console.log('📋 Datos obtenidos:');
      console.log('- Service:', service);
      console.log('- Vehicle:', vehicle);
      console.log('- UserName:', userName);
      console.log('- UserId:', userId);
      console.log('- AuthToken:', authToken ? 'Presente (' + authToken.substring(0, 20) + '...)' : 'No presente');
      
      // Debug localStorage completo
      console.log('🔍 Estado completo de localStorage:');
      console.log('- userId:', localStorage.getItem('userId'));
      console.log('- userName:', localStorage.getItem('userName'));
      console.log('- userEmail:', localStorage.getItem('userEmail'));
      console.log('- userRole:', localStorage.getItem('userRole'));
      console.log('- currentUser:', localStorage.getItem('currentUser'));

      if (!service || !vehicle) {
        this.isLoading = false;
        console.error('❌ Faltan datos de servicio o vehículo');
        alert('Error: No se encontraron datos del servicio o vehículo seleccionado');
        return;
      }

      if (!userId) {
        this.isLoading = false;
        console.error('❌ Usuario no válido');
        alert('Error: Debe iniciar sesión correctamente para crear una reserva');
        return;
      }

      if (!authToken) {
        this.isLoading = false;
        console.error('❌ No hay token de autenticación');
        alert('Error: Sesión expirada. Por favor, inicie sesión nuevamente.');
        this.router.navigate(['/login']);
        return;
      }

      // Convertir hora de formato 12h a 24h
      const convertTo24Hour = (time12h: string): string => {
        if (!time12h || !time12h.includes(' ')) {
          // Si ya está en formato 24h o no tiene AM/PM, devolverlo tal como está
          return time12h.includes(':') ? time12h : time12h + ':00';
        }
        
        const [time, modifier] = time12h.split(' ');
        let [hours, minutes] = time.split(':');
        
        hours = parseInt(hours, 10).toString();
        
        if (modifier.toUpperCase() === 'AM') {
          if (hours === '12') {
            hours = '0';
          }
        } else if (modifier.toUpperCase() === 'PM') {
          if (hours !== '12') {
            hours = (parseInt(hours, 10) + 12).toString();
          }
        }
        
        return `${hours.padStart(2, '0')}:${minutes || '00'}`;
      };

      // Crear reserva en BD y localStorage
      const reservaData = {
        IdServicio: parseInt(this.selectedService),
        IdVehiculo: parseInt(this.selectedVehicle),
        FechaReserva: this.selectedDate,
        HoraReserva: convertTo24Hour(this.selectedTime),
        Observaciones: this.observations || undefined
      };

      console.log('📤 Enviando reserva a BD:', reservaData);

      // Guardar en BD
      this.databaseService.createReserva(reservaData).subscribe({
        next: (reserva) => {
          console.log('✅ Reserva guardada en BD exitosamente:', reserva);
          
          this.isLoading = false;
          alert('✅ Reserva creada exitosamente!\n\nSu reserva está pendiente de confirmación por el administrador.');
          this.router.navigate(['/confirmation']);
        },
        error: (error) => {
          console.error('❌ Error creando reserva:', error);
          
          this.isLoading = false;
          
          // Si es error 401, redirigir al login
          if (error.status === 401) {
            alert('Error: Sesión expirada. Por favor, inicie sesión nuevamente.');
            localStorage.clear();
            this.router.navigate(['/login']);
            return;
          }
          
          // Mostrar error específico
          const errorMessage = error.error?.error || 'Error de conexión con el servidor';
          alert('❌ Error creando reserva: ' + errorMessage);
        }
      });
    } else {
      console.error('❌ Faltan campos requeridos');
      alert('Por favor complete todos los campos requeridos');
    }
  }

  private getUserId(): number {
    // Primero intentar obtener de userId directo
    const userId = localStorage.getItem('userId');
    if (userId) {
      return parseInt(userId);
    }
    
    // Fallback a currentUser
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      const parsed = JSON.parse(currentUser);
      return parsed.IdUsuario || 1;
    }
    
    return 1; // Usuario por defecto
  }

  private getUserName(): string {
    // Primero intentar obtener de userName (guardado en login)
    const userName = localStorage.getItem('userName');
    if (userName) {
      return userName;
    }
    
    // Fallback a userInfo
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const parsed = JSON.parse(userInfo);
      return parsed.name || parsed.NombreCompleto || 'Usuario';
    }
    
    // Fallback a currentUser
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      const parsed = JSON.parse(currentUser);
      return parsed.NombreCompleto || 'Usuario';
    }
    
    return 'Usuario';
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  private saveReservation(reservation: Reservation) {
    console.log('💾 Guardando en localStorage...');
    
    const existingReservations = localStorage.getItem('reservations');
    let reservations: Reservation[] = [];
    
    if (existingReservations) {
      reservations = JSON.parse(existingReservations);
      console.log('📋 Reservas existentes:', reservations.length);
    }
    
    reservations.unshift(reservation); // Agregar al inicio
    localStorage.setItem('reservations', JSON.stringify(reservations));
    console.log('✅ Guardado en reservations, total:', reservations.length);
    
    // También guardar en userReservations para persistencia del usuario
    this.saveUserReservation(reservation);
  }

  private saveUserReservation(reservation: Reservation) {
    console.log('👤 Guardando en userReservations...');
    
    const existingReservations = localStorage.getItem('userReservations');
    let reservations: Reservation[] = [];
    
    if (existingReservations) {
      reservations = JSON.parse(existingReservations);
      console.log('📋 Reservas de usuario existentes:', reservations.length);
    }
    
    reservations.unshift(reservation); // Agregar al inicio
    localStorage.setItem('userReservations', JSON.stringify(reservations));
    console.log('✅ Guardado en userReservations, total:', reservations.length);
  }

  private createPendingPayment(reservation: any) {
    console.log('💰 Creando pago pendiente:', reservation);
    
    const payment = {
      id: reservation.id || reservation.IdReserva?.toString() || Date.now().toString(),
      IdPago: Date.now(),
      IdReserva: reservation.IdReserva || reservation.id,
      IdUsuario: reservation.IdUsuario,
      userName: reservation.userName || reservation.NombreUsuario,
      service: reservation.serviceName || reservation.NombreServicio,
      date: reservation.date || reservation.FechaReserva,
      paymentMethod: 'Pendiente',
      status: 'pendiente',
      Estado: 'pendiente',
      amount: reservation.amount,
      Monto: reservation.Precio || 0,
      createdAt: reservation.createdAt || reservation.FechaCreacion || new Date().toISOString(),
      FechaPago: null,
      EstadoPago: 'pendiente'
    };

    // Guardar en payments
    const existingPayments = localStorage.getItem('payments');
    let payments = existingPayments ? JSON.parse(existingPayments) : [];
    payments.unshift(payment);
    localStorage.setItem('payments', JSON.stringify(payments));
    console.log('✅ Pago pendiente creado y guardado');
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
        // Ya estamos en schedule
        break;
      case 'payments':
        this.router.navigate(['/payments']);
        break;
      case 'profile':
        this.router.navigate(['/profile']);
        break;
    }
  }

  cancelCita() {
    this.router.navigate(['/home']);
  }
}