
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AlquilerService } from '../../services/alquiler'; // <-- Si tu archivo se llama alquiler.service.ts, déjalo con .service
import { Herramienta } from '../../models/alquiler.model';
import { HerramientaComponent } from '../../componenets/herramienta/herramienta';// <-- Verifica que coincida con el nombre de tu carpeta/archivo
// <-- Verifica que coincida con el nombre de tu carpeta/archivo

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [FormsModule, HerramientaComponent],
  templateUrl: './catalogo.html'
})
export class CatalogoComponent implements OnInit {
  private alquilerService = inject(AlquilerService);
  private router = inject(Router);

  herramientas = signal<Herramienta[]>([]);
  textoBusqueda: string = '';
  categoriaSeleccionada: string = '';

  async ngOnInit() {
    const datos = await this.alquilerService.obtenerHerramientas();
    console.log('Datos cargados de IndexedDB:', datos);
    this.herramientas.set(datos);
  }

  get herramientasFiltradas(): Herramienta[] {
    return this.herramientas().filter(h => {
      const coincideTexto = h.nombre.toLowerCase().includes(this.textoBusqueda.toLowerCase());
      const coincideCategoria = this.categoriaSeleccionada === '' || h.categoria === this.categoriaSeleccionada;
      return coincideTexto && coincideCategoria;
    });
  }

  get categoriasUnicas(): string[] {
    return [...new Set(this.herramientas().map(h => h.categoria))];
  }

  irAAlquilar(herramienta: Herramienta) {
    this.router.navigate(['/nuevo-prestamo'], { queryParams: { herramientaId: herramienta.id } });
  }
}
