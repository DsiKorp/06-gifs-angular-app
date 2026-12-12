import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GifsService } from '../../services/gifs.service';
import { ScrollStateService } from '../../../shared/services/scroll-state.service';
import { MasonryGrid } from '../../components/masonry-grid/masonry-grid';

@Component({
  selector: 'app-trending-page',
  imports: [MasonryGrid],
  templateUrl: './trending-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class TrendingPage {
  gifService = inject(GifsService);
  scrollStateService = inject(ScrollStateService);
}
