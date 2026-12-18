function bindPage() {
  const panel = $('dialog'), menu = $('.menu');
  menu.onclick = () => menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded') !== 'true');
  bindSearch();
  if (panel) drawWordmark();
  window.onhashchange = null;
  if (!panel) return;
  function route() {
    menu.setAttribute('aria-expanded',false);
    const page = location.hash.slice(1);
    if (page === 'assets') return location.replace('assets/');
    const selected = [...panel.querySelectorAll('section')].find(s => s.id === page);
    if (!selected) return panel.close();
    for (const s of panel.querySelectorAll('section')) s.hidden = selected !== s;
    $('#heading').textContent = page[0].toUpperCase()+page.slice(1);
    panel.showModal();
    panel.scrollTop = 0;
  }
  $('.close').onclick = () => panel.close();
  panel.onclick = e => {
    if (e.target !== panel) return;
    const {left, right, top, bottom} = panel.getBoundingClientRect();
    if (e.clientX < left || e.clientX >= right || e.clientY < top || e.clientY >= bottom) panel.close();
  };
  panel.onclose = () => {if (!panel.open) history.replaceState(null,'',location.pathname+location.search)};
  window.onhashchange = route;
  $('nav').onclick = () => menu.setAttribute('aria-expanded',false);
  route();
}

function bindSearch(){
  const search=document.querySelector('input[type=search]');
  if(search){
    const entries=[...document.querySelectorAll('.entry')];
    search.hidden=false;
    function filter(){
      const term=search.value.trim().toLowerCase();
      for(const item of entries) item.hidden=!item.textContent.toLowerCase().includes(term);
      document.querySelector('[role=status]').hidden=entries.some(item=>!item.hidden);
    }
    search.addEventListener('input',filter);
    filter();
  }
}

// Only replace page content. The painting, canvases and motion control stay mounted.
const rootPath = new URL('../', document.currentScript.src).pathname;
let activePath = location.pathname;
let pending;
history.scrollRestoration = 'manual';
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') $('.menu').setAttribute('aria-expanded','false');
});
bindPage();

async function navigate(url, restore) {
  pending?.abort();
  const request = pending = new AbortController();
  try {
    const response = await fetch(url, {signal:request.signal});
    if (!response.ok) throw Error(response.status);
    const html = await response.text();
    if (request.signal.aborted) return;
    const template = document.createElement('template');
    template.innerHTML = html;
    const page = template.content;
    const content = page.querySelector('article,main');
    const header = page.querySelector('header');
    if (!header || !content) throw Error('Missing page content');
    const current = $('article,main');
    const fade = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (fade) {
      const outgoing = current.animate([{opacity:getComputedStyle(current).opacity}, {opacity:0}],
        {duration:100, easing:'ease-in', fill:'forwards'});
      request.signal.addEventListener('abort', () => outgoing.cancel(), {once:true});
      await outgoing.finished;
      if (request.signal.aborted) return;
    }
    if (!restore) {
      history.replaceState({y:scrollY, term:$('input[type=search]')?.value}, '', location.href);
      history.pushState({}, '', url);
    }
    activePath = url.pathname;
    document.title = page.querySelector('title').textContent;
    for (const meta of page.querySelectorAll('link[rel="canonical"],meta[name="description"],meta[property^="og:"]')) {
      const attr = meta.hasAttribute('property') ? 'property' : meta.hasAttribute('rel') ? 'rel' : 'name';
      document.head.querySelector(`[${attr}="${meta.getAttribute(attr)}"]`)?.replaceWith(meta);
    }
    document.body.classList.toggle('collection', content.matches('article'));
    $('dialog')?.remove();
    $('header').replaceWith(header);
    current.replaceWith(content);
    if (fade) content.animate([{opacity:0}, {opacity:1}], {duration:180, easing:'ease-out'});
    const dialog = page.querySelector('dialog');
    if (dialog) document.body.append(dialog);
    if (restore?.term) $('input[type=search]').value = restore.term;
    bindPage();
    scrollTo(0, restore?.y || 0);
  } catch (error) {
    if (!request.signal.aborted) location.assign(url);
  }
}

document.addEventListener('click', e => {
  const link = e.target.closest('a[href]');
  if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(rootPath)) return;
  const path = url.pathname.slice(rootPath.length);
  if (!/^(?:index\.html|assets\/(?:[\w-]+\.html)?)?$/.test(path)) return;
  if (url.pathname === activePath) {
    pending?.abort();
    if (!url.hash) { e.preventDefault(); scrollTo(0,0); }
    return;
  }
  e.preventDefault();
  navigate(url);
});
window.addEventListener('popstate', e => {
  pending?.abort();
  if (location.pathname !== activePath) navigate(new URL(location.href), e.state || {});
});
