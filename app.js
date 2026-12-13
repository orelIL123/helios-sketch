/* HELIOS sketch — rendering + motion. Content lives in config.js, the rail in rail.js. */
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
var waLink = function(msg){ return 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(msg); };
var wa = waLink('Hi, I’d like more details about the collection');
var no = function(i){ return '<bdi dir="ltr">Nº ' + ('0' + (i+1)).slice(-2) + '</bdi>'; };
var priceTxt = function(p){ return p.price ? '₪' + p.price : 'Price coming soon'; };

/* ---------- contact links ---------- */
['hdrWa','fWa','fab'].forEach(function(id){ var a = document.getElementById(id); if (a) a.href = wa; });
var ig = 'https://www.instagram.com/' + S.instagram + '/';
$('#igLink').textContent = '@' + S.instagram; $('#igLink').href = ig; $('#igBtn').href = ig;
$('#fIg').textContent = '@' + S.instagram; $('#fIg').href = ig;
$('#fPhone').textContent = S.phone; $('#fPhone').href = 'tel:+972' + S.phone.replace(/\D/g,'').replace(/^0/,'');
$('#fMail').textContent = S.email; $('#fMail').href = 'mailto:' + S.email;
['fIg','fMail','fPhone'].forEach(function(id){ document.getElementById(id).setAttribute('dir','ltr'); });
$('#fHours').innerHTML = ltr(S.hours); $('#fShip').innerHTML = ltr(S.shipping);
$('#yr').textContent = new Date().getFullYear();

/* ---------- marquee ---------- */
var words = ['HOUSE OF HELIOS'].concat(S.categories.map(function(c){ return c.name; })).concat(['MEN’S FASHION']);
var run = words.map(function(w){ return '<span>' + esc(w) + '</span>'; }).join('');
$('#marquee').innerHTML = run + run + run + run;

/* ---------- product sheet (opens from the rail and the cards) ---------- */
var sheet = $('#sheet'), cur = 0, side = 'front';
function paintSheet(){
  var p = S.products[cur], img = $('#sheetImg');
  img.classList.add('swap');
  setTimeout(function(){
    window.HeliosFallback(img, side === 'front' ? p.frontPhoto : p.backPhoto);
    img.src = p[side]; img.alt = p.name + (side === 'front' ? ' — front' : ' — back');
    window.HeliosFit(img, { top:'center', maxW:.84, maxH:.86, ratio:1.25 });
    img.classList.remove('swap');
  }, 160);
  $('#sheetNo').innerHTML = no(cur) + ' · HOUSE OF HELIOS';
  $('#sheetName').textContent = p.name; $('#sheetMeta').textContent = p.color + ' · ' + p.note;
  $('#sheetPrice').textContent = priceTxt(p);
  $('#sheetWa').href = waLink('Hi, I’d like more details about the ' + p.name + ' (' + p.color + ')');
  $('#sheetF').classList.toggle('on', side === 'front'); $('#sheetB').classList.toggle('on', side === 'back');
}
function openSheet(i, s){ cur = i; side = s || 'front'; paintSheet(); sheet.hidden = false; document.body.style.overflow = 'hidden'; requestAnimationFrame(function(){ sheet.classList.add('open'); }); }
function closeSheet(){ sheet.classList.remove('open'); setTimeout(function(){ sheet.hidden = true; document.body.style.overflow = ''; }, 350); }
$('#sheetX').onclick = closeSheet;
$('#sheetF').onclick = function(){ side = 'front'; paintSheet(); };
$('#sheetB').onclick = function(){ side = 'back'; paintSheet(); };
sheet.addEventListener('click', function(e){ if (e.target === sheet) closeSheet(); });
document.addEventListener('keydown', function(e){ if (sheet.hidden) return; if (e.key === 'Escape') closeSheet();
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ cur = (cur + (e.key === 'ArrowLeft' ? 1 : -1) + S.products.length) % S.products.length; paintSheet(); } });

/* ---------- hero rail ---------- */
var dotsEl = $('#railDots');
dotsEl.innerHTML = S.products.map(function(p, i){ return '<button aria-label="' + esc(p.name) + '"></button>'; }).join('');
var railDots = $$('button', dotsEl), capKey = '';
function caption(i, face){
  var p = S.products[i], key = i + ':' + face;
  railDots.forEach(function(d, j){ d.classList.toggle('on', j === i); });
  if (key === capKey) return; capKey = key;
  var cap = $('#cap');
  cap.classList.remove('in');
  setTimeout(function(){
    cap.innerHTML = '<div class="cap-no">' + no(i) + ' <i>✦</i> ' + (face ? 'Back' : 'Front') + '</div><h3>' + esc(p.name) + '</h3><p>' + esc(p.color) + ' · <span class="cap-price">' + priceTxt(p) + '</span></p>';
    cap.classList.add('in');
  }, 140);
}
var rail = window.HeliosRail($('#railWrap'), S.products, {
  hanger: S.rail.hanger, finish: S.rail.finish,
  onActive: caption,
  onOpen: function(i){ openSheet(i, 'front'); }
});
$('#railPrev').onclick = function(){ rail.step(-1); };
$('#railNext').onclick = function(){ rail.step(1); };
railDots.forEach(function(d, i){ d.onclick = function(){ rail.goToProduct(i); }; });

/* ---------- product cards ---------- */
var TURN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4h-4"/></svg>';
$('#shelf').innerHTML = S.products.map(function(p, i){
  return '<article class="pc rv" style="--d:' + (i*0.08) + 's" data-i="' + i + '">' +
    '<div class="pc-tilt"><div class="flip" tabindex="0" role="button" aria-label="Turn around: ' + esc(p.name) + '">' +
      '<div class="face front"><div class="studio"><img alt="' + esc(p.name) + ' — front" decoding="async"></div><span class="chip">Front</span><span class="big-no">' + ('0' + (i+1)).slice(-2) + '</span><span class="turn">' + TURN + '</span></div>' +
      '<div class="face back"><div class="studio"><img alt="' + esc(p.name) + ' — back" decoding="async" loading="lazy"></div><span class="chip">Back</span><span class="big-no">' + ('0' + (i+1)).slice(-2) + '</span><span class="turn">' + TURN + '</span></div>' +
    '</div></div>' +
    '<div class="pc-body"><div class="n">' + no(i) + '</div><h3>' + esc(p.name) + '</h3><div class="meta">' + esc(p.color) + ' · ' + esc(p.note) + '</div>' +
    '<div class="row"><span class="price">' + priceTxt(p) + '</span><button class="mini" data-zoom>View</button></div></div>' +
  '</article>';
}).join('');
$$('.pc').forEach(function(card){
  var i = +card.dataset.i, p = S.products[i], imgs = $$('img', card);
  window.HeliosFallback(imgs[0], p.frontPhoto); window.HeliosFallback(imgs[1], p.backPhoto);
  imgs[0].src = p.front; imgs[1].src = p.back;
  imgs.forEach(function(im){ window.HeliosFit(im, { top:'center', maxW:.8, maxH:.82, ratio:1.25 }); var st=im.parentNode; var fl=document.createElement('span'); fl.className='floor'; fl.setAttribute('aria-hidden','true'); st.insertBefore(fl, im); var set=function(){ var b=parseFloat(im.style.getPropertyValue('--gbot')); if (b) fl.style.top = (b*100 - 3).toFixed(2) + '%'; }; im.addEventListener('load', function(){ setTimeout(set, 0); }); setTimeout(set, 300); });
  var flip = $('.flip', card), toggle = function(){ card.classList.toggle('flipped'); };
  flip.addEventListener('click', toggle);
  flip.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); } });
  $('[data-zoom]', card).addEventListener('click', function(){ openSheet(i, card.classList.contains('flipped') ? 'back' : 'front'); });
  if (fine && !reduce){
    var t = $('.pc-tilt', card);
    card.addEventListener('pointermove', function(e){ var r = t.getBoundingClientRect(); var x = (e.clientX - r.left)/r.width - .5, y = (e.clientY - r.top)/r.height - .5; t.style.transform = 'rotateX(' + (-y*5) + 'deg) rotateY(' + (x*7) + 'deg)'; });
    card.addEventListener('pointerleave', function(){ t.style.transform = ''; });
  }
});
$('#dots').innerHTML = S.products.map(function(){ return '<i></i>'; }).join('');
var shelf = $('#shelf'), dots = $$('#dots i');
function updDots(){
  var c = shelf.getBoundingClientRect(), mid = c.left + c.width/2, best = 0, bd = 1e9;
  $$('.pc').forEach(function(el, i){ var r = el.getBoundingClientRect(); var d = Math.abs(r.left + r.width/2 - mid); if (d < bd){ bd = d; best = i; } });
  dots.forEach(function(d, i){ d.classList.toggle('on', i === best); });
}
shelf.addEventListener('scroll', function(){ requestAnimationFrame(updDots); }, {passive:true}); updDots();
var hinted = false;
new IntersectionObserver(function(en){ if (en[0].isIntersecting && !hinted){ hinted = true; if (reduce) return;
  var c = $('.pc'); setTimeout(function(){ c.classList.add('flipped'); setTimeout(function(){ c.classList.remove('flipped'); }, 1500); }, 1100); } }, {threshold:.5}).observe(shelf);

/* ---------- categories & trust ---------- */
var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
$('#catGrid').innerHTML = S.categories.map(function(c, i){
  return '<a class="cat rv" style="--d:' + (i*0.08) + 's" href="' + esc(c.url) + '" target="_blank" rel="noopener"><div class="num">0' + (i+1) + '</div>' +
    '<div class="go"><div><h3>' + esc(c.name) + '</h3><div class="en">EXPLORE</div></div><span class="arrow">' + ARROW + '</span></div></a>';
}).join('');
var ICON = {
  truck:'<svg viewBox="0 0 24 24"><path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="16.5" cy="17.5" r="1.7"/></svg>',
  ret:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4h4"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  chat:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>'
};
$('#trust').innerHTML = [
  ['truck','Fast delivery across Israel', S.shipping],
  ['ret','Returns accepted, subject to the terms','As stated in the site terms'],
  ['lock','Site secured with SSL','Secure payment'],
  ['chat','Self-pickup by prior arrangement','On WhatsApp · ' + S.hours]
].map(function(t, i){ return '<div class="tr rv" style="--d:' + (i*0.08) + 's">' + ICON[t[0]] + '<b>' + esc(t[1]) + '</b><span>' + ltr(t[2]) + '</span></div>'; }).join('');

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
$$('[data-split]').forEach(function(h){ idx = 0; splitNode(h); if (h.closest('.hero')) h.style.setProperty('--d0', '.25s'); });
var scrub = $$('[data-words]').map(function(p){
  var ws = p.textContent.trim().split(/\s+/); p.innerHTML = ws.map(function(w){ return '<span class="sw">' + esc(w) + '</span>'; }).join(' ');
  return {el:p, ws:$$('.sw', p)};
});

/* ---------- reveal on scroll ---------- */
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
}, {threshold:.12, rootMargin:'0px 0px -6% 0px'});

/* ---------- scroll-linked motion ---------- */
var hdr = $('#top'), fab = $('#fab'), reel = $('#reel'), frame = $('#reelFrame'), rvid = $('#reelVideo'), rtitle = $('.reel-title'), hero = $('#hero'), heroBg = $('.hero-bg');
var ticking = false;
function frameUpdate(){
  ticking = false;
  var y = window.scrollY, vh = window.innerHeight;
  hdr.classList.toggle('solid', y > hero.offsetHeight - 70);
  hdr.classList.toggle('scrolled', y > 30);
  fab.classList.toggle('show', y > vh * 0.6);
  if (!reduce && y < vh * 1.5) heroBg.style.transform = 'translate3d(0,' + (y * 0.25).toFixed(1) + 'px,0)';
  scrub.forEach(function(s){
    var r = s.el.getBoundingClientRect(); var p = clamp((vh*0.82 - r.top) / (r.height + vh*0.3), 0, 1);
    var n = Math.round(p * s.ws.length * 1.08);
    s.ws.forEach(function(w, i){ w.classList.toggle('on', i < n); });
  });
  if (!reduce){
    var r2 = reel.getBoundingClientRect(); var p2 = clamp(-r2.top / (r2.height - vh), 0, 1);
    var k = clamp(p2 / 0.6, 0, 1); k = 1 - Math.pow(1 - k, 3);
    var narrow = window.innerWidth < 760;
    frame.style.setProperty('--cx', ((narrow ? 14 : 28) * (1 - k)).toFixed(2) + '%');
    frame.style.setProperty('--cy', ((narrow ? 24 : 18) * (1 - k)).toFixed(2) + '%');
    frame.style.setProperty('--cr', (28 * (1 - k)).toFixed(1) + 'px');
    frame.style.setProperty('--co', clamp((p2 - .55) / .3, 0, 1).toFixed(2));
    rtitle.style.opacity = (1 - clamp(k * 1.4, 0, 1)).toFixed(2);
  }
}
function req(){ if (!ticking){ ticking = true; requestAnimationFrame(frameUpdate); } }
window.addEventListener('scroll', req, {passive:true}); window.addEventListener('resize', req);
new IntersectionObserver(function(en){ en.forEach(function(e){ if (e.isIntersecting){ var p = rvid.play(); if (p && p.catch) p.catch(function(){}); } else rvid.pause(); }); }, {threshold:.1}).observe(rvid);
frameUpdate();

/* ---------- magnetic buttons (desktop) ---------- */
if (fine && !reduce) $$('.btn,.pill').forEach(function(b){
  b.addEventListener('pointermove', function(e){ var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width/2)*0.18) + 'px,' + ((e.clientY - r.top - r.height/2)*0.3) + 'px)'; });
  b.addEventListener('pointerleave', function(){ b.style.transform = ''; });
});

/* ---------- start: curtain lifts, then everything reveals ---------- */
var started = false;
function start(){
  if (started) return; started = true;
  document.body.classList.remove('is-loading'); document.body.classList.add('loaded');
  setTimeout(function(){ $$('.rv,[data-split]').forEach(function(el){ io.observe(el); }); rail.start(); }, 450);
}
var imgs = $$('#railWrap .g3d-face[data-face="0"] img').slice(0, 4), left = imgs.length;
var done = function(){ if (--left <= 0) setTimeout(start, 300); };
imgs.forEach(function(im){ if (im.complete) done(); else { im.addEventListener('load', done, {once:true}); im.addEventListener('error', done, {once:true}); } });
setTimeout(start, 2600);
})();
