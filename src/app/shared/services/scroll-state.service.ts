import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ScrollStateService {

  trendingScrollState = signal(0);
  searchScrollState = signal(0);

  // Mejora: se puede hacer un objeto con las propiedades de scrollState para cada pagina, y asi no tener que crear una propiedad por cada pagina
  //ageScrollState = signal<Record<string, number>>({});

}
