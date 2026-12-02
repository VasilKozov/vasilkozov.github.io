(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const DATA = JSON.parse($('#cv-data').textContent);
  const I18N = JSON.parse($('#cv-translations').textContent);
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shapes={print:'M6 8V3h12v5M6 16H4V9h16v7h-2M6 13h12v8H6zM17 11h.01',branch:'M3 12h18M7 12V4m0 0H4m3 0h3M15 12v8m0 0h-3m3 0h3',metro:'M3 5h7l6 6h5M3 12h7l6 6h5M3 19h6M6 3v4m12 2v4m0 3v4',list:'M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01',search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',down:'m7 9 5 5 5-5',left:'m14 6-6 6 6 6',right:'m10 6 6 6-6 6',play:'m8 4 12 8-12 8z',target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m0 0v5m0-5h-5',link:'m9 15 6-6M8 16l-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0M16 8l1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0',close:'m6 6 12 12M6 18 18 6',book:'M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1m0-15c4-3 8-2 10-1v15c-4-2-7-1-10 1z',graduation:'m2 8 10-5 10 5-10 5zM6 10v6c4 3 8 3 12 0v-6M22 8v8',calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h2m4 0h2m-8 3h2',briefcase:'M3 7h18v14H3zM8 7V3h8v4M3 12c6 3 12 3 18 0M12 12v4',check:'m5 12 4 4L19 6'};
  const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${shapes[name]||shapes.calendar}"/></svg>`;
  // Some local-file browser contexts restrict History API writes.
  function setHistory(method,url,value=null){try{history[method](value,'',url);}catch{}}
  shapes.plus='M12 5v14M5 12h14';
  const categoryIcon={research:'book',project:'briefcase',student:'graduation',teaching:'graduation',community:'calendar',career:'briefcase'};
  const views=['timeline','publications','students','projects','events'];
  const categories=['all','research','project','student','teaching','community','career'];
  const records=[...DATA.publications,...DATA.students,...DATA.projects,...DATA.events];
  const byId=new Map(records.map(r=>[r.id,r]));
  const initialLang=new URLSearchParams(location.search).get('lang');
  let remembered={};try{remembered=JSON.parse(localStorage.getItem('vk-cv-v2')||'{}');}catch{}
  const state={view:'timeline',lang:['bg','en'].includes(initialLang)?initialLang:['bg','en'].includes(remembered.lang)?remembered.lang:'en',design:['branch','metro','chronicle'].includes(remembered.design)?remembered.design:'branch',query:'',category:'all',year:'all',degree:'all',status:'all',publicationType:'all',sort:'oldest'};
  const t=(key,values={})=>{let value=I18N[state.lang][key]??key;for(const[k,v]of Object.entries(values))value=value.replaceAll('{'+k+'}',String(v));return value;};
  const text=value=>value&&typeof value==='object'?(value[state.lang]??value.en??value.bg??''):String(value??'');
  const dateISO=()=>new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Chisinau'}).format(new Date());
  const dateLabel=value=>{if(!value)return t('dateUnknown');if(/^\d{4}$/.test(value))return value;const monthOnly=value.length===7;return new Intl.DateTimeFormat(state.lang==='bg'?'bg-BG':'en-GB',{...(monthOnly?{}:{day:'numeric'}),month:monthOnly?'long':'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+(monthOnly?'-01':'')+'T12:00:00Z'));};
  const dateKey=r=>r.status==='ongoing'?DATA.snapshot.replaceAll('-','')+'9':(r.date||r.timelineAnchor)?(r.date||r.timelineAnchor).replaceAll('-','').padEnd(8,'0')+'0':'999999999';
  // Explicit order resolves known sequences when only the year is available.
  const chronological=items=>[...items].sort((a,b)=>dateKey(a).localeCompare(dateKey(b))||(a.sortOrder??100)-(b.sortOrder??100)||a.id.localeCompare(b.id));
  const safeUrl=value=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
  const anchor=(url,label,cls='')=>safeUrl(url)?`<a class="${cls}" href="${esc(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${label}</a>`:'';
  const kind=r=>r.kind==='publication'?t(r.publicationType):r.kind==='student'?t(r.degree==='unknownDegree'?'student':r.degree||'unknownDegree'):r.kind==='career'?t('career'):r.kind==='project'?t('project'):t(r.category);
  const dateRange=r=>r.dateEnd?dateLabel(r.date)+' – '+dateLabel(r.dateEnd):dateLabel(r.date);
  const cardDate=r=>{
    if(r.status==='ongoing')return t('currently');
    if(r.dateBasis==='programme-period')return text(r.period)+' · '+t('programmePeriod');
    if((['career','project'].includes(r.kind)&&r.period)||r.dateBasis==='academic-year')return text(r.period);
    if(r.dateBasis==='review')return t('reviewShort')+' · '+dateLabel(r.date);
    if(r.dateBasis==='approximate-month')return t('approximately')+' '+dateLabel(r.date);
    return dateRange(r);
  };
  const sourceButtonLabel=r=>r.linkType==='pdf'?t('openPdf'):r.linkType==='scholar'?t('googleScholar'):t('doiLink');
  const effectiveYear=r=>(r.date||r.timelineAnchor)?.slice(0,4)||(r.status==='ongoing'?DATA.snapshot.slice(0,4):'');
  const degreeBadge=r=>r.kind==='student'?`<span class="badge degree ${r.degree==='master'?'master':''}">${esc(t(r.degree||'unknownDegree'))}</span>`:'';
  const badges=r=>`<span class="badge ${r.category}">${esc(r.kind==='student'?t('student'):kind(r))}</span>${degreeBadge(r)}${r.confirmationPending?`<span class="badge note">${t('needsConfirmation')}</span>`:''}${r.status==='ongoing'?`<span class="badge ongoing">${t('ongoing')}</span>`:r.kind==='student'?`<span class="badge reviewed">${t('reviewed')}</span>`:r.status==='needs-confirmation'?`<span class="badge note">${t('needsConfirmation')}</span>`:r.status==='from-notes'?`<span class="badge note">${t('fromNotes')}</span>`:''}`;
  let visible=[];let activeRecord=null;let modalItems=[];let modalIndex=0;let slides=[];let slideIndex=0;let blockClickUntil=0;let toastTimer;
  const recordDialog=$('#record-dialog'),presentationDialog=$('#presentation-dialog');
  function savePreference(){try{localStorage.setItem('vk-cv-v2',JSON.stringify({lang:state.lang,design:state.design}));}catch{}}
  function localizeShell(){
    document.documentElement.lang=state.lang;document.title=text(DATA.person.name)+' — '+t('timeline');
    $$('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));$$('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAria)));
    $$('[data-lang]').forEach(b=>{b.classList.toggle('active',b.dataset.lang===state.lang);b.setAttribute('aria-pressed',String(b.dataset.lang===state.lang));});
    $$('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===state.view);b.setAttribute('aria-current',b.dataset.view===state.view?'page':'false');});
    $$('[data-design]').forEach(b=>{b.classList.toggle('active',b.dataset.design===state.design);b.setAttribute('aria-pressed',String(b.dataset.design===state.design));});
    $('#view-title').textContent=t(state.view);$('#view-tabs').setAttribute('aria-label',t('viewLabels'));$('#design-picker').setAttribute('aria-label',t('layoutLabel'));$('#category-filters').setAttribute('aria-label',t('categoriesLabel'));$('#year-nav').setAttribute('aria-label',t('yearNavigation'));
    $$('.language-picker').forEach(el=>el.setAttribute('aria-label',t('languageLabel')));
    $('#owner-name').textContent=text(DATA.person.name);$('#presentation-owner').textContent=text(DATA.person.name);$('#snapshot-label').textContent=t('updated',{date:dateLabel(DATA.snapshot)});
    const past=DATA.students.filter(r=>r.status!=='ongoing').length,ongoing=DATA.students.filter(r=>r.status==='ongoing').length;
    $('#collection-counts').innerHTML=[t('publicationCount',{n:DATA.publications.length}),t('thesisCount',{n:past}),...(ongoing?[t(DATA.currentStudentCountNeedsConfirmation?'provisionalCount':'ongoingCount',{n:ongoing})]:[]),t('projectCount',{n:DATA.projects.length})].map(s=>`<span>${esc(s)}</span>`).join('');
    $('#design-picker').hidden=state.view!=='timeline';$('#timeline-actions').hidden=state.view!=='timeline';$('#sort-wrap').hidden=state.view==='timeline';$('#year-nav').hidden=state.view!=='timeline';$('#timeline-caption').hidden=state.view!=='timeline';$('#scroll-prev').hidden=$('#scroll-next').hidden=state.design==='chronicle';
    $('#category-filters').hidden=['students','publications','projects'].includes(state.view);
    $('#degree-wrap').hidden=!(state.view==='students'||state.view==='timeline');$('#status-wrap').hidden=!(state.view==='students'||state.view==='timeline');$('#publication-type-wrap').hidden=state.view!=='publications';
    $('#search-input').placeholder=t('searchPlaceholder');$('#search-input').value=state.query;
    $('#category-filters').innerHTML=categories.filter(c=>state.view!=='events'||!['research','project','student'].includes(c)).map(c=>`<button data-category="${c}" class="${state.category===c?'active':''}" aria-pressed="${state.category===c}">${c==='all'?'':`<span class="category-dot ${c}"></span>`}${esc(t(c))}</button>`).join('');
    const years=[...new Set(records.map(effectiveYear).filter(Boolean))].sort().reverse();
    options('#year-filter',[['all',t('allYears')],...years.map(y=>[y,y])],state.year);
    options('#degree-filter',[['all',t('allDegrees')],['bachelor',t('bachelor')],['master',t('master')],...DATA.students.some(r=>!r.degree||r.degree==='unknownDegree')?[['unknownDegree',t('unknownDegree')]]:[]],state.degree);
    options('#status-filter',[['all',t('allStatuses')],['reviewed',t('reviewed')],['ongoing',t('ongoing')]],state.status);
    options('#publication-type-filter',[['all',t('allTypes')],['article',t('article')],['conference',t('conference')],['provided',t('providedList')]],state.publicationType);
    options('#sort-filter',[['oldest',t('oldest')],['newest',t('newest')],['title',t('alphabetical')]],state.sort);
  }
  function options(selector,items,value){$(selector).innerHTML=items.map(([v,label])=>`<option value="${v}"${v===value?' selected':''}>${esc(label)}</option>`).join('');}
  function matches(r,{ignoreYear=false}={}){
    if(state.category!=='all'&&r.category!==state.category)return false;
    if(!ignoreYear&&state.year!=='all'&&effectiveYear(r)!==state.year)return false;
    if(state.degree!=='all'&&(r.kind!=='student'||(r.degree||'unknownDegree')!==state.degree))return false;
    if(state.status!=='all'&&(r.kind!=='student'||r.status!==state.status))return false;
    if(state.view==='publications'&&state.publicationType!=='all'&&(state.publicationType==='provided'?!r.inProvidedList:r.publicationType!==state.publicationType))return false;
    if(state.query.trim()){
      const flatten=v=>v&&typeof v==='object'?Object.values(v).join(' '):v||'';
      const values=[r.title,r.student,r.facultyNumber,r.authors,r.venue,r.summary,r.academicYear,r.date,r.doi,r.programme,r.degree,r.role,r.projectCode,r.period,r.team,r.result,r.location].map(flatten).join(' ').toLocaleLowerCase();
      if(!values.includes(state.query.trim().toLocaleLowerCase()))return false;
    }
    return true;
  }
  function sorted(items){if(state.sort==='title')return [...items].sort((a,b)=>text(a.title).localeCompare(text(b.title),state.lang));const result=chronological(items);return state.sort==='newest'?result.reverse():result;}
  function render({preserveScroll=false}={}){
    const x=preserveScroll?$('.timeline-viewport')?.scrollLeft||0:0;localizeShell();$('#supplementary').innerHTML='';
    if(state.view==='timeline')renderTimeline();else if(state.view==='publications')renderPublications();else if(state.view==='students')renderStudents();else if(state.view==='projects')renderProjects();else renderEvents();
    if(preserveScroll&&$('.timeline-viewport'))$('.timeline-viewport').scrollLeft=x;
    if(recordDialog.open)renderRecord();if(presentationDialog.open)renderSlide();
  }
  function empty(){return `<div class="empty-state">${icon('branch')}<h2>${t('noResults')}</h2><p>${t('resetHint')}</p><button class="button" data-reset>${t('reset')}</button></div>`;}
  function renderTimeline(){
    visible=chronological(records.filter(r=>(r.date||r.timelineAnchor||r.status==='ongoing')&&matches(r)));
    $('#result-count').textContent=`${visible.length} ${t('records')}`;$('#present-button').disabled=$('#now-button').disabled=!visible.length;
    if(!visible.length){$('#view-container').innerHTML=empty();$('#year-nav').innerHTML='';$('#scroll-prev').disabled=$('#scroll-next').disabled=true;return;}
    if(state.design==='chronicle')renderChronicle();else renderMap(state.design==='metro');
    const years=[...new Set(visible.map(effectiveYear))];$('#year-nav').innerHTML=years.map((y,i)=>`<button data-year="${y}" class="${i===0?'active':''}">${y}</button>`).join('')+`<button data-year="now">${t('now')}</button>`;
    if(state.design!=='chronicle')wireMap();
  }
  function card(r,x,y,metro){
    const meta=r.kind==='student'?`${t('facultyNumber')} ${r.facultyNumber}${r.academicYear?' · '+r.academicYear:''}`:r.kind==='career'?text(r.summary):r.role?[r.projectCode,text(r.role)].filter(Boolean).join(' · '):text(r.venue)||text(r.summary)||'';
    return `<article class="timeline-card ${r.category}" data-record-year="${effectiveYear(r)}" data-record-id="${r.id}" style="left:${x}px;top:${y}px"><button class="card-main" data-open="${r.id}" aria-label="${esc(text(r.title))}"><div class="card-tags"><span class="card-type">${esc(kind(r))}${r.status==='ongoing'?' · '+esc(t('ongoing')):''}</span>${icon(categoryIcon[r.category])}</div><p class="card-date">${esc(cardDate(r))}</p>${r.student?`<p class="card-person">${esc(r.student)}</p>`:''}<h2>${esc(text(r.title))}</h2><p class="card-subtitle">${esc(meta)}</p></button><div class="card-footer">${r.kind==='publication'?anchor(r.primaryUrl,icon('link')+esc(sourceButtonLabel(r))):`<span>${esc(r.kind==='student'?t('supervisor'):t('details'))}</span>`}<button data-open="${r.id}" aria-label="${esc(t('details')+': '+text(r.title))}">${icon('plus')}</button></div></article>`;
  }
  function renderMap(metro){
    const mobile=matchMedia('(max-width:760px)').matches,gap=mobile?280:308,first=mobile?151:167,axis=330;
    const laneGroup=r=>['research','project'].includes(r.category)?'research':r.category==='career'?'career':'exchange';
    const groups=['research','exchange','career'].filter(g=>visible.some(r=>laneGroup(r)===g));
    const laneY=Object.fromEntries(groups.map((g,i)=>[g,260+i*280]));
    const mergeY=(laneY[groups[0]]+laneY[groups[groups.length-1]])/2;
    const nowX=first+gap*visible.length+35,width=nowX+160,height=metro?laneY[groups[groups.length-1]]+85:684;
    const lane=r=>laneY[laneGroup(r)];
    const laneInfo={research:['#82c6a5',t('research')+' / '+t('projects')],exchange:['#dbad80',t('student')+' / '+t('teaching')+' / '+t('community')],career:['#9bbbd0',t('career')]};
    let svg=metro?groups.map(g=>[laneY[g],...laneInfo[g]]).map(([y,c,label])=>`<path d="M25 ${y}H${nowX-90}L${nowX} ${mergeY}" stroke="${c}" stroke-width="3" fill="none"/><text x="25" y="${y+29}" class="lane-label">${esc(label)}</text>`).join(''):`<path d="M27 ${axis}H${nowX}" stroke="#9bb88a" stroke-width="2"/><circle cx="27" cy="${axis}" r="4" fill="#729763"/>`;
    let html='';visible.forEach((r,i)=>{
      const x=first+i*gap,top=i%2===0,nodeY=metro?lane(r):axis,cardY=metro?nodeY-248:top?24:374;
      if(!metro)svg+=`<path d="M${x} ${axis}V${top?300:374}" stroke="${{research:'#648d5c',project:'#46878d',student:'#b47d5d',teaching:'#a79359',community:'#9e85b5',career:'#86a0b5'}[r.category]}" stroke-width="1.3"/>`;
      html+=card(r,x-(mobile?126:136),cardY,metro)+`<button class="timeline-node ${r.category}" data-open="${r.id}" style="left:${x}px;top:${nodeY}px" aria-label="${esc(t('details')+': '+text(r.title))}"></button>`;
      if(!metro&&(i===0||effectiveYear(r)!==effectiveYear(visible[i-1])))html+=`<span class="timeline-year" style="left:${x}px;top:${top?350:298}px">${effectiveYear(r)}</span>`;
    });
    const nowY=metro?mergeY-33:297;
    html+=`<div class="now-stop" id="now-stop" style="left:${nowX-75}px;top:${nowY}px"><div class="now-symbol"><span>${icon('target')}</span></div><h2>${t('now')}</h2><p>${esc(dateLabel(dateISO()))}</p></div>`;
    $('#view-container').innerHTML=`<div class="timeline-viewport ${metro?'metro':''}" tabindex="0" role="region" aria-label="${esc(t(state.design))}"><div class="timeline-canvas" style="width:${width}px;height:${height}px"><svg class="timeline-lines" viewBox="0 0 ${width} ${height}" aria-hidden="true">${svg}</svg>${html}</div></div>`;
    $$('.timeline-card').forEach((el,i)=>{if(metro||i%2===0)el.style.top=((metro?lane(visible[i]):axis)-30-el.offsetHeight)+'px';});
  }
  function renderChronicle(){
    const years=[...new Set(visible.map(effectiveYear))];
    $('#view-container').innerHTML=years.map(y=>`<section class="chronicle-year" data-year-group="${y}"><h2>${y}</h2><div class="chronicle-group">${visible.filter(r=>effectiveYear(r)===y).map(r=>`<article class="chronicle-record ${r.category}"><button class="chronicle-main" data-open="${r.id}"><div class="chronicle-meta"><span>${esc(kind(r))}</span><span>${esc(cardDate(r))}</span>${r.student?`<span>${esc(r.student)} · ${r.facultyNumber}</span>`:''}</div><h3>${esc(text(r.title))}</h3><p class="record-meta">${esc(r.kind==='student'?r.academicYear||t('ongoing'):text(r.role)||text(r.venue)||text(r.period)||'')}</p></button>${r.kind==='publication'?anchor(r.primaryUrl,esc(sourceButtonLabel(r)),'chronicle-source'):''}</article>`).join('')}</div></section>`).join('')+`<div class="chronicle-now" id="now-stop"><div class="now-symbol"><span>${icon('target')}</span></div><div><h2>${t('now')}</h2><p>${dateLabel(dateISO())}</p></div></div>`;
  }
  function wireMap(){
    const el=$('.timeline-viewport');let down=null,moved=false;
    el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){down={id:e.pointerId,x:e.clientX,scroll:el.scrollLeft};moved=false;}});
    el.addEventListener('pointermove',e=>{if(!down||down.id!==e.pointerId)return;const dx=e.clientX-down.x;if(Math.abs(dx)>6){moved=true;if(!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);el.classList.add('dragging');el.scrollLeft=down.scroll-dx;}});
    const end=()=>{if(moved)blockClickUntil=Date.now()+180;if(down&&el.hasPointerCapture(down.id))el.releasePointerCapture(down.id);down=null;el.classList.remove('dragging');};
    el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',()=>{down=null;el.classList.remove('dragging');});
    el.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;const max=el.scrollWidth-el.clientWidth;if((e.deltaY>0&&el.scrollLeft<max-1)||(e.deltaY<0&&el.scrollLeft>0)){e.preventDefault();el.scrollLeft+=e.deltaY;}},{passive:false});
    el.addEventListener('scroll',updateMapControls,{passive:true});el.addEventListener('keydown',e=>{if(e.target!==el)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();el.scrollBy({left:e.key==='ArrowLeft'?-308:308,behavior:motion()});}if(['Home','End'].includes(e.key)){e.preventDefault();el.scrollTo({left:e.key==='Home'?0:el.scrollWidth,behavior:motion()});}});updateMapControls();
  }
  const motion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth';
  function updateMapControls(){const el=$('.timeline-viewport');if(!el)return;$('#scroll-prev').disabled=el.scrollLeft<3;$('#scroll-next').disabled=el.scrollLeft>=el.scrollWidth-el.clientWidth-3;let year=effectiveYear(visible[0]);for(const c of $$('.timeline-card',el))if(c.offsetLeft<el.scrollLeft+el.clientWidth*.3)year=c.dataset.recordYear;if($('#scroll-next').disabled)year='now';$$('#year-nav button').forEach(b=>b.classList.toggle('active',b.dataset.year===year));}
  function jumpYear(year){if(state.design==='chronicle'){$(year==='now'?'#now-stop':`[data-year-group="${year}"]`)?.scrollIntoView({behavior:motion(),block:'start'});return;}const el=$('.timeline-viewport');if(!el)return;const c=$(`[data-record-year="${year}"]`);el.scrollTo({left:year==='now'?el.scrollWidth:Math.max(0,(c?.offsetLeft||0)-22),behavior:motion()});}
  function listRecord(r){
    const meta=r.kind==='student'?`${r.programme?t(r.programme)+' · ':''}${t('facultyNumber')} ${r.facultyNumber}${r.academicYear?' · '+t('academicYear')+' '+r.academicYear:''}`:r.kind==='publication'?r.authors+' · '+text(r.venue)+(r.pages?' · '+r.pages:''):text(r.summary);
    return `<article class="list-record ${r.category}"><p class="list-date">${r.status==='ongoing'?t('currently'):effectiveYear(r)}</p><div>${r.student?`<p class="person-name">${esc(r.student)}</p>`:''}<button class="record-heading" data-open="${r.id}">${esc(text(r.title))}</button>${r.role?`<p class="record-role">${esc(text(r.role))}${r.projectCode?' · '+esc(r.projectCode):''}</p>`:''}<p class="record-meta">${esc(meta)}</p><div class="record-tags">${badges(r)}${r.dateBasis==='review'||r.kind==='event'||r.kind==='project'?`<span class="record-meta">${esc(cardDate(r))}</span>`:''}</div></div><div class="list-actions">${r.kind==='publication'?anchor(r.primaryUrl,esc(sourceButtonLabel(r)),'button'):''}<button class="text-button" data-open="${r.id}">${t('details')}</button>${r.kind==='publication'&&!r.doi?anchor(r.scholarUrl,t('googleScholar')):''}</div></article>`;
  }
  function renderPublications(){visible=sorted(DATA.publications.filter(matches));$('#result-count').textContent=`${visible.length} ${t('of')} ${DATA.publications.length} ${t('shown')}`;$('#view-container').innerHTML=visible.length?visible.map(listRecord).join(''):empty();}
  function renderProjects(){visible=sorted(DATA.projects.filter(matches));$('#result-count').textContent=`${visible.length} ${t('of')} ${DATA.projects.length} ${t('shown')}`;$('#view-container').innerHTML=visible.length?visible.map(listRecord).join(''):empty();}
  function renderStudents(){
    const all=DATA.students.filter(matches),ongoing=sorted(all.filter(r=>r.status==='ongoing')),past=sorted(all.filter(r=>r.status!=='ongoing'));visible=[...ongoing,...past];$('#result-count').textContent=`${visible.length} ${t('of')} ${DATA.students.length} ${t('shown')}`;
    $('#view-container').innerHTML=visible.length?(ongoing.length?`<h2 class="student-section-title">${t(DATA.currentStudentCountNeedsConfirmation?'currentTopics':'currentStudents')} (${ongoing.length})</h2>${ongoing.map(listRecord).join('')}`:'')+(past.length?`<h2 class="student-section-title">${t('previousStudents')} (${past.length})</h2><p class="list-note">${t('reviewDateNote')}</p>${past.map(listRecord).join('')}`:''):empty();
  }
  function renderEvents(){
    const source=DATA.events.filter(r=>r.kind==='event'),dated=sorted(source.filter(r=>r.date&&matches(r))),undated=source.filter(r=>!r.date&&matches(r,{ignoreYear:true}));visible=[...dated,...undated];$('#result-count').textContent=`${visible.length} ${t('records')}`;
    $('#view-container').innerHTML=(dated.length?dated.map(listRecord).join(''):'')+(undated.length?`<h2 class="pending-title">${t('undated')}</h2><p class="pending-caption">${t('undatedNote')}</p><div class="pending-list">${undated.map(r=>`<button class="pending-record ${r.category}" data-open="${r.id}"><div><h3>${esc(text(r.title))}</h3><p>${esc(text(r.summary))}</p></div><span aria-hidden="true">+</span></button>`).join('')}</div>`:'')||empty();
  }
  function openRecord(id,{hash=true}={}){const r=byId.get(id);if(!r){showToast(t('notFound'));return;}modalItems=visible.some(x=>x.id===id)?visible:[r];modalIndex=modalItems.findIndex(x=>x.id===id);activeRecord=r;renderRecord();if(!recordDialog.open)recordDialog.showModal();if(hash)setHistory('pushState','#entry/'+encodeURIComponent(id),{view:state.view});$('#close-record').focus({preventScroll:true});}
  function facts(r){
    const items=[];if(r.kind==='publication'){items.push(['authors',r.authors],['venue',text(r.venue)]);if(r.publisher)items.push(['publisher',r.publisher]);if(r.pages)items.push(['pages',r.pages]);if(r.doi)items.push(['DOI',r.doi]);}
    if(r.kind==='student'){items.push(['facultyNumber',r.facultyNumber],['degree',t(r.degree||'unknownDegree')]);if(r.programme)items.push(['programme',t(r.programme)]);if(r.academicYear)items.push(['academicYear',r.academicYear]);items.push(['role',t('supervisor')+': '+text(DATA.person.name)],['status',t(r.status)]);if(r.date)items.push(['reviewDate',dateLabel(r.date)]);}
    if(r.kind==='career'){items.push(['institution',text(r.venue)],['period',r.period]);}
    if(r.role)items.push(['role',text(r.role)]);
    if(r.kind==='project'&&r.period&&r.dateBasis!=='programme-period')items.push(['participationPeriod',text(r.period)]);
    if(r.programmePeriod)items.push(['programmePeriod',text(r.programmePeriod)]);
    if(r.projectCode)items.push(['projectCode',r.projectCode]);
    if(r.kind==='event'&&r.venue)items.push(['institution',text(r.venue)]);
    if(r.kind==='event'&&r.academicYear)items.push(['academicYear',r.academicYear]);
    if(r.location)items.push(['location',text(r.location)]);
    if(r.team)items.push(['team',text(r.team)]);
    if(r.result)items.push(['result',text(r.result)]);
    if(r.funding)items.push(['funding',text(r.funding)]);
    return items.length?`<dl class="facts">${items.map(([k,v])=>`<div><dt>${esc(k==='DOI'?k:t(k))}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:'';
  }
  function dateNote(r){return r.dateNote?text(r.dateNote):r.status==='ongoing'?t('ongoingDateNote',{date:dateLabel(r.asOf||DATA.snapshot)}):r.dateBasis==='review'?t('reviewDateNote'):r.date?.length===4?t('yearOnly'):r.date?.length===7?t('monthOnly'):r.dateBasis==='first-online'?t('firstOnline'):'';}
  function recordLinks(r){
    const links=r.kind==='publication'?anchor(r.primaryUrl,esc(sourceButtonLabel(r)),'button button-primary')+(!r.doi?anchor(r.scholarUrl,t('googleScholar'),'button'):''):(r.links||[]).map(l=>anchor(l.url,icon('link')+esc(text(l.label)),'button')).join('');
    return links?`<div class="source-links">${links}</div>`:'';
  }
  function renderRecord(){
    const r=activeRecord;if(!r)return;$('#record-position').textContent=`${kind(r)} · ${modalIndex+1} / ${modalItems.length}`;
    $('#record-content').innerHTML=`<div class="record-badges">${badges(r)}</div>${r.student?`<p class="record-student-name">${esc(r.student)}</p>`:''}<h2 id="record-title">${esc(text(r.title))}</h2><p class="record-date-line">${icon('calendar')}${esc(cardDate(r))}</p>${r.summary?`<p class="record-summary">${esc(text(r.summary))}</p>`:''}${facts(r)}${recordLinks(r)}${dateNote(r)?`<p class="record-date-note">${esc(dateNote(r))}</p>`:''}${r.evidenceNote?`<p class="record-date-note">${esc(text(r.evidenceNote))}</p>`:''}<p class="record-source">${t('source')}: ${r.sourceUrl?anchor(r.sourceUrl,esc(text(r.source))):esc(text(r.source))}${r.sourceFile?`<br>${esc(r.sourceFile)}`:''}</p>`;
    $('#record-prev').disabled=modalIndex===0;$('#record-next').disabled=modalIndex===modalItems.length-1;recordDialog.scrollTop=0;
  }
  function closeRecord(){recordDialog.close();setHistory('replaceState','#'+state.view);}
  function moveRecord(delta){const n=modalIndex+delta;if(n<0||n>=modalItems.length)return;modalIndex=n;activeRecord=modalItems[n];renderRecord();setHistory('replaceState','#entry/'+encodeURIComponent(activeRecord.id),{view:state.view});}
  function startPresentation(){if(!visible.length)return;slides=[...visible,{id:'now',kind:'now',title:{bg:'В момента',en:'Current activities'},date:dateISO()}];slideIndex=0;renderSlide();presentationDialog.showModal();$('#close-presentation').focus();}
  function renderSlide(){
    const r=slides[slideIndex];
    $('#slide-content').innerHTML=r.kind==='now'?`<p class="slide-date">${dateLabel(dateISO())}</p><h2 id="slide-title">${t('currently')}</h2><ul class="current-thesis-list">${DATA.students.filter(s=>s.status==='ongoing').map(s=>`<li><strong>${esc(s.student)} · ${s.facultyNumber}</strong>${esc(text(s.title))}</li>`).join('')}</ul><p class="slide-meta">${t('publicationCount',{n:DATA.publications.length})} · ${t('thesisCount',{n:DATA.students.filter(s=>s.status!=='ongoing').length})}</p>`:`<div class="record-badges">${badges(r)}</div><p class="slide-date">${esc(cardDate(r))}</p>${r.student?`<p class="slide-person">${esc(r.student)} · ${r.facultyNumber}</p>`:''}<h2 id="slide-title">${esc(text(r.title))}</h2><p class="slide-meta">${esc(r.kind==='publication'?r.authors+' · '+text(r.venue):r.kind==='student'?(r.academicYear?t('academicYear')+' '+r.academicYear:t('ongoing'))+' · '+t('supervisor')+': '+text(DATA.person.name):text(r.role)||text(r.period)||'')}</p>${r.summary?`<p class="slide-summary">${esc(text(r.summary))}</p>`:''}<div class="slide-actions"><button class="button" data-slide-details="${r.id}">${t('details')}</button>${r.kind==='publication'?anchor(r.primaryUrl,esc(sourceButtonLabel(r)),'button button-primary'):''}</div>`;
    $('#slide-position').textContent=`${slideIndex+1} / ${slides.length}`;$('#slide-prev').disabled=slideIndex===0;$('#slide-next').disabled=slideIndex===slides.length-1;$('#slide-progress').innerHTML=slides.map((s,i)=>`<button data-slide="${i}" class="${i===slideIndex?'active':''}" aria-label="${i+1}: ${esc(text(s.title))}"${i===slideIndex?' aria-current="step"':''}></button>`).join('');
  }
  function moveSlide(delta){slideIndex=Math.max(0,Math.min(slides.length-1,slideIndex+delta));renderSlide();}
  function reset(){state.query='';state.category='all';state.year='all';state.degree='all';state.status='all';state.publicationType='all';render();}
  function navigate(view){if(recordDialog.open)recordDialog.close();if(presentationDialog.open)presentationDialog.close();state.view=view;state.sort=view==='timeline'?'oldest':'newest';state.query='';state.category='all';state.year='all';state.degree='all';state.status='all';state.publicationType='all';setHistory('pushState','#'+view);render();window.scrollTo({top:0,behavior:motion()});}
  function route(){let h;try{h=decodeURIComponent(location.hash.slice(1));}catch{h='timeline';}if(h.startsWith('entry/')){if(!$('#view-container').children.length)render();openRecord(h.slice(6),{hash:false});return;}const next=views.includes(h)?h:'timeline';if(recordDialog.open)recordDialog.close();if(presentationDialog.open)presentationDialog.close();state.view=next;state.sort=next==='timeline'?'oldest':'newest';render();}
  function changeLanguage(lang){if(!['bg','en'].includes(lang)||lang===state.lang)return;state.lang=lang;savePreference();const url=new URL(location.href);url.searchParams.set('lang',lang);setHistory('replaceState',url);render({preserveScroll:true});}
  function showToast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3500);}
  async function copyRecord(){try{if(navigator.clipboard?.writeText&&location.protocol!=='file:')await navigator.clipboard.writeText(location.href);else{const el=document.createElement('textarea');el.value=location.href;el.style.cssText='position:fixed;opacity:0';recordDialog.appendChild(el);el.select();const ok=document.execCommand('copy');el.remove();if(!ok)throw Error('copy');}showToast(t(location.protocol==='file:'?'localLinkCopied':'linksCopied'));}catch{showToast(t('copyFallback'));}}
  function printCv(){
    const career=chronological(DATA.events.filter(r=>r.kind==='career')).reverse(),pubs=chronological(DATA.publications).reverse(),past=chronological(DATA.students.filter(r=>r.status!=='ongoing')).reverse(),current=DATA.students.filter(r=>r.status==='ongoing'),projects=chronological(DATA.projects).reverse(),events=chronological(DATA.events.filter(r=>r.kind==='event'&&r.date)).reverse();
    const studentHtml=r=>`<div class="print-item"><h3>${esc(r.student)} (${r.facultyNumber}) — ${t(r.degree||'unknownDegree')}</h3><p class="original-title">${esc(text(r.title))}</p><p class="print-meta">${r.academicYear?`${t('academicYear')}: ${r.academicYear}. `:''}${r.status==='ongoing'?t('ongoing'):t('reviewDate')+': '+dateLabel(r.date)}${r.confirmationPending?' · '+t('needsConfirmation'):''}.</p>${r.summary?`<p>${esc(text(r.summary))}</p>`:''}</div>`;
    const activityHtml=r=>`<div class="print-item"><h3>${esc(cardDate(r))} — ${esc(text(r.title))}</h3><p>${esc(text(r.role))}${r.projectCode?' · '+esc(r.projectCode):''}</p><p>${esc(text(r.summary))}</p>${r.dateBasis==='programme-period'?`<p class="print-meta">${esc(dateNote(r))}</p>`:''}</div>`;
    $('#print-content').innerHTML=`<h1>${esc(text(DATA.person.name))}</h1><p>${esc(text(DATA.person.title))}, ${esc(text(DATA.person.institution))}</p><p>${esc(DATA.person.email)} · ORCID ${esc(DATA.person.orcid)}</p><h2>${t('educationExperience')}</h2>${career.map(r=>`<div class="print-item"><h3>${esc(text(r.period)||dateLabel(r.date))} — ${esc(text(r.title))}</h3><p>${esc(text(r.summary))}</p></div>`).join('')}<h2>${t('projects')} (${projects.length})</h2>${projects.map(activityHtml).join('')}<h2>${t('publications')} (${pubs.length})</h2>${pubs.map(r=>`<div class="print-item"><h3>${r.year} — ${esc(text(r.title))}</h3><p>${esc(r.authors)}. ${esc(text(r.venue))}${r.pages?', '+esc(r.pages):''}.</p><p class="print-meta">${r.doi?'DOI: '+esc(r.doi):esc(r.primaryUrl)}</p></div>`).join('')}<h2>${t('thesisSupervision')} (${past.length})</h2><p class="print-meta">${t('reviewDateNote')}</p>${past.map(studentHtml).join('')}${current.length?`<h2>${t(DATA.currentStudentCountNeedsConfirmation?'currentTopics':'currentStudents')} (${current.length})</h2>${current.map(studentHtml).join('')}`:''}${events.length?`<h2>${t('activities')}</h2>${events.map(activityHtml).join('')}`:''}<p class="print-meta">${t('updated',{date:dateLabel(DATA.snapshot)})}</p>`;window.print();
  }
  document.addEventListener('click',e=>{
    const lang=e.target.closest('[data-lang]');if(lang){changeLanguage(lang.dataset.lang);return;}
    const view=e.target.closest('[data-view]');if(view){navigate(view.dataset.view);return;}
    const open=e.target.closest('[data-open]');if(open){if(Date.now()<blockClickUntil){e.preventDefault();return;}openRecord(open.dataset.open);return;}
    const design=e.target.closest('[data-design]');if(design){state.design=design.dataset.design;savePreference();render();return;}
    const category=e.target.closest('[data-category]');if(category){state.category=category.dataset.category;render();return;}
    const year=e.target.closest('[data-year]');if(year){jumpYear(year.dataset.year);return;}
    const resetButton=e.target.closest('[data-reset]');if(resetButton){reset();return;}
    const slide=e.target.closest('[data-slide]');if(slide){slideIndex=Number(slide.dataset.slide);renderSlide();return;}
    const slideDetails=e.target.closest('[data-slide-details]');if(slideDetails){presentationDialog.close();openRecord(slideDetails.dataset.slideDetails);}
  });
  $('#search-input').addEventListener('input',e=>{state.query=e.target.value;render();});
  for(const[id,key]of [['year-filter','year'],['degree-filter','degree'],['status-filter','status'],['publication-type-filter','publicationType'],['sort-filter','sort']])$('#'+id).addEventListener('change',e=>{state[key]=e.target.value;render();});
  $('#reset-filters').addEventListener('click',reset);$('#present-button').addEventListener('click',startPresentation);$('#now-button').addEventListener('click',()=>jumpYear('now'));
  $('#scroll-prev').addEventListener('click',()=>$('.timeline-viewport')?.scrollBy({left:-620,behavior:motion()}));$('#scroll-next').addEventListener('click',()=>$('.timeline-viewport')?.scrollBy({left:620,behavior:motion()}));
  $('#close-record').addEventListener('click',closeRecord);$('#record-prev').addEventListener('click',()=>moveRecord(-1));$('#record-next').addEventListener('click',()=>moveRecord(1));$('#copy-record').addEventListener('click',copyRecord);
  recordDialog.addEventListener('cancel',e=>{e.preventDefault();closeRecord();});recordDialog.addEventListener('click',e=>{if(e.target!==recordDialog)return;const r=recordDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeRecord();});
  $('#close-presentation').addEventListener('click',()=>presentationDialog.close());$('#slide-prev').addEventListener('click',()=>moveSlide(-1));$('#slide-next').addEventListener('click',()=>moveSlide(1));$('#print-button').addEventListener('click',printCv);
  document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(presentationDialog.open){if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();moveSlide(1);}if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();moveSlide(-1);}if(e.key==='Home'){e.preventDefault();slideIndex=0;renderSlide();}if(e.key==='End'){e.preventDefault();slideIndex=slides.length-1;renderSlide();}}else if(recordDialog.open){if(e.key==='ArrowRight'){e.preventDefault();moveRecord(1);}if(e.key==='ArrowLeft'){e.preventDefault();moveRecord(-1);}}});
  window.addEventListener('hashchange',route);window.addEventListener('popstate',route);window.addEventListener('resize',updateMapControls);
  $$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));route();
})();
