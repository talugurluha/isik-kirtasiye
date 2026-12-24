import {depo, json, oku, sifreHazir, yetkili} from '../lib/ortak.mjs';

export default async req => {
  if (!sifreHazir()) return json({hata: 'YONETIM_SIFRESI ayarlanmamış ya da 12 karakterden kısa.'}, 503);
  if (!yetkili(req)) return json({hata: 'Şifre yanlış.'}, 401);
  if (req.method === 'POST') {
    let v; try { v = await req.json(); } catch {}
    const {id, islem} = v || {};
    if (!/^\d{13}-[0-9a-f-]{36}$/.test(id || '')) return json({hata: 'Geçersiz yorum.'}, 400);
    const d = depo();
    if (islem === 'onayla') {
      const y = await d.get(`bekleyen/${id}`, {type: 'json'});
      if (!y) return json({hata: 'Yorum bulunamadı.'}, 404);
      await d.setJSON(`onayli/${id}`, y);
      await d.delete(`bekleyen/${id}`);
    } else if (islem === 'sil') {
      await Promise.all([d.delete(`bekleyen/${id}`), d.delete(`onayli/${id}`)]);
    } else return json({hata: 'Geçersiz işlem.'}, 400);
  }
  const [bekleyen, onayli] = await Promise.all([oku('bekleyen', 200), oku('onayli', 200)]);
  return json({bekleyen, onayli});
};
export const config = {path: '/api/yorum-yonet', method: ['GET', 'POST'], rateLimit: {windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain']}};
