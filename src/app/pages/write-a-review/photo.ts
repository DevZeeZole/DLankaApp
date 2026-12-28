const SIZE = 320;

/**
 * Crops a photo to a small square JPEG and returns it as Base64. Drawing it again also removes hidden data such as the
 * place where it was taken. Throws when the file is not an image the browser can read.
 */
export async function shrinkPhoto(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  canvas
    .getContext('2d')!
    .drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
}
