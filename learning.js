(function () {
"use strict";
function boot() {
  const root = document.getElementById("pageRoot");
  const catalog = window.CENTRAL_CATALOG;
  if (!root || !Array.isArray(catalog) || document.getElementById("learningWorkspace")) return;
  const KEY = "central-estudos-learning-v1";
  const stages = [
    ["theory", "Teoria"], ["practice", "Exercícios"], ["correction", "Correção"],
    ["review", "Revisão"], ["consolidation", "Consolidação"]
  ];
  const types = [
    ["E1", "Conceitual"], ["E2", "Interpretação"], ["E3", "Procedimento"],
    ["E4", "Atenção/cálculo"], ["E5", "Estratégia"], ["E6", "Acima do nível atual"]
  ];
  const subjects = catalog.map(a => ({id:a[0], name:a[1], area:a[2], priority:a[3], focus:a[5], groups:a[7] || []}));
  const seed = {version:1, topics:{}, sessions:[], errors:[], reviews:[], plans:[], settings:{weeklyHours:10, dailyMinutes:120}};
  let db = load(), view = "home", activeSubject = subjects[0] && subjects[0].id, activeTopic = "";
  let timer = null, timerStarted = 0, timerElapsed = 0;
  function load() {
    try { const x = JSON.parse(localStorage.getItem(KEY) || "null"); return Object.assign({}, JSON.parse(JSON.stringify(seed)), x || {}); }
    catch(e) { return JSON.parse(JSON.stringify(seed)); }
  }
  function migrateLegacy() {
    if(db.migration && db.migration.legacyDone) return;
    let old={}, flex={};
    try { old=JSON.parse(localStorage.getItem("central-estudos-v3")||"{}")||{}; } catch(e) {}
    try { flex=JSON.parse(localStorage.getItem("central-estudos-flex-v1")||"{}")||{}; } catch(e) {}
    Object.keys(old.progress||{}).forEach(tid=>{
      const status=old.progress[tid], r=record(tid);
      if(status==="mastered"){r.mastered=true;stages.forEach(s=>r.stages[s[0]]=true);}
      else if(status==="in_progress")r.stages.theory=true;
      else if(status==="review")r.stages.review=true;
    });
    const seen=new Set(db.sessions.map(x=>x.id));
    (old.sessions||[]).forEach((x,i)=>{
      const rid="legacy-session-"+(x.id||i);
      if(seen.has(rid))return;
      const s=subjectById(x.subjectId), t=topicById(x.topicId);
      db.sessions.push({id:rid,subjectId:x.subjectId,subjectName:s?s.name:"Matéria",topicId:x.topicId||"",topicTitle:x.topicTitle||(t?t.title:""),stage:"practice",stageLabel:"Registro anterior",date:x.date||today(),duration:+x.duration||0,questions:+x.questions||0,correct:+x.correct||0,confidence:"medium",notes:x.notes||"Registro migrado da Central anterior."});
    });
    const oldReviews=new Set(db.reviews.map(x=>x.id));
    (old.reviews||[]).forEach((x,i)=>{
      const rid="legacy-review-"+(x.id||i);if(oldReviews.has(rid))return;
      const s=subjectById(x.subjectId);
      db.reviews.push({id:rid,topicId:x.topicId||"",topicTitle:x.topicTitle||"",subjectId:x.subjectId||"",subjectName:s?s.name:"Matéria",label:x.label||"Revisão anterior",due:x.due||today(),done:!!x.done,result:x.done?"legacy":"",completedAt:x.done?(x.completedAt||x.due||today()):"",attempts:0});
    });
    const existingErrors=new Set(db.errors.map(x=>x.id));
    (flex.difficulties||[]).forEach((x,i)=>{
      const rid="legacy-error-"+(x.id||i);if(existingErrors.has(rid))return;
      const s=subjectById(x.subjectId);
      db.errors.push({id:rid,subjectId:x.subjectId||"",subjectName:s?s.name:"Matéria",topicId:x.topicId||"",topicTitle:x.topicTitle||"",type:x.type||"E1",date:x.date||today(),note:[x.failure,x.cause,x.action].filter(Boolean).join(" | "),resolved:!!x.resolved,resolvedAt:x.resolvedAt||""});
    });
    Object.keys(flex.topicProgress||{}).forEach(tid=>{
      const status=flex.topicProgress[tid],r=record(tid);
      if(status==="mastered"){r.mastered=true;stages.forEach(s=>r.stages[s[0]]=true);}
      else if(status==="in_progress")r.stages.theory=true;
      else if(status==="review")r.stages.review=true;
    });
    db.migration=Object.assign({},db.migration,{legacyDone:true,migratedAt:new Date().toISOString()});
    save();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch(e) { toast("Não foi possível salvar. Exporte um backup e libere espaço no navegador."); return false; }
  }
  function esc(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function id() { return "r-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2,7); }
  function today() { const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
  function plusDays(date, n) { const d = new Date(date+"T12:00:00"); d.setDate(d.getDate()+n); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
  function dateLabel(s) { return s ? new Date(s+"T12:00:00").toLocaleDateString("pt-BR") : "—"; }
  function toast(s) { const el=document.getElementById("toastArea"); if(!el)return; const n=document.createElement("div"); n.className="toast"; n.textContent=s; el.appendChild(n); setTimeout(()=>n.remove(),2800); }
  function flat(s) {
    const out=[];
    (s.groups||[]).forEach((g,gi)=>(g[1]||[]).forEach((e,ei)=>{
      if(typeof e==="string") out.push({id:s.id+"-"+gi+"-"+ei,title:e,unit:g[0],parent:""});
      else if((e[1]||[]).length) (e[1]||[]).forEach((t,ti)=>out.push({id:s.id+"-"+gi+"-"+ei+"-"+ti,title:t,unit:g[0],parent:e[0]}));
      else out.push({id:s.id+"-"+gi+"-"+ei,title:e[0],unit:g[0],parent:""});
    }));
    return out;
  }
  const allTopics = subjects.flatMap(s=>flat(s).map(t=>Object.assign({},t,{subjectId:s.id,subjectName:s.name})));
  const subjectById = x=>subjects.find(s=>s.id===x);
  const topicById = x=>allTopics.find(t=>t.id===x);
  function record(tid) {
    if(!db.topics[tid]) db.topics[tid]={stages:{}, mastered:false, updatedAt:null};
    return db.topics[tid];
  }
  function stageCount(tid) { const r=record(tid); return stages.filter(s=>r.stages[s[0]]).length; }
  function dueReviews() { return db.reviews.filter(r=>!r.done).sort((a,b)=>a.due.localeCompare(b.due)); }
  function openErrors() { return db.errors.filter(e=>!e.resolved); }
  function seedCurrentWeekPlan() {
    if(db.planSeed==="enem-2026-11-02") return;
    const subjectFor = pattern => subjects.find(s=>pattern.test(s.name));
    const topicFor = (s, pattern) => s ? flat(s).find(t=>pattern.test(t.title+" "+t.parent)) : null;
    const blocks = [
      [0,/portugu/i,/sintaxe|estrutura da ora|análise sintática/i,"Teoria ativa","Reconstruir a estrutura da oração: identificar verbo, sujeito e termos ligados ao verbo; não avançar para regência sem essa base."],
      [0,/redação/i,/estrutura|argumentação|dissertativo/i,"Produção orientada","Planejar tese, dois argumentos e proposta de intervenção; escrever um desenvolvimento e revisar a relação entre tese e argumento."],
      [0,/filosofia/i,/conceito|ética|conhecimento|filosof/i,"Questões e correção","Retomar os conceitos filosóficos que apareceram como lacuna no diagnóstico; justificar por que os distratores estão errados."],
      [1,/matem/i,/fraç/i,"Teoria ativa","Frações como números: equivalência, comparação, representação e operações. Verificar pré-requisitos antes de avançar."],
      [1,/quím/i,/estrutura atômica|átomo|eletrosfera/i,"Teoria ativa","Estrutura atômica: número atômico, número de massa, prótons, nêutrons, elétrons e formação de íons."],
      [1,/sociolog/i,/conceito|cultura|sociedade|sociolog/i,"Diagnóstico","Diagnóstico conceitual de Sociologia com texto-base e questões; registrar o que é desconhecido sem antecipar conteúdo."],
      [2,/físic/i,/cinemática|velocidade|posição|deslocamento/i,"Teoria ativa","Cinemática: referencial, posição, trajetória, deslocamento e velocidade; interpretar a situação antes de usar fórmulas."],
      [2,/matem/i,/fraç/i,"Exercícios","Resolver problemas com frações e registrar cada erro E1–E6; avançar apenas se a operação estiver segura."],
      [2,/artes/i,/arte|linguagem|movimento|artes/i,"Diagnóstico","Diagnóstico de Artes por leitura de imagens, contexto e linguagem artística; registrar conceitos ainda não reconhecidos."],
      [3,/portugu/i,/sintaxe|oração|verbo|termos/i,"Exercícios","Analisar orações em questões contextualizadas; distinguir função sintática de classe gramatical e justificar alternativas."],
      [3,/geograf/i,/cartograf|escala|coordenada|mapa/i,"Correção","Cartografia: escala, coordenadas e leitura de mapas. Foco nas lacunas localizadas, sem reconstruir toda a disciplina."],
      [3,/biolog/i,/meiose|genética|gameta|alelo/i,"Correção","Retomar a cadeia meiose → gametas → alelos → genótipo/fenótipo; resolver cruzamentos simples e explicar o raciocínio."],
      [4,/histór/i,/história|brasil|mundo/i,"Manutenção","Questões interpretativas de História com foco em causalidade, comparação e análise de fontes; não refazer a matéria do zero."],
      [4,/quím/i,/estrutura atômica|átomo|íons|isótopos/i,"Exercícios","Questões de estrutura atômica, íons e isótopos; separar erros conceituais de erros de atenção/cálculo."],
      [4,/portugu/i,/^$^/,"Mini-simulado e análise","Bateria curta de Linguagens e Humanas, seguida de análise dos distratores e classificação dos erros E1–E6."]
    ];
    const now = new Date();
    if(now > new Date(2026,10,8,23,59)) return;
    const seen = new Set(db.plans.map(p=>p.id));
    blocks.forEach((b,i)=>{
      const s=subjectFor(b[1]);
      if(!s) return;
      const t=topicFor(s,b[2]);
      const pid="enem-2026-11-02-"+i;
      if(seen.has(pid)) return;
      db.plans.push({id:pid,day:String(b[0]),duration:40,subjectId:s.id,subjectName:s.name,topicId:t?t.id:"",topicTitle:t?t.title:"Atividade orientada",kind:b[3],why:b[4],source:"official-week",weekStart:"2026-11-02",weekEnd:"2026-11-08"});
    });
    db.planSeed="enem-2026-11-02";
    db.settings.weeklyHours=10;
    db.settings.dailyMinutes=120;
    save();
  }
  migrateLegacy();
  seedCurrentWeekPlan();
  function nav() {
    const n=document.querySelector(".navigation");
    if(!n || document.getElementById("learningWorkspace")) return;
    const sep=document.createElement("div"); sep.className="sidebar-caption"; sep.textContent="SISTEMA DE APRENDIZAGEM";
    const b=document.createElement("button"); b.className="nav-item"; b.id="learningWorkspace"; b.innerHTML='<span class="nav-icon">◈</span><span>Central 2.0</span>';
    b.addEventListener("click",()=>render("home"));
    n.append(sep,b);
  }
  function heading(k,t,p,actions) {
    return '<div class="page-header"><div><div class="eyebrow">'+esc(k)+'</div><h1>'+esc(t)+'</h1><p>'+esc(p)+'</p></div><div class="header-actions">'+(actions||"")+'</div></div>';
  }
  function bar(n,d) { return '<div class="progress-track"><span style="width:'+(d?Math.min(100,n/d*100):0)+'%"></span></div>'; }
  function button(action,label,kind) { return '<button class="button button-'+(kind||"secondary")+'" data-lx="'+action+'">'+label+'</button>'; }
  function shell(k,t,p,body,actions) {
    root.innerHTML='<div class="lx-shell">'+heading(k,t,p,actions)+'<div class="lx-tabs">'+
      [["home","Painel"],["map","Conteúdos"],["planner","Plano semanal"],["sessions","Sessões"],["assessments","Avaliações"],["errors","Erros"],["reviews","Revisões"],["history","Histórico"],["settings","Dados"]].map(x=>'<button data-lnav="'+x[0]+'" class="'+(view===x[0]?"active":"")+'">'+x[1]+'</button>').join("")+
      '</div>'+body+'</div>';
    root.querySelectorAll("[data-lnav]").forEach(b=>b.addEventListener("click",()=>render(b.dataset.lnav)));
    document.getElementById("breadcrumbTitle").textContent="Central 2.0";
    document.querySelectorAll(".navigation .nav-item").forEach(b=>b.classList.toggle("active",b.id==="learningWorkspace"));
  }
  function renderHome() {
    view="home";
    const total=allTopics.length, mastered=allTopics.filter(t=>record(t.id).mastered).length;
    const due=dueReviews(), todayDue=due.filter(r=>r.due<=today()), errors=openErrors();
    const mins=db.sessions.reduce((a,s)=>a+(+s.duration||0),0);
    const recent=db.sessions.slice(-5).reverse();
    const weekday=(new Date().getDay()+6)%7, todayPlans=db.plans.filter(p=>p.day===String(weekday));
    const frequent=types.map(t=>({code:t[0],name:t[1],count:errors.filter(e=>e.type===t[0]).length})).sort((a,b)=>b.count-a.count)[0];
    let body='<section class="lx-panel lx-today"><div class="lx-panel-head"><div><h2>O que fazer hoje</h2><p>Revisões vencidas e blocos planejados para o dia atual.</p></div><div>'+button("go-plan","Plano semanal")+'</div></div>';
    if(todayDue.length)body+='<div class="lx-task urgent"><b>'+todayDue.length+' revisão(ões) para recuperar</b><span>'+todayDue.slice(0,4).map(r=>esc(r.subjectName)+" · "+esc(r.topicTitle)+" ("+esc(r.label)+")").join(" | ")+'</span>'+button("go-reviews","Abrir revisões","primary")+'</div>';
    if(todayPlans.length)body+=todayPlans.map(p=>'<div class="lx-task"><b>'+esc(p.subjectName)+' · '+esc(p.topicTitle||"Estudo geral")+'</b><span>'+p.duration+' min · '+esc(p.kind)+' · '+esc(p.why||"Bloco do plano semanal")+'</span></div>').join("");
    if(!todayDue.length&&!todayPlans.length)body+='<div class="lx-empty">Não há tarefas previstas para hoje. Consulte o plano semanal ou registre uma sessão.</div>';
    if(errors.length)body+='<div class="lx-task"><b>'+errors.length+' dificuldade(s) ainda em aberto</b><span>Categoria mais frequente: '+(frequent?frequent.code+" · "+esc(frequent.name):"sem padrão")+'. Frequência é um sinal para investigar, não um diagnóstico automático.</span>'+button("go-errors","Analisar erros")+'</div>';
    body+='</section>';
    body+='<div class="lx-metrics"><article><small>Conteúdos dominados</small><strong>'+mastered+'/'+total.toLocaleString("pt-BR")+'</strong><span>'+Math.round(mastered/Math.max(1,total)*100)+'% do catálogo</span></article><article><small>Tempo registrado</small><strong>'+Math.floor(mins/60)+'h '+mins%60+'min</strong><span>'+db.sessions.length+' sessões</span></article><article><small>Revisões pendentes</small><strong>'+due.length+'</strong><span>'+due.filter(r=>r.due<today()).length+' atrasadas</span></article><article><small>Erros em aberto</small><strong>'+errors.length+'</strong><span>Registros ainda não superados</span></article></div>';
    body+='<div class="lx-columns"><section class="lx-panel"><div class="lx-panel-head"><div><h2>Visão do progresso</h2><p>Domínio marcado por você, com evidências vinculadas a cada conteúdo.</p></div></div>'+bar(mastered,total)+'<p class="lx-muted">'+mastered+' de '+total.toLocaleString("pt-BR")+' conteúdos marcados como dominados.</p>'+button("go-map","Abrir mapa curricular","primary")+'</section><section class="lx-panel"><div class="lx-panel-head"><div><h2>Registrar execução</h2><p>Registre tempo, etapa e desempenho em questões.</p></div></div><p class="lx-muted">Use o cronômetro ou informe a duração manualmente. Erros específicos podem ser registrados separadamente.</p>'+button("new-session","＋ Nova sessão","primary")+' '+button("new-error","＋ Registrar erro")+'</section></div>';
    body+='<div class="lx-section-head"><div><h2>Atividade recente</h2><p>Registros mais recentes da execução real.</p></div>'+button("go-history","Ver histórico")+'</div>';
    body+=recent.length?'<div class="lx-records">'+recent.map(s=>'<article><div><b>'+esc(s.subjectName)+' · '+esc(s.topicTitle||"Estudo geral")+'</b><small>'+dateLabel(s.date)+' · '+esc(s.stageLabel)+' · '+s.duration+' min</small></div><strong>'+(s.questions?Math.round(s.correct/s.questions*100)+'%':'—')+'</strong></article>').join("")+'</div>':'<div class="lx-empty">Ainda não há sessões registradas. Os registros anteriores foram mantidos e migrados quando encontrados no navegador.</div>';
    shell("PAINEL DE APRENDIZAGEM","Sua execução, medida por evidências","Acompanhe tarefas do dia, conteúdo, prática, erros e retenção em um único fluxo.",body,button("new-session","＋ Registrar estudo","primary"));
  }
  function topicCard(t) {
    const r=record(t.id),done=stageCount(t.id),pct=Math.round(done/5*100);
    return '<article class="lx-topic"><div class="lx-topic-head"><div><small>'+esc(t.unit)+(t.parent?" · "+esc(t.parent):"")+'</small><b>'+esc(t.title)+'</b></div><span>'+pct+'%</span></div>'+bar(done,5)+'<div class="lx-stage-list">'+stages.map(s=>'<label><input type="checkbox" data-stage="'+s[0]+'" data-topic="'+t.id+'" '+(r.stages[s[0]]?"checked":"")+'><span>'+s[1]+'</span></label>').join("")+'</div><div class="lx-topic-foot"><span class="'+(r.mastered?"lx-done":"")+'">'+(r.mastered?"Dominado":"Etapas: "+done+"/5")+'</span><button data-topic-detail="'+t.id+'">Detalhes e registro →</button></div></article>';
  }
  function renderMap() {
    view="map";
    const s=subjectById(activeSubject)||subjects[0], list=s?flat(s):[];
    const draw=items=>{
      const units=Array.from(new Set(items.map(t=>t.unit)));
      return units.map((unit,i)=>{
        const group=items.filter(t=>t.unit===unit),done=group.filter(t=>record(t.id).mastered).length;
        return '<details class="lx-unit" '+(i===0||document.getElementById("lxTopicSearch")?.value?"open":"")+'><summary><span><b>'+esc(unit)+'</b><small>'+done+'/'+group.length+' conteúdos dominados</small></span><strong>'+Math.round(done/Math.max(1,group.length)*100)+'%</strong></summary>'+bar(done,group.length)+'<div class="lx-topic-grid">'+group.map(topicCard).join("")+'</div></details>';
      }).join("")||'<div class="lx-empty">Nenhum conteúdo encontrado.</div>';
    };
    const body='<div class="lx-toolbar"><select id="lxSubject">'+subjects.map(x=>'<option value="'+x.id+'" '+(s&&x.id===s.id?"selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select><input id="lxTopicSearch" placeholder="Buscar conteúdo nesta matéria..." type="search"></div><div id="lxTopicGrid">'+draw(list)+'</div>';
    shell("MAPA CURRICULAR","Conteúdos e etapas","O panorama é organizado por unidade. Abra uma unidade para trabalhar cada conteúdo; as cinco etapas podem ser marcadas em qualquer ordem.",body,button("new-session","＋ Registrar sessão","primary"));
    document.getElementById("lxSubject").addEventListener("change",e=>{activeSubject=e.target.value;renderMap();});
    document.getElementById("lxTopicSearch").addEventListener("input",e=>{const q=e.target.value.toLocaleLowerCase("pt-BR");document.getElementById("lxTopicGrid").innerHTML=draw(list.filter(t=>t.title.toLocaleLowerCase("pt-BR").includes(q)||t.unit.toLocaleLowerCase("pt-BR").includes(q)||t.parent.toLocaleLowerCase("pt-BR").includes(q)));});
  }
  function topicDetail(tid) {
    const t=topicById(tid); if(!t)return;
    activeTopic=tid; activeSubject=t.subjectId;
    const r=record(tid), errs=db.errors.filter(e=>e.topicId===tid), sessions=db.sessions.filter(s=>s.topicId===tid), reviews=db.reviews.filter(x=>x.topicId===tid);
    const questions=sessions.reduce((a,x)=>a+(+x.questions||0),0), correct=sessions.reduce((a,x)=>a+(+x.correct||0),0);
    const accuracy=questions?Math.round(correct/questions*100):null, pending=reviews.filter(x=>!x.done).length, completed=reviews.filter(x=>x.done).length, unresolved=errs.filter(x=>!x.resolved).length;
    const warnings=[];
    if(unresolved)warnings.push(unresolved+" erro(s) ainda não superado(s)");
    if(questions&&accuracy<70)warnings.push("aproveitamento registrado de "+accuracy+"%");
    if(!sessions.length)warnings.push("ainda não há sessões vinculadas a este conteúdo");
    const alert=warnings.length?'<div class="lx-warning"><b>Conferir antes de considerar dominado</b><span>'+warnings.map(esc).join(" · ")+'</span></div>':'<div class="lx-good">Não há alertas objetivos nos registros atuais. Isso não substitui uma verificação de domínio sem consulta.</div>';
    const html='<div class="lx-detail"><div class="lx-detail-title"><small>'+esc(t.subjectName)+' · '+esc(t.unit)+'</small><h2>'+esc(t.title)+'</h2></div><p>Etapas flexíveis: marque apenas o que realmente executou. A consolidação deve refletir recuperação e aplicação sem consulta.</p><div class="lx-stage-detail">'+stages.map(s=>'<label><input type="checkbox" data-stage="'+s[0]+'" data-topic="'+tid+'" '+(r.stages[s[0]]?"checked":"")+'><span><b>'+s[1]+'</b><small>'+({theory:"Compreensão e explicação do conteúdo.",practice:"Aplicação em questões.",correction:"Análise do raciocínio e causa dos erros.",review:"Recuperação ativa em outro momento.",consolidation:"Aplicação autônoma e transferência."})[s[0]]+'</small></span></label>').join("")+'</div><label class="lx-master"><input type="checkbox" data-master="'+tid+'" '+(r.mastered?"checked":"")+'> Marcar como dominado (decisão sua)</label><div class="lx-evidence"><b>Evidências registradas</b><span>'+sessions.length+' sessões · '+questions+' questões · '+correct+' acertos · '+(accuracy===null?"sem percentual":accuracy+"% de acerto")+'</span><span>'+sessions.reduce((a,x)=>a+(+x.duration||0),0)+' minutos estudados</span><span>'+completed+' revisões concluídas · '+pending+' pendentes · '+errs.length+' erros associados</span></div>'+alert+'<div class="lx-actions">'+button("session-topic","＋ Registrar sessão","primary")+' '+button("error-topic","＋ Registrar erro")+'</div></div>';
    openModal(t.title,html);
  }
  function openModal(title,html) {
    const layer=document.getElementById("modalLayer");
    document.getElementById("modalKicker").textContent="CENTRAL 2.0";
    document.getElementById("modalTitle").textContent=title;
    document.getElementById("modalContent").innerHTML=html;
    layer.hidden=false;
  }
  function closeModal() { document.getElementById("modalLayer").hidden=true; stopTimer(false); }
  function topicSelect(sid,selected) {
    return flat(subjectById(sid)).map(t=>'<option value="'+t.id+'" '+(t.id===selected?"selected":"")+'>'+esc((t.parent?t.parent+" · ":"")+t.title)+'</option>').join("");
  }
  function sessionForm(sid,tid) {
    const s=subjectById(sid)||subjects[0], t=topicById(tid);
    const html='<form id="lxSessionForm"><div class="lx-form-grid"><label>Matéria<select name="subject" id="lxSessionSubject">'+subjects.map(x=>'<option value="'+x.id+'" '+(x.id===s.id?"selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></label><label>Conteúdo<select name="topic" id="lxSessionTopic"><option value="">Estudo geral</option>'+topicSelect(s.id,tid)+'</select></label><label>Etapa<select name="stage">'+stages.map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join("")+'</select></label><label>Data<input name="date" type="date" value="'+today()+'" required></label><label>Tempo (min)<input name="duration" id="lxDuration" type="number" min="1" max="1000" value="40" required></label><label>Questões resolvidas<input name="questions" type="number" min="0" value="0"></label><label>Acertos<input name="correct" type="number" min="0" value="0"></label><label>Segurança ao resolver<select name="confidence"><option value="low">Baixa</option><option value="medium" selected>Moderada</option><option value="high">Alta</option></select></label></div><label class="lx-field">Observação opcional<textarea name="notes" rows="2" placeholder="O que conseguiu fazer? O que ainda ficou inseguro?"></textarea></label>'+
      '<section class="lx-checkpoint-panel"><div class="lx-panel-head"><div><h3>Verificações durante a atividade</h3><p>Pause em pontos importantes, responda com seu raciocínio e registre sua confiança. Cada verificação fica vinculada à sessão.</p></div></div>'+
      '<label class="lx-field">Pergunta de verificação<textarea id="lxCheckpointQuestion" rows="2" maxlength="1600" placeholder="Ex.: Por que esta alternativa está correta? Qual conceito explica o fenômeno?"></textarea></label>'+
      '<label class="lx-field">Sua resposta e justificativa<textarea id="lxCheckpointAnswer" rows="3" maxlength="4000" placeholder="Explique o raciocínio com suas palavras, sem copiar a explicação."></textarea></label>'+
      '<div class="lx-checkpoint-fields"><label>Confiança<select id="lxCheckpointConfidence"><option value="C">C — certeza</option><option value="D">D — dúvida</option><option value="CH">CH — chute</option></select></label><label>Como você avalia sua compreensão?<select id="lxCheckpointSelf"><option value="understood">Compreendi e consigo explicar</option><option value="partial">Compreensão parcial</option><option value="blocked">Não consegui explicar</option></select></label></div>'+
      '<button type="button" class="button button-secondary" id="lxAddCheckpoint">＋ Registrar verificação</button><div id="lxCheckpointDraftList" class="lx-checkpoint-list"><p class="lx-muted">Nenhuma verificação registrada nesta sessão.</p></div>'+
      '<p class="lx-checkpoint-note">As respostas serão salvas como evidências. A avaliação automática pelo Professor IA será ativada quando o serviço seguro de IA estiver conectado; esta tela não simula uma correção.</p></section>'+
      '<div class="lx-timer"><div><small>CRONÔMETRO</small><strong id="lxTimerDisplay">00:00:00</strong></div><button type="button" class="button button-secondary" id="lxTimerStart">Iniciar</button><button type="button" class="button button-secondary" id="lxTimerStop">Parar e usar tempo</button></div><div class="lx-form-actions"><button type="button" class="button button-secondary" data-close>Cancelar</button><button class="button button-primary">Salvar sessão</button></div></form>';
    openModal("Registrar sessão",html);
    const form=document.getElementById("lxSessionForm"), subj=document.getElementById("lxSessionSubject"), topic=document.getElementById("lxSessionTopic");
    const checkpointDrafts=[];
    const checkpointList=document.getElementById("lxCheckpointDraftList");
    function renderCheckpointDrafts(){
      checkpointList.innerHTML=checkpointDrafts.length?checkpointDrafts.map((c,i)=>'<article><div><b>Verificação '+(i+1)+' · '+esc(c.confidence)+'</b><p>'+esc(c.question)+'</p><small>Resposta registrada · '+({understood:"Compreensão declarada",partial:"Compreensão parcial",blocked:"Não conseguiu explicar"})[c.selfAssessment]+'</small></div><button type="button" data-remove-checkpoint="'+c.id+'" aria-label="Remover verificação">Remover</button></article>').join(""):'<p class="lx-muted">Nenhuma verificação registrada nesta sessão.</p>';
    }
    document.getElementById("lxAddCheckpoint").addEventListener("click",()=>{
      const q=document.getElementById("lxCheckpointQuestion").value.trim(),a=document.getElementById("lxCheckpointAnswer").value.trim();
      if(!q||!a){toast("Registre a pergunta e sua justificativa antes de adicionar.");return;}
      const topicId=String(topic.value||"");
      checkpointDrafts.push({id:id(),question:q,answer:a,confidence:document.getElementById("lxCheckpointConfidence").value,selfAssessment:document.getElementById("lxCheckpointSelf").value,subjectId:subj.value,topicId,topicTitle:topicById(topicId)?.title||"Estudo geral",capturedAt:new Date().toISOString(),evaluationStatus:"awaiting_ai"});
      document.getElementById("lxCheckpointQuestion").value="";
      document.getElementById("lxCheckpointAnswer").value="";
      renderCheckpointDrafts();
    });
    checkpointList.addEventListener("click",e=>{
      const b=e.target.closest("[data-remove-checkpoint]");
      if(!b)return;
      const index=checkpointDrafts.findIndex(c=>c.id===b.dataset.removeCheckpoint);
      if(index>=0)checkpointDrafts.splice(index,1);
      renderCheckpointDrafts();
    });
    subj.addEventListener("change",()=>{topic.innerHTML='<option value="">Estudo geral</option>'+topicSelect(subj.value,"");});
    document.getElementById("lxTimerStart").onclick=startTimer;
    document.getElementById("lxTimerStop").onclick=()=>{stopTimer(true);document.getElementById("lxDuration").value=Math.max(1,Math.round(timerElapsed/60000));};
    form.addEventListener("submit",e=>{
      e.preventDefault(); const f=new FormData(form),questions=+(f.get("questions")||0),correct=+(f.get("correct")||0);
      if(correct>questions){toast("Acertos não podem superar o número de questões.");return;}
      const topicId=String(f.get("topic")||""), stage=String(f.get("stage")), subjObj=subjectById(String(f.get("subject")));
      const item={id:id(),subjectId:subjObj.id,subjectName:subjObj.name,topicId,topicTitle:topicById(topicId)?.title||"",stage,stageLabel:stages.find(x=>x[0]===stage)[1],date:String(f.get("date")),duration:+f.get("duration"),questions,correct,confidence:String(f.get("confidence")),notes:String(f.get("notes")||""),checkpoints:checkpointDrafts.map(c=>{const capturedSubject=subjectById(c.subjectId)||subjObj;return Object.assign({},c,{subjectId:capturedSubject.id,subjectName:capturedSubject.name,topicId:c.topicId||topicId,topicTitle:c.topicId?c.topicTitle:(topicById(topicId)?.title||"Estudo geral")});})};
      db.sessions.push(item);
      if(topicId){const r=record(topicId);r.stages[stage]=true;r.updatedAt=new Date().toISOString();scheduleReviews(item);}
      save();closeModal();render("sessions");toast("Sessão registrada e revisões programadas.");
    });
  }
  function startTimer() {
    if(timer)return; timerStarted=Date.now(); timerElapsed=0;
    timer=setInterval(()=>{timerElapsed=Date.now()-timerStarted;const el=document.getElementById("lxTimerDisplay");if(el)el.textContent=new Date(timerElapsed).toISOString().slice(11,19);},500);
  }
  function stopTimer(use) { if(timer){clearInterval(timer);timer=null;} if(use)timerElapsed=Date.now()-timerStarted; }
  function scheduleReviews(s) {
    const existing=db.reviews.filter(r=>r.topicId===s.topicId&&!r.done);
    const doneLabels=existing.map(r=>r.label);
    [1,7,14].forEach((n,i)=>{const label=["D+1","D+7","D+14"][i];if(!doneLabels.includes(label))db.reviews.push({id:id(),topicId:s.topicId,topicTitle:s.topicTitle,subjectId:s.subjectId,subjectName:s.subjectName,sourceSession:s.id,label,due:plusDays(s.date,n),done:false,attempts:0});});
  }
  function errorForm(sid,tid) {
    const s=subjectById(sid)||subjects[0];
    const html='<form id="lxErrorForm"><div class="lx-form-grid"><label>Matéria<select name="subject" id="lxErrorSubject">'+subjects.map(x=>'<option value="'+x.id+'" '+(x.id===s.id?"selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></label><label>Conteúdo<select name="topic" id="lxErrorTopic"><option value="">Não especificado</option>'+topicSelect(s.id,tid)+'</select></label><label>Tipo de erro<select name="type" required>'+types.map(x=>'<option value="'+x[0]+'">'+x[0]+' — '+x[1]+'</option>').join("")+'</select></label><label>Data<input name="date" type="date" value="'+today()+'" required></label></div><label class="lx-field">Nota curta (opcional)<textarea name="note" rows="2" placeholder="Qual foi a falha? Ex.: confundi o que a questão pedia com o conceito usado."></textarea></label><div class="lx-form-actions"><button type="button" class="button button-secondary" data-close>Cancelar</button><button class="button button-primary">Salvar erro</button></div></form>';
    openModal("Registro rápido de erro",html);
    const form=document.getElementById("lxErrorForm"),subj=document.getElementById("lxErrorSubject"),topic=document.getElementById("lxErrorTopic");
    subj.addEventListener("change",()=>{topic.innerHTML='<option value="">Não especificado</option>'+topicSelect(subj.value,"");});
    form.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(form),t=topicById(String(f.get("topic")||""));db.errors.push({id:id(),subjectId:String(f.get("subject")),subjectName:subjectById(String(f.get("subject"))).name,topicId:String(f.get("topic")||""),topicTitle:t?t.title:"",type:String(f.get("type")),date:String(f.get("date")),note:String(f.get("note")||""),resolved:false});save();closeModal();render("errors");toast("Erro registrado.");});
  }
  function renderErrors() {
    view="errors"; const errs=db.errors.slice().reverse(),counts=types.map(t=>({code:t[0],label:t[1],n:openErrors().filter(e=>e.type===t[0]).length})),max=Math.max(1,...counts.map(x=>x.n));
    const body='<div class="lx-filters"><select id="lxErrSubject"><option value="">Todas as matérias</option>'+subjects.map(s=>'<option value="'+s.id+'">'+esc(s.name)+'</option>').join("")+'</select><select id="lxErrType"><option value="">Todos os tipos</option>'+types.map(t=>'<option value="'+t[0]+'">'+t[0]+' — '+t[1]+'</option>').join("")+'</select><select id="lxErrPeriod"><option value="all">Todo o período</option><option value="30">Últimos 30 dias</option><option value="90">Últimos 90 dias</option></select></div><div class="lx-type-bars">'+counts.map(x=>'<div><span>'+x.code+' · '+x.label+'</span><div>'+bar(x.n,max)+'</div><b>'+x.n+'</b></div>').join("")+'</div><div id="lxErrorList" class="lx-records">'+errorRows(errs)+'</div>';
    shell("ANÁLISE DE ERROS","Onde o raciocínio falha","O painel cruza matéria, conteúdo, tipo e período. Frequência isolada não basta para concluir que existe uma lacuna.",body,button("new-error","＋ Registrar erro","primary"));
    ["lxErrSubject","lxErrType","lxErrPeriod"].forEach(id=>document.getElementById(id).addEventListener("change",filterErrors));
  }
  function errorRows(arr) {
    return arr.length?arr.map(e=>'<article><div><b>'+esc(e.subjectName)+' · '+esc(e.topicTitle||"Conteúdo não especificado")+'</b><small>'+dateLabel(e.date)+' · '+e.type+' — '+esc((types.find(t=>t[0]===e.type)||[])[1]||"")+'</small><p>'+esc(e.note||"Sem observação adicional.")+'</p></div><div class="lx-row-actions">'+(e.resolved?'<span class="lx-done">Superado</span>':'<button data-resolve="'+e.id+'">Marcar superado</button>')+'</div></article>').join(""):'<div class="lx-empty">Nenhum erro corresponde aos filtros.</div>';
  }
  function filterErrors() {
    const s=document.getElementById("lxErrSubject").value,t=document.getElementById("lxErrType").value,p=document.getElementById("lxErrPeriod").value,cut=p==="all"?"0000-00-00":plusDays(today(),-Number(p));
    document.getElementById("lxErrorList").innerHTML=errorRows(db.errors.slice().reverse().filter(e=>(!s||e.subjectId===s)&&(!t||e.type===t)&&e.date>=cut));
  }
  function renderReviews() {
    view="reviews"; const list=dueReviews();
    const body=list.length?'<div class="lx-records">'+list.map(r=>'<article><div><small>'+esc(r.label)+' · '+dateLabel(r.due)+(r.due<today()?' · <b class="lx-overdue">Atrasada</b>':'')+'</small><b>'+esc(r.subjectName)+' · '+esc(r.topicTitle)+'</b><p>Recupere o conteúdo sem consultar antes de abrir o material.</p></div><div class="lx-row-actions"><button data-review="'+r.id+'">Registrar resultado</button></div></article>').join("")+'</div>':'<div class="lx-empty">Nenhuma revisão pendente. As próximas são criadas quando você registra uma sessão vinculada a um conteúdo.</div>';
    shell("RETENÇÃO","Agenda de revisões","Padrão inicial D+1, D+7 e D+14. O resultado da recuperação pode antecipar ou espaçar a próxima revisão.",body);
  }
  function reviewResult(rid) {
    const r=db.reviews.find(x=>x.id===rid);if(!r)return;
    const html='<form id="lxReviewForm"><p>Faça a recuperação antes de consultar. Registre o resultado real.</p><label>Resultado<select name="result"><option value="good">Recuperei e apliquei sem ajuda</option><option value="partial">Lembrei parcialmente / precisei de pista</option><option value="poor">Não consegui recuperar ou aplicar</option></select></label><label class="lx-field">Observação opcional<textarea name="note" rows="2"></textarea></label><div class="lx-form-actions"><button type="button" class="button button-secondary" data-close>Cancelar</button><button class="button button-primary">Salvar revisão</button></div></form>';
    openModal("Resultado da revisão",html);
    document.getElementById("lxReviewForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget),v=String(f.get("result"));r.done=true;r.result=v;r.note=String(f.get("note")||"");r.completedAt=today();r.attempts=(r.attempts||0)+1;
      const next=v==="good"?14:v==="partial"?3:1;
      if(r.topicId){const tr=record(r.topicId);tr.stages.review=v==="good";tr.updatedAt=new Date().toISOString();}
      db.reviews.push({id:id(),topicId:r.topicId,topicTitle:r.topicTitle,subjectId:r.subjectId,subjectName:r.subjectName,label:v==="good"?"Reforço +14d":v==="partial"?"Reforço +3d":"Reforço +1d",due:plusDays(today(),next),done:false,attempts:0});
      save();closeModal();render("reviews");toast("Revisão registrada. Próximo intervalo: "+next+" dia(s).");
    });
  }
  function renderSessions() {
    view="sessions";const list=db.sessions.slice().reverse();
    const body=list.length?'<div class="lx-records">'+list.map(s=>'<article><div><b>'+esc(s.subjectName)+' · '+esc(s.topicTitle||"Estudo geral")+'</b><small>'+dateLabel(s.date)+' · '+esc(s.stageLabel)+' · '+s.duration+' min · '+s.questions+' questões / '+s.correct+' acertos</small><p>'+esc(s.notes||"Sem observação.")+'</p></div></article>').join("")+'</div>':'<div class="lx-empty">Nenhuma sessão registrada.</div>';
    shell("EXECUÇÃO","Sessões de estudo","Histórico de tempo, etapas realizadas e desempenho em exercícios.",body,button("new-session","＋ Nova sessão","primary"));
  }
  function renderAssessments() {
    view="assessments";
    const rows=db.sessions.slice().reverse().flatMap(s=>(s.checkpoints||[]).map(c=>({session:s,checkpoint:c})));
    const pending=rows.filter(x=>!x.checkpoint.evaluation).length;
    let body='<div class="lx-metrics"><article><small>Verificações registradas</small><strong>'+rows.length+'</strong><span>Em todas as sessões</span></article><article><small>Aguardando avaliação automatizada</small><strong>'+pending+'</strong><span>Professor IA ainda não conectado</span></article><article><small>Com certeza (C)</small><strong>'+rows.filter(x=>x.checkpoint.confidence==="C").length+'</strong><span>Comparar com o desempenho real</span></article><article><small>Com dúvida ou chute</small><strong>'+rows.filter(x=>x.checkpoint.confidence!=="C").length+'</strong><span>D e CH exigem leitura contextual</span></article></div>';
    const cards=rows.map(({session,checkpoint:c})=>'<article class="lx-assessment-card"><div class="lx-assessment-head"><div><small>'+dateLabel(session.date)+' · '+esc(session.subjectName)+' · '+esc(c.topicTitle||session.topicTitle||"Estudo geral")+'</small><b>'+esc(c.confidence)+' · '+({C:"Certeza declarada",D:"Dúvida declarada",CH:"Chute declarado"})[c.confidence]+'</b></div><span class="lx-assessment-pending">'+(c.evaluation?"Avaliada":"Aguardando Professor IA")+'</span></div><p><strong>Pergunta:</strong> '+esc(c.question)+'</p><p><strong>Sua resposta:</strong> '+esc(c.answer)+'</p><small>Autoavaliação: '+({understood:"Compreendi e consigo explicar",partial:"Compreensão parcial",blocked:"Não consegui explicar"})[c.selfAssessment]+'</small><p class="lx-muted">'+(c.evaluation?esc(c.evaluation.summary):"Evidência registrada. A correção automática não está ativa porque a conexão segura com o serviço de IA ainda não foi configurada.")+'</p></article>').join("");
    shell("AVALIAÇÃO FORMATIVA","Verificações durante as atividades","Respostas e justificativas registradas ao longo das sessões. Certeza, dúvida e chute permanecem diferenciados; nenhuma resposta é tratada como domínio por si só.",body+(cards?'<div class="lx-assessment-list">'+cards+'</div>':'<div class="lx-empty">Nenhuma verificação registrada. Abra uma sessão e adicione checkpoints ao longo do estudo.</div>'));
  }
  function renderHistory() {
    view="history";
    const body='<div class="lx-filters"><select id="lxHistSubject"><option value="">Todas as matérias</option>'+subjects.map(s=>'<option value="'+s.id+'">'+esc(s.name)+'</option>').join("")+'</select><select id="lxHistKind"><option value="all">Todos os registros</option><option value="sessions">Sessões</option><option value="errors">Erros</option><option value="reviews">Revisões</option></select><select id="lxHistType"><option value="">Todos os erros</option>'+types.map(t=>'<option value="'+t[0]+'">'+t[0]+' — '+esc(t[1])+'</option>').join("")+'</select><select id="lxHistPeriod"><option value="all">Todo o período</option><option value="30">30 dias</option><option value="90">90 dias</option><option value="180">180 dias</option><option value="365">12 meses</option></select><input id="lxHistTopic" type="search" placeholder="Filtrar conteúdo..."></div><div id="lxMonthCompare" class="lx-months">'+monthlyComparison(db.sessions,db.errors)+'</div><div id="lxHistoryList" class="lx-records">'+historyRows(db.sessions,db.errors,db.reviews)+'</div>';
    shell("RASTREABILIDADE","Histórico completo","Filtre por matéria, conteúdo, tipo de erro e período. A comparação mensal ajuda a observar mudanças, sem tratar oscilações curtas como tendência.",body);
    ["lxHistSubject","lxHistKind","lxHistType","lxHistPeriod"].forEach(x=>document.getElementById(x).addEventListener("change",filterHistory));
    document.getElementById("lxHistTopic").addEventListener("input",filterHistory);
  }
  function monthlyComparison(sessions,errors) {
    const months=[];
    for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const key=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");months.push(key);}
    return '<div class="lx-month-grid">'+months.map(m=>{
      const ss=sessions.filter(x=>(x.date||"").slice(0,7)===m), ee=errors.filter(x=>(x.date||"").slice(0,7)===m);
      const q=ss.reduce((a,x)=>a+(+x.questions||0),0),a=ss.reduce((v,x)=>v+(+x.correct||0),0);
      return '<article><small>'+m+'</small><b>'+ss.length+' sessões</b><span>'+(q?(Math.round(a/q*100)+'% em '+q+' questões'):"sem questões registradas")+'</span><span>'+ee.length+' erro(s) registrados</span></article>';
    }).join("")+'</div>';
  }
  function historyRows(sessions,errors,reviews) {
    const rows=sessions.map(x=>({date:x.date,html:'<article><div><b>Sessão · '+esc(x.subjectName)+' · '+esc(x.topicTitle||"Estudo geral")+'</b><small>'+dateLabel(x.date)+' · '+x.duration+' min · '+x.correct+'/'+x.questions+' questões</small></div><span>Sessão</span></article>'}))
      .concat(errors.map(x=>({date:x.date,html:'<article><div><b>Erro '+x.type+' · '+esc(x.subjectName)+' · '+esc(x.topicTitle)+'</b><small>'+dateLabel(x.date)+' · '+esc(x.note)+'</small></div><span>Erro</span></article>'})))
      .concat(reviews.filter(x=>x.done).map(x=>({date:x.completedAt||x.due,html:'<article><div><b>Revisão · '+esc(x.subjectName)+' · '+esc(x.topicTitle)+'</b><small>'+dateLabel(x.completedAt||x.due)+' · '+esc(x.result||"")+'</small></div><span>Revisão</span></article>'})));
    rows.sort((a,b)=>b.date.localeCompare(a.date));return rows.map(x=>x.html).join("")||'<div class="lx-empty">Nenhum registro para exibir.</div>';
  }
  function filterHistory() {
    const s=document.getElementById("lxHistSubject").value,k=document.getElementById("lxHistKind").value,p=document.getElementById("lxHistPeriod").value,typ=document.getElementById("lxHistType").value,q=document.getElementById("lxHistTopic").value.toLocaleLowerCase("pt-BR"),cut=p==="all"?"0000-00-00":plusDays(today(),-Number(p));
    const match=x=>(!s||x.subjectId===s)&&(x.date||"")>=cut&&(!q||String(x.topicTitle||"").toLocaleLowerCase("pt-BR").includes(q));
    const ss=db.sessions.filter(match),ee=db.errors.filter(x=>match(x)&&(!typ||x.type===typ)),rr=db.reviews.filter(x=>x.done&&(!s||x.subjectId===s)&&(x.completedAt||x.due)>=cut&&(!q||String(x.topicTitle||"").toLocaleLowerCase("pt-BR").includes(q)));
    document.getElementById("lxHistoryList").innerHTML=historyRows(k==="errors"?[]:ss,k==="sessions"?[]:ee,k==="sessions"||k==="errors"?[]:rr);
    document.getElementById("lxMonthCompare").innerHTML=monthlyComparison(ss,ee);
  }
  function suggestedTasks() {
    const queue=[];
    dueReviews().forEach(r=>queue.push({key:"review-"+r.id,title:"Revisar: "+r.topicTitle,subjectId:r.subjectId,subjectName:r.subjectName,topicId:r.topicId,kind:"Revisão",why:r.due<today()?"Revisão atrasada; prioridade imediata.":"Revisão prevista no intervalo de recuperação."}));
    const errorGroups={};
    openErrors().forEach(e=>{if(e.topicId){errorGroups[e.topicId]=errorGroups[e.topicId]||{count:0,error:e};errorGroups[e.topicId].count++;}});
    Object.keys(errorGroups).sort((a,b)=>errorGroups[b].count-errorGroups[a].count).forEach(tid=>{const t=topicById(tid),x=errorGroups[tid].error;if(t)queue.push({key:"error-"+tid,title:"Corrigir dificuldade: "+t.title,subjectId:t.subjectId,subjectName:t.subjectName,topicId:tid,kind:"Correção",why:errorGroups[tid].count+" erro(s) ainda não superado(s) associados a este conteúdo."});});
    const rank={critical:0,structural:1,targeted:2,maintenance:3,pending:4};
    subjects.slice().sort((a,b)=>(rank[a.priority]??5)-(rank[b.priority]??5)).forEach(s=>{
      const t=flat(s).find(x=>!record(x.id).mastered);
      if(t&&!queue.some(q=>q.topicId===t.id))queue.push({key:"study-"+t.id,title:"Avançar: "+t.title,subjectId:s.id,subjectName:s.name,topicId:t.id,kind:"Estudo ativo",why:"Conteúdo ainda não dominado na matéria "+s.name+"; prioridade curricular "+(s.priority||"geral")+"."});
    });
    return queue.filter((x,i,a)=>a.findIndex(y=>y.key===x.key)===i);
  }
  function planForm() {
    const html='<form id="lxPlanForm"><div class="lx-form-grid"><label>Dia<select name="day">'+["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"].map((d,i)=>'<option value="'+i+'">'+d+'</option>').join("")+'</select></label><label>Duração (minutos)<input name="duration" type="number" min="10" max="240" value="40"></label><label>Matéria<select name="subject" id="lxPlanSubject">'+subjects.map(s=>'<option value="'+s.id+'">'+esc(s.name)+'</option>').join("")+'</select></label><label>Conteúdo<select name="topic" id="lxPlanTopic"><option value="">Estudo geral</option>'+topicSelect(subjects[0].id,"")+'</select></label><label>Tipo<select name="kind"><option>Teoria ativa</option><option>Questões</option><option>Correção</option><option>Revisão</option><option>Redação</option></select></label></div><label class="lx-field">Objetivo / justificativa<input name="why" placeholder="O que precisa ser feito neste bloco?"></label><div class="lx-form-actions"><button type="button" class="button button-secondary" data-close>Cancelar</button><button class="button button-primary">Adicionar bloco</button></div></form>';
    openModal("Novo bloco semanal",html);
    const form=document.getElementById("lxPlanForm"),sub=form.elements.subject,topic=form.elements.topic;
    sub.addEventListener("change",()=>{topic.innerHTML='<option value="">Estudo geral</option>'+topicSelect(sub.value,"");});
    form.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(form),s=subjectById(String(f.get("subject"))),t=topicById(String(f.get("topic")||""));db.plans.push({id:id(),day:String(f.get("day")),duration:+f.get("duration"),subjectId:s.id,subjectName:s.name,topicId:t?t.id:"",topicTitle:t?t.title:"",kind:String(f.get("kind")),why:String(f.get("why")||""),source:"manual"});save();closeModal();render("planner");});
  }
  function renderPlanner() {
    view="planner";const days=["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"],tasks=suggestedTasks();
    const total=db.plans.reduce((a,p)=>a+(+p.duration||0),0);
    const activeWeek=db.plans.find(p=>p.weekStart),weekLabel=activeWeek?"2–8 de novembro de 2026":"Semana configurada";
    let body='<div class="lx-panel"><div class="lx-panel-head"><div><h2>Plano operacional · '+weekLabel+'</h2><p>Base de 10 horas semanais. Três blocos de 40 minutos por dia útil; o intervalo restante fica fora da contagem de estudo.</p></div></div><div class="lx-form-grid"><label>Meta semanal (horas)<input id="lxWeeklyHours" type="number" min="1" max="60" value="'+db.settings.weeklyHours+'"></label><label>Limite diário (minutos)<input id="lxDailyMinutes" type="number" min="15" max="360" value="'+db.settings.dailyMinutes+'"></label></div><p class="lx-muted">'+Math.floor(total/60)+'h '+total%60+'min planejados. Os blocos desta semana foram montados a partir das lacunas documentadas; você pode editar, remover ou acrescentar tarefas.</p><button class="button button-secondary" data-lx="save-plan-settings">Salvar parâmetros</button> <button class="button button-secondary" data-lx="new-plan-manual">＋ Bloco manual</button></div>';
    body+='<div class="lx-plan-grid">'+days.map((d,i)=>{const items=db.plans.filter(p=>p.day===String(i));return '<section class="lx-plan-day"><h3>'+d+'</h3>'+ (items.length?items.map(p=>'<article><small>'+p.duration+' min · '+esc(p.kind)+'</small><b>'+esc(p.subjectName)+' · '+esc(p.topicTitle||"Estudo geral")+'</b><p>'+esc(p.why||"Bloco do plano semanal")+'</p><button data-remove-plan="'+p.id+'">Remover / ignorar</button></article>').join(""):'<p class="lx-muted">Sem bloco planejado. Sábado é reserva para recuperar pendências, não carga obrigatória.</p>')+'</section>';}).join("")+'</div>';
    body+='<div class="lx-panel"><h2>Critério de prioridade</h2><p class="lx-muted">Matemática, Química e Física recebem reconstrução de pré-requisitos; Português e Redação recebem trabalho estrutural; Biologia e Geografia recebem correção localizada. História fica em manutenção. Filosofia, Sociologia e Artes recebem diagnóstico ou correção conforme os registros mais recentes. O plano não declara domínio: o resultado das questões decide a próxima etapa.</p></div>';
    body+='<div class="lx-panel"><h2>Outras tarefas sugeridas pelo sistema</h2><p class="lx-muted">Estas sugestões usam revisões vencidas, erros em aberto e prioridade curricular. Elas não são adicionadas automaticamente à semana.</p><div class="lx-records">'+(tasks.length?tasks.slice(0,8).map(t=>'<article><div><b>'+esc(t.title)+'</b><small>'+esc(t.subjectName)+' · '+esc(t.why)+'</small></div></article>').join(""):'<p class="lx-muted">As sugestões aparecerão quando houver registros suficientes de sessões, erros ou revisões.</p>')+'</div></div>';
    shell("PLANEJAMENTO","Plano semanal assistido","Plano inicial preenchido com base nos diagnósticos disponíveis. Ajuste a execução e registre os resultados para recalcular as próximas semanas.",body);
  }
    function exportBackup() {
    const blob=new Blob([JSON.stringify({app:"Central de Estudos 2.0",version:1,exportedAt:new Date().toISOString(),data:db,legacy:(function(){try{return JSON.parse(localStorage.getItem("central-estudos-v3")||"null");}catch(e){return null;}})(),flexible:(function(){try{return JSON.parse(localStorage.getItem("central-estudos-flex-v1")||"null");}catch(e){return null;}})()},null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="central-estudos-2-backup-"+today()+".json";a.click();URL.revokeObjectURL(url);toast("Backup da Central 2.0 exportado.");
  }
  function importBackup(file) {
    const reader=new FileReader();reader.onload=()=>{try{const x=JSON.parse(reader.result),d=x.data||x;if(!d.topics||!Array.isArray(d.sessions)||!Array.isArray(d.errors)||!Array.isArray(d.reviews))throw Error("invalid");if(!confirm("Mesclar os registros do arquivo com os dados atuais? Registros com o mesmo ID serão preservados uma única vez."))return;
      db.topics=Object.assign({},db.topics,d.topics);["sessions","errors","reviews","plans"].forEach(k=>{const map=new Map((db[k]||[]).map(v=>[v.id,v]));(d[k]||[]).forEach(v=>map.set(v.id,v));db[k]=Array.from(map.values());});if(d.legacy)localStorage.setItem("central-estudos-v3",JSON.stringify(d.legacy));if(d.flexible)localStorage.setItem("central-estudos-flex-v1",JSON.stringify(d.flexible));save();render("home");toast("Backup mesclado sem substituir os registros atuais.");
    }catch(e){toast("Arquivo inválido ou incompatível.");}};reader.readAsText(file);
  }
  function render(v) {
    if(v==="home")renderHome();else if(v==="map")renderMap();else if(v==="planner")renderPlanner();else if(v==="sessions")renderSessions();else if(v==="assessments")renderAssessments();else if(v==="errors")renderErrors();else if(v==="reviews")renderReviews();else if(v==="history")renderHistory();else if(v==="settings")renderSettings();
  }
  document.addEventListener("change",e=>{
    const c=e.target.closest("[data-stage]");if(c){const r=record(c.dataset.topic);r.stages[c.dataset.stage]=c.checked;r.updatedAt=new Date().toISOString();save();if(view==="map")renderMap();else if(activeTopic)topicDetail(activeTopic);}
    const m=e.target.closest("[data-master]");if(m){const r=record(m.dataset.master);r.mastered=m.checked;r.updatedAt=new Date().toISOString();save();toast(m.checked?"Conteúdo marcado como dominado.":"Marcação de domínio removida.");}
  });
  document.addEventListener("click",e=>{
    const d=e.target.closest("[data-topic-detail]");if(d){topicDetail(d.dataset.topicDetail);return;}
    const l=e.target.closest("[data-lx]");if(l){const a=l.dataset.lx;
      if(a==="new-session")sessionForm(activeSubject,activeTopic);
      if(a==="new-plan-manual")planForm();
      if(a==="generate-plan"){db.plans=db.plans.filter(p=>p.source!=="suggested");const queue=suggestedTasks(),daily=Math.min(+db.settings.dailyMinutes||120,Math.round((+db.settings.weeklyHours||10)*60/5)),slots=Math.max(1,Math.min(4,Math.floor(daily/40)));queue.slice(0,slots*5).forEach((t,i)=>db.plans.push({id:id(),day:String(Math.floor(i/slots)),duration:40,subjectId:t.subjectId,subjectName:t.subjectName,topicId:t.topicId,topicTitle:topicById(t.topicId)?.title||"",kind:t.kind,why:t.why,source:"suggested"}));save();render("planner");toast("Sugestões adicionadas. Ajuste os blocos conforme necessário.");}
      if(a==="save-plan-settings"){db.settings.weeklyHours=Math.max(1,Math.min(60,+document.getElementById("lxWeeklyHours").value||10));db.settings.dailyMinutes=Math.max(15,Math.min(360,+document.getElementById("lxDailyMinutes").value||120));save();render("planner");toast("Parâmetros salvos.");}
      if(a==="new-error")errorForm(activeSubject,activeTopic);
      if(a==="session-topic")sessionForm(activeSubject,activeTopic);
      if(a==="error-topic")errorForm(activeSubject,activeTopic);
      if(a==="go-reviews")render("reviews");if(a==="go-errors")render("errors");if(a==="go-history")render("history");if(a==="export")exportBackup();
      return;
    }
    const r=e.target.closest("[data-review]");if(r){reviewResult(r.dataset.review);return;}
    const p=e.target.closest("[data-remove-plan]");if(p){db.plans=db.plans.filter(x=>x.id!==p.dataset.removePlan);save();render("planner");return;}
    const z=e.target.closest("[data-resolve]");if(z){const item=db.errors.find(x=>x.id===z.dataset.resolve);if(item){item.resolved=true;item.resolvedAt=today();save();renderErrors();toast("Erro marcado como superado. Registre evidências em sessões e revisões.");}return;}
    if(e.target.closest("[data-close]"))closeModal();
  });
  document.getElementById("modalClose").addEventListener("click",closeModal);
  document.getElementById("modalLayer").addEventListener("click",e=>{if(e.target.id==="modalLayer")closeModal();});
  const style=document.createElement("style");
  style.textContent = `
  .lx-shell{color:var(--text)}.lx-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:-7px 0 20px;padding:7px;border:1px solid var(--border);border-radius:10px;background:var(--surface)}.lx-tabs button{padding:8px 12px;border:0;border-radius:7px;background:transparent;color:var(--muted);font-size:11px}.lx-tabs button.active{background:var(--surface2);color:var(--gold)}.lx-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:15px}.lx-metrics article,.lx-panel,.lx-topic{padding:17px;border:1px solid var(--border);border-radius:11px;background:var(--surface)}.lx-metrics small,.lx-metrics span{display:block;color:var(--muted);font-size:10px}.lx-metrics strong{display:block;margin:6px 0;font-size:25px}.lx-columns{display:grid;grid-template-columns:1fr 1fr;gap:13px}.lx-panel h2{margin:0 0 6px;font-size:16px}.lx-panel p,.lx-muted{color:var(--muted);font-size:11px;line-height:1.6}.lx-panel-head{margin-bottom:12px}.lx-panel-head p{margin:3px 0}.lx-task{display:grid;gap:5px;padding:12px 0;border-top:1px solid var(--border)}.lx-task b{font-size:12px}.lx-task span{color:var(--muted);font-size:11px}.lx-task.urgent b,.lx-overdue{color:#e6a18d}.lx-section-head{display:flex;align-items:center;justify-content:space-between;margin:24px 0 12px}.lx-section-head h2{margin:0;font-size:17px}.lx-section-head p{margin:3px 0;color:var(--muted);font-size:11px}.lx-records{display:grid;gap:8px}.lx-records article{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 15px;border:1px solid var(--border);border-radius:9px;background:var(--surface)}.lx-records article>div{min-width:0}.lx-records b,.lx-records small,.lx-records p{display:block}.lx-records b{font-size:12px}.lx-records small,.lx-records p{margin:4px 0 0;color:var(--muted);font-size:10px}.lx-records article>strong{color:var(--gold)}.lx-unit{margin:0 0 10px;border:1px solid var(--border);border-radius:10px;background:var(--surface);overflow:hidden}.lx-unit>summary{display:flex;align-items:center;justify-content:space-between;padding:13px 16px;cursor:pointer;list-style:none}.lx-unit>summary::-webkit-details-marker{display:none}.lx-unit>summary b,.lx-unit>summary small{display:block}.lx-unit>summary b{font-size:12px}.lx-unit>summary small{color:var(--muted);font-size:10px;margin-top:3px}.lx-unit>summary strong{color:var(--gold);font-size:11px}.lx-unit>.progress-track{height:4px;border-radius:0}.lx-unit .lx-topic-grid{padding:10px}.lx-warning,.lx-good{margin:12px 0;padding:11px;border:1px solid var(--border);border-radius:8px;display:grid;gap:4px;font-size:10px}.lx-warning{border-color:#79564a;color:#e4b09f}.lx-good{border-color:#476c58;color:#9bc8aa}.lx-month-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-bottom:14px}.lx-month-grid article{display:grid;gap:5px;padding:11px;border:1px solid var(--border);border-radius:8px;background:var(--surface)}.lx-month-grid small,.lx-month-grid span{color:var(--muted);font-size:9px}.lx-month-grid b{font-size:11px}.lx-plan-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;margin:14px 0}.lx-plan-day{min-width:0;padding:12px;border:1px solid var(--border);border-radius:9px;background:var(--surface)}.lx-plan-day h3{font-size:11px;margin:0 0 9px}.lx-plan-day article{display:grid;gap:5px;padding:9px 0;border-top:1px solid var(--border)}.lx-plan-day article small,.lx-plan-day article p{color:var(--muted);font-size:9px;margin:0}.lx-plan-day article b{font-size:10px}.lx-plan-day article button{justify-self:start;border:0;background:transparent;color:#e3a18d;font-size:9px;padding:3px 0}.lx-empty{padding:25px;border:1px dashed var(--border);border-radius:10px;text-align:center;color:var(--muted);font-size:12px}.lx-toolbar,.lx-filters{display:flex;gap:9px;margin-bottom:14px}.lx-toolbar select,.lx-toolbar input,.lx-filters select,.lx-form-grid input,.lx-form-grid select,.lx-field textarea,.lx-detail select{min-width:0;width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:#0c1726;color:var(--text);font-size:12px}.lx-topic-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.lx-topic-head{display:flex;justify-content:space-between;gap:10px;margin-bottom:9px}.lx-topic-head small,.lx-topic-head b{display:block}.lx-topic-head small{margin-bottom:4px;color:var(--muted);font-size:9px}.lx-topic-head b{font-size:12px}.lx-topic-head>span{color:var(--gold);font-size:11px}.lx-stage-list{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.lx-stage-list label{display:flex;align-items:center;gap:4px;color:var(--muted);font-size:9px}.lx-stage-list input,.lx-stage-detail input,.lx-master input{accent-color:var(--gold)}.lx-topic-foot{display:flex;justify-content:space-between;align-items:center;margin-top:12px}.lx-topic-foot button,.lx-row-actions button{border:0;background:transparent;color:var(--gold);font-size:10px}.lx-topic-foot span{color:var(--muted);font-size:10px}.lx-done{color:#8dc5a4!important}.lx-detail-title small{color:var(--gold);font-size:10px}.lx-detail-title h2{margin:6px 0;font-size:20px}.lx-detail>p{color:var(--muted);font-size:11px}.lx-stage-detail{display:grid;gap:8px;margin:15px 0}.lx-stage-detail label{display:flex;align-items:flex-start;gap:9px;padding:10px;border:1px solid var(--border);border-radius:8px}.lx-stage-detail b,.lx-stage-detail small{display:block}.lx-stage-detail b{font-size:11px}.lx-stage-detail small{margin-top:3px;color:var(--muted);font-size:10px}.lx-master{display:flex;gap:8px;align-items:center;padding:11px;border:1px solid #786443;border-radius:8px;color:var(--gold);font-size:11px}.lx-evidence{display:grid;gap:5px;margin:14px 0;padding:12px;background:var(--surface2);border-radius:8px;font-size:10px}.lx-evidence span{color:var(--muted)}.lx-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px}.lx-form-grid label,.lx-field,.lx-detail form label{display:grid;gap:5px;color:var(--muted);font-size:10px}.lx-field{margin-top:11px}.lx-field textarea{resize:vertical}.lx-timer{display:flex;align-items:center;gap:8px;margin:14px 0;padding:12px;border:1px solid var(--border);border-radius:8px}.lx-timer div{margin-right:auto}.lx-timer small,.lx-timer strong{display:block}.lx-timer small{color:var(--muted);font-size:8px}.lx-timer strong{font-size:18px;font-variant-numeric:tabular-nums}.lx-form-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:15px}.lx-type-bars{display:grid;gap:8px;margin:16px 0}.lx-type-bars>div{display:grid;grid-template-columns:160px 1fr 25px;align-items:center;gap:9px;font-size:10px}.lx-type-bars .progress-track{height:7px}.lx-row-actions{flex-shrink:0}.lx-filters select{max-width:240px}.lx-import{position:relative;overflow:hidden}.lx-import input{position:absolute;inset:0;opacity:0;cursor:pointer}.lx-detail{max-width:100%}.lx-actions{margin-top:14px}.lx-checkpoint-panel{margin:15px 0;padding:14px;border:1px solid #66583f;border-radius:10px;background:rgba(32,39,47,.55)}.lx-checkpoint-panel h3{margin:0 0 4px;font-size:13px}.lx-checkpoint-panel .lx-panel-head p,.lx-checkpoint-note{font-size:10px}.lx-checkpoint-fields{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}.lx-checkpoint-fields label{display:grid;gap:5px;color:var(--muted);font-size:10px}.lx-checkpoint-fields select{width:100%;padding:9px;border:1px solid var(--border);border-radius:8px;background:#0c1726;color:var(--text);font-size:11px}.lx-checkpoint-list,.lx-assessment-list{display:grid;gap:8px;margin-top:10px}.lx-checkpoint-list article,.lx-assessment-card{padding:11px;border:1px solid var(--border);border-radius:8px;background:var(--surface)}.lx-checkpoint-list article{display:flex;justify-content:space-between;gap:10px}.lx-checkpoint-list b,.lx-assessment-card b{font-size:11px}.lx-checkpoint-list p,.lx-assessment-card p{margin:5px 0;color:var(--text);font-size:11px;line-height:1.5;white-space:pre-wrap}.lx-checkpoint-list small,.lx-assessment-card small{color:var(--muted);font-size:9px}.lx-checkpoint-list button{border:0;background:transparent;color:#e6a18d;font-size:10px}.lx-checkpoint-note{margin:9px 0 0;color:var(--muted);line-height:1.5}.lx-assessment-head{display:flex;justify-content:space-between;gap:12px;margin-bottom:8px}.lx-assessment-head small,.lx-assessment-head b{display:block}.lx-assessment-head small{color:var(--muted);font-size:9px}.lx-assessment-head b{margin-top:4px}.lx-assessment-pending{align-self:flex-start;padding:4px 7px;border:1px solid var(--border);border-radius:20px;color:var(--muted);font-size:9px;white-space:nowrap}.lx-assessment-card .lx-muted{padding-top:8px;border-top:1px solid var(--border)}@media(max-width:560px){.lx-checkpoint-fields{grid-template-columns:1fr}.lx-assessment-head{flex-direction:column}}@media(max-width:1100px){.lx-month-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.lx-plan-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:850px){.lx-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.lx-columns{grid-template-columns:1fr}.lx-topic-grid{grid-template-columns:1fr}}@media(max-width:560px){.lx-month-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lx-plan-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lx-toolbar,.lx-filters{flex-direction:column}.lx-form-grid{grid-template-columns:1fr}.lx-type-bars>div{grid-template-columns:110px 1fr 20px}.lx-timer{flex-wrap:wrap}.lx-records article{align-items:flex-start}.lx-metrics strong{font-size:21px}}
  `;
  document.head.appendChild(style);
  nav(); render("home");
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
