/* صفحة الطالبة — دخول ومحتواها */
(function () {
  var app = document.getElementById('app'), S = TK2.stuStore, ar = TK2.ar, esc = TK2.esc, el = TK2.el, qs = TK2.qs, SPORTS = TK2.SPORTS;
  var LINKS = { basketball: '../basketball.html', volleyball: '../volleyball.html', shooting: '../shooting.html' };

  function setMsg(node, text, bad) { if (!node) return; node.style.color = bad ? 'var(--red)' : '#1e7a37'; node.textContent = text || ''; }

  function boot() {
    var s = S.get();
    if (!s) return loginScreen('');
    TK2.ensure(S).then(function () { return TK2.rpc('tk2_my_profile', {}, S); })
      .then(function (p) {
        if (!p) { TK2.signOut(S); return loginScreen('الحساب مش مفعّل. كلّمي المسؤولة.'); }
        var cur = S.get() || {}; cur.name = p.name; cur.role = p.role; cur.groups = p.groups || []; S.set(cur);
        portal(p);
      })
      .catch(function (e) { TK2.signOut(S); loginScreen(e.message || ''); });
  }

  function loginScreen(note) {
    app.innerHTML = '';
    var wrap = el('div', 'adm-wrap');
    wrap.innerHTML =
      '<div class="adm-card narrow">' +
      '<h1>دخول الطالبات</h1>' +
      '<p class="adm-sub">اكتبي اسمك زي ما سجّلته المسؤولة، وكلمة المرور اللي وصلتك.</p>' +
      '<label class="fld"><span>الاسم</span><input id="l-name" type="text" autocomplete="username"></label>' +
      '<label class="fld"><span>كلمة المرور</span><input id="l-pass" type="password" dir="ltr" autocomplete="current-password"></label>' +
      '<div class="adm-err" id="l-err">' + esc(note || '') + '</div>' +
      '<button class="btn primary" id="l-go" type="button">دخول</button>' +
      '<p class="adm-fine">مش مسجّلة؟ المحتوى المتاح للجميع مفتوح من غير دخول: <a href="../index.html">الرئيسية</a>.</p>' +
      '</div>';
    app.appendChild(wrap);
    var err = qs('#l-err', wrap);
    function go() {
      var n = (qs('#l-name', wrap).value || '').trim(), p = qs('#l-pass', wrap).value || '';
      if (!n || !p) return setMsg(err, 'اكتبي الاسم وكلمة المرور.', true);
      setMsg(err, 'جارٍ الدخول...');
      TK2.signIn(n, p, S).then(function (s) { portal(s); })
        .catch(function (e) { setMsg(err, e.message || 'مش قادرة أدخل.', true); });
    }
    qs('#l-go', wrap).addEventListener('click', go);
    qs('#l-pass', wrap).addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  }

  function portal(profile) {
    app.innerHTML = '';
    var wrap = el('div', 'adm-wrap');
    var chips = (profile.groups || []).map(function (g) { return '<span class="chip">' + esc(g.name) + '</span>'; }).join(' ');
    wrap.innerHTML =
      '<div class="adm-head"><div><h1>أهلاً ' + esc(profile.name) + '</h1>' +
      '<span class="adm-sub" id="pf-note">جارٍ التحميل...</span>' +
      (chips ? '<div class="chips-row">' + chips + '</div>' : '') +
      '</div><div class="adm-head-actions">' +
      '<a class="btn ghost small" href="../index.html">الرئيسية</a>' +
      '<button class="btn ghost small" id="out" type="button">خروج</button></div></div>' +
      '<div id="c-list"><p class="adm-fine">جارٍ التحميل...</p></div>';
    app.appendChild(wrap);
    qs('#out', wrap).addEventListener('click', function () { TK2.signOut(S); loginScreen(''); });

    Promise.all([TK2.rpc('tk2_my_content', {}, S), TK2.rpc('tk2_platform_get', {}, S)]).then(function (r) {
      var rows = r[0] || [], plat = r[1] || { visibility: 'all' };
      var note = qs('#pf-note');
      if (note) note.textContent = plat.visibility === 'all'
        ? 'المحتوى المتاح للجميع مفتوح لأي حد، واللي مخصص لمجموعة بيظهر لأعضائها بس.'
        : 'المحتوى المتاح للجميع مفتوح لأي حد، واللي مخصص لمجموعة بيظهر لأعضائها بس.';
      paint(rows);
    }).catch(function (e) {
      var box = qs('#c-list');
      if (box) box.innerHTML = '<div class="adm-err">' + esc(e.message || '') + '</div>';
    });
  }

  function paint(rows) {
    var box = qs('#c-list'); if (!box) return;
    if (!rows.length) { box.innerHTML = '<p class="adm-fine">مفيش محتوى متاح ليكي دلوقتي.</p>'; return; }
    var bySport = {};
    rows.forEach(function (r) { (bySport[r.sport] = bySport[r.sport] || []).push(r); });
    var h = '';
    Object.keys(bySport).forEach(function (s) {
      var open = bySport[s].filter(function (r) { return r.visible; });
      h += '<div class="adm-card"><h2>' + esc(SPORTS[s] || s) + ' <span class="count">' + ar(open.length) + ' من ' + ar(bySport[s].length) + '</span></h2>' +
        '<div class="stu-grid">' +
        bySport[s].map(function (r) {
          return '<div class="stu-item ' + (r.visible ? 'open' : 'locked') + '">' +
            '<div class="n">الفصل ' + ar(r.chapter) + '</div>' +
            '<div class="t">' + esc(r.title) + '</div>' +
            '<div class="go">' + (r.visible
              ? '<a href="' + LINKS[s] + '#ch-' + r.chapter + '">افتحي الفصل ←</a>'
              : '<span>' + esc(r.why || 'مش ظاهر لمجموعتك') + '</span>') + '</div>' +
            '</div>';
        }).join('') + '</div></div>';
    });
    box.innerHTML = h;
  }

  boot();
})();
