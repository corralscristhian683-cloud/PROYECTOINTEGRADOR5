import { Component } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { DatabaseService } from '../services/database.service';
import { addIcons } from 'ionicons';
import { car, mail, lockClosed } from 'ionicons/icons';

@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrls: ['login.page.scss'],
  imports: [IonContent, IonIcon, FormsModule, CommonModule, HttpClientModule],
})
export class LoginPage {
  email: string = '';
  password: string = '';
  isLoading: boolean = false;

  constructor(private router: Router, private databaseService: DatabaseService) {
    addIcons({ car, mail, lockClosed });
  }

  onLogin() {
    console.log('=== INICIO LOGIN ===');
    console.log('Email ingresado:', `"${this.email}"`);
    console.log('Password ingresado:', `"${this.password}"`);

    if (!this.email || !this.password) {
      alert('Por favor ingrese email y contraseña');
      return;
    }

    this.isLoading = true;

    // Limpiar espacios en blanco
    const cleanEmail = this.email.trim().toLowerCase();
    const cleanPassword = this.password.trim();

    console.log('Email limpio:', `"${cleanEmail}"`);
    console.log('Password limpio:', `"${cleanPassword}"`);

    // Verificar si es administrador SA de SQL Server
    const isSA = cleanEmail === 'sa';
    const isCorrectPassword = cleanPassword === '12345678' || cleanPassword === 'ProyectoI123!';

    console.log('¿Es SA?:', isSA);
    console.log('¿Password correcto?:', isCorrectPassword);

    if (isSA && isCorrectPassword) {
      console.log('🔍 Intentando login SA - Conectando con backend...');

      // Para SA, hacer login real con el backend para obtener token JWT
      this.databaseService.login('sa', cleanPassword).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success && response.data && response.token) {
            console.log('✅ Login SA exitoso con token:', response.token);
            // Guardar el token JWT real
            localStorage.setItem('authToken', response.token);
            localStorage.setItem('currentUser', JSON.stringify(response.data));
            this.loginAsAdmin('sa', 'sa_admin', 'Administrador SA');
          } else {
            console.log('❌ Login SA falló:', response.error);
            alert('Error: No se pudo autenticar con el servidor.\n\nVerifique que:\n1. El backend esté ejecutándose: "npm run dev" en carpeta back\n2. SQL Server esté conectado\n3. Las credenciales SA sean correctas');
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.log('❌ Error de conexión SA:', error);
          alert('Error: No se puede conectar al servidor.\n\nPara usar el administrador SA:\n1. Ejecute "npm run dev" en la carpeta back\n2. Asegúrese de que SQL Server esté ejecutándose\n3. Verifique la configuración en back/.env');
        }
      });
      return;
    }

    // Verificar si es un administrador creado por SA
    const savedCredentials = localStorage.getItem('adminCredentials');
    if (savedCredentials) {
      try {
        const credentials = JSON.parse(savedCredentials);
        const adminCredential = credentials.find((c: any) =>
          c.email.toLowerCase() === cleanEmail && c.password === cleanPassword && c.role === 'admin'
        );

        if (adminCredential) {
          console.log('✅ ADMIN CREADO DETECTADO - Verificando backend...');

          // Para admins creados, también verificar backend
          this.databaseService.getServicios().subscribe({
            next: (response: any) => {
              this.isLoading = false;
              if (response.success) {
                console.log('✅ Backend conectado - Login admin exitoso');
                this.loginAsAdmin(adminCredential.email, 'admin', adminCredential.nombreCompleto || 'Administrador');
              } else {
                console.log('❌ Backend no disponible para admin');
                alert('Error: No se puede conectar al servidor.\nInicie el backend con "npm run dev" en la carpeta back.');
              }
            },
            error: (error: any) => {
              this.isLoading = false;
              console.log('❌ Error de conexión para admin:', error);
              alert('Error: Servidor no disponible.\nEjecute "npm run dev" en la carpeta back.');
            }
          });
          return;
        }
      } catch (error) {
        console.error('Error parsing admin credentials:', error);
      }
    }

    // Para usuarios normales, intentar login con backend
    console.log('👤 Intentando login usuario normal...');
    this.databaseService.login(cleanEmail, cleanPassword).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.data) {
          console.log('✅ Login usuario exitoso:', response);

          // Limpiar datos de usuario anteriores antes de guardar los nuevos
          localStorage.removeItem('userName');
          localStorage.removeItem('currentUser');
          localStorage.removeItem('userEmail');
          localStorage.removeItem('userId');

          // Guardar datos del usuario correctamente
          localStorage.setItem('currentUser', JSON.stringify(response.data));
          localStorage.setItem('userEmail', response.data.CorreoElectronico);
          localStorage.setItem('userRole', 'user');
          localStorage.setItem('userName', response.data.NombreCompleto);
          localStorage.setItem('userId', response.data.IdUsuario?.toString() || '');

          // Guardar token JWT si está disponible
          if (response.token) {
            localStorage.setItem('authToken', response.token);
            console.log('🔑 Token JWT guardado:', response.token.substring(0, 50) + '...');
          }

          console.log('📱 Datos de usuario guardados:');
          console.log('- Email:', response.data.CorreoElectronico);
          console.log('- Nombre COMPLETO:', response.data.NombreCompleto);
          console.log('- ID:', response.data.IdUsuario);

          // Verificar que se guardó correctamente
          const savedName = localStorage.getItem('userName');
          console.log('🔍 Verificación - Nombre guardado en localStorage:', savedName);

          console.log('📱 Navegando al home...');
          this.router.navigate(['/home']);
        } else {
          console.log('❌ Credenciales incorrectas:', response);
          alert('Credenciales incorrectas');
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.log('❌ Error en login usuario:', error);
        alert('Error de conexión. Verifique que el servidor esté ejecutándose.');
      }
    });
  }

  private loginAsAdmin(email: string, role: string, name: string) {
    // NO limpiar localStorage si ya tenemos token JWT
    const existingToken = localStorage.getItem('authToken');
    const currentUser = localStorage.getItem('currentUser');

    // Solo establecer datos adicionales de admin, mantener token JWT
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userRole', role);
    localStorage.setItem('userName', name);

    // Para SA, usar un userId válido (Carlos Mendoza - ID 1)
    if (email === 'sa') {
      localStorage.setItem('userId', '1'); // Carlos Mendoza como usuario por defecto para SA

      // Si tenemos datos del currentUser del backend, usar ese ID
      if (currentUser) {
        try {
          const userData = JSON.parse(currentUser);
          if (userData.IdUsuario) {
            localStorage.setItem('userId', userData.IdUsuario.toString());
          }
        } catch (e) {
          console.error('Error parsing currentUser:', e);
        }
      }
    }

    console.log('LocalStorage configurado:', {
      token: existingToken ? 'JWT Token presente' : 'No token',
      email: localStorage.getItem('userEmail'),
      role: localStorage.getItem('userRole'),
      name: localStorage.getItem('userName'),
      userId: localStorage.getItem('userId'),
      currentUser: currentUser ? 'Presente' : 'No presente'
    });

    // Navegar a admin dashboard
    console.log('Navegando a /admin-dashboard...');
    this.router.navigate(['/admin-dashboard']);
  }

  testSALogin() {
    console.log('🧪 PRUEBA SA DIRECTA');
    this.email = 'sa';
    this.password = '12345678';
    this.onLogin();
  }

  onSignup(event: Event) {
    event.preventDefault();
    console.log('Navegando a registro');
    this.router.navigate(['/register']);
  }
}
