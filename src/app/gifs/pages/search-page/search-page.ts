import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { GifsService } from '../../services/gifs.service';
import { ScrollStateService } from '../../../shared/services/scroll-state.service';
import { MasonryGrid } from '../../components/masonry-grid/masonry-grid';

@Component({
  selector: 'app-search-page',
  imports: [MasonryGrid],
  templateUrl: './search-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class SearchPage {
  gifService = inject(GifsService);
  scrollStateService = inject(ScrollStateService);

  readonly query = signal('');

  onSearch(query: string): void {
    const term = query.trim();
    if (!term) return;

    this.query.set(term);
    this.gifService.trendingGifsSearch.set([]);
    this.gifService.searchGifs(term).subscribe();
  }

  loadMore(): void {
    const term = this.query();
    if (!term) return;

    this.gifService.searchGifs(term).subscribe();
  }
}
