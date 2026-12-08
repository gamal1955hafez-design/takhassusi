
(function(){
  var AR=['أ','ب','ج','د','هـ','و'];
  var AN='٠١٢٣٤٥٦٧٨٩';
  function ar(n){return String(n).replace(/[0-9]/g,function(d){return AN[+d];});}

  document.querySelectorAll('.quiz').forEach(function(quiz){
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
        fb.textContent=state[qi].ok?'إجابة صحيحة.':('الإجابة الصحيحة: '+ans.map(function(i){return label(i)+opts[i].querySelector('.t').textContent;}).join(' · '));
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
      if(next>100){ stop(); tick(); msg.textContent='أكملت الجدول كله في '+tEl.textContent+' — سجّلي زمنك.'; }
    } else {
      b.classList.add('bad'); setTimeout(function(){ b.classList.remove('bad'); }, 400);
    }
  }
  var btn = box.querySelector('[data-sh="new"]');
  if(btn) btn.addEventListener('click', build);
  build();
})();
