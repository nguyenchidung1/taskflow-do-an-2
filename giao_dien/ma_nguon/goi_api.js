// ============================================================================
// HÀM TIỆN ÍCH GỌI REST API & HIỂN THỊ THÔNG BÁO (TIẾNG VIỆT)
// ============================================================================

const trangThaiUngDung = {
  maPhien: localStorage.getItem('taskflow_ma_phien') || null,
  nguoiDungHienTai: null,
  danhSachNguoiDung: [],
  danhSachDuAn: [],
  maDuAnDangChon: null,
  danhSachCongViec: [],
  maCongViecDangMo: null,
  maCongViecDangKeo: null,
  cheDoXem: 'kanban'
};

async function goiApi(duongDan, tuyChon = {}) {
  const tieuDe = { ...(tuyChon.headers || {}) };
  if (!(tuyChon.body instanceof FormData)) {
    tieuDe['Content-Type'] = 'application/json';
  }
  if (trangThaiUngDung.maPhien) {
    tieuDe['Authorization'] = `Bearer ${trangThaiUngDung.maPhien}`;
  }

  const phanHoi = await fetch(duongDan, { ...tuyChon, headers: tieuDe });
  const duLieu = await phanHoi.json();
  if (!phanHoi.ok) {
    throw new Error(duLieu.loi || 'Có lỗi xảy ra khi kết nối máy chủ.');
  }
  return duLieu;
}

function hienThongBao(noiDung, loai = 'thanh_cong') {
  const hop = document.getElementById('hopThongBao');
  const the = document.createElement('div');
  const lop =
    loai === 'loi'
      ? 'thong-bao-loi'
      : loai === 'thong_tin'
      ? 'thong-bao-thong-tin'
      : 'thong-bao-thanh-cong';
  the.className = `the-thong-bao ${lop}`;
  the.textContent = noiDung;
  hop.appendChild(the);
  setTimeout(() => the.remove(), 3200);
}

function layChuCaiDau(hoTen) {
  if (!hoTen) return 'U';
  const tu = hoTen.trim().split(/\s+/);
  return tu[tu.length - 1].charAt(0).toUpperCase();
}

function dinhDangDungLuong(soByte) {
  if (!soByte || soByte <= 0) return '0 KB';
  const kb = soByte / 1024;
  return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(2)} MB`;
}

function chongXss(chuoi) {
  return String(chuoi || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
