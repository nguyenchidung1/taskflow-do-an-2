// ============================================================================
// ĐIỀU KHIỂN CHÍNH: XÁC THỰC, QUẢN LÝ DỰ ÁN & THÀNH VIÊN NHÓM
// ============================================================================

window.addEventListener('DOMContentLoaded', async () => {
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

async function kiemTraTrangThaiCsdl() {
  try {
    const tt = await goiApi('/api/trang-thai-he-thong');
    const khung = document.getElementById('hienThiTrangThaiCsdl');
    if (khung) {
      khung.innerHTML = `
        <span class="cham-trang-thai ${tt.dungMysql ? '' : 'du-phong'}"></span>
        <span>${chongXss(tt.thongBaoKetNoi)}</span>
      `;
    }
  } catch (loi) {
    // Bỏ qua nếu chưa kết nối
  }
}

function chuyenTabXacThuc(tab) {
  const laDangNhap = tab === 'dang_nhap';
  document.getElementById('nutTabDangNhap').classList.toggle('dang-chon', laDangNhap);
  document.getElementById('nutTabDangKy').classList.toggle('dang-chon', !laDangNhap);
  document.getElementById('bieuMauDangNhap').classList.toggle('an', !laDangNhap);
  document.getElementById('bieuMauDangKy').classList.toggle('an', laDangNhap);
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

async function taiDuLieuTongQuan() {
  const [kqNguoiDung, kqDuAn] = await Promise.all([
    goiApi('/api/nguoi-dung'),
    goiApi('/api/du-an')
  ]);

  trangThaiUngDung.danhSachNguoiDung = kqNguoiDung.nguoi_dung || [];
  trangThaiUngDung.danhSachDuAn = kqDuAn.du_an || [];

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
  dsEl.innerHTML = trangThaiUngDung.danhSachDuAn
    .map(da => `
      <li class="muc-du-an ${da.ma_du_an === trangThaiUngDung.maDuAnDangChon ? 'dang-chon' : ''}"
          onclick="chonDuAn('${da.ma_du_an}')">
        <span class="ten-muc-du-an">${chongXss(da.ten_du_an)}</span>
        <span class="nhan-tien-do">${da.phan_tram_hoan_thanh || 0}%</span>
      </li>
    `)
    .join('');
}

async function chonDuAn(maDuAn) {
  trangThaiUngDung.maDuAnDangChon = maDuAn;
  veDanhSachDuAnBenTrai();

  const duAn = trangThaiUngDung.danhSachDuAn.find(d => d.ma_du_an === maDuAn);
  if (!duAn) return;

  document.getElementById('tenDuAnDangChon').textContent = `${duAn.ten_du_an} (${duAn.ma_ky_hieu})`;
  document.getElementById('moTaDuAnDangChon').textContent =
    `${duAn.mo_ta || 'Không có mô tả'}  •  Thời gian: ${duAn.ngay_bat_dau || '---'} → ${duAn.ngay_ket_thuc || '---'}`;

  const dsThanhVien = duAn.danh_sach_thanh_vien || [];
  document.getElementById('soLuongThanhVien').textContent = dsThanhVien.length;

  document.getElementById('thanhAnhThanhVien').innerHTML = dsThanhVien
    .map(tv => `
      <div class="anh-dai-dien"
           title="${chongXss(tv.ho_ten)} (${chongXss(tv.vai_tro_trong_du_an)})"
           style="background: ${tv.mau_anh_dai_dien || '#4f46e5'}; width: 28px; height: 28px; font-size: 12px;">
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
  document.getElementById('hopThoaiDuAn').classList.add('an');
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
          <div class="anh-dai-dien" style="background: ${tv.mau_anh_dai_dien || '#4f46e5'}; width: 30px; height: 30px; font-size: 12px;">
            ${layChuCaiDau(tv.ho_ten)}
          </div>
          <div>
            <strong>${chongXss(tv.ho_ten)}</strong>
            <div class="chu-mo" style="font-size: 12px;">${chongXss(tv.email)} • Vai trò: <b>${chongXss(tv.vai_tro_trong_du_an)}</b></div>
          </div>
        </div>
        <button class="nut nut-nguy-hiem nut-nho" onclick="xuLyXoaThanhVien('${tv.ma_nguoi_dung}')">Xóa</button>
      </li>
    `)
    .join('');
}

function dongHopThoaiThanhVien() {
  document.getElementById('hopThoaiThanhVien').classList.add('an');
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
