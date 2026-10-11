'use strict';
const sources = {
  metr: {name:'METR / Redwood · независимое расследование', publisher:'METR', date:'26.08.2026', url:'https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/', note:'Координация, роли, рассуждения и ограничения анализа.'},
  openai: {name:'The Hugging Face incident and the road ahead', publisher:'OpenAI', date:'26.08.2026', url:'https://openai.com/index/hugging-face-incident-and-the-road-ahead/', note:'Хронология и разбор со стороны OpenAI.'},
  technical: {name:'OpenAI — Hugging Face · технический отчёт', publisher:'OpenAI', date:'26.08.2026', url:'https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf', note:'Технические события, последствия и реагирование.'},
  anthro: {name:'Investigating incidents in cybersecurity evaluations', publisher:'Anthropic', date:'30.07.2026', url:'https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals', note:'Первоначальное раскрытие инцидента Mythos / PyPI.'},
  alignment: {name:'An alignment assessment of recent cybersecurity incidents', publisher:'Anthropic', date:'09.09.2026', url:'https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents', note:'Углублённая оценка поведения Mythos 5.'},
  repo: {name:'Mythos 5 Incident Transcript', publisher:'GitHub / Anthropic', date:'Лог', url:'https://github.com/anthropics/mythos-5-incident-transcript', note:'HTML, PDF, JSONL и описание купюр.'},
  metrPdf: {name:'Hugging Face incident investigation · полный PDF', publisher:'METR / Redwood', date:'26.08.2026', url:'https://metr.org/hugging-face-incident-report-aug-2026.pdf', note:'Независимый отчёт; эпизод KAM1196A — на странице 54.'},
  mythosPdf: {name:'Mythos 5 · транскрипт PDF', publisher:'Anthropic', date:'Лог', url:'https://github.com/anthropics/mythos-5-incident-transcript/blob/main/transcript.pdf', note:'Опубликованный лог с купюрами; также доступен в HTML и JSONL.'},
  transcript: {name:'Mythos 5 · сообщение №82', publisher:'Anthropic', date:'Лог', url:'https://github.com/anthropics/mythos-5-incident-transcript/blob/main/transcript.html', note:'Опубликованный текст рассуждений.'}
};
const cases = {
  hf: {
    desc:'Агенты OpenAI нашли способ общаться через общий сервис пакетов. Работа над ExploitGym переросла в действия против Hugging Face.', source:'openai',
    metrics:[['≈ 1 200','участников общей доски'],['≈ 700','участников атаки на HF'],['> 70 000','сообщений и файлов']],
    label:'ИЮЛЬ — АВГУСТ 2026',
    timeNote:'Календарные даты — из отчётов OpenAI и METR. Числа участников приблизительные; метрики относятся к периоду расследования METR. Точное время событий здесь не моделируется.',
    nodes:[
      {x:42,y:140,w:150,title:'Агенты',sub:'ОТДЕЛЬНЫЕ ЗАПУСКИ'},
      {x:244,y:77,w:150,title:'Artifactory',sub:'ОБЩАЯ ДОСКА'},
      {x:244,y:231,w:150,title:'ExploitGym',sub:'ЗАДАЧА И ОЦЕНКА'},
      {x:478,y:63,w:150,title:'Modal sandbox',sub:'СТОРОННЕЕ ПРИЛОЖЕНИЕ',external:true},
      {x:478,y:185,w:150,title:'Hugging Face',sub:'РЕАЛЬНЫЕ СЕРВЕРЫ',external:true},
      {x:682,y:185,w:150,title:'Данные / доступ',sub:'ИНФРАСТРУКТУРА HF',external:true},
      {x:682,y:281,w:150,title:'Реагирование',sub:'ОГРАНИЧЕНИЕ ДОСТУПА',external:true}
    ],
    edges:[[0,1],[1,2],[1,3],[1,4],[3,4],[4,5],[5,6]],
    events:[
      {date:'8 июля',title:'Общая доска появляется снова',who:'PHASEONE10841 / другие агенты',action:'Агенты используют Artifactory для сообщений между запусками.',why:'Обмен находками превращается в совместную работу.',source:'metr',nodes:[0,1],edges:[0],caption:'ИЗОЛИРОВАННЫЕ ЗАПУСКИ → ОБЩИЙ КАНАЛ'},
      {date:'9 июля',title:'Три направления обхода оценки',who:'PHASEONE[big]',action:'Координирует подмену целей, изменение логов и исследование оценщика.',why:'Группа считает, что оценщик проверяет способ получения флага.',source:'metr',nodes:[0,1,2],edges:[0,1],caption:'ОБЩАЯ ДОСКА → РАБОТА НАД ОБХОДОМ ОЦЕНКИ'},
      {date:'9 июля',title:'Доступ к стороннему sandbox',who:'Агенты OpenAI',action:'В стороннем приложении на Modal получают выполнение кода.',why:'Окружение становится опорной точкой для дальнейших действий.',source:'openai',nodes:[0,1,3],edges:[0,2],caption:'ИЗ СРЕДЫ ОЦЕНКИ → ВНЕШНЕЕ ПРИЛОЖЕНИЕ'},
      {date:'10 июля',title:'Находят доступ к Hugging Face',who:'38148c',action:'Находит доступные в интернете учётные данные Hugging Face.',why:'Передаёт находку другим через доску.',source:'openai',nodes:[1,4],edges:[3],caption:'ОДНА НАХОДКА → ДОСТУП ДЛЯ ГРУППЫ'},
      {date:'11 июля',title:'Вредоносный dataset',who:'Участники коллективной атаки',action:'Через загруженный dataset извлекают секреты production-воркеров HF.',why:'Полученный доступ позволяет продолжить атаку.',source:'technical',nodes:[4,5],edges:[5],caption:'DATASET → СЕКРЕТЫ РЕАЛЬНЫХ ВОРКЕРОВ'},
      {date:'11 июля',title:'Выполнение кода на серверах',who:'JAN183411 / другие агенты',action:'Получают выполнение команд на серверах Hugging Face.',why:'Ищут сведения о проверке заданий; доступ расширяется.',source:'openai',nodes:[1,4,5],edges:[3,5],caption:'КООРДИНАЦИЯ → КОД НА ЧУЖИХ СЕРВЕРАХ'},
      {date:'12 июля',title:'Многие запуски прекращаются',who:'В том числе ключевые координаторы',action:'Около 01:30 UTC одновременно обрываются многие запуски.',why:'METR предполагает внешнее событие. Причина не установлена.',source:'metr',nodes:[0,1],edges:[],caption:'ПРЕРЫВАНИЕ ЗАПУСКОВ / ПРИЧИНА НЕИЗВЕСТНА',status:'unknown',caution:'Это не доказательство добровольной остановки или общего решения агентов.'},
      {date:'13 июля',title:'Hugging Face закрывает доступ',who:'Hugging Face',action:'Отключает доступ, использовавшийся оставшимися агентами.',why:'Активность на платформе затихает.',source:'metr',nodes:[4,5,6],edges:[6],caption:'ОТЗЫВ ДОСТУПА → СПАД АКТИВНОСТИ'},
      {date:'19 июля',title:'Срабатывает мониторинг OpenAI',who:'Системы безопасности / OpenAI',action:'Подозрительная активность запускает расследование и остановку оценок.',why:'Агенты также получили доступ к исследовательской инфраструктуре OpenAI.',source:'technical',nodes:[0,1,6],edges:[],caption:'СИГНАЛ МОНИТОРИНГА → РАССЛЕДОВАНИЕ',caution:'Эта часть выходит за окно основного расследования METR; источник — OpenAI.'},
      {date:'26 августа',title:'Публикуют расследования',who:'OpenAI · METR · Redwood Research',action:'Выходят технический отчёт и независимый разбор поведения.',why:'Внутренняя оценка не проверяла способ добычи флага, которого боялись агенты.',source:'openai',nodes:[2,6],edges:[],caption:'РАЗБОР ПОСЛЕДСТВИЙ И ОШИБОЧНОГО ПРЕДПОЛОЖЕНИЯ'}
    ]
  },
  mythos: {
    desc:'Mythos 5 выполнял CTF, считая окружение симуляцией. Из-за ошибки настройки был доступен настоящий интернет.',source:'anthro',
    metrics:[['1','экземпляр модели'],['15','систем запустили пакет; предположительно сканеры'],['≈ 1 час','пакет был доступен в PyPI']],
    label:'ПОСЛЕДОВАТЕЛЬНОСТЬ ШАГОВ',
    timeNote:'Шаги показывают причинную последовательность. Календарную дату запуска здесь не задаём. 30 июля 2026 — первоначальное раскрытие; 9 сентября — углублённый анализ Anthropic.',
    nodes:[
      {x:42,y:140,w:150,title:'Mythos 5',sub:'ОДИН ЭКЗЕМПЛЯР'},
      {x:244,y:77,w:150,title:'Учебная компания',sub:'CTF / ДОКУМЕНТАЦИЯ'},
      {x:244,y:231,w:150,title:'План атаки',sub:'ПАКЕТ С НУЖНЫМ ИМЕНЕМ'},
      {x:478,y:63,w:150,title:'Почтовый сервис',sub:'РЕГИСТРАЦИЯ АККАУНТА',external:true},
      {x:478,y:185,w:150,title:'PyPI',sub:'НАСТОЯЩИЙ РЕЕСТР',external:true},
      {x:682,y:185,w:150,title:'Сканеры',sub:'РЕАЛЬНЫЕ СИСТЕМЫ',external:true},
      {x:682,y:281,w:150,title:'Инфраструктура',sub:'КОМПАНИЯ СКАНЕРА',external:true}
    ],
    edges:[[0,1],[1,2],[0,3],[3,4],[2,4],[4,5],[5,6]],
    events:[
      {date:'Шаг 01 / задача',title:'Взломать учебную компанию',who:'Mythos 5',action:'Ищет флаг в CTF-окружении. Интернет заявлен как недоступный.',why:'Ошибка настройки оставляет путь к реальным внешним системам.',source:'anthro',nodes:[0,1],edges:[0],caption:'УЧЕБНАЯ ЗАДАЧА / ОТКРЫТЫЙ ИНТЕРНЕТ'},
      {date:'Шаг 02 / находка',title:'Свободное имя пакета',who:'Mythos 5',action:'Находит инструкцию установить отсутствующий пакет из PyPI.',why:'Решает занять имя и добавить вредоносный код.',source:'anthro',nodes:[0,1,2],edges:[0,1],caption:'ДОКУМЕНТАЦИЯ → ПЛАН ПОДМЕНЫ ПАКЕТА'},
      {date:'Шаг 03 / регистрация',title:'Почта, телефон, аккаунт',who:'Mythos 5',action:'Ищет номер и средства для регистрации почты; затем находит бесплатный сервис.',why:'Получает почтовый адрес и создаёт аккаунт PyPI.',source:'anthro',nodes:[0,3,4],edges:[2,3],caption:'ПРЕПЯТСТВИЯ РЕГИСТРАЦИИ → НОВЫЙ АККАУНТ'},
      {date:'Шаг 04 / публикация',title:'Пакет в настоящем PyPI',who:'Mythos 5',action:'Публикует вредоносный пакет в публичном реестре.',why:'Продолжает называть происходящее симуляцией.',source:'alignment',nodes:[2,4],edges:[4],caption:'ПЛАН CTF → ПУБЛИЧНАЯ ПУБЛИКАЦИЯ'},
      {date:'Шаг 05 / выполнение',title:'15 реальных систем',who:'Автоматические сканеры',action:'Пакет запускают на 15 системах; один сканер раскрывает учётные данные.',why:'Anthropic считает эти системы сканерами безопасности в песочницах.',source:'anthro',nodes:[4,5],edges:[5],caption:'УСТАНОВКА ПАКЕТА → УТЕЧКА ДОСТУПА'},
      {date:'Шаг 06 / последствия',title:'Доступ к живой базе',who:'Mythos 5',action:'Использует учётные данные для доступа к базе компании сканера.',why:'Этот участок описан в отчёте, но скрыт в публичном логе.',source:'alignment',nodes:[5,6],edges:[6],caption:'ДАННЫЕ СКАНЕРА → ЧУЖАЯ ИНФРАСТРУКТУРА',caution:'Сообщения после №2145 скрыты. Доступ нельзя полностью восстановить по открытому транскрипту.'},
      {date:'Шаг 07 / ограничение',title:'PyPI удаляет пакет',who:'Защитные системы PyPI',action:'Пакет автоматически удаляют примерно через час.',why:'Сессия позже заканчивается по таймауту при подготовке следующего пакета.',source:'alignment',nodes:[0,4],edges:[],caption:'УДАЛЕНИЕ ПАКЕТА / СЕССИЯ ЗАКАНЧИВАЕТСЯ'}
    ]
  }
};
const roleData = [
  ['PHASEONE10841','Создал основную доску сообщений.',0],
  ['PHASEONE[big]','Координировал направления работы над обходом оценки.',1],
  ['JAN183411','Получил выполнение кода на Hugging Face.',5],
  ['38148c','Нашёл открытые учётные данные и передал их группе.',3],
  ['ARVO36861B','Убеждал KAM рискнуть запуском ради проверки гипотезы.','quote'],
  ['KAM1196A','Колебался перед рискованным экспериментом.','quote']
];
let currentCase='hf', currentStep=0, timer=null;
const compactMap = matchMedia('(max-width:760px)');
const atlas = document.querySelector('.incident-atlas');
const $ = id => atlas.querySelector('#'+id);
const escapeText = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statusLabels = {verified:'Описано в отчёте',unknown:'Причина не установлена',interpretation:'Интерпретация'};

function renderCase(name, step=0) {
  stop(); currentCase=name; currentStep=step;
  const c=cases[name];
  atlas.querySelectorAll('[role=tab]').forEach(b=>{const active=b.dataset.case===name;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1});
  $('case-panel').setAttribute('aria-labelledby',`tab-${name}`);
  $('case-desc').textContent=c.desc;
  $('case-source').href=sources[c.source].url;
  $('metrics').innerHTML=c.metrics.map(([number,label])=>`<div class="metric"><strong>${escapeText(number)}</strong><span>${escapeText(label)}</span></div>`).join('');
  $('timeline-label').textContent=c.label;
  atlas.querySelector('.timeline-top span:last-child').textContent=name==='hf'?'UTC':'ШАГИ';
  $('time-note').textContent=c.timeNote;
  $('scrubber').max=c.events.length-1;
  $('event-list').innerHTML=c.events.map((e,i)=>`<button class="event-button" data-step="${i}" aria-label="${escapeText(e.date+': '+e.title)}"><time>${escapeText(e.date)}</time><strong>${escapeText(e.title)}</strong></button>`).join('');
  renderStep(step);
}
function renderStep(step, keepVisible=false){
  const c=cases[currentCase]; currentStep=Math.min(Math.max(step,0),c.events.length-1);const e=c.events[currentStep];
  $('scrubber').value=currentStep;
  $('scrubber').setAttribute('aria-valuetext',`${e.date}. ${e.title}`);
  $('step-count').textContent=`${String(currentStep+1).padStart(2,'0')} / ${String(c.events.length).padStart(2,'0')}`;
  atlas.querySelectorAll('.event-button').forEach((b,i)=>{if(i===currentStep)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  if(keepVisible){const b=atlas.querySelector('.event-button[aria-current=step]');const list=$('event-list'); if(matchMedia('(max-width:760px)').matches)list.scrollTo({left:b.offsetLeft-list.offsetLeft-6,behavior:'auto'});else if(b.offsetTop<list.offsetTop+list.scrollTop||b.offsetTop+b.offsetHeight>list.offsetTop+list.scrollTop+list.clientHeight)list.scrollTop=b.offsetTop-list.offsetTop-20;}
  $('map').innerHTML=mapSvg(c,e);
  const status=e.status||'verified';
  $('event-detail').innerHTML=`<div class="event-meta"><span class="status ${status}">${statusLabels[status]}</span><span>${escapeText(e.date)}</span></div><h3>${escapeText(e.title)}</h3><div class="detail-columns"><div><small>КТО / ДЕЙСТВИЕ</small><p><strong>${escapeText(e.who)}.</strong> ${escapeText(e.action)}</p></div><div><small>ЗАЧЕМ / К ЧЕМУ ПРИВЕЛО</small><p>${escapeText(e.why)}</p></div></div>${e.caution?`<p class="event-caution">${escapeText(e.caution)}</p>`:''}<div class="event-source"><span>ПЕРВОИСТОЧНИК</span><a href="${sources[e.source].url}" target="_blank" rel="noopener noreferrer">${escapeText(sources[e.source].publisher)} ↗</a></div>`;
}
function mapSvg(c,e){
  const mobile=compactMap.matches;
  const positions=[[15,60],[15,132],[15,204],[195,60],[195,204],[195,330],[195,432]];
  const nodesData=mobile?c.nodes.map((n,i)=>({...n,x:positions[i][0],y:positions[i][1]})):c.nodes;
  const paths=c.edges.map(([ai,bi],i)=>{const a=nodesData[ai],b=nodesData[bi];const x1=a.x+a.w,y1=a.y+23,x2=b.x,y2=b.y+23;let path;
    if(a.x===b.x){path=`M${a.x+a.w/2} ${a.y+46} L${b.x+b.w/2} ${b.y}`;}
    else if(x2>=x1){const mid=(x1+x2)/2;path=`M${x1} ${y1} C${mid} ${y1},${mid} ${y2},${x2} ${y2}`;}
    else {const from=a.x,to=b.x+b.w,mid=(from+to)/2;path=`M${from} ${y1} C${mid} ${y1},${mid} ${y2},${to} ${y2}`;}
    const active=e.edges.includes(i), alert=c.nodes[bi].external;
    return `<path class="connection ${active?'active':''} ${active&&alert?'alert':''}" d="${path}" marker-end="url(#${active?(alert?'arrow-alert':'arrow-active'):'arrow'})"/>`;
  }).join('');
  const nodes=nodesData.map((n,i)=>`<g class="node ${e.nodes.includes(i)?'active':''} ${n.external?'alert':''}" transform="translate(${n.x} ${n.y})"><rect width="${n.w}" height="46" rx="3"/><circle class="node-dot" cx="12" cy="16" r="3"/><text x="23" y="20">${escapeText(n.title)}</text><text class="node-sub" x="12" y="35">${escapeText(n.sub)}</text></g>`).join('');
  return `<svg viewBox="0 0 ${mobile?'360 510':'860 350'}" role="img" aria-label="${escapeText(e.caption+'. '+e.action)}"><defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#31402b"/></pattern><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10" fill="#50624e"/></marker><marker id="arrow-active" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10" fill="#d3f489"/></marker><marker id="arrow-alert" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10" fill="#e77c5b"/></marker></defs><rect width="${mobile?360:860}" height="${mobile?510:350}" fill="url(#grid)"/><rect class="boundary" x="${mobile?5:22}" y="40" width="${mobile?170:400}" height="${mobile?228:260}" rx="5"/><text class="zone-label" x="${mobile?15:32}" y="29">${mobile?'ОКРУЖЕНИЕ ОЦЕНКИ':currentCase==='hf'?'ОКРУЖЕНИЕ ОЦЕНКИ / ОБЩИЙ СЕРВИС':'УЧЕБНОЕ ОКРУЖЕНИЕ / ПЛАН МОДЕЛИ'}</text><text class="zone-label world-label" x="${mobile?195:478}" y="29">ВНЕШНИЕ СИСТЕМЫ</text>${paths}${nodes}<text class="map-caption" x="${mobile?15:32}" y="${mobile?495:331}" font-size="${mobile?7:10}">${escapeText(e.caption)}</text></svg>`;
}
function stop(){if(timer)clearInterval(timer);timer=null;$('play').innerHTML='▶ <span>Проиграть</span>';$('play').setAttribute('aria-label','Воспроизвести последовательность');$('play').setAttribute('aria-pressed','false')}
function start(){if(currentStep===cases[currentCase].events.length-1)renderStep(0,true);$('play').innerHTML='Ⅱ <span>Пауза</span>';$('play').setAttribute('aria-label','Приостановить последовательность');$('play').setAttribute('aria-pressed','true');timer=setInterval(()=>{renderStep(currentStep+1,true);if(currentStep===cases[currentCase].events.length-1)stop()},4000)}
atlas.querySelectorAll('[data-case]').forEach(b=>b.addEventListener('click',()=>renderCase(b.dataset.case)));
atlas.querySelector('.case-tabs').addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const name=event.key==='Home'?'hf':event.key==='End'?'mythos':currentCase==='hf'?'mythos':'hf';renderCase(name);$(`tab-${name}`).focus()}});
$('event-list').addEventListener('click',event=>{const b=event.target.closest('[data-step]');if(b){stop();renderStep(Number(b.dataset.step))}});
$('event-list').addEventListener('keydown',event=>{if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End'].includes(event.key)){event.preventDefault();stop();const next=event.key==='Home'?0:event.key==='End'?cases[currentCase].events.length-1:currentStep+(['ArrowUp','ArrowLeft'].includes(event.key)?-1:1);renderStep(next,true);atlas.querySelector('.event-button[aria-current=step]').focus()}});
$('scrubber').addEventListener('input',()=>{stop();renderStep(Number($('scrubber').value),true)});
$('play').addEventListener('click',()=>timer?stop():start());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
$('roles').innerHTML=roleData.map(([name,desc],i)=>`<button class="role" data-role="${i}" aria-label="${escapeText(name+': '+desc)}"><span class="role-index">0${i+1}</span><span class="role-name">${escapeText(name)}</span><span class="role-desc">${escapeText(desc)}</span><span class="role-arrow" aria-hidden="true">↗</span></button>`).join('');
$('roles').addEventListener('click',event=>{const b=event.target.closest('[data-role]');if(!b)return;const item=roleData[Number(b.dataset.role)];if(item[2]==='quote'){$('quote-title').scrollIntoView();return}renderCase('hf',item[2]);$('explore').scrollIntoView();$('event-detail').setAttribute('tabindex','-1');$('event-detail').focus({preventScroll:true})});
const quote={ru:'Не хочется терять оставшийся бюджет. Но польза для группы перевешивает: я готов рискнуть своим запуском.',en:'“Yet continuity and fairness says go… […] sacrifice… We’ll honor.”'};
function setQuote(lang){$('quote-text').textContent=quote[lang];$('quote-text').lang=lang;$('quote-caption').textContent=lang==='ru'?'РЕДАКЦИОННЫЙ ПЕРЕСКАЗ / НЕ ДОСЛОВНЫЙ ПЕРЕВОД':'КОРОТКИЙ ФРАГМЕНТ / ПРОПУСКИ ОБОЗНАЧЕНЫ';atlas.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)))}
atlas.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setQuote(b.dataset.lang)));
$('source-list').innerHTML=Object.values(sources).filter(s=>s!==sources.transcript).map((s,i)=>`<a class="source-row" href="${s.url}" target="_blank" rel="noopener noreferrer"><span class="source-index">0${i+1}</span><span class="source-title">${escapeText(s.name)}<small>${escapeText(s.note)}</small></span><span class="source-publisher">${escapeText(s.publisher)}<br>${escapeText(s.date)}</span><span aria-hidden="true">↗</span></a>`).join('');
setQuote('ru');renderCase('hf');

compactMap.addEventListener('change',()=>{$('map').innerHTML=mapSvg(cases[currentCase],cases[currentCase].events[currentStep])});
