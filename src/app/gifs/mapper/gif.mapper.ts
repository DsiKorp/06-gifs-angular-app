import { GiphyItem, Images } from '../interfaces/giphy.interfaces';
import { Gif } from '../interfaces/gif.interface';

export class GifMapper {
  static mapGiphyItemToGif(item: GiphyItem): Gif {
    const { width, height } = GifMapper.getDimensions(item.images);

    return {
      id: item.id,
      title: item.title,
      url: item.images.original.url,
      width,
      height,
    };
  }

  static mapGiphyItemsToGifArray(items: GiphyItem[]): Gif[] {
    return items.map((item) => GifMapper.mapGiphyItemToGif(item));
  }

  // Necesitamos las dimensiones para poder calcular el alto real de cada gif en el masonry
  private static getDimensions(images: Images): { width: number; height: number } {
    const candidates = [images.fixed_width, images.fixed_height, images.original];

    for (const image of candidates) {
      const width = Number(image?.width);
      const height = Number(image?.height);

      if (width > 0 && height > 0) return { width, height };
    }

    return { width: 0, height: 0 };
  }
}
