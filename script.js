
// ==========================================
// NIAGAKU PRO - SISTEM MANAJEMEN UMKM
// ==========================================

// DATA LAMA TETAP DIPERTAHANKAN
function ambilData(kunci) {
  try {
    const data = JSON.parse(localStorage.getItem(kunci) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

let produk = ambilData("niagaku_produk");
let transaksi = ambilData("niagaku_transaksi");
let keranjang = [];
let transaksiTerpilihId = null;

// IDENTITAS TOKO
let pengaturan = {};

try {
  pengaturan = JSON.parse(
    localStorage.getItem("niagaku_pengaturan") || "{}"
  );
} catch (error) {
  pengaturan = {};
}

// ==========================================
// FUNGSI DASAR
// ==========================================

function rupiah(angka) {
  return "Rp" + Number(angka || 0).toLocaleString("id-ID");
}

function simpanData() {
  localStorage.setItem("niagaku_produk", JSON.stringify(produk));
  localStorage.setItem("niagaku_transaksi", JSON.stringify(transaksi));
  localStorage.setItem("niagaku_pengaturan", JSON.stringify(pengaturan));
}

function buatId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function tampilkanPesan(pesan) {
  alert(pesan);
}

// ==========================================
// NAVIGASI HALAMAN
// ==========================================

function showPage(page) {
  document.querySelectorAll(".page").forEach(function(item) {
    item.classList.remove("active");
  });

  const halaman = document.getElementById(page);

  if (!halaman) return;

  halaman.classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(function(btn) {
    btn.classList.remove("active");
  });

  const tombol = document.querySelector(
    '.nav-btn[onclick="showPage(\'' + page + '\')"]'
  );

  if (tombol) tombol.classList.add("active");

  if (page === "produk") renderProduk();
  if (page === "penjualan") {
    tampilkanPilihanProduk();
    tampilkanKeranjang();
  }
  if (page === "riwayat") renderRiwayat();
  if (page === "laporan") updateLaporan();
  if (page === "pengaturan") muatPengaturan();

  updateDashboard();
}

// ==========================================
// PRODUK
// ==========================================

function showForm() {
  const form = document.getElementById("formProduk");

  form.hidden = false;

  document.getElementById("namaProduk").value = "";
  document.getElementById("kategoriProduk").value = "";
  document.getElementById("hargaModal").value = "";
  document.getElementById("hargaJual").value = "";
  document.getElementById("stokProduk").value = "";

  document.getElementById("namaProduk").focus();
}

function tutupForm() {
  document.getElementById("formProduk").hidden = true;
}

function simpanProduk() {
  const nama = document.getElementById("namaProduk").value.trim();
  const kategori = document.getElementById("kategoriProduk").value;
  const modal = Number(document.getElementById("hargaModal").value);
  const jual = Number(document.getElementById("hargaJual").value);
  const stok = Number(document.getElementById("stokProduk").value);

  if (!nama || !kategori) {
    tampilkanPesan("Nama dan kategori produk wajib diisi.");
    return;
  }

  if (
    document.getElementById("hargaModal").value === "" ||
    document.getElementById("hargaJual").value === "" ||
    document.getElementById("stokProduk").value === ""
  ) {
    tampilkanPesan("Harga modal, harga jual, dan stok wajib diisi.");
    return;
  }

  if (
    !Number.isFinite(modal) ||
    !Number.isFinite(jual) ||
    !Number.isFinite(stok) ||
    modal < 0 ||
    jual < 0 ||
    stok < 0
  ) {
    tampilkanPesan("Masukkan angka yang valid dan tidak boleh negatif.");
    return;
  }

  if (jual < modal) {
    tampilkanPesan("Harga jual tidak boleh lebih rendah dari harga modal.");
    return;
  }

  produk.push({
    id: buatId(),
    nama: nama,
    kategori: kategori,
    modal: modal,
    jual: jual,
    stok: stok
  });

  simpanData();
  tutupForm();
  renderProduk();
  tampilkanPilihanProduk();
  updateDashboard();

  tampilkanPesan("Produk berhasil disimpan.");
}

function renderProduk() {
  const tempat = document.getElementById("daftarProduk");
  if (!tempat) return;

  tempat.innerHTML = "";

  const cari = (
    document.getElementById("cariProduk")?.value || ""
  ).toLowerCase();

  const kategoriFilter =
    document.getElementById("filterKategori")?.value || "";

  const hasil = produk.filter(function(item) {
    const cocokNama = (item.nama || "").toLowerCase().includes(cari);
    const cocokKategori =
      !kategoriFilter || (item.kategori || "Lainnya") === kategoriFilter;

    return cocokNama && cocokKategori;
  });

  if (hasil.length === 0) {
    tempat.innerHTML = "<p>Produk belum tersedia.</p>";
    return;
  }

  hasil.forEach(function(item) {
    const card = document.createElement("div");
    card.className = "product-card";

    const nama = document.createElement("h3");
    nama.textContent = item.nama || "Tanpa nama";

    const info = document.createElement("p");
    info.textContent = "Kategori: " + (item.kategori || "Lainnya");

    const hargaJual = document.createElement("p");
    hargaJual.textContent = "Harga jual: " + rupiah(item.jual);

    const hargaModal = document.createElement("p");
    hargaModal.textContent = "Harga modal: " + rupiah(item.modal);

    const stok = document.createElement("p");
    stok.textContent = "Stok: " + Number(item.stok || 0);

    const tombolEdit = document.createElement("button");
    tombolEdit.textContent = "Edit";
    tombolEdit.onclick = function() {
      editProduk(item.id);
    };

    const tombolHapus = document.createElement("button");
    tombolHapus.textContent = "Hapus";
    tombolHapus.onclick = function() {
      hapusProduk(item.id);
    };

    card.append(
      nama,
      info,
      hargaJual,
      hargaModal,
      stok,
      tombolEdit,
      tombolHapus
    );

    tempat.appendChild(card);
  });
}

function editProduk(id) {
  const item = produk.find(function(p) {
    return String(p.id) === String(id);
  });

  if (!item) return;

  const nama = prompt("Nama produk:", item.nama);
  if (nama === null) return;

  const kategori = prompt(
    "Kategori produk (Makanan, Minuman, Fashion, Elektronik, Kecantikan, Kebutuhan Rumah, Lainnya):",
    item.kategori || "Lainnya"
  );

  if (kategori === null) return;

  const kategoriValid = [
    "Makanan",
    "Minuman",
    "Fashion",
    "Elektronik",
    "Kecantikan",
    "Kebutuhan Rumah",
    "Lainnya"
  ];

  const kategoriDipilih = kategoriValid.find(function(k) {
    return k.toLowerCase() === kategori.trim().toLowerCase();
  });

  if (!kategoriDipilih) {
    tampilkanPesan("Kategori tidak dikenal. Gunakan nama kategori yang tersedia.");
    return;
  }

  const modal = prompt("Harga modal:", item.modal);
  if (modal === null) return;

  const jual = prompt("Harga jual:", item.jual);
  if (jual === null) return;

  const stok = prompt("Jumlah stok:", item.stok);
  if (stok === null) return;

  if (
    !nama.trim() ||
    modal.trim() === "" ||
    jual.trim() === "" ||
    stok.trim() === "" ||
    !Number.isFinite(Number(modal)) ||
    !Number.isFinite(Number(jual)) ||
    !Number.isFinite(Number(stok)) ||
    Number(modal) < 0 ||
    Number(jual) < Number(modal) ||
    Number(stok) < 0
  ) {
    tampilkanPesan("Data tidak valid. Periksa kembali isian produk.");
    return;
  }

  item.nama = nama.trim();
  item.kategori = kategoriDipilih;
  item.modal = Number(modal);
  item.jual = Number(jual);
  item.stok = Number(stok);

  simpanData();
  renderProduk();
  tampilkanPilihanProduk();
  updateDashboard();

  tampilkanPesan("Produk berhasil diperbarui.");
}

function hapusProduk(id) {
  const item = produk.find(function(p) {
    return String(p.id) === String(id);
  });

  if (!item) return;

  const pernahTerjual = transaksi.some(function(tr) {
    return (tr.items || []).some(function(barang) {
      return String(barang.id) === String(id);
    });
  });

  if (pernahTerjual) {
    tampilkanPesan(
      "Produk ini sudah tercatat dalam transaksi. Produk tidak dapat dihapus agar riwayat tetap aman."
    );
    return;
  }

  if (!confirm("Hapus produk " + item.nama + "?")) return;

  produk = produk.filter(function(p) {
    return String(p.id) !== String(id);
  });

  simpanData();
  renderProduk();
  tampilkanPilihanProduk();
  updateDashboard();
}

// ==========================================
// KASIR DAN KERANJANG
// ==========================================

function tampilkanPilihanProduk() {
  const select = document.getElementById("pilihProduk");
  if (!select) return;

  select.innerHTML = '<option value="">Pilih produk</option>';

  produk.forEach(function(item) {
    if (Number(item.stok) <= 0) return;

    const option = document.createElement("option");
    option.value = item.id;
    option.textContent =
      item.nama + " - " + rupiah(item.jual) +
      " (Stok: " + item.stok + ")";

    select.appendChild(option);
  });
}

function tambahKeranjang() {
  const id = document.getElementById("pilihProduk").value;
  const jumlah = Number(document.getElementById("jumlahJual").value);

  if (!id) {
    tampilkanPesan("Pilih produk terlebih dahulu.");
    return;
  }

  if (!Number.isInteger(jumlah) || jumlah <= 0) {
    tampilkanPesan("Jumlah harus berupa bilangan bulat lebih dari nol.");
    return;
  }

  const item = produk.find(function(p) {
    return String(p.id) === String(id);
  });

  if (!item) {
    tampilkanPesan("Produk tidak ditemukan.");
    return;
  }

  const ada = keranjang.find(function(k) {
    return String(k.id) === String(id);
  });

  const jumlahKeranjang = ada ? ada.jumlah : 0;

  if (jumlahKeranjang + jumlah > Number(item.stok)) {
    tampilkanPesan("Stok tidak mencukupi.");
    return;
  }

  if (ada) {
    ada.jumlah += jumlah;
  } else {
    keranjang.push({
      id: item.id,
      nama: item.nama,
      modal: Number(item.modal),
      harga: Number(item.jual),
      jumlah: jumlah
    });
  }

  document.getElementById("jumlahJual").value = 1;
  document.getElementById("pilihProduk").value = "";

  tampilkanKeranjang();
}

function tampilkanKeranjang() {
  const tempat = document.getElementById("keranjang");
  const totalTempat = document.getElementById("totalBayar");

  if (!tempat || !totalTempat) return;

  tempat.innerHTML = "";

  if (keranjang.length === 0) {
    tempat.innerHTML = "<p>Keranjang masih kosong.</p>";
  }

  keranjang.forEach(function(item, index) {
    const card = document.createElement("div");
    card.className = "cart-item";

    const info = document.createElement("div");

    const nama = document.createElement("strong");
    nama.textContent = item.nama;

    const detail = document.createElement("p");
    detail.textContent =
      item.jumlah + " x " + rupiah(item.harga);

    info.append(nama, detail);

    const subtotal = document.createElement("strong");
    subtotal.textContent = rupiah(item.harga * item.jumlah);

    const hapus = document.createElement("button");
    hapus.textContent = "Hapus";
    hapus.onclick = function() {
      keranjang.splice(index, 1);
      tampilkanKeranjang();
    };

    card.append(info, subtotal, hapus);
    tempat.appendChild(card);
  });

  const total = keranjang.reduce(function(sum, item) {
    return sum + item.harga * item.jumlah;
  }, 0);

  totalTempat.textContent = rupiah(total);
}

// ==========================================
// SIMPAN TRANSAKSI
// ==========================================

function simpanTransaksi() {
  if (keranjang.length === 0) {
    tampilkanPesan("Keranjang masih kosong.");
    return;
  }

  for (const item of keranjang) {
    const barang = produk.find(function(p) {
      return String(p.id) === String(item.id);
    });

    if (!barang || Number(barang.stok) < item.jumlah) {
      tampilkanPesan(
        "Stok " + item.nama + " tidak mencukupi. Periksa kembali."
      );
      tampilkanPilihanProduk();
      return;
    }
  }

  if (!confirm("Simpan transaksi ini?")) return;

  let total = 0;
  let keuntungan = 0;

  const daftarBarang = keranjang.map(function(item) {
    const barang = produk.find(function(p) {
      return String(p.id) === String(item.id);
    });

    barang.stok -= item.jumlah;

    const subtotal = item.harga * item.jumlah;
    const untung = (item.harga - item.modal) * item.jumlah;

    total += subtotal;
    keuntungan += untung;

    return {
      id: item.id,
      nama: item.nama,
      modal: item.modal,
      harga: item.harga,
      jumlah: item.jumlah,
      subtotal: subtotal,
      keuntungan: untung
    };
  });

  const dataTransaksi = {
    id: buatId(),
    tanggal: new Date().toISOString(),
    total: total,
    keuntungan: keuntungan,
    items: daftarBarang
  };

  transaksi.push(dataTransaksi);

  simpanData();

  keranjang = [];

  tampilkanKeranjang();
  tampilkanPilihanProduk();
  renderProduk();
  renderRiwayat();
  updateDashboard();
  updateLaporan();

  transaksiTerpilihId = dataTransaksi.id;
  tampilkanStruk(dataTransaksi);

  tampilkanPesan("Transaksi berhasil disimpan.");
}

// ==========================================
// RIWAYAT TRANSAKSI
// ==========================================

function renderRiwayat() {
  const tempat = document.getElementById("daftarRiwayat");
  if (!tempat) return;

  tempat.innerHTML = "";

  if (transaksi.length === 0) {
    tempat.innerHTML = "<p>Belum ada transaksi.</p>";
    return;
  }

  transaksi.slice().reverse().forEach(function(tr) {
    const card = document.createElement("div");
    card.className = "history-card";

    const tanggal = new Date(tr.tanggal).toLocaleString("id-ID");

    const judul = document.createElement("h3");
    judul.textContent = "Transaksi #" + tr.id;

    const waktu = document.createElement("p");
    waktu.textContent = tanggal;

    const total = document.createElement("p");
    total.textContent = "Total: " + rupiah(tr.total);

    const untung = document.createElement("p");
    untung.textContent = "Keuntungan: " + rupiah(tr.keuntungan);

    const tombol = document.createElement("button");
    tombol.textContent = "Lihat Struk";
    tombol.onclick = function() {
      lihatDetailTransaksi(tr.id);
    };

    card.append(judul, waktu, total, untung, tombol);
    tempat.appendChild(card);
  });
}

function lihatDetailTransaksi(id) {
  const tr = transaksi.find(function(item) {
    return String(item.id) === String(id);
  });

  if (!tr) return;

  transaksiTerpilihId = tr.id;
  tampilkanStruk(tr);
}

function tampilkanStruk(tr) {
  const modal = document.getElementById("modalStruk");
  const isi = document.getElementById("isiStruk");

  if (!modal || !isi) return;

  const tanggal = new Date(tr.tanggal).toLocaleString("id-ID");

  const namaToko = pengaturan.nama || "NiagaKu";
  const alamat = pengaturan.alamat || "";
  const telepon = pengaturan.telepon || "";

  isi.innerHTML = "";

  const judul = document.createElement("h2");
  judul.textContent = namaToko;

  const alamatText = document.createElement("p");
  alamatText.textContent = alamat;

  const teleponText = document.createElement("p");
  teleponText.textContent = telepon;

  const garis = document.createElement("hr");

  const nomor = document.createElement("p");
  nomor.textContent = "Transaksi #" + tr.id;

  const waktu = document.createElement("p");
  waktu.textContent = tanggal;

  isi.append(
    judul,
    alamatText,
    teleponText,
    garis,
    nomor,
    waktu
  );

  (tr.items || []).forEach(function(item) {
    const baris = document.createElement("div");
    baris.className = "struk-row";

    const nama = document.createElement("span");
    nama.textContent =
      item.nama + " x " + item.jumlah;

    const harga = document.createElement("span");
    harga.textContent = rupiah(
      item.subtotal || item.harga * item.jumlah
    );

    baris.append(nama, harga);
    isi.appendChild(baris);
  });

  const garis2 = document.createElement("hr");

  const total = document.createElement("h3");
  total.textContent = "Total: " + rupiah(tr.total);

  const untung = document.createElement("p");
  untung.textContent = "Keuntungan: " + rupiah(tr.keuntungan);

  isi.append(garis2, total, untung);

  modal.hidden = false;
}

function tutupStruk() {
  document.getElementById("modalStruk").hidden = true;
}


function bagikanWhatsApp() {
  const tr = transaksi.find(function(item) {
    return String(item.id) === String(transaksiTerpilihId);
  });

  if (!tr) {
    tampilkanPesan("Transaksi tidak ditemukan.");
    return;
  }

  let pesan = "*" + (pengaturan.nama || "NiagaKu") + "*\n";

  if (pengaturan.alamat) {
    pesan += pengaturan.alamat + "\n";
  }

  if (pengaturan.telepon) {
    pesan += "Telp/WA: " + pengaturan.telepon + "\n";
  }

  pesan += "\n";
  pesan += "Transaksi #" + tr.id + "\n";
  pesan += new Date(tr.tanggal).toLocaleString("id-ID") + "\n\n";

  (tr.items || []).forEach(function(item) {
    pesan += item.nama + " x " + item.jumlah;
    pesan += " = " + rupiah(
      item.subtotal || item.harga * item.jumlah
    ) + "\n";
  });

  pesan += "\n*Total: " + rupiah(tr.total) + "*";
  pesan += "\n*Keuntungan: " + rupiah(tr.keuntungan) + "*";

  pesan += "\n\nTerima kasih telah berbelanja.";

  const url = "https://wa.me/?text=" + encodeURIComponent(pesan);
  window.open(url, "_blank");
}


// ==========================================
// DASHBOARD DAN GRAFIK
// ==========================================

function updateDashboard() {
  const totalOmzet = transaksi.reduce(function(sum, tr) {
    return sum + Number(tr.total || 0);
  }, 0);

  const totalUntung = transaksi.reduce(function(sum, tr) {
    return sum + Number(tr.keuntungan || 0);
  }, 0);

  document.getElementById("omzet").textContent = rupiah(totalOmzet);
  document.getElementById("keuntungan").textContent = rupiah(totalUntung);
  document.getElementById("jumlahProduk").textContent = produk.length;

  const stokHabis = produk.filter(function(item) {
    return Number(item.stok) <= 0;
  }).length;

  document.getElementById("stokHabis").textContent = stokHabis;

  tampilkanPeringatanStok();
  tampilkanTransaksiTerakhir();
  renderGrafik();
}

function tampilkanPeringatanStok() {
  const tempat = document.getElementById("peringatanStok");
  if (!tempat) return;

  tempat.innerHTML = "";

  const stokRendah = produk.filter(function(item) {
    return Number(item.stok) <= 5;
  });

  if (stokRendah.length === 0) {
    tempat.innerHTML = "<p>Semua stok produk dalam kondisi aman.</p>";
    return;
  }

  stokRendah.forEach(function(item) {
    const p = document.createElement("p");
    p.className = "warning-item";
    p.textContent =
      item.nama + " - Sisa stok " + item.stok;
    tempat.appendChild(p);
  });
}

function tampilkanTransaksiTerakhir() {
  const tempat = document.getElementById("transaksiTerakhir");
  if (!tempat) return;

  tempat.innerHTML = "";

  const data = transaksi.slice(-3).reverse();

  if (data.length === 0) {
    tempat.innerHTML = "<p>Belum ada transaksi.</p>";
    return;
  }

  data.forEach(function(tr) {
    const p = document.createElement("p");
    p.textContent =
      "#" + tr.id + " - " + rupiah(tr.total);
    tempat.appendChild(p);
  });
}

function renderGrafik() {
  const tempat = document.getElementById("grafikPenjualan");
  if (!tempat) return;

  tempat.innerHTML = "";

  if (transaksi.length === 0) {
    tempat.innerHTML = "<p>Belum ada data penjualan.</p>";
    return;
  }

  const kelompok = {};

  transaksi.forEach(function(tr) {
    const tanggal = new Date(tr.tanggal);

    if (isNaN(tanggal.getTime())) return;

    const kunci = tanggal.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short"
    });

    kelompok[kunci] =
      (kelompok[kunci] || 0) + Number(tr.total || 0);
  });

  const data = Object.entries(kelompok).slice(-7);

  const nilaiMaks = Math.max(
    ...data.map(function(item) {
      return item[1];
    }),
    1
  );

  data.forEach(function(item) {
    const kolom = document.createElement("div");
    kolom.className = "chart-bar";

    const angka = document.createElement("span");
    angka.textContent = rupiah(item[1]);

    const batang = document.createElement("div");
    batang.className = "bar";
    batang.style.height =
      Math.max(5, item[1] / nilaiMaks * 100) + "px";

    const label = document.createElement("small");
    label.textContent = item[0];

    kolom.append(angka, batang, label);
    tempat.appendChild(kolom);
  });
}

// ==========================================
// LAPORAN
// ==========================================

function updateLaporan() {
  const filter =
    document.getElementById("filterPeriode")?.value || "semua";

  const sekarang = new Date();

  const hasil = transaksi.filter(function(tr) {
    const tanggal = new Date(tr.tanggal);

    if (isNaN(tanggal.getTime())) return false;

    if (filter === "semua") return true;

    if (filter === "hari") {
      return tanggal.toDateString() === sekarang.toDateString();
    }

    if (filter === "7hari") {
      const awal = new Date(sekarang);
      awal.setDate(sekarang.getDate() - 6);
      awal.setHours(0, 0, 0, 0);

      return tanggal >= awal && tanggal <= sekarang;
    }

    if (filter === "bulan") {
      return (
        tanggal.getMonth() === sekarang.getMonth() &&
        tanggal.getFullYear() === sekarang.getFullYear()
      );
    }

    return true;
  });

  const totalOmzet = hasil.reduce(function(sum, tr) {
    return sum + Number(tr.total || 0);
  }, 0);

  const totalUntung = hasil.reduce(function(sum, tr) {
    return sum + Number(tr.keuntungan || 0);
  }, 0);

  document.getElementById("jumlahTransaksi").textContent = hasil.length;
  document.getElementById("laporanOmzet").textContent = rupiah(totalOmzet);
  document.getElementById("laporanUntung").textContent = rupiah(totalUntung);
}

// ==========================================
// IDENTITAS TOKO
// ==========================================

function muatPengaturan() {
  document.getElementById("namaToko").value = pengaturan.nama || "";
  document.getElementById("teleponToko").value = pengaturan.telepon || "";
  document.getElementById("alamatToko").value = pengaturan.alamat || "";
}

function simpanPengaturan() {
  pengaturan = {
    nama: document.getElementById("namaToko").value.trim(),
    telepon: document.getElementById("teleponToko").value.trim(),
    alamat: document.getElementById("alamatToko").value.trim()
  };

  simpanData();

  tampilkanPesan("Identitas toko berhasil disimpan.");
}

// ==========================================
// BACKUP DATA
// ==========================================

function eksporData() {
  const cadangan = {
    aplikasi: "NiagaKu Pro",
    versi: 1,
    tanggalCadangan: new Date().toISOString(),
    produk: produk,
    transaksi: transaksi,
    pengaturan: pengaturan
  };

  const file = new Blob(
    [JSON.stringify(cadangan, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download =
    "cadangan-niagaku-" +
    new Date().toISOString().slice(0, 10) +
    ".json";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(function() {
    URL.revokeObjectURL(url);
  }, 1000);

  tampilkanPesan(
    "Proses pencadangan dimulai. Periksa folder Download HP Anda."
  );
}

function imporData(event) {
  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);

      if (
        !data ||
        !Array.isArray(data.produk) ||
        !Array.isArray(data.transaksi)
      ) {
        throw new Error("Format cadangan tidak sesuai.");
      }

      if (!confirm(
        "Pulihkan data dari cadangan? Data produk dan transaksi saat ini akan diganti."
      )) {
        event.target.value = "";
        return;
      }

      produk = data.produk;
      transaksi = data.transaksi;
      pengaturan = data.pengaturan || {};

      simpanData();

      keranjang = [];

      renderProduk();
      renderRiwayat();
      tampilkanKeranjang();
      tampilkanPilihanProduk();
      updateDashboard();
      updateLaporan();
      muatPengaturan();

      tampilkanPesan("Data berhasil dipulihkan.");
    } catch (error) {
      tampilkanPesan(
        "File cadangan tidak valid atau rusak."
      );
    }

    event.target.value = "";
  };

  reader.onerror = function() {
    tampilkanPesan("File tidak dapat dibaca.");
    event.target.value = "";
  };

  reader.readAsText(file);
}

// ==========================================
// CETAK / SIMPAN PDF
// ==========================================

function simpanPDF() {
  const modal = document.getElementById("modalStruk");

  if (!modal || modal.hidden) {
    tampilkanPesan("Buka struk transaksi terlebih dahulu.");
    return;
  }

  window.print();
}

// ==========================================
// INISIALISASI APLIKASI
// ==========================================

document.addEventListener("DOMContentLoaded", function() {
  renderProduk();
  tampilkanPilihanProduk();
  tampilkanKeranjang();
  renderRiwayat();
  updateDashboard();
  updateLaporan();
  muatPengaturan();
});

// AKTIFKAN SERVICE WORKER PWA
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function() {
    navigator.serviceWorker.register("./service-worker.js")
      .then(function(registration) {
        console.log("NiagaKu PWA aktif:", registration.scope);
      })
      .catch(function(error) {
        console.error("Service Worker gagal:", error);
      });
  });
}
