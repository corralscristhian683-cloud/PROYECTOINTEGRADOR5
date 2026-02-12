import { Component, OnInit } from '@angular/core';
import { IonContent, IonIcon, IonInput } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DatabaseService } from '../services/database.service';
import { addIcons } from 'ionicons';
import { 
  person, 
  mail, 
  lockClosed,
  add,
  arrowBack,
  checkmarkCircle,
  closeCircle,
  eye,
  eyeOff,
  shieldCheckmark
} from 'ionicons/icons';

interface AdminUser {
  id: string;
  nombreCompleto: string;
  correoElectronico: string;
  rolBaseDatos: string;
  fechaCreacion: string;
  activo: boolean;
  creadoPor: string;
}

@Component({
  selector: 'app-admin-users',
  templateUrl: 'admin-users.page.html',
  styleUrls: ['admin-users.page.scss'],
  imports: [IonContent, IonIcon, IonInput, CommonModule, FormsModule],
})
export class AdminUsersPage implements OnInit {
  showCreateForm: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  // Formulario para nuevo admin (con roles)
  newAdmin = {
    nombreCompleto: '',
    correoElectronico: '',
    rolBaseDatos: '',
    password: '',
    confirmPassword: ''
  };

  // Lista de administradores
  adminUsers: AdminUser[] = [];

  constructor(private router: Router, private databaseService: DatabaseService) {
    addIcons({ 
      person, 
      mail, 
      lockClosed,
      add,
      arrowBack,
      checkmarkCircle,
      closeCircle,
      eye,
      eyeOff,
      shieldCheckmark
    });
  }

  ngOnInit() {
    this.loadAdminUsers();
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

  async loadAdminUsers() {
    console.log('🔄 Cargando administradores...');
    
    try {
      const response = await this.databaseService.getUsuarios().toPromise();
      
      console.log('📥 Respuesta de administradores:', response);
      
      if (response && Array.isArray(response)) {
        this.adminUsers = response.filter((user: any) => user.EsAdministrador).map((admin: any) => ({
          id: admin.IdUsuario.toString(),
          nombreCompleto: admin.NombreCompleto,
          correoElectronico: admin.CorreoElectronico,
          rolBaseDatos: admin.RolBaseDatos || 'db_owner',
          fechaCreacion: admin.FechaRegistro,
          activo: admin.Activo,
          creadoPor: admin.CreadoPor || 'Sistema'
        }));
        console.log('✅ Administradores cargados:', this.adminUsers.length);
      } else {
        console.warn('⚠️ No se pudieron cargar administradores');
        this.adminUsers = [];
      }
    } catch (error) {
      console.error('❌ Error cargando administradores:', error);
      this.adminUsers = [];
    }
  }

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.resetForm();
    }
  }

  resetForm() {
    this.newAdmin = {
      nombreCompleto: '',
      correoElectronico: '',
      rolBaseDatos: '',
      password: '',
      confirmPassword: ''
    };
    this.showPassword = false;
    this.showConfirmPassword = false;
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  validateForm(): boolean {
    if (!this.newAdmin.nombreCompleto.trim()) {
      alert('El nombre completo es requerido');
      return false;
    }

    if (!this.newAdmin.correoElectronico.trim()) {
      alert('El identificador de usuario es requerido');
      return false;
    }

    if (this.adminUsers.some(admin => admin.correoElectronico === this.newAdmin.correoElectronico)) {
      alert('Ya existe un administrador con este identificador');
      return false;
    }

    if (!this.newAdmin.rolBaseDatos) {
      alert('Debe seleccionar un rol de base de datos');
      return false;
    }

    if (!this.newAdmin.password) {
      alert('La contraseña es requerida');
      return false;
    }

    if (this.newAdmin.password.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres');
      return false;
    }

    if (this.newAdmin.password !== this.newAdmin.confirmPassword) {
      alert('Las contraseñas no coinciden');
      return false;
    }

    return true;
  }

  isValidEmail(email: string): boolean {
    // Permitir cualquier texto como identificador
    return email.trim().length > 0;
  }

  async createAdmin() {
    if (!this.validateForm()) {
      return;
    }

    console.log('🚀 Iniciando creación de administrador...');
    console.log('📋 Datos del formulario:', this.newAdmin);
    
    // Verificar token antes de continuar
    const token = localStorage.getItem('authToken');
    console.log('🔑 Token disponible:', !!token);
    console.log('🔑 Token (primeros 50 chars):', token ? token.substring(0, 50) + '...' : 'No token');
    
    if (!token) {
      alert('❌ Error: No hay token de autenticación.\n\nPor favor, cierre sesión y vuelva a iniciar sesión como SA.');
      return;
    }
    
    // Probar conexión primero
    console.log('🧪 Probando conexión con el backend...');
    const isConnected = await this.checkBackendConnection();
    
    if (!isConnected) {
      alert('❌ Error: No se puede conectar con el servidor.\n\nVerifique que el backend esté ejecutándose en http://localhost:3002');
      return;
    }
    
    console.log('✅ Conexión exitosa, creando administrador...');
    
    // Crear con el rol seleccionado
    const adminData = {
      NombreCompleto: this.newAdmin.nombreCompleto,
      CorreoElectronico: this.newAdmin.correoElectronico,
      Telefono: null,
      Direccion: null,
      Contraseña: this.newAdmin.password,
      EsAdministrador: true,
      RolBaseDatos: this.newAdmin.rolBaseDatos // Usar el rol seleccionado
    };

    console.log('📤 Datos a enviar:', adminData);

    try {
      const response = await this.databaseService.createUsuario(adminData).toPromise();
      console.log('📥 Respuesta completa:', response);
      
      if (response && response.success) {
        // Mostrar mensaje detallado de éxito
        const rolDescripcion = this.getRolDescripcion(this.newAdmin.rolBaseDatos);
        alert(`✅ Administrador creado exitosamente!\n\n` +
              `👤 Usuario: ${this.newAdmin.correoElectronico}\n` +
              `🔐 Rol asignado: ${this.newAdmin.rolBaseDatos}\n` +
              `📋 Permisos: ${rolDescripcion}\n\n` +
              `${response.message || ''}`);
        
        await this.loadAdminUsers();
        this.resetForm();
        this.showCreateForm = false;
      } else {
        console.error('❌ Error en respuesta:', response);
        alert(`❌ Error: ${response?.error || 'Error desconocido'}`);
      }
    } catch (error: any) {
      console.error('❌ Error completo:', error);
      alert(`❌ Error: ${error.message || 'Error desconocido'}`);
    }
  }

  getRolDescripcion(rol: string): string {
    switch (rol) {
      case 'db_owner':
        return 'Control total sobre la base de datos';
      case 'db_datareader':
        return 'Permiso para leer datos de todas las tablas de usuario';
      case 'db_datawriter':
        return 'Permiso para agregar, eliminar o modificar datos';
      case 'db_datareader_datawriter':
        return 'Permisos de lectura y escritura de datos';
      default:
        return 'Rol personalizado';
    }
  }

  generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substring(2, 9);
  }

  toggleAdminStatus(admin: AdminUser) {
    alert('Esta funcionalidad requiere implementación en el backend');
  }

  deleteAdmin(admin: AdminUser) {
    alert('Esta funcionalidad requiere implementación en el backend');
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  goBack() {
    this.router.navigate(['/admin-dashboard']);
  }
}