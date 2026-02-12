import { Component } from '@angular/core';
import { IonContent, IonIcon, IonInput } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DatabaseService } from '../services/database.service';
import { addIcons } from 'ionicons';
import { 
  person, 
  mail, 
  lockClosed, 
  call, 
  location, 
  arrowBack,
  checkmarkCircle,
  eye,
  eyeOff
} from 'ionicons/icons';

@Component({
  selector: 'app-register',
  templateUrl: 'register.page.html',
  styleUrls: ['register.page.scss'],
  imports: [IonContent, IonIcon, IonInput, FormsModule, CommonModule],
})
export class RegisterPage {
  // Datos del formulario
  userData = {
    nombreCompleto: '',
    correoElectronico: '',
    telefono: '',
    direccion: '',
    password: '',
    confirmPassword: ''
  };

  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  isLoading: boolean = false;

  constructor(private router: Router, private databaseService: DatabaseService) {
    addIcons({ 
      person, 
      mail, 
      lockClosed, 
      call, 
      location, 
      arrowBack,
      checkmarkCircle,
      eye,
      eyeOff
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  validateForm(): boolean {
    // Validar nombre completo
    if (!this.userData.nombreCompleto.trim()) {
      alert('El nombre completo es requerido');
      return false;
    }

    if (this.userData.nombreCompleto.trim().length < 2) {
      alert('El nombre completo debe tener al menos 2 caracteres');
      return false;
    }

    // Validar email
    if (!this.userData.correoElectronico.trim()) {
      alert('El correo electrónico es requerido');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.userData.correoElectronico)) {
      alert('Por favor ingrese un correo electrónico válido');
      return false;
    }

    // Validar teléfono (opcional pero si se ingresa debe ser válido)
    if (this.userData.telefono.trim()) {
      const phoneRegex = /^[0-9+\-\s()]{7,15}$/;
      if (!phoneRegex.test(this.userData.telefono.trim())) {
        alert('Por favor ingrese un número de teléfono válido');
        return false;
      }
    }

    // Validar contraseña
    if (!this.userData.password) {
      alert('La contraseña es requerida');
      return false;
    }

    if (this.userData.password.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres');
      return false;
    }

    // Validar confirmación de contraseña
    if (this.userData.password !== this.userData.confirmPassword) {
      alert('Las contraseñas no coinciden');
      return false;
    }

    return true;
  }

  async checkBackendConnection(): Promise<boolean> {
    try {
      const response = await this.databaseService.getServicios().toPromise();
      return true;
    } catch (error) {
      console.error('Backend no disponible:', error);
      return false;
    }
  }

  async onRegister() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;

    console.log('🚀 Iniciando registro de usuario...');
    console.log('📋 Datos del usuario:', {
      ...this.userData,
      password: '***',
      confirmPassword: '***'
    });

    try {
      // Verificar conexión con el backend
      const isConnected = await this.checkBackendConnection();
      
      if (!isConnected) {
        this.isLoading = false;
        alert('❌ Error: No se puede conectar con el servidor.\n\nPor favor, inténtelo más tarde.');
        return;
      }

      // Preparar datos para el backend
      const newUser = {
        NombreCompleto: this.userData.nombreCompleto.trim(),
        CorreoElectronico: this.userData.correoElectronico.trim().toLowerCase(),
        Telefono: this.userData.telefono.trim() || null,
        Direccion: this.userData.direccion.trim() || null,
        Contraseña: this.userData.password,
        EsAdministrador: false // Los usuarios registrados son clientes normales
      };

      console.log('📤 Enviando datos al backend:', {
        ...newUser,
        Contraseña: '***'
      });

      // Crear usuario en la base de datos usando el endpoint público
      const response = await this.databaseService.register(newUser).toPromise();

      this.isLoading = false;

      if (response && response.success) {
        console.log('✅ Usuario registrado exitosamente:', response);
        
        // Mostrar mensaje de éxito
        alert(`✅ ¡Usuario registrado exitosamente!\n\n` +
              `👤 Nombre: ${this.userData.nombreCompleto}\n` +
              `📧 Email: ${this.userData.correoElectronico}\n\n` +
              `Ya puedes iniciar sesión con tus credenciales.`);

        // Limpiar formulario
        this.resetForm();

        // Redirigir al login después de un breve delay
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1000);

      } else {
        console.error('❌ Error en el registro:', response);
        
        let errorMessage = response?.error || 'Error desconocido';
        
        // Manejar errores específicos
        if (errorMessage.includes('correo electrónico ya está registrado') || 
            errorMessage.includes('email already exists')) {
          errorMessage = 'Este correo electrónico ya está registrado.\n\nPor favor, use otro correo o inicie sesión.';
        }
        
        alert(`❌ Error en el registro:\n\n${errorMessage}`);
      }

    } catch (error: any) {
      this.isLoading = false;
      console.error('❌ Error completo:', error);
      alert(`❌ Error: ${error.message || 'Error de conexión'}`);
    }
  }

  resetForm() {
    this.userData = {
      nombreCompleto: '',
      correoElectronico: '',
      telefono: '',
      direccion: '',
      password: '',
      confirmPassword: ''
    };
    this.showPassword = false;
    this.showConfirmPassword = false;
  }

  goBack() {
    this.router.navigate(['/login']);
  }
}