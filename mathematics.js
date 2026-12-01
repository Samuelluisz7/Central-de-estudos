(function () {
  "use strict";

  const KEY = "central-estudos-matematica-v1";
  const root = document.getElementById("pageRoot");
  const questions = [
    {topic:"Operações fundamentais",level:"Básico",prompt:"Calcule: 20 − 12 ÷ 3.",options:["8","16","4","12","24"],answer:1,explain:"A divisão vem antes da subtração: 12 ÷ 3 = 4. Depois, 20 − 4 = 16.",skill:"Ordem das operações"},
    {topic:"Operações fundamentais",level:"Básico",prompt:"Qual é o valor de 5 + 3 × 4 − 6?",options:["26","14","11","20","32"],answer:2,explain:"Primeiro a multiplicação: 3 × 4 = 12. Depois, da esquerda para a direita: 5 + 12 − 6 = 11.",skill:"Ordem das operações"},
    {topic:"Números decimais",level:"Básico",prompt:"O resultado de 2,5 × 0,4 é:",options:["10","1","0,1","0,9","100"],answer:1,explain:"Ignore as vírgulas por um instante: 25 × 4 = 100. Há duas casas decimais ao todo; portanto, o resultado é 1,00.",skill:"Multiplicação de decimais"},
    {topic:"Frações",level:"Básico",prompt:"Qual é o resultado de 3/4 + 1/2?",options:["4/6","5/4","1/4","3/8","2/6"],answer:1,explain:"Use denominadores iguais: 1/2 = 2/4. Então 3/4 + 2/4 = 5/4.",skill:"Adição de frações"},
    {topic:"Frações",level:"Básico",prompt:"Quanto corresponde a 2/3 de 90?",options:["30","45","50","60","75"],answer:3,explain:"Divida 90 pelo denominador 3: 90 ÷ 3 = 30. Multiplique pelo numerador 2: 30 × 2 = 60.",skill:"Fração de uma quantidade"},
    {topic:"Divisibilidade",level:"Básico",prompt:"O número 378 é divisível por quais dos números abaixo?",options:["2 e 5","3 e 9","2, 3 e 9","3 e 5","Apenas 9"],answer:2,explain:"378 termina em 8, então é divisível por 2. A soma dos algarismos é 3 + 7 + 8 = 18, então é divisível por 3 e por 9. Não termina em 0 ou 5.",skill:"Critérios de divisibilidade"},
    {topic:"MMC e MDC",level:"Básico",prompt:"Qual é o mínimo múltiplo comum (MMC) de 12 e 18?",options:["6","18","36","72","216"],answer:2,explain:"Múltiplos de 12: 12, 24, 36... Múltiplos de 18: 18, 36... O primeiro múltiplo positivo comum é 36.",skill:"MMC"},
    {topic:"Razão e proporção",level:"Intermediário",prompt:"Uma quantia de R$ 250 será dividida na razão 2:3. Qual será a maior parte?",options:["R$ 100","R$ 125","R$ 150","R$ 160","R$ 200"],answer:2,explain:"A razão tem 2 + 3 = 5 partes. Cada parte vale 250 ÷ 5 = R$ 50. A maior parte corresponde a 3 × 50 = R$ 150.",skill:"Divisão proporcional"},
    {topic:"Regra de três",level:"Intermediário",prompt:"Quatro cadernos custam R$ 28. Mantido o mesmo preço por unidade, quanto custam sete cadernos?",options:["R$ 35","R$ 42","R$ 49","R$ 56","R$ 63"],answer:2,explain:"O preço unitário é 28 ÷ 4 = R$ 7. Para sete cadernos: 7 × 7 = R$ 49. As grandezas são diretamente proporcionais.",skill:"Proporcionalidade direta"},
    {topic:"Regra de três",level:"Intermediário",prompt:"Seis trabalhadores concluem um serviço em 10 dias. No mesmo ritmo, em quantos dias 12 trabalhadores concluem o serviço?",options:["2 dias","3 dias","5 dias","10 dias","20 dias"],answer:2,explain:"O número de trabalhadores dobrou. Para o mesmo serviço, o tempo cai pela metade: 10 ÷ 2 = 5 dias. As grandezas são inversamente proporcionais.",skill:"Proporcionalidade inversa"},
    {topic:"Porcentagem",level:"Intermediário",prompt:"Um produto custa R$ 200 e recebe desconto de 15%. Qual é o preço final?",options:["R$ 150","R$ 160","R$ 170","R$ 175","R$ 185"],answer:2,explain:"15% de 200 = 0,15 × 200 = R$ 30. Subtraia o desconto do preço original: 200 − 30 = R$ 170.",skill:"Desconto percentual"},
    {topic:"Juros simples",level:"Intermediário",prompt:"R$ 1.000 são aplicados a juros simples de 2% ao mês durante 5 meses. Qual é o montante ao final?",options:["R$ 1.020","R$ 1.050","R$ 1.100","R$ 1.200","R$ 1.250"],answer:2,explain:"Em juros simples, o juro mensal é calculado sobre o capital inicial: 2% de 1.000 = R$ 20. Em cinco meses: 5 × 20 = R$ 100 de juros. Montante: R$ 1.100.",skill:"Juros simples"},
    {topic:"Potenciação",level:"Básico",prompt:"Qual é o resultado de 2³ × 2²?",options:["16","24","32","64","128"],answer:2,explain:"Na multiplicação de potências de mesma base, somam-se os expoentes: 2³ × 2² = 2⁵ = 32.",skill:"Propriedades das potências"},
    {topic:"Equações",level:"Básico",prompt:"Qual é a solução da equação 3x + 5 = 20?",options:["3","4","5","6","8"],answer:2,explain:"Subtraia 5 dos dois lados: 3x = 15. Divida os dois lados por 3: x = 5.",skill:"Equação do primeiro grau"},
    {topic:"Lógica proposicional",level:"Intermediário",prompt:"Qual é a negação lógica de: “Todos os técnicos compareceram”?",options:["Nenhum técnico compareceu.","Todos os técnicos faltaram.","Pelo menos um técnico não compareceu.","Apenas um técnico compareceu.","Alguns técnicos compareceram."],answer:2,explain:"A negação de uma afirmação universal (“todos”) é existencial: basta existir pelo menos um técnico que não compareceu.",skill:"Negação de proposição universal"}
  ];

  const trail = [
    ["Operações fundamentais","Ordem das operações, números inteiros, sinais e cálculos com as quatro operações.","Aritmética"],
    ["Frações: significado e equivalência","Numerador, denominador, frações equivalentes, comparação e simplificação.","Aritmética"],
    ["Operações com frações","Adição, subtração, multiplicação e divisão de frações.","Aritmética"],
    ["Números decimais","Leitura, comparação e operações com números decimais.","Aritmética"],
    ["Divisibilidade","Múltiplos, divisores e critérios de divisibilidade.","Aritmética"],
    ["MMC e MDC","Decomposição em fatores primos e problemas de aplicação.","Aritmética"],
    ["Razão e proporção","Comparação entre grandezas, escalas e divisão proporcional.","Proporcionalidade"],
    ["Regra de três simples e composta","Grandezas diretas e inversas; organização dos dados antes do cálculo.","Proporcionalidade"],
    ["Porcentagem","Taxas, aumentos, descontos e variações sucessivas.","Matemática financeira"],
    ["Juros simples e compostos","Capital, taxa, prazo, juros e montante.","Matemática financeira"],
    ["Potenciação e radiciação","Propriedades das potências, raízes e simplificação.","Álgebra"],
    ["Expressões algébricas","Variáveis, termos, redução e substituição de valores.","Álgebra"],
    ["Equações e sistemas","Equações do primeiro grau, sistemas e interpretação de incógnitas.","Álgebra"],
    ["Funções","Relações entre variáveis, domínio, imagem, gráficos e lei de formação.","Álgebra"],
    ["Sequências e padrões","Regularidades, progressões e identificação de regras.","Raciocínio lógico"],
    ["Grandezas e medidas","Unidades, conversões, perímetro, área, volume e escalas.","Matemática aplicada"],
    ["Geometria básica","Ângulos, polígonos, triângulos, circunferência e sólidos.","Geometria"],
    ["Estatística e probabilidade","Tabelas, gráficos, média, mediana, moda e eventos.","Estatística"],
    ["Proposições e conectivos lógicos","Proposições, valor lógico, negação, conjunção, disjunção e condicional.","Lógica"],
    ["Tabelas-verdade e equivalências","Construção de tabelas, equivalências e leis de negação.","Lógica"],
    ["Argumentação e problemas lógicos","Validade de argumentos, dedução, análise de condições e problemas.","Lógica"]
  ];

  const seed = {version:1, topics:{}, attempts:[]};
  let db = load();
  let currentView = "home";
  let currentAttempt = null;

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "null");
      return Object.assign({}, JSON.parse(JSON.stringify(seed)), data || {});
    } catch (error) {
      return JSON.parse(JSON.stringify(seed));
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (error) { toast("Não foi possível salvar os dados. Exporte um backup e libere espaço no navegador."); return false; }
  }
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char];
    });
  }
  function today() {
    const d = new Date();
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  }
  function dateLabel(value) {
    return value ? new Date(value+"T12:00:00").toLocaleDateString("pt-BR") : "—";
  }
  function toast(message) {
    const area = document.getElementById("toastArea");
    if (!area) return;
    const item = document.createElement("div");
    item.className = "toast";
    item.textContent = message;
    area.appendChild(item);
    setTimeout(function () { item.remove(); }, 2600);
  }
  function activeNav() {
    document.querySelectorAll(".navigation .nav-item").forEach(function (item) {
      item.classList.toggle("active", item.id === "mathWorkspace");
    });
  }
  function button(action,label,kind) {
    return '<button class="button button-'+(kind || "secondary")+'" data-math-action="'+action+'">'+label+'</button>';
  }
  function heading(kicker,title,description,actions) {
    return '<div class="page-header math-page-header"><div><div class="eyebrow">'+esc(kicker)+'</div><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div><div class="header-actions">'+(actions || "")+'</div></div>';
  }
  function metrics() {
    const attempts = db.attempts.filter(function (item) { return item.finished; });
    const latest = attempts.length ? attempts[attempts.length-1] : null;
    const answered = latest ? latest.answers.length : 0;
    const correct = latest ? latest.answers.filter(function (a) { return a.correct; }).length : 0;
    const mastered = trail.filter(function (item) { return db.topics[item[0]] === "mastered"; }).length;
    return {attempts:attempts.length,latest:latest,answered:answered,correct:correct,mastered:mastered};
  }
  function tabs() {
    const items = [["home","Painel"],["diagnostic","Diagnóstico"],["trail","Trilha de conteúdos"],["lesson","Primeira aula"],["history","Histórico"]];
    return '<div class="math-tabs">'+items.map(function (item) {
      return '<button data-math-tab="'+item[0]+'" class="'+(currentView===item[0]?"active":"")+'">'+item[1]+'</button>';
    }).join("")+'</div>';
  }
  function shell(kicker,title,description,body,actions) {
    root.innerHTML = '<div class="math-workspace">'+heading(kicker,title,description,actions)+tabs()+body+'</div>';
    activeNav();
  }
  function renderHome() {
    currentView = "home";
    const m = metrics();
    const pending = db.attempts.find(function (item) { return !item.finished; });
    const accuracy = m.latest ? Math.round(m.correct/questions.length*100) : null;
    const last = pending ? '<div class="math-start-card"><div><span class="math-kicker">AVALIAÇÃO EM ANDAMENTO</span><h2>Continue seu diagnóstico.</h2><p>Há '+pending.answers.length+' de '+questions.length+' questões respondidas. Seu progresso foi salvo neste navegador.</p></div>'+button("continue-diagnostic","Continuar avaliação","primary")+'</div>' :
      m.latest ? '<div class="math-last-result"><div><small>ÚLTIMA AVALIAÇÃO · '+dateLabel(m.latest.date)+'</small><strong>'+m.correct+' / '+questions.length+' acertos</strong><p>'+accuracy+'% de aproveitamento. Resultado de triagem, não certificado de domínio.</p></div>'+button("view-result","Ver análise","primary")+' '+button("start-diagnostic","Nova avaliação","secondary")+'</div>' :
      '<div class="math-start-card"><div><span class="math-kicker">PONTO DE PARTIDA</span><h2>Descubra onde a base precisa ser reforçada.</h2><p>São 15 questões com correção assim que você marca a alternativa. O teste não tem cronômetro.</p></div>'+button("start-diagnostic","Iniciar diagnóstico","primary")+'</div>';
    let body = '<div class="math-metrics"><article><small>Avaliações concluídas</small><strong>'+m.attempts+'</strong><span>Histórico salvo neste navegador</span></article><article><small>Último desempenho</small><strong>'+(accuracy===null?"—":accuracy+"%")+'</strong><span>'+(m.latest?m.correct+" de "+questions.length+" acertos":"Ainda sem resultado")+'</span></article><article><small>Conteúdos dominados</small><strong>'+m.mastered+' / '+trail.length+'</strong><span>Marcados manualmente na trilha</span></article></div>';
    body += last;
    body += '<div class="math-home-grid"><section class="math-panel"><div class="math-section-title"><div><span class="math-kicker">SEQUÊNCIA DE ESTUDO</span><h2>Comece pela estrutura</h2><p>Os conteúdos seguem pré-requisitos: primeiro cálculo e representação numérica, depois proporcionalidade, álgebra e lógica.</p></div></div><ol class="math-roadmap"><li><b>Base aritmética</b><span>Operações, frações, decimais, divisibilidade, MMC e MDC.</span></li><li><b>Relações entre grandezas</b><span>Razão, proporção, regra de três e porcentagem.</span></li><li><b>Generalização</b><span>Potências, expressões, equações e funções.</span></li><li><b>Raciocínio e análise</b><span>Sequências, geometria, estatística, probabilidade e lógica.</span></li></ol></section><section class="math-panel"><div class="math-section-title"><div><span class="math-kicker">PRIMEIRA ETAPA</span><h2>Operações fundamentais</h2><p>A primeira aula organiza a ordem de resolução de expressões numéricas.</p></div></div><p class="math-panel-note">Não avance por ter assistido à explicação. Você precisa resolver questões e explicar por que a ordem escolhida é válida.</p>'+button("open-lesson","Abrir primeira aula","secondary")+' '+button("open-trail","Ver trilha completa","secondary")+'</section></div>';
    body += '<p class="math-storage-note">Os resultados ficam salvos no armazenamento local do navegador. Use “Exportar dados” para manter uma cópia de segurança.</p>';
    shell("MATEMÁTICA E RACIOCÍNIO LÓGICO","Base para concursos de nível médio e técnico","Diagnóstico, fundamentos, questões com correção imediata e acompanhamento das lacunas.",body,button("export","Exportar dados"));
  }
  function renderDiagnostic() {
    currentView = "diagnostic";
    const attempt = currentAttempt || db.attempts.find(function (item) { return !item.finished; });
    if (!attempt) {
      const m = metrics();
      const last = m.latest;
      const intro = '<section class="math-panel math-diagnostic-intro"><span class="math-kicker">AVALIAÇÃO DE ENTRADA</span><h2>Diagnóstico de fundamentos</h2><p>15 questões objetivas. Ao marcar uma alternativa, você verá imediatamente se acertou e por quê. O objetivo é localizar conteúdos que precisam de revisão, não medir velocidade.</p><div class="math-test-meta"><span>15 questões</span><span>Alternativas A–E</span><span>Sem consulta</span><span>Sem cronômetro</span></div>'+button("start-diagnostic","Começar avaliação","primary")+(last?' <button class="button button-secondary" data-math-action="view-result">Ver último resultado</button>':"")+'</section>';
      shell("DIAGNÓSTICO","Avaliação de fundamentos","Resolva individualmente. A explicação aparece somente depois da sua escolha.",intro);
      return;
    }
    if (attempt.finished) { renderResult(attempt); return; }
    const index = attempt.feedbackPending ? attempt.answers.length - 1 : attempt.answers.length;
    const q = questions[index];
    if (!q) { finishAttempt(attempt); renderResult(attempt); return; }
    const answer = attempt.answers[index];
    const progress = Math.round(attempt.answers.length/questions.length*100);
    let choices = q.options.map(function (option,i) {
      const chosen = answer && answer.selected===i;
      const correct = answer && q.answer===i;
      const cls = answer ? (correct?"is-correct":chosen?"is-wrong":"") : "";
      return '<button class="math-option '+cls+'" data-math-answer="'+i+'" '+(answer?"disabled":"")+'><span class="math-option-letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(option)+'</span>'+(answer&&correct?'<b class="math-option-mark">Correta</b>':answer&&chosen?'<b class="math-option-mark">Sua escolha</b>':"")+'</button>';
    }).join("");
    let feedback = "";
    if (answer) {
      feedback = '<div class="math-feedback '+(answer.correct?"feedback-correct":"feedback-wrong")+'"><strong>'+(answer.correct?"Resposta correta.":"Resposta incorreta.")+'</strong><p>'+esc(q.explain)+'</p></div>';
    }
    const body = '<section class="math-question-panel"><div class="math-question-top"><span>QUESTÃO '+(index+1)+' DE '+questions.length+'</span><span>'+esc(q.topic)+' · '+esc(q.level)+'</span></div><div class="math-progress"><span style="width:'+progress+'%"></span></div><h2>'+esc(q.prompt)+'</h2><div class="math-options">'+choices+'</div>'+feedback+'<div class="math-question-actions"><span>'+(answer?"Correção exibida. Continue quando estiver pronto.":"Escolha uma alternativa para receber a correção.")+'</span>'+(answer?button("next-question",index===questions.length-1?"Ver resultado":"Próxima questão","primary"):"")+'</div></section>';
    shell("DIAGNÓSTICO · QUESTÃO "+(index+1),"Avaliação de fundamentos","A resposta é corrigida imediatamente; a próxima questão só aparece depois de você ler a explicação.",body,button("exit-diagnostic","Sair da avaliação"));
  }
  function startAttempt() {
    currentAttempt = {id:"math-"+Date.now(),date:today(),createdAt:new Date().toISOString(),answers:[],finished:false,feedbackPending:false};
    db.attempts.push(currentAttempt);
    save();
    renderDiagnostic();
  }
  function finishAttempt(attempt) {
    attempt.finished = true;
    attempt.completedAt = new Date().toISOString();
    attempt.score = attempt.answers.filter(function (item) { return item.correct; }).length;
    currentAttempt = attempt;
    save();
  }
  function renderResult(attempt) {
    currentView = "diagnostic";
    const correct = attempt.answers.filter(function (item) { return item.correct; }).length;
    const wrong = attempt.answers.map(function (item,i) { return {answer:item,question:questions[i],number:i+1}; }).filter(function (item) { return !item.answer.correct; });
    const pct = Math.round(correct/questions.length*100);
    const missed = {};
    wrong.forEach(function (item) { missed[item.question.topic]=(missed[item.question.topic]||0)+1; });
    const weak = Object.keys(missed);
    const recommendations = weak.length ? '<section class="math-panel"><h2>Assuntos que merecem verificação</h2><p>Um erro isolado é um sinal, não prova definitiva de falta de domínio. Reteste cada assunto com questões diferentes antes de concluir que existe uma lacuna consolidada.</p><div class="math-missed-topics">'+weak.map(function (topic) { return '<span>'+esc(topic)+' · '+missed[topic]+' erro(s)</span>'; }).join("")+'</div></section>' : '<section class="math-panel"><h2>Nenhum erro nesta bateria</h2><p>Isso é um bom sinal inicial, mas ainda será necessário testar retenção e questões com maior complexidade.</p></section>';
    const details = '<section class="math-panel"><h2>Revisão das respostas</h2><div class="math-review-list">'+attempt.answers.map(function (item,i) { const q=questions[i];return '<article class="math-review-row"><div class="math-review-status '+(item.correct?"ok":"no")+'">'+(item.correct?"✓":"×")+'</div><div><b>Q'+(i+1)+' · '+esc(q.topic)+'</b><p>'+esc(q.prompt)+'</p><small>Sua resposta: '+String.fromCharCode(65+item.selected)+' ('+esc(q.options[item.selected])+') · Correta: '+String.fromCharCode(65+q.answer)+' ('+esc(q.options[q.answer])+')</small></div></article>'; }).join("")+'</div></section>';
    const body = '<section class="math-result-hero"><span class="math-kicker">RESULTADO REGISTRADO · '+dateLabel(attempt.date)+'</span><div class="math-result-score">'+correct+'<small> / '+questions.length+'</small></div><h2>'+pct+'% de aproveitamento</h2><p>Resultado de triagem. A próxima etapa será definida pela análise dos erros e por uma bateria de confirmação.</p><div class="math-result-actions">'+button("start-diagnostic","Refazer diagnóstico","primary")+' '+button("open-trail","Consultar trilha","secondary")+'</div></section>'+recommendations+details;
    shell("DIAGNÓSTICO CONCLUÍDO","Seu resultado","Confira os assuntos que precisam de investigação e revise cada alternativa.",body);
  }
  function renderTrail() {
    currentView = "trail";
    const groups = [];
    trail.forEach(function (topic,i) {
      const key = topic[2];
      let group = groups.find(function (item) { return item.name===key; });
      if (!group) { group={name:key,items:[]};groups.push(group); }
      group.items.push({name:topic[0],description:topic[1],index:i});
    });
    const body = groups.map(function (group) {
      return '<section class="math-trail-group"><div class="math-trail-heading"><h2>'+esc(group.name)+'</h2><span>'+group.items.filter(function (item) { return db.topics[item.name]==="mastered"; }).length+' / '+group.items.length+' dominados</span></div><div class="math-topic-grid">'+group.items.map(function (item) {
        const status = db.topics[item.name] || "not_started";
        const statusLabel = ({not_started:"Não iniciado",in_progress:"Em estudo",review:"Revisar",mastered:"Dominado"})[status];
        return '<article class="math-topic-card"><div class="math-topic-number">'+String(item.index+1).padStart(2,"0")+'</div><div class="math-topic-content"><small>ETAPA '+(item.index+1)+'</small><h3>'+esc(item.name)+'</h3><p>'+esc(item.description)+'</p><select data-math-topic="'+item.index+'" aria-label="Situação de '+esc(item.name)+'"><option value="not_started" '+(status==="not_started"?"selected":"")+'>Não iniciado</option><option value="in_progress" '+(status==="in_progress"?"selected":"")+'>Em estudo</option><option value="review" '+(status==="review"?"selected":"")+'>Revisar</option><option value="mastered" '+(status==="mastered"?"selected":"")+'>Dominado</option></select></div></article>';
      }).join("")+'</div></section>';
    }).join("");
    shell("MAPA DE CONTEÚDOS","Trilha de fundamentos","A sequência respeita pré-requisitos. Marque o estado de cada tópico conforme as evidências de estudo e resolução.",body,button("export","Exportar dados"));
  }
  function renderLesson() {
    currentView = "lesson";
    const body = '<section class="math-lesson-hero"><span class="math-kicker">AULA 01 · ARITMÉTICA</span><h2>Ordem das operações</h2><p>Uma expressão numérica não deve ser resolvida na ordem em que os símbolos aparecem. Existe uma convenção para que pessoas diferentes obtenham o mesmo resultado.</p></section><div class="math-lesson-grid"><section class="math-panel"><h3>Sequência de prioridade</h3><ol class="math-priority-list"><li><b>Parênteses, colchetes e chaves</b><span>Resolva primeiro o que está agrupado.</span></li><li><b>Potenciação e radiciação</b><span>Depois, potências e raízes.</span></li><li><b>Multiplicação e divisão</b><span>Têm a mesma prioridade: resolva da esquerda para a direita.</span></li><li><b>Adição e subtração</b><span>Também têm a mesma prioridade: resolva da esquerda para a direita.</span></li></ol></section><section class="math-panel"><h3>Exemplo resolvido</h3><div class="math-worked-example"><p>18 + 6 ÷ 3 × 2</p><span>18 + 2 × 2</span><span>18 + 4</span><strong>22</strong></div><p class="math-panel-note">Divisão e multiplicação têm a mesma prioridade. Por isso, primeiro fazemos 6 ÷ 3 e depois multiplicamos por 2.</p></section></div><section class="math-panel math-check-panel"><h3>Verificação rápida</h3><p>Antes de avançar, tente esta expressão sem consultar a explicação:</p><b>30 − 8 ÷ 2 × 3</b><div class="math-check-options">'+["18","24","27","33"].map(function (option,i) { return '<button class="math-option" data-lesson-answer="'+i+'"><span class="math-option-letter">'+String.fromCharCode(65+i)+'</span><span>'+option+'</span></button>'; }).join("")+'</div><div id="mathLessonFeedback" aria-live="polite"></div></section>';
    shell("PRIMEIRA AULA","Operações fundamentais","Começamos pela regra que organiza a resolução de expressões numéricas.",body,button("open-diagnostic","Fazer diagnóstico"));
  }
  function renderHistory() {
    currentView = "history";
    const list = db.attempts.slice().reverse();
    const body = list.length ? '<div class="math-history-list">'+list.map(function (attempt) {
      const score = attempt.finished ? attempt.answers.filter(function (a) { return a.correct; }).length : attempt.answers.length;
      const done = attempt.finished ? "Concluída" : "Em andamento";
      return '<article><div><small>'+dateLabel(attempt.date)+' · '+done+'</small><b>'+score+' / '+questions.length+' '+(attempt.finished?"acertos":"respondidas")+'</b></div><button class="button button-secondary" data-math-attempt="'+esc(attempt.id)+'">Abrir</button></article>';
    }).join("")+'</div>' : '<div class="math-empty">Nenhuma avaliação registrada.</div>';
    shell("REGISTROS","Histórico de diagnósticos","As tentativas anteriores permanecem salvas neste navegador.",body,button("start-diagnostic","Nova avaliação","primary"));
  }
  function exportData() {
    const payload = {app:"Central de Estudos — Matemática",version:1,exportedAt:new Date().toISOString(),data:db};
    const blob = new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href=url;a.download="central-estudos-matematica-backup-"+today()+".json";a.click();
    URL.revokeObjectURL(url);
    toast("Backup de Matemática exportado.");
  }
  function render(view) {
    if (view==="home") renderHome();
    else if (view==="diagnostic") renderDiagnostic();
    else if (view==="trail") renderTrail();
    else if (view==="lesson") renderLesson();
    else if (view==="history") renderHistory();
  }
  function installNav() {
    const nav = document.querySelector(".navigation");
    if (!nav || document.getElementById("mathWorkspace")) return;
    const separator = document.createElement("div");
    separator.className = "sidebar-caption";
    separator.textContent = "PREPARAÇÃO PARA CONCURSOS";
    const item = document.createElement("button");
    item.className = "nav-item";
    item.id = "mathWorkspace";
    item.dataset.advancedView = "mathematics";
    item.innerHTML = '<span class="nav-icon">∑</span><span>Matemática e lógica</span>';
    item.addEventListener("click",function () { currentAttempt = db.attempts.find(function (a) { return !a.finished; }) || null; render("home"); });
    nav.appendChild(separator);
    nav.appendChild(item);
  }
  if (!root) return;
  installNav();
  if (location.hash.indexOf("advanced:mathematics")===0 || location.search.indexOf("area=matematica")!==-1) render("home");
  document.addEventListener("click",function (event) {
    const tab = event.target.closest("[data-math-tab]");
    if (tab) { render(tab.dataset.mathTab); return; }
    const option = event.target.closest("[data-math-answer]");
    if (option) {
      const attempt = currentAttempt || db.attempts.find(function (a) { return !a.finished; });
      if (!attempt) return;
      const index = attempt.answers.length;
      const question = questions[index];
      if (!question) return;
      const selected = Number(option.dataset.mathAnswer);
      if (!Number.isInteger(selected) || selected<0 || selected>=question.options.length) return;
      attempt.answers.push({selected:selected,correct:selected===question.answer,answeredAt:new Date().toISOString()});
      attempt.feedbackPending=true;
      currentAttempt=attempt;save();renderDiagnostic();return;
    }
    const lessonOption = event.target.closest("[data-lesson-answer]");
    if (lessonOption) {
      const feedback=document.getElementById("mathLessonFeedback");
      const correct=Number(lessonOption.dataset.lessonAnswer)===0;
      if(feedback)feedback.innerHTML='<div class="math-feedback '+(correct?"feedback-correct":"feedback-wrong")+'"><strong>'+(correct?"Correto.":"Não é essa a resposta.")+'</strong><p>Resolva primeiro 8 ÷ 2 = 4; depois 4 × 3 = 12; por fim, 30 − 12 = 18. Alternativa A.</p></div>';
      document.querySelectorAll("[data-lesson-answer]").forEach(function (button) { button.disabled=true;if(Number(button.dataset.lessonAnswer)===0)button.classList.add("is-correct");else if(button===lessonOption)button.classList.add("is-wrong");});
      return;
    }
    const action = event.target.closest("[data-math-action]");
    if (!action) return;
    const name=action.dataset.mathAction;
    if(name==="start-diagnostic"){startAttempt();return;}
    if(name==="continue-diagnostic"){currentAttempt=db.attempts.find(function(a){return !a.finished;})||null;renderDiagnostic();return;}
    if(name==="next-question"){
      const attempt=currentAttempt||db.attempts.find(function(a){return !a.finished;});
      if(!attempt)return;
      attempt.feedbackPending=false;
      if(attempt.answers.length===questions.length){finishAttempt(attempt);renderResult(attempt);}
      else renderDiagnostic();
      return;
    }
    if(name==="exit-diagnostic"){currentAttempt=null;render("home");return;}
    if(name==="view-result"){
      const last=db.attempts.slice().reverse().find(function(a){return a.finished;});
      if(last)renderResult(last);else render("diagnostic");
      return;
    }
    if(name==="open-trail"){render("trail");return;}
    if(name==="open-lesson"){render("lesson");return;}
    if(name==="open-diagnostic"){render("diagnostic");return;}
    if(name==="export"){exportData();return;}
  });
  document.addEventListener("change",function (event) {
    const select=event.target.closest("[data-math-topic]");
    if(!select)return;
    const index=Number(select.dataset.mathTopic);
    if(!trail[index])return;
    db.topics[trail[index][0]]=select.value;
    save();
    renderTrail();
    toast("Situação do conteúdo atualizada.");
  });
  document.addEventListener("click",function (event) {
    const open=event.target.closest("[data-math-attempt]");
    if(!open)return;
    const attempt=db.attempts.find(function(a){return a.id===open.dataset.mathAttempt;});
    if(!attempt)return;
    currentAttempt=attempt;
    if(attempt.finished)renderResult(attempt);else renderDiagnostic();
  });
})();