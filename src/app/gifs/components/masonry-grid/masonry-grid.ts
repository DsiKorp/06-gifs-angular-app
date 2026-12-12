import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import type { Gif } from '../../interfaces/gif.interface';

const GAP = 16; // gap-4 de Tailwind
const LOAD_MARGIN = 300; // px de precarga al acercarse al final del scroll

const columnsForWidth = (width: number): number => {
  if (width < 480) return 2;
  if (width < 768) return 3;
  if (width < 1280) return 4;
  return 5;
};

@Component({
  selector: 'gifs-masonry-grid',
  templateUrl: './masonry-grid.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-h-0 flex-1 overflow-hidden' },
})
export class MasonryGrid implements AfterViewInit {
  gifs = input.required<Gif[]>();
  loading = input(false);
  initialScrollTop = input(0);

  scrolledToBottom = output<void>();
  scrollPositionChange = output<number>();

  private readonly scrollDivRef = viewChild<ElementRef<HTMLDivElement>>('scrollDiv');
  private readonly containerWidth = signal(0);
  private resizeObserver?: ResizeObserver;
  private scrollRestored = false;

  readonly columnCount = computed(() => columnsForWidth(this.containerWidth()));
  readonly columnSlots = computed(() => Array.from({ length: this.columnCount() }));

  // Masonry real: cada gif se asigna a la columna más baja según su altura real
  readonly columns = computed<Gif[][]>(() => {
    const gifs = this.gifs();
    const count = this.columnCount();
    const width = this.containerWidth();

    if (!count || width <= 0) return [];

    const columnWidth = (width - GAP * (count - 1)) / count;
    const columns: Gif[][] = Array.from({ length: count }, () => []);
    const heights = new Array<number>(count).fill(0);

    for (const gif of gifs) {
      const target = heights.indexOf(Math.min(...heights));
      columns[target].push(gif);
      heights[target] += columnWidth * this.aspectRatio(gif) + GAP;
    }

    return columns;
  });

  constructor() {
    // Restaura el scroll cuando ya hay contenido que ocupar el área visible
    effect(() => {
      const gifs = this.gifs();
      const div = this.scrollDivRef()?.nativeElement;

      if (this.scrollRestored || !div || !gifs.length) return;

      div.scrollTop = this.initialScrollTop();
      this.scrollRestored = true;
    });
  }

  ngAfterViewInit(): void {
    const div = this.scrollDivRef()?.nativeElement;
    if (!div) return;

    this.resizeObserver = new ResizeObserver((entries) => {
      this.containerWidth.set(entries[0]?.contentRect.width ?? 0);
    });
    this.resizeObserver.observe(div);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  onScroll(): void {
    const div = this.scrollDivRef()?.nativeElement;
    if (!div) return;

    const { scrollTop, scrollHeight, clientHeight } = div;
    this.scrollPositionChange.emit(scrollTop);

    if (scrollTop + clientHeight + LOAD_MARGIN >= scrollHeight) {
      this.scrolledToBottom.emit();
    }
  }

  aspectRatio(gif: Gif): number {
    return gif.width > 0 && gif.height > 0 ? gif.height / gif.width : 1;
  }

  aspectRatioStyle(gif: Gif): string | null {
    return gif.width > 0 && gif.height > 0 ? `${gif.width} / ${gif.height}` : null;
  }
}
