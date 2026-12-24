/* Form ve bildirim ayarlarını okur; hiçbir şeyi değiştirmez, e-posta adresini gizler */
import {exec} from 'node:child_process';
const site_id = '3cf3319e-63cd-47c9-8e91-13b3cdf6d669';
const api = (yol, veri) => new Promise(ok => exec(`npx --yes netlify-cli api ${yol} --data "${JSON.stringify(veri).replace(/"/g, '\\"')}"`, {maxBuffer: 1e8}, (h, s, e) => {
  try { ok(JSON.parse(s.slice(s.search(/[\[{]/)))); } catch { ok({hata: String(e || h).slice(0, 200)}); }
}));
const [f, k, g] = await Promise.all([api('listSiteForms', {site_id}), api('listHooksBySiteId', {site_id}), api('listSiteSubmissions', {site_id})]);
console.log('FORMLAR', f.hata || f.map(x => x.name + ':' + x.submission_count).join(', ') || 'yok');
console.log('BILDIRIM', k.hata || k.map(x => [x.type, x.event, x.disabled ? 'kapali' : 'acik', x.data?.email ? 'adres var' : ''].join(' ')).join(' | ') || 'yok');
console.log('GONDERIM', g.hata || g.map(x => x.created_at).join(', ') || 'yok');
console.log('BITTI');
