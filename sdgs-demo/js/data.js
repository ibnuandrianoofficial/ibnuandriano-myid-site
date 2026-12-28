/**
 * ============================================================================
 * DATA SIMULASI SDGs GOAL 1 — PORTOFOLIO DEMO
 * ============================================================================
 * Angka agregat dashboard merujuk tautan sumber publik yang ditampilkan di halaman.
 * Seluruh rincian kecamatan dan data warga, bansos, UMKM, lowongan, pelatihan,
 * donasi, serta pengaduan di bawah ini adalah data fiktif untuk demonstrasi.
 * ============================================================================
 */

'use strict';

const SDGS_STORAGE_KEY = 'sdgs_tangerang_demo_v2';

const SDGS_DEFAULT_DATA = {
  bpsMeta: {
    tahunRilis: 2026,
    tahunData: 2025,
    pendudukMiskinJiwa: 265900,
    persentaseKemiskinan: 6.42,
    cakupanBansosPct: 93.2,
    umkmBinaanAktif: 1480,
    sumberBPS: 'https://tangerangkab.bps.go.id/id/publication/2026/09/25/4b93050c79a46661b2074554/statistik-daerah-kabupaten-tangerang-2026.html',
    sumberOpenData: 'https://opendata.tangerangkab.go.id/',
    sumberDTSEN: 'http://dashboard-dtsen.pemberdayaan.go.id/'
  },

  trenKemiskinan: [
    { tahun: '2021', pct: 10.10, jiwa: 382400 },
    { tahun: '2022', pct: 9.80, jiwa: 374100 },
    { tahun: '2023', pct: 8.60, jiwa: 338500 },
    { tahun: '2024', pct: 7.40, jiwa: 298200 },
    { tahun: '2025', pct: 6.42, jiwa: 265900 }
  ],

  kecamatanData: [
    { nama: 'Pakuhaji', pct: 8.40, zona: 'merah', jiwa: 12400, lat: -6.0715, lng: 106.5978 },
    { nama: 'Kronjo', pct: 8.15, zona: 'merah', jiwa: 10900, lat: -6.0850, lng: 106.4210 },
    { nama: 'Mauk', pct: 7.90, zona: 'merah', jiwa: 11200, lat: -6.0620, lng: 106.5120 },
    { nama: 'Kemiri', pct: 7.75, zona: 'merah', jiwa: 9100, lat: -6.0980, lng: 106.4650 },
    { nama: 'Sukamulya', pct: 7.20, zona: 'merah', jiwa: 8800, lat: -6.1650, lng: 106.4420 },
    { nama: 'Teluknaga', pct: 5.80, zona: 'kuning', jiwa: 9800, lat: -6.0880, lng: 106.6450 },
    { nama: 'Kosambi', pct: 5.45, zona: 'kuning', jiwa: 8900, lat: -6.0920, lng: 106.6950 },
    { nama: 'Balaraja', pct: 5.30, zona: 'kuning', jiwa: 9400, lat: -6.2040, lng: 106.4620 },
    { nama: 'Tigaraksa', pct: 5.10, zona: 'kuning', jiwa: 9700, lat: -6.2560, lng: 106.4760 },
    { nama: 'Rajeg', pct: 5.60, zona: 'kuning', jiwa: 10100, lat: -6.1220, lng: 106.5260 },
    { nama: 'Sepatan', pct: 3.20, zona: 'hijau', jiwa: 5200, lat: -6.1210, lng: 106.5910 },
    { nama: 'Kelapa Dua', pct: 2.45, zona: 'hijau', jiwa: 4100, lat: -6.2380, lng: 106.6180 },
    { nama: 'Pagedangan', pct: 2.80, zona: 'hijau', jiwa: 4600, lat: -6.2860, lng: 106.6320 },
    { nama: 'Cikupa', pct: 3.90, zona: 'hijau', jiwa: 6800, lat: -6.2310, lng: 106.5220 },
    { nama: 'Pasar Kemis', pct: 3.55, zona: 'hijau', jiwa: 7400, lat: -6.1680, lng: 106.5350 }
  ],

  penduduk: [
    { id: 1, kodeDemo: 'DEMO-001', nama: 'Warga Simulasi 001', kecamatan: 'Pakuhaji', desil: 'Desil 1', status: 'Terverifikasi' },
    { id: 2, kodeDemo: 'DEMO-002', nama: 'Warga Simulasi 002', kecamatan: 'Teluknaga', desil: 'Desil 1', status: 'Terverifikasi' },
    { id: 3, kodeDemo: 'DEMO-003', nama: 'Warga Simulasi 003', kecamatan: 'Kronjo', desil: 'Desil 2', status: 'Proses Survey' }
  ],

  bansos: [
    { id: 1, penerima: 'Penerima Simulasi 001', program: 'Program Bantuan A', kecamatan: 'Pakuhaji', nominal: 'Rp 750.000', jadwal: '2026-11-25', status: 'Tersalurkan' },
    { id: 2, penerima: 'Penerima Simulasi 002', program: 'Program Bantuan B', kecamatan: 'Teluknaga', nominal: 'Rp 300.000', jadwal: '2026-11-28', status: 'Terverifikasi' },
    { id: 3, penerima: 'Penerima Simulasi 003', program: 'Program Bantuan C', kecamatan: 'Kronjo', nominal: 'Rp 200.000', jadwal: '2026-12-02', status: 'Pending' }
  ],

  umkm: [
    { id: 1, usaha: 'Warung Kuliner Simulasi 001', pemilik: 'Pemilik Demo 001', kecamatan: 'Pakuhaji', omzet: 'Nilai simulasi', status: 'Aktif Binaan' },
    { id: 2, usaha: 'Kerajinan Bambu Simulasi 002', pemilik: 'Pemilik Demo 002', kecamatan: 'Sepatan', omzet: 'Nilai simulasi', status: 'Naik Kelas' },
    { id: 3, usaha: 'Budidaya Ikan Simulasi 003', pemilik: 'Pemilik Demo 003', kecamatan: 'Mauk', omzet: 'Nilai simulasi', status: 'Pendampingan' }
  ],

  loker: [
    { id: 1, posisi: 'Operator Produksi & Gudang', perusahaan: 'PT Mitra Logistik Tangerang', lokasi: 'Cikupa', gaji: 'UMK Tangerang', pelamar: 14 },
    { id: 2, posisi: 'Staff Administrasi UMKM', perusahaan: 'Koperasi Sejahtera Banten', lokasi: 'Tigaraksa', gaji: 'Rp 3.500.000', pelamar: 9 },
    { id: 3, posisi: 'Teknisi Jaringan & Komputer', perusahaan: 'CV Digital Nusantara', lokasi: 'Kelapa Dua', gaji: 'Rp 4.200.000', pelamar: 6 }
  ],

  pelatihan: [
    { id: 1, judul: 'Digital Marketing untuk UMKM Desa', penyelenggara: 'Diskominfo & Disnaker', jadwal: '05 Des 2026', kuota: '40 Peserta', terdaftar: 28 },
    { id: 2, judul: 'Desain Kemasan & Branding Produk', penyelenggara: 'PLUT UMKM Kab. Tangerang', jadwal: '12 Des 2026', kuota: '30 Peserta', terdaftar: 19 }
  ],

  donasi: [
    { id: 1, program: 'Paket Sembako Lansia Pakuhaji', target: 50000000, terkumpul: 38500000, donatur: 142 },
    { id: 2, program: 'Beasiswa Anak Keluarga Desil 1', target: 75000000, terkumpul: 54000000, donatur: 98 }
  ],

  pengaduan: [
    { id: 'TKT-DEMO-001', pelapor: 'Pelapor Simulasi 001', kategori: 'Status bantuan', kecamatan: 'Pakuhaji', status: 'Diproses' },
    { id: 'TKT-DEMO-002', pelapor: 'Pelapor Simulasi 002', kategori: 'Pembaruan data', kecamatan: 'Teluknaga', status: 'Selesai' }
  ]
};

const SdgsDB = {
  load() {
    try {
      const raw = localStorage.getItem(SDGS_STORAGE_KEY);
      if (!raw) {
        const seeded = structuredClone(SDGS_DEFAULT_DATA);
        this.save(seeded);
        return seeded;
      }
      return { ...structuredClone(SDGS_DEFAULT_DATA), ...JSON.parse(raw) };
    } catch {
      return structuredClone(SDGS_DEFAULT_DATA);
    }
  },
  save(data) {
    localStorage.setItem(SDGS_STORAGE_KEY, JSON.stringify(data));
  },
  reset() {
    const fresh = structuredClone(SDGS_DEFAULT_DATA);
    this.save(fresh);
    return fresh;
  }
};

window.SdgsDB = SdgsDB;
