/* =========================================================
   R 통계 수업 — 슬라이드 엔진 (Lecture_Dashboard 기반)
   데이터: assets/data/*.js (window.COURSE, window.LESSONS)
   ========================================================= */
(function () {
  'use strict';

  var LESSONS = window.LESSONS || [];
  var COURSE = window.COURSE || { title: 'R 수업', parts: [] };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  function rng(seed) { // 재현 가능한 난수
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function dateOf(n) { var r = (COURSE.schedule || []).find(function (x) { return x[3] === n; }); return r ? r[1] + '(' + r[2] + ')' : ''; }
  function weekOf(n) { var r = (COURSE.schedule || []).find(function (x) { return x[3] === n; }); return r ? r[0] : 0; }
  function nextClass() { // 오늘 또는 그 이후 첫 수업 (학기 시작 2주 전부터 학기 끝까지)
    if (!COURSE.year || !COURSE.schedule) return null;
    var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var rows = COURSE.schedule.filter(function (r) { return typeof r[3] === 'number'; });
    var first = rows[0][1].split('/'), start = new Date(COURSE.year, first[0] - 1, first[1] - 14);
    if (today < start) return null;
    for (var i = 0; i < rows.length; i++) { var d = rows[i][1].split('/'); if (new Date(COURSE.year, d[0] - 1, d[1]) >= today) return rows[i]; }
    return null;
  }
  function partOf(id) { return (COURSE.parts || []).find(function (p) { return p.id === id; }) || {}; }

  /* =========================================================
     위젯
     ========================================================= */
  var W = {};

  /* --- 객관식 퀴즈 --- */
  /* 해설이 화면 아래에 가려지면 보이는 곳까지 밀어 올림 */
  function reveal(e) { if (e && !e.hidden) e.scrollIntoView({ block: 'nearest' }); }

  W.quiz = function (w) {
    var box = el('div', 'w w-quiz');
    box.innerHTML = (w.q ? '<p class="q">Q. ' + w.q + '</p>' : '') +
      '<div class="opts" data-tap="' + (w.tap || '보기 고르기') + '">' +
      w.options.map(function (o, i) {
        return '<button class="opt" type="button" data-i="' + i + '"><span class="ol">' + 'ABCDE'[i] + '</span><span>' + o + '</span></button>';
      }).join('') + '</div><div class="fb" hidden></div>';
    var fb = box.querySelector('.fb');
    qsa('.opt', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var ok = +b.dataset.i === w.answer;
        qsa('.opt', box).forEach(function (x) { x.classList.remove('right', 'wrong'); });
        b.classList.add(ok ? 'right' : 'wrong');
        fb.hidden = false;
        fb.className = 'fb ' + (ok ? 'ok' : 'no');
        fb.innerHTML = ok ? '⭕ <b>정답!</b> ' + (w.explain || '') : '❌ <b>다시 생각해 볼까요?</b> ' + (w.hint || '다른 보기를 눌러 보세요.');
        reveal(fb);
      });
    });
    return box;
  };

  /* --- OX 퀴즈 --- */
  W.ox = function (w) {
    var box = el('div', 'w w-ox');
    if (w.title) box.appendChild(el('div', 'w-title', w.title));
    w.items.forEach(function (it, i) {
      var row = el('div', 'ox-row');
      if (i === 0) row.setAttribute('data-tap', w.tap || 'O / X 누르기');
      row.innerHTML = '<p>' + it.q + '</p><div class="ox-btns"><button type="button" class="ox o" data-v="O" aria-label="O">O</button><button type="button" class="ox x" data-v="X" aria-label="X">X</button></div><div class="ox-fb" hidden></div>';
      var fb = row.querySelector('.ox-fb');
      qsa('.ox', row).forEach(function (b) {
        b.addEventListener('click', function () {
          var ok = b.dataset.v === it.a;
          qsa('.ox', row).forEach(function (x) { x.classList.remove('right', 'wrong'); });
          b.classList.add(ok ? 'right' : 'wrong');
          fb.hidden = false;
          fb.className = 'ox-fb ' + (ok ? 'ok' : 'no');
          fb.innerHTML = (ok ? '⭕ 정답' : '❌ 오답') + ' · 정답은 <b>' + it.a + '</b> — ' + it.e;
          reveal(fb);
        });
      });
      box.appendChild(row);
    });
    return box;
  };

  /* --- 뒤집기 카드 --- */
  W.reveal = function (w) {
    var wrap = el('div', 'col');
    var cols = w.cols || Math.min(w.items.length, 3);
    var box = el('div', 'w-reveal cols-' + cols);
    box.setAttribute('data-tap', w.tap || '카드 눌러서 뒤집기');
    box.innerHTML = w.items.map(function (it) {
      return '<button type="button" class="flip"><span class="front">' + (it.icon ? '<span class="ic">' + it.icon + '</span>' : '') +
        '<b>' + it.front + '</b><small>' + (w.hint || '눌러서 확인 👆') + '</small></span><span class="back">' + it.back + '</span></button>';
    }).join('');
    qsa('.flip', box).forEach(function (b) { b.addEventListener('click', function () { b.classList.toggle('open'); }); });
    wrap.appendChild(box);
    if (w.showAll !== false) {
      var all = el('button', 'btn ghost sm reveal-all', '모두 펼치기 / 접기');
      all.type = 'button';
      all.addEventListener('click', function () {
        var flips = qsa('.flip', box), open = flips.every(function (f) { return f.classList.contains('open'); });
        flips.forEach(function (f) { f.classList.toggle('open', !open); });
      });
      wrap.appendChild(all);
    }
    return wrap;
  };

  /* --- 분류하기 --- */
  W.sort = function (w) {
    var box = el('div', 'w w-sort' + (w.bins.length > 3 ? ' c4' : ''));
    box.innerHTML = (w.q ? '<div class="w-title">' + w.q + '</div>' : '') +
      '<div class="sort-list" data-tap="' + (w.tap || '알맞은 쪽 고르기') + '">' +
      w.items.map(function (it, i) {
        return '<div class="sort-item" data-i="' + i + '"><span class="st">' + it.text + '</span><span class="sb">' +
          w.bins.map(function (b, j) { return '<button type="button" data-j="' + j + '">' + b + '</button>'; }).join('') +
          '</span>' + (it.why ? '<span class="why" hidden>💡 ' + it.why + '</span>' : '') + '</div>';
      }).join('') + '</div><div class="sort-score">맞힌 개수 <b>0</b> / ' + w.items.length + '</div>';
    var score = box.querySelector('.sort-score b');
    qsa('.sort-item', box).forEach(function (row) {
      var it = w.items[+row.dataset.i];
      qsa('button', row).forEach(function (b) {
        b.addEventListener('click', function () {
          var ok = +b.dataset.j === it.bin;
          qsa('button', row).forEach(function (x) { x.classList.remove('right', 'wrong'); });
          b.classList.add(ok ? 'right' : 'wrong');
          row.dataset.ok = ok ? '1' : '0';
          var why = row.querySelector('.why');
          if (why) { why.hidden = !ok; reveal(why); }
          score.textContent = qsa('.sort-item[data-ok="1"]', box).length;
        });
      });
    });
    return box;
  };

  /* --- 단계별 보기 --- */
  W.steps = function (w) {
    var box = el('div', 'w w-steps' + (w.flow ? ' flow' : ''));
    box.innerHTML = '<div class="st-track">' + w.steps.map(function (s, i) {
      return '<div class="st-box" data-i="' + i + '"><span class="st-no">' + (i + 1) + '</span>' +
        (s.icon ? '<span class="st-ic">' + s.icon + '</span>' : '') + '<b>' + s.title + '</b></div>';
    }).join(w.flow ? '<span class="st-arr">' + (w.arrow || '→') + '</span>' : '') +
      '</div><div class="st-detail"></div><div class="st-ctrl"><button class="btn" type="button" data-act="next" data-tap="' +
      (w.tap || '다음 단계') + '">' + (w.nextLabel || '다음 단계 ▶') + '</button><button class="btn ghost" type="button" data-act="reset">처음부터</button></div>';
    var cur = -1, boxes = qsa('.st-box', box), det = box.querySelector('.st-detail'), next = box.querySelector('[data-act=next]');
    function show(i) {
      cur = i;
      boxes.forEach(function (b, j) { b.classList.toggle('done', j < i); b.classList.toggle('on', j === i); });
      det.innerHTML = i < 0 ? '<p class="muted">' + (w.intro || '[다음 단계] 버튼을 눌러 순서대로 살펴보세요.') + '</p>'
        : '<b>' + (i + 1) + '. ' + w.steps[i].title + '</b><p>' + w.steps[i].body + '</p>';
      var last = i >= w.steps.length - 1;
      next.innerHTML = last ? (w.loop ? '🔁 다시 반복' : '✔ 완료') : (w.nextLabel || '다음 단계 ▶');
      next.disabled = last && !w.loop;
    }
    next.addEventListener('click', function () { show(cur + 1 >= w.steps.length ? 0 : cur + 1); });
    box.querySelector('[data-act=reset]').addEventListener('click', function () { show(-1); });
    boxes.forEach(function (b, j) { b.addEventListener('click', function () { show(j); }); });
    show(-1);
    return box;
  };

  /* --- 타임라인 --- */
  W.timeline = function (w) {
    var box = el('div', 'w w-tl');
    box.innerHTML = '<div class="tl-line" data-tap="' + (w.tap || '점 누르기') + '">' + w.items.map(function (it, i) {
      return '<button type="button" class="tl-dot" data-i="' + i + '"><span class="yr">' + it.year + '</span><span class="tt">' + it.title + '</span></button>';
    }).join('') + '</div><div class="tl-detail"><p class="muted">' + (w.intro || '위의 점을 눌러 각 시기의 이야기를 확인하세요.') + '</p></div>';
    var det = box.querySelector('.tl-detail');
    qsa('.tl-dot', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var it = w.items[+b.dataset.i];
        qsa('.tl-dot', box).forEach(function (x) { x.classList.toggle('on', x === b); });
        det.innerHTML = '<h4>' + (it.icon || '') + ' ' + it.year + ' · ' + it.title + '</h4><p>' + it.body + '</p>';
      });
    });
    return box;
  };

  /* --- 포함 관계 (AI ⊃ ML ⊃ DL) --- */
  W.rings = function (w) {
    var box = el('div', 'w');
    function build(i) {
      if (i >= w.rings.length) return '';
      return '<div class="ring r' + i + '" data-i="' + i + '"><span class="rn">' + w.rings[i].name + '</span>' + build(i + 1) + '</div>';
    }
    box.innerHTML = '<div class="rings-wrap" data-tap="' + (w.tap || '영역 누르기') + '">' + build(0) +
      '</div><div class="ring-detail"><p class="muted">가장 바깥부터 안쪽까지, 영역을 하나씩 눌러 보세요.</p></div>';
    var det = box.querySelector('.ring-detail');
    qsa('.ring', box).forEach(function (r) {
      r.addEventListener('click', function (e) {
        e.stopPropagation();
        var it = w.rings[+r.dataset.i];
        qsa('.ring', box).forEach(function (x) { x.classList.toggle('sel', x === r); });
        det.innerHTML = '<b>' + it.name + '</b><p>' + it.desc + '</p>' + (it.eg ? '<p>📌 예: ' + it.eg + '</p>' : '');
      });
    });
    return box;
  };

  /* --- 실습 파일 내려받기 (CSV) --- */
  W.download = function (w) {
    var box = el('div', 'w');
    var btn = '<button class="btn" type="button" data-tap="' + (w.tap || '파일 내려받기') + '">📥 ' + w.filename + ' 내려받기</button>';
    box.innerHTML = w.compact ? '<div class="btn-row">' + btn + '<span class="small muted">' + (w.desc || '') + '</span></div>'
      : '<div class="w-title">' + (w.title || '📥 실습 파일') + '</div><div class="small">' + (w.desc || '') + '</div><div class="btn-row">' + btn + '</div>';
    box.querySelector('button').addEventListener('click', function () {
      var lines = [w.cols.map(function (c) { return c.label; }).join(',')].concat(w.rows.map(function (r) { return w.cols.map(function (c) { return r[c.k]; }).join(','); }));
      var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = w.filename;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
    return box;
  };

  /* --- 별점 점검표 --- */
  W.rubric = function (w) {
    var sc = w.items.map(function () { return 0; });
    var box = el('div', 'w');
    box.innerHTML = (w.self ? '' : '<div class="btn-row"><b>발표자</b><input class="team-in" type="text" placeholder="예: 7번 또는 이름" aria-label="평가할 발표자"></div>') + '<div class="col" style="gap:.4em">' +
      w.items.map(function (it, i) {
        return '<div class="rub-row"' + (i === 0 ? ' data-tap="별 눌러 점수 주기"' : '') + '><p>' + it.t + (it.d ? '<small>' + it.d + '</small>' : '') + '</p><div class="stars" data-i="' + i + '">' +
          [1, 2, 3, 4, 5].map(function (v) { return '<button type="button" data-v="' + v + '" aria-label="' + v + '점">★</button>'; }).join('') + '</div></div>';
      }).join('') + '</div><div class="rub-total"><span>총점</span><span><b data-o="sum">0</b> / ' + w.items.length * 5 + '</span></div>' +
      '<div class="btn-row"><button class="btn ghost sm" type="button" data-act="reset">' + (w.self ? '다시 점검하기 (초기화)' : '다음 발표자 평가 (초기화)') + '</button></div>';
    function render() {
      qsa('.stars', box).forEach(function (s) { var i = +s.dataset.i; qsa('button', s).forEach(function (b) { b.classList.toggle('on', +b.dataset.v <= sc[i]); }); });
      box.querySelector('[data-o=sum]').textContent = sc.reduce(function (a, b) { return a + b; }, 0);
    }
    qsa('.stars button', box).forEach(function (b) { b.addEventListener('click', function () { sc[+b.parentNode.dataset.i] = +b.dataset.v; render(); }); });
    box.querySelector('[data-act=reset]').addEventListener('click', function () { sc = sc.map(function () { return 0; }); var t = box.querySelector('.team-in'); if (t) t.value = ''; render(); });
    return box;
  };

  /* --- 동영상 --- */
  W.video = function (w) {
    var box = el('div', 'col');
    var id = w.id;
    if (!id && w.url) { var m = String(w.url).match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/); if (m) id = m[1]; }
    var v = el('div', 'video-box');
    if (id) {
      v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?enablejsapi=1' + (w.start ? '&start=' + w.start : '') + (w.end ? '&end=' + w.end : '') + '" title="' + (w.title || '수업 영상') + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    } else {
      v.innerHTML = '<div class="video-ph"><span class="ic">🎬</span><b>' + (w.title || '수업 영상') + '</b><span class="small">영상 링크를 넣으면 여기에서 바로 재생돼요.<br><code>assets/data/' + (w.file || 'partX.js') + '</code> 의 <code>video.url</code> 에 유튜브 주소를 입력하세요.</span></div>';
    }
    box.appendChild(v);
    if (id) {
      var a = el('div', 'btn-row', '<a class="btn ghost sm" href="https://youtu.be/' + id + (w.start ? '?t=' + w.start : '') + '" target="_blank" rel="noopener" data-tap="영상 보기 (안 나오면 이 버튼)">↗ 유튜브에서 크게 보기</a>');
      box.appendChild(a);
    }
    return box;
  };

  window.AIW = W;

  /* =========================================================
     레슨 페이지 렌더링
     ========================================================= */
  function renderLesson() {
    var params = new URLSearchParams(location.search);
    var n = parseInt(params.get('n') || '1', 10);
    var L = LESSONS.find(function (l) { return l.n === n; });
    var root = document.getElementById('app');
    if (!L) { root.innerHTML = '<div class="hero"><h1>회차를 찾을 수 없어요</h1><p><a href="index.html">← 전체 회차로 돌아가기</a></p></div>'; return; }
    var part = partOf(L.part);
    var idx = LESSONS.indexOf(L), prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
    document.title = L.n + '회차 · ' + L.title + ' | ' + COURSE.title;
    document.body.dataset.part = part.num || 1;

    var guideOn = store.get('r-guide', true);
    document.body.classList.toggle('guide', guideOn);

    // 상단 바
    var top = el('header', 'topbar');
    top.innerHTML = '<a class="tb-btn" href="index.html" title="전체 회차">🏠<span class="t"> 전체 회차</span></a><div class="brand"><span class="pill-no">' + L.n + '회차' + (dateOf(L.n) ? ' · ' + dateOf(L.n) : '') + '</span><b>' + L.title + '</b></div>' +
      '<button type="button" class="tb-btn' + (guideOn ? ' on' : '') + '" data-act="guide" title="누르는 곳에 번호 표시 (단축키 G)">' + guideLabel(guideOn) + '</button>' +
      '<button type="button" class="tb-btn" data-act="funcs" aria-label="함수 찾기" title="R 함수의 뜻과 예시 찾기 (단축키 S)">🔎<span class="t"> 함수 찾기</span></button>' +
      '<button type="button" class="tb-btn primary" data-act="present" title="한 장씩 크게 보기 (단축키 P)">▶ 수업 모드</button>' +
      '<a class="tb-btn" title="이전 회차" ' + (prev ? 'href="lesson.html?n=' + prev.n + '"' : 'aria-disabled="true"') + '>‹<span class="t"> 이전 회차</span></a>' +
      '<a class="tb-btn" title="다음 회차" ' + (next ? 'href="lesson.html?n=' + next.n + '"' : 'aria-disabled="true"') + '><span class="t">다음 회차 </span>›</a>';
    root.appendChild(top);

    // 슬라이드 목록 (표지 + 본문 + 정리)
    var slides = [{ type: 'cover' }].concat(L.slides, [{ type: 'end' }]);
    var deck = el('main', 'deck');
    root.appendChild(deck);
    var total = slides.length;
    slides.forEach(function (s, i) { deck.appendChild(renderSlide(s, i, L, part, slides, next)); });

    // 수업 모드 컨트롤
    var pctl = el('div', 'pctl');
    pctl.innerHTML = '<button type="button" data-act="prev" aria-label="이전">◀</button><span class="cnt"></span><button type="button" data-act="next" aria-label="다음">▶</button>' +
      '<button type="button" data-act="guide" aria-label="클릭 안내">👆<span class="t"> 안내</span></button>' +
      '<button type="button" data-act="funcs" aria-label="함수 찾기">🔎<span class="t"> 함수</span></button>' +
      (document.fullscreenEnabled ? '<button type="button" data-act="fs" aria-label="전체화면">⛶<span class="t"> 전체화면</span></button>' : '') +
      '<button type="button" data-act="exit" aria-label="나가기">✕<span class="t"> 나가기</span></button>';
    root.appendChild(pctl);

    var wraps = qsa('.slide-wrap', deck), cur = 0;
    // 16:9 화면에서 내용이 적으면 글자를 키우고(최대 24%), 넘치면 줄여(최대 22%) 한 화면에 맞추기.
    // 키운 크기는 카드를 모두 펼친 상태에서 재고, 퀴즈 해설이 나올 자리도 남겨 둠 → 누를 때마다 글자 크기가 바뀌지 않음
    function growStep(sec, body) {
      if (sec.dataset.grow) return +sec.dataset.grow;
      var step = 50;
      if (!body.classList.contains('has-video') && !body.querySelector('.cover-l')) {
        var flips = qsa('.flip:not(.open)', body);
        flips.forEach(function (f) { f.classList.add('open'); });
        var keep = body.querySelector('.w-quiz, .w-ox, .w-sort') ? 0.74 : body.querySelector('.w-r') ? 0.99 : body.querySelector('.w') ? 0.86 : 0.97;
        for (var k = 51; k <= 62; k++) {
          sec.style.setProperty('--fit', (k / 50).toFixed(2));
          var top = body.getBoundingClientRect().top, bottom = 0;
          [].forEach.call(body.children, function (x) { bottom = Math.max(bottom, x.getBoundingClientRect().bottom); });
          if (bottom - top > body.clientHeight * keep || body.scrollWidth > body.clientWidth + 1) break;
          step = k;
        }
        flips.forEach(function (f) { f.classList.remove('open'); });
        sec.style.removeProperty('--fit');
      }
      sec.dataset.grow = step;
      return step;
    }
    function fitSlide(sec, floor) {
      var body = sec.querySelector('.slide-body'); if (!body || !sec.offsetWidth) return;   // 숨은 슬라이드는 넘길 때(go) 맞춤
      sec.style.removeProperty('--fit'); body.style.overflowY = '';
      if (getComputedStyle(sec).aspectRatio === 'auto') return;
      body.style.overflowY = 'hidden';   // 스크롤 막대가 폭을 바꾸지 않은 상태에서 재기
      var step = growStep(sec, body), min = Math.round((floor || 0.82) * 50);   // 2%씩 줄이기
      if (step > 50) sec.style.setProperty('--fit', (step / 50).toFixed(2));
      while (step > min && body.scrollHeight > body.clientHeight + 1) { step--; sec.style.setProperty('--fit', (step / 50).toFixed(2)); }
      if (body.scrollHeight - body.clientHeight > 2) body.style.overflowY = '';   // 그래도 넘칠 때만 스크롤
    }
    function fitAll() {
      if (top.offsetHeight) document.body.style.setProperty('--bar', top.offsetHeight + 'px');   // 위쪽 막대가 두 줄이 되어도 제목이 가려지지 않게
      qsa('.slide', deck).forEach(function (s) { fitSlide(s, 0.78); });
    }
    fitAll();
    var fitT;
    function refit() { qsa('.slide', deck).forEach(function (s) { delete s.dataset.grow; }); fitAll(); }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refit);
      // 한글 글꼴은 여러 조각으로 나뉘어 늦게 도착하기도 함 → 도착할 때마다 다시 맞춤
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { clearTimeout(fitT); fitT = setTimeout(refit, 60); });
    }
    // 저장된 그래프가 늦게 도착하면 높이가 달라지므로 다시 맞춤 (load는 버블링하지 않아 캡처로 받음)
    deck.addEventListener('load', function (e) { if (e.target.tagName === 'IMG') { clearTimeout(fitT); fitT = setTimeout(refit, 60); } }, true);
    // R 실행이 끝나 결과가 바뀌면 그 슬라이드만 다시 맞춤
    deck.addEventListener('r-done', function (e) { var sec = e.target.closest('.slide'); if (sec) fitSlide(sec, 0.78); });
    window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(refit, 150); });
    deck.addEventListener('click', function (e) { var sec = e.target.closest('.slide'); if (sec) setTimeout(function () { fitSlide(sec, 0.78); }, 30); });
    // 다른 슬라이드로 넘어가면 재생 중인 영상을 멈춤
    function ytSend(f, msg) { try { f.contentWindow.postMessage(JSON.stringify(msg), '*'); } catch (e) { } }
    function pauseVideos(except) {
      qsa('.video-box iframe', deck).forEach(function (f) { if (!except || !except.contains(f)) ytSend(f, { event: 'command', func: 'pauseVideo', args: [] }); });
    }
    // 영상이 끝나면 키보드(←/→)로 바로 넘길 수 있게 초점을 되찾음
    qsa('.video-box iframe', deck).forEach(function (f) { f.addEventListener('load', function () { ytSend(f, { event: 'listening', id: 1 }); }); });
    window.addEventListener('message', function (e) {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin) || typeof e.data !== 'string') return;
      var d; try { d = JSON.parse(e.data); } catch (err) { return; }
      if (d && d.info && d.info.playerState === 0 && document.activeElement && document.activeElement.tagName === 'IFRAME') { document.activeElement.blur(); window.focus(); }
    });
    function go(i) {
      cur = Math.max(0, Math.min(total - 1, i));
      pauseVideos(wraps[cur]);
      wraps.forEach(function (w, j) { w.classList.toggle('active', j === cur); });
      fitSlide(wraps[cur].querySelector('.slide'), 0.78);
      pctl.querySelector('.cnt').textContent = (cur + 1) + ' / ' + total;
      if (document.body.classList.contains('present')) window.scrollTo(0, 0);
      try { history.replaceState(null, '', location.pathname + location.search + '#s' + (cur + 1)); } catch (e) { }
    }
    // 읽기 모드에서 화면에 가장 크게 보이는 슬라이드 (휴대폰에서는 슬라이드가 화면보다 길 수 있어 높이로 비교)
    function inView() {
      var best = cur, max = 0, vh = window.innerHeight, t0 = top.offsetHeight;
      wraps.forEach(function (w, j) {
        var r = w.getBoundingClientRect(), v = Math.min(r.bottom, vh) - Math.max(r.top, t0);
        if (v > max + 1) { max = v; best = j; }
      });
      return best;
    }
    function setPresent(on, keep) {
      if (on && !keep) cur = inView();
      document.body.classList.toggle('present', on);
      if (on) go(cur);
      else { fitAll(); wraps[cur].scrollIntoView({ block: 'start' }); if (document.fullscreenElement) document.exitFullscreen().catch(function () { }); }
    }
    function toggleGuide() {
      var on = !document.body.classList.contains('guide');
      document.body.classList.toggle('guide', on);
      store.set('r-guide', on);
      var b = top.querySelector('[data-act=guide]');
      b.classList.toggle('on', on); b.innerHTML = guideLabel(on);
      pctl.querySelector('[data-act=guide]').classList.toggle('on', on);
    }
    pctl.querySelector('[data-act=guide]').classList.toggle('on', guideOn);
    top.querySelector('[data-act=guide]').addEventListener('click', toggleGuide);
    top.querySelector('[data-act=present]').addEventListener('click', function () { setPresent(true); });
    pctl.addEventListener('click', function (e) {
      var a = e.target.closest('[data-act]'); if (!a) return;
      var act = a.dataset.act;
      if (act === 'prev') go(cur - 1);
      else if (act === 'next') go(cur + 1);
      else if (act === 'guide') toggleGuide();
      else if (act === 'exit') setPresent(false);
      else if (act === 'fs') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () { }); }
    });
    // 목차 링크
    deck.addEventListener('click', function (e) {
      var a = e.target.closest('[data-goto]'); if (!a) return;
      e.preventDefault();
      var i = +a.dataset.goto;
      if (document.body.classList.contains('present')) go(i); else { cur = i; wraps[i].scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (document.querySelector('dialog[open]')) return;   // 함수 찾기가 열려 있으면 슬라이드는 그대로
      var pres = document.body.classList.contains('present');
      if (e.key === 'g' || e.key === 'G' || e.key === 'ㅎ') toggleGuide();
      else if (e.key === 'p' || e.key === 'P' || e.key === 'ㅔ') setPresent(!pres);
      else if (!pres) return;
      else if (e.key === 'ArrowRight' || e.key === 'PageDown') { go(cur + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { go(cur - 1); e.preventDefault(); }
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(total - 1);
      else if (e.key === 'Escape' && !document.fullscreenElement) setPresent(false);
      else if (e.key === 'f' || e.key === 'F' || e.key === 'ㄹ') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () { }); }
    });
    // 터치: 수업 모드에서 좌우로 밀어 넘기기 (그리기·슬라이더 위에서는 무시)
    var tx = null, ty = 0;
    document.addEventListener('touchstart', function (e) {
      if (!document.body.classList.contains('present') || e.touches.length !== 1) { tx = null; return; }
      if (e.target.closest('dialog, input, textarea, .rc-code, .rc-out, .lab-svg, iframe')) { tx = null; return; }
      tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      tx = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    // 마우스가 멈추면 수업 모드 컨트롤 숨기기
    var idleT;
    function wake() {
      document.body.classList.remove('idle'); clearTimeout(idleT);
      idleT = setTimeout(function () { if (document.body.classList.contains('present')) document.body.classList.add('idle'); }, 2500);
    }
    document.addEventListener('mousemove', wake);
    wake();
    // 주소의 #s번호를 바꾸거나 링크로 들어와도 그 슬라이드로 이동
    window.addEventListener('hashchange', function () {
      var m = location.hash.match(/^#s(\d+)$/); if (!m) return;
      if (document.body.classList.contains('present')) go(+m[1] - 1);
    });
    // 시작 위치
    var h = location.hash.match(/^#s(\d+)/);
    if (h) cur = Math.min(total, +h[1]) - 1;
    if (params.get('mode') === 'present') setPresent(true, true);
    else if (h) setTimeout(function () { wraps[cur].scrollIntoView({ block: 'start' }); }, 50);
  }

  function guideLabel(on) { return '👆<span class="t"> 클릭 안내</span> ' + (on ? 'ON' : 'OFF'); }

  /* 수업 시간: 슬라이드의 min(분) 합계. 표지 = L.coverMin(기본 2), 정리 = L.endMin(기본 3), optional 슬라이드는 제외 */
  function slideMin(x, L) { return x.type === 'cover' ? (L.coverMin || 2) : x.type === 'end' ? (L.endMin || 3) : (x.min || 0); }
  function minText(x, L) { var m = slideMin(x, L); return x.minText || (m ? m + '분' : ''); }
  function lessonMinutes(L) {
    return (L.coverMin || 2) + (L.endMin || 3) + L.slides.reduce(function (a, x) { return a + (x.optional ? 0 : (x.min || 0)); }, 0);
  }
  window.AIW_lessonMinutes = lessonMinutes;

  function renderSlide(s, i, L, part, slides, next) {
    var total = slides.length;
    var wrap = el('div', 'slide-wrap'); wrap.id = 's' + (i + 1);
    var sec = el('section', 'slide');
    var body;
    if (s.type === 'cover') {
      sec.innerHTML = '<div class="slide-body split-l center" style="flex:1">' +
        '<div class="cover-l"><div class="tags"><span class="tag">파트 ' + part.id + ' · ' + part.name + '</span>' + (L.tags || []).map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '</div>' +
        '<div class="cover-no">' + COURSE.title + ' · ' + L.n + '회차' + (dateOf(L.n) ? ' · ' + weekOf(L.n) + '주차 ' + dateOf(L.n) : '') + '</div><h1 class="cover-title">' + L.title + '</h1>' + (L.subtitle ? '<p class="cover-sub">' + L.subtitle + '</p>' : '') +
        (L.hook ? '<div class="big-q">💭 ' + L.hook + '</div>' : '') + '</div>' +
        '<div class="col"><div class="panel"><h3>🎯 오늘의 학습 목표</h3><ol>' + (L.goals || []).map(function (g) { return '<li>' + g + '</li>'; }).join('') + '</ol></div>' +
        '<div class="panel"><h3>🧭 오늘의 흐름 <span class="agenda-total">⏱ 총 약 ' + lessonMinutes(L) + '분' + (L.classMin ? ' / 수업 ' + L.classMin + '분' : '') + '</span></h3><ul class="agenda">' + slides.slice(1).map(function (x, j) {
          return '<li><span class="an">' + L.n + '-' + (j + 2) + '</span><a href="#s' + (j + 2) + '" data-goto="' + (j + 1) + '">' + (x.type === 'end' ? '오늘의 정리' : x.title) + '</a>' +
            (x.optional ? '<span class="opt-tag">선택</span>' : '') + '<span class="am">' + minText(x, L) + '</span></li>';
        }).join('') + '</ul>' + (slides.some(function (x) { return x.optional; }) ? '<p class="small muted" style="margin:.4em 0 0">‘선택’ 슬라이드는 시간이 부족하면 건너뛰어도 돼요. (총 시간에서 제외)</p>' : '') + '</div></div></div>';
      wrap.appendChild(sec);
      return wrap;
    }
    if (s.type === 'end') {
      s = {
        type: 'end', kicker: 'WRAP-UP', title: '오늘의 정리',
        html: '<div class="panel"><h3>✅ 꼭 기억할 것</h3><ol>' + (L.summary || []).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>' +
          (L.exit ? '<div class="big-q">✍️ 한 줄 정리: ' + L.exit + '</div>' : ''),
        side: (next ? '<div class="panel"><h3>⏭️ 다음 시간 예고</h3><p style="margin:0"><b>' + next.n + '회차 · ' + next.title + '</b></p><p class="muted" style="margin:.2em 0 0">' + (next.subtitle || '') + '</p></div>' : '<div class="panel"><h3>🎓 한 학기 동안 수고 많았습니다!</h3><p style="margin:0">배운 R로 내 전공 데이터를 계속 분석해 보세요.</p></div>') +
          (L.homework ? '<div class="callout warn"><b>📌 과제 / 준비물</b><br>' + L.homework + '</div>' : '') +
          '<a class="btn ghost" href="index.html">🏠 전체 회차 보기</a>'
      };
    }
    sec.innerHTML = '<header class="slide-head"><span class="sno">' + L.n + '-' + (i + 1) + '</span><div class="ht">' + (s.kicker ? '<p class="kicker">' + s.kicker + '</p>' : '') +
      '<h2>' + s.title + '</h2></div>' + (s.optional ? '<span class="opt-tag head">⏭ 선택</span>' : '') +
      (minText(s, L) ? '<span class="min-tag">⏱ ' + minText(s, L) + '</span>' : '') + '<span class="pgn">' + (i + 1) + ' / ' + total + '</span></header>';
    var widgets = s.widget ? (Array.isArray(s.widget) ? s.widget : [s.widget]) : [];
    var leftW = s.html ? widgets.filter(function (w) { return w.left; }) : [];   // left: true → 왼쪽 열에 배치
    widgets = widgets.filter(function (w) { return leftW.indexOf(w) < 0; });
    var hasRight = widgets.length || s.side;
    var wide = widgets.some(function (w) { return w.type === 'rubric' || w.type === 'r'; });
    var layout = s.layout || (s.html && hasRight ? (wide ? 'split-r' : 'split') : 'stack');
    body = el('div', 'slide-body ' + layout);
    if (s.html) {
      var lcol = body.appendChild(el('div', 'col prose', s.html));
      leftW.forEach(function (w) { if (W[w.type]) lcol.appendChild(W[w.type](w)); });
    }
    if (hasRight) {
      var col = el('div', 'col');
      if (s.side) col.appendChild(el('div', 'col prose', s.side));
      widgets.forEach(function (w) {
        if (!W[w.type]) { col.appendChild(el('div', 'callout warn', '알 수 없는 위젯: ' + w.type)); return; }
        try { col.appendChild(W[w.type](w)); } catch (err) { col.appendChild(el('div', 'callout warn', '위젯 오류: ' + w.type)); if (window.console) console.error(err); }
      });
      body.appendChild(col);
    }
    if (s.type === 'end' && W.saved) body.lastChild.appendChild(W.saved());
    sec.appendChild(body);
    // 누르는 곳 번호 + 따라 해보기 바
    var taps = qsa('[data-tap]', sec);
    // 영상 슬라이드는 ‘영상 보기 → 볼 것 확인’ 순서로 번호를 매김
    if (widgets.some(function (w) { return w.type === 'video'; })) {
      body.classList.add('has-video');
      var isV = function (t) { return /youtu/.test(t.getAttribute('href') || ''); };
      taps = taps.filter(isV).concat(taps.filter(function (t) { return !isV(t); }));
    }
    if (taps.length || s.activity) {
      taps.forEach(function (t, j) { t.setAttribute('data-tapn', j + 1); });
      var bar = el('div', 'activity');
      bar.innerHTML = '<span class="act-l">👉 따라 해보기</span>' + (s.activity ? '<span class="act-tx">' + s.activity + '</span>' + (taps.length ? '<span class="act-arr">·</span>' : '') : '') +
        taps.map(function (t, j) { return '<span class="act-i"><span class="tapn">' + (j + 1) + '</span>' + t.getAttribute('data-tap') + '</span>'; }).join('<span class="act-arr">›</span>');
      sec.appendChild(bar);
    }
    wrap.appendChild(sec);
    return wrap;
  }

  /* =========================================================
     대시보드(index) 렌더링
     ========================================================= */
  function renderIndex() {
    var root = document.getElementById('app');
    document.title = COURSE.title;
    var hero = el('header', 'hero');
    hero.innerHTML = '<span class="tag" style="justify-self:start;background:#fff;color:var(--primary)">' + (COURSE.badge || '강의') + '</span><h1>' + COURSE.title + '</h1><p>' + (COURSE.subtitle || '') + '</p>' +
      (COURSE.info ? '<dl class="class-info">' + COURSE.info.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>' : '') +
      '<div class="how"><span>📖 카드를 누르면 수업 페이지가 열려요</span><span>▶ 수업 모드: 한 장씩 크게 (←/→ 키)</span><span>👆 분홍 번호 = 직접 눌러 볼 곳</span></div><button type="button" class="btn fn-open" data-act="funcs">🔎 R 함수 찾기 <small>뜻 · 예시 · 배운 곳</small></button>';
    root.appendChild(hero);
    if (COURSE.schedule) {
      var weeks = [];
      COURSE.schedule.forEach(function (r) { (weeks[r[0]] = weeks[r[0]] || []).push(r); });
      var nx = nextClass();
      var sch = el('section', 'sched');
      sch.innerHTML = '<details' + (window.innerWidth >= 860 ? ' open' : '') + '><summary>📅 학기 일정 (' + LESSONS.length + '회차 · 화·목)' + (nx ? ' <a class="nx-link" href="lesson.html?n=' + nx[3] + '">다음 수업: ' + nx[1] + '(' + nx[2] + ') ' + nx[3] + '회차 →</a>' : '') + '</summary><div class="sched-grid">' +
        weeks.filter(Boolean).map(function (rows) {
          return '<div class="sw"><span class="wk">' + rows[0][0] + '주</span>' + rows.map(function (r) {
            if (typeof r[3] !== 'number') return '<span class="sd off"><b>' + r[1] + '(' + r[2] + ')</b> ' + r[3] + '</span>';
            var l = LESSONS.find(function (x) { return x.n === r[3]; });
            return '<a class="sd' + (nx && nx[3] === r[3] ? ' next' : '') + '" href="lesson.html?n=' + r[3] + '" style="--c:var(--p' + (l ? partOf(l.part).num : 1) + ')"><b>' + r[1] + '(' + r[2] + ')</b> <i>' + r[3] + '회차</i> ' + (l ? l.title : '') + '</a>';
          }).join('') + '</div>';
        }).join('') + '</div></details>';
      root.appendChild(sch);
    }
    var wrap = el('main', 'parts');
    (COURSE.parts || []).forEach(function (p) {
      var sec = el('section', 'part-sec');
      sec.style.setProperty('--c', 'var(--p' + p.num + ')');
      var ls = LESSONS.filter(function (l) { return l.part === p.id; });
      sec.innerHTML = '<div class="part-h"><span class="pn">파트 ' + p.id + '</span><h2>' + p.name + '</h2><p>' + (p.desc || '') + '</p></div><div class="l-grid">' +
        ls.map(function (l) {
          return '<article class="l-card"><a class="stretch" href="lesson.html?n=' + l.n + '" aria-label="' + l.n + '회차 ' + l.title + ' 열기"></a><span class="no">' + l.n + '회차' + (dateOf(l.n) ? ' <small>· ' + dateOf(l.n) + '</small>' : '') + '</span><h3>' + l.title + '</h3><p>' + (l.subtitle || '') + '</p>' +
            '<div class="tags">' + (l.tags || []).map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '<span class="tag">⏱ 약 ' + lessonMinutes(l) + '분</span></div>' +
            '<div class="go"><span class="main">📖 수업 열기</span><a href="lesson.html?n=' + l.n + '&mode=present">▶ 수업 모드</a></div></article>';
        }).join('') + '</div>';
      wrap.appendChild(sec);
    });
    root.appendChild(wrap);
    if (W.saved) root.appendChild(W.saved());
    root.appendChild(el('footer', 'footer', COURSE.footer || ''));
  }

  /* =========================================================
     함수 찾기 (자료: assets/data/funcs.js)
     ========================================================= */
  var openFuncs = function () { };
  function funcFinder(here) {   // here: 보고 있는 회차 번호 (첫 화면이면 0)
    var F = window.FUNCS; if (!F || !window.HTMLDialogElement) return;
    function key(s) { return s.toLowerCase().replace(/[\s()]/g, ''); }
    function safe(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    var codes = [];
    LESSONS.forEach(function (l) { l.slides.forEach(function (s, i) { [].concat(s.widget || []).forEach(function (w) {
      if (w.type === 'r') codes.push({ n: l.n, s: i + 2, t: s.title, c: (w.sol || w.code).replace(/"[^"]*"/g, '""').replace(/#.*/g, '') });
    }); }); });
    F.forEach(function (f) {
      var re = f.find || new RegExp('(^|[^\\w.])' + f.name.replace(/\./g, '\\.') + '\\(', 'm'), seen = {};
      f.at = codes.filter(function (c) { var id = c.n + '-' + c.s; return re.test(c.c) && !seen[id] && (seen[id] = 1); });
      f.show = f.find ? f.name : f.name + '()';
      f.kn = key(f.name); f.kk = key(f.k || ''); f.kd = key(f.desc + (f.pkg || '') + f.cat);
    });
    var cats = F.map(function (f) { return f.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
    var mine = F.filter(function (f) { return f.at.some(function (c) { return c.n === here; }); });
    var dlg = el('dialog', 'fn-dlg');
    dlg.setAttribute('aria-label', '함수 찾기');
    dlg.innerHTML = '<div class="fn-head"><b>🔎 함수 찾기</b><button type="button" class="tb-btn" data-x aria-label="닫기">✕ 닫기</button>' +
      '<input type="search" placeholder="예: 평균, 정렬, aggregate" aria-label="함수 이름이나 하고 싶은 일" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<select aria-label="보여 줄 묶음">' + (mine.length ? '<option value="@">' + here + '회차에 나온 것</option>' : '') + '<option value="">전체 ' + F.length + '개</option>' +
      cats.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></div><p class="fn-count" aria-live="polite"></p><div class="fn-list"></div>';
    document.body.appendChild(dlg);
    var q = dlg.querySelector('input'), sel = dlg.querySelector('select'), list = dlg.querySelector('.fn-list'), cnt = dlg.querySelector('.fn-count');

    function places(f) {
      if (!f.at.length) return '';
      var max = 8;
      return '<p class="fn-at"><span>배운 곳</span>' + f.at.slice(0, max).map(function (c) {
        return '<a href="' + (c.n === here ? '' : 'lesson.html?n=' + c.n) + '#s' + c.s + '"' + (here && c.n !== here ? ' target="_blank" rel="noopener"' : '') + ' title="' + c.t.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;') + '">' + c.n + '-' + c.s + '</a>';
      }).join('') + (f.at.length > max ? '<span>외 ' + (f.at.length - max) + '곳</span>' : '') + '</p>';
    }
    // 카드는 처음 보일 때, 실행 칸은 처음 펼칠 때 한 번만 만듦
    function card(f) {
      if (f.el) return f.el;
      var d = f.el = el('details', 'fn-card');
      d.innerHTML = '<summary><code>' + safe(f.show) + '</code><span>' + safe(f.desc) + '</span>' + (f.pkg ? '<small>' + f.pkg + '</small>' : '') + '</summary>';
      d.addEventListener('toggle', function () {
        if (!d.open || d.children.length > 1) return;
        d.appendChild(W.r({ title: 'R · 예시', code: f.code, wide: false, apart: true, local: f.local, note: f.note }));
        if (places(f)) d.appendChild(el('div', '', places(f)));
      });
      return d;
    }
    function render() {
      var k = key(q.value), cat = sel.value, hit;
      if (k) {   // 찾을 때는 묶음과 상관없이 전체에서. 이름이 맞는 것부터
        hit = F.map(function (f, i) {
          var p = f.kn === k ? 0 : f.kn.indexOf(k) === 0 ? 1 : f.kk.indexOf(k) === 0 ? 2 : f.kk.indexOf(k) >= 0 ? 3 : f.kn.indexOf(k) > 0 ? 4 : f.kd.indexOf(k) >= 0 ? 5 : 9;
          return { f: f, p: p * 1000 + i };
        }).filter(function (x) { return x.p < 9000; }).sort(function (a, b) { return a.p - b.p; }).map(function (x) { return x.f; });
      } else hit = cat === '@' ? mine : cat ? F.filter(function (f) { return f.cat === cat; }) : F;
      sel.disabled = !!k;
      cnt.innerHTML = hit.length ? (k ? '전체에서 ' : '') + '<b>' + hit.length + '개</b> · 누르면 예시가 열려요' : '찾는 것이 없어요. ‘평균’, ‘정렬’처럼 짧은 낱말로 찾아보세요.';
      list.innerHTML = '';
      var last = '';
      hit.forEach(function (f) {
        if (!k && f.cat !== last) { last = f.cat; list.appendChild(el('h3', '', last)); }
        list.appendChild(card(f));
      });
      dlg.scrollTop = 0;
    }
    q.addEventListener('input', render);
    sel.addEventListener('change', render);
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-x]')) dlg.close();
      var a = e.target.closest('.fn-at a'); if (a && !a.target) dlg.close();
    });
    openFuncs = function () { if (dlg.open) return; render(); dlg.showModal(); if (matchMedia('(hover: hover)').matches) { q.focus(); q.select(); } };
    qsa('[data-act=funcs]').forEach(function (b) { b.addEventListener('click', openFuncs); });
    document.addEventListener('keydown', function (e) {
      if (dlg.open || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]'))) return;
      if (e.key === '/' || e.key === 's' || e.key === 'S' || e.key === 'ㄴ') { e.preventDefault(); openFuncs(); }
    });
  }

  /* 맨 위로 버튼: 휴대폰·태블릿에서 한 화면쯤 내려가면 나타남 (보이는 조건은 style.css의 .to-top) */
  function topButton() {
    var b = el('button', 'to-top', '<span aria-hidden="true">↑</span><small>맨 위</small>'), on = false;
    b.type = 'button'; b.setAttribute('aria-label', '맨 위로 가기'); b.title = '맨 위로 가기';
    b.addEventListener('click', function () {
      var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
      b.blur();
    });
    function upd() { var s = window.pageYOffset > window.innerHeight * 0.8; if (s !== on) { on = s; b.classList.toggle('show', s); } }
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    document.body.appendChild(b); upd();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var idx = document.body.dataset.page === 'index';
    if (idx) renderIndex(); else renderLesson();
    funcFinder(idx ? 0 : parseInt(new URLSearchParams(location.search).get('n') || '1', 10));
    topButton();
  });
})();
