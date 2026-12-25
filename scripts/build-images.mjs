// Turns raw source photos into the small WebP files the site ships.
// Usage: node scripts/build-images.mjs <folder with yt-*.jpg, reel-*-15.jpg and ev-*.jpg>
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const src = process.argv[2];
const out = 'public/img';
fs.mkdirSync(out, { recursive: true });

// Horizontal centre of each speaker inside the 1280 x 720 stage frame.
const speakerCentre = {
  alka: 755, miriam: 1060, nishtha: 830, piyush: 905, siddharth: 965, sparsh: 825, yogesh: 665,
};
const team = [
  'kaif.jpeg', 'Prateek.jpg', 'tanishka.jpeg', 'mukesh.jpeg', 'Nakul.png', 'Sachin.jpg', 'vansh.jpeg',
  'akshay.jpeg', 'priya.jpeg', 'bakhtiar.jpeg', 'iram.jpeg', 'afzal.jpg', 'mudassir.jpeg', 'reet.jpeg',
  'sanjana.jpeg', 'vedansh.jpeg', 'ankur.png', 'aditya-kumar.jpeg', 'Aditya_Yadav.jpeg',
];
const tones = {};
const jobs = [];

for (const [name, centre] of Object.entries(speakerCentre)) {
  const file = path.join(src, `yt-${name}.jpg`);
  const left = Math.max(0, Math.min(1280 - 576, centre - 288));
  jobs.push(sharp(file).resize(1120).webp({ quality: 78 }).toFile(`${out}/talk-${name}.webp`));
  jobs.push(sharp(file).extract({ left, top: 0, width: 576, height: 720 }).webp({ quality: 80 }).toFile(`${out}/talk-${name}-tall.webp`));
  jobs.push(sharp(file).resize(1, 1).raw().toBuffer().then((p) => { tones[name] = `${p[0]} ${p[1]} ${p[2]}`; }));
}
for (const n of [1, 2, 3, 4]) {
  jobs.push(sharp(path.join(src, `reel-${n}-15.jpg`)).resize({ width: 720, withoutEnlargement: true }).webp({ quality: 76 }).toFile(`${out}/reel-${n}.webp`));
}
for (const n of ['audience', 'community', 'opening']) {
  jobs.push(sharp(path.join(src, `ev-${n}.jpg`)).resize(880).webp({ quality: 78 }).toFile(`${out}/day-${n}.webp`));
}
for (const file of team) {
  if (!fs.existsSync(`public/assets/${file}`)) continue;
  const name = path.parse(file).name.toLowerCase();
  jobs.push(sharp(`public/assets/${file}`).rotate().resize(480, 600, { fit: 'cover', position: sharp.strategy.attention }).webp({ quality: 78 }).toFile(`${out}/team-${name}.webp`));
}
jobs.push(sharp('public/transparent-hero-bg.PNG').trim().resize(1600).webp({ quality: 60, alphaQuality: 80 }).toFile(`${out}/skyline.webp`));

await Promise.all(jobs);
console.log(tones);
