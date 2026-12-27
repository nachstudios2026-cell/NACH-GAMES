(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const grid = $("#gamesGrid"), modal = $("#gameModal"), stage = $("#gameStage");
  const games = [
    {id:"xo",title:"إكس أو",category:"puzzle",tag:"ذكاء",emoji:"⭕",cover:"xo",description:"تحدَّ صديقك في لعبة XO الكلاسيكية. من ينجح في تكوين ثلاثة رموز؟",type:"local"},
    {id:"memory",title:"اختبار الذاكرة",category:"puzzle",tag:"تركيز",emoji:"🧠",cover:"memory",description:"اقلب البطاقات واعثر على الأزواج المتطابقة بأقل عدد من المحاولات.",type:"local"},
    {id:"reaction",title:"سرعة الاستجابة",category:"action",tag:"تحدي",emoji:"⚡",cover:"reaction",description:"اختبر سرعة رد فعلك. اضغط فور تحوّل الشاشة إلى اللون الأخضر!",type:"local"},
    {id:"2048",title:"2048",category:"puzzle",tag:"ألغاز",emoji:"🔢",cover:"2048",description:"ادمج الأرقام المتشابهة واصل إلى 2048. استخدم الأسهم أو اسحب على الهاتف.",type:"local"},
    {id:"penalty",title:"ركلة الجزاء",category:"arcade",tag:"رياضة",emoji:"⚽",cover:"penalty",description:"اختر زاوية التسديد وحاول تسجيل أكبر عدد من الأهداف.",type:"local"},
    {id:"crazy",title:"CrazyGames",category:"external",tag:"خارجي",emoji:"🎮",cover:"external",description:"اكتشف آلاف ألعاب المتصفح على الموقع الرسمي.",type:"external",url:"https://www.crazygames.com/"},
    {id:"itch",title:"ألعاب itch.io",category:"external",tag:"مستقلة",emoji:"🕹️",cover:"external",description:"اكتشف تجارب وألعاباً مستقلة من مطورين حول العالم.",type:"external",url:"https://itch.io/games"},
    {id:"y8",title:"Y8 Games",category:"external",tag:"خارجي",emoji:"🏆",cover:"external",description:"مكتبة ألعاب متصفح متنوعة على الموقع الرسمي.",type:"external",url:"https://www.y8.com/"}
  ];
  let filter="all", query="", favorites=loadFavs(), activeGame=null, cleanup=null;

  const miniModes=[
    {id:"math",name:"الحساب السريع",cat:"puzzle",desc:"حل مسائل حسابية قبل انتهاء الجولة."},
    {id:"memory",name:"ذاكرة الرموز",cat:"puzzle",desc:"تذكر تسلسل الرموز واختر الرمز الصحيح."},
    {id:"color",name:"تحدي الألوان",cat:"action",desc:"اختر اللون المطلوب ولا تنخدع بالكلمات."},
    {id:"order",name:"ترتيب الأرقام",cat:"puzzle",desc:"اختر الرقم الأكبر أو الأصغر حسب المطلوب."},
    {id:"word",name:"الكلمة المختلطة",cat:"puzzle",desc:"اكتشف الكلمة الصحيحة من الحروف."},
    {id:"direction",name:"اتجاه السهم",cat:"action",desc:"حدد اتجاه السهم بسرعة ودقة."},
    {id:"odd",name:"اكتشف المختلف",cat:"puzzle",desc:"اعثر على الرمز المختلف بين الخيارات."},
    {id:"guess",name:"خمن الرقم",cat:"puzzle",desc:"استنتج الرقم المخفي من التلميحات."},
    {id:"pattern",name:"أكمل النمط",cat:"puzzle",desc:"اكتشف الرمز التالي في النمط."},
    {id:"reaction",name:"اختبار التركيز",cat:"arcade",desc:"اختبر انتباهك واختر الإجابة الصحيحة."}
  ];
  function addMiniGames(){
    miniModes.forEach(mode=>{for(let level=1;level<=10;level++){
      const id="mini-"+mode.id+"-"+level;
      games.push({id,title:mode.name+" "+String(level).padStart(2,"0"),category:mode.cat,tag:"مستوى "+level,emoji:["🧩","⚡","🎯","🧠"][level%4],cover:mode.id==="memory"?"memory":mode.cat==="action"?"reaction":"2048",description:mode.desc+" — المستوى "+level+".",type:"local",miniMode:mode.id,miniLevel:level});
    }});
  }
  function startMini(game){
    if(!game)return;
    const mode=game.miniMode,level=game.miniLevel;
    let score=0,round=0,locked=false,correctAnswer=null;
    stage.innerHTML='<div class="mini-game"><div class="mini-status" id="miniStatus">الجولة 1 / 10 · النقاط: 0</div><h3 id="miniQuestion" class="mini-question"></h3><div id="miniChoices" class="mini-choices"></div><p id="miniFeedback" class="game-message">اختر الإجابة الصحيحة</p></div>';
    const status=$("#miniStatus"),question=$("#miniQuestion"),choices=$("#miniChoices"),feedback=$("#miniFeedback");
    const shuffle=a=>a.sort(()=>Math.random()-.5);
    const pick=a=>a[Math.floor(Math.random()*a.length)];
    function makeQuestion(){
      let prompt="",answer="",opts=[];
      if(mode==="math"){
        const a=1+Math.floor(Math.random()*(8+level*5)),b=1+Math.floor(Math.random()*(8+level*4)),op=level>4?pick(["+","-","×"]):pick(["+","-"]);
        answer=String(op==="+"?a+b:op==="-"?Math.abs(a-b):a*b);prompt="كم يساوي "+a+" "+op+" "+b+"؟";
        opts=[answer,...Array.from({length:3},()=>String(Math.max(0,Number(answer)+Math.floor(Math.random()*11)-5)))];
      }else if(mode==="memory"){
        const icons=["🍎","🚀","🎮","⭐","🐱","⚽","🍉","👾","🌙","🔥"],n=Math.min(3+Math.floor(level/2),8),seq=Array.from({length:n},()=>pick(icons));answer=seq[seq.length-1];prompt="تذكر التسلسل: "+seq.join("  ")+"  ثم اختر الرمز الأخير.";opts=[answer,...Array.from({length:3},()=>pick(icons))];
      }else if(mode==="color"){
        const colors=[["أحمر","#ef4444"],["أزرق","#3b82f6"],["أخضر","#22c55e"],["أصفر","#eab308"]],target=pick(colors);answer=target[0];const misleading=pick(colors.filter(c=>c!==target));prompt="اختر اللون: "+target[0];opts=shuffle([target[0],...colors.filter(c=>c!==target[0]).slice(0,3).map(c=>c[0])]);question.dataset.color=target[1];
      }else if(mode==="order"){
        const nums=Array.from({length:4},()=>1+Math.floor(Math.random()*((level+2)*10)));answer=String(level%2?Math.max(...nums):Math.min(...nums));prompt=level%2?"اختر أكبر رقم":"اختر أصغر رقم";opts=nums.map(String);
      }else if(mode==="word"){
        const words=["قمر","نجم","برمجة","لعبة","هاتف","حاسوب","سرعة","ذاكرة","مغامرة","تحدي","فضاء","كوكب"],word=pick(words);answer=word;const chars=word.split("");if(chars.length>2)chars.reverse();prompt="ما الكلمة المقصودة من الحروف: "+chars.join(" · ")+" ؟";opts=[answer,...Array.from({length:3},()=>pick(words))];
      }else if(mode==="direction"){
        const dirs=[["⬆️","أعلى"],["⬇️","أسفل"],["⬅️","يسار"],["➡️","يمين"]],d=pick(dirs);answer=d[1];prompt="إلى أي اتجاه يشير السهم؟ "+d[0];opts=dirs.map(x=>x[1]);
      }else if(mode==="odd"){
        const sets=[["🍎","🍎","🍎","🍋"],["🚗","🚗","🚕","🚗"],["⭐","🌙","⭐","⭐"],["🐶","🐶","🐱","🐶"]],set=pick(sets),odd=set.find(x=>set.filter(y=>y===x).length===1);answer=odd;prompt="اختر الرمز المختلف";opts=shuffle(set);
      }else if(mode==="guess"){
        const n=1+Math.floor(Math.random()*(10+level*5));answer=String(n);prompt="الرقم المخفي "+(n%2?"فردي":"زوجي")+"، "+(n>Math.floor((10+level*5)/2)?"أكبر من المنتصف":"أصغر أو يساوي المنتصف")+". اختر الرقم.";opts=shuffle([n,n+1,n-1,Math.max(1,n+2)].map(String));
      }else if(mode==="pattern"){
        const patterns=[["🔴","🔵"],["⭐","🌙"],["🟩","🟨"],["🐱","🐶"]],p=pick(patterns),seq=Array.from({length:4+level%3},(_,i)=>p[i%2]);answer=p[seq.length%2];prompt="أكمل النمط: "+seq.join(" ")+" ؟";opts=[answer,p[1-seq.length%2],pick(["🍎","🚀"]),pick(["⚽","🎮"])];
      }else{
        const a=1+Math.floor(Math.random()*9),b=1+Math.floor(Math.random()*9);answer=String(a+b);prompt="اختبار التركيز: "+a+" + "+b+" = ؟";opts=[answer,String(a+b+1),String(Math.max(0,a+b-1)),String(a+b+2)];
      }
      opts=shuffle([...new Set(opts)]);while(opts.length<4)opts.push(String(Math.floor(Math.random()*20)+1));return {prompt,answer,opts:opts.slice(0,4)};
    }
    function next(){
      locked=false;
      if(round>=10){question.textContent="انتهى التحدي!";choices.innerHTML='<button class="play-btn" id="miniAgain">العب مجدداً ↻</button>';feedback.textContent="نتيجتك: "+score+" من 10 🏆";$("#miniAgain").onclick=()=>startMini(game);return}
      const q=makeQuestion();correctAnswer=q.answer;question.textContent=q.prompt;status.textContent="الجولة "+(round+1)+" / 10 · النقاط: "+score;feedback.textContent="اختر الإجابة الصحيحة";choices.innerHTML=q.opts.map((v,i)=>'<button class="mini-choice" data-choice="'+escapeHTML(v)+'">'+escapeHTML(v)+'</button>').join("");
    }
    choices.addEventListener("click",e=>{
      const b=e.target.closest("[data-choice]");if(!b||locked)return;locked=true;round++;
      const ok=b.dataset.choice===correctAnswer;if(ok){score++;feedback.textContent="إجابة صحيحة! أحسنت ✓"}else feedback.textContent="ليست صحيحة. الإجابة: "+correctAnswer;
      status.textContent="الجولة "+round+" / 10 · النقاط: "+score;
      choices.querySelectorAll("button").forEach(x=>{x.disabled=true;if(x.dataset.choice===correctAnswer)x.classList.add("mini-correct")});
      setTimeout(next,650);
    });
    next();
  }
  function loadHostedGames(){
    fetch("games/hosted.json").then(r=>{if(!r.ok)throw new Error("catalog");return r.json()}).then(data=>{
      (data.games||[]).forEach(g=>{
        if(!g||!g.id||!g.title||!g.embedUrl||!g.site) return;
        try{
          const embed=new URL(g.embedUrl), page=new URL(g.url||g.embedUrl);
          if(embed.protocol!=="https:"||page.protocol!=="https:"||games.some(x=>x.id===g.id)) return;
          games.push({id:String(g.id).replace(/[^a-z0-9_-]/gi,"").slice(0,40),title:String(g.title).slice(0,70),category:["puzzle","arcade","action"].includes(g.category)?g.category:"external",tag:"مستضافة",emoji:"🎮",cover:"external",description:String(g.description||"لعبة خارجية قابلة للتضمين.").slice(0,180),type:"embed",site:String(g.site).slice(0,60),url:page.href,embedUrl:embed.href});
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
    grid.innerHTML=list.map(g=>`<article class="game-card"><div class="game-cover cover-${g.cover}"><span class="cover-emoji">${g.emoji}</span><span class="cover-code">NACH / ${g.id.toUpperCase()}</span></div><div class="game-info"><div class="game-topline"><h3>${escapeHTML(g.title)}</h3><span class="game-tag">${escapeHTML(g.tag)}</span></div><p>${escapeHTML(g.description)}</p><div class="game-bottom"><button class="play-btn" data-play="${g.id}">${g.type==="external"?"افتح الموقع ↗":g.type==="embed"?"العب داخل الموقع ←":"العب الآن ←"}</button><button class="fav-btn ${favorites.includes(g.id)?"saved":""}" data-fav="${g.id}" aria-label="إضافة إلى المفضلة">${favorites.includes(g.id)?"♥":"♡"}</button></div></div></article>`).join("");
    $("#emptyState").hidden=list.length>0;
  }
  function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2200)}
  grid.addEventListener("click",e=>{const fav=e.target.closest("[data-fav]");if(fav){const id=fav.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];saveFavs();render();return}const play=e.target.closest("[data-play]");if(play)launch(play.dataset.play)});
  $("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;$("#filters").querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()});
  $("#searchInput").addEventListener("input",e=>{query=e.target.value;render()});
  $("#favoritesShortcut").addEventListener("click",()=>{filter="favorites";$("#filters").querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter===filter));$("#games").scrollIntoView({behavior:"smooth"});render()});
  $("#menuBtn").addEventListener("click",()=>$(".main-nav").classList.toggle("show"));
  $(".main-nav").addEventListener("click",()=>$(".main-nav").classList.remove("show"));
  $("#year").textContent=new Date().getFullYear();
  function openModal(game){activeGame=game;$("#gameTitle").textContent=game.title;modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";$("#restartGame").style.display=(game.type==="external"||game.type==="embed")?"none":""}
  function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";if(cleanup){cleanup();cleanup=null}stage.innerHTML="";activeGame=null}
  $("#closeGame").addEventListener("click",closeModal);modal.addEventListener("click",e=>{if(e.target.dataset.close)closeModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeModal()});
  $("#restartGame").addEventListener("click",()=>{if(activeGame)startGame(activeGame.id)});
  function launch(id){const game=games.find(g=>g.id===id);if(!game)return;if(game.type==="external"){window.open(game.url,"_blank","noopener,noreferrer");return}if(game.type==="embed"){openModal(game);stage.innerHTML='<div class="embed-shell"><div class="embed-note">اللعبة مقدمة من '+escapeHTML(game.site)+' — إذا لم تظهر، فقد يمنع الموقع تشغيلها داخل صفحات أخرى.</div><iframe class="hosted-game-frame" src="'+escapeHTML(game.embedUrl)+'" title="'+escapeHTML(game.title)+'" sandbox="allow-scripts allow-forms allow-pointer-lock allow-popups" allow="fullscreen; gamepad; autoplay" allowfullscreen referrerpolicy="no-referrer"></iframe><a class="embed-fallback" href="'+escapeHTML(game.url)+'" target="_blank" rel="noopener noreferrer">فتح اللعبة على موقعها الأصلي ↗</a></div>';return}openModal(game);startGame(id)}
  function message(text){const p=document.createElement("p");p.className="game-message";p.textContent=text;stage.append(p)}
  function startGame(id){
    if(id.startsWith("mini-")){startMini(games.find(g=>g.id===id));return}if(cleanup){cleanup();cleanup=null}stage.innerHTML="";if(id==="xo")startXO();if(id==="memory")startMemory();if(id==="reaction")startReaction();if(id==="2048")start2048();if(id==="penalty")startPenalty()}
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
  addMiniGames();
  render();
  loadHostedGames();
})();