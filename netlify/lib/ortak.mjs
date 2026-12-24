import {getStore} from '@netlify/blobs';
import {createHash, timingSafeEqual} from 'node:crypto';

export const depo = () => getStore({name: 'yorumlar', consistency: 'strong'});
export const json = (veri, status = 200) =>
  Response.json(veri, {status, headers: {'cache-control': 'no-store'}});

/* durum: "bekleyen" veya "onayli". Anahtar zamanla başladığı için sıralama en yeniden eskiye yapılır. */
export const oku = async (durum, sinir = 100) => {
  const d = depo();
  const {blobs} = await d.list({prefix: `${durum}/`});
  const keys = blobs.map(b => b.key).sort().reverse().slice(0, sinir);
  const liste = await Promise.all(keys.map(k => d.get(k, {type: 'json'})));
  return liste.filter(Boolean);
};

const ozet = s => createHash('sha256').update(s).digest();
export const sifreHazir = () => (process.env.YONETIM_SIFRESI || '').length >= 12;
export const yetkili = req => {
  let s = '';
  try { s = decodeURIComponent((req.headers.get('authorization') || '').replace(/^Bearer /, '')); } catch {}
  return sifreHazir() && timingSafeEqual(ozet(s), ozet(process.env.YONETIM_SIFRESI));
};
