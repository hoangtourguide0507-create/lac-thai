import { GalleryImage } from '../domain/models';
import images from '../content/galleries.json';
import { resolveAssets } from './media';

/** Edited from /admin (Thư viện ảnh) or src/content/galleries.json. */
export const GALLERY_IMAGES: GalleryImage[] = resolveAssets(images as GalleryImage[]);
