// ============================================================================
// BẢNG KANBAN KÉO THẢ, CHI TIẾT CÔNG VIỆC, TỆP ĐÍNH KÈM & BÌNH LUẬN
// ============================================================================

const NHAN_DO_UU_TIEN = {
  thap: 'Thấp',
  trung_binh: 'Trung bình',
  cao: 'Cao',
  khan_cap: 'Khẩn cấp'
};

async function taiCongViecCuaDuAn() {
  if (!trangThaiUngDung.maDuAnDangChon) return;
  const kq = await goiApi(`/api/du-an/${trangThaiUngDung.maDuAnDangChon}/cong-viec`);
  trangThaiUngDung.danhSachCongViec = kq.cong_viec || [];
  veBangKanban();
}

function veBangKanban() {
  const tuKhoa = (document.getElementById('oTimKiemCongViec').value || '').toLowerCase().trim();
  const uuTienLoc = document.getElementById('locDoUuTien').value;
  const thanhVienLoc = document.getElementById('locNguoiPhuTrach').value;
  const homNay = new Date().toISOString().slice(0, 10);

  const danhSachLoc = trangThaiUngDung.danhSachCongViec.filter(cv => {
    const khopTuKhoa =
      !tuKhoa ||
      cv.tieu_de.toLowerCase().includes(tuKhoa) ||
      (cv.mo_ta || '').toLowerCase().includes(tuKhoa);
    const khopUuTien = uuTienLoc === 'tat_ca' || cv.do_uu_tien === uuTienLoc;
    const khopThanhVien = thanhVienLoc === 'tat_ca' || cv.ma_nguoi_phu_trach === thanhVienLoc;
    return khopTuKhoa && khopUuTien && khopThanhVien;
  });

  ['can_lam', 'dang_thuc_hien', 'hoan_thanh'].forEach(trangThai => {
    const dsCot = danhSachLoc.filter(cv => cv.trang_thai === trangThai);
    document.getElementById(`dem-${trangThai}`).textContent = dsCot.length;

    const khungCot = document.getElementById(`danh-sach-${trangThai}`);
    if (dsCot.length === 0) {
      khungCot.innerHTML = `<div class="chu-mo" style="text-align:center; padding: 18px 8px;">Chưa có công việc nào</div>`;
      return;
    }

    khungCot.innerHTML = dsCot
      .map(cv => {
        const biQuaHan = cv.trang_thai !== 'hoan_thanh' && cv.han_chot && cv.han_chot < homNay;
        const soTep = (cv.tep_dinh_kem || []).length;
        const soBinhLuan = (cv.binh_luan || []).length;
        const phuTrach = cv.nguoi_phu_trach;

        return `
          <article
            class="the-cong-viec uu-tien-${cv.do_uu_tien}"
            draggable="true"
            ondragstart="xuLyKeoBatDau(event, '${cv.ma_cong_viec}')"
            ondragend="xuLyKeoKetThuc(event)"
            onclick="moHopThoaiSuaCongViec('${cv.ma_cong_viec}')"
          >
            <div class="dong-nhan-the">
              <span class="nhan-uu-tien nhan-${cv.do_uu_tien}">${NHAN_DO_UU_TIEN[cv.do_uu_tien] || cv.do_uu_tien}</span>
              ${cv.han_chot ? `<span class="nhan-han-chot ${biQuaHan ? 'qua-han' : ''}">📅 ${chongXss(cv.han_chot)}${biQuaHan ? ' (Trễ hạn)' : ''}</span>` : ''}
            </div>

            <div class="tieu-de-the">${chongXss(cv.tieu_de)}</div>
            ${cv.mo_ta ? `<div class="mo-ta-the">${chongXss(cv.mo_ta)}</div>` : ''}

            <div class="chan-the">
              <div class="chi-so-the">
                <span>📎 ${soTep}</span>
                <span>💬 ${soBinhLuan}</span>
              </div>
              ${phuTrach ? `
                <div style="display:flex; align-items:center; gap:6px;" title="${chongXss(phuTrach.ho_ten)}">
                  <span style="font-size:11.5px;">${chongXss(phuTrach.ho_ten.split(' ').slice(-2).join(' '))}</span>
                  <div class="anh-dai-dien" style="background:${phuTrach.mau_anh_dai_dien || '#4f46e5'}; width:24px; height:24px; font-size:11px;">
                    ${layChuCaiDau(phuTrach.ho_ten)}
                  </div>
                </div>
              ` : `<span style="font-size:11.5px; color:#94a3b8;">Chưa phân công</span>`}
            </div>
          </article>
        `;
      })
      .join('');
  });
}

// ============================================================================
// XỬ LÝ KÉO THẢ THẺ KANBAN (HTML5 DRAG & DROP API)
// ============================================================================
function xuLyKeoBatDau(suKien, maCongViec) {
  trangThaiUngDung.maCongViecDangKeo = maCongViec;
  suKien.dataTransfer.setData('text/plain', maCongViec);
  setTimeout(() => suKien.target.classList.add('dang-keo'), 0);
}

function xuLyKeoKetThuc(suKien) {
  suKien.target.classList.remove('dang-keo');
  document.querySelectorAll('.cot-kanban').forEach(cot => cot.classList.remove('dang-keo-qua'));
}

function xuLyKeoQua(suKien) {
  suKien.preventDefault();
  suKien.currentTarget.classList.add('dang-keo-qua');
}

function xuLyRoiKhoiCot(suKien) {
  suKien.currentTarget.classList.remove('dang-keo-qua');
}

async function xuLyThaThe(suKien, trangThaiMoi) {
  suKien.preventDefault();
  suKien.currentTarget.classList.remove('dang-keo-qua');

  const maCongViec = suKien.dataTransfer.getData('text/plain') || trangThaiUngDung.maCongViecDangKeo;
  if (!maCongViec) return;

  const congViec = trangThaiUngDung.danhSachCongViec.find(c => c.ma_cong_viec === maCongViec);
  if (!congViec || congViec.trang_thai === trangThaiMoi) return;

  const trangThaiCu = congViec.trang_thai;
  congViec.trang_thai = trangThaiMoi;
  veBangKanban();

  try {
    await goiApi(`/api/cong-viec/${maCongViec}/trang-thai`, {
      method: 'PATCH',
      body: JSON.stringify({ trang_thai: trangThaiMoi })
    });
    const kqDuAn = await goiApi('/api/du-an');
    trangThaiUngDung.danhSachDuAn = kqDuAn.du_an || [];
    veDanhSachDuAnBenTrai();
    hienThongBao('Đã chuyển trạng thái thẻ công việc!');
  } catch (loi) {
    congViec.trang_thai = trangThaiCu;
    veBangKanban();
    hienThongBao('Lỗi chuyển trạng thái: ' + loi.message, 'loi');
  }
}

// ============================================================================
// HỘP THOẠI TẠO / CHI TIẾT CÔNG VIỆC, TỆP ĐÍNH KÈM & BÌNH LUẬN
// ============================================================================
function napDanhSachNguoiPhuTrach() {
  const duAn = trangThaiUngDung.danhSachDuAn.find(d => d.ma_du_an === trangThaiUngDung.maDuAnDangChon);
  const dsTv = duAn ? duAn.danh_sach_thanh_vien || [] : trangThaiUngDung.danhSachNguoiDung;
  const oChon = document.getElementById('oNguoiPhuTrach');
  oChon.innerHTML =
    `<option value="">-- Chưa phân công --</option>` +
    dsTv
      .map(tv => `<option value="${tv.ma_nguoi_dung}">${chongXss(tv.ho_ten)} (${chongXss(tv.vai_tro_trong_du_an || tv.vai_tro)})</option>`)
      .join('');
}

function moHopThoaiTaoCongViec(trangThaiMacDinh = 'can_lam') {
  trangThaiUngDung.maCongViecDangMo = null;
  napDanhSachNguoiPhuTrach();

  document.getElementById('tieuDeHopThoaiCongViec').textContent = 'Thêm Công việc Mới';
  document.getElementById('oMaCongViec').value = '';
  document.getElementById('oTieuDeCongViec').value = '';
  document.getElementById('oTrangThaiCongViec').value = trangThaiMacDinh;
  document.getElementById('oDoUuTienCongViec').value = 'trung_binh';
  document.getElementById('oNguoiPhuTrach').value = trangThaiUngDung.nguoiDungHienTai
    ? trangThaiUngDung.nguoiDungHienTai.ma_nguoi_dung
    : '';
  document.getElementById('oHanChot').value = '2026-12-26';
  document.getElementById('oMoTaCongViec').value = '';

  document.getElementById('nutXoaCongViec').classList.add('an');
  document.getElementById('khuVucBoSungCongViec').classList.add('an');
  document.getElementById('hopThoaiCongViec').classList.remove('an');
}

function moHopThoaiSuaCongViec(maCongViec) {
  const cv = trangThaiUngDung.danhSachCongViec.find(c => c.ma_cong_viec === maCongViec);
  if (!cv) return;

  trangThaiUngDung.maCongViecDangMo = maCongViec;
  napDanhSachNguoiPhuTrach();

  document.getElementById('tieuDeHopThoaiCongViec').textContent = 'Chi tiết & Cập nhật Công việc';
  document.getElementById('oMaCongViec').value = cv.ma_cong_viec;
  document.getElementById('oTieuDeCongViec').value = cv.tieu_de;
  document.getElementById('oTrangThaiCongViec').value = cv.trang_thai;
  document.getElementById('oDoUuTienCongViec').value = cv.do_uu_tien;
  document.getElementById('oNguoiPhuTrach').value = cv.ma_nguoi_phu_trach || '';
  document.getElementById('oHanChot').value = cv.han_chot || '';
  document.getElementById('oMoTaCongViec').value = cv.mo_ta || '';

  document.getElementById('nutXoaCongViec').classList.remove('an');
  document.getElementById('khuVucBoSungCongViec').classList.remove('an');

  veDanhSachTepDinhKem(cv);
  veDanhSachBinhLuan(cv);
  document.getElementById('hopThoaiCongViec').classList.remove('an');
}

function dongHopThoaiCongViec() {
  document.getElementById('hopThoaiCongViec').classList.add('an');
}

async function xuLyLuuCongViec(suKien) {
  suKien.preventDefault();
  try {
    const maCongViec = document.getElementById('oMaCongViec').value;
    const duLieu = {
      ma_du_an: trangThaiUngDung.maDuAnDangChon,
      tieu_de: document.getElementById('oTieuDeCongViec').value,
      trang_thai: document.getElementById('oTrangThaiCongViec').value,
      do_uu_tien: document.getElementById('oDoUuTienCongViec').value,
      ma_nguoi_phu_trach: document.getElementById('oNguoiPhuTrach').value || null,
      han_chot: document.getElementById('oHanChot').value,
      mo_ta: document.getElementById('oMoTaCongViec').value
    };

    if (maCongViec) {
      await goiApi(`/api/cong-viec/${maCongViec}`, { method: 'PUT', body: JSON.stringify(duLieu) });
      hienThongBao('Đã lưu thay đổi công việc.');
    } else {
      await goiApi('/api/cong-viec', { method: 'POST', body: JSON.stringify(duLieu) });
      hienThongBao('Đã thêm công việc mới lên bảng Kanban.');
    }

    dongHopThoaiCongViec();
    await taiDuLieuTongQuan();
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}

async function xuLyXoaCongViec() {
  if (!trangThaiUngDung.maCongViecDangMo) return;
  if (!confirm('Bạn có chắc chắn muốn xóa thẻ công việc này?')) return;

  try {
    await goiApi(`/api/cong-viec/${trangThaiUngDung.maCongViecDangMo}`, { method: 'DELETE' });
    dongHopThoaiCongViec();
    hienThongBao('Đã xóa thẻ công việc.', 'thong_tin');
    await taiDuLieuTongQuan();
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}

function veDanhSachTepDinhKem(cv) {
  const ds = cv.tep_dinh_kem || [];
  document.getElementById('soLuongTepDinhKem').textContent = ds.length;
  const khung = document.getElementById('danhSachTepDinhKem');

  if (ds.length === 0) {
    khung.innerHTML = `<li class="chu-mo">Chưa có tài liệu đính kèm nào.</li>`;
    return;
  }

  khung.innerHTML = ds
    .map(tep => `
      <li class="muc-danh-sach">
        <div>
          <a href="${tep.duong_dan_tep}" target="_blank" download style="font-weight:600; color:#4f46e5; text-decoration:none;">
            📄 ${chongXss(tep.ten_tep)}
          </a>
          <span class="chu-mo" style="margin-left:8px;">(${dinhDangDungLuong(tep.kich_thuoc)})</span>
        </div>
        <button type="button" class="nut nut-nguy-hiem nut-nho" onclick="xuLyXoaTep('${tep.ma_tep}')">Xóa</button>
      </li>
    `)
    .join('');
}

async function xuLyTaiLenTep(suKien) {
  const tep = suKien.target.files[0];
  if (!tep || !trangThaiUngDung.maCongViecDangMo) return;

  try {
    const duLieuForm = new FormData();
    duLieuForm.append('tep', tep);

    await goiApi(`/api/cong-viec/${trangThaiUngDung.maCongViecDangMo}/tep-dinh-kem`, {
      method: 'POST',
      body: duLieuForm
    });

    suKien.target.value = '';
    await taiCongViecCuaDuAn();
    const cvMoi = trangThaiUngDung.danhSachCongViec.find(c => c.ma_cong_viec === trangThaiUngDung.maCongViecDangMo);
    if (cvMoi) veDanhSachTepDinhKem(cvMoi);
    hienThongBao('Đã đính kèm tài liệu thành công!');
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}

async function xuLyXoaTep(maTep) {
  if (!trangThaiUngDung.maCongViecDangMo) return;
  try {
    await goiApi(`/api/cong-viec/${trangThaiUngDung.maCongViecDangMo}/tep-dinh-kem/${maTep}`, {
      method: 'DELETE'
    });
    await taiCongViecCuaDuAn();
    const cvMoi = trangThaiUngDung.danhSachCongViec.find(c => c.ma_cong_viec === trangThaiUngDung.maCongViecDangMo);
    if (cvMoi) veDanhSachTepDinhKem(cvMoi);
    hienThongBao('Đã xóa tệp đính kèm.', 'thong_tin');
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}

function veDanhSachBinhLuan(cv) {
  const ds = cv.binh_luan || [];
  const khung = document.getElementById('danhSachBinhLuan');

  if (ds.length === 0) {
    khung.innerHTML = `<li class="chu-mo">Chưa có bình luận trao đổi nào.</li>`;
    return;
  }

  khung.innerHTML = ds
    .map(bl => `
      <li class="muc-danh-sach" style="flex-direction:column; align-items:flex-start; gap:4px;">
        <div class="chu-mo" style="font-size:12px;">
          <strong style="color:#0f172a;">${chongXss(bl.ten_nguoi_binh_luan || 'Thành viên')}</strong>
          • <span>${chongXss(bl.ngay_tao || '')}</span>
        </div>
        <div>${chongXss(bl.noi_dung)}</div>
      </li>
    `)
    .join('');
}

async function xuLyGuiBinhLuan() {
  const oNhap = document.getElementById('oNoiDungBinhLuan');
  const noi_dung = oNhap.value.trim();
  if (!noi_dung || !trangThaiUngDung.maCongViecDangMo) return;

  try {
    await goiApi(`/api/cong-viec/${trangThaiUngDung.maCongViecDangMo}/binh-luan`, {
      method: 'POST',
      body: JSON.stringify({ noi_dung })
    });
    oNhap.value = '';
    await taiCongViecCuaDuAn();
    const cvMoi = trangThaiUngDung.danhSachCongViec.find(c => c.ma_cong_viec === trangThaiUngDung.maCongViecDangMo);
    if (cvMoi) veDanhSachBinhLuan(cvMoi);
    hienThongBao('Đã gửi bình luận.');
  } catch (loi) {
    hienThongBao(loi.message, 'loi');
  }
}
