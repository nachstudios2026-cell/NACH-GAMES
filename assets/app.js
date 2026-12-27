(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const grid = $("#gamesGrid"), modal = $("#gameModal"), stage = $("#gameStage");
  const games = [
    {id:"xo",title:"إكس أو",category:"puzzle",tag:"ذكاء",emoji:"⭕",cover:"xo",image:"assets/game-covers/xo.webp",description:"تحدَّ صديقك في لعبة XO الكلاسيكية. من ينجح في تكوين ثلاثة رموز؟",type:"local"},
    {id:"memory",title:"اختبار الذاكرة",category:"puzzle",tag:"تركيز",emoji:"🧠",cover:"memory",image:"assets/game-covers/memory.webp",description:"اقلب البطاقات واعثر على الأزواج المتطابقة بأقل عدد من المحاولات.",type:"local"},
    {id:"reaction",title:"سرعة الاستجابة",category:"action",tag:"تحدي",emoji:"⚡",cover:"reaction",image:"assets/game-covers/reaction.webp",description:"اختبر سرعة رد فعلك. اضغط فور تحوّل الشاشة إلى اللون الأخضر!",type:"local"},
    {id:"2048",title:"2048",category:"puzzle",tag:"ألغاز",emoji:"🔢",cover:"2048",image:"assets/game-covers/2048.webp",description:"ادمج الأرقام المتشابهة واصل إلى 2048. استخدم الأسهم أو اسحب على الهاتف.",type:"local"},
    {id:"penalty",title:"ركلة الجزاء",category:"arcade",tag:"رياضة",emoji:"⚽",cover:"penalty",image:"assets/game-covers/penalty.webp",description:"اختر زاوية التسديد وحاول تسجيل أكبر عدد من الأهداف.",type:"local"},
    {id:"neon-rumble",title:"NEON RUMBLE",category:"action",tag:"قتال 2D",emoji:"🥊",cover:"external",image:"https://raw.githubusercontent.com/hao035414-cmyk/neon-rumble/main/docs/screenshot.png",description:"قاتل بست شخصيات مختلفة في خمسة ميادين. واجه الكمبيوتر أو العب مع صديق محلياً، مع أزرار لمس للهاتف.",type:"embed",site:"koma / hao035414-cmyk",embedUrl:"games/neon-rumble/index.html",url:"https://hao035414-cmyk.github.io/neon-rumble/",sameOrigin:true,creditHtml:"<div class=\"embed-note\">الاسم الأصلي: <strong>NEON RUMBLE</strong> · © 2026 koma · مستودع المشروع: hao035414-cmyk. <a href=\"https://github.com/hao035414-cmyk/neon-rumble\" target=\"_blank\" rel=\"noopener noreferrer\">المصدر والرخصة MIT</a> · <a href=\"https://hao035414-cmyk.github.io/neon-rumble/\" target=\"_blank\" rel=\"noopener noreferrer\">النسخة الأصلية</a></div>"},
  ];
  let filter="all", query="", favorites=loadFavs(), activeGame=null, cleanup=null;

  function loadHostedGames(){
    fetch("games/hosted.json").then(r=>{if(!r.ok)throw new Error("catalog");return r.json()}).then(data=>{
      (data.games||[]).forEach(g=>{
        if(!g||!g.id||!g.title||!g.embedUrl||!g.site) return;
        try{
          const embed=new URL(g.embedUrl), page=new URL(g.url||g.embedUrl);
          if(embed.protocol!=="https:"||page.protocol!=="https:"||games.some(x=>x.id===g.id)) return;
          games.push({id:String(g.id).replace(/[^a-z0-9_-]/gi,"").slice(0,40),title:String(g.title).slice(0,70),category:["puzzle","arcade","action","survival"].includes(g.category)?g.category:"external",tag:String(g.tag||"مستضافة").slice(0,30),emoji:"🎮",cover:"external",image:typeof g.image==="string"&&g.image.startsWith("https://")?g.image:"",description:String(g.description||"لعبة خارجية قابلة للتضمين.").slice(0,180),type:"embed",site:String(g.site).slice(0,60),url:page.href,embedUrl:embed.href});
        }catch{}
      });
      render();
    }).catch(()=>{});
  }
  function loadFavs(){try{return JSON.parse(localStorage.getItem("nach-games-favs")||"[]")}catch{return []}}
  function saveFavs(){try{localStorage.setItem("nach-games-favs",JSON.stringify(favorites))}catch{}}
  function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  function render(){
    const list=games.filter(g=>(filter==="all"|| (filter==="favorites"?favorites.includes(g.id):g.category===filter)) && (g.title+" "+g.description+" "+g.tag).toLowerCase().includes(query.toLowerCase()));
    grid.innerHTML=list.map(g=>`<article class="game-card"><div class="game-cover cover-${g.cover}">${g.image?`<img class="game-cover-image" src="${escapeHTML(g.image)}" alt="${escapeHTML(g.title)}" loading="lazy" decoding="async"><span class="cover-emoji" hidden>${g.emoji}</span>`:`<span class="cover-emoji">${g.emoji}</span>`}<span class="cover-code">NACH / ${g.id.toUpperCase()}</span></div><div class="game-info"><div class="game-topline"><h3>${escapeHTML(g.title)}</h3><span class="game-tag">${escapeHTML(g.tag)}</span></div><p>${escapeHTML(g.description)}</p><div class="game-bottom"><button class="play-btn" data-play="${g.id}">${g.type==="external"?"افتح الموقع ↗":g.type==="embed"?"العب داخل الموقع ←":"العب الآن ←"}</button><button class="fav-btn ${favorites.includes(g.id)?"saved":""}" data-fav="${g.id}" aria-label="إضافة إلى المفضلة">${favorites.includes(g.id)?"♥":"♡"}</button></div></div></article>`).join("");
    $("#emptyState").hidden=list.length>0;
  }
  function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2200)}
  grid.addEventListener("error",e=>{if(e.target.matches(".game-cover-image")){e.target.hidden=true;const fallback=e.target.nextElementSibling;if(fallback)fallback.hidden=false}},true);
  grid.addEventListener("click",e=>{const fav=e.target.closest("[data-fav]");if(fav){const id=fav.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];saveFavs();render();return}const play=e.target.closest("[data-play]");if(play)launch(play.dataset.play)});
  $("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;$("#filters").querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()});
  $("#searchInput").addEventListener("input",e=>{query=e.target.value;render()});
  const sourceSearch=$("#sourceSearch");
  $("#searchItch").addEventListener("click",()=>{const q=sourceSearch.value.trim();const url="https://itch.io/games/html5/free"+(q?"?q="+encodeURIComponent(q):"");window.open(url,"_blank","noopener,noreferrer")});
  $("#searchGitHub").addEventListener("click",()=>{const q=sourceSearch.value.trim();const query=(q?q+" ":"")+"topic:html5-games";window.open("https://github.com/search?q="+encodeURIComponent(query)+"&type=repositories","_blank","noopener,noreferrer")});

  $("#favoritesShortcut").addEventListener("click",()=>{filter="favorites";$("#filters").querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter===filter));$("#games").scrollIntoView({behavior:"smooth"});render()});
  $("#menuBtn").addEventListener("click",()=>$(".main-nav").classList.toggle("show"));
  $(".main-nav").addEventListener("click",()=>$(".main-nav").classList.remove("show"));
  $("#year").textContent=new Date().getFullYear();
  function openModal(game){activeGame=game;$("#gameTitle").textContent=game.title;modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";$("#restartGame").style.display=(game.type==="external"||game.type==="embed")?"none":""}
  function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";if(cleanup){cleanup();cleanup=null}stage.innerHTML="";activeGame=null}
  $("#closeGame").addEventListener("click",closeModal);modal.addEventListener("click",e=>{if(e.target.dataset.close)closeModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeModal()});
  $("#restartGame").addEventListener("click",()=>{if(activeGame)startGame(activeGame.id)});
  function launch(id){const game=games.find(g=>g.id===id);if(!game)return;if(game.type==="external"){window.open(game.url,"_blank","noopener,noreferrer");return}if(game.type==="embed"){openModal(game);const sandbox="allow-scripts allow-forms allow-pointer-lock allow-popups"+(game.sameOrigin?" allow-same-origin":"");const note=game.creditHtml||("اللعبة مقدمة من "+escapeHTML(game.site)+" — إذا لم تظهر، فقد يمنع الموقع تشغيلها داخل صفحات أخرى.");stage.innerHTML='<div class="embed-shell"><div class="embed-note">'+note+'</div><iframe class="hosted-game-frame" src="'+escapeHTML(game.embedUrl)+'" title="'+escapeHTML(game.title)+'" sandbox="'+sandbox+'" allow="fullscreen; gamepad; autoplay" allowfullscreen referrerpolicy="no-referrer"></iframe><a class="embed-fallback" href="'+escapeHTML(game.url)+'" target="_blank" rel="noopener noreferrer">فتح اللعبة على موقعها الأصلي ↗</a></div>';return}openModal(game);startGame(id)}function message(text){const p=document.createElement("p");p.className="game-message";p.textContent=text;stage.append(p)}
  function startGame(id){if(cleanup){cleanup();cleanup=null}stage.innerHTML="";if(id==="xo")startXO();if(id==="memory")startMemory();if(id==="reaction")startReaction();if(id==="2048")start2048();if(id==="penalty")startPenalty()}
  function startXO(){
    let board=Array(9).fill(""),turn="X",done=false;stage.innerHTML='<div><div class="xo-board" id="xoBoard"></div><p class="game-message" id="xoMsg">دور اللاعب X</p></div>';const b=$("#xoBoard"),m=$("#xoMsg");
    function draw(){b.innerHTML=board.map((v,i)=>`<button class="xo-cell ${v==="O"?"o":""}" data-i="${i}">${v}</button>`).join("")}
    function winner(){for(const [a,c,d] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]])if(board[a]&&board[a]===board[c]&&board[a]===board[d])return board[a];return board.every(Boolean)?"draw":null}
    b.addEventListener("click",e=>{const cell=e.target.closest("[data-i]");if(!cell||done||board[+cell.dataset.i])return;board[+cell.dataset.i]=turn;draw();const w=winner();if(w){done=true;m.textContent=w==="draw"?"تعادل! أحسنتم.":"الفائز هو اللاعب "+w+"! 🎉"}else{turn=turn==="X"?"O":"X";m.textContent="دور اللاعب "+turn}});draw();
  }
  function startMemory(){
    const icons=["🍋","🚀","🎮","⭐","🐱","⚽","🍉","👾"];let cards=[...icons,...icons].sort(()=>Math.random()-.5),open=[],matched=0,moves=0,lock=false;
    stage.innerHTML='<div><p class="game-message" id="memStats">الحركات: 0 — الأزواج: 0/8</p><div class="memory-board" id="memBoard"></div></div>';const b=$("#memBoard"),stats=$("#memStats");
    b.innerHTML=cards.map((v,i)=>`<button class="memory-card" data-i="${i}" aria-label="بطاقة مخفية">?</button>`).join("");
    b.addEventListener("click",e=>{const c=e.target.closest("[data-i]");if(!c||lock)return;const i=+c.dataset.i;if(open.includes(i)||c.classList.contains("matched"))return;c.textContent=cards[i];c.classList.add("flipped");open.push(i);if(open.length===2){moves++;const [a,d]=open;if(cards[a]===cards[d]){[a,d].forEach(n=>b.children[n].classList.add("matched"));matched++;open=[];stats.textContent=`الحركات: ${moves} — الأزواج: ${matched}/8`;if(matched===8)stats.textContent+= " — فزت! 🏆"}else{lock=true;setTimeout(()=>{[a,d].forEach(n=>{b.children[n].textContent="?";b.children[n].classList.remove("flipped")});open=[];lock=false;stats.textContent=`الحركات: ${moves} — الأزواج: ${matched}/8`},750)}}});cleanup=()=>{lock=true};
  }
  function startReaction(){
    stage.innerHTML='<div style="width:min(460px,100%);text-align:center"><p class="game-message" id="reactInfo">اضغط ابدأ، وانتظر اللون الأخضر ثم اضغط بأسرع ما يمكن.</p><button class="reaction-box" id="reactBox">ابدأ التحدي</button></div>';const box=$("#reactBox"),info=$("#reactInfo");let state="idle",timer=null,start=0;
    box.addEventListener("click",()=>{if(state==="idle"||state==="done"){state="wait";box.className="reaction-box wait";box.textContent="انتظر اللون الأخضر...";info.textContent="لا تضغط الآن!";timer=setTimeout(()=>{state="ready";start=performance.now();box.className="reaction-box ready";box.textContent="اضغط الآن!"},1200+Math.random()*2800)}else if(state==="wait"){clearTimeout(timer);state="done";box.className="reaction-box";box.textContent="حاول مجدداً";info.textContent="ضغطت مبكراً! انتظر ظهور اللون الأخضر."}else if(state==="ready"){const ms=Math.round(performance.now()-start);state="done";box.className="reaction-box";box.textContent="إعادة المحاولة";info.textContent=`زمن استجابتك ${ms} مللي ثانية. ${ms<250?"سرعة مذهلة!":"حاول تحطيم رقمك."}`}});cleanup=()=>clearTimeout(timer);
  }
  function start2048(){
    let board=Array(16).fill(0),score=0,over=false;const spawn=()=>{const empty=board.map((v,i)=>v?null:i).filter(v=>v!==null);if(empty.length)board[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4};spawn();spawn();
    stage.innerHTML='<div><p class="game-message" id="score2048">النقاط: 0 — استخدم الأسهم أو اسحب.</p><div class="number-grid" id="grid2048" tabindex="0" aria-label="لوحة 2048"></div></div>';const el=$("#grid2048"),scoreEl=$("#score2048");
    function draw(){el.innerHTML=board.map(v=>`<div class="number-cell ${v?"filled v"+v:""}">${v||""}</div>`).join("");scoreEl.textContent=`النقاط: ${score} — ${over?"انتهت اللعبة! أعد اللعب من الأعلى.":"استخدم الأسهم أو اسحب."}`}
    function move(dir){if(over)return;let changed=false;for(let line=0;line<4;line++){let ids=[];for(let k=0;k<4;k++)ids.push(dir==="left"?line*4+k:dir==="right"?line*4+(3-k):dir==="up"?k*4+line:(3-k)*4+line);let vals=ids.map(i=>board[i]).filter(Boolean),out=[];for(let j=0;j<vals.length;j++){if(vals[j]===vals[j+1]){out.push(vals[j]*2);score+=vals[j]*2;j++}else out.push(vals[j])}while(out.length<4)out.push(0);ids.forEach((idx,k)=>{if(board[idx]!==out[k])changed=true;board[idx]=out[k]})}if(changed){spawn();over=!board.some(v=>!v)&&!["left","right","up","down"].some(d=>canMove(d));draw()} }
    function canMove(d){const old=board.slice();let possible=false;for(let l=0;l<4;l++){let ids=[];for(let k=0;k<4;k++)ids.push(d==="left"?l*4+k:d==="right"?l*4+3-k:d==="up"?k*4+l:(3-k)*4+l);let v=ids.map(i=>board[i]).filter(Boolean);for(let j=0;j<v.length-1;j++)if(v[j]===v[j+1])possible=true}board=old;return possible}
    const key=e=>{const map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};if(map[e.key]){e.preventDefault();move(map[e.key])}};document.addEventListener("keydown",key);let sx=0,sy=0;el.addEventListener("touchstart",e=>{sx=e.changedTouches[0].clientX;sy=e.changedTouches[0].clientY},{passive:true});el.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>25)move(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"))},{passive:true});cleanup=()=>document.removeEventListener("keydown",key);draw();
  }
  function startPenalty(){
    let goals=0,shots=0;stage.innerHTML='<div style="text-align:center"><p class="game-message" id="penStats">الأهداف: 0 / 0</p><div class="penalty-area"><span class="goalkeeper" id="keeper">🧤</span><span class="ball" id="ball">⚽</span></div><p class="game-message">اختر جهة التسديد</p><div class="kick-options"><button data-dir="left">يسار</button><button data-dir="center">الوسط</button><button data-dir="right">يمين</button></div><p class="game-message" id="penMsg">هل تستطيع خداع الحارس؟</p></div>';const keeper=$("#keeper"),ball=$("#ball"),stats=$("#penStats"),msg=$("#penMsg");stage.querySelectorAll("[data-dir]").forEach(btn=>btn.addEventListener("click",()=>{if(shots>=10)return;shots++;const dir=btn.dataset.dir,save=["left","center","right"][Math.floor(Math.random()*3)];keeper.textContent=save===dir?"🧤":"🙆";ball.style.transform=`translate(${dir==="left"?"-105px":dir==="right"?"105px":"0"},-135px)`;if(save!==dir){goals++;msg.textContent="هدف رائع! ⚽"}else msg.textContent="تصدى الحارس! جرّب مجدداً.";stats.textContent=`الأهداف: ${goals} / ${shots}`;if(shots===10)msg.textContent+=` انتهى التحدي! نتيجتك ${goals}/10.`;setTimeout(()=>{ball.style.transform="";keeper.textContent="🧤"},550)}));
  }
  render();
  loadHostedGames();
})();