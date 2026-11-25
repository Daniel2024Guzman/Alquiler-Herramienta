import { Routes } from '@angular/router';
import { NuevoPrestamo } from './pages/nuevo-prestamo/nuevo-prestamo';
import { Historial } from './pages/historial/historial';

export const routes: Routes = [
  { path: 'catalogo', component: NuevoPrestamo },
  { path: 'nuevo-prestamo', component: NuevoPrestamo },
  { path: 'historial', component: Historial }
];