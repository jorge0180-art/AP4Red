import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  constructor() {
    console.log('📦 StorageService INICIADO');
  }

  // Guardar datos en localStorage
  async set(key: string, value: any): Promise<void> {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      console.log(`💾 Datos guardados: ${key}`);
    } catch (error) {
      console.error('Error guardando datos:', error);
    }
  }

  // Obtener datos de localStorage
  async get(key: string): Promise<any> {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error obteniendo datos:', error);
      return null;
    }
  }

  // Eliminar datos
  async remove(key: string): Promise<void> {
    try {
      localStorage.removeItem(key);
      console.log(`🗑️ Datos eliminados: ${key}`);
    } catch (error) {
      console.error('Error eliminando datos:', error);
    }
  }

  // Limpiar todos los datos
  async clear(): Promise<void> {
    try {
      localStorage.clear();
      console.log('🧹 Todos los datos eliminados');
    } catch (error) {
      console.error('Error limpiando datos:', error);
    }
  }

  // Obtener todas las claves
  async keys(): Promise<string[]> {
    return Object.keys(localStorage);
  }
}