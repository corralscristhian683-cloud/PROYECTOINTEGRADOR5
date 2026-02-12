import { Component } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { addIcons } from 'ionicons';
import { arrowBack, calendar, time, document, car, home, personCircle } from 'ionicons/icons';

@Component({
  selector: 'app-schedule',
  templateUrl: 'schedule.page.html',
  styleUrls: ['schedule.page.scss'],
  imports: [IonContent, IonIcon, FormsModule, CommonModule],
})
export class SchedulePage {
  selectedService: string = '';
  selectedDate: string = '';
  selectedTime: string = '';
  selectedVehicle: string = '';
  observations: string = '';
  minDate: string = '';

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

  constructor(private router: Router, private route: ActivatedRoute) {
    addIcons({ arrowBack, calendar, time, document, car, home, personCircle });
    this.setMinDate();
    
    // Si viene con un servicio preseleccionado
    this.route.queryParams.subscribe(params => {
      if (params['service']) {
        this.selectedService = params['service'];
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

  confirmCita() {
    if (this.selectedService && this.selectedDate && this.selectedTime && this.selectedVehicle) {
      console.log('Cita confirmada:', {
        service: this.selectedService,
        date: this.selectedDate,
        time: this.selectedTime,
        vehicle: this.selectedVehicle,
        observations: this.observations
      });
      // Aquí irá la lógica para guardar la cita
      this.router.navigate(['/home']);
    }
  }

  cancelCita() {
    this.router.navigate(['/home']);
  }
}
