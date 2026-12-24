/* Netlify ayarlarını okur; hiçbir şeyi değiştirmez, şifre değerlerini yazdırmaz */
import {execSync} from 'node:child_process';
const api = (yol, veri) => {
  const s = execSync(`npx --yes netlify-cli api ${yol} --data "${JSON.stringify(veri).replace(/"/g, '\\"')}"`, {encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe']});
  return JSON.parse(s.slice(s.search(/[\[{]/)));
};
try {
  const x = api('listSites', {name: 'isikkirtasiyetr', filter: 'all'}).find(s => s.name === 'isikkirtasiyetr');
  if (!x) throw new Error('Site bu hesapta bulunamadi');
  console.log('SITE', x.id, x.ssl_url, 'repo:', x.build_settings?.repo_url || 'yok');
  console.log('YAYINDAKI', x.published_deploy?.id, x.published_deploy?.published_at);
  console.log('FORM', JSON.stringify(x.processing_settings));
  const e = api('getEnvVars', {account_id: x.account_id || x.account_slug, site_id: x.id});
  console.log('DEGISKENLER', e.map(v => v.key + ' [' + (v.scopes || []).join(',') + ']').join(' | ') || 'yok');
} catch (h) { console.log('HATA', String(h.stderr || h.message).slice(0, 400)); }
console.log('BITTI');
