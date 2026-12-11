/* قفل الفصول المقصورة على صفحات الرياضات.
   ملف اختياري: بيشتغل بس لو الصفحة ضافت السطر <script src="admin/gate.js"></script>.
   لو مفيش أي محتوى مقصور، مبيعملش أي حاجة. */
(function () {
  var SB = 'https://qsaygcxbxpznyylhmdou.supabase.co';
  var KEY = 'sb_publishable_6VuUvs-uAh1dORIwG9-5zg_hvZiLcgw';
  function rpc(name, body, token) {
    var h = { 'apikey': KEY, 'Content-Type': 'application/json' };
    h['Authorization'] = 'Bearer ' + (token || KEY);
    return fetch(SB + '/rest/v1/rpc/' + name, { method: 'POST', headers: h, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.ok ? r.json() : null; });
  }
  function sess() { try { return JSON.parse(localStorage.getItem('tk2-stu-sess-v1') || 'null'); } catch (e) { return null; } }
  function sport() {
    var m = (location.pathname || '').match(/(basketball|volleyball|shooting)\.html$/);
    return m ? m[1] : null;
  }
  function run() {
    var sp = sport(); if (!sp) return;
    rpc('tk2_restricted_ids', {}).then(function (ids) {
      ids = (ids || []).filter(function (id) { return String(id).indexOf(sp + ':') === 0; });
      if (!ids.length) return;
      var s = sess();
      var ready = (s && s.access_token && s.expires_at && s.expires_at > Date.now())
        ? rpc('tk2_my_content', {}, s.access_token)
        : Promise.resolve(null);
      return ready.then(function (rows) {
        var map = {};
        (rows || []).forEach(function (r) { map[r.id] = r.visible; });
        ids.forEach(function (id) {
          if (map[id]) return;
          var ch = String(id).split(':')[1];
          var art = document.getElementById('ch-' + ch);
          if (art) { art.style.display = 'none'; art.setAttribute('data-tk2-locked', '1'); }
          var rail = document.querySelector('a[href="#ch-' + ch + '"]');
          if (rail) { rail.style.opacity = '.45'; rail.style.pointerEvents = 'none'; }
        });
      });
    }).catch(function () {});
  }
  if (document.readyState !== 'loading') run();
  else document.addEventListener('DOMContentLoaded', run);
})();
