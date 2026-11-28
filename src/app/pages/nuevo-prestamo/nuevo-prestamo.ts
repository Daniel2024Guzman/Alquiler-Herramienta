import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlquilerService } from '../../services/alquiler';
import { Herramienta, Prestamo } from '../../models/alquiler.model';

@Component({
  selector: 'app-nuevo-prestamo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './nuevo-prestamo.html'
})
export class NuevoPrestamo implements OnInit {
  herramientas = signal<Herramienta[]>([]);

  cliente: string = '';
  herramientaId: number = 0;
  cantidad: number = 1;
  fechaInicio: string = '';
  fechaDevolucion: string = '';
  mensajeError: string = '';
  guardando: boolean = false;

  constructor(
    private alquilerService: AlquilerService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit() {
    // Fechas por defecto: hoy y dentro de 3 días
    const hoy = new Date();
    const enTresDias = new Date();
    enTresDias.setDate(hoy.getDate() + 3);

    this.fechaInicio = hoy.toISOString().split('T')[0];
    this.fechaDevolucion = enTresDias.toISOString().split('T')[0];

    const lista = await this.alquilerService.obtenerHerramientas();
    this.herramientas.set(lista);

    // Si viene preseleccionada desde el catálogo (?herramientaId=...)
    const paramId = Number(this.route.snapshot.queryParamMap.get('herramientaId'));
    if (paramId && lista.some(h => h.id === paramId)) {
      this.herramientaId = paramId;
    } else if (lista.length > 0) {
      this.herramientaId = lista[0].id;
    }
  }

  get herramientaSeleccionada(): Herramienta | undefined {
    return this.herramientas().find(h => h.id === Number(this.herramientaId));
  }

  get stockSuperado(): boolean {
    const h = this.herramientaSeleccionada;
    return h ? this.cantidad > h.stock : false;
  }

  get diasAlquiler(): number {
    if (!this.fechaInicio || !this.fechaDevolucion) return 1;
    const inicio = new Date(this.fechaInicio);
    const fin = new Date(this.fechaDevolucion);
    const diff = Math.ceil((fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }

  get total(): number {
    const h = this.herramientaSeleccionada;
    if (!h || this.cantidad <= 0) return 0;
    return h.precioDiario * this.cantidad * this.diasAlquiler;
  }

  get formularioValido(): boolean {
    return (
      this.cliente.trim().length > 0 &&
      !!this.herramientaSeleccionada &&
      this.cantidad >= 1 &&
      !this.stockSuperado &&
      this.fechaDevolucion >= this.fechaInicio
    );
  }

  async confirmarPrestamo() {
    if (!this.formularioValido || !this.herramientaSeleccionada) return;

    this.guardando = true;
    this.mensajeError = '';

    const nuevoPrestamo: Prestamo = {
      cliente: this.cliente.trim(),
      herramientaId: this.herramientaSeleccionada.id,
      herramientaNombre: this.herramientaSeleccionada.nombre,
      cantidad: this.cantidad,
      fechaInicio: this.fechaInicio,
      fechaDevolucion: this.fechaDevolucion,
      dias: this.diasAlquiler,
      total: this.total,
      estado: 'Activo',
      documento: ''
    };

    try {
      await this.alquilerService.registrarPrestamo(nuevoPrestamo);
      this.router.navigate(['/historial']);
    } catch (error: any) {
      this.mensajeError = String(error);
    } finally {
      this.guardando = false;
    }
  }
}