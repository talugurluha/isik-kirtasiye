{
const $ = id => document.getElementById(id);
const TEL = '905536591164';
const wa = text => `https://wa.me/${TEL}?text=${encodeURIComponent(text)}`;

/* Kalemlerden güneş */
const renk = ['#d9261c','#1f3fd6','#148a4a','#e2570f','#7a2fb5','#0b8fa3','#d42a7b','#1c1409'];
$('rays').innerHTML = Array.from({length: 16}, (_, i) =>
  `<use href="#kalem" style="--c:${renk[i % 8]}" transform="rotate(${i * 22.5}) translate(0 ${i % 2 ? 34 : 0})"/>`).join('');

/* Menü */
const menu = $('menu'), menuBtn = $('menuBtn');
const setMenu = open => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Kapat' : 'Menü'; };
menuBtn.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

/* Açık / kapalı: Türkiye saatine göre, [açılış, kapanış] saatleri */
const SAATLER = {Sat: [9, 20], Sun: [10, 19]}, HAFTA_ICI = [8, 20];
const durum = () => {
  const simdi = secenek => new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/Istanbul', ...secenek}).format(new Date());
  const saat = +simdi({hour: '2-digit', hourCycle: 'h23'});
  const [acilis, kapanis] = SAATLER[simdi({weekday: 'short'})] || HAFTA_ICI;
  const acik = saat >= acilis && saat < kapanis;
  $('bugunSaat').textContent = `Bugün ${String(acilis).padStart(2, '0')}.00–${kapanis}.00`;
  $('status').textContent = acik ? 'Şu an açığız!' : 'Şu an kapalıyız';
  $('status').parentElement.classList.toggle('off', !acik);
};
durum(); setInterval(durum, 60000);

/* Okula dönüş duyurusu yalnızca 15 Ağustos – 30 Eylül arasında görünür */
const bugun = new Date(), gun = (bugun.getMonth() + 1) * 100 + bugun.getDate();
$('season').hidden = !(gun >= 815 && gun <= 930);
$('yil').textContent = bugun.getFullYear();

/* Hazır mesajlı WhatsApp bağlantıları */
document.querySelectorAll('[data-urun]').forEach(a => {
  a.dataset.wa = `Merhaba, vitrindeki "${a.dataset.urun}" için fiyat ve stok bilgisi alabilir miyim?`;
  const s = document.createElement('span'); s.textContent = a.dataset.urun; a.append(s);
});
document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* Çıktı siparişi */
const pf = $('printForm'), kopya = $('kopya');
const adet = () => Math.min(999, Math.max(1, parseInt(kopya.value, 10) || 1));
const printMsg = () => {
  const f = new FormData(pf), not = f.get('not').trim();
  const t = ['Merhaba, çıktı almak istiyorum.', '', `Baskı: ${f.get('renk')}, ${f.get('boy')}, ${f.get('yuz').toLocaleLowerCase('tr')}`];
  if (f.get('cilt') !== 'Yok') t.push(`Birleştirme: ${f.get('cilt')}`);
  if (f.get('tur')) t.push(`Belge: ${f.get('tur')}`);
  t.push(`Kopya: ${adet()}`);
  if (not) t.push(`Not: ${not}`);
  t.push('', 'Dosyamı bu sohbete ekliyorum.');
  $('printMsg').textContent = t.join('\n');
  $('printSend').href = wa(t.join('\n'));
};
pf.oninput = printMsg;
pf.onsubmit = e => e.preventDefault();
kopya.onchange = () => { kopya.value = adet(); printMsg(); };
pf.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { kopya.value = adet() + +b.dataset.step; kopya.value = adet(); printMsg(); });
printMsg();

/* İhtiyaç listesi: ürün adı ve adet, bu tarayıcıda hatırlanır */
const KEY = 'isik_liste';
let liste = [];
try {
  const k = JSON.parse(localStorage.getItem(KEY));
  if (Array.isArray(k)) liste = k.map(x => typeof x === 'string' ? {u: x, n: 1} : x).filter(x => x && typeof x.u === 'string' && x.n > 0);
} catch {}
const btns = [...document.querySelectorAll('#cats button')];
const varMi = u => liste.some(x => x.u === u);
const dugme = (yazi, etiket, is) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = yazi; b.setAttribute('aria-label', etiket); b.onclick = is; return b; };
const cizListe = () => {
  btns.forEach(b => b.setAttribute('aria-pressed', varMi(b.textContent)));
  $('listItems').replaceChildren(...liste.map(x => {
    const li = document.createElement('li'), ad = document.createElement('span'), n = document.createElement('b');
    ad.textContent = x.u; n.textContent = x.n;
    li.append(ad, dugme('−', `${x.u}: bir azalt`, () => adetle(x.u, -1)), n, dugme('+', `${x.u}: bir artır`, () => adetle(x.u, 1)));
    return li;
  }));
  $('listEmpty').hidden = liste.length > 0;
  $('listClear').hidden = !liste.length;
  $('listSend').style.display = liste.length ? '' : 'none';
  $('listSend').textContent = `${liste.length} ürün için fiyat sor`;
  $('listSend').href = wa(['Merhaba, şu ürünler için fiyat ve stok bilgisi alabilir miyim?', '', ...liste.map(x => `- ${x.n} adet ${x.u}`)].join('\n'));
  $('dockCount').textContent = liste.length; $('dockCount').hidden = !liste.length;
  try { localStorage.setItem(KEY, JSON.stringify(liste)); } catch {}
};
const adetle = (u, d) => {
  liste = liste.map(x => x.u === u ? {u, n: Math.min(999, x.n + d)} : x).filter(x => x.n > 0);
  const sira = [...document.querySelectorAll('#listItems button')].indexOf(document.activeElement);
  cizListe();
  if (sira >= 0) document.querySelectorAll('#listItems button')[sira]?.focus();
};
const degistir = u => { liste = varMi(u) ? liste.filter(x => x.u !== u) : [...liste, {u, n: 1}]; cizListe(); };
btns.forEach(b => { b.type = 'button'; b.onclick = () => degistir(b.textContent); });
$('addForm').onsubmit = e => { e.preventDefault(); const u = $('addItem').value.trim(); if (u && !varMi(u)) degistir(u); $('addItem').value = ''; };
$('listClear').onclick = () => { liste = []; cizListe(); };
cizListe();

/* Vitrin: ilk beş fotoğraf, gerisi istenince */
$('picsMore').onclick = () => { document.querySelector('.pics').classList.add('hepsi'); $('picsMore').hidden = true; document.querySelectorAll('.pics a')[5].focus(); };

const ana = $('icerik');
/* Menüde bulunulan bölümü işaretle */
const bolum = new IntersectionObserver(es => es.forEach(e => {
  if (ana.dataset.sayfa) return; // bölüm tek başına açıkken işareti sayfa geçişi koyar
  const a = menu.querySelector(`a[href="#${e.target.id}"]`);
  if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}), {rootMargin: '-45% 0px -54% 0px'});
const izle = () => { bolum.disconnect(); document.querySelectorAll('main section[id]').forEach(b => bolum.observe(b)); };

/* Bölümler ayrı sayfa gibi açılır: #cikti yalnızca o bölümü gösterir, adres boşsa ana sayfanın tamamı görünür */
const EK = {cikti: ['edevlet']}, BASLIK = document.title;
let anaYer = 0;
const goster = (odak, ilk) => {
  const hedef = location.hash.length > 1 && $(location.hash.slice(1)), sec = hedef && hedef.closest('main > section[id]');
  const id = sec ? sec.id : '';
  if (!ilk && id === (ana.dataset.sayfa || '') && hedef === sec) { if (odak) scrollTo({top: 0}); return; }
  const degis = () => {
    if (!id) delete ana.dataset.sayfa; else ana.dataset.sayfa = id;
    for (const b of ana.children) b.classList.toggle('goster', !!id && (b.id === id || !!EK[id]?.includes(b.id)));
    menu.querySelectorAll('[aria-current]').forEach(a => a.removeAttribute('aria-current'));
    const a = id && menu.querySelector(`a[href="#${id}"]`);
    if (a) a.setAttribute('aria-current', 'page');
    document.title = a ? `${a.textContent} | Işık Kırtasiyeci` : BASLIK;
    izle(); dispatchEvent(new Event('scroll'));
    scrollTo({top: id ? 0 : anaYer, behavior: 'instant'});
    if (id && hedef !== sec) hedef.scrollIntoView({behavior: 'instant', block: 'start'});
    if (odak && id) { const h = sec.querySelector('h2'); h.tabIndex = -1; h.focus({preventScroll: true}); }
  };
  if (ilk || !document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return degis();
  // Işık süpürmesi: sarı ışık soldan sağa geçer, geçtiği yerde yeni bölüm belirir
  const isin = document.createElement('div'); isin.className = 'isin';
  const g = document.startViewTransition(() => { degis(); document.querySelector('.isin')?.remove(); document.body.append(isin); });
  g.ready.catch(() => {}); g.finished.finally(() => isin.remove());
};
history.scrollRestoration = 'manual';
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.classList.contains('skip') || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  const h = a.getAttribute('href');
  if (h === '#') anaYer = 0; else if (!ana.dataset.sayfa) anaYer = scrollY;
  if (h !== (location.hash || '#')) history.pushState(null, '', h === '#' ? location.pathname + location.search : h);
  if (h === '#' && !ana.dataset.sayfa) scrollTo({top: 0}); else goster(true);
});
addEventListener('popstate', () => goster(false));
goster(false, true);
// Doğrudan #bölüm adresiyle gelince tarayıcı sayfayı kaydırmasın
addEventListener('load', () => { if (location.hash.slice(1) === ana.dataset.sayfa) scrollTo({top: 0, behavior: 'instant'}); });

/* Yorumlar */
const el = (t, x, c) => { const e = document.createElement(t); e.textContent = x; if (c) e.className = c; return e; };
const yorumlariGetir = async () => {
  try {
    const r = await fetch('/api/yorumlar');
    if (!r.ok) throw 0;
    const {yorumlar} = await r.json();
    const ort = yorumlar.reduce((t, y) => t + y.puan, 0) / yorumlar.length;
    $('revSum').textContent = yorumlar.length
      ? `${yorumlar.length} yorum, ortalama ${ort.toLocaleString('tr-TR', {maximumFractionDigits: 1})}/5`
      : 'Henüz yorum yok. Alışveriş yaptıysanız ilk yorumu siz yazın.';
    $('quotes').replaceChildren(...yorumlar.map(y => {
      const f = el('figure', ''), yildiz = el('p', '★'.repeat(y.puan) + '☆'.repeat(5 - y.puan), 'yildiz'), c = el('figcaption', '');
      yildiz.setAttribute('role', 'img'); yildiz.setAttribute('aria-label', `5 üzerinden ${y.puan} puan`);
      c.append(el('b', y.ad), new Date(y.tarih).toLocaleDateString('tr-TR', {day: 'numeric', month: 'long', year: 'numeric'}));
      f.append(yildiz, el('blockquote', y.yorum), c); return f;
    }));
  } catch { $('revSum').textContent = 'Yorumlar şu an yüklenemedi.'; }
};
yorumlariGetir();
$('revForm').onsubmit = async e => {
  e.preventDefault();
  $('rBtn').disabled = true; $('revMsg').textContent = 'Gönderiliyor…';
  try {
    const r = await fetch('/api/yorum-gonder', {method: 'POST', headers: {'content-type': 'application/json'},
      body: JSON.stringify({ad: $('rAd').value, puan: +$('rPuan').value, yorum: $('rYorum').value, website: $('rWeb').value})});
    const v = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(v.hata || (r.status === 429 ? 'Çok sık denediniz, bir dakika sonra tekrar gönderin.' : ''));
    // Dükkâna e-posta haberi; gitmese de yorum kaydedilmiştir
    if (!$('rWeb').value) fetch('/', {method: 'POST', keepalive: true, headers: {'content-type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({'form-name': 'yeni-yorum', subject: 'Sitede onay bekleyen yeni yorum (%{submissionId})', ad: $('rAd').value, puan: $('rPuan').value + '/5', yorum: $('rYorum').value, 'onay-sayfasi': location.origin + '/yonetim.html'}).toString()}).catch(() => {});
    $('revForm').reset(); $('revForm').parentElement.open = false;
    $('revMsg').textContent = 'Teşekkürler! Yorumunuz bize ulaştı, onaylanınca burada görünecek.';
  } catch (h) { $('revMsg').textContent = (h instanceof TypeError ? '' : h.message) || 'Yorum gönderilemedi. Yazdıklarınız duruyor, biraz sonra tekrar deneyin.'; }
  $('rBtn').disabled = false;
};
}

// Sayfa başındayken panel saydam, kaydırınca koyu zeminli olsun
{
  const top = document.querySelector('.top');
  const zemin = () => top.classList.toggle('basta', scrollY < 10 && !document.getElementById('icerik').dataset.sayfa);
  addEventListener('scroll', zemin, { passive: true });
  zemin();
}
