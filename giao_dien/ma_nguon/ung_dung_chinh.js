// ============================================================================
// ĐIỀU KHIỂN CHÍNH: GIAO DIỆN SÁNG/TỐI, PHÍM TẮT, XÁC THỰC, DỰ ÁN & THÀNH VIÊN
// ============================================================================

const MAU_CHAM_DU_AN = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];

window.addEventListener('DOMContentLoaded', async () => {
  apDungCheDoGiaoDien();
  khoiTaoPhimTat();
  await kiemTraTrangThaiCsdl();

  if (trangThaiUngDung.maPhien) {
    try {
      const ketQua = await goiApi('/api/tai-khoan/hien-tai');
      trangThaiUngDung.nguoiDungHienTai = ketQua.nguoi_dung;
      await vaoKhongGianLamViec();
      return;
    } catch (loi) {
      localStorage.removeItem('taskflow_ma_phien');
      trangThaiUngDung.maPhien = null;
    }
  }
  hienManHinhXacThuc();
});

// ============================================================================
// CHẾ ĐỘ SÁNG / TỐI (LIGHT & DARK MODE) + PHÍM TẮT + RESPONSIVE SIDEBAR
// ============================================================================
function apDungCheDoGiaoDien() {
  document.body.classList.toggle('che-do-toi', trangThaiUngDung.cheDoToi);
  const bieuTuongMatTroi =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
  const bieuTuongMatTrang =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  document.querySelectorAll('.icon-che-do-toi').forEach(el => {
    el.innerHTML = trangThaiUngDung.cheDoToi ? bieuTuongMatTroi : bieuTuongMatTrang;
  });
}

function chuyenDoiCheDoGiaoDien() {
  trangThaiUngDung.cheDoToi = !trangThaiUngDung.cheDoToi;
  localStorage.setItem('taskflow_giao_dien', trangThaiUngDung.cheDoToi ? 'toi' : 'sang');
  apDungCheDoGiaoDien();

  if (trangThaiUngDung.cheDoXem === 'thong_ke' && trangThaiUngDung.duLieuThongKeGanNhat) {
    veBieuDoChartJs(trangThaiUngDung.duLieuThongKeGanNhat);
  }
}

function daoHienMatKhau(idOInput, nutBam) {
  const oNhap = document.getElementById(idOInput);
  if (!oNhap) return;
  const dangAn = oNhap.type === 'password';
  oNhap.type = dangAn ? 'text' : 'password';
  nutBam.innerHTML = dangAn
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
}

function dongMoThanhBenDiDong(mo) {
  const thanhBen = document.getElementById('thanhBenChinh');
  const lopPhu = document.getElementById('lopPhuThanhBen');
  if (!thanhBen || !lopPhu) return;
  thanhBen.classList.toggle('dang-mo', Boolean(mo));
  lopPhu.classList.toggle('an', !mo);
}

function xuLyBamNenHopThoai(suKien, idHopThoai) {
  if (suKien.target && suKien.target.id === idHopThoai) {
    document.getElementById(idHopThoai).classList.add('an');
  }
}

function khoiTaoPhimTat() {
  document.addEventListener('keydown', suKien => {
    if (suKien.key === 'Escape') {
      dongHopThoaiCongViec();
      dongHopThoaiDuAn();
      dongHopThoaiThanhVien();
      dongMoThanhBenDiDong(false);
      return;
    }

    const theDangChon = document.activeElement;
    const dangNhapLieu =
      theDangChon &&
      (theDangChon.tagName === 'INPUT' ||
        theDangChon.tagName === 'TEXTAREA' ||
        theDangChon.tagName === 'SELECT' ||
        theDangChon.isContentEditable);

    if (dangNhapLieu || document.getElementById('manHinhUngDung').classList.contains('an')) {
      return;
    }

    if ((suKien.key === 'n' || suKien.key === 'N') && trangThaiUngDung.maDuAnDangChon) {
      suKien.preventDefault();
      moHopThoaiTaoCongViec('can_lam');
    } else if (suKien.key === '/') {
      const oTim = document.getElementById('oTimKiemCongViec');
      if (oTim && trangThaiUngDung.cheDoXem !== 'thong_ke') {
        suKien.preventDefault();
        oTim.focus();
      }
    }
  });
}

async function kiemTraTrangThaiCsdl() {
  try {
    const tt = await goiApi('/api/trang-thai-he-thong');
    const khung = document.getElementById('hienThiTrangThaiCsdl');
    if (khung) {
      const chuGon = tt.dungMysql ? 'MySQL Cloud đã kết nối' : tt.thongBaoKetNoi;
      khung.title = tt.thongBaoKetNoi;
      khung.innerHTML = `
        <span class="cham-trang-thai ${tt.dungMysql ? '' : 'du-phong'}"></span>
        <span class="chu-trang-thai-csdl">${chongXss(chuGon)}</span>
      `;
    }
  } catch (loi) {
    // Bỏ qua nếu chưa kết nối
  }
}

// ============================================================================
// XÁC THỰC TÀI KHOẢN (ĐĂNG NHẬP / ĐĂNG KÝ / ĐĂNG XUẤT)
// ============================================================================
function chuyenTabXacThuc(tab) {
  const laDangNhap = tab === 'dang_nhap';
  document.getElementById('nutTabDangNhap').classList.toggle('dang-chon', laDangNhap);
  document.getElementById('nutTabDangKy').classList.toggle('dang-chon', !laDangNhap);
  document.getElementById('bieuMauDangNhap').classList.toggle('an', !laDangNhap);
  document.getElementById('bieuMauDangKy').classList.toggle('an', laDangNhap);

  const tieuDe = document.getElementById('tieuDeChaoXacThuc');
  const moTa = document.getElementById('moTaChaoXacThuc');
  if (tieuDe && moTa) {
    tieuDe.textContent = laDangNhap ? 'Chào mừng trở lại' : 'Tạo tài khoản mới';
    moTa.textContent = laDangNhap
      ? 'Đăng nhập để tiếp tục quản lý các bảng Kanban của nhóm.'
      : 'Đăng ký miễn phí để khởi tạo dự án và cộng tác ngay cùng đội ngũ.';
  }
}

async function xuLyDangNhap(suKien) {
  suKien.preventDefault();
  try {
    const email = document.getElementById('oEmailDangNhap').value;
    const mat_khau = document.getElementById('oMatKhauDangNhap').value;
    const kq = await goiApi('/api/tai-khoan/dang-nhap', {
      method: 'POST',
      body: JSON.stringify({ email, mat_khau })
    });

    trangThaiUngDung.maPhien = kq.ma_phien;
    trangThaiUngDung.nguoiDungHienTai = kq.nguoi_dung;
    localStorage.setItem('taskflow_ma_phien', kq.ma_phien);
    hienThongBao(`Chào mừng ${kq.nguoi_dung.ho_ten}!`);
    await vaoKhongGianLamViec();
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}

async function xuLyDangKy(suKien) {
  suKien.preventDefault();
  try {
    const ho_ten = document.getElementById('oHoTenDangKy').value;
    const email = document.getElementById('oEmailDangKy').value;
    const vai_tro = document.getElementById('oVaiTroDangKy').value;
    const mat_khau = document.getElementById('oMatKhauDangKy').value;

    const kq = await goiApi('/api/tai-khoan/dang-ky', {
      method: 'POST',
      body: JSON.stringify({ ho_ten, email, vai_tro, mat_khau })
    });

    trangThaiUngDung.maPhien = kq.ma_phien;
    trangThaiUngDung.nguoiDungHienTai = kq.nguoi_dung;
    localStorage.setItem('taskflow_ma_phien', kq.ma_phien);
    hienThongBao('Đăng ký tài khoản thành công!');
    await vaoKhongGianLamViec();
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}

async function xuLyDangXuat() {
  try {
    await goiApi('/api/tai-khoan/dang-xuat', { method: 'POST' });
  } catch (loi) {}
  localStorage.removeItem('taskflow_ma_phien');
  trangThaiUngDung.maPhien = null;
  trangThaiUngDung.nguoiDungHienTai = null;
  hienManHinhXacThuc();
  hienThongBao('Đã đăng xuất khỏi hệ thống.', 'thong_tin');
}

function hienManHinhXacThuc() {
  document.getElementById('manHinhXacThuc').classList.remove('an');
  document.getElementById('manHinhUngDung').classList.add('an');
}

async function vaoKhongGianLamViec() {
  document.getElementById('manHinhXacThuc').classList.add('an');
  document.getElementById('manHinhUngDung').classList.remove('an');

  const nd = trangThaiUngDung.nguoiDungHienTai;
  if (nd) {
    const anh = document.getElementById('anhDaiDienHienTai');
    anh.textContent = layChuCaiDau(nd.ho_ten);
    anh.style.background = nd.mau_anh_dai_dien || '#4f46e5';
    document.getElementById('tenNguoiDungHienTai').textContent = nd.ho_ten;
    document.getElementById('vaiTroNguoiDungHienTai').textContent = nd.vai_tro || 'Thành viên';
  }

  await taiDuLieuTongQuan();
}

// ============================================================================
// TẢI DỮ LIỆU TỔNG QUAN & CHỌN DỰ ÁN
// ============================================================================
async function taiDuLieuTongQuan() {
  const [kqNguoiDung, kqDuAn] = await Promise.all([
    goiApi('/api/nguoi-dung'),
    goiApi('/api/du-an')
  ]);

  trangThaiUngDung.danhSachNguoiDung = kqNguoiDung.nguoi_dung || [];
  trangThaiUngDung.danhSachDuAn = kqDuAn.du_an || [];

  const elTongDa = document.getElementById('tongSoDuAnBen');
  const elTongTv = document.getElementById('tongSoThanhVienHeThong');
  if (elTongDa) elTongDa.textContent = trangThaiUngDung.danhSachDuAn.length;
  if (elTongTv) elTongTv.textContent = trangThaiUngDung.danhSachNguoiDung.length;

  const daTonTai = trangThaiUngDung.danhSachDuAn.some(d => d.ma_du_an === trangThaiUngDung.maDuAnDangChon);
  if (!daTonTai) {
    trangThaiUngDung.maDuAnDangChon = trangThaiUngDung.danhSachDuAn[0]
      ? trangThaiUngDung.danhSachDuAn[0].ma_du_an
      : null;
  }

  veDanhSachDuAnBenTrai();
  if (trangThaiUngDung.maDuAnDangChon) {
    await chonDuAn(trangThaiUngDung.maDuAnDangChon);
  }
}

function veDanhSachDuAnBenTrai() {
  const dsEl = document.getElementById('danhSachDuAn');
  if (!dsEl) return;

  if (trangThaiUngDung.danhSachDuAn.length === 0) {
    dsEl.innerHTML = `<li class="chu-mo" style="padding:12px 6px; text-align:center;">Chưa có dự án nào. Nhấn "+ Tạo mới" để bắt đầu.</li>`;
    return;
  }

  dsEl.innerHTML = trangThaiUngDung.danhSachDuAn
    .map((da, chiSo) => {
      const phanTram = da.phan_tram_hoan_thanh || 0;
      const mauCham = MAU_CHAM_DU_AN[chiSo % MAU_CHAM_DU_AN.length];
      return `
        <li class="muc-du-an ${da.ma_du_an === trangThaiUngDung.maDuAnDangChon ? 'dang-chon' : ''}"
            onclick="chonDuAn('${da.ma_du_an}')">
          <div class="dong-tren-muc-du-an">
            <div class="nhom-ten-muc-du-an">
              <span class="cham-du-an" style="background:${da.ma_du_an === trangThaiUngDung.maDuAnDangChon ? '#fff' : mauCham};"></span>
              <span class="ten-muc-du-an" title="${chongXss(da.ten_du_an)}">${chongXss(da.ten_du_an)}</span>
            </div>
            <span class="nhan-tien-do">${phanTram}%</span>
          </div>
          <div class="ray-tien-do-ben">
            <div class="muc-tien-do-ben" style="width:${phanTram}%;"></div>
          </div>
        </li>
      `;
    })
    .join('');
}

async function chonDuAn(maDuAn) {
  trangThaiUngDung.maDuAnDangChon = maDuAn;
  dongMoThanhBenDiDong(false);
  veDanhSachDuAnBenTrai();

  const duAn = trangThaiUngDung.danhSachDuAn.find(d => d.ma_du_an === maDuAn);
  if (!duAn) return;

  const elMaKyHieu = document.getElementById('nhanMaKyHieuDuAn');
  if (elMaKyHieu) elMaKyHieu.textContent = duAn.ma_ky_hieu || 'TF';

  document.getElementById('tenDuAnDangChon').textContent = duAn.ten_du_an;
  document.getElementById('moTaDuAnDangChon').textContent =
    `${duAn.mo_ta || 'Không có mô tả'}  •  Thời gian: ${dinhDangNgayHienThi(duAn.ngay_bat_dau) || '---'} → ${dinhDangNgayHienThi(duAn.ngay_ket_thuc) || '---'}`;

  const dsThanhVien = duAn.danh_sach_thanh_vien || [];
  document.getElementById('soLuongThanhVien').textContent = dsThanhVien.length;

  document.getElementById('thanhAnhThanhVien').innerHTML = dsThanhVien
    .map(tv => `
      <div class="anh-dai-dien"
           onclick="locNhanhTheoThanhVien('${tv.ma_nguoi_dung}')"
           title="Lọc việc của ${chongXss(tv.ho_ten)} (${chongXss(tv.vai_tro_trong_du_an)})"
           style="background: ${tv.mau_anh_dai_dien || '#4f46e5'}; width: 29px; height: 29px; font-size: 11.5px;">
        ${layChuCaiDau(tv.ho_ten)}
      </div>
    `)
    .join('');

  const boLocTv = document.getElementById('locNguoiPhuTrach');
  boLocTv.innerHTML =
    `<option value="tat_ca">Tất cả thành viên (${dsThanhVien.length})</option>` +
    dsThanhVien.map(tv => `<option value="${tv.ma_nguoi_dung}">${chongXss(tv.ho_ten)}</option>`).join('');

  await taiCongViecCuaDuAn();
  if (trangThaiUngDung.cheDoXem === 'thong_ke') {
    await taiBaoCaoThongKe();
  }
}

function locNhanhTheoThanhVien(maNguoiDung) {
  const boLocTv = document.getElementById('locNguoiPhuTrach');
  if (!boLocTv) return;
  boLocTv.value = boLocTv.value === maNguoiDung ? 'tat_ca' : maNguoiDung;
  veGiaoDienCongViec();
}

// ============================================================================
// HỘP THOẠI TẠO / SỬA / XÓA DỰ ÁN
// ============================================================================
function moHopThoaiDuAn() {
  document.getElementById('tieuDeHopThoaiDuAn').textContent = 'Tạo Dự án Mới';
  document.getElementById('oMaDuAnSua').value = '';
  document.getElementById('oTenDuAn').value = '';
  document.getElementById('oMaKyHieuDuAn').value = '';
  document.getElementById('oNgayKetThucDuAn').value = '2026-12-26';
  document.getElementById('oMoTaDuAn').value = '';
  document.getElementById('nutXoaDuAn').classList.add('an');
  document.getElementById('hopThoaiDuAn').classList.remove('an');
}

function moHopThoaiSuaDuAn() {
  const duAn = trangThaiUngDung.danhSachDuAn.find(d => d.ma_du_an === trangThaiUngDung.maDuAnDangChon);
  if (!duAn) return;

  document.getElementById('tieuDeHopThoaiDuAn').textContent = 'Chỉnh sửa Thông tin Dự án';
  document.getElementById('oMaDuAnSua').value = duAn.ma_du_an;
  document.getElementById('oTenDuAn').value = duAn.ten_du_an;
  document.getElementById('oMaKyHieuDuAn').value = duAn.ma_ky_hieu;
  document.getElementById('oNgayKetThucDuAn').value = duAn.ngay_ket_thuc || '';
  document.getElementById('oMoTaDuAn').value = duAn.mo_ta || '';
  document.getElementById('nutXoaDuAn').classList.remove('an');
  document.getElementById('hopThoaiDuAn').classList.remove('an');
}

function dongHopThoaiDuAn() {
  const modal = document.getElementById('hopThoaiDuAn');
  if (modal) modal.classList.add('an');
}

async function xuLyLuuDuAn(suKien) {
  suKien.preventDefault();
  try {
    const maSua = document.getElementById('oMaDuAnSua').value;
    const duLieu = {
      ten_du_an: document.getElementById('oTenDuAn').value,
      ma_ky_hieu: document.getElementById('oMaKyHieuDuAn').value,
      ngay_ket_thuc: document.getElementById('oNgayKetThucDuAn').value,
      mo_ta: document.getElementById('oMoTaDuAn').value
    };

    if (maSua) {
      await goiApi(`/api/du-an/${maSua}`, { method: 'PUT', body: JSON.stringify(duLieu) });
      hienThongBao('Đã cập nhật thông tin dự án.');
    } else {
      const kq = await goiApi('/api/du-an', { method: 'POST', body: JSON.stringify(duLieu) });
      trangThaiUngDung.maDuAnDangChon = kq.du_an.ma_du_an;
      hienThongBao('Đã tạo dự án mới thành công.');
    }

    dongHopThoaiDuAn();
    await taiDuLieuTongQuan();
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}

async function xuLyXoaDuAn() {
  const maSua = document.getElementById('oMaDuAnSua').value;
  if (!maSua) return;
  if (!confirm('Bạn có chắc muốn xóa dự án này cùng toàn bộ thẻ công việc bên trong?')) return;

  try {
    await goiApi(`/api/du-an/${maSua}`, { method: 'DELETE' });
    dongHopThoaiDuAn();
    trangThaiUngDung.maDuAnDangChon = null;
    hienThongBao('Đã xóa dự án thành công.', 'thong_tin');
    await taiDuLieuTongQuan();
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}

// ============================================================================
// HỘP THOẠI QUẢN LÝ THÀNH VIÊN NHÓM
// ============================================================================
function moHopThoaiThanhVien() {
  const duAn = trangThaiUngDung.danhSachDuAn.find(d => d.ma_du_an === trangThaiUngDung.maDuAnDangChon);
  if (!duAn) return;

  const hopChon = document.getElementById('oChonThanhVienMoi');
  hopChon.innerHTML = trangThaiUngDung.danhSachNguoiDung
    .map(nd => `<option value="${nd.ma_nguoi_dung}">${chongXss(nd.ho_ten)} (${chongXss(nd.email)})</option>`)
    .join('');

  veDanhSachThanhVienModal(duAn);
  document.getElementById('hopThoaiThanhVien').classList.remove('an');
}

function veDanhSachThanhVienModal(duAn) {
  const ds = duAn.danh_sach_thanh_vien || [];
  document.getElementById('danhSachThanhVienModal').innerHTML = ds
    .map(tv => `
      <li class="muc-danh-sach">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div class="anh-dai-dien" style="background: ${tv.mau_anh_dai_dien || '#4f46e5'}; width: 32px; height: 32px; font-size: 12px;">
            ${layChuCaiDau(tv.ho_ten)}
          </div>
          <div>
            <strong>${chongXss(tv.ho_ten)}</strong>
            <div class="chu-mo" style="font-size: 12px;">${chongXss(tv.email)} • Vai trò: <b>${chongXss(tv.vai_tro_trong_du_an)}</b></div>
          </div>
        </div>
        <button type="button" class="nut nut-nguy-hiem nut-nho" onclick="xuLyXoaThanhVien('${tv.ma_nguoi_dung}')">Xóa</button>
      </li>
    `)
    .join('');
}

function dongHopThoaiThanhVien() {
  const modal = document.getElementById('hopThoaiThanhVien');
  if (modal) modal.classList.add('an');
}

async function xuLyThemThanhVien(suKien) {
  suKien.preventDefault();
  try {
    const ma_nguoi_dung = document.getElementById('oChonThanhVienMoi').value;
    const vai_tro_trong_du_an = document.getElementById('oVaiTroThanhVienMoi').value || 'Lập trình viên';
    await goiApi(`/api/du-an/${trangThaiUngDung.maDuAnDangChon}/thanh-vien`, {
      method: 'POST',
      body: JSON.stringify({ ma_nguoi_dung, vai_tro_trong_du_an })
    });
    hienThongBao('Đã cập nhật thành viên vào nhóm.');
    await taiDuLieuTongQuan();
    const daCapNhat = trangThaiUngDung.danhSachDuAn.find(d => d.ma_du_an === trangThaiUngDung.maDuAnDangChon);
    if (daCapNhat) veDanhSachThanhVienModal(daCapNhat);
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}

async function xuLyXoaThanhVien(maNguoiDung) {
  try {
    await goiApi(`/api/du-an/${trangThaiUngDung.maDuAnDangChon}/thanh-vien/${maNguoiDung}`, {
      method: 'DELETE'
    });
    hienThongBao('Đã xóa thành viên khỏi dự án.', 'thong_tin');
    await taiDuLieuTongQuan();
    const daCapNhat = trangThaiUngDung.danhSachDuAn.find(d => d.ma_du_an === trangThaiUngDung.maDuAnDangChon);
    if (daCapNhat) veDanhSachThanhVienModal(daCapNhat);
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}
