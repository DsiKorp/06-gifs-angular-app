import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { GifsService } from '../../services/gifs.service';
import { MasonryGrid } from '../../components/masonry-grid/masonry-grid';

@Component({
  selector: 'gif-history-page',
  imports: [MasonryGrid],
  templateUrl: './gif-history-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class GifHistoryPage {
  gifService = inject(GifsService);

  // dinamic arguments by url, cualquier observable se puede convertir a signal con toSignal
  query = toSignal(
    inject(ActivatedRoute).params.pipe(
      // Solo toma el valor de query, si no existe, devuelve 'No query'
      map((params) => params['query'] ?? 'No query'),
    ),
  );

  // return implicito
  gifsByKey = computed(() => this.gifService.getHistoryGifs(this.query()));
}
