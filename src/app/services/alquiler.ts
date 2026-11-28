import { Injectable } from '@angular/core';
import { Herramienta, Prestamo } from '../models/alquiler.model';

@Injectable({
  providedIn: 'root'
})
export class AlquilerService {
  private dbName = 'ConstructRentDB';
  private dbVersion = 3;
  private dbReady: Promise<IDBDatabase>;

  private herramientasIniciales: Herramienta[] = [
    {
      id: 1,
      nombre: 'Taladro',
      categoria: 'Taladros',
      precioDiario: 40,
      stock: 5,
      imagen: 'img/taladro.jpeg'
    },
    {
      id: 2,
      nombre: 'Mezcladora de concreto',
      categoria: 'Mezcladoras',
      precioDiario: 800,
      stock: 2,
      imagen: 'img/Mescladora.jpeg'
    },
    {
      id: 3,
      nombre: 'Amoladora',
      categoria: 'Amoladoras',
      precioDiario: 30,
      stock: 10,
      imagen: 'img/Amoladora.jpeg'
    },
    {
      id: 4,
      nombre: 'Andamio',
      categoria: 'Escaleras',
      precioDiario: 100,
      stock: 20,
      imagen: 'img/andamio.jpeg'
    },
    {
      id: 5,
      nombre: 'Caretilla',
      categoria: 'Caretillas',
      precioDiario: 55,
      stock: 0,
      imagen: 'img/caretilla.jpeg'
    },
    {
      id: 6,
      nombre: 'Picota',
      categoria: 'Demolición',
      precioDiario: 30,
      stock: 6,
      imagen: 'img/Picota.jpeg'
    },
    {
      id: 7,
      nombre: 'Prensa',
      categoria: 'Prensas',
      precioDiario: 30,
      stock: 1,
      imagen: 'img/Prensa.jpeg'
    },
    {
      id: 8,
      nombre: 'Nivel',
      categoria: 'Medicion',
      precioDiario: 10,
      stock: 1,
      imagen: 'img/Nivel.jpeg'
    },
    {
      id: 9,
      nombre: 'Tenasa',
      categoria: 'Construccion',
      precioDiario: 20,
      stock: 20,
      imagen: 'img/tenasa.jpeg'
    },
    {
      id: 10,
      nombre: 'Escalera',
      categoria: 'Escaleras',
      precioDiario: 60,
      stock: 3,
      imagen: 'img/escalera.jpeg'
    },
    {
      id: 11,
      nombre: 'Cierra',
      categoria: 'Cierras',
      precioDiario: 50,
      stock: 0,
      imagen: 'img/Cierra.jpeg'
    },
    {
      id: 12,
      nombre: 'Pala',
      categoria: 'Palas',
      precioDiario: 30,
      stock: 15,
      imagen: 'img/Pala.jpeg'
    }
  ];

  constructor() {
    this.dbReady = this.iniciarDB();
  }

  private iniciarDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

    request.onupgradeneeded = (event: any) => {
        const db: IDBDatabase = event.target.result;

        if (db.objectStoreNames.contains('herramientas')) {
          db.deleteObjectStore('herramientas');
        }
        const store = db.createObjectStore('herramientas', { keyPath: 'id' });
        this.herramientasIniciales.forEach(h => store.add(h));

        if (!db.objectStoreNames.contains('prestamos')) {
          db.createObjectStore('prestamos', { keyPath: 'id', autoIncrement: true });
        }
      };

      request.onsuccess = (event: any) => resolve(event.target.result);
      request.onerror = (event: any) => reject(event.target.error);
    });
  }

  async obtenerHerramientas(): Promise<Herramienta[]> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('herramientas', 'readonly');
      const store = tx.objectStore('herramientas');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async registrarPrestamo(prestamo: Prestamo): Promise<void> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['herramientas', 'prestamos'], 'readwrite');
      const herramientasStore = tx.objectStore('herramientas');
      const prestamosStore = tx.objectStore('prestamos');

      const getReq = herramientasStore.get(prestamo.herramientaId);

      getReq.onsuccess = () => {
        const herramienta: Herramienta = getReq.result;
        if (!herramienta) {
          reject('Herramienta no encontrada');
          return;
        }
        if (prestamo.cantidad > herramienta.stock) {
          reject('La cantidad supera el stock disponible');
          return;
        }

        // 1. Descontar stock y actualizar herramienta
        herramienta.stock -= prestamo.cantidad;
        herramientasStore.put(herramienta);

        // 2. Guardar el nuevo préstamo
        prestamosStore.add(prestamo);
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async obtenerPrestamos(): Promise<Prestamo[]> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('prestamos', 'readonly');
      const store = tx.objectStore('prestamos');
      const request = store.getAll();

      request.onsuccess = () => {
        // Ordenar del más reciente al más antiguo
        const lista = (request.result as Prestamo[]).sort((a, b) => (b.id || 0) - (a.id || 0));
        resolve(lista);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async devolverPrestamo(prestamoId: number): Promise<void> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['herramientas', 'prestamos'], 'readwrite');
      const herramientasStore = tx.objectStore('herramientas');
      const prestamosStore = tx.objectStore('prestamos');

      const getPrestamoReq = prestamosStore.get(prestamoId);

      getPrestamoReq.onsuccess = () => {
        const prestamo: Prestamo = getPrestamoReq.result;
        if (!prestamo || prestamo.estado === 'Devuelto') {
          resolve();
          return;
        }

        // 1. Cambiar estado del préstamo a Devuelto
        prestamo.estado = 'Devuelto';
        prestamosStore.put(prestamo);

        // 2. Devolver la cantidad al stock de la herramienta
        const getHerramientaReq = herramientasStore.get(prestamo.herramientaId);
        getHerramientaReq.onsuccess = () => {
          const herramienta: Herramienta = getHerramientaReq.result;
          if (herramienta) {
            herramienta.stock += prestamo.cantidad;
            herramientasStore.put(herramienta);
          }
        };
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}