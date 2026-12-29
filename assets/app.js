/* Veyra Keyboard site — app logic */
(function(){
"use strict";
var DEAL_END = new Date("2027-01-28T23:59:59+05:00").getTime(); /* fixed campaign end */
var ACCENTS = [
 ["Veyra Purple","#8b5cf6","#d4af37"],["Ocean Blue","#2563eb","#06b6d4"],["Emerald","#059669","#84cc16"],
 ["Sunset","#f97316","#ec4899"],["Rose","#e11d48","#f59e0b"],["Royal Indigo","#4f46e5","#9333ea"],
 ["Gold Luxe","#b8860b","#f5d76e"],["Crimson","#dc2626","#7c2d12"],["Candy Pink","#ec4899","#a855f7"],
 ["Midnight Teal","#0f766e","#22d3ee"],["Forest","#166534","#a3e635"],["Coffee","#92400e","#d97706"],
 ["Mint Fresh","#10b981","#5eead4"],["Sky","#0284c7","#818cf8"],["Peach","#fb7185","#fdba74"],
 ["Lavender","#a78bfa","#f0abfc"],["Arctic","#0891b2","#e0f2fe"]
];
var root=document.documentElement;
function store(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function read(k){try{return localStorage.getItem(k)}catch(e){return null}}

/* ---------- mode + accent ---------- */
function setMode(m){root.dataset.mode=m;store("veyra-mode",m);
  document.querySelectorAll("[data-mode-toggle]").forEach(function(b){
    b.setAttribute("aria-label",m==="dark"?"Switch to light mode":"Switch to dark mode");
    b.querySelector(".mode-ico").textContent=m==="dark"?"☀":"☾";});}
function setAccent(i,save){
  var a=ACCENTS[i]||ACCENTS[0];
  root.style.setProperty("--accent",a[1]);root.style.setProperty("--accent2",a[2]);
  root.style.setProperty("--accent-soft",a[1]+"2b");
  root.dataset.accent=i; if(save!==false)store("veyra-accent",String(i));
  document.querySelectorAll("[data-accent-btn]").forEach(function(b){
    b.setAttribute("aria-pressed",String(+b.dataset.accentBtn===i));});
  var n=document.querySelector(".accent-name"); if(n)n.textContent=a[0];
}
document.addEventListener("DOMContentLoaded",function(){
  setMode(root.dataset.mode||"dark");
  setAccent(parseInt(root.dataset.accent||"0",10),false);
  document.querySelectorAll("[data-mode-toggle]").forEach(function(b){
    b.addEventListener("click",function(){setMode(root.dataset.mode==="dark"?"light":"dark");});});

  /* accent panel */
  var panel=document.querySelector(".accent-panel"),toggle=document.querySelector("[data-accent-toggle]");
  if(panel&&toggle){
    var grid=panel.querySelector(".accent-grid");
    ACCENTS.forEach(function(a,i){
      var b=document.createElement("button");b.type="button";b.dataset.accentBtn=i;
      b.title=a[0];b.setAttribute("aria-label","Accent colour "+a[0]);
      b.style.background="linear-gradient(135deg,"+a[1]+","+a[2]+")";
      b.addEventListener("click",function(){setAccent(i);});
      grid.appendChild(b);});
    setAccent(parseInt(root.dataset.accent||"0",10),false);
    toggle.addEventListener("click",function(e){e.stopPropagation();panel.classList.toggle("open");});
    document.addEventListener("click",function(e){if(!panel.contains(e.target))panel.classList.remove("open");});
    document.addEventListener("keydown",function(e){if(e.key==="Escape")panel.classList.remove("open");});
  }
  /* big accent showcase (themes page) */
  var show=document.querySelector(".accent-show");
  if(show){ACCENTS.forEach(function(a,i){
    var b=document.createElement("button");b.type="button";b.dataset.accentBtn=i;b.title=a[0];
    b.setAttribute("aria-label","Accent colour "+a[0]);
    b.style.background="linear-gradient(135deg,"+a[1]+","+a[2]+")";
    b.addEventListener("click",function(){setAccent(i);});
    show.appendChild(b);});
    setAccent(parseInt(root.dataset.accent||"0",10),false);}

  /* mobile menu */
  var burger=document.querySelector(".burger"),menu=document.querySelector(".mobile-menu");
  if(burger&&menu){burger.addEventListener("click",function(){
    var open=menu.classList.toggle("open");
    burger.setAttribute("aria-expanded",String(open));burger.textContent=open?"✕":"☰";});}

  /* countdown */
  var cds=document.querySelectorAll("[data-countdown]");
  function tick(){
    var diff=Math.max(0,DEAL_END-Date.now());
    var d=Math.floor(diff/864e5),h=Math.floor(diff/36e5)%24,m=Math.floor(diff/6e4)%60,s=Math.floor(diff/1e3)%60;
    var txt=diff>0?(d+"d "+String(h).padStart(2,"0")+"h "+String(m).padStart(2,"0")+"m "+String(s).padStart(2,"0")+"s"):"Offer ended";
    cds.forEach(function(el){el.textContent=txt;});
  }
  if(cds.length){tick();setInterval(tick,1000);}

  /* reveal on scroll */
  var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});
  },{threshold:.12}):null;
  document.querySelectorAll("[data-reveal]").forEach(function(el){
    if(io)io.observe(el);else el.classList.add("in");});

  /* card spotlight + tilt */
  var fine=window.matchMedia("(pointer:fine)").matches;
  document.querySelectorAll(".card").forEach(function(card){
    card.addEventListener("pointermove",function(e){
      var r=card.getBoundingClientRect();
      card.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");
      card.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");
      if(fine){var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        card.style.transform="perspective(900px) rotateY("+(x*7)+"deg) rotateX("+(-y*7)+"deg) translateY(-4px)";}
    });
    card.addEventListener("pointerleave",function(){card.style.transform="";});
  });

  /* counters */
  document.querySelectorAll("[data-count]").forEach(function(el){
    var target=+el.dataset.count;
    var cio=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;cio.disconnect();
      var t0=performance.now();
      (function step(t){var p=Math.min(1,(t-t0)/1400);
        el.textContent=Math.round(target*(1-Math.pow(1-p,3))).toLocaleString()+(el.dataset.suffix||"");
        if(p<1)requestAnimationFrame(step);})(t0);
    });},{threshold:.5});
    cio.observe(el);
  });

  initDemo(); initThemes(); initVideo(); initForms(); initCopy();
  lazyThree();
});

/* ---------- interactive keyboard demo ---------- */
function initDemo(){
  var shell=document.querySelector(".demo-shell"); if(!shell)return;
  var out=shell.querySelector(".demo-bubble"),keysBox=shell.querySelector(".demo-keys"),
      sugBox=shell.querySelector(".demo-suggest");
  var layouts={
    en:[["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l"],["⇧","z","x","c","v","b","n","m","⌫"],["123",",","space",".","↵"]],
    ur:[["ق","و","ع","ر","ت","ے","ء","ی","ہ","پ"],["ا","س","د","ف","گ","ح","ج","ک","ل"],["⇧","ز","ش","چ","ط","ب","ن","م","⌫"],["123","،","space","۔","↵"]],
    roman:[["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l"],["⇧","z","x","c","v","b","n","m","⌫"],["123",",","space",".","↵"]]
  };
  var words={en:["hello","welcome","keyboard","thanks","amazing","beautiful","typing","language"],
    ur:["السلام","شکریہ","کیبورڈ","محبت","خوشی","دوست","پاکستان","زبردست"],
    roman:["assalamu","alaikum","shukriya","dosto","kya","haal","hai","zabardast"]};
  var lang="en",shift=false,text="";
  var actx=null;
  function click(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    var o=actx.createOscillator(),g=actx.createGain();o.type="sine";o.frequency.value=620+Math.random()*160;
    g.gain.setValueAtTime(.05,actx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+.07);
    o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+.08);}catch(e){}}
  function render(){
    out.textContent=text;out.setAttribute("dir",lang==="ur"?"rtl":"ltr");
    keysBox.innerHTML="";
    layouts[lang].forEach(function(row){
      var r=document.createElement("div");r.className="key-row";
      row.forEach(function(k){
        var b=document.createElement("button");b.type="button";b.className="key";
        if(k==="space"){b.classList.add("space");b.textContent=lang==="ur"?"اردو":(lang==="roman"?"Roman Urdu":"English");}
        else if(k.length>1&&k!=="123"){b.classList.add("wide");b.textContent=k;}
        else b.textContent=(shift&&lang!=="ur")?k.toUpperCase():k;
        b.setAttribute("aria-label","Key "+k);
        b.addEventListener("click",function(){press(k,b);});
        r.appendChild(b);});
      keysBox.appendChild(r);});
    suggest();
  }
  function suggest(){
    sugBox.innerHTML="";
    var cur=(text.split(/\s+/).pop()||"").toLowerCase();
    var list=words[lang].filter(function(w){return !cur||w.toLowerCase().indexOf(cur)===0;}).slice(0,4);
    if(!list.length)list=words[lang].slice(0,3);
    list.forEach(function(w){
      var b=document.createElement("button");b.type="button";b.textContent=w;
      b.addEventListener("click",function(){
        text=text.replace(/\S*$/,"")+w+" ";click();render();});
      sugBox.appendChild(b);});
  }
  function press(k,btn){
    click();
    if(k==="⌫")text=text.slice(0,-1);
    else if(k==="space")text+=" ";
    else if(k==="↵")text+=" ";
    else if(k==="⇧"){shift=!shift;render();return;}
    else if(k==="123"){text+="123 ";}
    else{text+=(shift&&lang!=="ur")?k.toUpperCase():k;if(shift){shift=false;}}
    if(text.length>140)text=text.slice(-140);
    render();
  }
  shell.querySelectorAll("[data-demo-lang]").forEach(function(b){
    b.addEventListener("click",function(){
      lang=b.dataset.demoLang;shift=false;
      shell.querySelectorAll("[data-demo-lang]").forEach(function(x){
        x.setAttribute("aria-pressed",String(x===b));});
      render();});});
  document.addEventListener("keydown",function(e){
    if(!shell.getBoundingClientRect||shell.getBoundingClientRect().bottom<0)return;
    if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
    if(e.key.length===1&&lang!=="ur"){text+=e.key;render();}
    else if(e.key==="Backspace"&&text){text=text.slice(0,-1);render();}
  });
  render();
}

/* ---------- 120 theme gallery ---------- */
function initThemes(){
  var grid=document.querySelector(".theme-grid"); if(!grid)return;
  var cats=["Gradient","Neon","Pastel","Dark","Nature","Luxury"];
  var names=["Aurora","Nebula","Velvet","Crystal","Ember","Lagoon","Orchid","Solar","Monsoon","Pearl",
    "Crimson","Azure","Jade","Amber","Violet","Coral","Onyx","Blossom","Glacier","Saffron"];
  function hue(i){return (i*47+265)%360;}
  var cards=[];
  for(var i=0;i<120;i++){
    var h=hue(i),cat=cats[i%cats.length];
    var card=document.createElement("article");card.className="theme-card";card.dataset.cat=cat;
    var sat=cat==="Pastel"?55:82,li=cat==="Dark"?26:(cat==="Pastel"?76:52);
    var bg="linear-gradient(140deg,hsl("+h+","+sat+"%,"+li+"%),hsl("+((h+55)%360)+","+sat+"%,"+(li+12)+"%))";
    var rows="";
    [10,9,7].forEach(function(n){rows+='<div class="kr">';
      for(var j=0;j<n;j++)rows+='<span class="kk"></span>';rows+="</div>";});
    rows+='<div class="kr"><span class="kk"></span><span class="kk sp"></span><span class="kk"></span></div>';
    card.innerHTML='<div class="theme-kb" style="background:'+bg+'" role="img" aria-label="'+
      names[i%names.length]+" "+(Math.floor(i/names.length)+1)+' keyboard theme preview">'+rows+"</div>"+
      '<div class="theme-meta">'+names[i%names.length]+" "+(Math.floor(i/names.length)+1)+"<span>"+cat+"</span></div>";
    grid.appendChild(card);cards.push(card);
  }
  var count=document.querySelector("[data-theme-count]");
  document.querySelectorAll("[data-filter]").forEach(function(b){
    b.addEventListener("click",function(){
      document.querySelectorAll("[data-filter]").forEach(function(x){
        x.setAttribute("aria-pressed",String(x===b));});
      var f=b.dataset.filter,shown=0;
      cards.forEach(function(c){var on=f==="All"||c.dataset.cat===f;
        c.style.display=on?"":"none";if(on)shown++;});
      if(count)count.textContent=shown+" of 120 themes";
    });});
}

/* ---------- video ---------- */
function initVideo(){
  var v=document.querySelector(".video-frame video"),ov=document.querySelector(".play-overlay");
  if(!v||!ov)return;
  function start(){v.controls=true;ov.classList.add("hide");
    var p=v.play(); if(p&&p.catch)p.catch(function(){ov.classList.remove("hide");});}
  ov.addEventListener("click",start);
  v.addEventListener("click",function(){if(v.paused)start();});
  v.addEventListener("ended",function(){ov.classList.remove("hide");});
}

/* ---------- copy buttons ---------- */
function initCopy(){
  document.querySelectorAll("[data-copy]").forEach(function(b){
    b.addEventListener("click",function(){
      var t=b.dataset.copy;
      function done(){var old=b.textContent;b.textContent="Copied ✓";setTimeout(function(){b.textContent=old;},1600);}
      if(navigator.clipboard)navigator.clipboard.writeText(t).then(done).catch(done);else done();
    });});
}

/* ---------- forms (Netlify Forms, AJAX so failures are honest) ---------- */
function fieldError(input,bad){
  var f=input.closest(".field"); if(f)f.classList.toggle("invalid",bad);
  input.setAttribute("aria-invalid",String(bad)); return !bad;
}
function validateForm(form){
  var ok=true;
  form.querySelectorAll("[required]").forEach(function(inp){
    var v=(inp.value||"").trim(),bad=!v;
    if(!bad&&inp.type==="email")bad=!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if(!bad&&inp.dataset.validate==="phone")bad=v.replace(/[^\d]/g,"").length<10;
    if(inp.type==="file"){
      var file=inp.files&&inp.files[0];bad=!file;
      if(file){
        if(!/^image\/(png|jpe?g|webp)$/i.test(file.type))bad=true;
        if(file.size>5*1024*1024)bad=true;
      }
    }
    if(!fieldError(inp,bad))ok=false;
  });
  return ok;
}
function initForms(){
  document.querySelectorAll("form[data-netlify]").forEach(function(form){
    var status=form.querySelector(".form-status"),btn=form.querySelector(".submit-btn"),busy=false;
    var fileInput=form.querySelector('input[type="file"]'),drop=form.querySelector(".file-drop"),
        prev=form.querySelector(".file-preview");
    if(fileInput&&drop){
      ["dragover","dragenter"].forEach(function(ev){drop.addEventListener(ev,function(e){
        e.preventDefault();drop.classList.add("drag");});});
      ["dragleave","drop"].forEach(function(ev){drop.addEventListener(ev,function(e){
        e.preventDefault();drop.classList.remove("drag");});});
      drop.addEventListener("drop",function(e){
        if(e.dataTransfer.files.length){fileInput.files=e.dataTransfer.files;showFile();}});
      fileInput.addEventListener("change",showFile);
      function showFile(){
        var f=fileInput.files&&fileInput.files[0]; if(!f)return;
        fieldError(fileInput,false);
        if(prev){prev.classList.add("show");
          prev.querySelector("img").src=URL.createObjectURL(f);
          prev.querySelector(".fname").textContent=f.name+" ("+Math.max(1,Math.round(f.size/1024))+" KB)";}
      }
    }
    form.addEventListener("submit",function(e){
      e.preventDefault();
      if(busy)return;
      if(status){status.className="form-status";status.textContent="";}
      if(!validateForm(form)){
        if(status){status.className="form-status show bad";
          status.textContent="Please fix the highlighted fields and try again.";}
        var first=form.querySelector(".field.invalid input,.field.invalid textarea");
        if(first)first.focus();
        return;
      }
      busy=true;btn.disabled=true;btn.classList.add("loading");
      var label=btn.querySelector(".btn-label"),old=label?label.textContent:"";
      if(label)label.textContent="Sending…";
      var ref="";
      if(form.name==="order"){
        ref="VK-"+Date.now().toString(36).toUpperCase()+"-"+Math.random().toString(36).slice(2,6).toUpperCase();
        var refField=form.querySelector('[name="order_reference"]');
        if(refField)refField.value=ref;
      }
      var data=new FormData(form);
      fetch("/",{method:"POST",body:data})
        .then(function(res){
          if(!res.ok)throw new Error("HTTP "+res.status);
          // Backup email: Netlify notification confirm na ho to bhi
          // Hassan ko mail mil jaye. Screenshot Netlify Forms mein
          // rehta hai, ye sirf tafseel bhejta hai.
          var lines=[],fd=new FormData(form);
          fd.forEach(function(v,k){
            if(k!=="bot-field"&&k!=="form-name"&&typeof v==="string"&&v)
              lines.push(k+": "+v);
          });
          var backup=fetch("https://formsubmit.co/ajax/hassankiyani778@gmail.com",{
            method:"POST",
            headers:{"Content-Type":"application/json",Accept:"application/json"},
            body:JSON.stringify({
              _subject:(form.name==="order"?"New Veyra Order ":"New Veyra Contact Message ")+(ref||""),
              _template:"box",_captcha:"false",
              message:lines.join("\n")+
                (form.name==="order"?"\n\nPayment screenshot Netlify Forms mein hai.":"")
            })
          }).catch(function(){});
          return Promise.race([backup,
            new Promise(function(r){setTimeout(r,4000);})]);
        })
        .then(function(){
          if(form.name==="order"){
            try{sessionStorage.setItem("veyra-order-ref",ref);}catch(err){}
            window.location.href="thank-you.html?ref="+encodeURIComponent(ref);
          }else{
            window.location.href="thank-you.html?type=contact";
          }
        })
        .catch(function(){
          busy=false;btn.disabled=false;btn.classList.remove("loading");
          if(label)label.textContent=old;
          if(status){status.className="form-status show bad";
            status.textContent="Sorry, your submission could not be sent. Please check your connection and try again, or message us on WhatsApp +92 370 0370480.";}
        });
    });
  });
  /* thank-you reference */
  if(new URLSearchParams(location.search).get("type")==="contact"){
    var set=function(sel,txt){var el=document.querySelector(sel);if(el)el.textContent=txt;};
    set("[data-thanks-eyebrow]","✓ Message Received");
    var th=document.querySelector("[data-thanks-title]");
    if(th)th.innerHTML='Thank you for <span class="grad">your message!</span>';
    set("[data-thanks-lead]","Your message has been received. Thank you for contacting HK Developer — we usually reply within 24 hours.");
    set("[data-thanks-h2]","Message sent successfully");
    set("[data-thanks-body]","For a faster reply, message us on WhatsApp +92 370 0370480.");
    var rb=document.querySelector("[data-ref-box]"); if(rb)rb.style.display="none";
    document.title="Thank You — Veyra Keyboard";
  }
  var refEl=document.querySelector("[data-order-ref]");
  if(refEl){
    var q=new URLSearchParams(location.search).get("ref"),saved=null;
    try{saved=sessionStorage.getItem("veyra-order-ref");}catch(e){}
    refEl.textContent=q||saved||"—";
  }
}

/* ---------- lazy 3D hero ---------- */
function lazyThree(){
  var canvas=document.getElementById("three-canvas"); if(!canvas)return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var started=false;
  function start(){if(started)return;started=true;
    import("./three-hero.js").then(function(m){m.initHero(canvas);})
      .catch(function(){canvas.style.display="none";});
  }
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){
      if(es[0].isIntersecting){io.disconnect();
        if("requestIdleCallback" in window)requestIdleCallback(start,{timeout:900});else setTimeout(start,60);}
    },{rootMargin:"200px"});
    io.observe(canvas);
  }else start();
}
})();

/* ---------- cursor glow (Dua-style round light following mouse) ---------- */
(function(){
  if(!window.matchMedia("(pointer:fine)").matches)return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var glow=document.createElement("div");glow.className="cursor-glow";glow.setAttribute("aria-hidden","true");
  document.body.appendChild(glow);
  var x=innerWidth/2,y=innerHeight/2,tx=x,ty=y,on=false;
  addEventListener("pointermove",function(e){tx=e.clientX;ty=e.clientY;
    if(!on){on=true;x=tx;y=ty;glow.classList.add("on");}},{passive:true});
  document.addEventListener("mouseleave",function(){on=false;glow.classList.remove("on");});
  (function loop(){x+=(tx-x)*.12;y+=(ty-y)*.12;
    glow.style.transform="translate("+(x-260)+"px,"+(y-260)+"px)";
    requestAnimationFrame(loop);})();
})();
