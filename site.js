
(function(){
  var AR=['أ','ب','ج','د','هـ','و'];
  var AN='٠١٢٣٤٥٦٧٨٩';
  function ar(n){return String(n).replace(/[0-9]/g,function(d){return AN[+d];});}

  document.querySelectorAll('.quiz:not([data-exam])').forEach(function(quiz){
    var qs=[].slice.call(quiz.querySelectorAll('.q'));
    var state=qs.map(function(){return {done:false,ok:false};});
    var bar=quiz.querySelector('.bar i');
    var out=quiz.querySelector('.score .val');

    function refresh(){
      var ok=state.filter(function(s){return s.ok;}).length;
      var done=state.filter(function(s){return s.done;}).length;
      if(bar) bar.style.width=(ok/qs.length*100)+'%';
      if(out) out.textContent='نتيجتك: '+ar(ok)+' من '+ar(qs.length)+(done<qs.length?'  ·  أجبتِ عن '+ar(done):'');
    }

    qs.forEach(function(q,qi){
      var ans=JSON.parse(q.dataset.ans);
      var multi=q.dataset.multi==='1';
      var opts=[].slice.call(q.querySelectorAll('.opt'));
      var fb=q.querySelector('.fb');
      var btn=q.querySelector('.check');

      function label(i){return AR[i]+') ';}

      function grade(picked){
        var a=[].slice.call(ans).sort().join(',');
        var p=[].slice.call(picked).sort().join(',');
        return a===p;
      }

      function finish(picked){
        state[qi].done=true;
        state[qi].ok=grade(picked);
        opts.forEach(function(o,i){
          o.disabled=true;
          if(ans.indexOf(i)>-1) o.classList.add('ok');
          else if(picked.indexOf(i)>-1) o.classList.add('no');
        });
        if(btn) btn.disabled=true;
        fb.className='fb show '+(state[qi].ok?'ok':'no');
        var wy=q.querySelector('.whysrc');
        var why=wy?wy.textContent.trim():'';
        if(state[qi].ok) fb.textContent='إجابة صحيحة.';
        else if(why) fb.textContent='';
        else fb.textContent='الإجابة الصحيحة: '+ans.map(function(i){return label(i)+opts[i].querySelector('.t').textContent;}).join(' · ');
        if(why){var ws=document.createElement('span');ws.className='why';ws.textContent=why;fb.appendChild(ws);}
        refresh();
      }

      opts.forEach(function(o,i){
        o.addEventListener('click',function(){
          if(state[qi].done) return;
          if(multi){
            o.classList.toggle('sel');
            if(btn) btn.disabled=!q.querySelector('.opt.sel');
          }else{
            opts.forEach(function(x){x.classList.remove('sel');});
            o.classList.add('sel');
            finish([i]);
          }
        });
      });

      if(btn){
        btn.addEventListener('click',function(){
          if(state[qi].done) return;
          var picked=opts.map(function(o,i){return o.classList.contains('sel')?i:-1;}).filter(function(i){return i>=0;});
          if(!picked.length) return;
          finish(picked);
        });
      }
    });

    var reset=quiz.querySelector('.reset');
    if(reset) reset.addEventListener('click',function(){
      qs.forEach(function(q,qi){
        state[qi]={done:false,ok:false};
        q.querySelectorAll('.opt').forEach(function(o){o.disabled=false;o.classList.remove('ok','no','sel');});
        var fb=q.querySelector('.fb'); fb.className='fb'; fb.textContent='';
        var b=q.querySelector('.check'); if(b) b.disabled=true;
      });
      refresh();
    });

    refresh();
  });

  // chapter rail highlight
  var links=[].slice.call(document.querySelectorAll('.rail a[href^="#"]'));
  var targets=links.map(function(a){return document.querySelector(a.getAttribute('href'));}).filter(Boolean);
  if('IntersectionObserver' in window && targets.length){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          links.forEach(function(l){l.classList.toggle('active', l.getAttribute('href')==='#'+e.target.id);});
        }
      });
    },{rootMargin:'-15% 0px -70% 0px',threshold:0});
    targets.forEach(function(t){io.observe(t);});
  }
})();

/* ---------- جدول شولتيه ---------- */
(function(){
  var box = document.querySelector('.schulte');
  if(!box) return;
  var grid = box.querySelector('[data-sh="grid"]');
  var msg  = box.querySelector('[data-sh="msg"]');
  var tEl  = box.querySelector('[data-sh="timer"]');
  var next = 1, t0 = 0, timer = null, running = false;
  function ar2(n){ var s=('0'+n).slice(-2); return s.replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];}); }
  function stop(){ if(timer){clearInterval(timer); timer=null;} running=false; }
  function tick(){ var s=Math.floor((Date.now()-t0)/1000); tEl.textContent = ar2(Math.floor(s/60))+':'+ar2(s%60); }
  function build(){
    stop(); next=1; t0=0; tEl.textContent='٠٠:٠٠'; msg.textContent='';
    var nums=[]; for(var i=1;i<=100;i++) nums.push(i);
    for(var j=nums.length-1;j>0;j--){ var k=Math.floor(Math.random()*(j+1)); var tmp=nums[j]; nums[j]=nums[k]; nums[k]=tmp; }
    grid.innerHTML='';
    nums.forEach(function(n){
      var b=document.createElement('button'); b.type='button'; b.textContent=n; b.setAttribute('data-n', n);
      b.addEventListener('click', function(){ hit(b, n); });
      grid.appendChild(b);
    });
  }
  function hit(b, n){
    if(!running){ running=true; t0=Date.now(); timer=setInterval(tick,250); }
    if(n === next){
      b.classList.add('done'); b.disabled=true; next++;
      if(next>100){ stop(); tick(); msg.textContent='أكملت الجدول كله في '+tEl.textContent+' — سجّلي زمنك تحت.';
        var el=document.getElementById('shSecs'); if(el && !el.value){ el.value=Math.floor((Date.now()-t0)/1000); }
        var nk=document.getElementById('shNick'); if(nk) nk.focus({preventScroll:true}); }
    } else {
      b.classList.add('bad'); setTimeout(function(){ b.classList.remove('bad'); }, 400);
    }
  }
  var btn = box.querySelector('[data-sh="new"]');
  if(btn) btn.addEventListener('click', build);
  build();
})();

/* ---------- تنقل وبحث (تدقيق) ---------- */
(function(){
  function norm(s){
    return (s||'')
      .replace(/[\u064B-\u0652\u0640]/g,'')
      .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
      .replace(/[٠-٩]/g,function(d){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d));})
      .replace(/\s+/g,' ').trim().toLowerCase();
  }
  var items=[];
  document.querySelectorAll('article.chapter').forEach(function(ch){
    var h2=ch.querySelector('h2');
    var chTitle=h2?h2.textContent.replace(/\s+/g,' ').trim():'';
    ch.querySelectorAll('section.section[id]').forEach(function(sec){
      var h3=sec.querySelector('h3');
      var label=h3?h3.textContent.replace(/\s+/g,' ').trim():'';
      items.push({id:sec.id,label:label,ch:chTitle,key:norm(label+' '+chTitle)});
    });
  });
  function search(q,limit){
    var n=norm(q);
    if(!n) return [];
    return items.filter(function(x){return x.key.indexOf(n)>-1;}).slice(0,limit||14);
  }
  function resLink(x){
    return '<a href="#'+x.id+'">'+x.label+' <span style="color:#5b6274;font-size:12.5px">· '+x.ch+'</span></a>';
  }

  /* بحث سطح المكتب داخل الشريط الجانبي */
  var sk=document.getElementById('sk'), skr=document.getElementById('skr');
  if(sk&&skr){
    sk.addEventListener('input',function(){
      if(!sk.value.trim()){ skr.classList.remove('open'); skr.innerHTML=''; return; }
      var res=search(sk.value);
      skr.innerHTML=res.length?res.map(resLink).join(''):'<div class="sk-none">لا نتائج مطابقة.</div>';
      skr.classList.add('open');
    });
    sk.addEventListener('keydown',function(e){
      if(e.key==='Enter'){ e.preventDefault(); var a=skr.querySelector('a'); if(a) a.click(); }
      if(e.key==='Escape'){ sk.value=''; skr.classList.remove('open'); skr.innerHTML=''; }
    });
    skr.addEventListener('click',function(e){ if(e.target.closest('a')){ skr.classList.remove('open'); } });
    document.addEventListener('click',function(e){ if(!sk.contains(e.target)&&!skr.contains(e.target)) skr.classList.remove('open'); });
  }

  /* قائمة الهاتف */
  var nb=document.getElementById('navBtn'), nm=document.getElementById('navMenu');
  if(nb&&nm){
    nb.addEventListener('click',function(){
      var open=nm.classList.toggle('open');
      nb.setAttribute('aria-expanded',open?'true':'false');
    });
    nm.addEventListener('click',function(e){ if(e.target.tagName==='A'){ nm.classList.remove('open'); nb.setAttribute('aria-expanded','false'); } });
  }

  /* زر أعلى الصفحة */
  var tt=document.getElementById('toTop');
  if(tt){
    var onScroll=function(){ tt.classList.toggle('show',window.scrollY>700); };
    window.addEventListener('scroll',onScroll,{passive:true});
    onScroll();
    tt.addEventListener('click',function(){ window.scrollTo(0,0); });
  }

  /* ورقة الفصول على الهاتف */
  if(items.length){
    var btn=document.createElement('button');
    btn.className='sheet-btn'; btn.type='button'; btn.textContent='الفصول والأقسام';
    document.body.appendChild(btn);
    var sheet=document.createElement('div');
    sheet.className='sheet'; sheet.hidden=true;
    sheet.innerHTML='<div class="sheet-in"><div class="sheet-h"><b>الفصول والأقسام</b><button type="button" aria-label="إغلاق">×</button></div>'+
      '<input type="search" placeholder="ابحثي عن مهارة أو موضوع" aria-label="بحث في أقسام الفصول">'+
      '<div class="sheet-list"></div></div>';
    document.body.appendChild(sheet);
    var list=sheet.querySelector('.sheet-list'), inp=sheet.querySelector('input'), cb=sheet.querySelector('.sheet-h button');
    function renderSheet(q){
      var res=q?search(q,60):null, html='';
      if(res){
        html=res.length?res.map(resLink).join(''):'<div class="sk-none" style="padding:14px">لا نتائج مطابقة.</div>';
      }else{
        document.querySelectorAll('article.chapter').forEach(function(ch){
          var h2=ch.querySelector('h2');
          html+='<div class="sh-ch">'+(h2?h2.textContent.replace(/\s+/g,' ').trim():'')+'</div>';
          ch.querySelectorAll('section.section[id]').forEach(function(sec){
            var h3=sec.querySelector('h3');
            html+='<a href="#'+sec.id+'">'+(h3?h3.textContent.replace(/\s+/g,' ').trim():'')+'</a>';
          });
        });
      }
      list.innerHTML=html;
    }
    function openSheet(){ renderSheet(''); inp.value=''; sheet.hidden=false; document.documentElement.style.overflow='hidden'; }
    function closeSheet(){ sheet.hidden=true; document.documentElement.style.overflow=''; }
    btn.addEventListener('click',openSheet);
    cb.addEventListener('click',closeSheet);
    sheet.addEventListener('click',function(e){ if(e.target===sheet||e.target.tagName==='A') closeSheet(); });
    inp.addEventListener('input',function(){ renderSheet(inp.value.trim()); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sheet.hidden) closeSheet(); });
  }
})();

/* ---------- قائمة الترتيب: جدول شولتيه (ألقاب فقط، النتائج في قاعدة البيانات) ---------- */
(function(){
  var card=document.querySelector('.leadcard');
  if(!card) return;
  var SB='https://qsaygcxbxpznyylhmdou.supabase.co';
  var KEY='sb_publishable_6VuUvs-uAh1dORIwG9-5zg_hvZiLcgw';
  var AR=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  var nick=card.querySelector('#shNick'), secs=card.querySelector('#shSecs'),
      btn=card.querySelector('#shSave'), msg=card.querySelector('#shMsg'),
      body=card.querySelector('#shTopBody');
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return AR[+d]; }); }
  function two(n){ return ('0'+n).slice(-2); }
  function fmt(s){ return ar(Math.floor(s/60))+':'+ar(two(s%60)); }
  function esc(s){ return String(s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var SUG=['رامية','قناصة','صيّادة','صقر','نجمة','سهم','برق','قمر','نمرة','ضربة'];
  function makeNick(){
    var b=SUG[Math.floor(Math.random()*SUG.length)];
    return b+' '+ar(10+Math.floor(Math.random()*90));
  }
  function stripMarks(v){ return String(v).replace(/[\u0640\u064B-\u0652]/g,''); }
  function looksLikeName(v){
    var t=stripMarks(v).trim().split(/\s+/).filter(Boolean);
    if(t.length>=3) return true;
    var w=t.filter(function(x){ return /^[\u0621-\u064Aa-zA-Z]{2,}$/.test(x); });
    return w.length>=2;
  }
  var NAMEMSG='اللقب لازم يكون مستعار، مش اسمك. جرّبي لقب زي «رامية ٤٧».';
  function rpc(fn,args){
    return fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'apikey':KEY,'Content-Type':'application/json'},body:JSON.stringify(args||{})})
      .then(function(r){ return r.text().then(function(t){
        var j=null; try{ j=JSON.parse(t); }catch(e){}
        if(!r.ok){ var err=new Error((j&&j.message)||'error'); err.status=r.status; throw err; }
        return j; }); });
  }
  function load(){
    rpc('schulte_top',{p_limit:10}).then(function(rows){
      if(!rows || !rows.length){
        body.innerHTML='<tr><td colspan="3" class="lempty">لسه مفيش نتائج مسجّلة — كوني أول واحدة.</td></tr>';
        return;
      }
      body.innerHTML=rows.map(function(r,i){
        return '<tr><td class="lrank">'+ar(i+1)+'</td><td>'+esc(r.nick)+'</td><td class="ltime">'+fmt(r.seconds)+'</td></tr>';
      }).join('');
    }).catch(function(){
      body.innerHTML='<tr><td colspan="3" class="lempty">تعذّر تحميل القائمة الآن.</td></tr>';
    });
  }
  if(nick && !nick.value) nick.value=makeNick();
  var sug=card.querySelector('#shSuggest');
  if(sug) sug.addEventListener('click', function(){
    nick.value=makeNick();
    msg.textContent='خدي اللقب ده، أو غيّريه للي يعجبك.';
    nick.focus();
  });
  btn.addEventListener('click', function(){
    var n=(nick.value||'').trim(), s=parseInt(secs.value,10);
    if(n.length<2){ msg.textContent='اكتبي لقباً من حرفين على الأقل.'; nick.focus(); return; }
    if(looksLikeName(n)){ msg.textContent=NAMEMSG; nick.focus(); return; }
    if(!s || s<5 || s>3600){ msg.textContent='اكتبي الزمن بالثواني بين ٥ و٣٦٠٠.'; secs.focus(); return; }
    btn.disabled=true; msg.textContent='جارٍ الحفظ…';
    rpc('schulte_save',{p_nick:n,p_seconds:s,p_mode:'full'}).then(function(){
      msg.textContent='تم تسجيل نتيجتك: '+fmt(s)+'.'; secs.value=''; load();
    }).catch(function(e){
      var m=(e&&e.message)||'';
      msg.textContent=(m.indexOf('اللقب')>-1||m.indexOf('الزمن')>-1)?m:('تعذّر الحفظ'+(m?': '+m:'')+'.');
    }).then(function(){ btn.disabled=false; });
  });
  load();
})();

/* ---------- لعبة الفروق العشرة في الرماية ---------- */
(function(){
  var g=document.getElementById('spotGame');
  if(!g) return;
  var hot=document.getElementById('spotHot'),
      cnt=document.getElementById('spotCount'),
      msg=document.getElementById('spotMsg'),
      solve=document.getElementById('spotSolve'),
      again=document.getElementById('spotAgain');
  var SPOTS=[[200,240,38],[680,170,42],[552,330,52],[388,314,36],[255,285,32],
             [457,304,28],[635,90,48],[200,140,30],[300,358,38],[200,384,26]];
  var NS='http://www.w3.org/2000/svg';
  var AR=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  var found=[];
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return AR[+d]; }); }
  function ring(i){
    var c=document.createElementNS(NS,'circle');
    c.setAttribute('cx',SPOTS[i][0]); c.setAttribute('cy',SPOTS[i][1]);
    c.setAttribute('r',SPOTS[i][2]); c.setAttribute('class','ring');
    hot.appendChild(c);
  }
  function paint(){ cnt.textContent=ar(found.length)+' / ١٠'; }
  function reset(){ found=[]; hot.innerHTML=''; msg.textContent=''; paint(); }
  hot.addEventListener('click', function(ev){
    var r=hot.getBoundingClientRect();
    if(!r.width||!r.height) return;
    var x=(ev.clientX-r.left)/r.width*800, y=(ev.clientY-r.top)/r.height*520;
    var best=-1, bd=1e9;
    for(var i=0;i<SPOTS.length;i++){
      var dx=x-SPOTS[i][0], dy=y-SPOTS[i][1], d=Math.sqrt(dx*dx+dy*dy);
      if(d<=SPOTS[i][2] && d<bd){ bd=d; best=i; }
    }
    if(best<0){ msg.textContent='مش هنا… جرّبي تاني.'; return; }
    if(found.indexOf(best)>-1){ msg.textContent='دي واحدة لقيتيها قبل كده.'; return; }
    found.push(best); ring(best); paint(); msg.textContent='';
    if(found.length===SPOTS.length){ msg.textContent='برافو! لقيتي الفروق العشرة كلها.'; }
  });
  solve.addEventListener('click', function(){
    for(var i=0;i<SPOTS.length;i++){ if(found.indexOf(i)<0){ found.push(i); ring(i); } }
    paint(); msg.textContent='دول الفروق العشرة كلها.';
  });
  again.addEventListener('click', reset);
  paint();
})();

/* ---------- الاختبار النهائي: تصحيح بعد الإنهاء مع شرح ---------- */
(function(){
  var AN='٠١٢٣٤٥٦٧٨٩';
  function ar(n){return String(n).replace(/[0-9]/g,function(d){return AN[+d];});}
  var ORD=['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة'];
  var AR=['أ','ب','ج','د','هـ','و'];
  function optLabel(o,i){
    if(o.querySelector('img')) return 'الصورة '+(ORD[i]||ar(i+1));
    var t=o.querySelector('.t'); return t?t.textContent:'';
  }
  document.querySelectorAll('.quiz[data-exam="1"]').forEach(function(quiz){
    var qs=[].slice.call(quiz.querySelectorAll('.q'));
    var picks=qs.map(function(){return [];});
    var graded=false;
    var go=quiz.querySelector('.go'), left=quiz.querySelector('.left'),
        res=quiz.querySelector('.exam-res'), reset=quiz.querySelector('.reset');

    function refresh(){
      if(graded) return;
      var n=picks.filter(function(p){return p.length>0;}).length;
      if(left) left.textContent='أجبتِ عن '+ar(n)+' من '+ar(qs.length);
      if(go) go.disabled=(n<qs.length);
    }

    qs.forEach(function(q,qi){
      var multi=q.getAttribute('data-multi')==='1';
      var opts=[].slice.call(q.querySelectorAll('.opt'));
      opts.forEach(function(o,i){
        o.addEventListener('click',function(){
          if(graded) return;
          if(multi){
            var at=picks[qi].indexOf(i);
            if(at>-1){picks[qi].splice(at,1);o.classList.remove('sel');}
            else{picks[qi].push(i);o.classList.add('sel');}
          }else{
            picks[qi]=[i];
            opts.forEach(function(x){x.classList.remove('sel');});
            o.classList.add('sel');
          }
          refresh();
        });
      });
    });

    function grade(){
      graded=true;
      var ok=0;
      qs.forEach(function(q,qi){
        var want=JSON.parse(q.getAttribute('data-ans')).slice().sort(function(a,b){return a-b;});
        var got=picks[qi].slice().sort(function(a,b){return a-b;});
        var opts=[].slice.call(q.querySelectorAll('.opt'));
        var fb=q.querySelector('.fb');
        var good=(got.join(',')===want.join(','));
        if(good) ok++;
        opts.forEach(function(o,i){
          o.disabled=true;
          if(want.indexOf(i)>-1) o.classList.add('ok');
          else if(got.indexOf(i)>-1) o.classList.add('no');
        });
        fb.innerHTML='';
        fb.className='fb show '+(good?'ok':'no');
        var line=document.createElement('span');
        line.textContent=good?'إجابة صحيحة.':('الإجابة الصحيحة: '+want.map(function(i){return AR[i]+') '+optLabel(opts[i],i);}).join(' · '));
        fb.appendChild(line);
        var why=q.getAttribute('data-why');
        if(why){
          var w=document.createElement('span');
          w.className='why'; w.textContent=why;
          fb.appendChild(w);
        }
      });
      if(left) left.textContent='';
      if(go) go.disabled=true;
      if(res){
        res.innerHTML='';
        res.appendChild(document.createTextNode('نتيجتك: '));
        var b=document.createElement('b'); b.textContent=ar(ok); res.appendChild(b);
        res.appendChild(document.createTextNode(' من '+ar(qs.length)+(ok===qs.length?'، كل الإجابات صحيحة.':'، راجعي الشرح تحت كل سؤال.')));
        res.classList.add('show');
      }
    }

    if(go) go.addEventListener('click',grade);
    if(reset) reset.addEventListener('click',function(){
      graded=false;
      picks=qs.map(function(){return [];});
      qs.forEach(function(q){
        q.querySelectorAll('.opt').forEach(function(o){o.disabled=false;o.classList.remove('ok','no','sel');});
        var fb=q.querySelector('.fb'); fb.className='fb'; fb.innerHTML='';
      });
      if(res){res.classList.remove('show');res.innerHTML='';}
      if(go) go.disabled=true;
      refresh();
    });
    refresh();
  });
})();

/* ================= English version: completion layer (1 January 2027) =================
   Runs only in English mode (html.lang-en). It fills the gaps left by the
   page dictionaries, translates the text the quiz / search / leaderboard
   scripts write at run time, and keeps videos that exist in Arabic only out
   of the English version.
   ===================================================================================== */
(function(){
  var h=document.documentElement;

  /* links whose video no longer exists on YouTube (checked 1 Jan 2027) — dropped in both languages */
  var DEAD_YT={'KbhRzTQClso':1};
  function ytId(href){
    var m=String(href||'').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return m?m[1]:'';
  }
  function dropDeadLinks(){
    [].forEach.call(document.querySelectorAll('a[href*="youtu"]'),function(a){
      var id=ytId(a.getAttribute('href'));
      if(!id||!DEAD_YT[id]) return;
      var card=a.closest('.media')||a.closest('figure')||a.parentNode;
      if(card){ card.style.display='none'; card.setAttribute('data-dead','1'); }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',dropDeadLinks); else dropDeadLinks();

  if(!h.classList.contains('lang-en')) return;

  function hasAr(s){ return /[\u0621-\u064A]/.test(s); }
  function west(s){ return s.replace(/[\u0660-\u0669]/g,function(c){ return String(c.charCodeAt(0)-0x0660); }); }
  function norm(s){ return s.replace(/[\u064B-\u0652\u0640]/g,'').replace(/\s+/g,' ').trim(); }
  var LET={'أ':'A','إ':'A','آ':'A','ب':'B','ج':'C','د':'D','هـ':'E','ه':'E','و':'F'};
  var ORD={'الأولى':'1','الثانية':'2','الثالثة':'3','الرابعة':'4','الخامسة':'5','السادسة':'6'};
  function optLets(s){
    s=s.replace(/الصورة\s+(الأولى|الثانية|الثالثة|الرابعة|الخامسة|السادسة)/g,function(_,o){ return 'Image '+(ORD[o]||''); });
    return s.replace(/(^|[·]\s*)([أإآبجدهـو])\)/g,function(_,p,l){ return p+(LET[l]||l)+')'; });
  }

  /* ---------- strings the page dictionaries do not carry ---------- */
  var MORE={};
  function add(ar,en){ MORE[norm(west(ar))]=en; }
  add('جارٍ تحميل القائمة…','Loading the list…');
  add('جارٍ الحفظ…','Saving…');
  add('لا نتائج مطابقة.','No matching results.');
  add('إغلاق','Close');
  add('ابحثي عن مهارة أو موضوع','Search for a skill or topic');
  add('الفصول والأقسام','Chapters and sections');
  add('بحث في أقسام الفصول','Search the chapter sections');
  add('لسه مفيش نتائج مسجّلة — كوني أول واحدة.','No results recorded yet — be the first.');
  add('تعذّر تحميل القائمة الآن.','Could not load the list right now.');
  add('خدي اللقب ده، أو غيّريه للي يعجبك.','Take this nickname, or change it to one you like.');
  add('اللقب لازم يكون مستعار، مش اسمك. جرّبي لقب زي «رامية ٤٧».','The nickname has to be a pseudonym, not your name. Try one like «Shooter 47».');
  add('اكتبي لقباً من حرفين على الأقل.','Enter a nickname of at least two characters.');
  add('اكتبي الزمن بالثواني بين ٥ و٣٦٠٠.','Enter the time in seconds, between 5 and 3600.');
  add('مش هنا… جرّبي تاني.','Not here… try again.');
  add('دي واحدة لقيتيها قبل كده.','You have already found that one.');
  add('برافو! لقيتي الفروق العشرة كلها.','Well done — you found all ten differences.');
  add('دول الفروق العشرة كلها.','These are all ten differences.');
  add('فيديو اللعبة غير متاح حاليًا','The game video is not available at the moment.');
  add('قيد الإعداد','In preparation');
  add('التنقل الرئيسي','Main navigation');
  add('القائمة','Menu');
  add('العودة إلى أعلى الصفحة','Back to the top of the page');
  add('Language / اللغة','Language');
  /* rowing: lesson tables and chapter summaries that have no English twin */
  add('من قوارب النقل القديمة إلى أول اتحاد رياضي دولي في العالم.','From ancient transport boats to the first international sports federation in the world.');
  add('ثلاثة اختصاصات دولية، وثمانية أصناف من القوارب.','Three international disciplines and eight classes of boat.');
  add('٨ أسئلة','8 questions');
  add('القوارب وأجزاؤها، والمجاديف، والاعتناء بها وضبطها.','The boats and their parts, the oars, and looking after and adjusting them.');
  add('من يجوز له النزول، وما المخاطر، وكيف يتصرف اللاعب.','Who may go on the water, what the risks are, and how the rower should act.');
  add('أربع مراحل للجدفة: المسك، والسحب، والخروج، والرجوع.','Four phases of the stroke: the catch, the drive, the release and the recovery.');
  add('التعريف بجهاز التجديف','Introducing the rowing machine');
  add('تمرين السحب بالذراعين فقط، بدون أرجل، مع إبقاء الظهر مستقيم و ثابت','Arms-only pull with no legs, keeping the back straight and still');
  add('تمرين ظهر فقط، مع إبقاء الذراعين مستقيمتين طول الوقت','Back only, with the arms kept straight throughout');
  add('تمرين ظهر و ذراع','Back and arms');
  add('تمرين رجل فقط','Legs only');
  add('تمرين رجل و ظهر','Legs and back');
  add('تمرين رجل ظهر ذراع، (جدفة كاملة او كرسي كامل)','Legs, back and arms (the full stroke, or the full slide)');
  add('ختام الحصة','End of the session');
  add('شاهد الفيديو في الرابط المرفق  طريقة التجديف على الجهاز','Watch the linked video: how to row on the machine');
  add('شاهد الفيديو في الرابط المرفق  طريقة تركيب المجاديف و الركوب في القارب','Watch the linked video: fitting the oars and getting into the boat');
  add('التجديف ذراع فقط مجدا ف عمودي','Arms-only rowing, oars vertical');
  add('التجديف ظهر فقط','Back-only rowing');
  add('التجديف ظهر ذراع','Back and arms rowing');
  add('التجديف رجل فقط','Legs-only rowing');
  add('التجديف رجل و ظهر','Legs and back rowing');
  add('التجديف رجل و ظهر و ذراع – تمرين كامل','Legs, back and arms rowing — the full exercise');
  add('شاهد الفيديو في الرابط المرفق  تقنية التجديف الأساسية','Watch the linked video: basic rowing technique');
  add('الرجوع إلى الشاطئ و النزول من القارب','Returning to the shore and getting out of the boat');
  add('غسيل القوارب و المعدات و إعادة حفظها في المخزن','Washing the boats and equipment and putting them back in the boathouse');
  add('شاهد الفيديو في الرابط المرفق  طريقة التجديف عند المبتدئين و التجديف المسطح','Watch the linked video: rowing for beginners and flat-water rowing');
  add('شاهد الفيديو في الرابط المرفق طريقة التجديف العكسي و دوران القارب','Watch the linked video: back rowing and turning the boat');

  /* ---------- sentences the scripts build at run time ---------- */
  var RULES=[
    [/^نتيجتك: (\S+) من (\S+)\s*·\s*أجبت عن (\S+)$/, function(m){ return 'Your score: '+m[1]+' of '+m[2]+' · answered '+m[3]; }],
    [/^نتيجتك: ([^\s،]+) من ([^\s،]+)(?:،\s*(.+))?\.?$/, function(m){
        var tail='';
        if(m[3]) tail = m[3].indexOf('كل الإجابات صحيحة')>-1 ? ' — all answers correct.' : ' — review the explanation under each question.';
        return 'Your score: '+m[1]+' of '+m[2]+tail; }],
    [/^أجبت عن (\S+) من (\S+)$/, function(m){ return 'Answered '+m[1]+' of '+m[2]; }],
    [/^إجابة صحيحة\.$/, function(){ return 'Correct.'; }],
    [/^الإجابة الصحيحة: (.+)$/, function(m){ return 'Correct answer: '+optLets(m[1]); }],
    [/^أكملت الجدول كله في (.+?) — سجلي زمنك تحت\.$/, function(m){ return 'You finished the whole grid in '+m[1]+' — record your time below.'; }],
    [/^تم تسجيل نتيجتك: (.+?)\.$/, function(m){ return 'Your result was saved: '+m[1]+'.'; }],
    [/^تعذر الحفظ: (.+)$/, function(m){ return 'Could not save: '+m[1]; }],
    [/^تعذر الحفظ\.$/, function(){ return 'Could not save.'; }],
    [/^الصورة (.+)$/, function(m){ return 'Image '+m[1]; }]
  ];

  function frag(s){
    var before=s;
    s=s.replace(/الصورة\s+(الأولى|الثانية|الثالثة|الرابعة|الخامسة|السادسة)/g,function(_,o){ return 'Image '+(ORD[o]||''); });
    s=s.replace(/(^|[\s(·])([أإآبجدهـو])\)/g,function(_,p,l){ return p+(LET[l]||l)+')'; });
    return s!==before?s:null;
  }

  function convert(text){
    var w=west(text), core=norm(w);
    if(!core) return null;
    if(MORE[core]) return MORE[core];
    for(var i=0;i<RULES.length;i++){
      var m=core.match(RULES[i][0]);
      if(m) return RULES[i][1](m);
    }
    var f=frag(w);
    if(f!==null) return f;
    return w!==text ? w : null;
  }

  function node(n){
    if(n.nodeType!==3) return;
    var v=n.nodeValue;
    if(!v||!hasAr(v)) return;
    var p=n.parentNode; if(!p) return;
    if(p.nodeName==='SCRIPT'||p.nodeName==='STYLE') return;
    var out=convert(v);
    if(out===null) return;
    var lead=(v.match(/^\s*/)||[''])[0], trail=(v.match(/\s*$/)||[''])[0];
    n.nodeValue=lead+out+trail;
  }

  function walk(root){
    if(!root) return;
    if(root.nodeType===3){ node(root); return; }
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false),n;
    while((n=w.nextNode())) node(n);
  }

  /* containers the scripts fill with a whole sentence split over several nodes */
  var BOXES='.score .val,.exam-res,#shMsg,#spotMsg,#shTopBody,.sk-none,.sheet-h b,.ytf-n,.ytf-l';
  function boxes(){
    [].forEach.call(document.querySelectorAll(BOXES),function(el){
      var t=el.textContent;
      if(!t||!hasAr(t)) return;
      var out=convert(t);
      if(out===null) return;
      el.textContent=out;
    });
  }

  /* ---------- videos that exist in Arabic only ---------- */
  var AR_YT={};
  ('-CxRKR7gtK0 01EF80KdYXA 0R8gJuqikMQ 0nf283OpRLk 1cwbpaLa_uI 1xfZGZYIdwg 2p1VCpztbcg 40K6fMNMFvY 5TJZVtwccZ4 6gwHxgynziM 77kfurj30CA 7lmzJ1oZlxI 8wM21th2qGw 9QUBOqPnGJs 9ZVtSHplGAU 9_S6OmRyhOk AIbve-1TyCc AyX5htecCIo BZZX_YEaiGs C0ZzDFKBE4s CgUBFirRXf8 ChWdjPKB20U CiD8wtOAOOg DJ8hW6HR3Y4 E0J3yHBlLFQ FJAJIklH7mE GNu6b_CmiWY HdoYy7XRJ6g INYzzpeIilw IlOV_oCDvtI IlSkukVLo20 Jyy68JNgous JztN1LCKrkI K-pZgPZH4Xs KtpEBrytARE MgwlfMtwqAk NkOZaICZHmA PO1Jhq1Yw_s PQh4EYK-qdA PVrQefk8HlQ PZSV4v0OK2s QTaGDaKGkn4 UO57vngF374 WQl5yFcGFDg X8WbDW0yz4Y ZeLDKrp0-bU _KklR8trLgE _a3vBDObZOg a0PYt1DSsCM a8c8_EumrNM aVNvLEXy6nc aZzLnhydXRQ agMTUmX32zQ b-oQv58Pl2Y b09sSz0CxSE bUNR9y8GGk4 bYWVApiFSm4 chJ_HbgzCAw cpUWOSJk-gg dkqbENj8k3A eZ2dh-bpNwc gQaaDFsQ_kM hsxPGxCtSXo k-EpZkzOmGc kUfhp12YxHQ kzD3Nrf_fnk l7l6SKk1lhk lHJkTGextP0 loAgxNhSiFw m1RgPElCyBU mNjVYOkcUr8 mkcK47mwEng mn3AW7slT08 mtm29byfA-o n8ATdOUCS00 nqYdj9ySAkc o6lmERR3ur0 oNelh2rzOU4 pCqmjhj5gjs peozA1gxzcw qkX4PO2MHm4 qrd-l8QoTNE r9vbHOzxg2k rQwUdHupScI sxUns0NE9lc uLkMrtqArLI v2aWwEVKWeE v4GErEdK3io vmt42sr6a0Q wrLLgp3ojZY xXE973Qc9fM xfuQkZZa8D4 xo9IJtf0snY y6zTrDM-igY yEbiUl0dN1k z_nmSfG_Avw').split(' ').forEach(function(id){ if(id) AR_YT[id]=1; });
  var AR_LOCAL=/^(?:vid\/)?ro\d/i;

  function hide(el){
    var card=el.closest('figure')||el.closest('.media')||el.closest('.gvid')||el.parentNode;
    if(!card) return;
    card.style.display='none';
    card.setAttribute('data-ar-only','1');
  }
  function hideArabicVideos(){
    [].forEach.call(document.querySelectorAll('video'),function(v){
      var s=v.querySelector('source');
      var src=(s&&s.getAttribute('src'))||v.getAttribute('src')||'';
      if(AR_LOCAL.test(src)) hide(v);
    });
    [].forEach.call(document.querySelectorAll('.ytf[data-yt]'),function(el){
      if(AR_YT[el.getAttribute('data-yt')]) hide(el);
    });
    [].forEach.call(document.querySelectorAll('a[href*="youtu"]'),function(a){
      var id=ytId(a.getAttribute('href'));
      if(id&&AR_YT[id]) hide(a);
    });
    /* a section left with no video at all gets one plain line */
    [].forEach.call(document.querySelectorAll('section.section'),function(sec){
      if(!sec.querySelector('[data-ar-only]')) return;
      var media=[].slice.call(sec.querySelectorAll('video,.ytf,a[href*="youtu"]'));
      var live=media.filter(function(m){ return !m.closest('[data-ar-only]'); }).length;
      if(live) return;
      if(sec.querySelector('.en-ar-note')) return;
      var p=document.createElement('p');
      p.className='en-ar-note';
      p.textContent='The videos in this section are narrated in Arabic only. An English version is not available yet.';
      sec.appendChild(p);
    });
  }

  function alts(){
    var D=window.I18N_EN||{};
    [].forEach.call(document.querySelectorAll('img[alt]'),function(im){
      var v=im.getAttribute('alt');
      if(!v||!hasAr(v)) return;
      var c=norm(west(v));
      if(MORE[c]) im.setAttribute('alt',MORE[c]);
      else if(D[c]) im.setAttribute('alt',D[c]);
      else if(D[norm(v)]) im.setAttribute('alt',D[norm(v)]);
      else im.setAttribute('alt','');
    });
  }

  /* the header counter shows the videos that are actually in the English version */
  function counters(){
    var n=[].filter.call(document.querySelectorAll('video,.ytf,a[href*="youtu"]'),function(e){
      return e.offsetParent!==null && !e.closest('[data-ar-only]') && !e.closest('[data-dead]');
    }).length;
    [].forEach.call(document.querySelectorAll('.stats span'),function(sp){
      if(!/videos?\b/i.test(sp.textContent)) return;
      var b=sp.querySelector('b');
      if(b) b.textContent=String(n);
    });
  }

  function attrs(){
    [].forEach.call(document.querySelectorAll('[aria-label],[placeholder],[alt],[title]'),function(el){
      ['aria-label','placeholder','alt','title'].forEach(function(a){
        var v=el.getAttribute(a);
        if(!v||!hasAr(v)) return;
        var c=norm(west(v));
        if(MORE[c]) el.setAttribute(a,MORE[c]);
      });
    });
  }

  function nick(){
    var n=document.getElementById('shNick');
    if(n&&hasAr(n.value||'')) n.value='Shooter '+(10+Math.floor(Math.random()*90));
  }

  function start(){
    walk(document.body);
    attrs(); alts(); boxes(); nick(); hideArabicVideos(); counters();
    var mo=new MutationObserver(function(recs){
      for(var i=0;i<recs.length;i++){
        var r=recs[i];
        if(r.type==='characterData'){ node(r.target); }
        else{
          for(var j=0;j<r.addedNodes.length;j++){
            var an=r.addedNodes[j];
            if(an.nodeType===3) node(an);
            else if(an.nodeType===1){ walk(an); attrs(); }
          }
        }
      }
      boxes();
    });
    mo.observe(document.body,{childList:true,subtree:true,characterData:true});
    [1200,3000,6000].forEach(function(ms){ setTimeout(function(){ walk(document.body); boxes(); counters(); },ms); });
  }

  var st=document.createElement('style');
  st.textContent='.en-ar-note{margin:10px 0 0;font-size:13.5px;color:#6b6455;font-style:italic}';
  document.head.appendChild(st);

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);
  else start();
})();
