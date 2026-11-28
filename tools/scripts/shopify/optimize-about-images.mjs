import sharp from 'sharp';
import { statSync } from 'node:fs';

const jobs = [
  // story — kolase portrait (rasio ~0.833 seperti referensi 402x482 / 302x362)
  { src: 'assets/coffe-1.jpg', out: 'assets/about-story-1.webp', w: 700, h: 840 },
  { src: 'assets/coffe2.jpg', out: 'assets/about-story-2.webp', w: 700, h: 840 },
  { src: 'assets/coffe3.jpg', out: 'assets/about-story-3.webp', w: 700, h: 840 },
  // slideshow — full-bleed cinematic (rasio 1404/440 = 3.19)
  { src: 'assets/coffe-store.jpg', out: 'assets/about-slide-1.webp', w: 1800, h: 564 },
  { src: 'assets/coffe-store2.jpg', out: 'assets/about-slide-2.webp', w: 1800, h: 564 },
  { src: 'assets/coffe-plant.jpg', out: 'assets/about-slide-3.webp', w: 1800, h: 564 },
  // cafes — collage portrait (1000x1200)
  { src: 'assets/coffe-1.jpg', out: 'assets/cafe-1.webp', w: 1000, h: 1200 },
  { src: 'assets/coffe-store.jpg', out: 'assets/cafe-2.webp', w: 1000, h: 1200 },
  { src: 'assets/coffe-store2.jpg', out: 'assets/cafe-3.webp', w: 1000, h: 1200 },
];

const fmt = (b) => (b / 1024).toFixed(0) + 'KB';

for (const j of jobs) {
  const before = statSync(j.src).size;
  await sharp(j.src)
    .resize(j.w, j.h, { fit: 'cover', position: 'attention' })
    .webp({ quality: 78, effort: 5 })
    .toFile(j.out);
  const after = statSync(j.out).size;
  console.log(`${j.out}: ${fmt(before)} -> ${fmt(after)} (${j.w}x${j.h})`);
}
