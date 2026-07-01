const statusLabels = { completed: '완료', ongoing: '진행 중', proposal: '제안·기획' };

async function getPortfolio() {
  const response = await fetch('data/projects.json');
  if (!response.ok) throw new Error(`프로젝트 데이터를 불러오지 못했습니다: ${response.status}`);
  const data = await response.json();
  return {
    projects: data.projects.filter(item => item.visibility === 'public'),
    solutions: data.solutions.filter(item => item.visibility === 'public')
  };
}

function tags(items = []) { return items.map(item => `<span>${item}</span>`).join(''); }

function projectCard(project) {
  const link = project.detailEnabled ? `<a class="project-link" href="project.html?slug=${encodeURIComponent(project.slug)}">프로젝트 자세히 보기 <span aria-hidden="true">↗</span></a>` : '';
  return `<article class="portfolio-card" data-status="${project.status}" data-category="${project.category.join('|')}">
    <div class="project-cover"><span>${project.id}</span><small>CONIX PROJECT</small></div>
    <div class="project-card-body"><div class="project-meta"><span class="status-badge status-${project.status}">${statusLabels[project.status]}</span><time>${project.period.label}</time></div>
    <h2>${project.titleKo}</h2><p>${project.summary}</p><div class="tag-list">${tags(project.category)}</div>${link}</div>
  </article>`;
}

function solutionCard(solution) {
  return `<article class="solution-card"><span class="num">${solution.id}</span><h3>${solution.titleKo}</h3><p>${solution.summary}</p><div class="tag-list">${tags(solution.tags)}</div></article>`;
}

async function renderPortfolioPage() {
  const grid = document.querySelector('#project-grid'); if (!grid) return;
  try {
    const { projects, solutions } = await getPortfolio();
    const categories = [...new Set(projects.flatMap(project => project.category))];
    grid.innerHTML = projects.map(projectCard).join('');
    document.querySelector('#category-filters').innerHTML = `<button class="filter-button active" data-category="all">전체 분야</button>${categories.map(category => `<button class="filter-button" data-category="${category}">${category}</button>`).join('')}`;
    document.querySelector('#solution-grid').innerHTML = solutions.map(solutionCard).join('');
    setupFilters(projects);
  } catch (error) { grid.innerHTML = `<p class="empty-state">프로젝트 정보를 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</p>`; console.error(error); }
}

function setupFilters(projects) {
  let selectedStatus = 'all'; let selectedCategory = 'all';
  const apply = () => {
    let count = 0;
    document.querySelectorAll('.portfolio-card').forEach(card => { const visible = (selectedStatus === 'all' || card.dataset.status === selectedStatus) && (selectedCategory === 'all' || card.dataset.category.split('|').includes(selectedCategory)); card.hidden = !visible; if (visible) count++; });
    document.querySelector('#project-empty').hidden = count > 0;
  };
  document.querySelectorAll('[data-status-filter]').forEach(button => button.addEventListener('click', () => { document.querySelectorAll('[data-status-filter]').forEach(item => item.classList.remove('active')); button.classList.add('active'); selectedStatus = button.dataset.statusFilter; apply(); }));
  document.querySelector('#category-filters').addEventListener('click', event => { const button = event.target.closest('button'); if (!button) return; document.querySelectorAll('#category-filters button').forEach(item => item.classList.remove('active')); button.classList.add('active'); selectedCategory = button.dataset.category; apply(); });
}

async function renderFeaturedProjects() {
  const target = document.querySelector('#featured-projects'); if (!target) return;
  const { projects, solutions } = await getPortfolio();
  target.innerHTML = projects.filter(project => project.featured).slice(0, 3).map(projectCard).join('');
  const solutionTarget = document.querySelector('#home-solutions'); if (solutionTarget) solutionTarget.innerHTML = solutions.map(solutionCard).join('');
}

async function renderProjectDetail() {
  const target = document.querySelector('#project-detail'); if (!target) return;
  const slug = new URLSearchParams(location.search).get('slug'); const { projects } = await getPortfolio();
  const project = projects.find(item => item.slug === slug && item.detailEnabled);
  if (!project) { target.innerHTML = `<div class="empty-state"><h1>프로젝트를 찾을 수 없습니다.</h1><a class="btn btn-primary" href="projects.html">목록으로 돌아가기</a></div>`; return; }
  document.title = `${project.titleKo} | CONIX`;
  target.innerHTML = `<section class="page-hero project-detail-hero"><div class="container"><span class="eyebrow">${project.id} · ${statusLabels[project.status]}</span><h1>${project.titleKo}</h1><p>${project.summary}</p><div class="tag-list light">${tags(project.category)}</div></div></section>
  <section class="content-section"><div class="container detail-layout"><aside><dl><dt>기간</dt><dd>${project.period.label}</dd>${project.client && project.client !== '비공개' ? `<dt>발주기관</dt><dd>${project.client}</dd>` : ''}<dt>상태</dt><dd>${statusLabels[project.status]}</dd></dl></aside><div><section class="detail-block"><span class="eyebrow dark">SCOPE</span><h2>주요 수행범위</h2><ul class="detail-list">${project.scope.map(item => `<li>${item}</li>`).join('')}</ul></section><section class="detail-block"><span class="eyebrow dark">OUTCOMES</span><h2>주요 성과</h2><ul class="outcome-grid">${project.outcomes.map(item => `<li>${item}</li>`).join('')}</ul></section><div class="tag-list">${tags(project.tags)}</div></div></div></section>`;
}

document.addEventListener('DOMContentLoaded', () => { renderPortfolioPage(); renderFeaturedProjects(); renderProjectDetail(); });
