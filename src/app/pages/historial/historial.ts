import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlquilerService } from '../../services/alquiler';
import { Prestamo } from '../../models/alquiler.model';

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './historial.html'
})
export class Historial implements OnInit {
  prestamos = signal<Prestamo[]>([]);
  filtroEstado = signal<'Todos' | 'Activo' | 'Devuelto'>('Todos');
  prestamoSeleccionado = signal<Prestamo | null>(null);

  prestamosFiltrados = computed(() => {
    const filtro = this.filtroEstado();
    const lista = this.prestamos();
    if (filtro === 'Todos') return lista;
    return lista.filter(p => p.estado === filtro);
  });

  constructor(private alquilerService: AlquilerService) {}

  async ngOnInit() {
    await this.cargarPrestamos();
  }

  async cargarPrestamos() {
    const lista = await this.alquilerService.obtenerPrestamos();
    this.prestamos.set(lista);
  }

  cambiarFiltro(estado: 'Todos' | 'Activo' | 'Devuelto') {
    this.filtroEstado.set(estado);
  }

  formatearCodigo(id?: number): string {
    return `PR-${String(id || 0).padStart(5, '0')}`;
  }

  abrirDetalle(prestamo: Prestamo) {
    this.prestamoSeleccionado.set(prestamo);
  }

  cerrarDetalle() {
    this.prestamoSeleccionado.set(null);
  }

  async registrarDevolucion(prestamo: Prestamo) {
    if (!prestamo.id || prestamo.estado === 'Devuelto') return;
    await this.alquilerService.devolverPrestamo(prestamo.id);
    await this.cargarPrestamos();
    this.cerrarDetalle();
  }
}