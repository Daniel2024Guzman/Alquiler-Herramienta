import { Routes } from '@angular/router';
import { CatalogoComponent } from './pages/catalogo/catalogo';
import { NuevoPrestamo } from './pages/nuevo-prestamo/nuevo-prestamo';
import { Historial } from './pages/historial/historial';

export const routes: Routes = [
  { path: '', redirectTo: 'catalogo', pathMatch: 'full' },
  { path: 'catalogo', component: CatalogoComponent },
  { path: 'catalogo', component: NuevoPrestamo },
  { path: 'nuevo-prestamo', component: NuevoPrestamo },
  { path: 'historial', component: Historial }
];