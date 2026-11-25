import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Herramienta } from '../../models/alquiler.model';

@Component({
  selector: 'app-herramienta',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './herramienta.html'
})
export class HerramientaComponent {
  // Recibe datos del padre
  herramienta = input.required<Herramienta>();
  // Comunica evento al padre
  alquilar = output<Herramienta>();

  seleccionarHerramienta() {
    this.alquilar.emit(this.herramienta());
  }
}