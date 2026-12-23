(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const song = $('#song');
  const movie = $('#cinema');
  const booth = $('#booth');
  const video = movie.querySelector('video');
  const language = $('#language');
  const scrapbook = $('#memories');
  const translatable = $$('[data-zh]').map(node => ({
    node, original: Array.from(node.childNodes), chinese: node.dataset.zh
  }));
  let chinese = true;
  const text = (en, zh) => chinese ? zh : en;

  const moments = [
    {
      title: ['Mangal Bazaar', '芒格尔集市'],
      caption: ['The view was pretty. I was looking at you. Obviously.', '那天风景真好看。可我当然一直在看你呀。'],
      images: ['us', 'rooftop'],
      alt: ['The two of us under a red umbrella', 'Temple rooftops in the sunshine'],
      source: 'mangal-bazaar', poster: 'bazaar'
    },
    {
      title: ['Look at us 😭', '看我们俩 😭'],
      caption: ['You do one little thing and there I go, grinning at my screen again.', '你随便做个小动作，我就又对着屏幕傻笑了。'],
      images: ['laughing', 'goofy'],
      alt: ['Both of us laughing', 'You pointing at me with a pout'],
      source: 'baby', poster: 'portrait'
    },
    {
      title: ['Right here.', '就在这里。'],
      caption: ['If I could step into one of these pictures right now, I’d pick the spot next to you.', '要是现在能走进照片里，我就坐到你身边。'],
      images: ['balcony', 'us'],
      alt: ['Sitting together at the railing', 'Smiling together on the rooftop'],
      source: 'our-days', poster: 'our-days'
    },
    {
      title: ['Favorite person', '我最喜欢的人'],
      caption: ['How am I supposed to act normal when my girlfriend looks like THAT? 😭', '我女朋友这么好看，你让我怎么装淡定啊？😭'],
      images: ['dance', 'laughing'],
      alt: ['You dancing by the mirror', 'Our big smiles'],
      source: 'favorite-person', poster: 'favorite-person'
    },
    {
      title: ['A little closer', '再靠近一点'],
      caption: ['Even with a screen between us, seeing you makes everything feel closer.', '就算隔着屏幕，看见你，心也像靠近了一点。'],
      images: ['call-memory', 'sleeping'],
      alt: ['A video call together on a tablet', 'You resting peacefully during a video call'],
      source: 'call-together', poster: 'call-together', landscape: true
    },
    {
      title: ['Sleepy calls', '困困的视频通话'],
      caption: ['One of my favorite little moments: you all cozy, me smiling at my screen.', '我最喜欢的小瞬间之一：你窝在被子里，我对着屏幕傻笑。'],
      images: ['sleeping', 'call-memory'],
      alt: ['You resting peacefully during a video call', 'A video call together on a tablet'],
      source: 'sleepy-call', poster: 'sleepy-call', landscape: true
    },
    {
      title: ['My baddieeee', '我的小辣妹'],
      caption: ['You in front of the mirror, stealing all my attention again. 😭', '你在镜子前一跳，我的注意力又全被你抢走了。😭'],
      images: ['dance', 'laughing'],
      alt: ['You dancing by the mirror', 'Our big smiles'],
      source: 'mirror-dance', poster: 'mirror-dance'
    }
  ];
  let page = 0;
  let wished = false;
  let cake = null;
  let jokeTimer;
  let noticeTimer;
  let soundtrackWanted = false;
  let mediaBusy = false;

  function showNotice(en, zh) {
    const notice = $('#notice');
    notice.textContent = text(en, zh);
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 4300);
  }

  function syncMusic() {
    const playing = !song.paused;
    document.body.classList.toggle('playing', playing);
    $('#music').setAttribute('aria-pressed', String(playing));
    $('#sound-label').textContent = playing ? text('Pause song', '暂停音乐') : text('Play song', '播放音乐');
    $('.sleeve-label').textContent = playing ? text('Pause our song', '暂停我们的歌') : text('Play our song', '播放我们的歌');
    $('.sleeve').setAttribute('aria-label', $('.sleeve-label').textContent);
  }

  async function playSong(requested = false) {
    if (!soundtrackWanted || mediaBusy || !song.paused) return;
    try {
      await song.play();
    } catch (error) {
      if (requested && error.name !== 'AbortError') {
        showNotice('Press Play song to try again.', '点击播放音乐，再试一次。');
      }
    }
    syncMusic();
  }

  function toggleSong() {
    soundtrackWanted = song.paused;
    if (soundtrackWanted) playSong(true);
    else song.pause();
    syncMusic();
  }

  $('#music').addEventListener('click', toggleSong);
  $('.sleeve').addEventListener('click', toggleSong);
  $('#encore').addEventListener('click', () => {
    song.currentTime = 0;
    soundtrackWanted = true;
    playSong(true);
    burst($('#encore'), 26);
  });
  song.addEventListener('playing', syncMusic);
  song.addEventListener('pause', syncMusic);
  song.volume = .56;
  syncMusic();

  // The instant photo has two faces and a shallow mouse-controlled tilt.
  const flip = $('#flip');
  const souvenir = $('.souvenir');
  const picture = $('.showpiece');
  function syncFlip() {
    const turned = flip.getAttribute('aria-pressed') === 'true';
    $('.front').setAttribute('aria-hidden', String(turned));
    $('.back').setAttribute('aria-hidden', String(!turned));
    flip.setAttribute('aria-label', turned ? text('See the lakeside portrait', '翻回湖边的合照') : text('See our real photo', '看看我们的照片'));
  }
  flip.addEventListener('click', () => {
    flip.setAttribute('aria-pressed', String(flip.getAttribute('aria-pressed') !== 'true'));
    syncFlip();
    burst(flip, 19);
  });
  picture.addEventListener('pointermove', event => {
    if (reducedMotion.matches || event.pointerType !== 'mouse') return;
    const rect = picture.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    souvenir.style.setProperty('--rx', -y * 11 + 'deg');
    souvenir.style.setProperty('--ry', x * 12 + 'deg');
  });
  picture.addEventListener('pointerleave', () => {
    souvenir.style.removeProperty('--rx');
    souvenir.style.removeProperty('--ry');
  });
  $('#open').addEventListener('click', event => burst(event.currentTarget, 33));

  // Two-page scrapbook, with page controls and direct access to each film.
  for (let i = 0; i < 8; i++) $('.binding').append(document.createElement('i'));
  const dots = moments.map((moment, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.addEventListener('click', () => showPage(index));
    $('.page-dots').append(dot);
    return dot;
  });

  function showPage(index, animate = true) {
    page = (index + moments.length) % moments.length;
    const moment = moments[page];
    const title = moment.title[Number(chinese)];
    $('#moment-title').textContent = title;
    $('#moment-copy').textContent = moment.caption[Number(chinese)];
    $('#video-title').textContent = title;
    $('#film').setAttribute('aria-label', text('Play video, ', '播放视频，') + title);
    $('#poster').src = 'media/' + moment.poster + '.jpg';
    $('#film').classList.toggle('landscape-poster', moment.landscape === true);
    [$('#snap'), $('#extra')].forEach((img, i) => {
      img.src = 'stills/' + moment.images[i] + '.jpg';
      img.alt = moment.alt[i];
    });
    $('.primary-photo').classList.toggle('wide-photo', ['balcony', 'call-memory', 'sleeping'].includes(moment.images[0]));
    $('.small-photo').classList.toggle('wide-photo', ['call-memory', 'sleeping'].includes(moment.images[1]));
    dots.forEach((dot, i) => {
      dot.setAttribute('aria-label', moments[i].title[Number(chinese)]);
      if (i === page) dot.setAttribute('aria-current', 'page');
      else dot.removeAttribute('aria-current');
    });
    if (animate && !reducedMotion.matches) {
      const book = $('.book');
      book.classList.remove('turning');
      void book.offsetWidth;
      book.classList.add('turning');
    }
  }

  $('#previous').addEventListener('click', () => showPage(page - 1));
  $('#next').addEventListener('click', () => showPage(page + 1));
  function setJoke(open) {
    $('#joke').setAttribute('aria-expanded', String(open));
    $('.note-lead').hidden = open;
    $('.note-punch').hidden = !open;
    $('.note-end').hidden = !open;
    clearTimeout(jokeTimer);
    if (open) {
      burst($('#joke'), 10);
      jokeTimer = setTimeout(() => setJoke(false), 5500);
    }
  }
  $('#joke').addEventListener('click', () => setJoke($('#joke').getAttribute('aria-expanded') !== 'true'));

  function balanceSound() {
    const audible = movie.open && !video.paused && !video.muted && video.volume > 0;
    if (audible === mediaBusy) return;
    mediaBusy = audible;
    if (audible) song.pause();
    else playSong();
  }

  $('#film').addEventListener('click', () => {
    const item = moments[page];
    video.poster = 'media/' + item.poster + '.jpg';
    video.src = 'media/' + item.source + '.mp4';
    video.muted = true;
    movie.classList.toggle('landscape', item.landscape === true);
    $('#listen-note').hidden = false;
    movie.showModal();
    video.play().catch(() => { /* Native controls remain available. */ });
  });
  video.addEventListener('volumechange', () => {
    $('#listen-note').hidden = !video.muted;
    balanceSound();
  });
  for (const name of ['playing', 'pause', 'ended', 'error']) video.addEventListener(name, balanceSound);
  $('#close').addEventListener('click', () => movie.close());
  $('#booth-button').addEventListener('click', () => booth.showModal());
  $('.close-booth').addEventListener('click', () => booth.close());
  for (const dialog of [movie, booth]) {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }
  movie.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    movie.classList.remove('landscape');
    balanceSound();
    $('#film').focus({ preventScroll: true });
  });

  const wishHeading = $('#wish-title');
  const wishParagraph = $('#wish-copy');
  const originalWish = [wishHeading.textContent, wishParagraph.textContent];
  function syncWish() {
    $('#wish').classList.toggle('wished', wished);
    $('#blow').hidden = wished;
    $('.made-wish').hidden = !wished;
    wishHeading.textContent = wished ? text('Wanna know mine?', '想知道我的愿望吗？') : text(originalWish[0], wishHeading.dataset.zh);
    wishParagraph.textContent = wished
      ? text('Next time, I want to be the one holding the cake while you blow out the candle. And yes, I’m putting frosting on your nose.', '下一次，我想亲手捧着蛋糕，看你吹灭蜡烛。对了，我还要在你鼻尖上抹一点奶油。')
      : text(originalWish[1], wishParagraph.dataset.zh);
  }
  function makeWish() {
    wished = !wished;
    const moveFocus = document.activeElement === $('#blow') || document.activeElement === $('#relight');
    if (wished) {
      cake?.blow();
      burst($('#cake'), 160);
    } else cake?.relight();
    syncWish();
    if (moveFocus) $(wished ? '.made-wish a' : '#blow').focus({preventScroll:true});
  }
  $('#blow').addEventListener('click', makeWish);
  $('#relight').addEventListener('click', makeWish);
  $('#cake').addEventListener('cakeclick', makeWish);
  function buildCake() {
    if (cake || !window.createWishCake) return;
    cake = window.createWishCake($('#cake'));
    if (wished) cake.blow();
  }
  if ('IntersectionObserver' in window) {
    const approaching = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        buildCake();
        approaching.disconnect();
      }
    }, {rootMargin:'100% 0px'});
    approaching.observe($('#wish'));
  } else buildCake();

  function setLanguage(next, preservePosition = true) {
    let visible;
    let before;
    if (preservePosition) {
      visible = activeSection();
      before = visible.getBoundingClientRect().top;
    }
    chinese = next;
    document.documentElement.lang = chinese ? 'zh-CN' : 'en';
    document.title = text('Happy birthday, my baby ♡', '生日快乐，我的宝贝 ♡');
    language.textContent = text('中文', 'EN');
    language.lang = text('zh-CN', 'en');
    language.setAttribute('aria-label', text('切换到中文', 'Read in English'));
    for (const part of translatable) {
      if (chinese) part.node.textContent = part.chinese;
      else part.node.replaceChildren(...part.original);
    }
    $('nav').setAttribute('aria-label', text('Chapters', '章节'));
    $('.pages').setAttribute('aria-label', text('Album pages', '回忆册页面'));
    $('#close').setAttribute('aria-label', text('Close video', '关闭视频'));
    $('.close-booth').setAttribute('aria-label', text('Close photo booth', '关闭大头贴'));
    syncMusic();
    syncFlip();
    showPage(page, false);
    syncWish();
    if (visible) window.scrollBy({top:visible.getBoundingClientRect().top - before, behavior:'instant'});
  }
  language.addEventListener('click', () => setLanguage(!chinese));

  // Scrolling and keyboard navigation leave normal browser scrolling intact.
  const sections = $$('main > section');
  const links = $$('nav a');
  function activeSection() {
    return sections.filter(section => section.getBoundingClientRect().top < innerHeight * .46).pop() || sections[0];
  }
  let scrolling = false;
  function syncPosition() {
    const current = activeSection();
    const length = document.documentElement.scrollHeight - innerHeight;
    const fraction = Math.max(0, Math.min(1, scrollY / Math.max(1, length)));
    document.body.classList.toggle('scrolled', scrollY > 18);
    $('.topbar').style.setProperty('--read', fraction);
    for (const link of links) {
      if (link.hash === '#' + current.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    scrolling = false;
  }
  function schedulePosition() {
    if (scrolling) return;
    scrolling = true;
    requestAnimationFrame(syncPosition);
  }
  window.addEventListener('scroll', schedulePosition, {passive:true});
  window.addEventListener('resize', schedulePosition);
  syncPosition();
  document.addEventListener('keydown', event => {
    if (movie.open || booth.open || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (event.key === 'Escape') setJoke(false);
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      if (activeSection() === scrapbook || scrapbook.contains(event.target)) {
        event.preventDefault();
        showPage(page + (event.key === 'ArrowRight' ? 1 : -1));
      }
    }
  });
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('waiting');
          reveal.unobserve(entry.target);
        }
      }
    }, { rootMargin:'0px 0px 2% 0px' });
    for (const item of $$('.exhibit')) {
      if (item.getBoundingClientRect().top >= innerHeight) {
        item.classList.add('waiting');
        reveal.observe(item);
      }
    }
  }

  // A few tiny ink marks follow the mouse, then dissolve.
  let lastMark = 0;
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches || movie.open || booth.open || !Element.prototype.animate) return;
    if (event.timeStamp - lastMark < 110) return;
    lastMark = event.timeStamp;
    const spot = document.createElement('span');
    spot.setAttribute('aria-hidden', 'true');
    spot.className = 'trail';
    spot.style.left = event.clientX + 11 + 'px';
    spot.style.top = event.clientY + 15 + 'px';
    spot.style.fontSize = (8 + Math.random() * 6) + 'px';
    spot.style.color = Math.random() > .55 ? '#da3655' : '#f99798';
    spot.append($(Math.random() > .6 ? '.heart-sketch' : '.twinkle').cloneNode(true));
    spot.firstChild.removeAttribute('class');
    document.body.append(spot);
    const trace = spot.animate([
      {opacity:.75,transform:'translateY(0) rotate(8deg) scale(.98)'},
      {opacity:0,transform:'translateY(-26px) rotate(-32deg) scale(.35)'}
    ], {duration:670,easing:'ease-out'});
    trace.onfinish = () => spot.remove();
  });

  const canvas = $('#confetti');
  const paint = canvas.getContext('2d');
  const colors = ['#ca2246','#ffd064','#ff8ba1','#fef3ed','#ef5661','#be546e'];
  let pieces = [];
  let frame = 0;
  function burst(target, count) {
    if (!paint || reducedMotion.matches) return;
    const screen = target.getBoundingClientRect();
    const large = count > 60;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    paint.setTransform(dpr,0,0,dpr,0,0);
    for (let i = 0; i < count; i++) {
      pieces.push({
        x:screen.left + screen.width * .5, y:screen.top + screen.height * (large ? .25 : .5),
        vx:(Math.random() - .55) * (large ? 1250 : 440),
        vy:-(.35 + Math.random()) * (large ? 660 : 260),
        gravity:large ? 880 : 620, life:large ? 2.4 : 1.05, birth:performance.now(),
        turn:Math.random() * 7 - 3.5, size:3 + Math.random() * (large ? 6 : 3),
        color:colors[i % colors.length], heart:i % 4 === 0
      });
    }
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    paint.clearRect(0,0,innerWidth,innerHeight);
    pieces = pieces.filter(piece => {
      const t = Math.max(0,now - piece.birth) / 1000;
      const y = piece.y + piece.vy*t + .5*piece.gravity*t*t;
      if (t > piece.life || y > innerHeight + 20) return false;
      paint.save();
      paint.translate(piece.x + piece.vx*t, y);
      paint.rotate(piece.turn*t);
      paint.globalAlpha = Math.min(1, (piece.life - t)*3);
      paint.fillStyle = piece.color;
      const s = piece.size;
      if (piece.heart) {
        paint.beginPath();
        paint.moveTo(0, s);
        paint.bezierCurveTo(-2*s, -.2*s, -.8*s, -1.6*s, 0, -.6*s);
        paint.bezierCurveTo(.8*s, -1.6*s, 2*s, -.2*s, 0, s);
        paint.fill();
      } else paint.fillRect(-s/2,-s/3,s*Math.cos(t*10),s*1.6);
      paint.restore();
      return true;
    });
    frame = pieces.length ? requestAnimationFrame(draw) : 0;
  }

  setLanguage(true, false);
})();
