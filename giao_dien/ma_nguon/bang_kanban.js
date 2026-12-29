// ============================================================================
// BẢNG KANBAN KÉO THẢ, CHẾ ĐỘ DANH SÁCH, CHI TIẾT CÔNG VIỆC, TỆP & BÌNH LUẬN
// ============================================================================

const NHAN_DO_UU_TIEN = {
  thap: 'Thấp',
  trung_binh: 'Trung bình',
  cao: 'Cao',
  khan_cap: 'Khẩn cấp'
};

const TRONG_SO_UU_TIEN = {
  khan_cap: 4,
  cao: 3,
  trung_binh: 2,
  thap: 1
};

const THU_TU_COT = ['can_lam', 'dang_thuc_hien', 'hoan_thanh'];

async function taiCongViecCuaDuAn() {
  if (!trangThaiUngDung.maDuAnDangChon) return;
  const kq = await goiApi(`/api/du-an/${trangThaiUngDung.maDuAnDangChon}/cong-viec`);
  trangThaiUngDung.danhSachCongViec = kq.cong_viec || [];
  capNhatChiSoLocNhanhVaTienDo();
  veGiaoDienCongViec();
}

function capNhatChiSoLocNhanhVaTienDo() {
  const ds = trangThaiUngDung.danhSachCongViec || [];
  const homNay = new Date().toISOString().slice(0, 10);
  const maToi = trangThaiUngDung.nguoiDungHienTai ? trangThaiUngDung.nguoiDungHienTai.ma_nguoi_dung : null;

  const tong = ds.length;
  const hoanThanh = ds.filter(c => c.trang_thai === 'hoan_thanh').length;
  const tyLe = tong > 0 ? Math.round((hoanThanh / tong) * 100) : 0;

  const elThanh = document.getElementById('thanhTienDoNhanhDuAn');
  const elChu = document.getElementById('chuTienDoNhanhDuAn');
  if (elThanh) elThanh.style.width = `${tyLe}%`;
  if (elChu) elChu.textContent = `${tyLe}% (${hoanThanh}/${tong})`;

  const demTatCa = document.getElementById('demLocTatCa');
  const demCuaToi = document.getElementById('demLocCuaToi');
  const demQuaHan = document.getElementById('demLocQuaHan');
  const demUuTienCao = document.getElementById('demLocUuTienCao');

  if (demTatCa) demTatCa.textContent = tong;
  if (demCuaToi) demCuaToi.textContent = ds.filter(c => maToi && c.ma_nguoi_phu_trach === maToi).length;
  if (demQuaHan) demQuaHan.textContent = ds.filter(c => c.trang_thai !== 'hoan_thanh' && c.han_chot && c.han_chot < homNay).length;
  if (demUuTienCao) demUuTienCao.textContent = ds.filter(c => c.do_uu_tien === 'khan_cap' || c.do_uu_tien === 'cao').length;
}

function chonLocNhanh(loaiLoc) {
  trangThaiUngDung.locNhanh = loaiLoc;
  document.querySelectorAll('.chip-loc-nhanh').forEach(chip => {
    chip.classList.toggle('dang-chon', chip.dataset.locNhanh === loaiLoc);
  });
  veGiaoDienCongViec();
}

function datLaiBoLoc() {
  document.getElementById('oTimKiemCongViec').value = '';
  document.getElementById('locDoUuTien').value = 'tat_ca';
  document.getElementById('locNguoiPhuTrach').value = 'tat_ca';
  document.getElementById('sapXepCongViec').value = 'mac_dinh';
  chonLocNhanh('tat_ca');
}

function layDanhSachCongViecDaLoc() {
  const tuKhoa = (document.getElementById('oTimKiemCongViec').value || '').toLowerCase().trim();
  const uuTienLoc = document.getElementById('locDoUuTien').value;
  const thanhVienLoc = document.getElementById('locNguoiPhuTrach').value;
  const kieuSapXep = document.getElementById('sapXepCongViec') ? document.getElementById('sapXepCongViec').value : 'mac_dinh';
  const homNay = new Date().toISOString().slice(0, 10);
  const maToi = trangThaiUngDung.nguoiDungHienTai ? trangThaiUngDung.nguoiDungHienTai.ma_nguoi_dung : null;

  const coBoLoc =
    Boolean(tuKhoa) ||
    uuTienLoc !== 'tat_ca' ||
    thanhVienLoc !== 'tat_ca' ||
    kieuSapXep !== 'mac_dinh' ||
    trangThaiUngDung.locNhanh !== 'tat_ca';

  const nutXoaLoc = document.getElementById('nutXoaBoLoc');
  if (nutXoaLoc) nutXoaLoc.classList.toggle('an', !coBoLoc);

  let ketQua = (trangThaiUngDung.danhSachCongViec || []).filter(cv => {
    const khopTuKhoa =
      !tuKhoa ||
      cv.tieu_de.toLowerCase().includes(tuKhoa) ||
      (cv.mo_ta || '').toLowerCase().includes(tuKhoa);
    const khopUuTien = uuTienLoc === 'tat_ca' || cv.do_uu_tien === uuTienLoc;
    const khopThanhVien = thanhVienLoc === 'tat_ca' || cv.ma_nguoi_phu_trach === thanhVienLoc;

    let khopLocNhanh = true;
    if (trangThaiUngDung.locNhanh === 'cua_toi') {
      khopLocNhanh = Boolean(maToi) && cv.ma_nguoi_phu_trach === maToi;
    } else if (trangThaiUngDung.locNhanh === 'qua_han') {
      khopLocNhanh = cv.trang_thai !== 'hoan_thanh' && Boolean(cv.han_chot) && cv.han_chot < homNay;
    } else if (trangThaiUngDung.locNhanh === 'uu_tien_cao') {
      khopLocNhanh = cv.do_uu_tien === 'khan_cap' || cv.do_uu_tien === 'cao';
    }

    return khopTuKhoa && khopUuTien && khopThanhVien && khopLocNhanh;
  });

  if (kieuSapXep === 'han_chot') {
    ketQua = [...ketQua].sort((a, b) => (a.han_chot || '9999-12-31').localeCompare(b.han_chot || '9999-12-31'));
  } else if (kieuSapXep === 'uu_tien') {
    ketQua = [...ketQua].sort((a, b) => (TRONG_SO_UU_TIEN[b.do_uu_tien] || 0) - (TRONG_SO_UU_TIEN[a.do_uu_tien] || 0));
  }

  return ketQua;
}

function phanLoaiTrangThaiHanChot(cv, homNay) {
  if (!cv.han_chot) return { lop: '', nhanPhu: '' };
  if (cv.trang_thai === 'hoan_thanh') return { lop: 'da-xong', nhanPhu: '' };
  if (cv.han_chot < homNay) return { lop: 'qua-han', nhanPhu: ' • Trễ hạn' };

  const ngayHomNay = new Date(homNay + 'T00:00:00');
  const ngayHan = new Date(cv.han_chot + 'T00:00:00');
  const chenhLechNgay = Math.round((ngayHan - ngayHomNay) / 86400000);
  if (chenhLechNgay >= 0 && chenhLechNgay <= 2) {
    return { lop: 'sap-han', nhanPhu: chenhLechNgay === 0 ? ' • Hôm nay' : ` • Còn ${chenhLechNgay} ngày` };
  }
  return { lop: '', nhanPhu: '' };
}

function veGiaoDienCongViec() {
  veBangKanban();
  veBangDanhSach();
}

function veBangKanban() {
  const homNay = new Date().toISOString().slice(0, 10);
  const danhSachLoc = layDanhSachCongViecDaLoc();

  THU_TU_COT.forEach((trangThai, viTriCot) => {
    const dsCot = danhSachLoc.filter(cv => cv.trang_thai === trangThai);
    const elDem = document.getElementById(`dem-${trangThai}`);
    if (elDem) {
      elDem.textContent = dsCot.length;
      elDem.classList.toggle('vuot-wip', trangThai === 'dang_thuc_hien' && dsCot.length > 5);
    }

    const khungCot = document.getElementById(`danh-sach-${trangThai}`);
    if (!khungCot) return;

    if (dsCot.length === 0) {
      khungCot.innerHTML = `<div class="trang-thai-trong-cot">Chưa có công việc nào trong cột này.<br/>Kéo thẻ vào đây hoặc bấm thêm mới.</div>`;
      return;
    }

    const cotTruoc = viTriCot > 0 ? THU_TU_COT[viTriCot - 1] : null;
    const cotSau = viTriCot < THU_TU_COT.length - 1 ? THU_TU_COT[viTriCot + 1] : null;

    khungCot.innerHTML = dsCot
      .map(cv => {
        const han = phanLoaiTrangThaiHanChot(cv, homNay);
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
              <span class="nhan-uu-tien nhan-${cv.do_uu_tien}">
                <span class="cham-uu-tien"></span>
                ${NHAN_DO_UU_TIEN[cv.do_uu_tien] || cv.do_uu_tien}
              </span>
              ${cv.han_chot ? `
                <span class="nhan-han-chot ${han.lop}">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  ${chongXss(dinhDangNgayHienThi(cv.han_chot))}${han.nhanPhu}
                </span>
              ` : ''}
            </div>

            <div class="tieu-de-the">${chongXss(cv.tieu_de)}</div>
            ${cv.mo_ta ? `<div class="mo-ta-the">${chongXss(cv.mo_ta)}</div>` : ''}

            <div class="chan-the">
              <div class="chi-so-the">
                <span class="muc-chi-so-the" title="Tệp đính kèm">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                  ${soTep}
                </span>
                <span class="muc-chi-so-the" title="Bình luận">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                  ${soBinhLuan}
                </span>
                <div class="hanh-dong-nhanh-the">
                  ${cotTruoc ? `<button type="button" class="nut-chuyen-cot-nhanh" title="Chuyển sang cột trước" onclick="chuyenTrangThaiNhanh('${cv.ma_cong_viec}', '${cotTruoc}', event)">←</button>` : ''}
                  ${cotSau ? `<button type="button" class="nut-chuyen-cot-nhanh" title="Chuyển sang cột kế tiếp" onclick="chuyenTrangThaiNhanh('${cv.ma_cong_viec}', '${cotSau}', event)">→</button>` : ''}
                </div>
              </div>

              ${phuTrach ? `
                <div class="nguoi-phu-trach-the" title="${chongXss(phuTrach.ho_ten)}">
                  <span class="ten-ngan-phu-trach">${chongXss(layTenNgan(phuTrach.ho_ten))}</span>
                  <div class="anh-dai-dien" style="background:${phuTrach.mau_anh_dai_dien || '#4f46e5'}; width:25px; height:25px; font-size:11px;">
                    ${layChuCaiDau(phuTrach.ho_ten)}
                  </div>
                </div>
              ` : `<span class="chu-mo" style="font-size:11.5px;">Chưa giao</span>`}
            </div>
          </article>
        `;
      })
      .join('');
  });
}

// ============================================================================
// CHẾ ĐỘ XEM DANH SÁCH (LIST VIEW)
// ============================================================================
function veBangDanhSach() {
  const thanBang = document.getElementById('thanBangDanhSachCongViec');
  const tongEl = document.getElementById('tongKetQuaDanhSach');
  if (!thanBang) return;

  const homNay = new Date().toISOString().slice(0, 10);
  const danhSachLoc = layDanhSachCongViecDaLoc();
  if (tongEl) tongEl.textContent = `${danhSachLoc.length} công việc`;

  if (danhSachLoc.length === 0) {
    thanBang.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:28px; color:var(--chu-mo);">Không tìm thấy công việc nào khớp bộ lọc hiện tại.</td></tr>`;
    return;
  }

  thanBang.innerHTML = danhSachLoc
    .map(cv => {
      const han = phanLoaiTrangThaiHanChot(cv, homNay);
      const phuTrach = cv.nguoi_phu_trach;
      const soTep = (cv.tep_dinh_kem || []).length;
      const soBinhLuan = (cv.binh_luan || []).length;

      return `
        <tr>
          <td>
            <div class="tieu-de-dong-danh-sach" onclick="moHopThoaiSuaCongViec('${cv.ma_cong_viec}')">${chongXss(cv.tieu_de)}</div>
            ${cv.mo_ta ? `<div class="mo-ta-dong-danh-sach">${chongXss(cv.mo_ta)}</div>` : ''}
          </td>
          <td>
            <select class="chon-trang-thai-truc-tiep" onchange="chuyenTrangThaiNhanh('${cv.ma_cong_viec}', this.value)">
              <option value="can_lam" ${cv.trang_thai === 'can_lam' ? 'selected' : ''}>Cần làm</option>
              <option value="dang_thuc_hien" ${cv.trang_thai === 'dang_thuc_hien' ? 'selected' : ''}>Đang thực hiện</option>
              <option value="hoan_thanh" ${cv.trang_thai === 'hoan_thanh' ? 'selected' : ''}>Hoàn thành</option>
            </select>
          </td>
          <td>
            <span class="nhan-uu-tien nhan-${cv.do_uu_tien}">
              <span class="cham-uu-tien"></span>
              ${NHAN_DO_UU_TIEN[cv.do_uu_tien] || cv.do_uu_tien}
            </span>
          </td>
          <td>
            ${phuTrach ? `
              <div style="display:flex; align-items:center; gap:8px;">
                <div class="anh-dai-dien" style="background:${phuTrach.mau_anh_dai_dien || '#4f46e5'}; width:26px; height:26px; font-size:11px;">
                  ${layChuCaiDau(phuTrach.ho_ten)}
                </div>
                <span>${chongXss(phuTrach.ho_ten)}</span>
              </div>
            ` : `<span class="chu-mo">Chưa phân công</span>`}
          </td>
          <td>
            ${cv.han_chot ? `<span class="nhan-han-chot ${han.lop}">${chongXss(dinhDangNgayHienThi(cv.han_chot))}${han.nhanPhu}</span>` : `<span class="chu-mo">---</span>`}
          </td>
          <td>
            <span class="chu-mo">${soTep} tệp • ${soBinhLuan} BL</span>
          </td>
          <td style="text-align:right;">
            <button type="button" class="nut nut-vien nut-nho" onclick="moHopThoaiSuaCongViec('${cv.ma_cong_viec}')">Mở</button>
          </td>
        </tr>
      `;
    })
    .join('');
}

// ============================================================================
// XỬ LÝ KÉO THẢ & CHUYỂN TRẠNG THÁI NHANH (HTML5 DRAG & DROP + 1-CLICK)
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

  await capNhatTrangThaiCongViec(maCongViec, trangThaiMoi);
}

async function chuyenTrangThaiNhanh(maCongViec, trangThaiMoi, suKien) {
  if (suKien) suKien.stopPropagation();
  await capNhatTrangThaiCongViec(maCongViec, trangThaiMoi);
}

async function capNhatTrangThaiCongViec(maCongViec, trangThaiMoi) {
  const congViec = trangThaiUngDung.danhSachCongViec.find(c => c.ma_cong_viec === maCongViec);
  if (!congViec || congViec.trang_thai === trangThaiMoi) return;

  const trangThaiCu = congViec.trang_thai;
  congViec.trang_thai = trangThaiMoi;
  capNhatChiSoLocNhanhVaTienDo();
  veGiaoDienCongViec();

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
    capNhatChiSoLocNhanhVaTienDo();
    veGiaoDienCongViec();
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
  const nhanMa = document.getElementById('nhanMaCongViecModal');
  if (nhanMa) nhanMa.classList.add('an');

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

  setTimeout(() => document.getElementById('oTieuDeCongViec').focus(), 60);
}

function moHopThoaiSuaCongViec(maCongViec) {
  const cv = trangThaiUngDung.danhSachCongViec.find(c => c.ma_cong_viec === maCongViec);
  if (!cv) return;

  trangThaiUngDung.maCongViecDangMo = maCongViec;
  napDanhSachNguoiPhuTrach();

  document.getElementById('tieuDeHopThoaiCongViec').textContent = 'Chi tiết & Cập nhật Công việc';
  const nhanMa = document.getElementById('nhanMaCongViecModal');
  if (nhanMa) {
    nhanMa.textContent = cv.ma_cong_viec.toUpperCase();
    nhanMa.classList.remove('an');
  }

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
  const modal = document.getElementById('hopThoaiCongViec');
  if (modal) modal.classList.add('an');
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
    khung.innerHTML = `<li class="chu-mo" style="padding: 6px 2px;">Chưa có tài liệu đính kèm nào.</li>`;
    return;
  }

  khung.innerHTML = ds
    .map(tep => `
      <li class="muc-danh-sach">
        <div style="min-width:0; overflow:hidden; text-overflow:ellipsis;">
          <a href="${tep.duong_dan_tep}" target="_blank" download class="lien-ket-tep">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
            <span>${chongXss(tep.ten_tep)}</span>
          </a>
          <span class="chu-mo" style="margin-left:8px; font-size:11.5px;">(${dinhDangDungLuong(tep.kich_thuoc)})</span>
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
    khung.innerHTML = `<li class="chu-mo" style="padding: 6px 2px;">Chưa có bình luận trao đổi nào.</li>`;
    return;
  }

  khung.innerHTML = ds
    .map(bl => {
      const ten = bl.ten_nguoi_binh_luan || 'Thành viên';
      return `
        <li class="muc-binh-luan">
          <div class="anh-dai-dien" style="background:#4f46e5; width:28px; height:28px; font-size:11px;">
            ${layChuCaiDau(ten)}
          </div>
          <div class="noi-dung-binh-luan">
            <div class="dong-dau-binh-luan">
              <strong>${chongXss(ten)}</strong>
              <span class="chu-mo" style="font-size:11.5px;">${chongXss(bl.ngay_tao || '')}</span>
            </div>
            <div class="chu-binh-luan">${chongXss(bl.noi_dung)}</div>
          </div>
        </li>
      `;
    })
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
