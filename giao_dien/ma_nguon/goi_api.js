// ============================================================================
// HÀM TIỆN ÍCH GỌI REST API, TRẠNG THÁI ỨNG DỤNG & THÔNG BÁO (TIẾNG VIỆT)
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
  cheDoXem: 'kanban',
  locNhanh: 'tat_ca',
  cheDoToi: localStorage.getItem('taskflow_giao_dien') === 'toi',
  duLieuThongKeGanNhat: null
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
  if (!hop) return;

  const the = document.createElement('div');
  const lop =
    loai === 'loi'
      ? 'thong-bao-loi'
      : loai === 'thong_tin'
      ? 'thong-bao-thong-tin'
      : 'thong-bao-thanh-cong';

  const bieuTuong =
    loai === 'loi'
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
      : loai === 'thong_tin'
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';

  the.className = `the-thong-bao ${lop}`;
  the.innerHTML = `${bieuTuong}<span>${chongXss(noiDung)}</span>`;
  hop.appendChild(the);

  setTimeout(() => {
    the.style.opacity = '0';
    the.style.transform = 'translateX(16px)';
    the.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    setTimeout(() => the.remove(), 220);
  }, 3200);
}

function layChuCaiDau(hoTen) {
  if (!hoTen) return 'U';
  const tenSach = String(hoTen).replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const tu = (tenSach || hoTen).split(/\s+/).filter(Boolean);
  if (tu.length === 0) return 'U';
  return tu[tu.length - 1].charAt(0).toUpperCase();
}

function layTenNgan(hoTen) {
  if (!hoTen) return '';
  const tenSach = String(hoTen).replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const tu = (tenSach || hoTen).split(/\s+/).filter(Boolean);
  return tu.slice(-2).join(' ');
}

function dinhDangDungLuong(soByte) {
  if (!soByte || soByte <= 0) return '0 KB';
  const kb = soByte / 1024;
  return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(2)} MB`;
}

function dinhDangNgayHienThi(chuoiNgay) {
  if (!chuoiNgay) return '';
  const phan = String(chuoiNgay).slice(0, 10).split('-');
  if (phan.length !== 3) return chuoiNgay;
  return `${phan[2]}/${phan[1]}/${phan[0]}`;
}

function chongXss(chuoi) {
  return String(chuoi || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
