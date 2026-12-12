/* متابعة تقدم الطالبة — اسم الطالبة وتسجيل نتيجة أسئلة كل فصل
   يُضاف إلى صفحات كرة السلة والكرة الطائرة والرماية */
(function(){
  var SB='https://qsaygcxbxpznyylhmdou.supabase.co';
  var KEY='sb_publishable_6VuUvs-uAh1dORIwG9-5zg_hvZiLcgw';
  var SPORT=(location.pathname.split('/').pop()||'page').replace(/\.html?$/,'')||'page';
  var AR=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  var tkBroken=false;

  function ar(n){return String(n).replace(/[0-9]/g,function(d){return AR[+d];});}
  function rpc(fn,args){
    return fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'apikey':KEY,'Content-Type':'application/json'},body:JSON.stringify(args||{})})
      .then(function(r){return r.text().then(function(t){
        var j=null;try{j=JSON.parse(t);}catch(e){}
        if(!r.ok){var err=new Error((j&&j.message)||'error');err.status=r.status;throw err;}
        return j;});});
  }
  function getName(){try{return localStorage.getItem('tk_name')||'';}catch(e){return '';}}
  function setName(v){try{localStorage.setItem('tk_name',v);}catch(e){}}

  /* ---------- شريط الاسم ---------- */
  var head=document.querySelector('.site-head');
  if(head && !document.querySelector('.tkbar')){
    var bar=document.createElement('div');
    bar.className='tkbar';
    bar.innerHTML='<div class="wrap"><span class="tkl">اسمك الثلاثي</span>'+
      '<input id="tkName" type="text" maxlength="120" autocomplete="name" placeholder="مثال: مريم أحمد محمد">'+
      '<button type="button" id="tkSave" class="tkbtn">حفظ</button>'+
      '<span id="tkNote" class="tknote"></span>'+
      '<span class="tkwho"></span><button type="button" class="tkchg">تغيير</button></div>';
    head.parentNode.insertBefore(bar,head.nextSibling);
    var inp=bar.querySelector('#tkName'), note=bar.querySelector('#tkNote'), btn=bar.querySelector('#tkSave');
    inp.value=getName();
    var who=bar.querySelector('.tkwho'), chg=bar.querySelector('.tkchg');
    var paint=function(){
      if(getName()){ bar.classList.add('saved'); who.textContent='تُسجَّل باسم: '+getName(); }
      else { bar.classList.remove('saved'); }
    };
    paint();
    chg.addEventListener('click',function(){ bar.classList.remove('saved'); inp.value=getName(); inp.focus(); });
    var show=function(){
      note.textContent = inp.value.trim()
        ? 'تُسجَّل نتيجة أسئلة كل فصل بهذا الاسم عند المعلمة.'
        : 'اكتبي اسمك مرة واحدة ليُسجَّل تقدّمك في كل فصل.';
    };
    show();
    btn.addEventListener('click',function(){
      setName(inp.value.trim()); inp.value=getName();
      if(inp.value){ note.textContent='تم حفظ الاسم: '+inp.value; paint(); } else { show(); }
    });
    inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); btn.click(); } });
  }

  /* ---------- تسجيل نتيجة أسئلة كل فصل ---------- */
  var quizzes=[].slice.call(document.querySelectorAll('.quiz'));
  quizzes.forEach(function(quiz){
    var qs=[].slice.call(quiz.querySelectorAll('.q'));
    if(!qs.length) return;
    var chap=quiz.closest('[id^="ch-"]');
    var num=chap?(chap.id.match(/[0-9]+/)||[''])[0]:'';
    var title='';
    if(chap){ var h=chap.querySelector('h2,h3,h4'); if(h) title=h.textContent.replace(/\s+/g,' ').trim(); }
    var paper='tk-'+SPORT+'-ch'+(num||'0');
    if(quiz.id){ var qh=quiz.querySelector('.qh'); if(qh) title=qh.textContent.replace(/\s+/g,' ').trim(); paper+='-'+quiz.id; }
    var sent=false, busy=false;

    function snapshot(){
      var answered=0,score=0,answers={},idxs=[];
      qs.forEach(function(q,i){
        var opts=[].slice.call(q.querySelectorAll('.opt'));
        var chosen=-1;
        opts.forEach(function(o,j){ if(o.classList.contains('sel')) chosen=j; });
        var done=opts.some(function(o){return o.disabled;});
        if(done&&chosen>-1){
          answered++; answers[i]=chosen; idxs.push(i);
          if(opts[chosen].classList.contains('ok')) score++;
        }
      });
      return {answered:answered,score:score,total:qs.length,answers:answers,idxs:idxs};
    }

    function send(){
      if(busy) return;
      var s=snapshot();
      if(!s.answered || s.answered<s.total) return;   /* تُسجَّل الوحدة عند إكمال أسئلتها */
      var name=getName();
      if(!name) return;                               /* لا تسجيل بدون اسم */
      if(sent) return;
      busy=true;
      var done=function(){ busy=false; sent=true; };
      var fail=function(e){
        busy=false;
        if(e&&e.status===404&&!tkBroken){
          tkBroken=true;
          /* خادم المنصة المشترك كما هو */
          rpc('pa_start',{p_name:name,p_email:'',p_questions:s.idxs,p_paper:paper})
            .then(function(id){ if(id){ return rpc('pa_submit',{p_attempt:id,p_answers:s.answers}); } })
            .then(function(){ sent=true; })
            .catch(function(){});
        }
      };
      if(tkBroken){
        fail({status:404});
      }else{
        rpc('tk_submit',{p_student:name,p_paper:paper,p_unit_title:title,
                         p_answered:s.answered,p_score:s.score,p_total:s.total})
          .then(done).catch(fail);
      }
    }

    quiz.addEventListener('click',function(){ setTimeout(send,40); });
  });
})();
