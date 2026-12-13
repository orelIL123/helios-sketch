/* HELIOS sketch — rendering + motion. Content lives in config.js. */
(function(){
'use strict';
var S = window.SITE;
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
var clamp = function(v,a,b){ return Math.min(b, Math.max(a, v)); };
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
var esc = function(s){ return String(s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); };
var ltr = function(t){ return esc(t).replace(/(\d[\d:–.]*(?:\s?₪)?)/g, '<bdi dir="ltr">$1</bdi>'); };
var wa = 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent('היי, אשמח לפרטים על הקולקציה');

/* ---------- contact links ---------- */
['hdrWa','heroWa','fWa','fab'].forEach(function(id){ var a = document.getElementById(id); if (a) a.href = wa; });
$('#igLink').textContent = '@' + S.instagram; $('#igLink').href = 'https://www.instagram.com/' + S.instagram + '/';
$('#igBtn').href = $('#igLink').href;
$('#fIg').textContent = '@' + S.instagram; ['fIg','fMail','fPhone'].forEach(function(id){ document.getElementById(id).setAttribute('dir','ltr'); }); $('#fIg').href = $('#igLink').href;
$('#fPhone').textContent = S.phone; $('#fPhone').href = 'tel:+972' + S.phone.replace(/\D/g,'').replace(/^0/,'');
$('#fMail').textContent = S.email; $('#fMail').href = 'mailto:' + S.email;
$('#fHours').innerHTML = ltr(S.hours); $('#fShip').innerHTML = ltr(S.shipping);
$('#yr').textContent = new Date().getFullYear();

/* ---------- hero floaters (front photos) ---------- */
$('#floaters').innerHTML = S.products.map(function(p){
  return '<div class="fc"><div class="fc-in"><img src="' + esc(p.front) + '" alt="" decoding="async"></div></div>';
}).join('');

/* ---------- marquee ---------- */
var words = ['HOUSE OF HELIOS'].concat(S.categories.map(function(c){ return c.name; })).concat(S.categories.map(function(c){ return c.en.toUpperCase(); }));
var run = words.map(function(w){ return '<span>' + esc(w) + '</span>'; }).join('');
$('#marquee').innerHTML = run + run + run + run;

/* ---------- products ---------- */
var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
var TURN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4h-4"/></svg>';
$('#shelf').innerHTML = S.products.map(function(p, i){
  var n = ('0' + (i+1)).slice(-2);
  return '<article class="pc rv" style="--d:' + (i*0.08) + 's" data-i="' + i + '">' +
    '<div class="pc-tilt"><div class="flip" tabindex="0" role="button" aria-label="הפוך את ' + esc(p.name) + '">' +
      '<div class="face front"><img src="' + esc(p.front) + '" alt="' + esc(p.name) + ' — מקדימה" loading="lazy" decoding="async"><span class="chip">קדימה</span><span class="turn">' + TURN + '</span></div>' +
      '<div class="face back"><img src="' + esc(p.back) + '" alt="' + esc(p.name) + ' — מאחור" loading="lazy" decoding="async"><span class="chip">אחורה</span><span class="turn">' + TURN + '</span></div>' +
    '</div></div>' +
    '<div class="pc-body"><div class="n">Nº ' + n + '</div><h3>' + esc(p.name) + '</h3><div class="meta">' + esc(p.color) + ' · ' + esc(p.note) + '</div>' +
    '<div class="row"><span class="price">' + (p.price ? '₪' + p.price : 'מחיר יעודכן') + '</span><button class="mini" data-zoom>הגדלה</button></div></div>' +
  '</article>';
}).join('');
$('#dots').innerHTML = S.products.map(function(){ return '<i></i>'; }).join('');

$$('.pc').forEach(function(card){
  var flip = $('.flip', card);
  var toggle = function(){ card.classList.toggle('flipped'); };
  flip.addEventListener('click', toggle);
  flip.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); } });
  $('[data-zoom]', card).addEventListener('click', function(){ openLb(+card.dataset.i, card.classList.contains('flipped') ? 'back' : 'front'); });
  if (fine && !reduce){ // subtle 3D tilt on desktop
    var t = $('.pc-tilt', card);
    card.addEventListener('pointermove', function(e){ var r = t.getBoundingClientRect(); var x = (e.clientX - r.left)/r.width - .5, y = (e.clientY - r.top)/r.height - .5; t.style.transform = 'rotateX(' + (-y*6) + 'deg) rotateY(' + (x*8) + 'deg)'; });
    card.addEventListener('pointerleave', function(){ t.style.transform = ''; });
  }
});
// mobile carousel dots
var shelf = $('#shelf'), dots = $$('#dots i');
function updDots(){
  var cards = $$('.pc'); var c = shelf.getBoundingClientRect(); var mid = c.left + c.width/2; var best = 0, bd = 1e9;
  cards.forEach(function(el, i){ var r = el.getBoundingClientRect(); var d = Math.abs(r.left + r.width/2 - mid); if (d < bd){ bd = d; best = i; } });
  dots.forEach(function(d, i){ d.classList.toggle('on', i === best); });
}
shelf.addEventListener('scroll', function(){ requestAnimationFrame(updDots); }, {passive:true}); updDots();
// hint: once, peek the back of the first card when the collection scrolls into view
var hinted = false;
new IntersectionObserver(function(en){ if (en[0].isIntersecting && !hinted){ hinted = true; if (reduce) return;
  var c = $('.pc'); setTimeout(function(){ c.classList.add('flipped'); setTimeout(function(){ c.classList.remove('flipped'); }, 1500); }, 1100); } }, {threshold:.55}).observe($('#shelf'));

/* ---------- categories & trust ---------- */
$('#catGrid').innerHTML = S.categories.map(function(c, i){
  return '<a class="cat rv" style="--d:' + (i*0.08) + 's" href="' + esc(c.url) + '" target="_blank" rel="noopener"><div class="num">0' + (i+1) + '</div>' +
    '<div class="go"><div><h3>' + esc(c.name) + '</h3><div class="en">' + esc(c.en) + '</div></div><span class="arrow">' + ARROW + '</span></div></a>';
}).join('');
var ICON = {
  truck:'<svg viewBox="0 0 24 24"><path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="16.5" cy="17.5" r="1.7"/></svg>',
  ret:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4h4"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  chat:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>'
};
$('#trust').innerHTML = [
  ['truck','משלוחים מהירים לכל הארץ', S.shipping],
  ['ret','מקבלים החזרות בכפוף לתקנון','לפי תקנון האתר'],
  ['lock','אתר מאובטח באמצעות SSL','תשלום מאובטח'],
  ['chat','איסוף עצמי בתיאום מראש','בוואטסאפ · ' + S.hours]
].map(function(t, i){ return '<div class="tr rv" style="--d:' + (i*0.08) + 's">' + ICON[t[0]] + '<b>' + esc(t[1]) + '</b><span>' + ltr(t[2]) + '</span></div>'; }).join('');

/* ---------- lightbox ---------- */
var lb = $('#lb'), cur = 0, side = 'front';
function paintLb(){
  var p = S.products[cur]; $('#lbImg').src = p[side]; $('#lbImg').alt = p.name; $('#lbName').textContent = p.name;
  $('#lbF').classList.toggle('on', side === 'front'); $('#lbB').classList.toggle('on', side === 'back');
}
function openLb(i, s){ cur = i; side = s; paintLb(); lb.hidden = false; document.body.style.overflow = 'hidden'; }
function closeLb(){ lb.hidden = true; document.body.style.overflow = ''; }
$('#lbX').onclick = closeLb; $('#lbF').onclick = function(){ side = 'front'; paintLb(); }; $('#lbB').onclick = function(){ side = 'back'; paintLb(); };
lb.addEventListener('click', function(e){ if (e.target === lb || e.target.classList.contains('lb-img')) closeLb(); });
document.addEventListener('keydown', function(e){ if (lb.hidden) return; if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ cur = (cur + (e.key === 'ArrowLeft' ? 1 : -1) + S.products.length) % S.products.length; paintLb(); } });

/* ---------- word-split headlines & scrub paragraphs ---------- */
var idx = 0;
function splitNode(node){
  Array.prototype.slice.call(node.childNodes).forEach(function(ch){
    if (ch.nodeType === 3){
      var frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(function(part){
        if (!part) return;
        if (/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(' ')); return; }
        var w = document.createElement('span'); w.className = 'w';
        var wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', idx++); wi.textContent = part;
        w.appendChild(wi); frag.appendChild(w);
      });
      ch.parentNode.replaceChild(frag, ch);
    } else if (ch.nodeType === 1){ splitNode(ch); }
  });
}
$$('[data-split]').forEach(function(h){ idx = 0; splitNode(h); if (h.closest('.hero')) h.style.setProperty('--d0', '.35s'); });
var scrub = $$('[data-words]').map(function(p){
  var ws = p.textContent.trim().split(/\s+/); p.innerHTML = ws.map(function(w){ return '<span class="sw">' + esc(w) + '</span>'; }).join(' ');
  return {el:p, ws:$$('.sw', p)};
});

/* ---------- reveal on scroll ---------- */
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
}, {threshold:.12, rootMargin:'0px 0px -6% 0px'});
$$('.rv,[data-split]').forEach(function(el){ io.observe(el); });

/* ---------- scroll-linked motion ---------- */
var hdr = $('#top'), fab = $('#fab'), reel = $('#reel'), frame = $('#reelFrame'), rvid = $('#reelVideo'), rtitle = $('.reel-title');
var floats = $$('.fc'), mx = 0, my = 0, ticking = false;
var speeds = [-0.06, 0.05, -0.03, 0.08];
function frameUpdate(){
  ticking = false;
  var y = window.scrollY, vh = window.innerHeight;
  hdr.classList.toggle('solid', y > 30);
  fab.classList.toggle('show', y > vh * 0.7);
  if (!reduce) floats.forEach(function(f, i){ f.style.setProperty('--py', (y * speeds[i % 4] * 1.4).toFixed(1) + 'px'); f.style.setProperty('--mx', (mx * (i%2 ? -1 : 1) * (6 + i*3)).toFixed(1) + 'px'); });
  scrub.forEach(function(s){
    var r = s.el.getBoundingClientRect(); var p = clamp((vh*0.82 - r.top) / (r.height + vh*0.3), 0, 1);
    var n = Math.round(p * s.ws.length * 1.08);
    s.ws.forEach(function(w, i){ w.classList.toggle('on', i < n); });
  });
  if (!reduce){
    var r2 = reel.getBoundingClientRect(); var p2 = clamp(-r2.top / (r2.height - vh), 0, 1);
    var k = clamp(p2 / 0.6, 0, 1); k = 1 - Math.pow(1 - k, 3);
    var narrow = window.innerWidth < 760;
    frame.style.setProperty('--cx', ((narrow ? 14 : 26) * (1 - k)).toFixed(2) + '%');
    frame.style.setProperty('--cy', ((narrow ? 24 : 18) * (1 - k)).toFixed(2) + '%');
    frame.style.setProperty('--cr', (28 * (1 - k)).toFixed(1) + 'px');
    frame.style.setProperty('--co', clamp((p2 - .55) / .3, 0, 1).toFixed(2));
    rtitle.style.opacity = (1 - clamp(k * 1.4, 0, 1)).toFixed(2);
  }
}
function req(){ if (!ticking){ ticking = true; requestAnimationFrame(frameUpdate); } }
window.addEventListener('scroll', req, {passive:true}); window.addEventListener('resize', req);
if (fine && !reduce) window.addEventListener('pointermove', function(e){ mx = e.clientX / window.innerWidth - .5; my = e.clientY / window.innerHeight - .5; req(); }, {passive:true});
new IntersectionObserver(function(en){ en.forEach(function(e){ if (e.isIntersecting){ var p = rvid.play(); if (p && p.catch) p.catch(function(){}); } else rvid.pause(); }); }, {threshold:.1}).observe(rvid);
frameUpdate();

/* ---------- magnetic buttons (desktop) ---------- */
if (fine && !reduce) $$('.btn').forEach(function(b){
  b.addEventListener('pointermove', function(e){ var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width/2)*0.18) + 'px,' + ((e.clientY - r.top - r.height/2)*0.3) + 'px)'; });
  b.addEventListener('pointerleave', function(){ b.style.transform = ''; });
});

/* ---------- start ---------- */
var started = false;
function start(){ if (started) return; started = true; document.body.classList.remove('is-loading'); document.body.classList.add('loaded'); }
var imgs = $$('.fc img'); var left = imgs.length;
var done = function(){ if (--left <= 0) setTimeout(start, 350); };
imgs.forEach(function(im){ if (im.complete) done(); else { im.addEventListener('load', done); im.addEventListener('error', done); } });
setTimeout(start, 2500);
})();
