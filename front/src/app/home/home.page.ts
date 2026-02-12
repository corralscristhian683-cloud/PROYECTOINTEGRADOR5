import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DatabaseService } from '../services/database.service';
import { addIcons } from 'ionicons';
import { 
  person, 
  calendar, 
  home, 
  time, 
  document, 
  personCircle,
  carSport,
  build,
  sparkles,
  shield
} from 'ionicons/icons';

interface Service {
  id: string;
  name: string;
  description: string;
  price: string;
  icon: string;
  image: string;
}

interface NavItem {
  id: string;
  label: string;
  icon: string;
  active: boolean;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonContent, IonIcon, CommonModule],
})
export class HomePage implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;

  userName: string = 'Usuario';
  userEmail: string = '';
  profilePhoto: string | null = null;

  services: Service[] = [
    {
      id: 'basic',
      name: 'Lavado Básico',
      description: 'Limpieza exterior completa',
      price: '$25.000',
      icon: 'car-sport',
      image: 'assets/images/lavadobasico.jpg'
    },
    {
      id: 'premium',
      name: 'Lavado Premium',
      description: 'Limpieza interior y exterior',
      price: '$50.000',
      icon: 'sparkles',
      image: 'assets/images/lavadopremium.png'
    },
    {
      id: 'lubrication',
      name: 'Lubricación',
      description: 'Cambio de aceite y filtros',
      price: '$80.000',
      icon: 'build',
      image: 'assets/images/lubricacion.jpg'
    },
    {
      id: 'waxing',
      name: 'Encerado',
      description: 'Protección y brillo profesional',
      price: '$35.000',
      icon: 'shield',
      image: 'assets/images/encerado.jpg'
    }
  ];

  navItems: NavItem[] = [
    { id: 'home', label: 'Inicio', icon: 'home', active: true },
    { id: 'schedule', label: 'Horarios', icon: 'time', active: false },
    { id: 'payments', label: 'Pagos', icon: 'document', active: false },
    { id: 'profile', label: 'Perfil', icon: 'person-circle', active: false }
  ];

  constructor(private router: Router, private databaseService: DatabaseService) {
    addIcons({ 
      person, 
      calendar, 
      home, 
      time, 
      document, 
      personCircle,
      carSport,
      build,
      sparkles,
      shield
    });
  }

  ngOnInit() {
    this.loadUserData();
    this.loadProfilePhoto();
    
    // Forzar actualización del nombre cada vez que se carga la página
    setTimeout(() => {
      this.loadUserData();
    }, 100);
  }

  refreshUserData() {
    this.loadUserData();
  }

  // Método para limpiar datos incorrectos y recargar
  clearIncorrectData() {
    console.log('🧹 Limpiando datos incorrectos...');
    
    // Solo limpiar datos específicos del usuario, mantener tokens
    const authToken = localStorage.getItem('authToken');
    const token = localStorage.getItem('token');
    
    // Limpiar datos de usuario específicos
    localStorage.removeItem('userName');
    localStorage.removeItem('currentUser');
    
    // Restaurar tokens si existían
    if (authToken) localStorage.setItem('authToken', authToken);
    if (token) localStorage.setItem('token', token);
    
    // Recargar datos
    this.loadUserData();
    
    console.log('✅ Datos limpiados y recargados');
  }

  loadUserData() {
    console.log('🔍 Cargando datos del usuario...');
    
    // Obtener el email del usuario logueado
    const userEmail = localStorage.getItem('userEmail');
    
    if (userEmail) {
      // Extraer el nombre del email (parte antes del @)
      const emailName = userEmail.split('@')[0];
      // Capitalizar la primera letra
      this.userName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
      this.userEmail = userEmail;
      
      console.log('✅ Nombre obtenido del email:', this.userName);
    } else {
      // Si no hay email, usar "Usuario" por defecto
      this.userName = 'Usuario';
      console.log('⚠️ No se encontró email, usando "Usuario" por defecto');
    }

    console.log('👤 Datos finales del usuario:', {
      userName: this.userName,
      userEmail: this.userEmail
    });
  }

  changeProfilePhoto() {
    this.fileInput.nativeElement.click();
  }

  onPhotoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();

      reader.onload = (e: any) => {
        const result = e.target.result;
        if (typeof result === 'string') {
          this.profilePhoto = result;
          localStorage.setItem('profilePhoto', result);
        }
      };

      reader.readAsDataURL(file);
    }
  }

  loadProfilePhoto() {
    const saved = localStorage.getItem('profilePhoto');
    if (saved) {
      this.profilePhoto = saved;
    }
  }

  scheduleService() {
    console.log('Agendar servicio');
    this.router.navigate(['/schedule']);
  }

  selectService(service: Service) {
    console.log('Servicio seleccionado:', service);
    this.router.navigate(['/schedule'], { queryParams: { service: service.id } });
  }

  navigateTo(navItem: NavItem) {
    // Actualizar estado activo
    this.navItems.forEach(item => item.active = false);
    navItem.active = true;
    
    // Navegar según el id
    switch (navItem.id) {
      case 'home':
        // Ya estamos en home
        break;
      case 'schedule':
        this.router.navigate(['/reservations']);
        break;
      case 'payments':
        this.router.navigate(['/payments']);
        break;
      case 'profile':
        this.router.navigate(['/profile']);
        break;
    }
  }
}
