/* لوحة المسؤولة — النواة المشتركة */
var TK2 = (function () {
  var SB = 'https://qsaygcxbxpznyylhmdou.supabase.co';
  var KEY = 'sb_publishable_6VuUvs-uAh1dORIwG9-5zg_hvZiLcgw';
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  var SPORTS = { basketball: 'كرة السلة', volleyball: 'الكرة الطائرة', shooting: 'الرماية الأولمبية' };

  function ar(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function store(key) {
    return {
      get: function () { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } },
      set: function (v) { try { if (v) localStorage.setItem(key, JSON.stringify(v)); else localStorage.removeItem(key); } catch (e) {} }
    };
  }
  var admStore = store('tk2-adm-sess-v1'), stuStore = store('tk2-stu-sess-v1');

  function read(r) {
    return r.text().then(function (t) {
      var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
      if (!r.ok) {
        var msg = (j && (j.message || j.msg || j.error_description || j.error)) || ('خطأ ' + r.status);
        var e = new Error(msg); e.status = r.status; e.code = j && (j.code || j.error_code); throw e;
      }
      return j;
    });
  }
  function authPost(path, body) {
    return fetch(SB + '/auth/v1/' + path, {
      method: 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(read);
  }
  function saveTokens(s, r) {
    s.access_token = r.access_token;
    s.refresh_token = r.refresh_token;
    s.expires_at = Date.now() + ((r.expires_in || 3600) * 1000);
    return s;
  }
  function ensure(st) {
    var s = st.get();
    if (!s || !s.access_token) return Promise.reject(new Error('لسه مسجلتيش دخول.'));
    if (s.expires_at && s.expires_at - 60000 > Date.now()) return Promise.resolve(s);
    return authPost('token?grant_type=refresh_token', { refresh_token: s.refresh_token })
      .then(function (r) { saveTokens(s, r); st.set(s); return s; })
      .catch(function () { st.set(null); throw new Error('انتهت الجلسة، سجّلي دخول من جديد.'); });
  }
  function rpcAnon(name, body) {
    return fetch(SB + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(read);
  }
  function rpc(name, body, st) {
    return ensure(st).then(function (s) {
      return fetch(SB + '/rest/v1/rpc/' + name, {
        method: 'POST',
        headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + s.access_token, 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {})
      }).then(read);
    });
  }
  function signIn(loginName, pass, st) {
    return rpcAnon('tk2_login_email', { p_login: loginName }).then(function (email) {
      if (!email) throw new Error('مفيش حساب بالاسم ده. اتأكدي من الاسم زي ما كتبتيه للمسؤولة.');
      return authPost('token?grant_type=password', { email: email, password: pass });
    }).then(function (r) {
      var s = { login: loginName };
      saveTokens(s, r); st.set(s);
      return rpc('tk2_my_profile', {}, st).then(function (p) {
        if (!p) throw new Error('الحساب مش مفعّل. كلّمي المسؤولة.');
        s.name = p.name; s.role = p.role; s.groups = p.groups || []; st.set(s); return s;
      });
    }).catch(function (e) {
      var t = (e && e.message) || '';
      if (/invalid|grant|credentials/i.test(t)) throw new Error('الاسم أو كلمة المرور غير صحيحة.');
      throw e;
    });
  }
  function signOut(st) { st.set(null); }
  function changeOwnPassword(pass, st) {
    return ensure(st).then(function (s) {
      return fetch(SB + '/auth/v1/user', {
        method: 'PUT',
        headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + s.access_token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pass })
      }).then(read);
    });
  }
  function readChapters(sport) {
    return fetch('../' + sport + '.html', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var out = [];
      qsa('article.chapter', doc).forEach(function (a) {
        var m = (a.id || '').match(/^ch-(\d+)$/);
        if (!m) return;
        var h = a.querySelector('h2');
        out.push({ sport: sport, chapter: parseInt(m[1], 10), title: (h ? h.textContent : '').trim() });
      });
      return out;
    }).catch(function () { return []; });
  }
  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function modal(title, bodyNode, onSave, saveLabel) {
    var back = el('div', 'tk-modal-back');
    var box = el('div', 'tk-modal');
    var head = el('h3', null, esc(title));
    box.appendChild(head);
    box.appendChild(bodyNode);
    var row = el('div', 'tk-modal-actions');
    var cancel = el('button', 'btn ghost', 'إلغاء'); cancel.type = 'button';
    var save = el('button', 'btn primary', saveLabel || 'حفظ'); save.type = 'button';
    row.appendChild(cancel); row.appendChild(save);
    box.appendChild(row); back.appendChild(box); document.body.appendChild(back);
    function close() { if (back.parentNode) back.parentNode.removeChild(back); }
    cancel.addEventListener('click', close);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    save.addEventListener('click', function () { onSave(close, save); });
    return close;
  }
  return {
    SB: SB, KEY: KEY, SPORTS: SPORTS, ar: ar, esc: esc, el: el, qs: qs, qsa: qsa,
    admStore: admStore, stuStore: stuStore, rpc: rpc, rpcAnon: rpcAnon, signIn: signIn,
    signOut: signOut, ensure: ensure, changeOwnPassword: changeOwnPassword,
    readChapters: readChapters, download: download, modal: modal
  };
})();
