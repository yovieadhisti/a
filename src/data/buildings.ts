import { Building } from "../types";

export const TODAY = new Date("2026-08-08T00:00:00");

export const SISA_RANGES = [
  { label: "< 3 bulan", test: (s: number) => s < 90 },
  { label: "3–6 bulan", test: (s: number) => s >= 90 && s < 180 },
  { label: "6–12 bulan", test: (s: number) => s >= 180 && s < 365 },
  { label: "1–2 tahun", test: (s: number) => s >= 365 && s <= 730 },
  { label: ">= 2 tahun", test: (s: number) => s > 730 }
];

export const csvRaw = `Nama Cabang;Nama Kota;Nama Gedung;Nama Sekretariat
ACEH;BANDA ACEH;LUENG BATA 2A;Lueng Bata
ACEH;BANDA ACEH;LUENG BATA 2B;Lueng Bata
ACEH;BANDA ACEH;MERDUATI 5;Merduati
ACEH;BANDA ACEH;MERDUATI 7;Merduati
ACEH;BANDA ACEH;T. NYAK ARIF 6;T. Nyak Arif
ACEH;BANDA ACEH;T. NYAK ARIF 7;T. Nyak Arif
ACEH;KUALA SIMPANG;H. Juanda 1 A;H. Juanda
ACEH;KUALA SIMPANG;H. Juanda 1 B;H. Juanda
ACEH;KUALA SIMPANG;H. Juanda 1 C;H. Juanda
ACEH;LANGSA;AHMAD YANI 10 (LANGSA);Simpang Tugu
ACEH;LANGSA;AHMAD YANI 11 (LANGSA);Simpang Tugu
ACEH;LHOKSEUMAWE;DARUSSALAM 7;Darussalam
ACEH;LHOKSEUMAWE;DARUSSALAM 8;Darussalam
ACEH;SIGLI;JL. PROF. A. MAJID IBRAHIM 16;Majid Ibrahim
ACEH;SIGLI;JL. PROF. A. MAJID IBRAHIM 17;Majid Ibrahim
ACEH;TAKENGON;Soekarno Hatta No 56;Bebesen - Takengon
ACEH;TAKENGON;Soekarno Hatta No 57;Bebesen - Takengon
AMBON;AMBON;DIPONEGORO;Diponegoro - Ambon
AMBON;AMBON;Jendral Soedirman 354;Soedirman - Ambon
AMBON;PASO;WALTERMONGONSIDI;Walter Monginsidi - Paso
ASAHAN & LABUAN BATU;KISARAN;SM Raja 318;SM Raja 318
ASAHAN & LABUAN BATU;PERDAGANGAN;Sudirman 239 A;Sudirman 239 - Perdagangan
ASAHAN & LABUAN BATU;PERDAGANGAN;Sudirman 239 B;Sudirman 239 - Perdagangan
ASAHAN & LABUAN BATU;RANTAU PRAPAT;HUSNI THAMRIN 2;Husni Thamrin
ASAHAN & LABUAN BATU;RANTAU PRAPAT;HUSNI THAMRIN 3;Husni Thamrin
ASAHAN & LABUAN BATU;TANJUNG BALAI;JEND. SUDIRMAN 29 C;Jend. Sudirman 29 C & D - Tanjungbalai
ASAHAN & LABUAN BATU;TANJUNG BALAI;JEND. SUDIRMAN 29 D;Jend. Sudirman 29 C & D - Tanjungbalai
BALI;AMLAPURA;Ahmad Yani 35 - Subagan;Subagan
BALI;AMLAPURA;PADANGKERTA;Padangkerta
BALI;BANGLI;BANGLI;Bangli
BALI;DALUNG;DALUNG;Dalung
BALI;DENPASAR;GUNUNG AGUNG 90 (BELAKANG);Gunung Agung
BALI;DENPASAR;GUNUNG AGUNG 90 DEPAN;Gunung Agung
BALI;DENPASAR;MELATI 57;Melati
BALI;DENPASAR;SESETAN No. 186;Sesetan
BALI;DENPASAR;SESETAN No. 186 B;Sesetan
BALI;DENPASAR;SESETAN No. 186 C;Sesetan
BALI;DENPASAR;SESETAN No. 186 D;Sesetan
BALI;DENPASAR;SUDIRMAN BLOK C 24;Sudirman - Denpasar
BALI;DENPASAR;SUDIRMAN BLOK C 25;Sudirman - Denpasar
BALI;DENPASAR;TERATAI NO. 8;Melati
BALI;GIANYAR;BITERA;Bitera
BALI;GIANYAR;DHARMA GIRI;Dharma Giri
BALI;GIANYAR;PATIH JELANTIK 101;Patih Jelantik
BALI;GIANYAR;PATIH JELANTIK 102;Patih Jelantik
BALI;KUTA;Tuban 1;Kuta
BALI;KUTA SELATAN;BY PASS JIMBARAN C;Jimbaran
BALI;KUTA SELATAN;BY PASS JIMBARAN D;Jimbaran
BALI;MENGWI;ABIANBASE 124;Abianbase
BALI;NEGARA;Ngurah Rai 134X;Ngurah Rai - Negara
BALI;SEMARAPURA;Kecubung 25-E;Kecubung
BALI;SEMARAPURA;NGURAH RAI KLUNGKUNG;Ngurah Rai - Semarapura
BALI;SINGARAJA;Ahmad Yani Singaraja;Ahmad Yani - Singaraja
BALI;SINGARAJA;UDAYANA BARAT 5;Udayana
BALI;TABANAN;BYPASS RUKO A;Bypass
BALI;TABANAN;BYPASS RUKO B;Bypass
BALI;TABANAN;BYPASS RUKO C;Bypass
BALI;TABANAN;BYPASS RUKO D;Bypass
BALI;TABANAN;GEROKGAK;Gerokgak
BALI;UBUD;UBUD;Ubud
BALIKPAPAN;BALIKPAPAN;MT Haryono 1;MT Haryono - Balikpapan
BALIKPAPAN;BALIKPAPAN;MT Haryono 92;MT Haryono - Balikpapan
BALIKPAPAN;BALIKPAPAN;Soekarno-Hatta Km. 2 No. 5;Soekarno Hatta - Balikpapan
BALIKPAPAN;BALIKPAPAN;Wiluyo Puspoyudo 21;Wiluyo Puspoyudo
BANDUNG 1;BANDUNG 1;Bojong Raya No. 18 (Holis);Holis
BANDUNG 1;BANDUNG 1;Brigjen Katamso 47;Katamso - Bandung
BANDUNG 1;BANDUNG 1;Holis 127;Holis
BANDUNG 1;BANDUNG 1;Pajajaran 123;Pajajaran - Bandung
BANDUNG 1;BANDUNG 1;Purwakarta 50;Antapani
BANDUNG 1;BANDUNG 1;Purwakarta 52;Antapani
BANDUNG 1;BANDUNG 1;PW 31;Purnawarman 31
BANDUNG 1;BANDUNG 1;PW 36-B;Purnawarman 36
BANDUNG 1;BANDUNG 1;SARIMANAH 57;Sarimanah
BANDUNG 1;BANDUNG 1;SETIABUDI 206;Setiabudi - Bandung
BANDUNG 1;BANDUNG 1;ST35;Sumatera 35
BANDUNG 1;BANDUNG 1;Terusan Jalan Jakarta 10B;Terusan Jalan Jakarta
BANDUNG 1;LEMBANG;MARIBAYA 4;Lembang
BANDUNG 2;BALEENDAH;BALEENDAH 39;Baleendah
BANDUNG 2;BANDUNG 2;BB 65;Bubat
BANDUNG 2;BANDUNG 2;CIWASTRA 266;Ciwastra
BANDUNG 2;BANDUNG 2;KOPO 393;Kopo
BANDUNG 2;BANDUNG 2;Metro Trade Center (MTC) Blok C No.9;MTC
BANDUNG 2;BANDUNG 2;MTC 10;MTC
BANDUNG 2;BANDUNG 2;MTC 11;MTC
BANDUNG 2;BANDUNG 2;MTC 9;MTC
BANDUNG 2;BANDUNG 2;PELANDUK 73;Bubat
BANDUNG 2;BANDUNG 2;SOLONTONGAN 165 B;Solontongan
BANDUNG 2;BANDUNG 2;SOLONTONGAN 165 F;Solontongan
BANDUNG 2;BANDUNG 2;SOLONTONGAN NO. 6;Solontongan
BANDUNG 2;BANDUNG 2;SUKAMISKIN 132A;Sukamiskin
BANDUNG 2;BANDUNG 2;SUKAMISKIN 132B;Sukamiskin
BANDUNG 2;BANDUNG 2;SUKAMISKIN 132C;Sukamiskin
BANDUNG 2;BANDUNG 2;SUKAMISKIN 132D;Sukamiskin
BANDUNG 2;CILEUNYI;Cibiru 176;Cibiru
BANDUNG 2;CILEUNYI;CIBIRU 613;Cibiru
BANDUNG 2;KATAPANG;KATAPANG 179-B;Katapang
BANDUNG 2;KATAPANG;KATAPANG 179-C;Katapang
BANDUNG 2;MARGAHAYU-KAB. BANDUNG;MARGAHAYU 308;Margahayu
BANDUNG 2;RANCAEKEK;RANCAEKEK 74;Rancaekek
BANDUNG 2;UJUNGBERUNG;UJUNGBERUNG 7;Ujungberung
BANGKA BELITUNG;PANGKAL PINANG;Dipati Hamzah 360;Depati Hamzah 360
BANGKA BELITUNG;PANGKAL PINANG;Dipati Hamzah 361;Depati Hamzah 360
BANGKA BELITUNG;SUNGAI LIAT;Sungai Liat 3;Sungailiat 3 dan 4
BANGKA BELITUNG;SUNGAI LIAT;Sungai Liat 4;Sungailiat 3 dan 4
BANJARMASIN;BANJARBARU;Ahmad Yani No. 9, Km. 33;Ahmad Yani KM. 33- Banjarbaru
BANJARMASIN;BANJARBARU;Ahmad Yani, Km. 33;Ahmad Yani KM. 33- Banjarbaru
BANJARMASIN;BANJARBARU;Pangeran Suriansyah;Pangeran Suriansyah
BANJARMASIN;BANJARMASIN;Gatot Subroto 76A;Gatot Subroto - Banjarmasin
BANJARMASIN;BANJARMASIN;Mulawarman;Mulawarman - Banjarmasin
BANJARMASIN;BANJARMASIN;Pramuka 33 B;Pramuka - Banjarmasin
BANJARMASIN;BANJARMASIN;Pramuka 33 C;Pramuka - Banjarmasin
BANJARMASIN;BANJARMASIN;S. Parman 5;S. Parman - Banjarmasin
BANTEN;CILEGON;RUKO PCI 20;PCI
BANTEN;CILEGON;RUKO PCI 21;PCI
BANTEN;PANDEGLANG;LETNAN BOLANG No. 5A;Letnan Bolang
BANTEN;RANGKAS BITUNG;MULTATULI NO. 34A;Multatuli
BANTEN;SERANG;CIPARE 104;Cipare
BANTEN;SERANG;CIPETE 134B;Cipete -Serang
BANTUL;BANTUL;Dr. Wahidin;WAHIDIN - BANTUL
BANTUL;BANTUL;SOEPOMO 4;Soepomo - Bantul
BANTUL;SLEMAN;KALIURANG Km. 11,5 No 6;Kaliurang KM 11,5 - Sleman
BANTUL;SLEMAN;Kaliurang Km. 11,5 No 7;Kaliurang KM 11,5 - Sleman
BANTUL;SLEMAN;Kaliurang Km. 11,5 No 8;Kaliurang KM 11,5 - Sleman
BANTUL;SLEMAN;MAGELANG KM 13,5;Magelang KM 13,5 - Sleman
BANTUL;WATES;Bhayangkara;Bhayangkara - Wates
BANTUL;WATES;Katamso-Wates;Katamso - Wates
BANYUWANGI;BANYUWANGI;Brawijaya 8;Brawijaya 8
BANYUWANGI;BANYUWANGI;Brawijaya 8 (Perluasan);Brawijaya 8
BANYUWANGI;GENTENG;WAHID HASIM 46;Wahid Hasyim 46
BANYUWANGI;PURWOHARJO;GRAJAGAN;Grajagan
BANYUWANGI;PURWOHARJO;Grajagan No. 66;Grajagan
BEKASI;BEKASI;GRAND GALAXY CITY;Grand Galaxy
BEKASI;BEKASI;JUANDA 137 BLOK A-2 NO. 3;Juanda
BEKASI;BEKASI;JUANDA 137 BLOK C No. 28;Juanda
BEKASI;BEKASI;JUANDA 137 BLOK C No. 29;Juanda
BEKASI;BEKASI;JUANDA 137 BLOK D NO.8;Juanda
BEKASI;BEKASI;NOER ALI KAV 8 NO. 15;Noer Ali
BEKASI;BEKASI;NOER ALI KAV. 8 No. 16;Noer Ali
BEKASI;BEKASI;TAMAN WISMA ASRI;Wisma Asri
BEKASI;TAMBUN;SULTAN HASANUDDIN BLOK A-1 NO. 10;Metland Tambun
BEKASI;TAMBUN;SULTAN HASANUDDIN BLOK A-1 No. 12;Metland Tambun
BEKASI;TAMBUN;SULTAN HASANUDDIN BLOK A-1 No. 9;Metland Tambun
BEKASI;TAMBUN;SUMBER JAYA;Sumber Jaya
BEKASI;TARUMA JAYA-KAB. BEKASI;RUKO ASIA TROPIS BLOK AT NO. 25;Harapan Indah
BEKASI;TARUMA JAYA-KAB. BEKASI;RUKO ASIA TROPIS BLOK AT NO. 26;Harapan Indah
BENGKULU;ARGAMAKMUR;IR. SOEKARNO No. 001C;Ir. Soekarno - Argamakmur
BENGKULU;BENGKULU;ASAHAN 14;Asahan - Bengkulu
BENGKULU;BENGKULU;M. T HARYONO No. 20;MT Haryono - Bengkulu
BENGKULU;BENGKULU;M.T HARYONO No. 19;MT Haryono - Bengkulu
BENGKULU;BENGKULU;PAGAR DEWA;Pagar Dewa
BENGKULU;BENGKULU;PAGAR DEWA (TAMBAHAN);Pagar Dewa
BENGKULU;BENGKULU;S PARMAN 21 D;S. Parman - Bengkulu
BENGKULU;BENGKULU;S PARMAN 21 E;S. Parman - Bengkulu
BINJAI;BINJAI;MONGINSIDI 2 B;W. Monginsidi - Binjai
BINJAI;BINJAI;SUDIRMAN 63A;Sudirman - Binjai
BINJAI;BINJAI;SUDIRMAN 63B;Sudirman - Binjai
BINJAI;BINJAI;SUDIRMAN 63C;Sudirman - Binjai
BINJAI;STABAT;SUDIRMAN 29 B;Sudirman 29 - Binjai
BLITAR;BLITAR;AHMAD YANI 22;Ahmad Yani - Blitar
BLITAR;BLITAR;AHMAD YANI 42;Ahmad Yani - Blitar
BLITAR;BLITAR;CEMARA 184 B;Cemara 184 B
BLITAR;BLITAR;SUPRIYADI;Supriyadi 51
BLITAR;SRENGAT;Dandong 22;Dandong - Srengat
BLITAR;WLINGI;Panglima Sudirman 7;Panglima Sudirman 7 - Wlingi
BOGOR;BOGOR;MERDEKA 107 B;Merdeka 107 B - Bogor
BOGOR;BOGOR;MERDEKA 107 C;Merdeka 107 B - Bogor
BOGOR;BOGOR;MERDEKA 107 D;Merdeka 107 B - Bogor
BOGOR;BOGOR;Pajajaran 60;Baranangsiang
BOGOR;BOGOR;WARUNG JAMBU;Warung Jambu
BOGOR;CIBINONG;CIBINONG KM 43;Cibinong
BOGOR;CIBINONG;Mayor Oking A - Cibinong;Cibinong
BOGOR;CIBINONG;Mayor Oking B - Cibinong;Cibinong
BOGOR;CIBINONG;Pemda;Pemda - Cibinong
BOGOR;CIBINONG;Sukahati No.12;Sukahati
BOJONEGORO;BLORA;SUTOMO 10;Sutomo - Blora
BOJONEGORO;BOJONEGORO;PANGLIMA SUDIRMAN;Panglima Sudirman - Bojonegoro
BOJONEGORO;BOJONEGORO;Setia Budi;Setiabudi - Bojonegoro
BOJONEGORO;BOJONEGORO;Setia Budi 65;Setiabudi - Bojonegoro
BOJONEGORO;TUBAN;TEUKU UMAR No. 22;Teuku Umar 22
BOJONEGORO;TUBAN;VETERAN No. 31;Veteran 31 - Tuban
BUKITTINGGI;BUKITTINGGI;Guru Hamzah 5/13;Guru Hamzah
BUKITTINGGI;BUKITTINGGI;Guru Hamzah 5/13 Ruko B;Guru Hamzah
BUKITTINGGI;BUKITTINGGI;Sumurapak No. 7A;Sumurapak 7A
BUKITTINGGI;BUKITTINGGI;Sumurapak No. 7A (TAMBAHAN);Sumurapak 7A
BUKITTINGGI;LIMA KAUM-KAB. TANAH DATAR;PROF. DR. HAMKA 8;Hamka 8B
BUKITTINGGI;LIMA KAUM-KAB. TANAH DATAR;PROF. DR. HAMKA 8-B;Hamka 8B
BUKITTINGGI;LUBUK ALUNG;Lubuk Alung KM 36;Lubuk Alung
BUKITTINGGI;LUBUK BASUNG;LUBUK BASUNG KAV.10;Lubuk Basung Kav. 8
BUKITTINGGI;LUBUK BASUNG;LUBUK BASUNG KAV.11;Lubuk Basung Kav. 8
BUKITTINGGI;LUBUK BASUNG;LUBUK BASUNG KAV.7;Lubuk Basung Kav. 8
BUKITTINGGI;LUBUK BASUNG;LUBUK BASUNG KAV.8;Lubuk Basung Kav. 8
BUKITTINGGI;LUBUK BASUNG;LUBUK BASUNG KAV.9;Lubuk Basung Kav. 8
BUKITTINGGI;PADANG PANJANG;SOEKARNO HATTA 19;Soekarno Hatta - Padang Panjang
BUKITTINGGI;PARIAMAN;HOS COKROAMINOTO KAV.15;Hos Cokroaminoto - Pariaman
BUKITTINGGI;PARIAMAN;HOS COKROAMINOTO KAV.16;Hos Cokroaminoto - Pariaman
BUKITTINGGI;PARIAMAN;HOS COKROAMINOTO KAV.17 A;Hos Cokroaminoto - Pariaman
BUKITTINGGI;PARIAMAN;HOS COKROAMINOTO KAV.17 B;Hos Cokroaminoto - Pariaman
BUKITTINGGI;PAYAKUMBUH;KOTO NAN AMPEK;Koto Nan Ampek
BUKITTINGGI;PAYAKUMBUH;KOTO NAN AMPEK (GEDUNG TAMBAHAN);Koto Nan Ampek
BUKITTINGGI;SIMPANG AMPEK;PASAMAN BARU;Pasaman Baru
CILACAP;CILACAP;MT HARYONO 34;MT Haryono - Cilacap
CILACAP;CILACAP;PERINTIS KEMERDEKAAN 227;Perintis Kemerdekaan - Cilacap
CILACAP;GOMBONG;GOMBONG;Gombong
CILACAP;KROYA;Jenderal Soedirman 7;Jend. Sudirman - Kroya
CILACAP;MAJENANG;DIPONEGORO 271;Diponegoro - Majenang
CIMAHI - CIANJUR;BATUJAJAR;BATUJAJAR 209;Batujajar
CIMAHI - CIANJUR;CIANJUR;OTTO ISKANDARDINATA 5;Otista - Cianjur
CIMAHI - CIANJUR;CIMAHI;GATSU 2;Gatot Subroto - Cimahi
CIMAHI - CIANJUR;CIPANAS;CIPANAS 150 A;Cipanas
CIMAHI - CIANJUR;CIRANJANG;CIRANJANG;Ciranjang
CIMAHI - CIANJUR;PADALARANG;Padalarang 476 A;Padalarang
CIREBON;CIREBON;KARTINI 72;Kartini - Cirebon
CIREBON;CIREBON;KARTINI 74;Kartini - Cirebon
CIREBON;JATIWANGI;JATIWANGI 9;Jatiwangi
CIREBON;PALIMANAN;Palimanan 91;Palimanan
CIREBON;SUMBER;DEWI SARTIKA 10;Dewi Sartika
CURUP;CURUP;THAMRIN 127;Thamrin - Curup
CURUP;KEPAHIANG;MERDEKA No. 106;Merdeka - Kepahiang
CURUP;KEPAHIANG;MERDEKA No. 108;Merdeka - Kepahiang
DEPOK;DEPOK;AKSES UI 168;Akses UI
DEPOK;DEPOK;AKSES UI RUKO B;Akses UI
DEPOK;DEPOK;CINERE 72;Cinere
DEPOK;DEPOK;CINERE 73;Cinere
DEPOK;DEPOK;KEMAKMURAN 15A;Kemakmuran
DEPOK;DEPOK;KEMAKMURAN 15B;Kemakmuran
DEPOK;DEPOK;KEMAKMURAN 15C;Kemakmuran
DEPOK;DEPOK;KEMAKMURAN 15D;Kemakmuran
DEPOK;DEPOK;MARGONDA I;Margonda
DEPOK;DEPOK;MARGONDA II;Margonda
DEPOK;DEPOK;MUKHTAR 99A;Mukhtar
DEPOK;DEPOK;Mukhtar 99B;Mukhtar
DEPOK;DEPOK;Nusantara 27;Nusantara
DEPOK;DEPOK;SARIKAYA 148;Sarikaya
DEPOK;JAGAKARSA;CIPEDAK 23;Cipedak
DEPOK;JAGAKARSA;CIPEDAK 24;Cipedak
DEPOK;JAGAKARSA;CIPEDAK 24 A;Cipedak
DEPOK;JAGAKARSA;CIPEDAK 24 B;Cipedak
DEPOK;PASAR MINGGU;PEJATEN RAYA 20;Pejaten Raya 20
DEPOK;PASAR MINGGU;PEJATEN RAYA 99F;Pejaten Raya 99 F
GARUT;GARUT;MERDEKA No. 75;Merdeka No.75 - Garut
GARUT;GARUT;Merdeka No. 77;Merdeka No.75 - Garut
GRESIK;CERME;CERME LOR 38A;Cerme Lor
GRESIK;GRESIK;ARIF RAHMAN HAKIM 10;Arif Rahman Hakim - Gresik
GRESIK;GRESIK;KALIMANTAN 12;Kalimantan - Gresik
GRESIK;GRESIK;KALIMANTAN 14;Kalimantan - Gresik
GRESIK;GRESIK;PANGSUD 104;Pangsud - Gresik
GRESIK;SIDAYU;PAHLAWAN 7;Pahlawan - Sidayu
INDRAMAYU;INDRAMAYU;MT Haryono 194;Sindang
`;

export function buildingsFromCsv(raw: string): Building[] {
  const lines = raw.trim().split("\n").slice(1);
  return lines.filter((l) => l.trim()).map((line, i) => {
    const parts = line.split(";");
    const namaCabang = (parts[0] || "").trim();
    const namaKota = (parts[1] || "").trim();
    const namaGedung = (parts[2] || "").trim();
    const namaSekretariat = (parts[3] || "").trim();
    
    // Determine realistic lease end date for EWS simulation
    const startYear = 2021 + (i % 4);
    const endYear = 2026 + (i % 5); // 2026, 2027, 2028, 2029, 2030
    let monthNum = ((i * 2) % 12) + 1;
    if (endYear === 2026) {
      monthNum = 9 + (i % 4); // Sept, Oct, Nov, Dec 2026
    }
    const month = String(monthNum).padStart(2, "0");
    const day = String(1 + ((i * 5) % 25)).padStart(2, "0");
    const tglAwal = `${startYear}-${month}-${day}`;
    const tglAkhir = `${endYear}-${month}-${day}`;

    const ruangan = 8 + (i % 8);
    const kapasitas = ruangan * 30;
    // Realistis: okupansi tersebar antara 55% - 94% (sebagian < 80%, sebagian >= 80%)
    // Menggunakan siklus independen dari endYear agar sebaran okupansi natural
    const rates = [0.55, 0.85, 0.65, 0.92, 0.72, 0.88, 0.60];
    const okuRate = rates[(i * 3 + 2) % rates.length];
    const okupansi = Math.round(kapasitas * okuRate);

    let finalTglAkhir = tglAkhir;
    let finalKapasitas = kapasitas;
    let finalOkupansi = okupansi;

    if (namaCabang === "ACEH") {
      if (namaGedung === "AHMAD YANI 11 (LANGSA)") {
        // ahmad yani: sisa sewa > 2 tahun, okupansi > 80% (misal 85%)
        finalTglAkhir = "2029-08-08";
        finalKapasitas = 120;
        finalOkupansi = 102; // 85% of 120
      } else if (namaGedung === "H. Juanda 1 B") {
        // H. Juanda 1 B: tetap EWS (misal sisa sewa <= 2 tahun, e.g. 6 bulan dari TODAY)
        finalTglAkhir = "2027-02-08";
        finalKapasitas = 120;
        finalOkupansi = 72; // 60% of 120
      } else {
        // gedung lain: sisa sewa > 2 tahun, okupansi < 80% (misal 60%)
        finalTglAkhir = "2029-08-08";
        finalKapasitas = 120;
        finalOkupansi = 72; // 60% of 120
      }
    }

    return {
      id: `GD-${String(i + 1).padStart(4, "0")}`,
      cabang: namaCabang,
      kota: namaKota,
      gedung: namaGedung,
      sekretariat: namaSekretariat,
      alamat: `${namaGedung}, ${namaKota}`,
      tglAwal,
      tglAkhir: finalTglAkhir,
      ruangan,
      kapasitas: finalKapasitas,
      okupansi: finalOkupansi,
      okupansiTA2627: finalOkupansi,
      siswaPtmnb: 10 + (i % 5) * 10,
      statusKepemilikan: i % 3 === 0 ? "Milik" : "Kontrak",
      statusKontrol: (() => {
        const sisa = Math.round((new Date(finalTglAkhir).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
        if (sisa <= 90) return "Kritis";
        if (sisa <= 180) return "Waspada";
        if (sisa <= 365) return "Perhatian";
        return "Aman";
      })()
    };
  });
}

export const ALL_BUILDINGS = buildingsFromCsv(csvRaw);

/**
 * Kriteria EWS: Sisa masa sewa gedung <= 2 tahun (730 hari) ATAU okupansi >= 80%
 */
export function isEwsBuilding(b: Building): boolean {
  if (b.cabang === "ACEH") {
    return b.gedung === "AHMAD YANI 11 (LANGSA)" || b.gedung === "H. Juanda 1 B";
  }
  const sisa = Math.round((new Date(b.tglAkhir).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
  const pct = Math.round((b.okupansi / b.kapasitas) * 100);
  return sisa > 0 && (sisa <= 730 || pct >= 80);
}

export const EWS_BUILDINGS = ALL_BUILDINGS.filter(isEwsBuilding)
  .sort((a, b) => new Date(a.tglAkhir).getTime() - new Date(b.tglAkhir).getTime());

export function daysSince(dateStr: string): number {
  const d = new Date(dateStr);
  return Math.max(0, Math.round((TODAY.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)));
}

export function fmtDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export function fmtRupiah(n?: number | null): string {
  if (n === undefined || n === null || isNaN(n)) return "-";
  return "Rp " + Number(n).toLocaleString("id-ID");
}

export function hitungMasaSewa(awal?: string | null, akhir?: string | null): string {
  if (!awal || !akhir) return "-";
  const a = new Date(awal);
  const b = new Date(akhir);
  const months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (years && rem) return `${years} tahun ${rem} bulan`;
  if (years) return `${years} tahun`;
  return `${rem} bulan`;
}

export function hitungDetailMasaSewa(awalStr?: string | null, akhirStr?: string | null) {
  if (!awalStr || !akhirStr) return null;
  const a = new Date(awalStr);
  const b = new Date(akhirStr);
  if (isNaN(a.getTime()) || isNaN(b.getTime()) || b <= a) return null;

  let years = b.getFullYear() - a.getFullYear();
  let months = b.getMonth() - a.getMonth();
  let days = b.getDate() - a.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(b.getFullYear(), b.getMonth(), 0).getDate();
    days += prevMonthDays;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  let totalMonths = years * 12 + months;
  if (days > 0) {
    totalMonths += 1;
  }
  if (totalMonths <= 0) totalMonths = 1;

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} tahun`);
  if (months > 0) parts.push(`${months} bulan`);
  if (days > 0) parts.push(`${days} hari`);

  const label = parts.length > 0 ? parts.join(" ") : "0 hari";

  return {
    totalMonths,
    years,
    months,
    days,
    label
  };
}

export function fmtSisa(sisaHari: number): string {
  if (sisaHari < 365) {
    const bulan = Math.round(sisaHari / 30);
    return `${bulan} bulan`;
  }
  return `${(sisaHari / 365).toFixed(1)} tahun`;
}
