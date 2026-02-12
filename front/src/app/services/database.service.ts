import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Usuario {
  IdUsuario?: number;
  NombreCompleto: string;
  CorreoElectronico: string;
  Telefono?: string;
  Direccion?: string;
  FechaRegistro?: string;
  Activo?: boolean;
  role?: number;
}

export interface Servicio {
  IdServicio: number;
  NombreServicio: string;
  Descripcion?: string;
  Precio: number;
  DuracionMinutos?: number;
}

export interface Vehiculo {
  IdVehiculo: number;
  NombreVehiculo: string;
  TipoVehiculo?: string;
  Descripcion?: string;
}

export interface Reserva {
  IdReserva?: number;
  IdUsuario: number;
  IdServicio: number;
  IdVehiculo: number;
  FechaReserva: string;
  HoraReserva: string;
  Observaciones?: string;
  Estado?: string;
  FechaCreacion?: string;
  // Campos adicionales de las consultas JOIN
  NombreUsuario?: string;
  CorreoElectronico?: string;
  NombreServicio?: string;
  Precio?: number;
  NombreVehiculo?: string;
  // Campos para compatibilidad
  id?: number;
  userName?: string;
  service?: string;
  serviceName?: string;
  vehicle?: string;
  date?: string;
  time?: string;
  status?: string;
  observations?: string;
}

export interface Pago {
  IdPago?: number;
  IdReserva: number;
  IdUsuario: number;
  Monto: number;
  MetodoPago?: string;
  Estado?: string;
  FechaPago?: string;
  FechaAprobacion?: string;
  UsuarioAprobacion?: number;
  NombreUsuario?: string;
  CorreoElectronico?: string;
  FechaReserva?: string;
  HoraReserva?: string;
  NombreServicio?: string;
  NombreVehiculo?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private apiUrl = environment.apiUrl;
  private currentUserSubject = new BehaviorSubject<Usuario | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    // Cargar usuario desde localStorage al inicializar
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }

    // Verificar conexión con el backend al inicializar
    this.checkBackendConnection();
  }

  private checkBackendConnection() {
    this.http.get(`${this.apiUrl}/health`).subscribe({
      next: (response) => {
        console.log('✅ Conexión con backend establecida:', response);
      },
      error: (error) => {
        console.error('❌ Error conectando con backend:', error);
        console.log('🔧 Asegúrese de que el backend esté corriendo en:', this.apiUrl);
      }
    });
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  private handleError(error: any): Observable<never> {
    console.error('Error en DatabaseService:', error);
    return throwError(() => error);
  }

  // Métodos de autenticación
  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, {
      email: email,
      password: password
    }).pipe(
      map(response => {
        if (response.success && response.token) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('currentUser', JSON.stringify(response.data));
          // Guardar userId específicamente para fácil acceso
          localStorage.setItem('userId', response.data.IdUsuario?.toString() || '1');
          this.currentUserSubject.next(response.data);
        }
        return response;
      }),
      catchError(this.handleError)
    );
  }

  register(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/usuarios/register`, userData).pipe(
      catchError(this.handleError)
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): Usuario | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 1;
  }

  // Métodos de servicios
  getServicios(): Observable<Servicio[]> {
    return this.http.get<any>(`${this.apiUrl}/servicios`, { headers: this.getHeaders() }).pipe(
      map(response => response.data || []),
      catchError(this.handleError)
    );
  }

  getServicio(id: number): Observable<Servicio> {
    return this.http.get<any>(`${this.apiUrl}/servicios/${id}`, { headers: this.getHeaders() }).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  // Métodos de vehículos
  getVehiculos(): Observable<Vehiculo[]> {
    return this.http.get<any>(`${this.apiUrl}/vehiculos`, { headers: this.getHeaders() }).pipe(
      map(response => response.data || []),
      catchError(this.handleError)
    );
  }

  getVehiculo(id: number): Observable<Vehiculo> {
    return this.http.get<any>(`${this.apiUrl}/vehiculos/${id}`, { headers: this.getHeaders() }).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  // Métodos de reservas
  getReservas(): Observable<Reserva[]> {
    return this.http.get<any>(`${this.apiUrl}/reservas`, { headers: this.getHeaders() }).pipe(
      map(response => response.data || []),
      catchError(this.handleError)
    );
  }

  getReservasCalendario(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/reservas/calendario`, { headers: this.getHeaders() }).pipe(
      map(response => response),
      catchError(this.handleError)
    );
  }

  getReservasPendientes(): Observable<Reserva[]> {
    return this.http.get<any>(`${this.apiUrl}/reservas/pendientes`, { headers: this.getHeaders() }).pipe(
      map(response => response.data || []),
      catchError(this.handleError)
    );
  }

  createReserva(reservaData: Partial<Reserva>): Observable<Reserva> {
    return this.http.post<any>(`${this.apiUrl}/reservas`, reservaData, { headers: this.getHeaders() }).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  confirmarReserva(id: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/reservas/${id}/confirmar`, {}, { headers: this.getHeaders() }).pipe(
      catchError(this.handleError)
    );
  }

  rechazarReserva(id: number, motivo?: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/reservas/${id}/rechazar`, { motivo }, { headers: this.getHeaders() }).pipe(
      catchError(this.handleError)
    );
  }

  // Métodos de pagos
  getPagos(): Observable<Pago[]> {
    return this.http.get<any>(`${this.apiUrl}/pagos`, { headers: this.getHeaders() }).pipe(
      map(response => response.data || []),
      catchError(this.handleError)
    );
  }

  crearPago(pagoData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/pagos`, pagoData, { headers: this.getHeaders() }).pipe(
      catchError(this.handleError)
    );
  }

  aprobarPago(id: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/pagos/${id}/aprobar`, {}, { headers: this.getHeaders() }).pipe(
      catchError(this.handleError)
    );
  }

  rechazarPago(id: number, motivo: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/pagos/${id}/rechazar`, { motivo }, { headers: this.getHeaders() }).pipe(
      catchError(this.handleError)
    );
  }

  // Métodos de usuarios (para administradores)
  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<any>(`${this.apiUrl}/usuarios`, { headers: this.getHeaders() }).pipe(
      map(response => response.data || []),
      catchError(this.handleError)
    );
  }

  createUsuario(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/usuarios`, userData, { headers: this.getHeaders() }).pipe(
      catchError(this.handleError)
    );
  }

  updateUsuario(id: number, userData: Partial<Usuario>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/usuarios/${id}`, userData, { headers: this.getHeaders() }).pipe(
      catchError(this.handleError)
    );
  }

  deleteUsuario(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/usuarios/${id}`, { headers: this.getHeaders() }).pipe(
      catchError(this.handleError)
    );
  }
}