/* Custom Offsets . The correct order to build a truck
   Loaded with <script defer> from <head>; everything runs on DOMContentLoaded. */
document.addEventListener('DOMContentLoaded', function () {
  "use strict";

  var el = function(id){ return document.getElementById(id); };

  // 1. MOBILE (menu toggle, touch, mobile-only behavior)
  // Below 1100px the nav links live in the burger drawer; it closes itself when the screen widens.

  /* ============ MOBILE NAV DRAWER (from the September build) ============ */
  var nav = document.querySelector('.nav'), burger = el('navBurger');
  var drawerLinks = [].slice.call(document.querySelectorAll('#navLinks a'));
  function setNav(open){
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger) {
    burger.addEventListener('click', function(){ setNav(!nav.classList.contains('is-open')); });
    drawerLinks.forEach(function(a){ a.addEventListener('click', function(){ setNav(false); }); });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); burger.focus(); }
    });
    document.addEventListener('click', function(e){
      if (nav.classList.contains('is-open') && !nav.contains(e.target)) setNav(false);
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function(m){ if (m.matches) setNav(false); });
  }


  /* ============ SWIPE ROWS (phone pass, 2026-12-29) ============
     Below 768px the video gallery and blog cards are one sideways row (CSS).
     This adds the "3 / 11" counter and progress bar under each row. */
  [['.ygrid', 'Video'], ['.bgrid', 'Article']].forEach(function(pair){
    var row = document.querySelector(pair[0]); if (!row) return;
    var cards = [].slice.call(row.children), n = cards.length;
    var c = document.createElement('div');
    c.className = 'swipe-count'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<span><b>1</b> / ' + n + '</span><span class="swipe-count__bar"><i></i></span><span>Swipe</span>';
    row.parentNode.insertBefore(c, row.nextSibling);
    var num = c.querySelector('b'), bar = c.querySelector('i'), raf = 0;
    function update(){
      raf = 0;
      var w = cards[0].getBoundingClientRect().width + 12;
      var i = Math.min(n - 1, Math.round(row.scrollLeft / w));
      if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) i = n - 1;
      num.textContent = i + 1;
      bar.style.setProperty('--p', ((i + 1) / n * 100) + '%');
    }
    row.addEventListener('scroll', function(){ if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    update();
  });

  // 2. SHARED

  /* ============ THE BUILD ORDER ============
     One step on screen, cycled with the arrows or the rail. All eleven sit in
     one grid cell so nothing reflows between them. With the script off the
     page keeps the no-js class and the steps simply stack and read. */
  document.documentElement.classList.remove('no-js');

  var stepEls  = [].slice.call(document.querySelectorAll('.step'));
  var railBtns = [].slice.call(document.querySelectorAll('.srail__b'));
  var stepper  = el('stepper'), sPrev = el('sPrev'), sNext = el('sNext'), sNow = el('sNow');
  var STEP = 0;

  var clips = [].slice.call(document.querySelectorAll('.clip'));
  function stopClips(){
    clips.forEach(function(c){
      var v = c.querySelector('video'), b = c.querySelector('.clip__play');
      if (v && !v.paused){ v.pause(); v.removeAttribute('controls'); }
      if (v && b) b.hidden = false;
    });
  }

  function showStep(i, focusRail){
    if (!stepEls.length || i < 0 || i >= stepEls.length) return;
    stopClips();
    STEP = i;
    stepEls.forEach(function(s, k){
      var on = k === i;
      s.classList.toggle('on', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      [].slice.call(s.querySelectorAll('a,button')).forEach(function(c){ c.tabIndex = on ? 0 : -1; });
    });
    railBtns.forEach(function(b, k){
      if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    sNow.textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
    sPrev.disabled = i === 0;
    sNext.disabled = i === stepEls.length - 1;
    if (focusRail && railBtns[i]) railBtns[i].focus();
  }

  if (stepper){
    railBtns.forEach(function(b){
      b.addEventListener('click', function(){ showStep(Number(b.getAttribute('data-go'))); });
    });
    sPrev.addEventListener('click', function(){ showStep(STEP - 1); });
    sNext.addEventListener('click', function(){ showStep(STEP + 1); });
    // left and right walk the run while the focus is anywhere in the control row
    stepper.addEventListener('keydown', function(e){
      if (e.key === 'ArrowRight'){ e.preventDefault(); showStep(Math.min(stepEls.length - 1, STEP + 1), true); }
      else if (e.key === 'ArrowLeft'){ e.preventDefault(); showStep(Math.max(0, STEP - 1), true); }
      else if (e.key === 'Home'){ e.preventDefault(); showStep(0, true); }
      else if (e.key === 'End'){ e.preventDefault(); showStep(stepEls.length - 1, true); }
    });
    showStep(0);
  }

  /* A clip starts on click and stops whatever else was running, including
     when you move to another step. Steps still waiting on footage carry a
     disabled button, so this is a no-op for them. */
  clips.forEach(function(clip){
    var btn = clip.querySelector('.clip__play');
    var vid = clip.querySelector('video');
    if (!btn || !vid) return;
    btn.disabled = false;
    btn.addEventListener('click', function(){
      stopClips();
      btn.hidden = true;
      vid.setAttribute('controls', '');
      vid.play();
    });
    vid.addEventListener('ended', function(){ btn.hidden = false; vid.removeAttribute('controls'); });
  });

  /* ============ FINANCING MODAL ============ */
  var finModal = el('finModal'), finOpen = el('finOpen'), lastFocus = null;
  function openFin(){
    lastFocus = document.activeElement;
    finModal.classList.add('on');
    finModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var x = finModal.querySelector('.modal__x');
    if (x) x.focus();
  }
  function closeFin(){
    finModal.classList.remove('on');
    finModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  if (finOpen) finOpen.addEventListener('click', openFin);
  [].slice.call(finModal.querySelectorAll('[data-close]')).forEach(function(n){
    n.addEventListener('click', closeFin);
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && finModal.classList.contains('on')) closeFin();
  });

  /* ============ PARTS CATEGORY TABS + PAGER (from the September build) ============ */
  var ptabs = [].slice.call(document.querySelectorAll('.ptab'));
  var pcards = [].slice.call(document.querySelectorAll('.pcard'));
  function matches(cat, c){
    var k = c.dataset.cat;
    if (cat === 'all') return true;
    if (cat === 'wt') return k === 'wt' || k === 'wheel' || k === 'tire';
    return k === cat;
  }
  var PER_PAGE = 6;
  var pgCat = 'all', pgPage = 0, pgPool = [];
  var pager = el('pager'), pgDots = el('pgDots');

  function drawPage(){
    var total = Math.max(1, Math.ceil(pgPool.length / PER_PAGE));
    if (pgPage > total - 1) pgPage = total - 1;
    if (pgPage < 0) pgPage = 0;
    var start = pgPage * PER_PAGE, end = start + PER_PAGE;
    // a short last page keeps its natural height: the height hold would otherwise stretch its lone card to fill the grid
    if (pgPool.slice(start, end).length < PER_PAGE) el('pgrid').style.minHeight = '';

    pcards.forEach(function(c){ c.style.display = 'none'; });
    pgPool.slice(start, end).forEach(function(c){ c.style.display = ''; c.classList.add('in'); });

    var single = total < 2;
    pager.hidden = single;
    el('pgPrev').hidden = single;
    el('pgNext').hidden = single;
    el('pgNow').textContent = pgPage + 1;
    el('pgTotal').textContent = total;
    el('pgCount').textContent = '. ' + pgPool.length + (pgPool.length === 1 ? ' part' : ' parts');
    el('pgPrev').disabled = pgPage === 0;
    // left arrow only shows once the shopper has paged forward; it keeps its space so the layout doesn't shift
    el('pgPrev').classList.toggle('is-off', pgPage === 0);
    // 821px and up: on page 1 the left column collapses so the cards sit flush with the heading and tabs
    el('pgPrev').parentNode.classList.toggle('is-first', pgPage === 0);
    el('pgNext').disabled = pgPage >= total - 1;
    // phones: the arrow that doesn't apply is removed (CSS) so the other fills the row
    el('pgPrev').parentNode.classList.toggle('is-last', pgPage >= total - 1);
    if (window.matchMedia('(max-width: 767px)').matches) {
      var fa = document.activeElement;
      if (fa === el('pgNext') && pgPage >= total - 1) el('pgPrev').focus();
      else if (fa === el('pgPrev') && pgPage === 0) el('pgNext').focus();
    }

    var dots = '';
    for (var i = 0; i < total; i++) {
      dots += '<button type="button" data-p="' + i + '" aria-current="' + (i === pgPage ? 'true' : 'false') +
              '" aria-label="Go to page ' + (i + 1) + '"></button>';
    }
    pgDots.innerHTML = dots;
  }

  function setCat(cat){
    pgCat = cat; pgPage = 0;
    el('pgrid').style.minHeight = '';
    pgPool = pcards.filter(function(c){ return matches(cat, c); });
    drawPage();
  }

  function pickTab(t){
    ptabs.forEach(function(x){
      x.setAttribute('aria-selected', x === t ? 'true' : 'false');
      x.tabIndex = x === t ? 0 : -1;
    });
    setCat(t.dataset.cat);
  }
  ptabs.forEach(function(t, i){
    t.addEventListener('click', function(){ pickTab(t); });
    t.addEventListener('keydown', function(e){
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % ptabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + ptabs.length) % ptabs.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = ptabs.length - 1;
      if (n !== null) { e.preventDefault(); pickTab(ptabs[n]); ptabs[n].focus(); }
    });
  });
  // paging keeps the page still: no scrolling, and between full pages the grid holds at least its current height
  // so the arrows and everything below stay put. A short last page, a category change or a resize releases it.
  function holdGrid(){
    var g = el('pgrid');
    g.style.minHeight = Math.max(g.offsetHeight, parseFloat(g.style.minHeight) || 0) + 'px';
  }
  window.addEventListener('resize', function(){ el('pgrid').style.minHeight = ''; });
  el('pgPrev').addEventListener('click', function(){
    holdGrid(); pgPage--; drawPage();
    if (pgPage === 0) el('pgNext').focus(); // the left arrow just went invisible, so hand focus to the right one
  });
  el('pgNext').addEventListener('click', function(){ holdGrid(); pgPage++; drawPage(); });
  pgDots.addEventListener('click', function(e){
    var b = e.target.closest('button[data-p]');
    if (b) { holdGrid(); pgPage = parseInt(b.dataset.p, 10); drawPage(); }
  });
  setCat('all');

  /* ============ FAQ ACCORDION ============ */
  var qbtns = [].slice.call(document.querySelectorAll('.q__btn'));
  qbtns.forEach(function(btn){
    var body = btn.nextElementSibling;
    btn.addEventListener('click', function(){
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      body.style.maxHeight = open ? '0px' : body.scrollHeight + 'px';
    });
  });
  window.addEventListener('resize', function(){
    qbtns.forEach(function(btn){
      if (btn.getAttribute('aria-expanded') === 'true') btn.nextElementSibling.style.maxHeight = btn.nextElementSibling.scrollHeight + 'px';
    });
  });

  /* ============ NAV AND JUMP SCROLLSPY + PROGRESS ============
     Shared: the nav links only show on desktop, but the jump band and the
     progress bar use the same scroll handler at every width. */
  var navLinks = [].slice.call(document.querySelectorAll('.nav__links a'));
  var jumpLinks = [].slice.call(document.querySelectorAll('.jump__in a'));
  var secs = navLinks.map(function(a){ return document.querySelector(a.getAttribute('href')); });
  var bar = el('progress');
  function onScroll(){
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    var mark = y + 140, best = -1;
    secs.forEach(function(sec, n){ if (sec && sec.offsetTop <= mark) best = n; });
    navLinks.forEach(function(a, n){
      a.classList.toggle('on', n === best);
      if (n === best) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    jumpLinks.forEach(function(a, n){ a.classList.toggle('on', n === best); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ============ TRUCK EXPLORER (prototype, 2026-12-28) ============
     One entry per build step, same order as #steps. x/y are SVG units (viewBox 1000 x 500):
     dot = hotspot, lx/ly = desktop label. Copy is read from the matching .step panel. */
  (function(){
    var stage = el('tpStage'); if (!stage) return;
    var TP = [  // x/y = dot on the photo, lx/ly = desktop label, r = spotlight radius (viewBox units). Placed on sierra-side.webp (2026-12-29)
      { x:862, y:304, lx:880, ly:470, r:50 }, // 01 trimming: front wheel-arch leading edge
      { x:822, y:371, lx:745, ly:470, r:74 }, // 02 wheels & tires: front wheel
      { x:657, y:201, lx:650, ly:34, r:50 }, // 03 monitor: dash, through the front window
      { x:134, y:352, lx:195, ly:470, r:36 }, // 04 exhaust: tip
      { x:830, y:233, lx:820, ly:34, r:58 }, // 05 intake: under the hood
      { x:920, y:246, lx:950, ly:34, r:40 }, // 06 lights: headlight
      { x:550, y:340, lx:610, ly:470, r:120 }, // 07 steps: rocker under the doors
      { x:230, y:206, lx:190, ly:34, r:140 }, // 08 tonneau cover: bed top
      { x:57, y:354, lx:62, ly:470, r:36 }, // 09 hitch
      { x:245, y:291, lx:325, ly:470, r:70 }, // 10 lift & spacers: rear wheel well
      { x:360, y:350, lx:470, ly:470, r:80 }  // 11 rock lights: underbody
    ];
    /* VIDEOS: one YouTube link per step, in build order. Paste the full link (watch?v=, youtu.be/ or shorts/ all work).
       Leave a line as '' to fall back to the step's own clip from the build-order section. */
    var TP_VIDEO = [
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 01 trimming        (placeholder: same video on every step for now)
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 02 wheels & tires
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 03 monitor
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 04 exhaust
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 05 intake
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 06 lights
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 07 steps
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 08 tonneau cover
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 09 hitch
      'https://www.youtube.com/watch?v=aPNH17aiNTk', // 10 lift & spacers
      'https://www.youtube.com/watch?v=aPNH17aiNTk'  // 11 rock lights
    ];
    function ytId(u){ var m = String(u || '').match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; }
    var steps = [].slice.call(document.querySelectorAll('#steps .step'));
    var zoom = el('tpZoom'), dotsBox = el('tpDots'), lblBox = el('tpLabels'), lines = el('tpLines');
    var parts = [].slice.call(stage.querySelectorAll('.tp-part'));
    var desk = window.matchMedia('(min-width: 1024px)'); // labels + lines from here up; below it, tap-to-zoom
    var NS = 'http://www.w3.org/2000/svg', cur = 0, zoomed = false, dots = [], lbls = [], leads = [];
    function name(i){ var k = steps[i].querySelector('.step__k').textContent; return k.split(' . ').pop().trim(); }
    function pad(n){ return (n < 10 ? '0' : '') + n; }
    TP.forEach(function(p, i){
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'tp__dot'; d.textContent = pad(i + 1);
      d.style.left = (p.x / 10) + '%'; d.style.top = (p.y / 5) + '%';
      d.setAttribute('aria-label', pad(i + 1) + ' ' + name(i));
      d.addEventListener('click', function(){ pick(i, true); });
      d.addEventListener('keydown', function(e){
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = Math.min(i + 1, TP.length - 1);
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = Math.max(i - 1, 0);
        if (n !== null) { e.preventDefault(); pick(n, true); dots[n].focus(); }
      });
      dotsBox.appendChild(d); dots.push(d);
      var l = document.createElement('span');
      l.className = 'tp__lbl'; l.innerHTML = '<b>' + pad(i + 1) + '</b>' + name(i);
      l.style.left = (p.lx / 10) + '%'; l.style.top = (p.ly / 5) + '%';
      l.addEventListener('click', function(){ pick(i, true); });
      lblBox.appendChild(l); lbls.push(l);
      var ln = document.createElementNS(NS, 'path');
      var ey = p.ly < 250 ? p.ly + 14 : p.ly - 14;
      ln.setAttribute('d', 'M' + p.x + ',' + p.y + ' L' + p.lx + ',' + ey);
      ln.setAttribute('class', 'tp-lead');
      lines.appendChild(ln); leads.push(ln);
    });
    function setZoom(on){
      zoomed = on && !desk.matches;
      var z = zoomed ? 2.2 : 1, p = TP[cur];
      var tx = 0, ty = 0;
      if (zoomed) {
        tx = Math.min(0, Math.max((1 - z) * 100, 50 - z * (p.x / 10)));
        ty = Math.min(0, Math.max((1 - z) * 100, 50 - z * (p.y / 5)));
      }
      zoom.style.transform = zoomed ? 'translate(' + tx + '%,' + ty + '%) scale(' + z + ')' : '';
      zoom.style.setProperty('--iz', (1 / z).toFixed(3));
      el('tpReset').hidden = !zoomed;
      el('tpHint').classList.toggle('off', zoomed);
    }
    function pick(i, user){
      cur = i;
      dots.forEach(function(d, n){ d.classList.toggle('on', n === i); d.setAttribute('aria-pressed', n === i ? 'true' : 'false'); });
      lbls.forEach(function(l, n){ l.classList.toggle('on', n === i); });
      leads.forEach(function(l, n){ l.classList.toggle('on', n === i); });
      parts.forEach(function(pt){ pt.classList.toggle('on', +pt.getAttribute('data-part') === i); });
      ['tpHole','tpRing'].forEach(function(id){ var c = el(id); if (!c) return; c.setAttribute('cx', TP[i].x); c.setAttribute('cy', TP[i].y); c.setAttribute('r', TP[i].r); });
      var s = steps[i];
      // clip: copy the step's own clip (placeholder today, footage once it's swapped in)
      var src = s.querySelector('.step__vis'), box = el('tpClip'), yt = ytId(TP_VIDEO[i]);
      [].forEach.call(box.querySelectorAll('video'), function(v){ v.pause(); });
      if (yt) {
        // click-to-play: only the thumbnail loads until someone presses play
        var lbl = 'Watch on the truck: part ' + pad(i + 1) + ', ' + name(i) + ', video';
        box.innerHTML = '<div class="clip tp__yt"><img class="tp__ytimg" src="https://i.ytimg.com/vi/' + yt + '/maxresdefault.jpg" alt="">' +
          '<span class="clip__tag">Part ' + pad(i + 1) + '</span>' +
          '<button class="clip__play" type="button" aria-label="' + lbl + '"><span class="clip__btn" aria-hidden="true"></span><span class="clip__lbl">Watch on the truck</span></button></div>';
        var c = box.firstChild;
        c.querySelector('.clip__play').addEventListener('click', function(){
          c.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0&playsinline=1" title="' + name(i) + ' video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
        });
      } else {
        box.innerHTML = src ? src.innerHTML.replace(/<!--[\s\S]*?-->/g, '') : '';
      }
      var cv = box.querySelector('video'), cb = box.querySelector('.clip__play');
      if (cv && cb) cb.addEventListener('click', function(){ cv.controls = true; cb.hidden = true; cv.play(); });
      // exact part: the product card tagged with this step
      var pc = document.querySelector('.pcard[data-step="' + (i + 1) + '"]');
      el('tpBuy').hidden = !pc; el('tpNoBuy').hidden = !!pc;
      if (pc) {
        var img = pc.querySelector('.pcard__img img'), a = pc.querySelector('.pcard__acts .a1');
        el('tpBuyImg').src = img ? img.getAttribute('src') : '';
        el('tpBuyBrand').textContent = pc.querySelector('.pcard__brand').textContent;
        el('tpBuyName').textContent = pc.querySelector('.pcard__t').textContent;
        el('tpBuyPrice').innerHTML = pc.querySelector('.pcard__price').innerHTML;
        el('tpBuyBtn').href = a ? a.href : '#';
        el('tpBuyBtn').setAttribute('aria-label', 'Buy ' + pc.querySelector('.pcard__t').textContent + ' (opens in a new tab)');
      }
      el('tpK').textContent = s.querySelector('.step__k').textContent.trim();
      el('tpH').innerHTML = s.querySelector('.step__h').innerHTML;
      el('tpP').innerHTML = [].map.call(s.querySelectorAll('.step__p'), function(p){ return '<p>' + p.innerHTML + '</p>'; }).join('');
      el('tpPrev').disabled = i === 0;
      el('tpNext').disabled = i === TP.length - 1;
      if (user) setZoom(true);
    }
    el('tpPrev').addEventListener('click', function(){ if (cur > 0) pick(cur - 1, true); });
    el('tpNext').addEventListener('click', function(){ if (cur < TP.length - 1) pick(cur + 1, true); });
    el('tpReset').addEventListener('click', function(){ setZoom(false); });
    desk.addEventListener('change', function(){ setZoom(false); });
    pick(0, false);
  })();

  /* ============ REVEAL ============ */
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -70px 0px', threshold: 0.05 });
    rv.forEach(function(n){ io.observe(n); });
  } else {
    rv.forEach(function(n){ n.classList.add('in'); });
  }

  // 3. TABLET / DESKTOP-only
  // None on this page: every behavior above runs at all widths.
});
