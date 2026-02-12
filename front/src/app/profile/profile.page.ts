import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { IonContent, IonIcon, IonInput } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../services/database.service';
import { addIcons } from 'ionicons';
import { 
  person, 
  mail, 
  call, 
  location, 
  car,
  camera,
  pencil,
  save,
  home,
  time,
  document,
  personCircle,
  logOut
} from 'ionicons/icons';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  active: boolean;
}

@Component({
  selector: 'app-profile',
  templateUrl: 'profile.page.html',
  styleUrls: ['profile.page.scss'],
  imports: [IonContent, IonIcon, IonInput, CommonModule, FormsModule],
})
export class ProfilePage implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;

  profilePhoto: string | null = null;
  isEditing: boolean = false;
  isLoading: boolean = false;

  userInfo = {
    name: '',
    email: '',
    phone: '',
    address: '',
    carModel: '',
    carPlate: ''
  };

  navItems: NavItem[] = [
    { id: 'home', label: 'Inicio', icon: 'home', active: false },
    { id: 'schedule', label: 'Horarios', icon: 'time', active: false },
    { id: 'payments', label: 'Pagos', icon: 'document', active: false },
    { id: 'profile', label: 'Perfil', icon: 'person-circle', active: true }
  ];

  constructor(private router: Router, private databaseService: DatabaseService) {
    addIcons({ 
      person, 
      mail, 
      call, 
      location, 
      car,
      camera,
      pencil,
      save,
      home,
      time,
      document,
      personCircle,
      logOut
    });
  }

  ngOnInit() {
    this.loadProfileData();
  }

  loadProfileData() {
    console.log('📱 Cargando datos del perfil...');
    
    // Cargar foto de perfil desde localStorage
    const savedPhoto = localStorage.getItem('profilePhoto');
    if (savedPhoto) {
      this.profilePhoto = savedPhoto;
    }

    // Cargar datos básicos desde localStorage
    const userName = localStorage.getItem('userName');
    const userEmail = localStorage.getItem('userEmail');
    const userId = localStorage.getItem('userId');

    if (userName) this.userInfo.name = userName;
    if (userEmail) this.userInfo.email = userEmail;

    console.log('👤 Datos básicos cargados:', {
      name: this.userInfo.name,
      email: this.userInfo.email,
      userId: userId
    });

    // Los datos del vehículo se cargan desde localStorage
    const savedVehicleInfo = localStorage.getItem('vehicleInfo');
    if (savedVehicleInfo) {
      const vehicleData = JSON.parse(savedVehicleInfo);
      this.userInfo.carModel = vehicleData.carModel || '';
      this.userInfo.carPlate = vehicleData.carPlate || '';
    }

    // Cargar otros datos desde localStorage como respaldo
    this.loadFromLocalStorage();
  }

  loadFromLocalStorage() {
    // Cargar datos guardados localmente como respaldo
    const savedUserInfo = localStorage.getItem('userInfo');
    if (savedUserInfo) {
      const localData = JSON.parse(savedUserInfo);
      this.userInfo = { ...this.userInfo, ...localData };
      console.log('📱 Datos cargados desde localStorage:', this.userInfo);
    }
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

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      this.saveProfile();
    }
  }

  saveProfile() {
    console.log('💾 Guardando perfil...');
    
    // Guardar en localStorage
    localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
    
    // Guardar datos del vehículo por separado
    const vehicleInfo = {
      carModel: this.userInfo.carModel,
      carPlate: this.userInfo.carPlate
    };
    localStorage.setItem('vehicleInfo', JSON.stringify(vehicleInfo));

    // Actualizar nombre en localStorage para que se refleje en otras páginas
    localStorage.setItem('userName', this.userInfo.name);
    
    console.log('📱 Perfil guardado localmente');
    alert('✅ Perfil actualizado correctamente');
  }

  logout() {
    console.log('🚪 Cerrando sesión...');
    
    // Limpiar todos los datos del usuario
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userInfo');
    localStorage.removeItem('vehicleInfo');
    localStorage.removeItem('profilePhoto');
    
    // Navegar al login
    this.router.navigate(['/login']);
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
        this.router.navigate(['/payments']);
        break;
      case 'profile':
        // Ya estamos en perfil
        break;
    }
  }
}