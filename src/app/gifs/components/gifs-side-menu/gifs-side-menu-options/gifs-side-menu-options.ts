import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { GifsService } from '../../../services/gifs.service';

interface MenuOption {
  icon: string;
  label: string;
  route: string;
  subLabel: string;
}

@Component({
  selector: 'gifs-side-menu-options',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './gifs-side-menu-options.html',
  //changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GifsSideMenuOptions {
  gifService = inject(GifsService);

  menuOptions: MenuOption[] = [
    {
      icon: 'fa-solid fa-chart-line',
      label: 'Tendencias',
      route: '/dashboard/trending',
      subLabel: 'Descubre los GIFs en tendencia',
    },
    {
      icon: 'fa-solid fa-magnifying-glass',
      label: 'Buscar',
      route: '/dashboard/search',
      subLabel: 'Busca GIFs por nombre o etiqueta',
    },
  ];

  //historyOptionsKeys = computed(() => this.gifService.searchHistoryKeys());
}
