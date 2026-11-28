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
  herramienta = input.required<Herramienta>();
  alquilar = output<Herramienta>();

  seleccionarHerramienta() {
    this.alquilar.emit(this.herramienta());
  }
}