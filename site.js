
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
