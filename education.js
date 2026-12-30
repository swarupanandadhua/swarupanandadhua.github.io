(() => {
  'use strict';
  const root = document.querySelector('[data-education-root]');
  if (!root) return;
  const $ = id => document.getElementById(id);
  const node = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const search = $('education-search'), status = $('education-status');
  const stageNav = $('education-stages'), library = $('education-resources'), blueprint = $('education-blueprint');
  const norm = text => String(text).normalize('NFKC').toLocaleLowerCase();
  const local = new URL('.', location.href);
  async function json(path) {
    const response = await fetch(new URL(path, local));
    if (!response.ok) throw new Error(path + ' unavailable (' + response.status + ')');
    return response.json();
  }
  function anchor(label, id, cls) {
    const a = node('a', label, cls); a.href = '#' + id;
    return a;
  }
  function addQuiz(parent, question, i, resourceId) {
    const field = node('fieldset', null, 'education-quiz');
    field.append(node('legend', 'Question ' + (i + 1)), node('p', question.prompt, 'education-question'));
    const group = 'quiz-' + resourceId + '-' + i;
    for (const [j, text] of question.options.entries()) {
      const label = node('label', null, 'education-answer');
      const radio = node('input');
      radio.type = 'radio'; radio.name = group; radio.value = String(j);
      label.append(radio, node('span', text));
      field.append(label);
    }
    const button = node('button', 'Check answer', 'education-check'); button.type = 'button';
    const out = node('p', null, 'education-feedback'); out.setAttribute('role','status'); out.setAttribute('aria-live','polite');
    button.addEventListener('click', () => {
      const chosen = field.querySelector('input:checked');
      if (!chosen) {
        delete out.dataset.correct; out.textContent = 'Choose an answer first.'; return;
      }
      const correct = Number(chosen.value) === question.answerIndex;
      out.dataset.correct = String(correct);
      out.textContent = (correct ? 'Correct. ' : 'Not quite. ') +
        'Answer: ' + question.options[question.answerIndex] + '. ' + question.explanation;
    });
    field.append(button, out); parent.append(field);
  }
  Promise.all([json('catalog.json'), json('resources.json')]).then(([catalog, data]) => {
    if (catalog.schema !== 1 || data.schema !== 1 || catalog.id !== data.id || !Array.isArray(catalog.stages) || !Array.isArray(data.resources)) throw new Error('Invalid catalog');
    const resources = data.resources.filter(r => r.status === 'available');
    const byId = new Map(resources.map(r => [r.id,r]));
    const byStage = new Map(catalog.stages.map(s=>[s.id,s]));
    const resourceItems = [], stageItems = [], navItems = [];
    stageNav.replaceChildren(); library.replaceChildren(); blueprint.replaceChildren();
    function addNav(id, label) {
      const a = anchor(label, id, 'education-chip');
      stageNav.append(a); navItems.push([id,a]);
    }
    addNav('all','All');
    catalog.stages.forEach(s => addNav(s.id,s.label));
    for (const resource of resources) {
      const stage = byStage.get(resource.stage);
      if (!stage) continue;
      const subject = stage.subjects.find(s=>s.id===resource.subject);
      if (!subject) continue;
      const item = node('details', null, 'education-resource'); item.id = resource.id;
      const summary = node('summary');
      summary.append(node('span', stage.label+' · '+subject.label+' · '+resource.minutes+' min', 'education-subtitle'),node('h3',resource.title));
      const model = node('div',null,'education-model');
      model.append(node('h4','Understand'),node('p',resource.concept));
      const ex = node('div',null,'education-example');
      ex.append(node('h4','Worked example'),node('p',resource.example));
      const activity = node('div',null,'education-activity');
      activity.append(node('h4','Try it'),node('p',resource.activity));
      model.append(ex,activity);
      resource.questions.forEach((q,i)=>addQuiz(model,q,i,resource.id));
      item.append(summary,model);
      library.append(item);
      resourceItems.push({item,resource,text:norm([resource.title,stage.label,subject.label,resource.concept].join(' '))});
    }
    for (const stage of catalog.stages) {
      const section = node('article',null,'education-stage'); section.id = stage.id;
      const head = node('header',null,'education-stage-header');
      head.append(node('h3',stage.label),node('small',stage.subjects.length+' subject groups'));
      const list = node('ul',null,'education-subjects'), subItems = [];
      for (const sub of stage.subjects) {
        const row = node('li',null,'education-subject');
        const sh = node('div',null,'education-subject-head');
        const ready = sub.resourceIds.some(id=>byId.has(id));
        const tag = node('span',ready?'Starter available':'Planned','education-tag'); tag.dataset.ready=String(ready);
        sh.append(node('h4',sub.label),tag);
        row.append(sh,node('p',sub.outline));
        const labels = [];
        for (const id of sub.resourceIds) {
          const res = byId.get(id);
          if (res) {row.append(anchor('Open: '+res.title,res.id)); labels.push(res.title);}
        }
        list.append(row);subItems.push({row,text:norm([stage.label,sub.label,sub.outline,...labels].join(' '))});
      }
      section.append(head,list);blueprint.append(section);stageItems.push({section,stage,subItems});
    }
    const emptyLibrary=node('p','No published starter lessons match this filter.','education-blank');
    const emptyBlueprint=node('p','No blueprint topics match this filter.','education-blank');
    library.append(emptyLibrary);blueprint.append(emptyBlueprint);
    function active() {
      let hash;
      try {hash=decodeURIComponent(location.hash.slice(1));} catch (_) {hash='';}
      return byStage.has(hash)?hash:(byId.has(hash)?byId.get(hash).stage:'all');
    }
    function filter() {
      const stageId=active(), words=norm(search.value).trim().split(/\s+/).filter(Boolean);
      const matches = text => words.every(w=>text.includes(w));
      const inStage = id=>stageId==='all'||stageId===id;
      let rCount=0,sCount=0;
      for (const {item,resource,text} of resourceItems) {
        item.hidden=!(inStage(resource.stage)&&matches(text)); if (!item.hidden) rCount++;
      }
      for (const {section,stage,subItems} of stageItems) {
        let n=0;for (const {row,text} of subItems) {row.hidden=!matches(text);if(!row.hidden)n++}
        section.hidden=!(inStage(stage.id)&&n);if(!section.hidden)sCount+=n;
      }
      for (const [id,a] of navItems) {
        if(id===stageId)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
      }
      emptyLibrary.hidden=rCount>0;emptyBlueprint.hidden=sCount>0;
      status.textContent=rCount+' starter lesson'+(rCount===1?'':'s')+' · '+sCount+' subject group'+(sCount===1?'':'s');
    }
    function route() {
      search.value='';filter();
      const id=location.hash.slice(1);
      if(byId.has(id)){
        const item=document.getElementById(id);if(item){item.open=true;requestAnimationFrame(()=>item.scrollIntoView({block:'start'}))}
      }
    }
    search.addEventListener('input',filter);
    window.addEventListener('hashchange',route);
    document.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='/'&&!(e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable="true"]'))){e.preventDefault();search.focus()}
      if(e.key==='Escape'&&document.activeElement===search&&search.value){search.value='';filter()}
    });
    route();
  }).catch(error => {
    const alert=node('p','The local learning catalog could not be loaded. Open the website through its server or the packaged app.','education-blank');alert.setAttribute('role','alert');
    blueprint.replaceChildren(alert);status.textContent='Catalog unavailable';console.error(error);
  });
})();
