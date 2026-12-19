const STORAGE_KEY = "ruang_bucket_uas_v1";
const ALLOWED_EXT = ["pdf", "doc", "docx", "xls", "xlsx", "jpg", "jpeg"];

function createDefaultState() {
  return {
    activeBucket: "bucket-akademik",
    currentPath: [],
    buckets: {
      "bucket-akademik": {
        fungsi: "Penyimpanan data mahasiswa",
        folders: ["Data_Mahasiswa", "Data_Nilai", "Kartu_Rencana_Studi", "Transkrip_Nilai"],
        files: [
          { id: "f1", name: "Data_Mahasiswa_2026.xlsx", path: ["Data_Mahasiswa"], size: 42800, type: "XLSX", uploadedAt: "2026-12-19" },
          { id: "f2", name: "KRS_Semester_5.pdf", path: ["Kartu_Rencana_Studi"], size: 185000, type: "PDF", uploadedAt: "2026-12-19" },
          { id: "f3", name: "Transkrip_Sementara.pdf", path: ["Transkrip_Nilai"], size: 210000, type: "PDF", uploadedAt: "2026-12-19" }
        ]
      },
      "bucket-dosen": {
        fungsi: "Penyimpanan data dosen",
        folders: ["Data_Dosen", "RPS", "Materi_Pengajaran"],
        files: [
          { id: "f4", name: "Direktori_Dosen.xlsx", path: ["Data_Dosen"], size: 31200, type: "XLSX", uploadedAt: "2026-12-19" },
          { id: "f5", name: "RPS_Cloud_Computing.docx", path: ["RPS"], size: 95000, type: "DOCX", uploadedAt: "2026-12-19" },
          { id: "f6", name: "Foto_Profil_Dosen.jpg", path: ["Materi_Pengajaran"], size: 140000, type: "JPG", uploadedAt: "2026-12-19" }
        ]
      },
      "bucket-materi": {
        fungsi: "Penyimpanan materi perkuliahan",
        folders: ["Slide_Kuliah", "Modul_Praktikum", "Referensi_Jurnal"],
        files: [
          { id: "f7", name: "Modul_Object_Storage.pdf", path: ["Modul_Praktikum"], size: 512000, type: "PDF", uploadedAt: "2026-12-19" },
          { id: "f8", name: "Slide_Pertemuan_12.docx", path: ["Slide_Kuliah"], size: 240000, type: "DOCX", uploadedAt: "2026-12-19" },
          { id: "f9", name: "Diagram_Arsitektur.jpg", path: ["Referensi_Jurnal"], size: 165000, type: "JPG", uploadedAt: "2026-12-19" }
        ]
      },
      "bucket-administrasi": {
        fungsi: "Dokumen administrasi",
        folders: ["Surat_Keputusan", "Keuangan", "Akreditasi"],
        files: [
          { id: "f10", name: "SK_Mengajar_Ganjil.pdf", path: ["Surat_Keputusan"], size: 120000, type: "PDF", uploadedAt: "2026-12-19" },
          { id: "f11", name: "Rekap_UKT_2026.xlsx", path: ["Keuangan"], size: 78000, type: "XLSX", uploadedAt: "2026-12-19" },
          { id: "f12", name: "Lampiran_Akreditasi.docx", path: ["Akreditasi"], size: 305000, type: "DOCX", uploadedAt: "2026-12-19" }
        ]
      },
      "bucket-arsip": {
        fungsi: "Penyimpanan arsip akademik",
        folders: ["Wisuda", "Berita_Acara", "Arsip_Lama"],
        files: [
          { id: "f13", name: "Berita_Acara_UAS.pdf", path: ["Berita_Acara"], size: 190000, type: "PDF", uploadedAt: "2026-12-19" },
          { id: "f14", name: "Dokumentasi_Wisuda.jpg", path: ["Wisuda"], size: 420000, type: "JPG", uploadedAt: "2026-12-19" },
          { id: "f15", name: "Arsip_Nilai_2025.xlsx", path: ["Arsip_Lama"], size: 112000, type: "XLSX", uploadedAt: "2026-12-19" }
        ]
      }
    }
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return JSON.parse(raw);
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function getExt(filename) {
  return (filename.split(".").pop() || "").toLowerCase();
}

function addFiles(fileList) {
  const bucket = state.buckets[state.activeBucket];
  if (!bucket) return;

  const added = [];
  for (const file of fileList) {
    const ext = getExt(file.name);
    if (!ALLOWED_EXT.includes(ext)) {
      alert(`Format .${ext} ditolak. Gunakan PDF, DOCX, XLSX, atau JPG.`);
      continue;
    }
    bucket.files.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      path: [...state.currentPath],
      size: file.size,
      type: ext.toUpperCase(),
      uploadedAt: new Date().toISOString().slice(0, 10)
    });
    added.push(file.name);
  }
  if (added.length) {
    saveState();
    render();
  }
}

function render() {
  const bucketNames = Object.keys(state.buckets);
  if (!state.activeBucket || !state.buckets[state.activeBucket]) {
    state.activeBucket = bucketNames[0] || null;
    state.currentPath = [];
  }

  const bucketListEl = document.getElementById("bucketList");
  bucketListEl.innerHTML = "";
  let totalBytes = 0;

  bucketNames.forEach((name) => {
    const b = state.buckets[name];
    const bBytes = b.files.reduce((acc, f) => acc + (f.size || 0), 0);
    totalBytes += bBytes;
    const li = document.createElement("li");
    li.className = `bucket-item ${name === state.activeBucket ? "active" : ""}`;
    li.innerHTML = `<span>${name}</span><span>${b.files.length}</span>`;
    li.onclick = () => {
      state.activeBucket = name;
      state.currentPath = [];
      saveState();
      render();
    };
    bucketListEl.appendChild(li);
  });

  document.getElementById("storageSummary").textContent =
    `Total terpakai: ${formatBytes(totalBytes)} di ${bucketNames.length} bucket`;

  const active = state.buckets[state.activeBucket];
  const titleEl = document.getElementById("activeBucketTitle");
  const descEl = document.getElementById("activeBucketDesc");
  const dropLabel = document.getElementById("dropTargetLabel");

  if (!active) {
    titleEl.textContent = "Tidak ada bucket";
    descEl.textContent = "Klik + Buat bucket untuk memulai.";
    dropLabel.textContent = "-";
    return;
  }

  titleEl.textContent = state.activeBucket;
  descEl.textContent = active.fungsi || "Bucket penyimpanan";
  const pathStr = state.currentPath.length ? `${state.currentPath.join("/")}/` : "";
  dropLabel.textContent = `${state.activeBucket}/${pathStr}`;

  // Breadcrumb
  const bc = document.getElementById("breadcrumb");
  bc.innerHTML = "";
  const rootBtn = document.createElement("button");
  rootBtn.textContent = state.activeBucket;
  rootBtn.onclick = () => { state.currentPath = []; render(); };
  bc.appendChild(rootBtn);
  state.currentPath.forEach((seg, idx) => {
    bc.appendChild(document.createTextNode(" / "));
    const btn = document.createElement("button");
    btn.textContent = seg;
    btn.onclick = () => { state.currentPath = state.currentPath.slice(0, idx + 1); render(); };
    bc.appendChild(btn);
  });

  const keyword = document.getElementById("searchInput").value.trim().toLowerCase();

  // Folders (hanya tampil di root bucket jika tidak sedang mencari)
  const folderGrid = document.getElementById("folderGrid");
  folderGrid.innerHTML = "";
  if (!keyword && state.currentPath.length === 0) {
    active.folders.forEach((folder) => {
      const card = document.createElement("div");
      card.className = "folder-card";
      card.textContent = `📁 ${folder}`;
      card.onclick = () => { state.currentPath = [folder]; render(); };
      folderGrid.appendChild(card);
    });
  }

  // Files
  const matchingFiles = active.files.filter((f) => {
    const matchKeyword = !keyword || f.name.toLowerCase().includes(keyword);
    if (keyword) return matchKeyword;
    return JSON.stringify(f.path) === JSON.stringify(state.currentPath);
  });

  const fileListEl = document.getElementById("fileList");
  fileListEl.innerHTML = "";
  matchingFiles.forEach((f) => {
    const row = document.createElement("div");
    row.className = "file-row";
    const loc = f.path.length ? `${state.activeBucket}/${f.path.join("/")}` : state.activeBucket;
    row.innerHTML = `
      <div>
        <div><strong>${f.name}</strong></div>
        <div class="file-meta">${f.type} • ${formatBytes(f.size)} • ${loc} • ${f.uploadedAt}</div>
      </div>
      <button class="btn btn-ghost btn-sm" data-id="${f.id}">Hapus</button>
    `;
    row.querySelector("button").onclick = () => {
      active.files = active.files.filter((item) => item.id !== f.id);
      saveState();
      render();
    };
    fileListEl.appendChild(row);
  });

  const emptyEl = document.getElementById("emptyState");
  const hasFolders = !keyword && state.currentPath.length === 0 && active.folders.length > 0;
  emptyEl.classList.toggle("hidden", hasFolders || matchingFiles.length > 0);
}

// Events
document.getElementById("btnNewBucket").onclick = () => {
  const name = prompt("Nama bucket (huruf kecil & tanda hubung, misal: bucket-arsip-2):");
  if (!name) return;
  const clean = name.trim().toLowerCase().replace(/\s+/g, "-");
  if (state.buckets[clean]) return alert("Bucket sudah ada.");
  const fungsi = prompt("Fungsi bucket:", "Penyimpanan tambahan") || "Penyimpanan tambahan";
  state.buckets[clean] = { fungsi, folders: [], files: [] };
  state.activeBucket = clean;
  state.currentPath = [];
  saveState();
  render();
};

document.getElementById("btnNewFolder").onclick = () => {
  const active = state.buckets[state.activeBucket];
  if (!active) return;
  const folder = prompt("Nama folder baru (misal: Laporan_Semester):");
  if (!folder) return;
  const clean = folder.trim().replace(/\s+/g, "_");
  if (!active.folders.includes(clean)) {
    active.folders.push(clean);
    saveState();
    render();
  }
};

document.getElementById("btnDeleteBucket").onclick = () => {
  const name = state.activeBucket;
  if (!name) return;
  if (!confirm(`Hapus bucket "${name}"?`)) return;
  delete state.buckets[name];
  state.activeBucket = Object.keys(state.buckets)[0] || null;
  state.currentPath = [];
  saveState();
  render();
};

document.getElementById("fileInput").onchange = (e) => {
  addFiles(e.target.files);
  e.target.value = "";
};

const dropZone = document.getElementById("dropZone");
["dragenter", "dragover"].forEach((ev) =>
  dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.add("dragover"); })
);
["dragleave", "drop"].forEach((ev) =>
  dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.remove("dragover"); })
);
dropZone.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));

document.getElementById("searchInput").oninput = render;

document.getElementById("btnExportJson").onclick = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "bucket-storage-backup.json";
  a.click();
};

document.getElementById("btnResetDemo").onclick = () => {
  if (!confirm("Kembalikan ke 5 bucket & struktur default UAS?")) return;
  state = createDefaultState();
  saveState();
  render();
};

render();
