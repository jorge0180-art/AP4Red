import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { NetworkService } from '../services/network.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent
  ],
})
export class HomePage implements OnInit, OnDestroy {

  // ✅ SIEMPRE comenzar con false
  isOnline = false;
  navigatorOnLine = navigator.onLine;
  checkCount = 0;
  pendingRequests = 0;
  private subscription?: Subscription;

  constructor(private networkService: NetworkService) {
    console.log('🏠 HomePage CONSTRUCTOR - Estado inicial: false');
  }

  ngOnInit() {
    console.log('🏠 HomePage ngOnInit');

    this.subscription = this.networkService.networkStatus$.subscribe(
      status => {
        console.log('📨 HomePage recibió cambio de estado:', status);
        this.isOnline = status;
        this.navigatorOnLine = navigator.onLine;
        this.checkCount++;
        this.pendingRequests = this.networkService.getPendingRequestsCount();
        
        // ✅ Forzar actualización de la interfaz
        setTimeout(() => {
          // Pequeño delay para asegurar que Angular detecte el cambio
        }, 0);
      }
    );
  }

  // Guardar datos (modo offline)
  async saveTestData() {
    console.log('💾 Guardando datos de prueba...');
    const testData = {
      message: 'Datos guardados en modo offline',
      timestamp: new Date().toISOString(),
      data: 'Lorem ipsum dolor sit amet'
    };
    
    await this.networkService.saveDataOffline('testData', testData);
    this.pendingRequests = this.networkService.getPendingRequestsCount();
    alert('✅ Datos guardados localmente');
  }

  // Sincronizar datos
  async syncNow() {
    console.log('🔄 Sincronizando...');
    await this.networkService.syncNow();
    this.pendingRequests = this.networkService.getPendingRequestsCount();
    alert('✅ Sincronización completada');
  }

  // Verificar conexión
  async forceCheck() {
    console.log('🔄 Verificación manual solicitada');
    this.checkCount++;
    const status = await this.networkService.forceCheck();
    console.log('📊 Resultado verificación manual:', status);
    this.isOnline = status;
    this.navigatorOnLine = navigator.onLine;
    this.pendingRequests = this.networkService.getPendingRequestsCount();
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
      console.log('🧹 Suscripción limpiada');
    }
  }
}
