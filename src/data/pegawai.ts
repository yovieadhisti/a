export interface Pegawai {
  nama: string;
  cakupan: string;
  cabang: string;
  kota: string;
  sekretariat: string;
  jabatan: string;
  noHp?: string;
}

const rawPegawai = `A.A. Istri Rai Dessy Erma Putri;Sekretariat;Bali;Dalung;Dalung;Kepala Sekretariat
Aan Rifaii;Cabang;Kepulauan Riau;Batam;Citra Indah A1 No.8;Plt. Kepala Bagian
Abdur Rofi' Arya Aditama;Sekretariat;Probolinggo;Lumajang;Hos Cokroaminoto - Lumajang;Plt. Kepala Sekretariat
Aco Fauzan;Sekretariat;Makassar;Makassar;Perintis Kemerdekaan - Makassar;Plt. Kepala Sekretariat
Ade Grace Meita Purba;Sekretariat;Pematangsiantar;Pematang Raya;Sutomo - Pematang Raya;Kepala Sekretariat
Adibah;Unit;Kudus;Rembang;Rembang;Kepala Unit
Adjie Dewo Bhayangkara;Unit;Purwakarta;Cikampek;Juanda - Cikampek;Plt. Kepala Unit
Afety Rosa Hakimah;Cabang;Bantul;Bantul;Soepomo - Bantul;Plt. Kepala Cabang
Agitya Putra Kusuma;Cabang;Semarang;Semarang;Sriwijaya - Semarang;Kepala Cabang
Agno Salvatious Ishankinandia Handoko;Sekretariat;Surabaya;Surabaya;Bkr Pelajar 28;Kepala Pelayanan
Agung Gumelar Darmawansyah;Sekretariat;Purwakarta;Subang;Ade Irma Suryani;Kepala Pelayanan
Agung Lesmoko;Cabang;Sumsel I;Prabumulih;M Yamin;Plt. Kepala Cabang
Agus Davit Susianto;Cabang;Blitar;Blitar;Ahmad Yani - Blitar;Kepala Cabang
Agus Munib, S.Pd;Unit;Lampung;Bandar Lampung;Panjaitan - Bandar Lampung;Kepala Unit
Agus Pujianto;Sekretariat;Bandung 2;Bandung 2;Kopo;Plt. Kepala Sekretariat
Ahmad Ansori;Unit;Lampung;Kotabumi;Kaliumban;Kepala Unit
Ahmad Fauzie Usman;Unit;Bekasi;Bekasi;Juanda;Plt. Kepala Unit
Ahmad Khoeroni;Cabang;Semarang;Semarang;Sriwijaya - Semarang;Plt. Kepala Bagian
Ahmad Munawar;Cabang;Purwakarta;Purwakarta;Martadinata 92 - Purwakarta;Plt. Kepala Cabang
Ahsin Hendra Hermawan;Sekretariat;Blitar;Blitar;Cemara 184 B;Plt. Kepala Sekretariat
Aisyah;Sekretariat;Pasuruan;Pasuruan;Dr. Wahidin 36A- Pasuruan;Kepala Sekretariat
Aisyahtin Afidah Arifai;Sekretariat;Bogor;Cibinong;Sukahati;Kepala Sekretariat
Akbar Rama Dhanara ;Rayon;(blank);Purwodadi;R. Soeprapto 128 A;Plt. Kepala Rayon
Akhmad Towi;Sekretariat;Pekalongan;Slawi;Soetomo - Slawi;Kepala Sekretariat
Akhmad Zaenuddin Jazuli;Unit;Salatiga;Boyolali;Pandanaran 35;Plt. Kepala Unit
Akhya Shofa;Cabang;Kudus;Kudus;Simpang Tujuh;Kepala Cabang
Akmal;Sekretariat;Makassar;Makassar;Sultan Alauddin;Plt. Kepala Sekretariat
Al Kautsar Noor Prakarimata;Cabang;Purwokerto;Purwokerto;Gatot Subroto 76 - Purwokerto;Plt. Kepala Bagian
Albet Dego Situmorang;Rayon;(blank);Sidikalang;Fl. Tobing - Sidikalang;Plt. Kepala Rayon
Aldi Susanto;Unit;Bandung 2;Cileunyi;Cibiru;Plt. Kepala Unit
Aleksander;Cabang;Banten;Serang;Cipare;Kepala Cabang
Alif Sularto;Sekretariat;Priangan Timur;Pangandaran;Merdeka - Pangandaran;Kepala Sekretariat
Alnovanda Femmy Ishmata;Unit;Jakarta 4;Jakarta 4;Kelapa Gading;Plt. Kepala Unit
Alvi Fajrin Lbs;Cabang;Aceh;Banda Aceh;Lueng Bata;Plt. Kepala Bagian
Alvia Eka Putri;Sekretariat;Kepulauan Riau;Bengkong-Batam;Sumatera No. 28-A;Plt. Kepala Sekretariat
Alvin Sidauruk;Pusat;Pusat;Bandung;Purnawarman 34;Koordinator Kepala Bagian
Alwi Yorandha Siregar;Rayon;(blank);Padangsidimpuan;Merdeka - Padangsidimpuan;Plt. Kepala Rayon
Alya Mardhotillah Azizah;Sekretariat;Bogor;Cibinong;Pemda - Cibinong;Plt. Kepala Sekretariat
Alya Zahra Tambunan;Sekretariat;Pekanbaru;Dumai;Jend. Sudirman - Dumai;Plt. Kepala Sekretariat
Ami Andayani;Sekretariat;(blank);Babat;Bedahan;Kepala Sekretariat
Amira Novalinda;Cabang;Bandung 1;Bandung 1;Sumatera 35;Plt. Kepala Bagian
Ana Yuliani;Unit;Kudus;Pati;Pati;Kepala Unit
Anak Agung Ayu Made Arimastuti;Sekretariat;Bali;Denpasar;Sesetan;Kepala Sekretariat
Anak Agung Istri Dwi Purnama Wati;Sekretariat;Bali;Denpasar;Melati;Kepala Pelayanan
Ananda Vergiawan Abimanyu;Sekretariat;Jakarta 4;Jakarta Barat;Tanjung Duren 29;Kepala Pelayanan
Andy Hermanto;Cabang;Bekasi;Bekasi;Noer Ali;Plt. Kepala Bagian
Andy Yusuf Martua Siahaan, S.T, M.M;Pusat;Pusat;Bandung;Purnawarman 34;Manajer
Anelies Sekartaji;Sekretariat;Gresik;Gresik;Kalimantan - Gresik;Plt. Kepala Sekretariat
Angga Lesmana;Unit;Sragen;Karanganyar;Lawu 243;Kepala Unit
Anggi Selviyani;Sekretariat;(blank);Tugumulyo;Sudirman - Tugumulyo;Plt. Kepala Sekretariat
Anik Erawati;Sekretariat;Bali;Denpasar;Sudirman - Denpasar;Kepala Sekretariat
Anik Muji Haryanti;Sekretariat;(blank);Wirosari;Kusuma Bangsa 45 - Wirosari;Plt. Kepala Sekretariat
Anis Nurul Fatimah;Sekretariat;Surakarta;Surakarta;Ar Saleh - Surakarta;Kepala Sekretariat
Anisa Baity;Sekretariat;Aceh;Kuala Simpang;H. Juanda;Plt. Kepala Sekretariat
Anisa Ekayanti;Sekretariat;Bandung 1;Bandung 1;Purnawarman 31;Kepala Pelayanan
Anisa Rahma;Unit;Bandung 1;Bandung 1;Holis;Plt. Kepala Unit
Anita Dwi Putri;Sekretariat;Makassar;Makassar;Btp;Plt. Kepala Sekretariat
Anna Evian;Sekretariat;Muara Bungo;Muara Bungo;Simpang Pu - Muara Bungo;Kepala Pelayanan
Annestasia Kudadiri;Sekretariat;Semarang;Semarang;Banyumanik;Plt. Kepala Sekretariat
Annisa Rahmah Sholihah;Sekretariat;Malang;Batu;WR Supratman - Batu;Plt. Kepala Unit
Annisa Salamah;Sekretariat;Sumsel I;Muara Enim;Ahmad Yani - Muara Enim;Plt. Kepala Sekretariat
Anto;Rayon;(blank);Garut;Merdeka No.75 - Garut;Plt. Kepala Rayon
Apri Aryani;Sekretariat;Palembang;Palembang;Sako;Kepala Sekretariat
Apsara Dewi Kirana;Unit;Jakarta 4;Jakarta 4;Ciputat No. 75 Ab;Plt. Kepala Unit
Ari Kurniawan;Sekretariat;Tulungagung;Ngunut;Jalan Blitar - Ngunut;Kepala Sekretariat
Ari Selo Susanto;Unit;Kediri;Pare;Anggrek;Kepala Unit
Arif Setiawan;Sekretariat;Madiun;Ngawi;Thamrin - Ngawi;Kepala Sekretariat
Arika Mulia Agus;Sekretariat;Surakarta;Surakarta;Mt Haryono - Surakarta;Kepala Sekretariat
Aris Albet Tio;Cabang;Pasuruan;Pasuruan;Gajah Mada 35 - Pasuruan;Plt. Kepala Cabang
Arofah;Unit;Surabaya;Surabaya;Jemursari 270;Kepala Unit
Arpan Reo Manalu;Cabang;Balikpapan;Balikpapan;Wiluyo Puspoyudo;Plt. Kepala Bagian
Arsiana Kusuma Dewi;Unit;Salatiga;Salatiga;Kartini Pr 10 - Salatiga;Plt. Kepala Unit
Asep Miftahudin;Unit;Jakarta 1;Jakarta 1;Pondok Gede 2A;Kepala Unit
Asih Kumorowati;Sekretariat;Surakarta;Surakarta;Pajang;Plt. Kepala Sekretariat
Atira Nada Raiqah;Sekretariat;Sumsel I;Lahat;Lembayung - Lahat;Plt. Kepala Sekretariat
Aulia Krisna Yudi;Cabang;Madiun;Madiun;Sulawesi - Madiun;Plt. Kepala Cabang
Aura Khairun Nisa;Sekretariat;Makassar;Makassar;Hasanuddin 81;Kepala Pelayanan
Avi Raharjo;Sekretariat;Klaten;Prambanan;Prambanan;Kepala Sekretariat
Ayu Wandira;Sekretariat;Sragen;Gemolong;Gemolong;Plt. Kepala Sekretariat
Ayuk Trisna Saputri;Sekretariat;Surakarta;Surakarta;Bhayangkara - Surakarta;Kepala Pelayanan
Ayuni Fitrina;Sekretariat;Bantul;Wates;Katamso - Wates;Plt. Kepala Sekretariat
Azhar Prajadinata;Sekretariat;Cimahi - Cianjur;Cimahi;Gatot Subroto - Cimahi;Kepala Pelayanan
Azhari Ilyas;Cabang;Kediri;Kediri;Diponegoro 49 - Kediri;Kepala Cabang
Aziz Fajar Kurnianto;Unit;Cirebon;Sumber;Dewi Sartika;Kepala Unit
Bagus Purwanto;Sekretariat;Jombang;Kertosono;Kertosono;Kepala Sekretariat
Bahtrawan Simbolon;Sekretariat;Depok;Depok;Mukhtar;Plt. Kepala Sekretariat
Bambang;Sekretariat;Semarang;Kendal;Notomudigdo;Kepala Sekretariat
Bela Talita Yuli Nastiti;Unit;Kudus;Kudus;Dersalam;Plt. Kepala Unit
Bella Aprillia;Cabang;Padang;Padang;Bandar Purus;Plt. Kepala Bagian
Bella Rizkia;Sekretariat;Depok;Depok;Margonda;Kepala Sekretariat
Benny Jhonson Hotniel Gultom;Unit;Bandung 1;Bandung 1;Pajajaran - Bandung;Kepala Unit
Bernandus Mangara;Pusat;Pusat;Bandung;Purnawarman 33;Koordinator Kepala Bagian
Betrick Sitanggang;Sekretariat;Toba Samosir;Pangururan;Nahum Situmorang No. 5;Kepala Sekretariat
Betyana Tinambunan;Rayon;(blank);Pangkal Pinang;Depati Hamzah 360;Plt. Kepala Rayon
Billi Arifauzan;Sekretariat;(blank);Jatibarang;Bulak - Jatibarang;Plt. Kepala Sekretariat
Bogi Natalius Chaerianzah;Sekretariat;(blank);Lamongan;Veteran - Lamongan;Kepala Sekretariat
Budi Tjahjono;Cabang;Cilacap;Cilacap;Perintis Kemerdekaan - Cilacap;Kepala Cabang
Ceria Firanthy Sakinah;Sekretariat;Sukabumi;Cibadak;Perintis Kemerdekaan - Cibadak;Kepala Sekretariat
Chailindri, SE;Sekretariat;Aceh;Langsa;Simpang Tugu;Plt. Kepala Sekretariat
Charles H. Sidauruk;Cabang;Surabaya;Surabaya;Bkr Pelajar 28;Kepala Cabang
Cheptiana Feronika Sitepu;Sekretariat;Depok;Pasar Minggu;Pejaten Raya 20;Plt. Kepala Sekretariat
Christian Maleakhi Soaloon Sihaloho;Sekretariat;Balikpapan;Balikpapan;Mt Haryono - Balikpapan;Plt. Kepala Sekretariat
Citra Apsari, S.Pd;Sekretariat;Sumedang;Tanjung Sari;Tanjungsari;Plt. Kepala Sekretariat
Cynthia Mawarni;Cabang;Jakarta 4;Jakarta 4;Tebet Raya No.35;Plt. Kepala Bagian
Dakir, S.Pd;Unit;(blank);Indramayu;Sindang;Kepala Unit
Danang Adhi Saputro;Cabang;Purwokerto;Purwokerto;Gatot Subroto 76 - Purwokerto;Plt. Kepala Cabang
Danang Mego Cahyono;Unit;Jombang;Mejayan;Panglima Sudirman 157 -  Mejayan;Kepala Unit
Dani Hardadi, S.Pd;Unit;Depok;Depok;Kemakmuran;Kepala Unit
Daniar Budiman;Sekretariat;Sidoarjo;Sidoarjo;Gedangan 4 C;Kepala Sekretariat
DASA PRIANJAYA, S.SI;Sekretariat;Banten;Pandeglang;Letnan Bolang;Plt. Kepala Unit
Deana Fyra Adi Nur;Sekretariat;Surabaya;Surabaya;Manukan Tama 40;Plt. Kepala Sekretariat
Deby Nidya Putri;Sekretariat;Tangerang Kota;Tangerang Kota;Daan Mogot 29;Kepala Pelayanan
Dedi Masyanti Agustina Sinaga;Unit;Medan;Lubuk Pakam;Medan - Lubuk Pakam;Plt. Kepala Unit
Dedi Rosadi;Unit;Tangerang Kota;Tangerang Kota;Sangiang;Plt. Kepala Unit
Dedi Sujarwanto;Cabang;Pekalongan;Pekalongan;Progo;Plt. Kepala Bagian
Dela Meizora, S.Pd.;Cabang;Bengkulu;Bengkulu;S. Parman - Bengkulu;Plt. Kepala Cabang
Delvita Sari;Sekretariat;Pekanbaru;Teluk Kuantan;Proklamasi;Kepala Sekretariat
Dendy Aprista Eka Cahyo;Sekretariat;Cilacap;Majenang;Diponegoro - Majenang;Kepala Sekretariat
Desak Ketut Ari Megayanti;Sekretariat;Bali;Semarapura;Kecubung;Kepala Sekretariat
Desiwati;Sekretariat;Pontianak;Pontianak;Sungairaya 2K;Kepala Sekretariat
Devi Novitasari;Sekretariat;Klaten;Cawas;Cawas;Kepala Sekretariat
Devi Nur Safitri;Sekretariat;Banyuwangi;Genteng;Wahid Hasyim 46;Kepala Pelayanan
Dewi Handayani;Sekretariat;Magelang;Magelang;Mertoyudan;Kepala Sekretariat
Dewi Manuturi;Sekretariat;Karawang;Karawang;Pemda;Kepala Pelayanan
Dewi Oktaviyanti;Cabang;Tangerang Kota;Tangerang Kota;Kelapa Kuning;Plt. Kepala Bagian
Dewi Rahmawati;Unit;Sidoarjo;Sidoarjo;Pondok Jati;Kepala Unit
Dewi Retnosari;Unit;Surabaya;Surabaya;Rungkut Asri 57;Kepala Unit
Dewi Supriyatin;Cabang;Bandung 1;Bandung 1;Sumatera 35;Plt. Kepala Bagian
Dewi Yuliani;Unit;Tangerang Selatan;Tangerang Selatan;Citra Raya;Plt. Kepala Unit
Dhiyan Anitasari;Sekretariat;Cilacap;Gombong;Gombong;Plt. Kepala Sekretariat
Dian Eni Sunarni;Cabang;Salatiga;Salatiga;Diponegoro 77A - Salatiga;Plt. Kepala Cabang
Dian Handayani;Sekretariat;Surabaya;Surabaya;Tidar 85;Plt. Kepala Sekretariat
Dian Monita Purba;Sekretariat;Jambi;Jambi;Thehok 60;Plt. Kepala Sekretariat
Dicky Salmon Utomo;Unit;Palu;Palu;Tanjung Dako;Plt. Kepala Cabang
Dimas Mulya Putra;Sekretariat;Jakarta 4;Jakarta 4;Plumpang;Kepala Sekretariat
Dina Erfiana;Sekretariat;Jakarta 1;Jakarta 1;Kalimalang 17 B-E;Kepala Pelayanan
Dina Kartini;Sekretariat;Cirebon;Cirebon;Kartini - Cirebon;Kepala Pelayanan
Dinia Anjelina;Unit;Depok;Depok;Akses Ui;Plt. Kepala Unit
Dispan;Cabang;Sidoarjo;Sidoarjo;Jenggolo;Plt. Kepala Cabang
Doni Permana, S.Si;Cabang;Lampung;Bandar Lampung;Sudirman - Bandar Lampung;Kepala Cabang
Doni Rahadi;Unit;Cirebon;Palimanan;Palimanan;Kepala Unit
Drs. Wawan Samsul Nugraha, M. Mpd;Cabang;Priangan Timur;Tasikmalaya;Tentara Pelajar - Tasikmalaya;Kepala Cabang
Dw Ayu Sri Agung Dwijayanti;Sekretariat;Bali;Gianyar;Patih Jelantik;Kepala Sekretariat
Dwi Arnita Halil, S.Pd;Sekretariat;Makassar;Bone;Watampone;Kepala Sekretariat
Dwi Fahruddin Ali Ahmad,Sp.;Cabang;Yogyakarta;Yogyakarta;Abu Bakar Ali;Kepala Cabang
Dwi Mayrawati;Sekretariat;Surabaya;Surabaya;Gayungsari 50;Kepala Sekretariat
Dzulfiqar Nalendra;Unit;Priangan Timur;Tasikmalaya;Tentara Pelajar - Tasikmalaya;Kepala Unit
Edi Kurniawan Simanullang;Sekretariat;Jakarta 4;Jakarta 4;Ciledug Raya 232-B;Kepala Sekretariat
Edi Supriatno Tinambunan;Cabang;Medan;Medan;Hayam Wuruk 5;Kepala Cabang
Edy Siswanto;Unit;Lampung;Bandar Lampung;Antasari - Bandar Lampung;Kepala Unit
Efi Nurfitriani;Sekretariat;Bengkulu;Argamakmur;Ir. Soekarno - Argamakmur;Kepala Sekretariat
Eka Elisabet Br Nainggolan;Sekretariat;Kepulauan Riau;Batam;Citra Indah A1 No.8;Kepala Pelayanan
Eka Kristian Winasis Adi Susatya;Pusat;Pusat;Bandung;Purnawarman 34;Plt. Manajer
Eka Widayanti;Rayon;(blank);Lamongan;Duriyat;Plt. Kepala Bagian
Eki Haryanti Yuniar;Sekretariat;Priangan Timur;Banjar;Kapten Jamhur;Plt. Kepala Sekretariat
El Dashen;Cabang;Bekasi;Bekasi;Noer Ali;Plt. Kepala Bagian
Eldiza,S.Kom;Sekretariat;Depok;Depok;Nusantara;Kepala Sekretariat
Elia Saputri;Unit;Banjarmasin;Banjarbaru;Pangeran Suriansyah;Plt. Kepala Unit
Elisabet Naomi;Unit;Jakarta 3;Jatisampurna;Kranggan Raya;Plt. Kepala Unit
Ellin Ervina Siburian;Unit;Medan;Medan;Sisingamangaraja - Medan;Kepala Unit
Elvin Rangga Firmansyah;Cabang;Surakarta;Surakarta;Bhayangkara - Surakarta;Plt. Kepala Cabang
Elvis Sahri;Unit;Madura;Sumenep;Sumenep;Kepala Unit
Endah Budiati;Unit;Malang;Kepanjen;Ahmad Yani 8 - Kepanjen;Plt. Kepala Unit
Endhah Nurjanah;Unit;Tulungagung;Trenggalek;Sudirman 127 - Trenggalek;Kepala Unit
Endryati Dwi Darnany;Sekretariat;Palembang;Palembang;Merdeka - Palembang;Kepala Sekretariat
Erlina Indaryani;Cabang;Kudus;Kudus;Simpang Tujuh;Plt. Kepala Bagian
Erma Padmarini;Sekretariat;Surakarta;Surakarta;Slamet Riyadi 540 - Surakarta;Plt. Kepala Sekretariat
Erna Dwi Astuti;Unit;Yogyakarta;Yogyakarta;Taman Siswa;Kepala Unit
Ernawati;Unit;Medan;Tembung;Tembung;Plt. Kepala Unit
Erni Marlina Susanto;Unit;Jambi;Jambi;Telanaipura 02;Kepala Unit
Ernita Febriyana ;Cabang;Samarinda;Samarinda;Ir. Juanda - Samarinda;Plt. Kepala Bagian
Erwin Syahputra;Sekretariat;Medan;Medan;Thamrin - Medan;Plt. Kepala Unit
Ethy Lya Atika;Pusat;Pusat;Bandung;Purnawarman 34;Koordinator Kepala Bagian
Eva Putri Pelita Simbolon;Unit;Medan;Medan;Yos Sudarso - Medan;Plt. Kepala Unit
Evira Agustina;Unit;Bandung 2;Ujungberung;Ujungberung;Plt. Kepala Unit
Fachri Yunanda, S.Pd;Sekretariat;Lampung;Bandar Lampung;Sudirman - Bandar Lampung;Kepala Pelayanan
Fadhlul Rahman Siregar;Sekretariat;Asahan & Labuan Batu;Tanjung Balai;Jend. Sudirman 29 C & D - Tanjungbalai;Plt. Kepala Sekretariat
Fahmi Faizal Nugraha;Unit;Yogyakarta;Yogyakarta;Yos Sudarso - Yogyakarta;Kepala Unit
Fahrozi;Sekretariat;(blank);Kepahiang;Merdeka - Kepahiang;Kepala Sekretariat
Fahrurrozi;Unit;Lampung;Rajabasa-Bandar Lampung;Gedung Meneng;Kepala Unit
Faizal Rahmansyah;Sekretariat;Madura;Pamekasan;Parteker;Kepala Sekretariat
Fani Yudistira;Sekretariat;Bali;Kuta Selatan;Jimbaran;Plt. Kepala Sekretariat
Fariz Ikhwan Fauzi;Unit;Madiun;Ngawi;Klitik;Kepala Unit
Fathurohman Gala Sanca;Sekretariat;Tangerang Kota;Cengkareng;Cengkareng;Plt. Kepala Sekretariat
Fathurrahmi;Unit;Aceh;Lhokseumawe;Darussalam;Kepala Unit
Fatimah Ruri Wahyu,S.S;Unit;Tangerang Selatan;Tangerang Selatan;Beringin Raya;Kepala Unit
Fatma Meisa Pertiwi;Sekretariat;Pekalongan;Pekajangan;Pekajangan;Plt. Kepala Sekretariat
Faz Faidhani;Sekretariat;Pontianak;Pontianak;Podomoro 43;Plt. Kepala Sekretariat
Febria Syafitri;Sekretariat;Padang;Padang;Ratulangi;Plt. Kepala Sekretariat
Febriana Dian Sari;Unit;Cimahi - Cianjur;Cianjur;Otista - Cianjur;Kepala Unit
Febrina Nadeak;Unit;Medan;Medan;Abdullah Lubis;Plt. Kepala Unit
Fefni Setiyanti, S.Pd;Sekretariat;Yogyakarta;Yogyakarta;Magelang - Yogyakarta;Kepala Sekretariat
Feny Latifatunisa;Sekretariat;Semarang;Semarang;Pemuda Mas - Semarang;Kepala Pelayanan
Fidayanti;Sekretariat;Jakarta 1;Jakarta 1;Radin Inten No.5;Kepala Pelayanan
Fikri Firdaus;Cabang;Karawang;Cikarang;Cifest;Plt. Kepala Bagian
Fitri Anedra Prima;Cabang;Palembang;Palembang;Balayudha;Plt. Kepala Bagian
Fitri Gunawan;Rayon;(blank);Manna;Sudirman - Manna;Plt. Kepala Bagian
Fitri Sabila Henladi;Unit;Bandung 2;Bandung 2;Sukamiskin;Plt. Kepala Unit
Fitri Yoshinta Miscarine;Sekretariat;(blank);Purwodadi;Suhada 8;Plt. Kepala Sekretariat
Fitri Yuniarti;Sekretariat;Bengkulu;Bengkulu;Mt Haryono - Bengkulu;Kepala Sekretariat
Fitriani Nur Amanah;Sekretariat;Bojonegoro;Tuban;Veteran 31 - Tuban;Plt. Kepala Unit
Floriana Sari;Pusat;Pusat;Bandung;Purnawarman 34;Manajer
Four Nine;Unit;Lampung;Bandar Lampung;Kedaton;Kepala Unit
Fredicha Arya Nugraha;Sekretariat;Klaten;Delanggu;Delanggu;Kepala Sekretariat
Fuadi Amin;Sekretariat;Blitar;Wlingi;Panglima Sudirman 7 - Wlingi;Kepala Sekretariat
Gabriella Angelina Tarigan;Unit;Medan;Medan;Kapten Muslim 72 A;Plt. Kepala Unit
Galih Puspita Ratih;Sekretariat;Purwokerto;Bumiayu;Diponegoro 587 - Bumiayu;Plt. Kepala Sekretariat
Gayatri Puspita Sari;Unit;Bojonegoro;Blora;Sutomo - Blora;Plt. Kepala Unit
Gde Nengah Gatra Priyambada;Sekretariat;Bali;Kuta;Kuta;Plt. Kepala Sekretariat
Ginta Tinambunan;Sekretariat;Makassar;Makassar;Pengayoman;Plt. Kepala Sekretariat
Gusti Pahary;Unit;Palembang;Palembang;Pakjo;Kepala Unit
Hadi Purwono;Cabang;Bojonegoro;Bojonegoro;Setiabudi - Bojonegoro;Kepala Cabang
Hafizh Pradipta Byamantara;Unit;Pekanbaru;Pekanbaru;Panam 1;Plt. Kepala Unit
Hani Atus Sholehah;Unit;Lampung;Metro;Samber;Kepala Unit
Hanif Aulia Defnur;Sekretariat;Bukittinggi;Pariaman;Hos Cokroaminoto - Pariaman;Kepala Sekretariat
Hardianti;Sekretariat;Bengkulu;Bengkulu;Asahan - Bengkulu;Kepala Sekretariat
Haris Wirawan;Unit;Malang;Malang;Jl. Bandung 18 - Malang;Kepala Unit
Harry Mei Piten Purba;Cabang;Pontianak;Pontianak;A. Rahman 56;Plt. Kepala Bagian
Harun Al Rosid;Unit;Klaten;Klaten;Veteran - Klaten;Kepala Unit
Helni Febriana;Unit;Pekanbaru;Bangkinang;Jend. Sudirman - Bangkinang;Kepala Unit
Hendrayana, S.Pd;Cabang;Cimahi - Cianjur;Cimahi;Gatot Subroto - Cimahi;Kepala Cabang
Hendri Agusmel;Cabang;Depok;Depok;Sarikaya;Plt. Kepala Cabang
Heni Oktaviani;Sekretariat;Jambi;Jambi;Mayang Mangurai;Plt. Kepala Sekretariat
Heni Widyawati;Sekretariat;Tulungagung;Kauman-Kab. Tulungagung;Kauman - Tulungagung;Kepala Sekretariat
Heppy Dwi Lestari, S.S;Cabang;Tulungagung;Tulung Agung;Ahmad Yani 33 - Tulung Agung;Kepala Cabang
Heri Susanto;Cabang;Jombang;Jombang;Jaksu - Jombang;Kepala Cabang
Heru Suyatno;Pusat;Pusat;Bandung;Purnawarman 34;Plt. Manajer
Hilda Christina Hutagaol;Unit;(blank);Kabanjahe;Jamin Ginting 28 - Kabanjahe;Plt. Kepala Unit
Hilyatul Aulia El Azizi;Sekretariat;Bojonegoro;Tuban;Teuku Umar 22;Plt. Kepala Sekretariat
Hotlider Purba, S.E;Cabang;Jakarta 1;Jakarta 1;Kalimalang 17 B-E;Kepala Cabang
I Kadek Bisma Dwipayana;Unit;Bali;Singaraja;Udayana;Kepala Unit
I Putu Juli Widnyana;Unit;Bogor;Cibinong;Cibinong;Kepala Unit
I Wayan Pardika Jaya;Sekretariat;Bali;Denpasar;Gunung Agung;Kepala Sekretariat
I Wayan Pariawan;Sekretariat;Bali;Mengwi;Abianbase;Kepala Sekretariat
I Wayan Semadi Jaya;Unit;Bali;Semarapura;Ngurah Rai - Semarapura;Kepala Unit
I Wayan Widnyana;Pusat;Pusat;Bandung;Purnawarman 35;Manajer
Ica Hardiyanti;Sekretariat;Jambi;Muara Bulian;Gajah Mada - Muara Bulian;Kepala Sekretariat
Icuk Dhani Suprastowo;Unit;Wonogiri;Ponorogo;Batoro Katong;Plt. Kepala Unit
Ida Anom Handayani;Unit;Wonogiri;Pacitan;Kartini - Pacitan;Kepala Unit
Ida Ayu Putu Diah Lestari;Sekretariat;Bali;Negara;Ngurah Rai - Negara;Kepala Sekretariat
Iflahul Amal;Unit;Magelang;Salaman-Kab. Magelang;Salaman;Plt. Kepala Unit
Iis Ismawati;Cabang;Bogor;Bogor;Merdeka 107 B - Bogor;Plt. Kepala Bagian
Ika Dyah Ayu Kartika Sari;Sekretariat;Bojonegoro;Bojonegoro;Panglima Sudirman - Bojonegoro;Plt. Kepala Sekretariat
Ika Puji Lestari;Sekretariat;Semarang;Semarang;Sriwijaya - Semarang;Kepala Pelayanan
Ika Retnani;Sekretariat;Pekalongan;Batang;Ahmad Yani - Batang;Kepala Sekretariat
Ika Widhianingsih;Unit;Yogyakarta;Yogyakarta;Martadinata - Yogyakarta;Kepala Unit
Ika Yulianti Siregar;Cabang;Samarinda;Samarinda;Ir. Juanda - Samarinda;Kepala Cabang
Imas Komalasari Anggiansyah;Cabang;Banten;Serang;Cipare;Plt. Kepala Bagian
Inaya Aulia Prastiwi;Sekretariat;Bantul;Sleman;Magelang Km 13,5 - Sleman;Plt. Kepala Sekretariat
Incim Gumala;Sekretariat;Padang;Solok;M. Yamin - Solok;Plt. Kepala Sekretariat
Indri Saputri Devi;Unit;Pekanbaru;Pangkalan Kerinci;Lintas Timur 59 - Pangkalan Kerinci;Plt. Kepala Unit
Indriani Tiara Putri;Unit;Salatiga;Boyolali;Kates No 33;Plt. Kepala Unit
Ipin Adi Prasetyo;Cabang;Bantul;Bantul;Soepomo - Bantul;Plt. Kepala Bagian
Ir. Darwin Sinaga;Pusat;Pusat;Bandung;Purnawarman 34;Manajer
Irma Rosanti;Sekretariat;(blank);Cilimus;Bojong;Plt. Kepala Sekretariat
Irpan Ichsanudin;Sekretariat;Samarinda;Bontang;D.I Panjaitan - Bontang;Kepala Sekretariat
Isep Iwan Herawan, S.Sos;Sekretariat;Priangan Timur;Ciawi;Perjuangan;Kepala Sekretariat
Isnaeni Rahmadi;Cabang;Palembang;Palembang;Balayudha;Kepala Cabang
Isnaini;Unit;Lampung;Pringsewu;Ahmad Yani - Pringsewu;Kepala Unit
Isnainiyah Lailah;Sekretariat;Jember;Bondowoso;Ki Mangunsarkoro;Kepala Sekretariat
Ita Anggraini Silalahi;Cabang;Bandung 1;Bandung 1;Sumatera 35;Kepala Cabang
Iwan Prananto;Sekretariat;Bantul;Bantul;Wahidin - Bantul;Plt. Kepala Sekretariat
Iyya Nur Hidayah;Sekretariat;Sumedang;Majalengka;Abdul Halim - Majalengka;Kepala Pelayanan
Jalu Bahtiar Baharudin;Sekretariat;(blank);Kutoarjo;Gajah Mada - Kutoarjo;Plt. Kepala Sekretariat
Janniar Kaprianti;Sekretariat;Pontianak;Pontianak;Pangsemangai 30;Plt. Kepala Sekretariat
Januar Nurdien;Unit;Bandung 2;Katapang;Katapang;Kepala Unit
Jati Herti Ningrum;Unit;Pekanbaru;Pekanbaru;Gobah - Pekanbaru;Plt. Kepala Unit
Jean Agustien Sahertian;Rayon;(blank);Manado;Bethesda 42 - Manado;Plt. Kepala Rayon
Jepta Patricila;Unit;Priangan Timur;Ciamis;Tentara Pelajar - Ciamis;Plt. Kepala Unit
Jonn Sariabdi Purba;Unit;Depok;Pasar Minggu;Pejaten Raya 99 F;Kepala Unit
Juwita Santiara Tamba;Sekretariat;Karawang;Cikarang;Cifest;Plt. Kepala Sekretariat
Kadek Mita Ardiani;Sekretariat;Bali;Denpasar;Melati;Kepala Pelayanan
Kartika Fatharani;Unit;Jakarta 1;Jatikramat;Jatikramat No.21;Plt. Kepala Unit
Khoirotun Nisa;Sekretariat;Palembang;Palembang;Lemabang;Plt. Kepala Sekretariat
Komala Eka Putri;Unit;Palembang;Palembang;Burlian;Kepala Unit
Korri Verawati Gaja, S.Pd;Unit;Medan;Medan;Setiabudi - Medan;Kepala Unit
Kristina Efawaty Samosir;Unit;Medan;Sunggal-Medan;Pinang Baris;Plt. Kepala Unit
Kusnandar;Sekretariat;Bandung 1;Bandung 1;Terusan Jalan Jakarta;Plt. Kepala Sekretariat
Kustiyah;Cabang;Pekalongan;Pekalongan;Progo;Kepala Cabang
La Udu Salam;Sekretariat;Samarinda;Samarinda;Pelita;Kepala Sekretariat
Lasningsih;Unit;Medan;Medan;Hayam Wuruk 5;Kepala Unit
Lawanco Nazarudin.Ar;Unit;Jakarta 1;Jakarta 1;Delima Raya;Kepala Unit
Leona Rahmi Restia;Sekretariat;Bukittinggi;Simpang Ampek;Pasaman Baru;Kepala Sekretariat
Leony Ulsha Putri;Sekretariat;Surabaya;Surabaya;Pakis 74;Plt. Kepala Sekretariat
Lia Marliani;Rayon;(blank);Kuningan;Siliwangi 65 - Kuningan;Plt. Kepala Rayon
Lia Yulianti;Pusat;Pusat;Bandung;Purnawarman 34;Manajer
Licha Mariana Fatmawaty;Sekretariat;Surabaya;Waru;Wadung Asri 105;Plt. Kepala Sekretariat
Lilis Sugiarti;Sekretariat;Bengkulu;Bengkulu;Pagar Dewa;Kepala Sekretariat
Linda Lestari, S.Pd.;Sekretariat;Sumedang;Cimalaka;Cimalaka;Kepala Pelayanan
Linda Listianti;Cabang;Bandung 2;Bandung 2;Solontongan;Plt. Kepala Bagian
Linda Mei Irawati;Sekretariat;Bojonegoro;Bojonegoro;Setiabudi - Bojonegoro;Kepala Pelayanan
Linda Yana Saragih;Sekretariat;Pematangsiantar;Pematangsiantar;Sudirman - Pematang Siantar;Plt. Kepala Sekretariat
Liska Setiyaningsih;Sekretariat;Magelang;Wonosobo;Kyai Muntang;Kepala Sekretariat
Listur Natal Lumban Tobing;Cabang;Pematangsiantar;Pematangsiantar;Merdeka 389 - Pematang Siantar;Kepala Cabang
Lorine Jane Palijama;Cabang;Ambon;Paso;Walter Monginsidi - Paso;Plt. Kepala Unit
Luh Putu Eka Rusmawati;Sekretariat;Bali;Bangli;Bangli;Kepala Sekretariat
Lukluk Ussakinah;Sekretariat;Pekalongan;Wiradesa;Wiradesa;Plt. Kepala Sekretariat
Lusianna Sinaga;Sekretariat;Pematangsiantar;Pematangsiantar;Melanthon Siregar 30;Kepala Sekretariat
M. Ervan Zulkarnain;Sekretariat;Gresik;Sidayu;Pahlawan - Sidayu;Plt. Kepala Sekretariat
M. Fikri Anwar;Sekretariat;Jakarta 4;Jakarta 4;Veteran 11D - Jakarta;Kepala Pelayanan
M. Yogie Mahendra;Sekretariat;Jakarta 3;Cimanggis;Raya Bogor - Cimanggis;Kepala Sekretariat
Machruli Siburian;Sekretariat;Jakarta 4;Jakarta 4;Pemuda 22 - Jakarta;Kepala Sekretariat
Maftukhatun Ni Mah;Sekretariat;Sidoarjo;Sidoarjo;Dr. Wahidin 16 - Sidoarjo;Plt. Kepala Sekretariat
Mahesa Putri Wahyuningtyas ;Sekretariat;Sragen;Sragen;Perintis Kemerdekaan - Sragen;Plt. Kepala Sekretariat
Mai Rani Tarigan;Unit;Medan;Medan;A.R. Hakim - Medan;Plt. Kepala Unit
Mailani Kemala;Sekretariat;Kepulauan Riau;Tanjung Pinang;Basuki Rahmat No.10 - Tanjung Pinang;Plt. Kepala Sekretariat
Maimunah;Sekretariat;Banjarmasin;Banjarmasin;Pramuka - Banjarmasin;Kepala Sekretariat
Mairezi Rahmitasari;Unit;Pontianak;Ketapang;Diponegoro 15B - Ketapang;Kepala Unit
Makhmud Arifin;Sekretariat;Madiun;Madiun;Soekarno Hatta - Madiun;Kepala Sekretariat
Mardiah Tajun;Sekretariat;Pekanbaru;Pekanbaru;Jend. Sudirman - Pekanbaru;Plt. Kepala Sekretariat
Mareta Putri Pestaria Sitorus;Sekretariat;Kepulauan Riau;Batu Aji-Batam;Letjend. Suprapto;Plt. Kepala Sekretariat
Marliah;Sekretariat;Bandung 1;Bandung 1;Sumatera 35;Kepala Pelayanan
Marsen Sidauruk;Pusat;Pusat;Bandung;Purnawarman 34;Koordinator Kepala Bagian
Martina Wuri Kristyaningsih;Sekretariat;Yogyakarta;Yogyakarta;Abu Bakar Ali;Kepala Pelayanan
Maryati Agustina;Unit;Palembang;Palembang;Plaju;Kepala Unit
Masroyda Siringoringo;Sekretariat;Jakarta 4;Jakarta Barat;Kebon Jeruk;Kepala Pelayanan
Masrul Saragih;Cabang;Pekanbaru;Pekanbaru;Ahmad Yani 97 & 99 - Pekanbaru;Kepala Cabang
Maula Husnul Arifa;Unit;Kediri;Kediri;Kawi;Kepala Unit
Maulana Amri;Sekretariat;Aceh;Banda Aceh;Merduati;Plt. Kepala Sekretariat
Maulana Zulfikar Habibilah;Sekretariat;Probolinggo;Probolinggo;D.I Panjaitan 20 - Probolinggo;Kepala Sekretariat
Maulina Sari;Sekretariat;(blank);Binjai;W. Monginsidi - Binjai;Kepala Sekretariat
Maya Agustini;Cabang;Jakarta 4;Jakarta 4;Tebet Raya No.35;Plt. Kepala Bagian
Maya Widari;Sekretariat;Malang;Malang;Jl. Bandung 18 - Malang;Kepala Pelayanan
Meiliza;Sekretariat;Bukittinggi;Lubuk Basung;Lubuk Basung Kav. 8;Plt. Kepala Sekretariat
Melfa Silalahi;Sekretariat;Medan;Sei Rampah;Negara - Sei Rampah;Kepala Sekretariat
Mentina Manik;Unit;Asahan & Labuan Batu;Rantau Prapat;Husni Thamrin;Plt. Kepala Unit
Merlin Ria Adriana Limaheluw;Cabang;Kupang;Kupang;Cak Doko;Plt. Kepala Cabang
Mia Ayu Damayanti;Sekretariat;Surabaya;Surabaya;Klampis 25 G;Plt. Kepala Sekretariat
Miftahurrohmah Mas'udi;Sekretariat;Makassar;Makassar;Hasanuddin 24;Plt. Kepala Sekretariat
Mila Tamia;Sekretariat;Gresik;Cerme;Cerme Lor;Kepala Sekretariat
Miranda Sari Damanik;Unit;Medan;Medan;Pancing;Plt. Kepala Unit
Mita Marcelina;Sekretariat;Kudus;Kudus;Simpang Tujuh;Kepala Pelayanan
Mita Yutikasari;Sekretariat;Banten;Serang;Cipete -Serang;Plt. Kepala Sekretariat
Moh Sigit Sukaeri;Unit;Semarang;Semarang;Siliwangi Square - Semarang;Plt. Kepala Unit
Moh. Ahsanit Taqwim;Sekretariat;Kediri;Ngadiluwih;Moestopo 18;Plt. Kepala Sekretariat
Moh. Alex Chandra;Sekretariat;Blitar;Srengat;Dandong - Srengat;Kepala Sekretariat
Mohamad Mukti Wibowo;Sekretariat;Klaten;Sukoharjo;Veteran - Sukoharjo;Kepala Sekretariat
Mohamad Syahrul Fajar Febryanto;Sekretariat;Jombang;Jombang;Gubernur Suryo;Plt. Kepala Sekretariat
Mohammad Dian Purnama;Sekretariat;Kediri;Grogol;Sonorojo;Plt. Kepala Sekretariat
Mohammad Syaifullah Yusuf;Unit;Malang;Malang;Sultan Agung Utara 24 - Malang;Kepala Unit
Muhamad Ridwan, S.Pd.;Cabang;Karawang;Karawang;Pemda;Plt. Kepala Cabang
Muhamadi;Cabang;Jember;Jember;Sumatera 155 A & B - Jember;Kepala Cabang
Muhammad Afandi Sihotang;Sekretariat;(blank);Pandan;Oswald Siahaan No.1 ;Plt. Kepala Sekretariat
Muhammad Arynggatama;Pusat;Pusat;Bandung;Purnawarman 33;Koordinator Kepala Bagian
Muhammad Bilharman;Cabang;Aceh;Banda Aceh;Lueng Bata;Kepala Cabang
Muhammad Denny Septian;Cabang;Aceh;Banda Aceh;Lueng Bata;Plt. Kepala Bagian
Muhammad Fahri Rulian;Sekretariat;Sumsel I;Prabumulih;M Yamin;Kepala Pelayanan
Muhammad Fauzan;Sekretariat;Semarang;Demak;Demak;Plt. Kepala Sekretariat
Muhammad Galeih Saputra;Rayon;(blank);Indramayu;Sudirman - Indramayu;Plt. Kepala Rayon
Muhammad Hafid Ailah;Cabang;Madura;Pamekasan;Jokotole;Kepala Cabang
Muhammad Hakimayadi;Cabang;Banjarmasin;Banjarmasin;Mulawarman - Banjarmasin;Kepala Cabang
Muhammad Hamdika;Cabang;Bogor;Bogor;Merdeka 107 B - Bogor;Plt. Kepala Bagian
Muhammad Hamdika;Cabang;Bogor;Bogor;Merdeka 107 B - Bogor;Plt. Kepala Bagian
Muhammad Hanif Nurzaki;Unit;Salatiga;Salatiga;Osamaliki;Plt. Kepala Unit
Muhammad Harir;Sekretariat;Bekasi;Bekasi;Wisma Asri;Plt. Kepala Sekretariat
Muhammad Putra Prasetyo;Cabang;Banyuwangi;Banyuwangi;Brawijaya 8;Plt. Kepala Cabang
Mustari;Sekretariat;Sumsel I;Kayuagung;Letnan Muchtar Saleh 286;Plt. Kepala Sekretariat
Nabilla Hudaini;Sekretariat;Jakarta 1;Jakarta 1;Lubang Buaya 27;Kepala Pelayanan
Nadya Rohayati;Unit;Banjarmasin;Banjarbaru;Ahmad Yani KM. 33- Banjarbaru;Plt. Kepala Unit
Nanang Istanto;Unit;Bekasi;Tambun;Metland Tambun;Kepala Unit
Nanang Susanto;Sekretariat;Semarang;Semarang;Kedungmundu;Kepala Sekretariat
Nanda Salsabila;Sekretariat;Aceh;Banda Aceh;T. Nyak Arif;Plt. Kepala Sekretariat
Narisa Amri;Sekretariat;Jambi;Jambi;Telanaipura 59;Kepala Pelayanan
Nassi Daria;Rayon;(blank);Lubuk Linggau;Yos Sudarso - Lubuk Linggau;Plt. Kepala Rayon
Nathan;Pusat;Pusat;Bandung;Purnawarman 33;Manajer
Nazarudin Latif;Unit;Cilacap;Kroya;Jend. Sudirman - Kroya;Kepala Unit
Neneng Siti Aminah;Sekretariat;Cimahi - Cianjur;Padalarang;Padalarang;Kepala Sekretariat
Netty Irwani Midayanti Simbolon;Sekretariat;(blank);Stabat;Sudirman 29 - Binjai;Kepala Sekretariat
Ni Komang Tirta Pratiwi;Sekretariat;Bali;Gianyar;Bitera;Kepala Sekretariat
Ni Luh Suryanti;Sekretariat;Bali;Singaraja;Ahmad Yani - Singaraja;Kepala Sekretariat
Ni Made Siti Widari, S.Pd;Sekretariat;Bali;Tabanan;Gerokgak;Kepala Sekretariat
Ni Putu Ayu Yuliantini;Sekretariat;Bali;Amlapura;Subagan;Kepala Sekretariat
Ni Wayan Sopyana;Sekretariat;Bali;Ubud;Ubud;Kepala Sekretariat
Nia Kurniasih;Sekretariat;Bandung 2;Bandung 2;Solontongan;Kepala Pelayanan
Nicko Firnando, S.Pd;Sekretariat;Muara Bungo;Sungai Penuh;Sungai Penuh;Kepala Sekretariat
Nisa Nur Hidayati;Sekretariat;Bogor;Bogor;Warung Jambu;Plt. Kepala Sekretariat
Nomi Marbun;Sekretariat;Toba Samosir;Dolok Sanggul;Merdeka No. 56 - Doloksanggul;Plt. Kepala Sekretariat
Nora Yunita,SE;Unit;Depok;Depok;Cinere;Kepala Unit
Noto Raharjo;Pusat;Pusat;Bandung;Purnawarman 34;Manajer
Novauli Siahaan;Sekretariat;Kepulauan Riau;Sekupang-Batam;Tiban Impian No. 8;Plt. Kepala Sekretariat
Novelia Sari;Sekretariat;Pekanbaru;Pekanbaru;Durian;Kepala Sekretariat
Novi Riasti;Sekretariat;Pekanbaru;Duri;Jend. Sudirman 45 - Duri;Plt. Kepala Sekretariat
Nunung Rivia;Sekretariat;Padang;Painan;Painan;Kepala Sekretariat
Nur Aulya;Sekretariat;Banjarmasin;Banjarmasin;S. Parman - Banjarmasin;Plt. Kepala Sekretariat
Nur Endah Sulistyawati;Unit;Bantul;Wates;Bhayangkara - Wates;Kepala Unit
Nur Faizah;Sekretariat;Probolinggo;Kraksaan;Kraksaan;Plt. Kepala Sekretariat
Nur Indah Sari,S.Si;Unit;Bandung 1;Bandung 1;Purnawarman 36;Kepala Unit
Nur Khopipah Hadiansyah;Sekretariat;(blank);Kuningan;Siliwangi 65 - Kuningan;Kepala Pelayanan
Nuriva Sulistianti;Sekretariat;Bandung 1;Bandung 1;Antapani;Plt. Kepala Sekretariat
Nursalsabila Oktavia Ys;Sekretariat;Aceh;Sigli;Majid Ibrahim;Plt. Kepala Sekretariat
Nurul Mutrovina;Sekretariat;Mojokerto;Mojoagung;Mojoagung;Kepala Pelayanan
Nurul Syamsiah, SS;Sekretariat;Pekalongan;Tegal;Tubun;Kepala Sekretariat
Octavia Holy Angely Marpaung;Sekretariat;Toba Samosir;Siborongborong;Sisingamangaraja No. 153B - Siborongborong;Plt. Kepala Sekretariat
Oki Widyaningrum;Sekretariat;Semarang;Semarang;Pedurungan;Plt. Kepala Sekretariat
Oksyana Silawati;Sekretariat;Surabaya;Surabaya;Menganti A 32;Plt. Kepala Unit
Ony Syaiful Rizal, M.Pd;Unit;Madiun;Magetan;Jaksa Agung Suprapto - Magetan;Plt. Kepala Unit
Opik Taopik;Sekretariat;Bogor;Bogor;Baranangsiang;Plt. Kepala Sekretariat
Pawestri Mitayani;Unit;Surakarta;Surakarta;Monginsidi - Surakarta;Kepala Unit
Pransiska;Sekretariat;(blank);Berastagi;Berastagi;Plt. Kepala Sekretariat
Prasanti Eka Susanti;Unit;Salatiga;Ambarawa;Sudirman 111 - Ambarawa;Plt. Kepala Unit
Puja Risma Indah Nirmala;Unit;Karawang;Cikarang;Kasuari;Plt. Kepala Unit
Puji Agustina;Unit;Palembang;Palembang;Burlian;Kepala Unit
Puji Noviandari;Unit;Magelang;Muntilan;Muntilan;Plt. Kepala Unit
Puput Nurhisani;Sekretariat;Cimahi - Cianjur;Cipanas;Cipanas;Plt. Kepala Sekretariat
Purni Astuti;Rayon;(blank);Curup;Thamrin - Curup;Plt. Kepala Rayon
Purwoko Bayu Pranowo;Pusat;Pusat;Bandung;Purnawarman 34;Manajer
Putri Catur Mugiastuti;Sekretariat;Kudus;Jepara;Jepara;Kepala Sekretariat
Putri Diah Utami;Unit;Asahan & Labuan Batu;Perdagangan;Sudirman 239 - Perdagangan;Plt. Kepala Unit
Putri Dian Sari;Unit;Pekanbaru;Duri;Hangtuah 14;Kepala Unit
Putri Novianty;Sekretariat;Bekasi;Bekasi;Grand Galaxy;Plt. Kepala Sekretariat
Putri Novita Sari;Sekretariat;(blank);Pagaralam;Sp Tiga Telaga Biru - Pagaralam;Plt. Kepala Sekretariat
Putri Ramadhani;Sekretariat;Depok;Depok;Sarikaya;Kepala Pelayanan
Putut Wijayanto;Sekretariat;Madiun;Magetan;Mayjen Sukowati;Plt. Kepala Sekretariat
R. Ario Sukoco;Sekretariat;Jakarta 4;Jakarta 4;Sungai Sambas Iii;Kepala Pelayanan
R. Taofik Ramdani, S.Pd;Unit;Purwakarta;Purwakarta;Munjul;Plt. Kepala Unit
Rachmafadia Azzahra;Cabang;Depok;Depok;Sarikaya;Plt. Kepala Bagian
Radenal Prihandy Rachmantya;Sekretariat;Jakarta 3;Jakarta 3;Cibubur 14I;Kepala Pelayanan
Radhitya Insyafi Maulud;Sekretariat;Banyuwangi;Purwoharjo;Grajagan;Plt. Kepala Sekretariat
Ragil Ayu Kuswardani;Unit;Bali;Amlapura;Padangkerta;Kepala Unit
Rahmad Aditya;Cabang;Padang;Padang;Bandar Purus;Plt. Kepala Cabang
Rahmadian Aji Saputra;Unit;Mojokerto;Mojosari;Mojosari;Kepala Unit
Rahmatika;Sekretariat;Pekanbaru;Perawang;Perawang;Kepala Sekretariat
Rahmatilla Dwi Lestari;Sekretariat;Padang;Padang;Tarandam;Plt. Kepala Sekretariat
Rahmatulloh;Unit;Madura;Sampang;Imam Bonjol - Sampang;Plt. Kepala Unit
Rahnadi Fajar Puspandono;Unit;Wonogiri;Wonogiri;Jend. Sudirman - Wonogiri;Kepala Unit
Raki Krastiyanto;Cabang;Mojokerto;Mojokerto;Jayanegara;Kepala Cabang
Ramadiah Berutu;Sekretariat;(blank);Sidikalang;Empat Lima;Plt. Kepala Sekretariat
Ranny Febri Andini;Cabang;Purwakarta;Purwakarta;Martadinata 92 - Purwakarta;Plt. Kepala Bagian
Rano Kustiawan;Unit;Bandung 2;Rancaekek;Rancaekek;Kepala Unit
Ratih Damayanti, SE;Unit;Lampung;Bandar Lampung;Way Halim;Kepala Unit
Ratih Kumala Dewi;Unit;Tangerang Selatan;Pamulang;Pamulang;Plt. Kepala Unit
Ratih Wulan Sari;Sekretariat;Surakarta;Surakarta;L.U Adisucipto;Plt. Kepala Sekretariat
Ratna Widowati Sadi Putro;Sekretariat;Blitar;Blitar;Supriyadi 51;Kepala Sekretariat
Reasty Amanda;Unit;Bukittinggi;Padang Panjang;Soekarno Hatta - Padang Panjang;Plt. Kepala Unit
Redho Lasriantoni;Cabang;Muara Bungo;Muara Bungo;Simpang Pu - Muara Bungo;Plt. Kepala Cabang
Refin Satiti;Sekretariat;Klaten;Pedan;Pedan;Kepala Sekretariat
Reihan Adilfhitafta Aunillah;Sekretariat;Tangerang Kota;Tangerang Kota;Cipondoh;Plt. Kepala Sekretariat
Rendi Pratama;Cabang;Purwokerto;Purwokerto;Gatot Subroto 76 - Purwokerto;Plt. Kepala Bagian
Reny Eka Nurbaya, S.Si;Sekretariat;Purwakarta;Purwakarta;Martadinata 92 - Purwakarta;Kepala Pelayanan
Resti Wulansari;Sekretariat;Priangan Timur;Tasikmalaya;Mayor Utarya;Kepala Sekretariat
Restiana Nurman;Sekretariat;Bukittinggi;Lubuk Alung;Lubuk Alung;Kepala Sekretariat
Reza Hendrawan;Sekretariat;Bandung 2;Bandung 2;Ciwastra;Plt. Kepala Sekretariat
Rezki Safitri;Sekretariat;Gowa;Sungguminasa;Sungguminasa;Plt. Kepala Sekretariat
Ria Agustriani;Cabang;Bukittinggi;Bukittinggi;Guru Hamzah;Kepala Cabang
Ricko Juriaman Siahaan;Pusat;Pusat;Bojongsoang;Sapan;Manajer
Rieke Winanda;Sekretariat;Padang;Padang;Marapalam;Plt. Kepala Sekretariat
Rifki Rusviandi;Sekretariat;Bandung 1;Lembang;Lembang;Kepala Sekretariat
Rifky Azhari;Unit;Depok;Jagakarsa;Cipedak;Kepala Unit
Riki Rikardo;Cabang;Lombok;Mataram;Pejanggik 9;Kepala Cabang
Rina Rahayuningsih;Sekretariat;Wonogiri;Baturetno;Baturetno;Kepala Sekretariat
Rina Samsinar;Sekretariat;Pematangsiantar;Sidamanik;Sarimatondang;Kepala Sekretariat
Risabella;Sekretariat;Muara Bungo;Merangin;Jend. Sudirman - Merangin;Plt. Kepala Sekretariat
Risda Faulina Tinambunan;Cabang;Makassar;Makassar;Hasanuddin 81;Kepala Cabang
Riska Putri Asmawati;Cabang;Surakarta;Surakarta;Bhayangkara - Surakarta;Plt. Kepala Bagian
Ristina Deki Anjarsari, A.Md. Keb;Sekretariat;Surakarta;Kartasura;Kartasura;Plt. Kepala Sekretariat
Riwal Pratama;Cabang;Padang;Padang;Bandar Purus;Plt. Kepala Bagian
Rizki Inka Miftah;Sekretariat;Cilacap;Cilacap;Mt Haryono - Cilacap;Kepala Sekretariat
Rizki Mulyawan;Unit;Purwakarta;Subang;Otista - Subang;Kepala Unit
Rizky Oktavia;Unit;Mojokerto;Mojokerto;Trunojoyo;Plt. Kepala Unit
Rizky Wulandari;Sekretariat;Surabaya;Surabaya;Kusuma Bangsa 25 B - Surabaya;Plt. Kepala Sekretariat
Roberto Nasib Martua Manalu;Unit;Medan;Medan;Karya Wisata;Kepala Unit
Rocky Fredy Pratama, S.Pd;Unit;Purwakarta;Purwakarta;Martadinata 78 - Purwakarta;Kepala Unit
Rofika Kurniawati;Sekretariat;Salatiga;Ungaran;Ungaran;Kepala Sekretariat
Roganda Siregar;Cabang;Jakarta 4;Jakarta 4;Sungai Sambas Iii;Kepala Cabang
Rolling H.O. Manurung;Unit;Bandung 2;Bandung 2;Bubat;Kepala Unit
Roma Linca Sihombing;Cabang;Medan;Medan;Hayam Wuruk 5;Plt. Kepala Bagian
Roni Mutiara Sari Saragih;Sekretariat;(blank);Kabanjahe;Jamin Ginting 17 - Kabanjahe;Kepala Pelayanan
Ronita Rita Sagala;Sekretariat;(blank);Kebumen;Pejagoan;Kepala Sekretariat
Rony Budi Wicaksana;Sekretariat;Madiun;Madiun;Mt Haryono - Madiun;Kepala Sekretariat
Rosita;Unit;Bandung 1;Bandung 1;Setiabudi - Bandung;Kepala Unit
Rosmauli Christien;Unit;Sukabumi;Sukabumi;R.A. Kosasih -Sukabumi;Kepala Unit
Roy Maranatha Sidabutar;Unit;Karawang;Karawang;Mega Mall;Kepala Unit
Ruben Candra Panjaitan;Unit;Pematangsiantar;Tebing Tinggi;Sudirman - Tebing Tinggi;Plt. Kepala Unit
Rudolf Sidauruk;Pusat;Pusat;Bandung;Purnawarman 34;Manajer
Rustiningsih, S.Pd.;Unit;Lombok;Praya;Rinjani 37;Plt. Kepala Unit
Ryston Galatians Sihombing;Sekretariat;Sumsel I;Baturaja;Ahmad Yani - Baturaja;Plt. Kepala Sekretariat
Sadar Sinaga;Cabang;Bali;Denpasar;Melati;Kepala Cabang
Safnil Padang;Sekretariat;Aceh;Takengon;Bebesen - Takengon;Kepala Sekretariat
Sanjaya;Unit;Jakarta 4;Jakarta 4;Tebet Raya No.35;Kepala Unit
Santiara;Sekretariat;Sumsel I;Indralaya;Indralaya;Plt. Kepala Sekretariat
Sapta Daniyati;Cabang;Bantul;Bantul;Soepomo - Bantul;Plt. Kepala Bagian
Sapto Martua Hutapea;Cabang;Toba Samosir;Balige;Sisingamangaraja 1 - Balige;Kepala Cabang
Sapto Yuli Prasetyo;Cabang;Surabaya;Surabaya;Bkr Pelajar 28;Plt. Kepala Bagian
Sarjiyanto;Sekretariat;Purwokerto;Purwokerto;Gatot Subroto 76 - Purwokerto;Kepala Pelayanan
Saul Mambir Sihombing;Cabang;Jayapura;Jayapura Selatan;Entrop;Plt. Kepala Cabang
Senti Hauti Sagala;Cabang;Pontianak;Pontianak;A. Rahman 56;Plt. Kepala Cabang
Septian Yuwandis Amir;Sekretariat;Toba Samosir;Porsea;Patuan Nagari No. 4;Plt. Kepala Sekretariat
Setiani Purwaningsih;Sekretariat;Purwokerto;Banjarnegara;Jend. Sudirman - Banjarnegara;Kepala Sekretariat
Setiono. St;Sekretariat;Surabaya;Surabaya;Ngagel 121;Kepala Sekretariat
Sherly Lestia;Cabang;Pekanbaru;Pekanbaru;Ahmad Yani 97 & 99 - Pekanbaru;Plt. Kepala Bagian
Shobirin;Unit;Jakarta 1;Jakarta 1;Lampiri 11 A-B;Kepala Unit
Sigit Tri Wibowo;Cabang;Jakarta 3;Jakarta 3;Cibubur 14Q;Kepala Cabang
Silvy Angreany Tanjung;Cabang;Jambi;Jambi;Telanaipura 59;Plt. Kepala Cabang
Sinthya Oktaviani Karunia;Unit;Bandung 1;Bandung 1;Katamso - Bandung;Plt. Kepala Unit
Sisri Yulia;Unit;Pekanbaru;Pekanbaru;Panam 2;Plt. Kepala Unit
Siti Amyani;Cabang;Tangerang Selatan;Tangerang Selatan;Bsd City 20 - 22;Plt. Kepala Cabang
Siti Fatimah;Sekretariat;Padang;Padang;Gajah Mada 33 - Padang;Kepala Sekretariat
Siti Hapsari;Cabang;Bandung 1;Bandung 1;Sumatera 35;Plt. Kepala Bagian
Siti Hasma Wati;Cabang;Palembang;Palembang;Balayudha;Plt. Kepala Bagian
Siti Maryam, S. Pd;Cabang;Bogor;Bogor;Merdeka 107 B - Bogor;Kepala Cabang
Siti Mufiah;Sekretariat;Bekasi;Tambun;Sumber Jaya;Kepala Sekretariat
Siti Nurhalijah;Sekretariat;Tangerang Kota;Tangerang Kota;Tangcity;Plt. Kepala Sekretariat
Slamet Handayanto Amin;Cabang;Magelang;Magelang;Mayjen Sutoyo;Kepala Cabang
Sri Hartati;Cabang;Gresik;Gresik;Pangsud - Gresik;Plt. Kepala Cabang
Sri Haryati;Sekretariat;Magelang;Magelang;Pahlawan - Magelang;Kepala Sekretariat
Sri Lestari;Sekretariat;Yogyakarta;Yogyakarta;Yos Sudarso - Yogyakarta;Kepala Pelayanan
Sri Setiyowati;Cabang;Malang;Malang;Kertanegara 3 - Malang;Kepala Cabang
Sri Widiyawati;Sekretariat;Semarang;Semarang;Majapahit – Semarang;Kepala Sekretariat
Sriyanto, S.Si;Sekretariat;Sidoarjo;Sidoarjo;Kemangsen 1;Kepala Unit
Stirena Wendar Protesa;Unit;Yogyakarta;Yogyakarta;Godean;Kepala Unit
Sufajar;Pusat;Pusat;Bandung;Purnawarman 35;Koordinator Kepala Bagian
Sugeng Hariono;Unit;Malang;Lawang;Wahidin 27 - Lawang;Kepala Unit
Sugiyanto;Unit;Pasuruan;Bangil;Lumba - Lumba 610;Kepala Unit
Suhdi;Sekretariat;Jember;Situbondo;Sudirman - Situbondo;Kepala Sekretariat
Sulastri Ulandari, S.Pd;Sekretariat;Lombok;Selong;Tgh. Umar 18;Kepala Pelayanan
Sulistio;Sekretariat;Wonogiri;Karangmojo;Karangmojo;Plt. Kepala Sekretariat
Sumadi;Cabang;Asahan & Labuan Batu;Kisaran;Sm Raja 318;Kepala Cabang
Sundari;Unit;Tangerang Selatan;Tangerang Selatan;Bsd City 12 - 15;Plt. Kepala Unit
Superman Purba;Unit;Pematangsiantar;Saribudolok;Kabanjahe - Saribudolok;Kepala Unit
Surya Bakti Hsb;Sekretariat;(blank);Sibolga;D.I Panjaitan No.9 - Sibolga;Plt. Kepala Sekretariat
Susi Aprilyani;Rayon;(blank);Purworejo;Tentara Pelajar - Purworejo;Plt. Kepala Rayon
Susilo Nugroho;Unit;Klaten;Tawangsari;Pattimura 134 -Tawangsari;Kepala Unit
Susiyanto;Unit;Pekalongan;Brebes;Ahmad Yani - Brebes;Kepala Unit
Syafira Alifia Setia Putri;Cabang;Surabaya;Surabaya;Bkr Pelajar 28;Plt. Kepala Bagian
Syarifah Fitria Amalia Djamalullail;Sekretariat;Ambon;Ambon;Soedirman - Ambon;Plt. Kepala Sekretariat
Tahimonang Ambarita;Cabang;Bekasi;Bekasi;Noer Ali;Kepala Cabang
Talitha Rahma Khoeri;Sekretariat;Tangerang Selatan;Tangerang Selatan;Bsd City 20 - 22;Kepala Pelayanan
Tania Azhar;Sekretariat;Bandung 2;Margahayu-Kab. Bandung;Margahayu;Plt. Kepala Sekretariat
Tanti Setyopratiwi, S.Si;Sekretariat;Sidoarjo;Sidoarjo;Jenggolo;Kepala Pelayanan
Teger Prananda Bangun;Sekretariat;Pasuruan;Pandaan;Dr. Soetomo 28 - Pandaan;Kepala Sekretariat
Tiara Indah Ashari, S.S;Unit;Wonogiri;Wonosari;Agus Salim 67 - Wonosari;Plt. Kepala Unit
Titin Catur Winarti;Sekretariat;Surakarta;Surakarta;Ngemplak;Plt. Kepala Sekretariat
Tito Sanjaya;Unit;Samarinda;Samarinda;Cempaka;Kepala Unit
Tiur Ayuningsih Oktaviani;Unit;Jakarta 3;Jakarta 3;Kerja Bakti;Plt. Kepala Unit
Tri Andini;Rayon;(blank);Manna;Sudirman - Manna;Plt. Kepala Rayon
Tri Apri Kartini;Unit;Purwokerto;Purbalingga;Letkol Isdiman 28A - Purwokerto;Kepala Unit
Tri Manto;Cabang;Sragen;Sragen;Sukowati 179 - Sragen;Plt. Kepala Cabang
Tri Mulyani Eka Putri;Sekretariat;Padang;Padang;S. Parman - Padang;Kepala Sekretariat
Tunas Nyana Surya;Sekretariat;Jombang;Nganjuk;Ahmad Yani 313 - Nganjuk;Kepala Unit
Tusniawati;Cabang;Bandung 2;Bandung 2;Solontongan;Kepala Cabang
Umul Istiqomah;Unit;Jember;Situbondo;Madura 22 -Situbondo;Kepala Unit
Verawati M;Cabang;Bengkulu;Bengkulu;S. Parman - Bengkulu;Plt. Kepala Bagian
Vincentia Nora Laksminingrum;Cabang;Klaten;Klaten;Merbabu;Kepala Cabang
Vinia Monika;Sekretariat;Padang;Padang;Cengkeh;Kepala Sekretariat
Vio Suanara;Sekretariat;Padang;Solok;Ki Hajar Dewantoro - Solok;Kepala Pelayanan
Vistamustika;Sekretariat;Palu;Palu;Basuki Rahmat - Palu;Plt. Kepala Sekretariat
Wahyu Murtopo;Unit;Bandung 2;Bandung 2;Mtc;Kepala Unit
Wahyuni Silvia;Sekretariat;Cimahi - Cianjur;Batujajar;Batujajar;Plt. Kepala Sekretariat
Waldianson Sidauruk;Unit;Medan;Marelan-Medan;Yos Sudarso 32 - Marelan;Kepala Unit
Wanda Oksaprillia;Sekretariat;Balikpapan;Balikpapan;Soekarno Hatta - Balikpapan;Plt. Kepala Secretariat
Wina Agustina;Cabang;Tangerang Kota;Tangerang Kota;Kelapa Kuning;Kepala Cabang
Winda Aulia;Sekretariat;Banten;Cilegon;PCI;Plt. Kepala Unit
Winda Harahap;Sekretariat;Pekanbaru;Pekanbaru;Imam Munandar;Kepala Sekretariat
Wisnu Agustio Nugraha;Cabang;Cirebon;Cirebon;Kartini - Cirebon;Plt. Kepala Cabang
Wiyono;Unit;Magelang;Temanggung;Jend. Sudirman - Temanggung;Kepala Unit
Wuri Vebriyanti;Cabang;Balikpapan;Balikpapan;Wiluyo Puspoyudo;Kepala Cabang
Yahya Muhaimin;Unit;Palembang;Palembang;Ahmad Dahlan;Plt. Kepala Unit
Yamin;Unit;Madura;Bangkalan;Bangkalan;Kepala Unit
Yanti Nurmala, S.Pd;Unit;Priangan Timur;Singaparna;Borolong;Kepala Unit
Yayah Suryamah;Cabang;Sumedang;Sumedang;Sumedang;Kepala Cabang
Yayan Ruswana, S.Pd.;Unit;Priangan Timur;Tasikmalaya;Re Martadinata - Tasikmalaya;Plt. Kepala Unit
Yeni Margareth Marpaung;Sekretariat;Pontianak;Singkawang;Sudirman No. 38 - Singkawang;Plt. Kepala Sekretariat
Yessi Sensy Sinaga;Sekretariat;Toba Samosir;Tarutung;Sisingamaraja 77 - Tarutung;Plt. Kepala Sekretariat
Yohanes Akwila Ronggo Warsito;Unit;Malang;Malang;Jl. Danau Toba - Malang;Kepala Unit
Yohanes Kurniawan, S.E., M.M.;Pusat;Pusat;Bandung;Purnawarman 34;Manajer
Yoki Antoni Saragih;Unit;Pontianak;Pontianak;Gusti Hamzah 32;Kepala Unit
Yoseph Hendrawan;Cabang;Sukabumi;Sukabumi;Syamsudin 29;Kepala Cabang
Yossi Harna Nainggolan;Sekretariat;Medan;Medan;Panglima Denai;Kepala Sekretariat
Yubie Iqbalsyah Hartono;Sekretariat;Cimahi - Cianjur;Ciranjang;Ciranjang;Plt. Kepala Sekretariat
Yudi Trisila;Sekretariat;Lampung;Rajabasa-Bandar Lampung;Pramuka;Kepala Pelayanan
Yuli Sanariah;Unit;Palembang;Palembang;Bukit Siguntang;Kepala Unit
Yulia Sanudin;Sekretariat;Lampung;Bandar Lampung;Cokroaminoto - Bandar Lampung;Kepala Pelayanan
Yuliani;Unit;Pekalongan;Pemalang;Ahmad Yani - Pemalang;Kepala Unit
Yulius Abednego;Sekretariat;Surakarta;Mojolaban;Mojolaban;Plt. Kepala Sekretariat
Yuni Anggraeni;Cabang;Bantul;Bantul;Soepomo - Bantul;Plt. Kepala Bagian
Yuni Safitri;Sekretariat;(blank);Kebumen;Indrakila (Taman Kota);Plt. Kepala Unit
Yuni Zahara;Sekretariat;Muara Bungo;Mukomuko;Ujung Padang - Mukomuko;Kepala Pelayanan
Yunita Sari;Sekretariat;Tulungagung;Suruhan Kidul-Kab. Tulung Agung;Suruhan Kidul;Kepala Sekretariat
Yusli Saptenno;Cabang;Ambon;Ambon;Diponegoro - Ambon;Kepala Cabang
Yusniar Tamba;Sekretariat;Muara Bungo;Sarolangun;Lintas Sumatera - Sarolangun;Kepala Pelayanan
Yusran Halide;Sekretariat;Makassar;Palopo;Andi Kambo;Kepala Sekretariat
Zaenal Arifin;Cabang;Wonogiri;Wonogiri;Ahmad Yani - Wonogiri;Kepala Cabang
Zahrotiy Irsyad;Unit;Payakumbuh;Payakumbuh;Koto Nan Ampek;Plt. Kepala Unit
Zainuddin;Rayon;(blank);Binjai;Sudirman - Binjai;Plt. Kepala Rayon
Zuhdiawan Yanuar;Cabang;Probolinggo;Probolinggo;Soekarno Hatta 33 - Probolinggo;Kepala Cabang
Zulfadli;Cabang;Kepulauan Riau;Batam;Citra Indah A1 No.8;Plt. Kepala Cabang`;

export const listPegawai: Pegawai[] = rawPegawai
  .trim()
  .split("\n")
  .map((line) => {
    const [nama, cakupan, cabang, kota, sekretariat, jabatan] = line.split(";");
    return {
      nama: nama || "",
      cakupan: cakupan || "",
      cabang: cabang || "",
      kota: kota || "",
      sekretariat: sekretariat || "",
      jabatan: jabatan || "",
    };
  });
