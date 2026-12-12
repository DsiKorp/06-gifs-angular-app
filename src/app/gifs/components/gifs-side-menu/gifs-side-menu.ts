import { Component, input, output } from '@angular/core';
import { GifsSideMenuOptions } from './gifs-side-menu-options/gifs-side-menu-options';
import { GifsSideMenuHeader } from './gifs-side-menu-header/gifs-side-menu-header';

@Component({
  selector: 'gifs-side-menu',
  imports: [GifsSideMenuHeader, GifsSideMenuOptions],
  templateUrl: './gifs-side-menu.html',
})
export class GifsSideMenu {
  open = input(false);
  closed = output<void>();
}
