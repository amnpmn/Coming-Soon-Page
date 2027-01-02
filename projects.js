// Build links, filters and case studies from the same record.
function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}
const features = document.querySelector('.work-features');
const rows = document.querySelector('.work-index');
const tags = new Set(window.portfolio.flatMap(item => item.tags));
for (const tag of tags) {
  const button = element('button', '', tag[0].toUpperCase() + tag.slice(1));
  button.dataset.filter = tag;
  button.setAttribute('aria-pressed', 'false');
  document.querySelector('.work-filter').append(button);
}
for (const item of window.portfolio) {
  const card = element('article', item.featured ? 'work-feature' : '');
  card.dataset.kind = item.tags.join(' ');
  const trigger = element('a', '');
  trigger.href = '#' + item.id;
  trigger.dataset.projectLink = '';
  trigger.setAttribute('aria-haspopup', 'dialog');
  const copy = element('div', 'work-feature-copy');
  const heading = element('h2', '', item.title);
  heading.id = 'work-' + item.id + '-title';
  trigger.setAttribute('aria-labelledby', heading.id);
  copy.append(element('p','work-meta',item.meta), heading);
  trigger.append(window.projectCover(item));
  trigger.append(copy);
  const tail = copy;
  if (item.summary) tail.append(element('p','work-description',item.summary));
  const arrow = element('span','work-arrow',item.featured ? '↗' : '+');
  arrow.setAttribute('aria-hidden','true');
  tail.append(arrow);
  card.append(trigger);
  (item.featured ? features : rows).append(card);

  const dialog = element('dialog','work-dialog');
  dialog.dataset.project = item.id;
  if(item.art)dialog.dataset.art=item.art;
  const frame = element('div','work-dialog-frame');
  const close = element('button','work-close');
  close.dataset.projectClose = '';
  close.setAttribute('aria-label','Close ' + item.title);
  const title = element('h2','',item.title);
  title.id = 'case-' + item.id;
  title.tabIndex = -1;
  dialog.setAttribute('aria-labelledby', title.id);
  frame.append(close, element('p','work-meta', item.meta), title);
  if (item.intro || item.summary) frame.append(element('p','work-deck',item.intro || item.summary));
  if (item.links?.length) {
    const actions = element('div','work-actions');
    for (const link of item.links) {
      const a = element('a','button outline', link.label + (link.download ? ' ↓' : ''));
      a.href = link.href;
      if (link.download) a.download = '';
      else if (!link.href.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; }
      actions.append(a);
    }
    frame.append(actions);
  }
  if (item.video) {
    const video = element('video','');
    video.controls = video.playsInline = true;
    video.preload = 'none';
    video.src = item.video;
    video.setAttribute('aria-label',item.title);
    frame.append(video);
  }
  if (item.result) {
    const line = element('p','work-result');
    line.append(element('strong','',item.result[0]),item.result[1]);
    frame.append(line);
  }
  if (item.heading) frame.append(element('h3','',item.heading));
  for (const text of item.paragraphs || []) frame.append(element('p','',text));
  dialog.append(frame);
  document.querySelector('.work-page').append(dialog);
}
features.hidden = !features.children.length;
rows.hidden = !rows.children.length;


const filterBar = document.querySelector('.work-filter');
const filterStatus = document.querySelector('#work-filter-status');
const projects = [...document.querySelectorAll('[data-kind]')];
const projectGroups = [...document.querySelectorAll('[data-project-group]')];
const projectLinks = new Map([...document.querySelectorAll('[data-project-link]')]
  .map(link => [link.hash.slice(1), link]));
const projectDialogs = new Map([...document.querySelectorAll('dialog[data-project]')]
  .map(dialog => [dialog.dataset.project, dialog]));
let activeProject = null;

filterBar.addEventListener('click', event => {
  const selected = event.target.closest('button[data-filter]');
  if (!selected || selected.getAttribute('aria-pressed') === 'true') return;

  filterBar.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
  selected.setAttribute('aria-pressed', 'true');

  const filter = selected.dataset.filter;
  const before = new Map(projects.map(card => [card, card.getBoundingClientRect()]));
  let visibleCount = 0;
  for (const project of projects) {
    project.hidden = filter !== 'all' && !project.dataset.kind.split(' ').includes(filter);
    if (!project.hidden) visibleCount += 1;
  }

  for (const group of projectGroups) {
    group.hidden = !group.querySelector('[data-kind]:not([hidden])');
  }

  // Move surviving rows from their old positions, then unfold new ones.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let index = 0;
    for (const card of projects) {
      card.getAnimations().forEach(animation => animation.cancel());
      if (card.hidden) continue;
      const from = before.get(card), to = card.getBoundingClientRect();
      const start = from.width
        ? { transform: 'translate(' + (from.x-to.x) + 'px,' + (from.y-to.y) + 'px)' }
        : { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(22px)' };
      card.animate([start, {clipPath:'inset(0)',transform:'none'}],
        { duration: 530, delay: Math.min(index++,6)*36, easing:'cubic-bezier(.18,.76,.22,1)',fill:'backwards' });
    }
  }
  filterStatus.textContent = `${visibleCount} ${visibleCount === 1 ? 'project' : 'projects'} shown`;
});
filterBar.hidden = document.documentElement.dataset.view === 'finance';

function closeActiveProject(restoreFocus) {
  const previous = activeProject;
  activeProject = null;
  previous.querySelector("video")?.pause();
  previous.close();

  if (restoreFocus) {
    const trigger = projectLinks.get(previous.dataset.project);
    const focusTarget = trigger.closest('[hidden]')
      ? filterBar.querySelector('[aria-pressed="true"]')
      : trigger;
    focusTarget.focus({ preventScroll: true });
  }
}

function syncProjectFromLocation() {
  const project = projectDialogs.get(location.hash.slice(1)) ?? null;
  if (activeProject === project) return;
  if (activeProject) closeActiveProject(!project);
  if (!project) return;

  activeProject = project;
  const cover=projectLinks.get(project.dataset.project)?.querySelector('.work-cover');
  if(cover){
    const style=getComputedStyle(cover);
    project.style.background='linear-gradient(#080c1433,#080c14b8),'+style.backgroundImage+','+style.backgroundColor;
  }
  project.showModal();
  project.scrollTop = 0;
  project.querySelector('h2').focus({ preventScroll: true });
}

function dismissProject() {
  if (!activeProject) return;

  const key = activeProject.dataset.project;
  closeActiveProject(true);

  if (history.state?.projectCase === key) {
    history.back();
    return;
  }

  const url = new URL(location.href);
  url.hash = '';
  history.replaceState(history.state, '', url);
}

for (const [key, link] of projectLinks) {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || location.hash === link.hash) return;

    event.preventDefault();
    history.pushState({ ...history.state, projectCase: key }, '', link.hash);
    syncProjectFromLocation();
  });
}

for (const dialog of projectDialogs.values()) {
  dialog.querySelector('[data-project-close]').addEventListener('click', dismissProject);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismissProject();
  });

  let pointerStartedOnBackdrop = false;
  dialog.addEventListener('pointerdown', event => {
    pointerStartedOnBackdrop = event.target === dialog;
  });
  dialog.addEventListener('click', event => {
    if (pointerStartedOnBackdrop && event.target === dialog) dismissProject();
  });
}

window.addEventListener('hashchange', syncProjectFromLocation);
window.addEventListener('popstate', syncProjectFromLocation);
syncProjectFromLocation();
