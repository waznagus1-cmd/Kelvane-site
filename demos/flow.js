/* Kelvane sample-site flow: a small step-by-step widget driven by a config.
   Usage: KFlow(el, {steps:[...], done:{title,text}}) */
function KFlow(root,cfg){
  const st={picks:[],cart:{},day:null,time:null};let n=0;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const money=v=>'$'+(Math.round(v*100)/100).toFixed(v%1?2:0);
  const total=()=>Object.entries(st.cart).reduce((t,[k,q])=>t+q*cfg.menuPrice(k),0);
  function bar(){return '<div class="kf-bar" aria-hidden="true">'+cfg.steps.map((s,i)=>'<i class="'+(i<=n?'on':'')+'"></i>').join('')+'</div>'}
  function back(){return n>0&&n<cfg.steps.length?'<button type="button" class="kf-back" data-back>Back</button>':''}
  function render(){
    if(n>=cfg.steps.length){const d=cfg.done(st);root.innerHTML='<div class="kf-done" role="status"><span class="kf-tick" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 11.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></span><p class="kf-h">'+esc(d.title)+'</p><p class="kf-p">'+esc(d.text)+'</p><button type="button" class="kf-again" data-again>Start again</button></div>';return}
    const s=cfg.steps[n];let h=bar()+'<div class="kf-top">'+back()+'<span class="kf-count">Step '+(n+1)+' of '+cfg.steps.length+'</span></div><p class="kf-h">'+esc(s.title)+'</p>';
    if(s.choices){h+='<div class="kf-list">'+s.choices.map((c,i)=>'<button type="button" class="kf-opt" data-c="'+i+'"><span>'+esc(c[0])+'</span>'+(c[1]?'<small>'+esc(c[1])+'</small>':'')+'</button>').join('')+'</div>'}
    if(s.days){if(st.day==null)st.day=s.defaultDay||0;h+='<div class="kf-days">'+s.days.map((d,i)=>'<button type="button" class="kf-day'+(i===st.day?' sel':'')+'" data-d="'+i+'" aria-pressed="'+(i===st.day)+'">'+esc(d[0])+'<b>'+esc(d[1])+'</b></button>').join('')+'</div><div class="kf-slots">'+s.times.map((t,i)=>(s.taken&&s.taken[st.day]||[]).includes(i)?'<span class="kf-off">'+esc(t)+'</span>':'<button type="button" class="kf-slot" data-t="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div>'}
    if(s.menu){h+='<div class="kf-menu">'+s.menu.map(m=>{const q=st.cart[m[0]]||0;return '<div class="kf-item"><span>'+esc(m[0])+'<small>'+money(m[1])+'</small></span><span class="kf-qty">'+(q?'<button type="button" data-m="'+esc(m[0])+'" data-dq="-1" aria-label="Remove one '+esc(m[0])+'">−</button><b>'+q+'</b>':'')+'<button type="button" data-m="'+esc(m[0])+'" data-dq="1" aria-label="Add '+esc(m[0])+'">+</button></span></div>'}).join('')+'</div><button type="button" class="kf-cta" data-next '+(total()?'':'disabled')+'>'+(total()?'Continue · '+money(total()):'Add something to start')+'</button>'}
    if(s.summary){h+='<div class="kf-sum">'+s.summary(st).map(r=>'<div><span>'+esc(r[0])+'</span><span>'+esc(r[1])+'</span></div>').join('')+'</div><button type="button" class="kf-cta" data-next>'+esc(typeof s.cta==='function'?s.cta(st):s.cta)+'</button>'+(s.note?'<p class="kf-note">'+esc(s.note)+'</p>':'')}
    root.innerHTML=h;
  }
  function go(k){n=k;render();const f=root.querySelector('.kf-h');if(f&&root.dataset.touched){f.setAttribute('tabindex','-1');f.focus({preventScroll:true})}}
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;root.dataset.touched=1;const s=cfg.steps[n];
    if(b.dataset.back!=null){go(n-1);return}
    if(b.dataset.again!=null){st.picks=[];st.cart={};st.day=null;st.time=null;go(0);return}
    if(b.dataset.c!=null){st.picks[n]=s.choices[+b.dataset.c];b.classList.add('pick');setTimeout(()=>go(n+1),180);return}
    if(b.dataset.d!=null){st.day=+b.dataset.d;render();return}
    if(b.dataset.t!=null){st.time=b.dataset.t;st.dayLabel=s.days[st.day].join(' ');b.classList.add('pick');setTimeout(()=>go(n+1),180);return}
    if(b.dataset.m!=null){const k=b.dataset.m;st.cart[k]=Math.max(0,(st.cart[k]||0)+(+b.dataset.dq));if(!st.cart[k])delete st.cart[k];render();const again=root.querySelector('[data-m="'+CSS.escape(k)+'"][data-dq="'+b.dataset.dq+'"]');if(again)again.focus();return}
    if(b.dataset.next!=null){go(n+1)}
  });
  st.total=total;st.money=money;render();return st;
}
