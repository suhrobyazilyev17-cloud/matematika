(function(){
  var $=function(i){return document.getElementById(i)};
  var op='+',lvl=1,TOTAL=10,TIMES=[12,10,8];
  var st,timer,left,locked;
  var SYM={'+':'+','-':'−','*':'×','/':'÷'};

  function bestKey(){return 'best:'+op+':'+lvl}
  function getBest(){try{return parseInt(localStorage.getItem(bestKey()),10)||0}catch(e){return 0}}
  function setBest(v){try{localStorage.setItem(bestKey(),String(v))}catch(e){}}
  function showBest(){var b=getBest();$('best').textContent=b?('Eng yaxshi natija: '+b+' ball'):''}

  function pick(box,attr,cb){
    box.addEventListener('click',function(e){
      var b=e.target.closest('.chip');if(!b)return;
      box.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed','false')});
      b.setAttribute('aria-pressed','true');cb(b.dataset.v);showBest();
    });
  }
  pick($('ops'),'v',function(v){op=v});
  pick($('lvl'),'v',function(v){lvl=parseInt(v,10)});
  showBest();

  function r(a,b){return a+Math.floor(Math.random()*(b-a+1))}
  function make(){
    var o=op==='mix'?['+','-','*','/'][r(0,3)]:op,a,b,ans;
    var mx=[20,100,1000][lvl], mm=[5,10,15][lvl];
    if(o==='+'){a=r(2,mx);b=r(2,mx);ans=a+b}
    else if(o==='-'){a=r(5,mx);b=r(1,a);ans=a-b}
    else if(o==='*'){a=r(2,mm+(lvl?2:0));b=r(2,mm);ans=a*b}
    else{b=r(2,mm);ans=r(2,mm+(lvl?5:0));a=b*ans}
    return{text:a+' '+SYM[o]+' '+b,ans:ans}
  }
  function options(ans){
    var s={},spread=Math.max(3,Math.round(Math.abs(ans)*0.15)),tries=0;
    s[ans]=1;
    while(Object.keys(s).length<4&&tries++<200){
      var d=r(1,spread)*(Math.random()<.5?-1:1),v=ans+d;
      if(v>=0)s[v]=1;
    }
    var k=Object.keys(s).map(Number);
    for(var i=k.length-1;i>0;i--){var j=r(0,i),t=k[i];k[i]=k[j];k[j]=t}
    return k;
  }

  function show(id){['start','game','end'].forEach(function(x){$(x).classList.toggle('hide',x!==id)})}

  function start(){
    st={i:0,score:0,lives:3,ok:0,streak:0,maxStreak:0};
    show('game');next();
  }
  function hud(){
    $('prog').textContent=(st.i+1)+' / '+TOTAL;
    $('lives').textContent=new Array(st.lives+1).join('♥')||'—';
    $('score').textContent=st.score+' ball';
  }
  function next(){
    if(st.i>=TOTAL||st.lives<=0)return finish();
    locked=false;hud();
    var q=make();st.q=q;
    $('expr').textContent=q.text+' = ?';
    $('meta').textContent=st.streak>=2?('Seriya: '+st.streak):'';
    var box=$('opts');box.innerHTML='';
    options(q.ans).forEach(function(v,idx){
      var b=document.createElement('button');
      b.className='opt';b.textContent=v;b.dataset.v=v;
      b.addEventListener('click',function(){answer(v,b)});
      box.appendChild(b);
    });
    left=TIMES[lvl];var total=left,t0=performance.now();
    var bar=$('t');bar.classList.remove('low');bar.style.transform='scaleX(1)';
    clearInterval(timer);
    timer=setInterval(function(){
      left=total-(performance.now()-t0)/1000;
      bar.style.transform='scaleX('+Math.max(0,left/total)+')';
      bar.classList.toggle('low',left/total<.3);
      if(left<=0){clearInterval(timer);answer(null,null)}
    },50);
  }
  function answer(v,btn){
    if(locked)return;locked=true;clearInterval(timer);
    var q=st.q,good=v===q.ans;
    document.querySelectorAll('.opt').forEach(function(b){
      b.disabled=true;
      if(+b.dataset.v===q.ans)b.classList.add('right');
    });
    if(good){
      st.ok++;st.streak++;st.maxStreak=Math.max(st.maxStreak,st.streak);
      st.score+=10+Math.ceil(Math.max(0,left))+Math.min(st.streak-1,5)*2;
    }else{
      st.streak=0;st.lives--;
      if(btn)btn.classList.add('wrong');
      $('qcard').classList.remove('shake');void $('qcard').offsetWidth;$('qcard').classList.add('shake');
      $('meta').textContent=v===null?'Vaqt tugadi':('Toʻgʻri javob: '+q.ans);
    }
    st.i++;hud();
    setTimeout(next,good?500:1100);
  }
  function finish(){
    clearInterval(timer);show('end');
    $('final').textContent=st.score;
    $('s-ok').textContent=st.ok+' / '+TOTAL;
    $('s-streak').textContent=st.maxStreak;
    $('endt').textContent=st.lives<=0?'Jonlar tugadi':(st.ok===TOTAL?'Aʼlo natija!':'Poyga tugadi');
    var b=getBest();
    $('newbest').textContent=(st.score>b&&st.score>0)?'Yangi rekord!':'';
    if(st.score>b)setBest(st.score);
  }
  $('play').addEventListener('click',start);
  $('again').addEventListener('click',function(){show('start');showBest()});
  document.addEventListener('keydown',function(e){
    if($('game').classList.contains('hide')||locked)return;
    var n=parseInt(e.key,10);
    if(n>=1&&n<=4){var b=$('opts').children[n-1];if(b)b.click()}
  });
})();