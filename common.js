async function loadComponent(id, url) {
  const target = document.getElementById(id); if (!target) return;
  try { const response = await fetch(url); if (!response.ok) throw new Error(`${url}: ${response.status}`); target.innerHTML = await response.text(); if (id === 'header-placeholder') setupHeader(); }
  catch (error) { console.error('공통 영역을 불러오지 못했습니다.', error); }
}
function setupHeader() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.primary-nav a').forEach(link => { if (link.getAttribute('href') === page) link.classList.add('active'); });
  const button = document.querySelector('.menu-toggle'); const nav = document.querySelector('.primary-nav');
  button?.addEventListener('click', () => { const open = button.getAttribute('aria-expanded') === 'true'; button.setAttribute('aria-expanded', String(!open)); button.setAttribute('aria-label', open ? '메뉴 열기' : '메뉴 닫기'); nav?.classList.toggle('open', !open); document.body.classList.toggle('menu-open', !open); });
}
function setupReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { elements.forEach(el => el.classList.add('visible')); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 }); elements.forEach(el => observer.observe(el));
}
document.addEventListener('DOMContentLoaded', async () => { await Promise.all([loadComponent('header-placeholder', 'header.html'), loadComponent('footer-placeholder', 'footer.html')]); setupReveal(); });
