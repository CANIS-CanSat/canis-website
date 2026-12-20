// The gallery's thumbnails (made by tools/thumbs/build.mjs), shared by that
// tool, the build check in vite.config.js and the gallery.
export const THUMB_WIDTHS = [480, 960];

// 'IMG_1.jpeg', 480 -> 'IMG_1-480.webp'
export const thumbName = (photo, width) =>
  photo.replace(/\.[^.]+$/, '') + `-${width}.webp`;

// A photo's URL -> its thumbnails as a srcset, 480 pixels wide first.
export function thumbSrcset(url) {
  const slash = url.lastIndexOf('/');
  const dir = url.slice(0, slash) + '/thumbs/';
  const photo = url.slice(slash + 1);
  return THUMB_WIDTHS.map(
    (width) => `${encodeURI(dir + thumbName(photo, width))} ${width}w`
  ).join(', ');
}
