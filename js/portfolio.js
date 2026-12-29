/**
 * ============================================================================
 * PORTFOLIO.JS — FILTER, PENCARIAN & DETAIL PROYEK IT
 * ============================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('portfolioGrid');
  if (!grid) return;

  const { esc, debounce, openModal } = window.AppUI;
  const db = await CareerStorage.init();
  const projects = (db.projects || []).filter(x => x.visible !== false);
  let activeCat = 'all';
  let query = '';

  const render = () => {
    const list = projects.filter(p =>
      (activeCat === 'all' || p.kategori === activeCat) &&
      (p.nama + p.deskripsi + (p.teknologi || []).join(' ')).toLowerCase().includes(query)
    );

    grid.innerHTML = list.length ? list.map(pr => `
      <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="badge badge-accent">${esc(pr.kategori)}</span>
            <span class="badge badge-green">${esc(pr.status)}</span>
          </div>
          <h2 style="font-size:18px;margin-bottom:8px;">${esc(pr.nama)}</h2>
          <p style="font-size:13.5px;color:var(--text-muted);margin-bottom:12px;">${esc(pr.deskripsi)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${(pr.teknologi || []).map(t => `<span class="badge">${esc(t)}</span>`).join('')}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:12px;border-top:1px solid var(--border);">
          ${pr.slug === 'inventaris-pemindaian-barcode' ? `<a href="${esc(window.ProjectLinks.links(pr).detail)}" class="btn btn-primary btn-sm">Lihat Proyek</a>` : ''}
          ${window.ProjectLinks.links(pr).demo ? `<a href="${esc(window.ProjectLinks.links(pr).demo)}" class="btn btn-outline btn-sm"><i class="fa-solid fa-play"></i> Coba Demo</a>` : ''}
          ${window.ProjectLinks.links(pr).web ? `<a href="${esc(window.ProjectLinks.links(pr).web)}" class="btn btn-outline btn-sm">${esc(window.ProjectLinks.links(pr).webLabel)}</a>` : ''}
          ${pr.repo_url ? `<a href="${esc(pr.repo_url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm"><i class="fa-brands fa-github"></i> Sumber</a>` : ''}
          <button type="button" class="btn ${pr.slug === 'inventaris-pemindaian-barcode' ? 'btn-ghost' : 'btn-primary'} btn-sm" data-proj-id="${esc(pr.id)}"><i class="fa-solid fa-book"></i> ${pr.slug === 'inventaris-pemindaian-barcode' ? 'Ringkasan' : 'Lihat Proyek'}</button>
        </div>
      </article>
    `).join('') : '<div class="card">Tidak ada proyek yang sesuai filter pencarian.</div>';

    grid.querySelectorAll('[data-proj-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pr = projects.find(x => String(x.id) === btn.dataset.projId);
        if (!pr) return;
        openModal(pr.nama, `
          <p style="color:var(--text-muted);margin-bottom:12px;">${esc(pr.deskripsi)}</p>
          ${window.ProjectLinks.links(pr).demo ? `<p><a class="btn btn-outline btn-sm" href="${esc(window.ProjectLinks.links(pr).demo)}">Coba Demo</a></p>` : ''}
          <h4 style="margin-bottom:6px;">Langkah kerja</h4>
          <ul class="bullets" style="margin-bottom:14px;">${(pr.fitur || []).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
          ${[['Latar belakang',pr.latar_belakang],['Tujuan',pr.tujuan],['Peran',pr.peran],['Arsitektur',pr.arsitektur],['Tantangan',pr.tantangan],['Solusi',pr.solusi],['Hasil',pr.hasil]].filter(([,v])=>v).map(([k,v])=>`<p style="margin-bottom:8px"><strong>${esc(k)}</strong> · ${esc(v)}</p>`).join('')}
          <p style="margin-bottom:8px;"><strong>Keterangan</strong> ${esc(pr.dokumentasi)}</p>
          <p><strong>Keahlian</strong> ${(pr.teknologi || []).map(t => esc(t)).join(', ')}</p>
        `);
      });
    });
  };

  render();
  if(location.hash)Array.from(grid.querySelectorAll('[data-proj-id]')).find(b=>b.dataset.projId===location.hash.slice(1))?.click();
  document.querySelectorAll('#projectFilters .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#projectFilters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCat = btn.dataset.cat;
      render();
    });
  });

  document.getElementById('projectSearchInput')?.addEventListener('input', debounce(e => {
    query = e.target.value.trim().toLowerCase();
    render();
  }, 150));
});
