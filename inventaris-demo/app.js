'use strict';
const INV_KEY = 'inventaris_gudang_demo_v1';
    const DEFAULT_INV = {
      barang: [
        { id: 1, kode: 'SKU-001', nama: 'Handheld Barcode Scanner 2D', kategori: 'Perangkat Logistik', stok: 18, min: 10 },
        { id: 2, kode: 'SKU-002', nama: 'Kertas Thermal Resi 100x150mm (Roll)', kategori: 'Operasional', stok: 7, min: 15 },
        { id: 3, kode: 'SKU-003', nama: 'Kardus Packing Standar M', kategori: 'Kemasan', stok: 120, min: 30 },
        { id: 4, kode: 'SKU-004', nama: 'Lakban Bening Heavy Duty', kategori: 'Kemasan', stok: 8, min: 12 }
      ],
      tx: [
        { waktu: '2026-12-01 09:15', barang: 'Handheld Barcode Scanner 2D', tipe: 'masuk', qty: 10, ket: 'Restock Vendor' },
        { waktu: '2026-12-02 14:20', barang: 'Kertas Thermal Resi 100x150mm (Roll)', tipe: 'keluar', qty: 8, ket: 'Distribusi Meja Sortir' }
      ]
    };

    const loadInv = () => {
      try {
        const raw = localStorage.getItem(INV_KEY);
        if (!raw) { localStorage.setItem(INV_KEY, JSON.stringify(DEFAULT_INV)); return structuredClone(DEFAULT_INV); }
        return JSON.parse(raw);
      } catch { return structuredClone(DEFAULT_INV); }
    };
    const saveInv = d => localStorage.setItem(INV_KEY, JSON.stringify(d));
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

    function render() {
      const d = loadInv();
      const q = (document.getElementById('searchInv').value || '').trim().toLowerCase();
      const lowCount = d.barang.filter(b => b.stok <= b.min).length;
      const totalStok = d.barang.reduce((s, b) => s + Number(b.stok), 0);

      document.getElementById('kpiGrid').innerHTML = `
        <div class="card"><strong>${d.barang.length}</strong><div style="font-size:12px;color:var(--muted);">Total SKU Barang</div></div>
        <div class="card"><strong>${totalStok}</strong><div style="font-size:12px;color:var(--muted);">Total Unit di Gudang</div></div>
        <div class="card"><strong style="color:var(--red);">${lowCount}</strong><div style="font-size:12px;color:var(--muted);">Stok Menipis (Alert)</div></div>
        <div class="card"><strong>${d.tx.length}</strong><div style="font-size:12px;color:var(--muted);">Total Mutasi</div></div>
      `;

      document.getElementById('txBarang').innerHTML = d.barang.map(b => `<option value="${b.id}">${esc(b.kode)} — ${esc(b.nama)} (Stok: ${b.stok})</option>`).join('');

      const list = d.barang.filter(b => (b.kode + b.nama + b.kategori).toLowerCase().includes(q));
      document.getElementById('tblBarang').innerHTML = list.map(b => {
        const isLow = b.stok <= b.min;
        return `
          <tr>
            <td><code>${esc(b.kode)}</code></td>
            <td><strong>${esc(b.nama)}</strong></td>
            <td>${esc(b.kategori)}</td>
            <td><strong>${b.stok}</strong></td>
            <td>${b.min}</td>
            <td><span class="pill ${isLow ? 'pill-low' : 'pill-ok'}">${isLow ? 'Stok Menipis' : 'Aman'}</span></td>
            <td class="no-print"><button type="button" class="btn" style="padding:4px 9px;font-size:12px;" data-delete-item="${Number(b.id)}">Hapus</button></td>
          </tr>
        `;
      }).join('');

      document.getElementById('tblTx').innerHTML = d.tx.slice(0, 15).map(t => `
        <tr>
          <td>${esc(t.waktu)}</td>
          <td><strong>${esc(t.barang)}</strong></td>
          <td><span class="pill ${t.tipe === 'masuk' ? 'pill-ok' : 'pill-low'}">${t.tipe === 'masuk' ? 'Masuk (+)' : 'Keluar (-)'}</span></td>
          <td>${t.qty}</td>
          <td>${esc(t.ket || '-')}</td>
        </tr>
      `).join('');
    }

    window.delBarang = id => {
      const d = loadInv();
      d.barang = d.barang.filter(x => x.id !== id);
      saveInv(d);
      render();
    };

    document.getElementById('addBarangForm').addEventListener('submit', e => {
      e.preventDefault();
      const d = loadInv();
      d.barang.unshift({
        id: Date.now(),
        kode: document.getElementById('bKode').value.trim(),
        nama: document.getElementById('bNama').value.trim(),
        kategori: document.getElementById('bKategori').value.trim(),
        stok: Number(document.getElementById('bStok').value),
        min: Number(document.getElementById('bMin').value)
      });
      saveInv(d);
      e.target.reset();
      render();
    });

    document.getElementById('txForm').addEventListener('submit', e => {
      e.preventDefault();
      const d = loadInv();
      const id = Number(document.getElementById('txBarang').value);
      const tipe = document.getElementById('txTipe').value;
      const qty = Number(document.getElementById('txQty').value);
      const ket = document.getElementById('txKet').value.trim();
      const b = d.barang.find(x => x.id === id);
      if (!b) return;
      if (tipe === 'keluar' && b.stok < qty) { alert('Stok tidak mencukupi untuk transaksi keluar!'); return; }
      b.stok = tipe === 'masuk' ? b.stok + qty : b.stok - qty;
      d.tx.unshift({ waktu: new Date().toISOString().slice(0,16).replace('T',' '), barang: b.nama, tipe, qty, ket });
      saveInv(d);
      e.target.reset();
      render();
    });

    document.getElementById('scanForm').addEventListener('submit', e => {
      e.preventDefault();
      const code = document.getElementById('scanSku').value.trim().toLowerCase();
      const type = document.getElementById('scanTipe').value;
      const qty = Number(document.getElementById('scanQty').value);
      const data = loadInv();
      const item = data.barang.find(row => row.kode.toLowerCase() === code);
      const feedback = document.getElementById('scanFeedback');

      if (!item) {
        feedback.textContent = `SKU "${document.getElementById('scanSku').value.trim()}" tidak ditemukan. Tambahkan barang terlebih dahulu.`;
        feedback.style.color = 'var(--amber)';
        document.getElementById('scanSku').select();
        return;
      }
      if (!Number.isInteger(qty) || qty < 1) {
        feedback.textContent = 'Jumlah scan harus berupa bilangan bulat minimal 1.';
        feedback.style.color = 'var(--amber)';
        return;
      }
      if (type === 'keluar' && item.stok < qty) {
        feedback.textContent = `Stok ${item.nama} tidak cukup. Stok tersedia: ${item.stok} unit.`;
        feedback.style.color = 'var(--red)';
        return;
      }

      item.stok = type === 'masuk' ? Number(item.stok) + qty : Number(item.stok) - qty;
      data.tx.unshift({
        waktu: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 16),
        barang: item.nama,
        tipe: type,
        qty,
        ket: `Scan SKU ${item.kode}`
      });
      saveInv(data);
      feedback.textContent = `Berhasil: ${item.kode} · ${item.nama} · ${type === 'masuk' ? 'masuk' : 'keluar'} ${qty} unit.`;
      feedback.style.color = 'var(--green)';
      e.target.reset();
      render();
      document.getElementById('scanQty').value = '1';
      document.getElementById('scanSku').focus();
    });

    document.getElementById('searchInv').addEventListener('input', render);
    document.getElementById('resetInvBtn').addEventListener('click', () => {
      localStorage.setItem(INV_KEY, JSON.stringify(DEFAULT_INV));
      render();
    });

    render();
document.addEventListener('click', event => { const button = event.target.closest('[data-delete-item]'); if (button) window.delBarang(Number(button.dataset.deleteItem)); });

