import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NetworkService {

  // ✅ SIEMPRE comenzar con false
  private networkStatus = new BehaviorSubject<boolean>(false);
  public networkStatus$ = this.networkStatus.asObservable();
  
  private pingInterval: any;
  private isChecking = false;
  private pendingRequests: any[] = [];
  private initialCheckDone = false;

  constructor() {
    console.log('🟢 NetworkService INICIADO');
    
    // Cargar peticiones pendientes
    this.loadPendingRequests();
    
    // ✅ Verificar inmediatamente con un timeout
    setTimeout(() => {
      this.checkConnectivity();
    }, 100);

    // Escuchar eventos
    window.addEventListener('online', () => {
      console.log('🟢 EVENTO: online detectado - verificando...');
      this.checkConnectivity();
    });

    window.addEventListener('offline', () => {
      console.log('🔴 EVENTO: offline detectado');
      this.networkStatus.next(false);
    });

    // Verificación periódica
    this.pingInterval = setInterval(() => {
      this.checkConnectivity();
    }, 5000);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        console.log('👁️ Página visible - verificando estado');
        this.checkConnectivity();
      }
    });
  }

  private loadPendingRequests() {
    try {
      const saved = localStorage.getItem('pendingRequests');
      if (saved) {
        this.pendingRequests = JSON.parse(saved);
        console.log(`📋 ${this.pendingRequests.length} peticiones pendientes cargadas`);
      }
    } catch (error) {
      console.error('Error cargando peticiones:', error);
    }
  }

  private savePendingRequests() {
    try {
      localStorage.setItem('pendingRequests', JSON.stringify(this.pendingRequests));
    } catch (error) {
      console.error('Error guardando peticiones:', error);
    }
  }

  async addPendingRequest(request: any) {
    this.pendingRequests.push({
      ...request,
      timestamp: new Date().toISOString(),
      id: Date.now()
    });
    this.savePendingRequests();
    console.log(`📝 Petición agregada a la cola. Total: ${this.pendingRequests.length}`);
  }

  private async syncPendingRequests() {
    if (!this.networkStatus.value) {
      console.log('⏳ No hay conexión, no se puede sincronizar');
      return;
    }

    if (this.pendingRequests.length === 0) {
      console.log('✅ No hay peticiones pendientes');
      return;
    }

    console.log(`🔄 Sincronizando ${this.pendingRequests.length} peticiones...`);

    const failedRequests = [];
    
    for (const request of this.pendingRequests) {
      try {
        console.log(`📤 Enviando petición:`, request);
        
        const response = await fetch(request.url || 'https://jsonplaceholder.typicode.com/posts', {
          method: request.method || 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request.data || {})
        });
        
        if (response.ok) {
          console.log(`✅ Petición ${request.id} sincronizada`);
        } else {
          console.log(`❌ Error en petición ${request.id}`);
          failedRequests.push(request);
        }
      } catch (error) {
        console.log(`❌ Error en petición ${request.id}:`, error);
        failedRequests.push(request);
      }
    }

    this.pendingRequests = failedRequests;
    this.savePendingRequests();
    
    if (this.pendingRequests.length === 0) {
      console.log('🎉 Todas las peticiones sincronizadas');
    } else {
      console.log(`⚠️ ${this.pendingRequests.length} peticiones pendientes`);
    }
  }

  async syncNow() {
    console.log('🔄 Sincronización manual solicitada');
    await this.syncPendingRequests();
  }

  async saveDataOffline(key: string, data: any) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      console.log(`💾 Datos guardados offline: ${key}`);
    } catch (error) {
      console.error('Error guardando datos offline:', error);
    }
    
    if (this.networkStatus.value) {
      await this.syncPendingRequests();
    } else {
      await this.addPendingRequest({
        url: 'https://jsonplaceholder.typicode.com/posts',
        method: 'POST',
        data: { key, data }
      });
    }
  }

  async getData(key: string) {
    try {
      const cachedData = localStorage.getItem(key);
      if (cachedData) {
        console.log(`📦 Datos obtenidos del cache: ${key}`);
        return JSON.parse(cachedData);
      }
    } catch (error) {
      console.error('Error obteniendo datos:', error);
    }

    if (this.networkStatus.value) {
      try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/todos/1`);
        const data = await response.json();
        localStorage.setItem(key, JSON.stringify(data));
        return data;
      } catch (error) {
        console.error('Error obteniendo datos:', error);
        return null;
      }
    }

    return null;
  }

  // ✅ MÉTODO CORREGIDO - Verificación de conectividad
  private async checkConnectivity() {
    if (this.isChecking) {
      console.log('⏳ Ya hay una verificación en curso...');
      return;
    }

    this.isChecking = true;
    console.log('🔍 Verificando conectividad real...');

    let isOnline = false;
    let foundWorkingEndpoint = false;

    // ✅ Probar múltiples endpoints
    const endpoints = [
      'https://jsonplaceholder.typicode.com/todos/1',
      'https://cdn.jsdelivr.net/npm/ionic@8.0.0/dist/ionic-angular/ionic-angular.umd.min.js',
      'https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png'
    ];

    for (const url of endpoints) {
      if (foundWorkingEndpoint) break;
      
      try {
        console.log(`🔗 Probando: ${url}`);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        
        const response = await fetch(url, {
          method: 'HEAD',
          cache: 'no-store',
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          isOnline = true;
          foundWorkingEndpoint = true;
          console.log(`✅ Endpoint funcionando: ${url}`);
        }
      } catch (error) {
        console.log(`❌ Endpoint falló: ${url}`);
      }
    }

    if (!foundWorkingEndpoint) {
      console.log('🌐 Todos los endpoints fallaron - Offline detectado');
      isOnline = false;
    }

    // ✅ Actualizar estado
    if (this.networkStatus.value !== isOnline) {
      console.log(`🔄 Cambio de estado: ${this.networkStatus.value} -> ${isOnline}`);
      this.networkStatus.next(isOnline);
      
      if (isOnline) {
        console.log('🔄 Conexión restablecida - sincronizando...');
        await this.syncPendingRequests();
      }
    }

    this.isChecking = false;
    this.initialCheckDone = true;
  }

  getCurrentStatus(): boolean {
    return this.networkStatus.value;
  }

  async forceCheck(): Promise<boolean> {
    await this.checkConnectivity();
    return this.networkStatus.value;
  }

  getPendingRequestsCount(): number {
    return this.pendingRequests.length;
  }

  ngOnDestroy() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
    }
  }
}
