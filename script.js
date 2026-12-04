
// ===================================
// MAMIKHA LAUNDRY - JAVASCRIPT
// ===================================

// HARGA LAYANAN
const PRICE_PER_KG = 5000;
const MINIMUM_PRICE = 10000;
const PRICE_BLANKET = 7000;
const PRICE_BEDSHEET = 7000;

// FORMAT RUPIAH
function rupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(number);
}

// AMBIL ELEMEN HTML
const weightInput = document.getElementById("weight");
const blanketInput = document.getElementById("blanket");
const bedsheetInput = document.getElementById("bedsheet");
const paymentInput = document.getElementById("payment");

// HITUNG HARGA PAKAIAN
function calculateClothes() {
    const weight = Math.max(0, Number(weightInput.value) || 0);

    if (weight === 0) return 0;

    return Math.max(
        MINIMUM_PRICE,
        Math.round(weight * PRICE_PER_KG)
    );
}

// HITUNG TOTAL SELIMUT
function calculateBlanket() {
    const quantity = Math.max(0, Math.floor(Number(blanketInput.value) || 0));

    return quantity * PRICE_BLANKET;
}

// HITUNG TOTAL SEPRAI
function calculateBedsheet() {
    const quantity = Math.max(0, Math.floor(Number(bedsheetInput.value) || 0));

    return quantity * PRICE_BEDSHEET;
}

// HITUNG SEMUA PEMBAYARAN
function calculateTotal() {

    const clothes = calculateClothes();
    const blanket = calculateBlanket();
    const bedsheet = calculateBedsheet();

    const total = clothes + blanket + bedsheet;

    const payment = Math.max(
        0,
        Number(paymentInput.value) || 0
    );

    const paid = Math.min(payment, total);
    const remaining = total - paid;

    // TAMPILKAN SUBTOTAL
    document.getElementById("clothes-total").textContent = rupiah(clothes);
    document.getElementById("blanket-total").textContent = rupiah(blanket);
    document.getElementById("bedsheet-total").textContent = rupiah(bedsheet);

    // TAMPILKAN RINGKASAN
    document.getElementById("summary-clothes").textContent = rupiah(clothes);
    document.getElementById("summary-blanket").textContent = rupiah(blanket);
    document.getElementById("summary-bedsheet").textContent = rupiah(bedsheet);

    document.getElementById("grand-total").textContent = rupiah(total);
    document.getElementById("paid-total").textContent = rupiah(paid);
    document.getElementById("remaining-total").textContent = rupiah(remaining);

    return {
        clothes,
        blanket,
        bedsheet,
        total,
        paid,
        remaining
    };
}

// HITUNG ULANG SAAT INPUT BERUBAH
[
    weightInput,
    blanketInput,
    bedsheetInput,
    paymentInput
].forEach(input => {
    input.addEventListener("input", calculateTotal);
});

// ===================================
// PENYIMPANAN TRANSAKSI
// ===================================

function getTransactions() {
    return JSON.parse(
        localStorage.getItem("mamikha_transactions") || "[]"
    );
}

function saveTransactions(data) {
    localStorage.setItem(
        "mamikha_transactions",
        JSON.stringify(data)
    );
}

// NOMOR NOTA OTOMATIS
function generateInvoice() {
    const transactions = getTransactions();

    const number = transactions.length + 1;

    return "ML-" + String(number).padStart(5, "0");
}

// SIMPAN TRANSAKSI
document.getElementById("transaction-form")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const name =
        document.getElementById("customer-name").value.trim();

    const phone =
        document.getElementById("customer-phone").value.trim();

    const notes =
        document.getElementById("notes").value.trim();

    const status =
        document.getElementById("status").value;

    const weight = Number(weightInput.value) || 0;
    const blanket = Number(blanketInput.value) || 0;
    const bedsheet = Number(bedsheetInput.value) || 0;

    const result = calculateTotal();

    // VALIDASI
    if (weight < 0 || blanket < 0 || bedsheet < 0) {
        alert("Jumlah cucian tidak boleh negatif.");
        return;
    }

    if (
        !Number.isFinite(weight) ||
        !Number.isInteger(blanket) ||
        !Number.isInteger(bedsheet)
    ) {
        alert("Periksa kembali berat dan jumlah cucian.");
        return;
    }

    if (weight === 0 && blanket === 0 && bedsheet === 0) {
        alert("Masukkan minimal satu jenis cucian.");
        return;
    }

    if (!Number.isSafeInteger(result.total)) {
        alert("Total transaksi tidak valid.");
        return;
    }

    const payment = Number(paymentInput.value) || 0;

    if (!Number.isFinite(payment) || payment < 0) {
        alert("Nominal pembayaran tidak valid.");
        return;
    }

    if (payment > result.total) {
        alert("Pembayaran tidak boleh melebihi total tagihan.");
        return;
    }

    // BUAT DATA TRANSAKSI
    const transaction = {
        invoice: generateInvoice(),
        name: name || "Pelanggan Umum",
        phone: phone,
        date: new Date().toISOString(),
        weight: weight,
        blanket: blanket,
        bedsheet: bedsheet,
        clothesPrice: result.clothes,
        blanketPrice: result.blanket,
        bedsheetPrice: result.bedsheet,
        total: result.total,
        paid: result.paid,
        remaining: result.remaining,
        status: status,
        notes: notes
    };

    // SIMPAN
    const transactions = getTransactions();

    transactions.unshift(transaction);

    saveTransactions(transactions);

    alert(
        "Transaksi berhasil disimpan!\n" +
        "Nomor Nota: " + transaction.invoice
    );

    // KOSONGKAN FORM
    this.reset();

    calculateTotal();

    // PERBARUI DASHBOARD
    renderDashboard();
    renderHistory();

    // PINDAH KE RIWAYAT
    showPage("riwayat");
});

// ===================================
// TAMPILAN STATUS
// ===================================

function statusBadge(status) {

    const classes = {
        "Menunggu": "status-menunggu",
        "Diproses": "status-diproses",
        "Selesai": "status-selesai",
        "Diambil": "status-diambil"
    };

    return `
        <span class="status ${classes[status] || ""}">
            ${status}
        </span>
    `;
}

// ===================================
// DASHBOARD
// ===================================

function renderDashboard() {

    const transactions = getTransactions();

    document.getElementById("total-transaksi").textContent =
        transactions.length;

    const processing = transactions.filter(
        item => item.status === "Menunggu" ||
                item.status === "Diproses"
    ).length;

    const completed = transactions.filter(
        item => item.status === "Selesai" ||
                item.status === "Diambil"
    ).length;

    const income = transactions.reduce(
        (sum, item) => sum + Number(item.paid),
        0
    );

    document.getElementById("total-proses").textContent =
        processing;

    document.getElementById("total-selesai").textContent =
        completed;

    document.getElementById("total-pendapatan").textContent =
        rupiah(income);

    const tbody = document.getElementById("dashboard-table");

    if (transactions.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    Belum ada transaksi.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = transactions.slice(0, 5).map(item => `
        <tr>
            <td><strong>${escapeHTML(item.invoice)}</strong></td>
            <td>${escapeHTML(item.name)}</td>
            <td>${formatDate(item.date)}</td>
            <td><strong>${rupiah(item.total)}</strong></td>
            <td>${statusBadge(item.status)}</td>
        </tr>
    `).join("");

    lucide.createIcons();
}

// ===================================
// RIWAYAT TRANSAKSI
// ===================================

function renderHistory(keyword = "") {

    const transactions = getTransactions();

    const filtered = transactions.filter(item =>
        item.invoice.toLowerCase().includes(keyword.toLowerCase()) ||
        item.name.toLowerCase().includes(keyword.toLowerCase())
    );

    const tbody = document.getElementById("history-table");

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    Tidak ada transaksi yang ditemukan.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(item => `
        <tr>
            <td><strong>${escapeHTML(item.invoice)}</strong></td>
            <td>${escapeHTML(item.name)}</td>
            <td>${formatDate(item.date)}</td>
            <td>${rupiah(item.total)}</td>
            <td>${rupiah(item.paid)}</td>
            <td>${rupiah(item.remaining)}</td>
            <td>${statusBadge(item.status)}</td>
        </tr>
    `).join("");

    lucide.createIcons();
}

// PENCARIAN
document.getElementById("search").addEventListener("input", function() {
    renderHistory(this.value);
});

// ===================================
// NAVIGASI HALAMAN
// ===================================

function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    const selectedLink = document.querySelector(
        `.nav-link[data-page="${pageId}"]`
    );

    if (selectedLink) {
        selectedLink.classList.add("active");
    }

    const titles = {
        dashboard: "Dashboard",
        transaksi: "Transaksi Baru",
        riwayat: "Riwayat Transaksi",
        layanan: "Daftar Harga"
    };

    document.getElementById("page-heading").textContent =
        titles[pageId];

    document.getElementById("breadcrumb").textContent =
        titles[pageId];

    if (pageId === "riwayat") {
        renderHistory();
    }

    lucide.createIcons();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// AKTIFKAN MENU SIDEBAR
document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function() {

        showPage(this.dataset.page);

    });

});

// ===================================
// FORMAT TANGGAL
// ===================================

function formatDate(date) {

    return new Date(date).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// ===================================
// KEAMANAN TAMPILAN TEKS
// ===================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ===================================
// TANGGAL HARI INI
// ===================================

document.getElementById("current-date").textContent =
    new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// ===================================
// JALANKAN WEBSITE
// ===================================

calculateTotal();
renderDashboard();
renderHistory();
lucide.createIcons();
