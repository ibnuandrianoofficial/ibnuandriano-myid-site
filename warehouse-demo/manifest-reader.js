'use strict';
window.ManifestReader = (() => {
  const columns=['NO','QR CODE','PO NO','PO ITEM','STYLE CODE','SIZE','QUANTITY'];
  function csv(s){
    s=s.replace(/^\uFEFF/,'');const rows=[];let row=[],field='',quoted=false;
    for(let i=0;i<s.length;i++){
      const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
      else if(!quoted&&c===','){row.push(field);field='';}
      else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&s[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field='';}
      else field+=c;
    }
    if(quoted)throw Error('Tanda kutip CSV belum ditutup.');
    row.push(field);if(row.some(x=>x.trim()))rows.push(row);return rows;
  }
  async function workbook(bytes){
    const b=new Uint8Array(bytes),v=new DataView(bytes);let end=-1;
    for(let p=b.length-22;p>=Math.max(0,b.length-65557);p--)if(v.getUint32(p,true)===0x06054b50){end=p;break;}
    if(end<0)throw Error('Berkas Excel tidak valid.');
    const count=v.getUint16(end+10,true);let p=v.getUint32(end+16,true);if(count>2000)throw Error('Berkas terlalu besar.');
    const entries=new Map(),decoder=new TextDecoder();
    for(let i=0;i<count;i++){
      if(p+46>b.length||v.getUint32(p,true)!==0x02014b50)throw Error('Arsip Excel rusak.');
      const method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),raw=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),ex=v.getUint16(p+30,true),cm=v.getUint16(p+32,true),offset=v.getUint32(p+42,true);
      if(p+46+nl+ex+cm>b.length)throw Error('Arsip Excel rusak.');
      entries.set(decoder.decode(b.slice(p+46,p+46+nl)),{method,size,raw,offset});p+=46+nl+ex+cm;
    }
    async function xml(name){
      const e=entries.get(name);if(!e)return null;
      if(e.raw>8000000||e.offset+30>b.length||v.getUint32(e.offset,true)!==0x04034b50)throw Error('Isi Excel terlalu besar atau rusak.');
      const start=e.offset+30+v.getUint16(e.offset+26,true)+v.getUint16(e.offset+28,true);
      if(start+e.size>b.length)throw Error('Arsip Excel rusak.');
      const data=b.slice(start,start+e.size);let out;
      if(e.method===0)out=data;
      else if(e.method===8&&typeof DecompressionStream!=='undefined'){
        const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let total=0;
        while(true){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>8000000){await reader.cancel();throw Error('Isi Excel terlalu besar.');}parts.push(value);}
        out=new Uint8Array(total);let k=0;for(const part of parts){out.set(part,k);k+=part.length;}
      }else throw Error('Browser tidak mendukung impor Excel. Gunakan CSV.');
      const text=decoder.decode(out);if(/<!DOCTYPE/i.test(text))throw Error('XML tidak didukung.');
      const doc=new DOMParser().parseFromString(text,'application/xml');if(doc.querySelector('parsererror'))throw Error('XML Excel rusak.');return doc;
    }
    const sheet=await xml('xl/worksheets/sheet1.xml');if(!sheet)throw Error('Sheet pertama tidak ditemukan.');
    const shared=await xml('xl/sharedStrings.xml'),strings=shared?[...shared.getElementsByTagName('si')].map(n=>[...n.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
    const rows=[];
    for(const r of sheet.getElementsByTagName('row')){
      const row=[];for(const c of r.getElementsByTagName('c')){
        const letters=(c.getAttribute('r')||'').match(/^[A-Z]+/)?.[0];if(!letters)continue;
        let col=0;for(const ch of letters)col=col*26+ch.charCodeAt(0)-64;if(col>256)continue;
        const type=c.getAttribute('t'),value=c.getElementsByTagName('v')[0]?.textContent||'';
        row[col-1]=type==='s'?(strings[Number(value)]||''):type==='inlineStr'?[...c.getElementsByTagName('t')].map(t=>t.textContent).join(''):value;
      }rows.push(row);if(rows.length>10001)throw Error('Maksimal 10.000 baris.');
    }return rows;
  }
  async function read(file){
    if(file.size>8000000)throw Error('File maksimal 8 MB.');
    const bytes=await file.arrayBuffer();let rows;
    if(/\.csv$/i.test(file.name))rows=csv(new TextDecoder().decode(bytes));
    else if(/\.xlsx$/i.test(file.name))rows=await workbook(bytes);
    else throw Error('Gunakan file .xlsx atau .csv.');
    const norm=x=>String(x||'').toUpperCase().replace(/[\s_]/g,'').replace(/^BARCODE$/,'QRCODE').replace(/^QTY$/,'QUANTITY');
    const wanted=columns.map(norm),h=rows.findIndex(r=>wanted.every(k=>r.map(norm).includes(k)));
    if(h<0)throw Error('Header packing list tidak ditemukan. Gunakan templat.');
    const indices=wanted.map(k=>rows[h].map(norm).indexOf(k)),seen=new Set(),result=[];
    for(let i=h+1;i<rows.length;i++){
      const a=indices.map(n=>String(rows[i][n]??'').trim());if(a.every(x=>!x))continue;
      const [no,code,po,item,style,size,qty]=a;
      if(!/^\d+$/.test(no)||!/^\d+$/.test(qty)||!code||code.length>128||seen.has(code))throw Error('Baris '+(i+1)+': nomor, kuantitas, atau QR tidak valid / duplikat.');
      seen.add(code);result.push({no,code,po,item,style,size,qty:Number(qty)});if(result.length>10000)throw Error('Maksimal 10.000 baris.');
    }
    if(!result.length)throw Error('Daftar barang kosong.');return result;
  }
  return {read,columns};
})();
