import {randomUUID} from 'node:crypto';
import {depo, json} from '../lib/ortak.mjs';

const temiz = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n) : '';

export default async req => {
  const govde = await req.text();
  if (govde.length > 5000) return json({hata: 'Yorum çok uzun.'}, 413);
  let v;
  try { v = JSON.parse(govde); } catch {}
  if (!v || typeof v !== 'object') return json({hata: 'Geçersiz istek.'}, 400);
  if (v.website) return json({tamam: true}, 201); // botların doldurduğu gizli alan
  const ad = temiz(v.ad, 60).replace(/\n/g, ' '), yorum = temiz(v.yorum, 600), puan = Number(v.puan);
  if (ad.length < 2) return json({hata: 'Lütfen adınızı yazın.'}, 400);
  if (yorum.length < 5) return json({hata: 'Yorumunuz çok kısa.'}, 400);
  if (!Number.isInteger(puan) || puan < 1 || puan > 5) return json({hata: 'Lütfen 1 ile 5 arasında puan verin.'}, 400);
  const tarih = Date.now(), id = `${tarih}-${randomUUID()}`;
  await depo().setJSON(`bekleyen/${id}`, {id, ad, yorum, puan, tarih});
  return json({tamam: true}, 201);
};
export const config = {path: '/api/yorum-gonder', method: 'POST', rateLimit: {windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain']}};
