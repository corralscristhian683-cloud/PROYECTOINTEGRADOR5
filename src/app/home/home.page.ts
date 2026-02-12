import { Component, ViewChild, ElementRef } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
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
export class HomePage {
  @ViewChild('fileInput') fileInput!: ElementRef;

  userName: string = 'Carlos';
  profilePhoto: string | null = null;

  services: Service[] = [
    {
      id: 'basic',
      name: 'Lavado Básico',
      description: 'Limpieza exterior completa',
      price: '$25.000',
      icon: 'car-sport',
      image: 'https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=400&h=200&fit=crop&q=80'
    },
    {
      id: 'premium',
      name: 'Lavado Premium',
      description: 'Limpieza interior y exterior',
      price: '$50.000',
      icon: 'sparkles',
      image: 'https://images.unsplash.com/photo-1601584424244-e85b17194b97?w=400&h=200&fit=crop&q=80'
    },
    {
      id: 'lubrication',
      name: 'Lubricación',
      description: 'Cambio de aceite y filtros',
      price: '$80.000',
      icon: 'build',
      image: 'https://images.unsplash.com/photo-1487754180144-351b8e2b786b?w=400&h=200&fit=crop&q=80'
    },
    {
      id: 'waxing',
      name: 'Encerado',
      description: 'Protección y brillo profesional',
      price: '$35.000',
      icon: 'shield',
      image: 'https://images.unsplash.com/photo-1553882900-f2b06423ff1d?w=400&h=200&fit=crop&q=80'
    }
  ];

  navItems: NavItem[] = [
    { id: 'home', label: 'Inicio', icon: 'home', active: true },
    { id: 'schedule', label: 'Horarios', icon: 'time', active: false },
    { id: 'payments', label: 'Pagos', icon: 'document', active: false },
    { id: 'profile', label: 'Perfil', icon: 'person-circle', active: false }
  ];

  constructor(private router: Router) {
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
    this.loadProfilePhoto();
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
    console.log('Navegar a:', navItem.id);
    
    // Navegar según el id
    if (navItem.id === 'schedule') {
      this.router.navigate(['/reservations']);
    } else if (navItem.id === 'payments') {
      this.router.navigate(['/payments']);
    } else if (navItem.id === 'profile') {
      // Ir a perfil
      console.log('Ir a perfil');
    }
  }
}
