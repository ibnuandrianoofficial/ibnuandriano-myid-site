'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const key = 'ibnu-warehouse-manifest-demo-v2';
  const headers = ['NO','QR CODE','PO NO','PO ITEM','STYLE CODE','SIZE','QUANTITY'];
  const example = [
    ['1','ADIS-001','PO-2401','001','FW-A12','40','12'],
    ['2','ADIS-002','PO-2401','002','FW-A12','41','12'],
    ['3','ADIS-003','PO-2402','001','FW-B08','39','8']
  ];
  const toItem = r => ({no:r[0],code:r[1],po:r[2],item:r[3],style:r[4],size:r[5],qty:Number(r[6]),scans:0});
  const seed = () => ({active:'CONT-DEMO-001',containers:[
    {id:'CONT-DEMO-001',items:example.map(toItem)},
    {id:'CONT-DEMO-002',items:[['1','ADIS-004','PO-2403','001','FW-C10','42','10']].map(toItem)}
  ],log:['Data sintetis dimuat.']});
  let state;
  try { state = JSON.parse(localStorage.getItem(key)); } catch {}
  if (!state || !Array.isArray(state.containers) || !state.containers.length || !Array.isArray(state.log)) state = seed();
  let pending = null, stream = null, frame = 0;
  const save = () => { try { localStorage.setItem(key,JSON.stringify(state)); } catch {} };
  const active = () => state.containers.find(c => c.id === state.active) || state.containers[0];
  const el = (tag,text,cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
  const msg = (text,error = false,id = 'feedback') => { $(id).textContent = text; $(id).classList.toggle('error',error); };
  const log = text => { state.log.unshift(new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}) + ' · ' + text); state.log = state.log.slice(0,50); };
  function render() {
    const c = active(); state.active = c.id;
    $('container').replaceChildren(...state.containers.map(x => { const o = el('option',x.id); o.value = x.id; return o; }));
    $('container').value = c.id;
    const verified = c.items.filter(i => i.scans > 0).length;
    const percent = Math.round(verified / c.items.length * 100);
    $('metrics').replaceChildren(...[[String(state.containers.length).padStart(2,'0'),'Kontainer'],[verified + ' / ' + c.items.length,'Barcode terverifikasi'],[percent + '%','Progres aktif']].map(([v,l]) => {
      const box = el('div',undefined,'metric'); box.append(el('strong',v),el('span',l)); return box;
    }));
    const bar = el('div',undefined,'track'), fill = el('div',undefined,'fill'); fill.style.width = percent + '%'; bar.append(fill);
    bar.setAttribute('role','progressbar'); bar.setAttribute('aria-label','Progres verifikasi'); bar.setAttribute('aria-valuenow',String(percent));
    $('manifest').replaceChildren(el('span',verified + ' dari ' + c.items.length + ' barcode terverifikasi'),bar);
    const query = $('filter').value.trim().toLowerCase();
    $('items').replaceChildren(...c.items.filter(i => [i.code,i.po,i.style].join(' ').toLowerCase().includes(query)).map(i => {
      const tr = el('tr'), first = el('td'), style = el('td'), status = el('td'), action = el('td');
      first.append(el('strong',i.code),el('small',i.po + ' / ' + i.item));
      style.append(el('strong',i.style),el('small','Size ' + i.size));
      status.append(el('span',i.scans ? 'Terverifikasi' : 'Menunggu','status'));
      const button = el('button','Pilih','secondary'); button.type = 'button'; button.onclick = () => { $('sku').value = i.code; $('sku').focus(); };
      action.append(button); tr.append(first,style,el('td',i.qty),status,action); return tr;
    }));
    $('activity').replaceChildren(...state.log.map(t => el('li',t))); save();
  }
  function scan(code) {
    const c = active(), item = c.items.find(i => i.code === code.trim());
    if (!item) return msg('Barcode tidak ditemukan pada kontainer aktif.',true);
    const duplicate = item.scans > 0; item.scans++;
    log((duplicate ? 'Double scan ' + item.code + ' · pengulangan ' + (item.scans - 1) : 'Scan ' + item.code) + ' / ' + c.id);
    render(); msg(duplicate ? 'Double scan: barcode sudah terverifikasi. Pengulangan ' + (item.scans - 1) + '.' : 'Barcode berhasil diverifikasi.',duplicate);
    $('sku').value = ''; $('sku').focus();
  }
  $('scanForm').onsubmit = e => { e.preventDefault(); scan($('sku').value); };
  $('container').onchange = () => { state.active = $('container').value; $('filter').value = ''; msg(''); render(); };
  $('filter').oninput = render;
  $('reset').onclick = () => { if (confirm('Reset perubahan pada simulasi browser ini?')) { stopCamera(); state = seed(); pending = null; $('importPreview').hidden = true; $('filter').value = ''; render(); msg('Data demo direset.'); msg('',false,'importStatus'); } };
  const safe = value => { let s = String(value); if (/^\s*[=+\-@]|^[\t\r\n]/.test(s)) s = "'" + s; return '"' + s.replaceAll('"','""') + '"'; };
  function download(name,rows) {
    const csv = rows.map(r => r.map(safe).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv],{type:'text/csv;charset=utf-8'}));
    const a = el('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
  }
  $('export').onclick = () => download('manifest-demo.csv',[[...headers,'Status scan','Pengulangan'],...active().items.map(i => [i.no,i.code,i.po,i.item,i.style,i.size,i.qty,i.scans ? 'Terverifikasi' : 'Menunggu',Math.max(0,i.scans-1)])]);
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/,'');
    const rows = []; let row = [], field = '', quoted = false;
    for (let i=0;i<text.length;i++) {
      const ch = text[i];
      if (ch === '"') { if (quoted && text[i+1] === '"') { field += '"'; i++; } else quoted = !quoted; }
      else if (!quoted && ch === ',') { row.push(field.trim()); field = ''; }
      else if (!quoted && (ch === '\n' || ch === '\r')) { if (ch === '\r' && text[i+1] === '\n') i++; row.push(field.trim()); if (row.some(Boolean)) rows.push(row); row = []; field = ''; }
      else field += ch;
    }
    if (quoted) throw new Error('Tanda kutip CSV belum ditutup.');
    row.push(field.trim()); if (row.some(Boolean)) rows.push(row); return rows;
  }
  const norm = s => String(s || '').toUpperCase().replace(/[\s_]/g,'');
  $('csv').onchange = async () => {
    pending = null; $('importPreview').hidden = true;
    const file = $('csv').files[0]; if (!file) return;
    try {
      if (file.size > 1000000) throw new Error('CSV maksimal 1 MB.');
      const rows = parseCSV(await file.text());
      const required = headers.map(norm);
      const h = rows.findIndex(r => { const fields = r.map(norm).map(x => x === 'BARCODE' ? 'QRCODE' : x === 'QTY' ? 'QUANTITY' : x); return required.every(k => fields.includes(k)); });
      if (h < 0) throw new Error('Header manifest tidak ditemukan. Gunakan templat.');
      const cols = rows[h].map(norm).map(x => x === 'BARCODE' ? 'QRCODE' : x === 'QTY' ? 'QUANTITY' : x).map(x => required.indexOf(x));
      const seen = new Set(), items = [];
      for (let r=h+1;r<rows.length;r++) {
        const values = required.map((_,i) => rows[r][cols.indexOf(i)] || '');
        const [no,code,po,poItem,style,size,qty] = values;
        if (!code || code.length > 128 || seen.has(code)) throw new Error('Baris ' + (r+1) + ': QR kosong atau duplikat.');
        if (!/^\d+$/.test(no) || !/^\d+$/.test(qty) || Number(qty) > 2147483647 || Number(no) > 2147483647) throw new Error('Baris ' + (r+1) + ': NO dan QUANTITY harus bilangan bulat.');
        seen.add(code); items.push(toItem(values));
      }
      if (!items.length || items.length > 500) throw new Error('Gunakan 1–500 baris barang.');
      pending = items; $('previewSummary').textContent = items.length + ' baris valid. Periksa nomor kontainer sebelum menyimpan.';
      $('importPreview').hidden = false; msg('Pratinjau siap.',false,'importStatus');
    } catch (e) { msg(e.message,true,'importStatus'); }
    finally { $('csv').value = ''; }
  };
  $('importConfirm').onclick = () => {
    const id = $('newContainer').value.trim();
    if (!pending) return;
    if (!id || id.length > 60 || state.containers.some(c => c.id.toUpperCase() === id.toUpperCase())) return msg('Nomor kontainer wajib unik dan maksimal 60 karakter.',true,'importStatus');
    state.containers.push({id,items:pending}); state.active = id; pending = null;
    $('importPreview').hidden = true; $('newContainer').value = ''; $('filter').value = '';
    log('Manifest diimpor / ' + id); render(); msg('Kontainer berhasil dibuat.',false,'importStatus');
  };
  function stopCamera() {
    cancelAnimationFrame(frame); if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; $('preview').srcObject = null; $('preview').hidden = true; $('camera').textContent = 'Aktifkan kamera';
  }
  $('camera').onclick = async () => {
    if (stream) return stopCamera();
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia) return msg('Kamera pemindai tidak didukung. Gunakan input manual.',true);
    try {
      const detector = new BarcodeDetector();
      stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
      $('preview').srcObject = stream; $('preview').hidden = false; await $('preview').play();
      $('camera').textContent = 'Matikan kamera';
      const tick = async () => {
        if (!stream) return;
        try { const codes = await detector.detect($('preview')); if (codes.length) { $('sku').value = codes[0].rawValue; msg('Barcode terbaca. Periksa kode lalu catat pemindaian.'); } }
        catch { stopCamera(); return msg('Kamera tidak dapat membaca barcode.',true); }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    } catch { stopCamera(); msg('Akses kamera gagal atau ditolak. Gunakan input manual.',true); }
  };
  window.addEventListener('pagehide',stopCamera);
  render();
})();
