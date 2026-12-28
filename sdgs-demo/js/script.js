/**
 * ============================================================================
 * SDGs GOAL 1 KABUPATEN TANGERANG 2026 — INTERACTIVE CONTROLLER
 * ============================================================================
 */

'use strict';

(function () {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let mapInstance = null;

  const initNav = () => {
    document.querySelectorAll('.sdg-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sdg-nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.mod-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const target = document.getElementById(btn.dataset.mod);
        target?.classList.add('active');
        document.getElementById('modTitle').textContent = btn.textContent.trim();
        if (btn.dataset.mod === 'mod-peta') {
          setTimeout(initMap, 120);
        }
      });
    });
  };

  const initCharts = (db) => {
    if (typeof Chart === 'undefined') return;
    const trenCtx = document.getElementById('trenChart');
    if (trenCtx) {
      new Chart(trenCtx, {
        type: 'line',
        data: {
          labels: db.trenKemiskinan.map(x => x.tahun),
          datasets: [{
            label: 'Persentase Kemiskinan (%)',
            data: db.trenKemiskinan.map(x => x.pct),
            borderColor: '#E5243B',
            backgroundColor: 'rgba(229, 36, 59, 0.16)',
            fill: true,
            tension: 0.35
          }]
        },
        options: { plugins: { legend: { labels: { color: '#F0F6FC' } } }, scales: { x: { ticks: { color: '#8B949E' } }, y: { ticks: { color: '#8B949E' } } } }
      });
    }

    const kecCtx = document.getElementById('kecChart');
    if (kecCtx) {
      const top = db.kecamatanData.slice(0, 7);
      new Chart(kecCtx, {
        type: 'bar',
        data: {
          labels: top.map(x => x.nama),
          datasets: [{
            label: 'Tingkat Kemiskinan (%)',
            data: top.map(x => x.pct),
            backgroundColor: top.map(x => x.zona === 'merah' ? '#E5243B' : '#D29922')
          }]
        },
        options: { plugins: { legend: { labels: { color: '#F0F6FC' } } }, scales: { x: { ticks: { color: '#8B949E' } }, y: { ticks: { color: '#8B949E' } } } }
      });
    }
  };

  const initMap = () => {
    const el = document.getElementById('sdgsMap');
    if (!el || typeof L === 'undefined') return;
    if (mapInstance) { mapInstance.invalidateSize(); return; }
    const db = SdgsDB.load();
    mapInstance = L.map('sdgsMap').setView([-6.165, 106.54], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(mapInstance);
    db.kecamatanData.forEach(k => {
      const color = k.zona === 'merah' ? '#E5243B' : (k.zona === 'kuning' ? '#D29922' : '#2EA043');
      L.circleMarker([k.lat, k.lng], { radius: 9, color, fillColor: color, fillOpacity: 0.75 })
        .addTo(mapInstance)
        .bindPopup(`<strong>Kec. ${esc(k.nama)}</strong><br>Kemiskinan: ${k.pct}%<br>Estimasi: ${k.jiwa.toLocaleString('id-ID')} jiwa`);
    });
  };

  const renderTables = () => {
    const db = SdgsDB.load();

    document.getElementById('tblPenduduk').innerHTML = db.penduduk.map(p => `
      <tr>
        <td>${esc(p.kodeDemo)}</td><td><strong>${esc(p.nama)}</strong></td><td>${esc(p.kecamatan)}</td>
        <td><span class="pill pill-red">${esc(p.desil)}</span></td>
        <td><span class="pill pill-green">${esc(p.status)}</span></td>
        <td><button type="button" class="btn btn-sm" data-del-pend="${p.id}">Hapus</button></td>
      </tr>
    `).join('');

    document.querySelectorAll('[data-del-pend]').forEach(b => b.addEventListener('click', () => {
      const d = SdgsDB.load();
      d.penduduk = d.penduduk.filter(x => String(x.id) !== b.dataset.delPend);
      SdgsDB.save(d);
      renderTables();
    }));

    document.getElementById('tblBansos').innerHTML = db.bansos.map(b => `
      <tr>
        <td><strong>${esc(b.penerima)}</strong></td><td>${esc(b.program)}</td><td>${esc(b.kecamatan)}</td>
        <td>${esc(b.nominal)}</td><td>${esc(b.jadwal)}</td>
        <td><span class="pill ${b.status === 'Tersalurkan' ? 'pill-green' : 'pill-amber'}">${esc(b.status)}</span></td>
        <td><button type="button" class="btn btn-sm" data-tog-ban="${b.id}">Ubah Status</button></td>
      </tr>
    `).join('');

    document.querySelectorAll('[data-tog-ban]').forEach(b => b.addEventListener('click', () => {
      const d = SdgsDB.load();
      const item = d.bansos.find(x => String(x.id) === b.dataset.togBan);
      if (item) {
        item.status = item.status === 'Tersalurkan' ? 'Pending' : 'Tersalurkan';
        SdgsDB.save(d);
        renderTables();
      }
    }));

    document.getElementById('gridUmkm').innerHTML = db.umkm.map(u => `
      <div class="sdg-card">
        <span class="pill pill-green" style="margin-bottom:6px;">${esc(u.status)}</span>
        <h3 style="font-size:15px;">${esc(u.usaha)}</h3>
        <div style="font-size:12.5px;color:var(--text-muted);margin:4px 0;">Pemilik: ${esc(u.pemilik)} • Kec. ${esc(u.kecamatan)}</div>
        <strong>Omzet: ${esc(u.omzet)}</strong>
      </div>
    `).join('');

    document.getElementById('gridLoker').innerHTML = db.loker.map(l => `
      <div class="sdg-card">
        <h3 style="font-size:15px;">${esc(l.posisi)}</h3>
        <div style="font-size:12.5px;color:var(--text-muted);margin:4px 0;">${esc(l.perusahaan)} • ${esc(l.lokasi)}</div>
        <div style="margin:8px 0;">Gaji: <strong>${esc(l.gaji)}</strong> (${l.pelamar} pelamar)</div>
        <button type="button" class="btn btn-red btn-sm" data-apply-loker="${l.id}">Lamar Sekarang</button>
      </div>
    `).join('');

    document.querySelectorAll('[data-apply-loker]').forEach(b => b.addEventListener('click', () => {
      const d = SdgsDB.load();
      const item = d.loker.find(x => String(x.id) === b.dataset.applyLoker);
      if (item) { item.pelamar += 1; SdgsDB.save(d); renderTables(); }
    }));

    document.getElementById('gridPelatihan').innerHTML = db.pelatihan.map(p => `
      <div class="sdg-card">
        <h3 style="font-size:15px;">${esc(p.judul)}</h3>
        <div style="font-size:12.5px;color:var(--text-muted);margin:4px 0;">${esc(p.penyelenggara)} • ${esc(p.jadwal)}</div>
        <div style="margin:8px 0;">Terdaftar: <strong>${p.terdaftar}</strong> / ${esc(p.kuota)}</div>
        <button type="button" class="btn btn-red btn-sm" data-join-pel="${p.id}">Daftar Pelatihan</button>
      </div>
    `).join('');

    document.querySelectorAll('[data-join-pel]').forEach(b => b.addEventListener('click', () => {
      const d = SdgsDB.load();
      const item = d.pelatihan.find(x => String(x.id) === b.dataset.joinPel);
      if (item) { item.terdaftar += 1; SdgsDB.save(d); renderTables(); }
    }));

    document.getElementById('gridDonasi').innerHTML = db.donasi.map(dn => {
      const pct = Math.min(100, Math.round((dn.terkumpul / dn.target) * 100));
      return `
        <div class="sdg-card">
          <h3 style="font-size:15px;">${esc(dn.program)}</h3>
          <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
          <div style="font-size:12.5px;margin-bottom:10px;">Terkumpul <strong>Rp ${dn.terkumpul.toLocaleString('id-ID')}</strong> dari Rp ${dn.target.toLocaleString('id-ID')} (${pct}%)</div>
          <button type="button" class="btn btn-red btn-sm" data-donasi-id="${dn.id}">Donasi +Rp 100.000</button>
        </div>
      `;
    }).join('');

    document.querySelectorAll('[data-donasi-id]').forEach(b => b.addEventListener('click', () => {
      const d = SdgsDB.load();
      const item = d.donasi.find(x => String(x.id) === b.dataset.donasiId);
      if (item) { item.terkumpul += 100000; item.donatur += 1; SdgsDB.save(d); renderTables(); }
    }));

    document.getElementById('tblPengaduan').innerHTML = db.pengaduan.map(pg => `
      <tr>
        <td><code>${esc(pg.id)}</code></td><td>${esc(pg.pelapor)}</td><td>${esc(pg.kategori)}</td>
        <td>${esc(pg.kecamatan)}</td><td><span class="pill pill-amber">${esc(pg.status)}</span></td>
      </tr>
    `).join('');
  };

  document.addEventListener('DOMContentLoaded', () => {
    const db = SdgsDB.load();
    initNav();
    initCharts(db);
    renderTables();

    document.getElementById('formPenduduk')?.addEventListener('submit', e => {
      e.preventDefault();
      const d = SdgsDB.load();
      const item = Object.fromEntries(new FormData(e.target).entries());
      item.id = Date.now(); item.status = 'Terverifikasi';
      d.penduduk.unshift(item);
      SdgsDB.save(d);
      e.target.reset();
      renderTables();
    });

    document.getElementById('formBansos')?.addEventListener('submit', e => {
      e.preventDefault();
      const d = SdgsDB.load();
      const item = Object.fromEntries(new FormData(e.target).entries());
      item.id = Date.now(); item.status = 'Terverifikasi';
      d.bansos.unshift(item);
      SdgsDB.save(d);
      e.target.reset();
      renderTables();
    });

    document.getElementById('formUmkm')?.addEventListener('submit', e => {
      e.preventDefault();
      const d = SdgsDB.load();
      const item = Object.fromEntries(new FormData(e.target).entries());
      item.id = Date.now(); item.status = 'Aktif Binaan';
      d.umkm.unshift(item);
      SdgsDB.save(d);
      e.target.reset();
      renderTables();
    });

    document.getElementById('formPengaduan')?.addEventListener('submit', e => {
      e.preventDefault();
      const d = SdgsDB.load();
      const item = Object.fromEntries(new FormData(e.target).entries());
      item.id = `TKT-2026-0${d.pengaduan.length + 1}`;
      item.status = 'Diproses';
      d.pengaduan.unshift(item);
      SdgsDB.save(d);
      e.target.reset();
      renderTables();
    });

    document.getElementById('resetSdgsBtn')?.addEventListener('click', () => {
      SdgsDB.reset();
      renderTables();
    });
  });
})();
