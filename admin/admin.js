/* لوحة المسؤولة — المستخدمون والمجموعات ومن يشوف إيه */
(function () {
  var app = document.getElementById('app');
  var A = TK2.admStore, ar = TK2.ar, esc = TK2.esc, el = TK2.el, qs = TK2.qs, SPORTS = TK2.SPORTS;
  var state = { profile: null, people: [], groups: [], content: [], platform: { visibility: 'all', group_id: null }, lastBulk: null };

  function setMsg(node, text, bad) {
    if (!node) return;
    node.style.color = bad ? 'var(--red)' : '#1e7a37';
    node.textContent = text || '';
  }

  /* ---------------- أول تشغيل: حساب المسؤولة ---------------- */
  function setupScreen() {
    app.innerHTML = '';
    var wrap = el('div', 'adm-wrap');
    wrap.innerHTML =
      '<div class="adm-card narrow">' +
      '<h1>أهلاً بيكِ</h1>' +
      '<p class="adm-sub">دي أول مرة تفتحي اللوحة. اعملي حسابك إنتِ (المسؤولة عن المنصة) مرة واحدة بس، وبعده تدخلي بيه في أي وقت.</p>' +
      '<label class="fld"><span>كود الإعداد</span><input id="s-code" type="text" dir="ltr" placeholder="الكود اللي وصل مع اللينك" style="letter-spacing:3px;font-weight:700;text-align:center"></label>' +
      '<label class="fld"><span>اسمك</span><input id="s-name" type="text" placeholder="اكتبي اسمك زي ما تحبي يظهر"></label>' +
      '<label class="fld"><span>كلمة المرور (٦ أحرف على الأقل)</span><input id="s-pass" type="password" dir="ltr" autocomplete="new-password"></label>' +
      '<label class="fld"><span>تأكيد كلمة المرور</span><input id="s-pass2" type="password" dir="ltr" autocomplete="new-password"></label>' +
      '<div class="adm-err" id="s-err"></div>' +
      '<button class="btn primary" id="s-go" type="button">إنشاء الحساب</button>' +
      '<p class="adm-fine">الحساب ده هو اللي بيضيف الطالبات ويحدد كل واحدة تشوف إيه. كود الإعداد بيتكتب مرة واحدة بس، ومن بعد ما الحساب يتعمل الكود بيلغي نفسه.</p>' +
      '</div>';
    app.appendChild(wrap);
    var err = qs('#s-err', wrap);
    qs('#s-go', wrap).addEventListener('click', function () {
      var c = (qs('#s-code', wrap).value || '').trim().toUpperCase();
      var n = (qs('#s-name', wrap).value || '').trim(), p = qs('#s-pass', wrap).value || '', p2 = qs('#s-pass2', wrap).value || '';
      if (c.length < 4) return setMsg(err, 'اكتبي كود الإعداد اللي وصل مع اللينك.', true);
      if (n.length < 3) return setMsg(err, 'اكتبي اسمك كامل.', true);
      if (p.length < 6) return setMsg(err, 'كلمة المرور قصيرة: ٦ أحرف على الأقل.', true);
      if (p !== p2) return setMsg(err, 'كلمتا المرور غير متطابقتين.', true);
      setMsg(err, 'جارٍ الإنشاء...');
      TK2.rpcAnon('tk2_setup', { p_name: n, p_pass: p, p_code: c })
        .then(function () { return TK2.signIn(n, p, A); })
        .then(function () { state.profile = A.get(); dash(); })
        .catch(function (e) { setMsg(err, e.message || 'مش قادرة أعمل الحساب.', true); });
    });
  }

  /* ---------------- الدخول ---------------- */
  function loginScreen(note) {
    app.innerHTML = '';
    var wrap = el('div', 'adm-wrap');
    wrap.innerHTML =
      '<div class="adm-card narrow">' +
      '<h1>لوحة المسؤولة</h1>' +
      '<p class="adm-sub">مبادرة المدارس التخصصية</p>' +
      '<label class="fld"><span>اسمك</span><input id="l-name" type="text" autocomplete="username"></label>' +
      '<label class="fld"><span>كلمة المرور</span><input id="l-pass" type="password" dir="ltr" autocomplete="current-password"></label>' +
      '<div class="adm-err" id="l-err">' + esc(note || '') + '</div>' +
      '<button class="btn primary" id="l-go" type="button">دخول</button>' +
      '<p class="adm-fine">دخول الطالبات من <a href="student.html">صفحة الطالبات</a>.</p>' +
      '</div>';
    app.appendChild(wrap);
    var err = qs('#l-err', wrap);
    function go() {
      var n = (qs('#l-name', wrap).value || '').trim(), p = qs('#l-pass', wrap).value || '';
      if (!n || !p) return setMsg(err, 'اكتبي الاسم وكلمة المرور.', true);
      setMsg(err, 'جارٍ الدخول...');
      TK2.signIn(n, p, A).then(function (s) {
        if (s.role !== 'owner') { TK2.signOut(A); return setMsg(err, 'الحساب ده مش حساب مسؤولة.', true); }
        state.profile = s; dash();
      }).catch(function (e) { setMsg(err, e.message || 'مش قادرة أدخل.', true); });
    }
    qs('#l-go', wrap).addEventListener('click', go);
    qs('#l-pass', wrap).addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  }

  /* ---------------- اللوحة ---------------- */
  function dash() {
    app.innerHTML = '';
    var wrap = el('div', 'adm-wrap');
    wrap.innerHTML =
      '<div class="adm-head"><div><h1>لوحة المسؤولة</h1>' +
      '<span class="adm-sub">' + esc((state.profile && state.profile.name) || '') + '</span></div>' +
      '<div class="adm-head-actions">' +
      '<a class="btn ghost small" href="../index.html">المنصة</a>' +
      '<a class="btn ghost small" href="student.html">دخول الطالبات</a>' +
      '<a class="btn ghost small" href="guide.html">دليل الاستخدام</a>' +
      '<button class="btn ghost small" id="out" type="button">خروج</button></div></div>';
    app.appendChild(wrap);
    qs('#out', wrap).addEventListener('click', function () { TK2.signOut(A); state.profile = null; loginScreen(''); });

    wrap.appendChild(platformCard());
    wrap.appendChild(usersCard());
    wrap.appendChild(groupsCard());
    wrap.appendChild(contentCard());
    wrap.appendChild(passCard());
    wrap.appendChild(notesCard());
    loadAll();
  }

  /* ---------------- المنصة كلها ---------------- */
  function platformCard() {
    var card = el('div', 'adm-card');
    card.innerHTML =
      '<h2>المنصة كلها</h2>' +
      '<p class="adm-sub" id="pf-now">جارٍ التحميل...</p>' +
      '<div class="radios">' +
      '<label><input type="radio" name="pf" value="all" id="pf-all"> مفتوحة للجميع</label>' +
      '<label><input type="radio" name="pf" value="group" id="pf-grp"> تظهر لمجموعة بس</label>' +
      '</div>' +
      '<div class="row2">' +
      '<label class="fld"><span>المجموعة</span><select id="pf-group"></select></label>' +
      '<div style="display:flex;align-items:flex-end;padding-bottom:12px">' +
      '<button class="btn primary" id="pf-save" type="button">حفظ</button>' +
      '<span class="adm-msg" id="pf-msg"></span></div>' +
      '</div>' +
      '<p class="adm-fine">الوضع الطبيعي: مفتوحة للجميع. الاختيار التاني <b>فلتر عرض</b> في صفحة الطالبات — مش قفل على صفحات الرياضات، لأنها صفحات عامة ونص الفصول فيها موجود لأي حد عنده الرابط. وترجعيها للجميع في أي وقت.</p>';
    qs('#pf-save', card).addEventListener('click', function () {
      var v = qs('#pf-grp', card).checked ? 'group' : 'all';
      var g = qs('#pf-group', card).value || null;
      if (v === 'group' && !g) return setMsg(qs('#pf-msg', card), 'اختاري المجموعة الأول.', true);
      TK2.rpc('tk2_platform_set', { p_visibility: v, p_group: v === 'group' ? g : null }, A)
        .then(function () { state.platform = { visibility: v, group_id: v === 'group' ? g : null }; paintPlatform(); setMsg(qs('#pf-msg', card), 'تم الحفظ.'); })
        .catch(function (e) { setMsg(qs('#pf-msg', card), e.message || 'مش قادرة أحفظ.', true); });
    });
    return card;
  }
  function paintPlatform() {
    var card = qs('#pf-now'); if (!card) return;
    var p = state.platform || { visibility: 'all' };
    var gname = '';
    (state.groups || []).forEach(function (g) { if (g.id === p.group_id) gname = g.name; });
    card.innerHTML = p.visibility === 'all'
      ? 'دلوقتي: <b>مفتوحة للجميع</b> — أي حد يقدر يشوف المحتوى المتاح للجميع من غير تسجيل دخول.'
      : 'دلوقتي: <b>بتظهر لمجموعة «' + esc(gname || '') + '»</b> — ده فلتر عرض في صفحة الطالبات: غير أعضاء المجموعة مش هيشوفوا المحتوى هناك، لكن صفحات الرياضات نفسها لسه مفتوحة لأي حد عنده الرابط.';
    var all = qs('#pf-all'), grp = qs('#pf-grp'), sel = qs('#pf-group');
    if (all) all.checked = p.visibility === 'all';
    if (grp) grp.checked = p.visibility !== 'all';
    if (sel) sel.value = p.group_id || '';
  }

  /* ---------------- المستخدمون ---------------- */
  function usersCard() {
    var card = el('div', 'adm-card');
    card.innerHTML =
      '<h2>المستخدمون <span class="count" id="p-count">٠</span></h2>' +
      '<p class="adm-sub">أضيفي واحدة واحدة، أو ارفعي ملف إكسيل فيه الأسماء وكلمات المرور مرة واحدة.</p>' +
      '<div class="row3">' +
      '<label class="fld"><span>الاسم</span><input id="p-name" type="text" placeholder="مثال: مريم أحمد محمد"></label>' +
      '<label class="fld"><span>كلمة المرور</span><input id="p-pass" type="text" dir="ltr" placeholder="٦ أحرف على الأقل"></label>' +
      '<label class="fld"><span>المجموعة (اختياري)</span><select id="p-group"></select></label>' +
      '</div>' +
      '<button class="btn primary" id="p-add" type="button">إضافة</button>' +
      '<span class="adm-msg" id="p-msg"></span>' +
      '<div class="adm-head-actions" style="margin-top:18px">' +
      '<label class="btn ghost file-btn">رفع ملف إكسيل<input type="file" id="x-file" accept=".xlsx,.xls,.csv" hidden></label>' +
      '<button class="btn ghost" id="x-tpl" type="button">تنزيل نموذج للملف</button>' +
      '</div>' +
      '<div id="x-out"></div>' +
      '<div id="p-list" style="margin-top:16px"></div>';
    qs('#p-add', card).addEventListener('click', function () {
      var n = (qs('#p-name', card).value || '').trim(), p = (qs('#p-pass', card).value || '').trim(), g = qs('#p-group', card).value || null;
      if (n.length < 3) return setMsg(qs('#p-msg', card), 'اكتبي الاسم كامل.', true);
      if (p.length < 6) return setMsg(qs('#p-msg', card), 'كلمة المرور قصيرة: ٦ أحرف على الأقل.', true);
      setMsg(qs('#p-msg', card), 'جارٍ الإضافة...');
      TK2.rpc('tk2_person_add', { p_name: n, p_pass: p, p_login: null, p_groups: g ? [g] : null }, A)
        .then(function (r) {
          qs('#p-name', card).value = ''; qs('#p-pass', card).value = '';
          setMsg(qs('#p-msg', card), 'أُضيفت ' + (r.name || n) + '.');
          loadPeople();
        })
        .catch(function (e) { setMsg(qs('#p-msg', card), e.message || 'مش قادرة أضيف.', true); });
    });
    qs('#x-tpl', card).addEventListener('click', function () {
      TK2.download('نموذج-الطالبات.csv', '\ufeffالاسم,كلمة المرور,المجموعة\r\nمريم أحمد محمد,123456,المجموعة أ\r\nسارة علي حسن,,المجموعة ب\r\n', 'text/csv;charset=utf-8');
    });
    qs('#x-file', card).addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      uploadSheet(f, card);
      e.target.value = '';
    });
    return card;
  }

  function uploadSheet(file, card) {
    var out = qs('#x-out', card);
    out.innerHTML = '<p class="adm-fine">جارٍ قراءة الملف...</p>';
    var readIt = /\.csv$/i.test(file.name)
      ? file.text().then(function (t) { return t.replace(/^\ufeff/, '').split(/\r?\n/).map(function (l) { return l.split(','); }); })
      : file.arrayBuffer().then(function (buf) {
          if (typeof XLSX === 'undefined') throw new Error('مش قادرة أقرأ ملف إكسيل دلوقتي. جرّبي تحفظيه CSV.');
          var wb = XLSX.read(buf, { type: 'array' });
          var sh = wb.Sheets[wb.SheetNames[0]];
          return XLSX.utils.sheet_to_json(sh, { header: 1, blankrows: false, defval: '' });
        });
    readIt.then(function (rows) {
      rows = (rows || []).filter(function (r) { return r && String(r.join('')).trim() !== ''; });
      if (!rows.length) throw new Error('الملف فاضي.');
      var map = { name: -1, pass: -1, group: -1, login: -1 };
      (rows[0] || []).forEach(function (c, i) {
        var t = String(c || '').trim().toLowerCase();
        if (map.name < 0 && /اسم|name/.test(t) && !/دخول|login|user/.test(t)) map.name = i;
        else if (map.pass < 0 && /باس|سر|pass|كلم/.test(t)) map.pass = i;
        else if (map.group < 0 && /مجموع|group|صف|فصل|class/.test(t)) map.group = i;
        else if (map.login < 0 && /دخول|login|user/.test(t)) map.login = i;
      });
      var start = 1;
      if (map.name < 0) { map = { name: 0, pass: 1, group: 2, login: -1 }; start = 0; }
      var items = [];
      rows.slice(start).forEach(function (r) {
        var name = String(r[map.name] == null ? '' : r[map.name]).trim();
        if (!name) return;
        items.push({
          name: name,
          pass: map.pass >= 0 ? String(r[map.pass] == null ? '' : r[map.pass]).trim() : '',
          group: map.group >= 0 ? String(r[map.group] == null ? '' : r[map.group]).trim() : '',
          login: map.login >= 0 ? String(r[map.login] == null ? '' : r[map.login]).trim() : ''
        });
      });
      if (!items.length) throw new Error('مفيش أسماء في الملف.');
      out.innerHTML = '<p class="adm-fine">جارٍ الإضافة: ' + ar(items.length) + ' اسم...</p>';
      return TK2.rpc('tk2_people_bulk', { p_rows: items }, A);
    }).then(function (res) {
      state.lastBulk = res;
      paintBulk(res, out);
      loadPeople();
    }).catch(function (e) {
      out.innerHTML = '<div class="adm-err">' + esc(e.message || 'مش قادرة أقرأ الملف.') + '</div>';
    });
  }

  function paintBulk(res, out) {
    var rows = (res && res.rows) || [];
    var ok = rows.filter(function (r) { return r.status === 'ok'; });
    var bad = rows.filter(function (r) { return r.status !== 'ok'; });
    var gen = ok.filter(function (r) { return r.pass; });
    var h = '<p class="adm-msg" style="margin:10px 0">أُضيف ' + ar(ok.length) + ' من ' + ar(rows.length) + '.</p>';
    if (bad.length) {
      h += '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>الاسم</th><th>السبب</th></tr></thead><tbody>' +
        bad.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td class="wrap-cell">' + esc(r.reason || 'مرفوض') + '</td></tr>'; }).join('') +
        '</tbody></table></div>';
    }
    if (gen.length) {
      h += '<h3 style="margin:16px 0 8px;color:var(--navy);font-size:17px">كلمات مرور اتولدت من عندنا (الملف مكان فيهاش كلمة مرور)</h3>' +
        '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>الاسم</th><th>كلمة المرور</th></tr></thead><tbody>' +
        gen.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td><b dir="ltr">' + esc(r.pass) + '</b></td></tr>'; }).join('') +
        '</tbody></table></div>' +
        '<div class="adm-head-actions"><button class="btn ghost" id="x-dl" type="button">تنزيل كلمات المرور</button></div>' +
        '<p class="adm-fine">الملف ده فيه كلمات المرور، سلّميه للطالبات أو امسحيه بعد ما تسجّليهم.</p>';
    }
    out.innerHTML = h;
    var dl = qs('#x-dl', out);
    if (dl) dl.addEventListener('click', function () {
      var csv = '\ufeffالاسم,كلمة المرور\r\n' + gen.map(function (r) { return '"' + String(r.name).replace(/"/g, '""') + '","' + r.pass + '"'; }).join('\r\n');
      TK2.download('كلمات-المرور.csv', csv, 'text/csv;charset=utf-8');
    });
  }

  function loadPeople() {
    return TK2.rpc('tk2_people_list', {}, A).then(function (rows) {
      state.people = rows || [];
      paintPeople();
      fillGroupSelects();
    }).catch(function (e) {
      var box = qs('#p-list'); if (box) box.innerHTML = '<div class="adm-err">' + esc(e.message || '') + '</div>';
    });
  }

  function paintPeople() {
    var box = qs('#p-list'); if (!box) return;
    var cnt = qs('#p-count'); if (cnt) cnt.textContent = ar(state.people.length);
    if (!state.people.length) { box.innerHTML = '<p class="adm-fine">مفيش مستخدمين غيرك لحد الآن.</p>'; return; }
    box.innerHTML =
      '<label class="fld"><span>بحث بالاسم</span><input id="p-q" type="text" placeholder="اكتبي حرف من الاسم"></label>' +
      '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>#</th><th>الاسم</th><th>المجموعة</th><th>الحالة</th><th></th></tr></thead><tbody id="p-tb"></tbody></table></div>';
    var tb = qs('#p-tb', box), q = qs('#p-q', box);
    function paint() {
      var f = (q.value || '').trim().toLowerCase();
      var list = state.people.filter(function (p) { return !f || String(p.name).toLowerCase().indexOf(f) >= 0 || String(p.login).toLowerCase().indexOf(f) >= 0; });
      tb.innerHTML = list.map(function (p, i) {
        var gs = (p.groups || []).map(function (g) { return '<span class="chip">' + esc(g.name) + '</span>'; }).join(' ');
        var isOwner = p.role === 'owner';
        return '<tr><td>' + ar(i + 1) + '</td>' +
          '<td>' + esc(p.name) + (isOwner ? ' <span class="pill grp">مسؤولة</span>' : '') + '</td>' +
          '<td class="wrap-cell">' + (gs || '—') + '</td>' +
          '<td>' + (p.active ? '<span class="pill on">مفعّلة</span>' : '<span class="pill off">موقوفة</span>') + '</td>' +
          '<td class="wrap-cell">' +
          (isOwner ? '<button class="mini" data-link="' + p.id + '" type="button">لينك تعيين كلمة المرور</button>' :
            '<button class="mini" data-link="' + p.id + '" type="button">لينك تعيين كلمة المرور</button>' +
            '<button class="mini" data-pass="' + p.id + '" type="button">كلمة مرور جديدة</button>' +
            '<button class="mini" data-groups="' + p.id + '" type="button">المجموعات</button>' +
            '<button class="mini" data-toggle="' + p.id + '" type="button">' + (p.active ? 'إيقاف' : 'تفعيل') + '</button>' +
            '<button class="mini danger" data-del="' + p.id + '" type="button">حذف</button>') +
          '</td></tr>';
      }).join('') || '<tr><td colspan="5">مفيش نتائج.</td></tr>';
    }
    q.addEventListener('input', paint);
    paint();
    box.addEventListener('click', function (ev) {
      var t = ev.target; if (!t || t.tagName !== 'BUTTON') return;
      var id = t.getAttribute('data-link');
      if (id) return linkModal(id);
      id = t.getAttribute('data-pass');
      if (id) return passModal(id);
      id = t.getAttribute('data-groups');
      if (id) return groupsModal(id);
      id = t.getAttribute('data-toggle');
      if (id) {
        var p = state.people.filter(function (x) { return x.id === id; })[0];
        return TK2.rpc('tk2_person_update', { p_id: id, p_name: null, p_active: !p.active }, A)
          .then(loadPeople).catch(function (e) { alert(e.message || 'مش قادرة أعدّل.'); });
      }
      id = t.getAttribute('data-del');
      if (id) {
        var who = state.people.filter(function (x) { return x.id === id; })[0];
        if (!confirm('حذف ' + (who ? who.name : '') + ' من القائمة نهائي؟')) return;
        return TK2.rpc('tk2_person_del', { p_id: id }, A)
          .then(loadPeople).catch(function (e) { alert(e.message || 'مش قادرة أحذف.'); });
      }
    });
  }

  function linkModal(id) {
    var p = state.people.filter(function (x) { return x.id === id; })[0];
    var body = el('div');
    body.innerHTML = '<p class="adm-fine" style="margin:0 0 10px">لينك بيشتغل مرة واحدة، و<span style="font-weight:700">' + esc(p ? p.name : '') + '</span> تختار بيه كلمة مرورها بنفسها من غير ما حد يعرفها. صلاحيته ٧ أيام.</p>' +
      '<div class="adm-err" id="m-err">جارٍ التجهيز...</div>';
    TK2.modal('لينك تعيين كلمة المرور', body, function (close) { close(); }, 'إغلاق');
    TK2.rpc('tk2_pw_token_create', { p_id: id }, A).then(function (tok) {
      var base = location.origin + location.pathname.replace(/[^\/]*$/, '');
      var url = base + 'set-password.html?t=' + tok;
      var err = qs('#m-err', body);
      if (err) { err.style.color = '#1e7a37'; err.textContent = ''; }
      var box = el('div');
      box.innerHTML = '<label class="fld"><span>اللينك</span><input id="m-url" type="text" dir="ltr" readonly value="' + esc(url) + '"></label>' +
        '<div class="adm-head-actions"><button class="btn ghost" id="m-copy" type="button">نسخ اللينك</button></div>' +
        '<p class="adm-fine">ابعتي اللينك لها، وهي تفتحه وتحط كلمة المرور. بعد ما تحطها، اللينك بيلغي نفسه.</p>';
      body.appendChild(box);
      qs('#m-url', body).addEventListener('focus', function () { this.select(); });
      qs('#m-copy', body).addEventListener('click', function () {
        var inp = qs('#m-url', body); inp.select();
        try { document.execCommand('copy'); } catch (e) {}
        this.textContent = 'اتنسخ';
      });
    }).catch(function (e) {
      var err = qs('#m-err', body);
      if (err) { err.style.color = 'var(--red)'; err.textContent = e.message || 'مش قادرة أعمل اللينك.'; }
    });
  }

  function passModal(id) {
    var p = state.people.filter(function (x) { return x.id === id; })[0];
    var body = el('div');
    body.innerHTML = '<p class="adm-fine" style="margin:0 0 10px">كلمة مرور جديدة لـ <b>' + esc(p ? p.name : '') + '</b>. قوليهالها، وهي تدخل بيها.</p>' +
      '<label class="fld"><span>كلمة المرور (٦ أحرف على الأقل)</span><input id="m-pass" type="text" dir="ltr"></label><div class="adm-err" id="m-err"></div>';
    TK2.modal('كلمة مرور جديدة', body, function (close, btn) {
      var v = (qs('#m-pass', body).value || '').trim(), err = qs('#m-err', body);
      if (v.length < 6) return setMsg(err, '٦ أحرف على الأقل.', true);
      btn.disabled = true;
      TK2.rpc('tk2_person_pass', { p_id: id, p_pass: v }, A)
        .then(function () { close(); loadPeople(); })
        .catch(function (e) { btn.disabled = false; setMsg(err, e.message || 'مش قادرة أحفظ.', true); });
    }, 'حفظ');
  }

  function groupsModal(id) {
    var p = state.people.filter(function (x) { return x.id === id; })[0];
    var mine = (p.groups || []).map(function (g) { return g.id; });
    var body = el('div');
    if (!state.groups.length) {
      body.innerHTML = '<p class="adm-fine">مفيش مجموعات لسه. اعملي مجموعة الأول من كارت «المجموعات».</p>';
    } else {
      body.innerHTML = '<p class="adm-fine" style="margin:0 0 10px">المجموعات اللي <b>' + esc(p.name) + '</b> فيها:</p>' +
        state.groups.map(function (g) {
          return '<label class="chk"><input type="checkbox" value="' + g.id + '"' + (mine.indexOf(g.id) >= 0 ? ' checked' : '') + '> ' + esc(g.name) + '</label>';
        }).join('');
    }
    TK2.modal('المجموعات', body, function (close, btn) {
      var ids = TK2.qsa('input[type=checkbox]', body).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      btn.disabled = true;
      TK2.rpc('tk2_person_groups', { p_id: id, p_groups: ids }, A)
        .then(function () { close(); loadPeople(); })
        .catch(function (e) { btn.disabled = false; alert(e.message || 'مش قادرة أحفظ.'); });
    }, 'حفظ');
  }

  /* ---------------- المجموعات ---------------- */
  function groupsCard() {
    var card = el('div', 'adm-card');
    card.innerHTML =
      '<h2>المجموعات</h2>' +
      '<p class="adm-sub">المجموعة وسيلة تجميعي بيها ناس مع بعض. الطالبة الواحدة تنفع تبقى في أكتر من مجموعة (مثلاً «كرة السلة» و«الرماية»)، والمجموعة الواحدة تنفع يظهر لها أكتر من فصل.</p>' +
      '<div class="row2">' +
      '<label class="fld"><span>اسم مجموعة جديدة</span><input id="g-name" type="text" placeholder="مثال: الفرقة الأولى - شعبة أ"></label>' +
      '<div style="display:flex;align-items:flex-end;padding-bottom:12px">' +
      '<button class="btn primary" id="g-add" type="button">إضافة مجموعة</button>' +
      '<span class="adm-msg" id="g-msg"></span></div>' +
      '</div>' +
      '<div id="g-list"></div>';
    qs('#g-add', card).addEventListener('click', function () {
      var n = (qs('#g-name', card).value || '').trim();
      if (n.length < 2) return setMsg(qs('#g-msg', card), 'اكتبي اسم المجموعة.', true);
      setMsg(qs('#g-msg', card), 'جارٍ الإضافة...');
      TK2.rpc('tk2_group_add', { p_name: n }, A)
        .then(function () { qs('#g-name', card).value = ''; setMsg(qs('#g-msg', card), 'أُضيفت.'); loadGroups(); })
        .catch(function (e) { setMsg(qs('#g-msg', card), e.message || 'مش قادرة أضيف.', true); });
    });
    return card;
  }

  function loadGroups() {
    return TK2.rpc('tk2_groups_list', {}, A).then(function (rows) {
      state.groups = rows || [];
      paintGroups(); fillGroupSelects();
    }).catch(function () {});
  }
  function paintGroups() {
    var box = qs('#g-list'); if (!box) return;
    if (!state.groups.length) { box.innerHTML = '<p class="adm-fine">مفيش مجموعات. لو مش محتاجة مجموعات، سيبك منها.</p>'; return; }
    box.innerHTML = '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>المجموعة</th><th>عدد الأفراد</th><th></th></tr></thead><tbody>' +
      state.groups.map(function (g) {
        return '<tr><td>' + esc(g.name) + '</td><td>' + ar(g.members) + '</td>' +
          '<td><button class="mini" data-ren="' + g.id + '" type="button">تغيير الاسم</button>' +
          '<button class="mini danger" data-gdel="' + g.id + '" type="button">حذف</button></td></tr>';
      }).join('') + '</tbody></table></div>';
    box.onclick = function (ev) {
      var t = ev.target; if (!t || t.tagName !== 'BUTTON') return;
      var id = t.getAttribute('data-ren');
      if (id) {
        var g = state.groups.filter(function (x) { return x.id === id; })[0];
        var n = prompt('الاسم الجديد للمجموعة:', g ? g.name : '');
        if (!n || !n.trim()) return;
        return TK2.rpc('tk2_group_rename', { p_id: id, p_name: n.trim() }, A)
          .then(loadGroups).catch(function (e) { alert(e.message || ''); });
      }
      id = t.getAttribute('data-gdel');
      if (id) {
        if (!confirm('حذف المجموعة؟ المحتوى اللي كان مخصص لها هيبقى للجميع، والأفراد مش هيتحذفوا.')) return;
        return TK2.rpc('tk2_group_del', { p_id: id }, A).then(function () { loadGroups(); loadContent(); loadPlatform(); })
          .catch(function (e) { alert(e.message || ''); });
      }
    };
  }
  function fillGroupSelects() {
    var opts = '<option value="">— من غير مجموعة —</option>' + state.groups.map(function (g) {
      return '<option value="' + g.id + '">' + esc(g.name) + '</option>';
    }).join('');
    var sel = qs('#p-group'); if (sel) sel.innerHTML = opts;
    var pf = qs('#pf-group');
    if (pf) {
      var keep = pf.value;
      pf.innerHTML = '<option value="">— اختاري —</option>' + state.groups.map(function (g) {
        return '<option value="' + g.id + '">' + esc(g.name) + '</option>';
      }).join('');
      pf.value = keep;
      paintPlatform();
    }
    var box = qs('#c-list');
    if (box) paintContent();
  }

  /* ---------------- المحتوى ---------------- */
  function contentCard() {
    var card = el('div', 'adm-card');
    card.innerHTML =
      '<h2>المحتوى: مين يظهر له</h2>' +
      '<p class="adm-sub">كل فصل متاح للجميع بشكل طبيعي. اضغطي «مين يظهر له» جنب الفصل واختاري «للجميع» أو مجموعة معينة (وتقدري تعلّمي أكتر من مجموعة)، وترجعيه للجميع بنفس الطريقة.</p>' +
      '<p class="adm-fine" style="margin:-6px 0 12px">ده <b>فلتر عرض</b> في صفحة الطالبات: بيحدد مين يشوف الفصل في الصفحة دي. أما صفحات الرياضات نفسها فمفتوحة لأي حد عنده الرابط، لأن نص الفصول جزء من الصفحة العامة.</p>' +
      '<div class="adm-head-actions"><button class="btn ghost small" id="c-all" type="button">رجّعي كل المحتوى للجميع</button>' +
      '<span class="adm-msg" id="c-msg"></span></div>' +
      '<div id="c-list"><p class="adm-fine">جارٍ التحميل...</p></div>';
    qs('#c-all', card).addEventListener('click', function () {
      if (!confirm('كل المحتوى هيبقى متاح للجميع تاني؟')) return;
      var jobs = state.content.filter(function (c) { return c.visibility !== 'all'; })
        .map(function (c) { return TK2.rpc('tk2_content_set_groups', { p_id: c.id, p_public: true, p_groups: null }, A); });
      Promise.all(jobs).then(function () { setMsg(qs('#c-msg', card), 'تم.'); loadContent(); })
        .catch(function (e) { setMsg(qs('#c-msg', card), e.message || '', true); });
    });
    return card;
  }

  function syncContent() {
    return Promise.all(Object.keys(SPORTS).map(function (s) { return TK2.readChapters(s); }))
      .then(function (lists) {
        var items = [];
        lists.forEach(function (l) { items = items.concat(l); });
        if (!items.length) return null;
        return TK2.rpc('tk2_content_sync', { p_items: items }, A);
      }).catch(function () { return null; });
  }

  function loadContent() {
    return TK2.rpc('tk2_content_list', {}, A).then(function (rows) {
      state.content = rows || [];
      paintContent();
    }).catch(function (e) {
      var box = qs('#c-list'); if (box) box.innerHTML = '<div class="adm-err">' + esc(e.message || '') + '</div>';
    });
  }

  function contentLabel(c) {
    if (c.visibility === 'all') return 'للجميع';
    var names = (c.groups || []).map(function (g) { return g.name; });
    return names.length ? ('مجموعة: ' + names.join(' + ')) : 'مفيش حد';
  }

  function paintContent() {
    var box = qs('#c-list'); if (!box) return;
    if (!state.content.length) { box.innerHTML = '<p class="adm-fine">مفيش محتوى متسجل.</p>'; return; }
    var bySport = {};
    state.content.forEach(function (c) { (bySport[c.sport] = bySport[c.sport] || []).push(c); });
    var h = '';
    Object.keys(bySport).forEach(function (s) {
      h += '<div class="sport-block"><h3>' + esc(SPORTS[s] || s) + '</h3>' +
        '<div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>الفصل</th><th>العنوان</th><th>مين يظهر له</th><th></th></tr></thead><tbody>' +
        bySport[s].map(function (c) {
          var pub = c.visibility === 'all';
          return '<tr><td>' + ar(c.chapter) + '</td><td class="wrap-cell">' + esc(c.title) + '</td>' +
            '<td class="wrap-cell">' + (pub ? '<span class="pill pub">للجميع</span>' : '<span class="pill grp">' + esc(contentLabel(c).replace('مجموعة: ', '')) + '</span>') + '</td>' +
            '<td><button class="mini" data-cg="' + esc(c.id) + '" type="button">تعديل</button></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    });
    box.innerHTML = h;
    box.onclick = function (ev) {
      var t = ev.target;
      if (!t || t.tagName !== 'BUTTON') return;
      var id = t.getAttribute('data-cg');
      if (id) contentGroupsModal(id);
    };
  }

  function contentGroupsModal(id) {
    var c = state.content.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var isPublic = c.visibility === 'all';
    var mine = (c.groups || []).map(function (g) { return g.id; });
    var body = el('div');
    body.innerHTML =
      '<p class="adm-fine" style="margin:0 0 10px">الفصل ' + ar(c.chapter) + ': <b>' + esc(c.title) + '</b></p>' +
      '<label class="chk"><input type="checkbox" id="cg-all"' + (isPublic ? ' checked' : '') + '> <b>للجميع</b> — أي حد، من غير تسجيل دخول</label>' +
      (state.groups.length
        ? state.groups.map(function (g) {
            return '<label class="chk"><input type="checkbox" class="cg-g" value="' + g.id + '"' +
              (!isPublic && mine.indexOf(g.id) >= 0 ? ' checked' : '') + '> ' + esc(g.name) + '</label>';
          }).join('')
        : '<p class="adm-fine">مفيش مجموعات لسه. اعمليها من كارت «المجموعات».</p>') +
      '<div class="adm-err" id="cg-err"></div>';
    TK2.modal('مين يظهر له', body, function (close, btn) {
      var pub = qs('#cg-all', body).checked;
      var ids = TK2.qsa('.cg-g', body).filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
      var err = qs('#cg-err', body);
      if (!pub && !ids.length) return setMsg(err, 'علّمي «للجميع» أو مجموعة واحدة على الأقل.', true);
      btn.disabled = true;
      TK2.rpc('tk2_content_set_groups', { p_id: id, p_public: pub, p_groups: ids }, A)
        .then(function () { close(); setMsg(qs('#c-msg'), 'تم الحفظ.'); loadContent(); })
        .catch(function (e) { btn.disabled = false; setMsg(err, e.message || 'مش قادرة أحفظ.', true); });
    }, 'حفظ');
  }

  function loadPlatform() {
    return TK2.rpc('tk2_platform_get', {}, A).then(function (v) {
      state.platform = v || { visibility: 'all' };
      paintPlatform();
    }).catch(function () {});
  }

  /* ---------------- كلمة المرور ---------------- */
  function passCard() {
    var card = el('div', 'adm-card');
    card.innerHTML =
      '<h2>كلمة المرور بتاعتك</h2>' +
      '<div class="row2">' +
      '<label class="fld"><span>كلمة المرور الجديدة</span><input id="np1" type="password" dir="ltr" autocomplete="new-password"></label>' +
      '<label class="fld"><span>تأكيد كلمة المرور</span><input id="np2" type="password" dir="ltr" autocomplete="new-password"></label>' +
      '</div>' +
      '<button class="btn ghost" id="np-go" type="button">حفظ كلمة المرور</button>' +
      '<span class="adm-msg" id="np-msg"></span>';
    qs('#np-go', card).addEventListener('click', function () {
      var a = qs('#np1', card).value || '', b = qs('#np2', card).value || '';
      if (a.length < 6) return setMsg(qs('#np-msg', card), '٦ أحرف على الأقل.', true);
      if (a !== b) return setMsg(qs('#np-msg', card), 'كلمتا المرور غير متطابقتين.', true);
      TK2.changeOwnPassword(a, A).then(function () {
        setMsg(qs('#np-msg', card), 'تم الحفظ.');
        qs('#np1', card).value = ''; qs('#np2', card).value = '';
      }).catch(function (e) { setMsg(qs('#np-msg', card), e.message || 'مش قادرة أحفظ.', true); });
    });
    return card;
  }

  function notesCard() {
    var card = el('div', 'adm-card note-card');
    card.innerHTML =
      '<h2>ملاحظات</h2>' +
      '<ul>' +
      '<li>الأسماء وكلمات المرور محفوظة في قاعدة بيانات المنصة، مش في أي ملف على الموقع، ومحدش يقدر يقراها غير من اللوحة دي.</li>' +
      '<li>أي محتوى سايبه على «للجميع» بيفضل مفتوح للكل من غير تسجيل دخول زي ما هو.</li>' +
      '<li>لو مسحتي مجموعة، المحتوى اللي كان مخصص لها بيرجع للجميع، والأفراد مش بيتحذفوا.</li>' +
      '<li>لو نسيتِ كلمة مرورك، مش هينفع تستعيديها من هنا؛ خلي حد تاني مسؤول معاك.</li>' +
      '</ul>';
    return card;
  }

  function loadAll() {
    return loadGroups().then(function () { return syncContent(); })
      .then(function () { return Promise.all([loadPeople(), loadContent(), loadPlatform()]); })
      .catch(function () {});
  }

  function freshStart(note) {
    return TK2.rpcAnon('tk2_needs_setup', {}).then(function (need) {
      if (need) setupScreen(); else loginScreen(note || '');
    }).catch(function () { loginScreen(note || ''); });
  }

  function boot() {
    var s = A.get();
    if (!s) return freshStart('');
    TK2.ensure(A).then(function () { return TK2.rpc('tk2_my_profile', {}, A); })
      .then(function (p) {
        if (!p || p.role !== 'owner') { TK2.signOut(A); return freshStart('سجّلي دخول من جديد.'); }
        state.profile = p; dash();
      })
      .catch(function (e) { TK2.signOut(A); freshStart(e.message || ''); });
  }

  boot();
})();
