# Dashboard Area

Aplikasi web ringan (tanpa server, tanpa build) untuk membuka dashboard dari HP. Satu aplikasi, tiga kategori
(menu bawah), masing-masing dengan sub-menu (menu atas). Pilihan center (Semua / KLM / …) diingat di semua halaman.

**Area saya** diatur lewat tombol **Area** di kanan atas: centang center yang dipakai, lalu **Terapkan**
(bawaan: KLM, KWC, PML, BTU, PDP, PLT, MKS; TMP & HIB bisa dicentang tambahan). Pilihan disimpan di perangkat
(`dashboardApp.areas`) dan berlaku di semua halaman. Area yang sudah tersimpan di perangkat lama otomatis
mendapat MKS sekali; kalau MKS tidak dicentang lalu disimpan, pilihan itu dihormati. Center yang tidak
dicentang disembunyikan dari tab, filter, dan total "Semua center" — datanya tetap ada di feed, jadi tinggal
dicentang lagi kalau perlu. Tombol **Bawaan** mengembalikan daftar awal.
Roster SA tetap di `assets/shell.js` (`SA_ROSTER`), termasuk center baru **MKS** (Ainil, Indiva, Ety). Ety
tercatat di TMP (data lama) dan MKS; baris New Class Trial dicocokkan ke center barisnya, jadi data TMP tetap
di TMP dan data MKS masuk MKS.

| Kategori | Sub-menu | Folder | Sumber data |
|---|---|---|---|
| **Center** | Rekap Acquisition (harian / mingguan / bulanan; tab Weekly = satu baris per minggu) | `center/` | Feed Rekap Harian, Feed Rekap Bulanan, Feed Rekap Mingguan Area |
| | Class Trial (booking → confirmed → show up → paid DP / regis full; per center & age group, periode bebas) | `center/trial/` | Exboard tab **New Class Trial** (gviz CSV; baris identik dihapus otomatis) |
| | Source Lead (Reguler / Crosspol / Star; per center, age group, tanggal trial) | `center/source-lead/` | Exboard tab **New Class Trial** (sama dengan Class Trial) |
| | SUNP (show up not paid: alasan belum DP, potential; per center & age group, periode bebas) | `center/sunp/` | Feed SUNP (tab Feed SUNP di Exboard, rumus di `docs/feed-sunp.md`) |
| | Retention (cohort, status follow-up, tren, alasan churn) | `center/retention/` | Feed Dashboard Tambahan (tab 03) |
| | Cash & Piutang › Ringkasan (penerimaan, piutang, cash bertahap) | `center/cash/` | Feed Dashboard Tambahan (tab 12) |
| | Cash & Piutang › Cash Bertahap (jatuh tempo bulan ini, tunggakan, status cicilan, sisa tagihan, daftar murid perlu ditagih) | `center/cash/bertahap/` | Feed Cash Bertahap v3 (tab CB Tracker + 16 Cash Bertahap, rumus di `docs/feed-cash-bertahap.md`); daftar nama lewat Apps Script ber-PIN (`docs/student/`) |
| **Student Advisor** | Acquisition (CVR SU→Paid, CVR Baby Tiny, Full Pay Rate, FP SD, Revenue) | `sa/` | Exboard tab **New Class Trial** (SA = kolom J `* SA`; Student Database & Revenue Record untuk FP SD & revenue) |
| | Retention per SA Retention (SAR) | `sa/retention/` | Feed Dashboard Tambahan (tab 03) |
| | PIP (band & status PIP / Watch / OK per advisor) | `sa/pip/` | Feed Dashboard Tambahan (tab 05) |
| | Weekly per SA (show up, CVR SU→Paid, DP → FP, P-Band; subtotal per bulan + total periode) | `sa/weekly/` | Exboard tab **New Class Trial** (SA = kolom J) |
| | SUNP per SA (alasan belum DP → advisor, mingguan/bulanan) | `sa/sunp/` | Exboard tab **New Class Trial** (SA = kolom J) |
| **Kelas** | Slot Map (klik slot → coach yang tersedia di jam itu) | `kelas/` | Feed Slot Map (Reguler Class Availability) |
| | Utilisasi per age group & hari, headroom, kelas trial | `kelas/utilisasi/` | Feed Dashboard Tambahan (tab 08) |
| | Coach (beban murid, sesi per hari, level murid) | `kelas/coach/` | Feed Dashboard Tambahan (tab 11, dan tabel G tab 08) |

- `assets/shell.js` + `assets/shell.css`: menu kategori & sub-menu (daftar di `NAV`), filter center bersama,
  dan utilitas baca Sheet (`DA.fetchPublicCsv`, `DA.parseCSV`, `DA.sheetNum`). Sub-menu boleh punya `tabs`
  (sub-tab, mis. Cash & Piutang: Ringkasan / Cash Bertahap); tiap tab halaman sendiri dengan `DA.mountNav('<id tab>')`.
- `assets/report.js` + `assets/report.css`: dipakai keenam sub-menu yang membaca **Feed Dashboard Tambahan**.
  Feed itu memuat beberapa tab Exboard berdampingan; baris 1 berisi penanda `##<nama tab>` di kolom awal tiap tab.
  Tabel dicari lewat judulnya ("A. …", "B. …") dan kolom lewat nama header, jadi menggeser baris di Exboard aman
  selama judul dan nama header tidak diubah. Sub-menu baru: tambah folder,
  muat `../assets/shell.js`, panggil `DA.mountNav('<id>')`, lalu isi `href` di `NAV`.
- `index.html` langsung membuka halaman terakhir yang dilihat. `rekap/` dan `slot-map/` hanya mengalihkan
  ke `center/` dan `kelas/` (alamat lama).
- Bisa dipasang ke home screen (manifest + service worker); data terakhir tetap tampil saat offline.

## Tautan Center Manager

Satu tautan untuk Center Manager: **`https://clck.ru/3XaBF3`** (halaman `cm/`). Di dalamnya ada tab
Acquisition, Weekly, dan SUNP yang berganti tanpa pindah alamat. Tampilannya tanpa menu internal dan
tanpa pemilih Area — semua center ditampilkan — tetapi datanya tetap ditarik dari feed dan Exboard pusat
yang sama (bukan salinan angka).

Tautan pendek itu mengarah ke halaman `cm/` di GitHub Pages. Kalau alamat GitHub ingin benar-benar tidak
terlihat (domain sendiri), perlu domain dan akses DNS.

## Cara data dibaca

Halaman membaca Sheet feed langsung dari browser (`/export?format=csv`, cadangan `/gviz/tq`).
Karena itu **semua Sheet feed harus dibagikan "Siapa saja yang memiliki link" (Viewer)**.
Siapa pun yang tahu ID Sheet bisa membaca isinya, termasuk angka revenue dan nama coach.
Sheet Exboard sendiri tetap privat (feed mengambilnya lewat `IMPORTRANGE`).

Kalau dibuka lewat claude.ai (artifact), Slot Map (`kelas/`) tetap membaca lewat connector Google Drive seperti sebelumnya.

## Pasang

1. Bagikan semua Sheet feed: Bagikan → Akses umum → *Siapa saja yang memiliki link* → Viewer.
2. GitHub → repo ini → **Settings → Pages** → *Deploy from a branch* → pilih branch yang berisi file ini, folder `/ (root)`.
3. Buka `https://mrifqidata-code.github.io/Dashboard/` di HP:
   - Android (Chrome): menu ⋮ → **Tambahkan ke layar utama / Instal aplikasi**.
   - iPhone (Safari): tombol Bagikan → **Tambahkan ke Layar Utama**.

## Catatan

- Rekap versi aplikasi hanya untuk melihat data. Input manual, catatan coaching SA/CM, mode bulanan, dan
  pengaturan threshold tetap di dashboard Rekap Mingguan Area di claude.ai.
- Threshold status memakai nilai bawaan (Acquisition/Revenue hijau ≥100%, merah <90%; CVR hijau ≥45%, merah <35%;
  DP → FP hijau ≥80%, merah <70%).
- Revenue halaman SA diambil dari tab **Revenue Record** (rincian per center & SA, sudah dalam rupiah);
  FP SD dari tab **Student Database** (Status = Full, dicocokkan ke center & SA).
- Halaman SA (Acquisition, Weekly, SUNP) membaca tab **New Class Trial** di Exboard; nama SA diambil dari
  kolom **J (`* SA`)**. Semua nama SA di kolom J dihitung, termasuk yang tidak ada di roster resmi, di center
  mana pun barisnya berada (satu nama = satu SA lintas center; untuk pengelompokan, center = center dengan
  baris terbanyak). Placeholder seperti `Other`/`Reschedule` dilewati; baris tanpa nama SA tidak dihitung.
  Baris identik persis (ekspor ganda) dihitung sekali; baris bergeser (sejak 18 Des 2026)
  dideteksi per baris dan dibaca seperti halaman Class Trial (SA pindah ke K, Show up ke O, fee ke P/Paid
  Amount Q, Reasons ke V, Parent Engagement ke AA, age group dari Class). Semua show up (`N = true`) dan
  semua paid (DP/Full) dihitung, termasuk Cross Poll dan 9–12 Yo.
- Halaman SA punya pilihan periode **Harian / Mingguan / Bulanan** (minggu ISO Senin–Minggu) dengan navigasi
  ‹ › dan tombol Hari ini/Terbaru. Semua periode dihitung langsung dari tab mentah Exboard lewat query gviz
  publik: New Class Trial (funnel & age group), Student Database Status=Full (FP SD), Revenue Record (revenue).
  Sel Tanggal Full Payment berformat teks dibaca toleran.
- Halaman center (Acquisition, SUNP) membaca feed rekap dari Exboard, jadi angkanya mengikuti rumus feed di
  sheet tersebut. Aturan 02B yang mengecualikan **Cross Poll** dan **9–12 Yo** tidak dipakai di halaman SA,
  Weekly, dan SUNP: semua show up dan semua paid (DP/Full) dihitung.
- Warna di halaman SA: CVR / CVR Baby Tiny / Full Pay Rate hijau bila ≥ rata-rata area, merah bila 30% di bawahnya.
- CVR Baby Tiny = (paid Baby + paid Tiny) / (show up Baby + show up Tiny), dihitung dari baris New Class Trial
  (paid = Paid DP atau Paid Full, age group dari kolom Age Group / Class untuk baris bergeser).
- Rekap: opsi Revenue **Semua / Tanpa cicilan & pelunasan** (di atas pilihan center) berlaku untuk harian, mingguan dan
  bulanan. "Tanpa" mengeluarkan transaksi Revenue Record bertipe Cash Bertahap: Cicilan dan Cash Bertahap: Pelunasan;
  akad tetap dihitung dan target revenue tetap sama. Butuh kolom Revenue CB Cicilan / Pelunasan di Feed Harian.
- Rekap: begitu tab **Feed Harian** di Exboard terisi (rumus di `docs/feed-harian.md`),
  harian, mingguan dan bulanan semuanya dihitung dari tabel itu (Acquisition = FP SD, Revenue dari Revenue Record).
  Sebelum itu: mingguan dari feed mingguan (Acquisition = Paid DP + Paid Full), bulanan dari tab 02 Acquisition
  (hanya Reporting Month yang sedang dipilih di Exboard). Target bulan/minggu berjalan dipro-rata sampai hari ini.
- Class Trial & Source Lead: keduanya membaca tab **New Class Trial** di Exboard (satu baris per peserta; kolom
  tanggal trial, center, age group, jam, Class, Status, * Show Up, * Type of Paid Fee). Baris yang identik persis
  (ekspor ganda di sheet) dihitung sekali. Booking = jumlah baris peserta; Confirmed = Status `Confirmed`;
  Show up = kolom N (`* Show Up`) TRUE; Paid DP = kolom O (`* Type of Paid Fee`) `Regis Fee Only`;
  Paid Full = kolom O `Regis + Member Fee` atau `Member Fee`;
  Total paid = Paid DP + Paid Full; Show up rate = show up ÷ booking, CVR = total paid ÷ show up.
  Sejak 18 Des 2026 sebagian baris di tab New Class Trial bergeser 1 kolom mulai F (F kosong, G=Phone No,
  H=Parents Name, I=Kids Name, J=Kids Age, K=* SA, O=* Show Up, P=* Type of Paid Fee, Q=Paid Amount,
  R=Payment Method, S=Membership). Halaman mendeteksi baris bergeser per baris: Show up dari O; Paid DP/Paid Full
  dari kolom P bila terisi, atau dari Paid Amount Q (< Rp1,5 jt = Paid DP, >= Rp1,5 jt = Paid Full);
  age group dari Class (Baby/Tiny/Little/Kid/Star, Adaptive dari Kids Age); Status Confirmed kosong bila tidak ada.
  Sumber lead dari kolom **Class**: Reguler = kelas umur / `Swim` / kosong, Crosspol = `Swim Crosspoll`, Star = `Star`.
  **Class Trial** (`center/trial/`): filter center, age group, jam, sumber lead (bisa dipilih lebih dari satu; minimal
  satu; bawaan Reguler + Star; diingat di perangkat), dan periode. **Source Lead** (`center/source-lead/`): bawaan
  semua sumber; filter center, age group, sumber lead, dan periode; tabel per sumber lead, per center, per age group,
  matriks center × sumber lead dan age group × sumber lead, serta rincian per tanggal trial (≤31 hari) atau per bulan.
  Label umur ditampilkan sebagai Baby (6-17 Mo), Tiny (18-36 Mo), Little (3-5 Yo), Kids (5-8+ Yo), Star (9-12 Yo).
  Periode cepat (Hari ini … Bulan lalu) dihitung ulang setiap dibuka; tanggal bebas diingat di perangkat.
- SA Retention: tab 03 belum mencatat center tiap SAR, jadi halaman itu selalu menampilkan semua center.
- Cash Bertahap: murid dihitung lunas bila LUNAS di CB Tracker atau kurang bayarnya (Total Tagihan − Total Dibayar)
  di bawah Rp 300.000 (diskon). Jatuh tempo = 30 hari setelah bayar terakhir (kolom Jatuh Tempo Berikut CB Tracker);
  "bulan ini" mengikuti tanggal di HP. Tab Ringkasan masih memakai angka tab 12 tanpa aturan selisih itu.
  Daftar murid di bawahnya (telat / warning / default / tunggakan / jatuh tempo bulan ini / sesi lolos / sesi warning)
  diambil dari Apps Script yang sama dengan halaman Student (aksi `cb`, PIN sama), jadi nama murid tidak pernah lewat
  feed publik. Eligible session = sudah dibayar ÷ (total tagihan ÷ sesi package), dibulatkan ke bawah; sesi package
  3 bulan = 12, 6 bulan = 24, 12 bulan = 48. Sesi lolos = Sesi Terpakai CB Tracker melewati eligible; sesi warning =
  sisa eligible 2 sesi atau kurang. Aturan ini ada di halaman (`PKG_SESI`, `WARN_SISA`), bukan di Apps Script.
  Filter nominal "Sisa tagihan di atas 1 juta" (`MIN_SISA`) menyembunyikan sisa kecil yang biasanya diskon ber-approval.
  Filter "Default tapi masih Active": murid default yang di kolom Status Student Management CB Tracker masih Active
  (seharusnya Inactive). Apps Script mengirim semua kolom CB Tracker beserta judulnya; halaman memilih kolom lewat judul.
- Slot Map: klik slot untuk melihat coach yang tersedia. Coach dianggap masuk di suatu hari bila punya minimal satu
  kelas hari itu (tanpa kelas = libur). Tersedia = coach yang punya kelas di center slot, masuk hari itu, dan tidak
  punya kelas lain yang jam mulainya berselisih kurang dari 45 menit (kelas reguler, `DUR` di `kelas/index.html`).
  Coach center lain tidak ditampilkan. Slot Tutup (kapasitas 0, tanpa murid) dan tulisan CLOSE di kolom coach
  tidak dihitung sebagai kelas.
- Coach: beban dinilai terhadap rata-rata coach di center yang sama (merah bila >30% di atasnya);
  sesi per hari merah ≥7, oranye 6. Potensi revenue di tab 08 tercatat dalam ribuan rupiah (dikali ×1.000).
- Data ditarik ulang otomatis saat aplikasi dibuka lagi setelah 5 menit.
