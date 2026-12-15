import { describe, it, expect } from 'vitest';
import { fitWithin, resizeImage } from '../src/lib/image.js';

describe('resizeImage', () => {
  it('turns an undecodable photo (e.g. HEIC) into a friendly message', async () => {
    await expect(resizeImage(new File(['not really an image'], 'IMG_1.HEIC', { type: 'image/heic' })))
      .rejects.toThrow('Could not read this photo. Try a JPG or PNG.');
  });
});

describe('fitWithin', () => {
  it('shrinks landscape to 1024 wide', () => expect(fitWithin(4000, 3000)).toEqual({ width: 1024, height: 768 }));
  it('shrinks portrait to 1024 tall', () => expect(fitWithin(3000, 4000)).toEqual({ width: 768, height: 1024 }));
  it('leaves small images alone', () => expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 }));
});
