/* Chapter reset is available exclusively in packaged Prajna apps. */
(() => {
  let pending = null;
  const button = (text, cls) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = cls;
    node.textContent = text;
    return node;
  };
  const cancelPending = () => { if (pending) pending(); };
  function add({submenu, title, questions, selections, manual, save, resetView, toast}) {
    if (window.SanskritiAppId !== 'medha') return;
    const ids = new Set(questions.map(q => q.id));
    const reset = button('Reset chapter progress', 'set-button chapter-reset-button');
    reset.setAttribute('aria-label', 'Reset MCQ progress for ' + title);
    const panel = document.createElement('div');
    panel.className = 'chapter-reset-confirm';
    panel.hidden = true;
    const label = document.createElement('p');
    const confirm = button('Reset', 'set-button chapter-reset-confirm-button');
    const cancel = button('Cancel', 'set-button');
    panel.append(label, confirm, cancel);
    const close = (focus = false) => {
      panel.hidden = true;
      reset.setAttribute('aria-expanded', 'false');
      if (pending === close) pending = null;
      if (focus) reset.focus({preventScroll: true});
    };
    reset.setAttribute('aria-expanded', 'false');
    reset.addEventListener('click', () => {
      if (!panel.hidden) { close(true); return; }
      cancelPending();
      const count = [...ids].filter(id => selections.has(id) || manual.has(id)).length;
      if (!count) { toast('No saved progress in this chapter.'); return; }
      label.textContent = 'Clear ' + count + ' saved question' + (count === 1 ? '' : 's') +
        ' in ' + title + '? Other chapters will keep their progress.';
      panel.hidden = false;
      reset.setAttribute('aria-expanded', 'true');
      pending = close;
      cancel.focus({preventScroll: true});
    });
    cancel.addEventListener('click', () => close(true));
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.stopPropagation(); close(true); }
    });
    confirm.addEventListener('click', () => {
      if (panel.hidden) return;
      const previous = [];
      for (const id of ids) {
        if (selections.has(id)) { previous.push([selections,id,selections.get(id)]); selections.delete(id); }
        if (manual.has(id)) { previous.push([manual,id,manual.get(id)]); manual.delete(id); }
      }
      if (!save()) {
        for (const [map,id,value] of previous) map.set(id,value);
        close(true);
        toast('Progress could not be reset.');
        return;
      }
      close();
      resetView();
      toast('Chapter progress reset.');
      reset.focus({preventScroll: true});
    });
    submenu.append(reset, panel);
  }
  window.MedhaChapterReset = {add, cancelPending};
})();
