// ============================================================================
// THỐNG KÊ & BÁO CÁO TIẾN ĐỘ DỰ ÁN
// ============================================================================

async function chuyenCheDoXem(cheDo) {
  trangThaiUngDung.cheDoXem = cheDo;
  const laKanban = cheDo === 'kanban';

  document.getElementById('nutXemKanban').classList.toggle('dang-chon', laKanban);
  document.getElementById('nutXemThongKe').classList.toggle('dang-chon', !laKanban);
  document.getElementById('khuVucKanban').classList.toggle('an', !laKanban);
  document.getElementById('thanhBoLoc').classList.toggle('an', !laKanban);
  document.getElementById('khuVucThongKe').classList.toggle('an', laKanban);

  if (!laKanban) {
    await taiBaoCaoThongKe();
  }
}

async function taiBaoCaoThongKe() {
  if (!trangThaiUngDung.maDuAnDangChon) return;

  try {
    const tk = await goiApi(`/api/du-an/${trangThaiUngDung.maDuAnDangChon}/thong-ke`);

    document.getElementById('chiSoTong').textContent = tk.tong_cong_viec;
    document.getElementById('chiSoTyLe').textContent = `${tk.ty_le_hoan_thanh}%`;
    document.getElementById('chiSoDangLam').textContent = tk.theo_trang_thai.dang_thuc_hien;
    document.getElementById('chiSoQuaHan').textContent = tk.so_qua_han;

    const tongChia = tk.tong_cong_viec || 1;

    // 1. Biểu đồ phân bổ theo Trạng thái
    const mucTrangThai = [
      { nhan: 'Hoàn thành (Done)', soLuong: tk.theo_trang_thai.hoan_thanh, mau: '#10b981' },
      { nhan: 'Đang thực hiện (In Progress)', soLuong: tk.theo_trang_thai.dang_thuc_hien, mau: '#2563eb' },
      { nhan: 'Cần làm (To Do)', soLuong: tk.theo_trang_thai.can_lam, mau: '#64748b' }
    ];

    document.getElementById('bieuDoTrangThai').innerHTML = mucTrangThai
      .map(m => {
        const phanTram = Math.round((m.soLuong / tongChia) * 100);
        return `
          <div class="dong-tien-do">
            <div class="nhan-thanh-tien-do">
              <span>${m.nhan}</span>
              <strong>${m.soLuong} công việc (${phanTram}%)</strong>
            </div>
            <div class="ray-tien-do">
              <div class="thanh-tien-do" style="width:${phanTram}%; background:${m.mau};"></div>
            </div>
          </div>
        `;
      })
      .join('');

    // 2. Biểu đồ phân bổ theo Độ ưu tiên
    const mucUuTien = [
      { nhan: 'Khẩn cấp (Urgent)', soLuong: tk.theo_do_uu_tien.khan_cap, mau: '#ef4444' },
      { nhan: 'Cao (High)', soLuong: tk.theo_do_uu_tien.cao, mau: '#f59e0b' },
      { nhan: 'Trung bình (Medium)', soLuong: tk.theo_do_uu_tien.trung_binh, mau: '#0284c7' },
      { nhan: 'Thấp (Low)', soLuong: tk.theo_do_uu_tien.thap, mau: '#94a3b8' }
    ];

    document.getElementById('bieuDoDoUuTien').innerHTML = mucUuTien
      .map(m => {
        const phanTram = Math.round((m.soLuong / tongChia) * 100);
        return `
          <div class="dong-tien-do">
            <div class="nhan-thanh-tien-do">
              <span>${m.nhan}</span>
              <strong>${m.soLuong} (${phanTram}%)</strong>
            </div>
            <div class="ray-tien-do">
              <div class="thanh-tien-do" style="width:${phanTram}%; background:${m.mau};"></div>
            </div>
          </div>
        `;
      })
      .join('');

    // 3. Danh sách cảnh báo công việc trễ hạn
    const khungQuaHan = document.getElementById('danhSachQuaHan');
    if (!tk.danh_sach_qua_han || tk.danh_sach_qua_han.length === 0) {
      khungQuaHan.innerHTML = `<div class="chu-mo" style="padding:12px 0;">✅ Tuyệt vời! Không có công việc nào bị quá hạn.</div>`;
    } else {
      khungQuaHan.innerHTML = tk.danh_sach_qua_han
        .map(cv => `
          <div class="muc-qua-han">
            <strong style="color:#b91c1c;">${chongXss(cv.tieu_de)}</strong>
            <div style="margin-top:4px; font-size:12px; color:#7f1d1d;">
              Hạn chót: <b>${chongXss(cv.han_chot)}</b> • Phụ trách: ${chongXss(cv.nguoi_phu_trach ? cv.nguoi_phu_trach.ho_ten : 'Chưa giao')}
            </div>
          </div>
        `)
        .join('');
    }

    // 4. Bảng hiệu suất thành viên nhóm
    const thanBang = document.getElementById('thanBangThanhVien');
    thanBang.innerHTML = (tk.thong_ke_thanh_vien || [])
      .map(tv => `
        <tr>
          <td>
            <div style="display:flex; align-items:center; gap:8px;">
              <div class="anh-dai-dien" style="background:${tv.mau_anh_dai_dien || '#4f46e5'}; width:26px; height:26px; font-size:11px;">
                ${layChuCaiDau(tv.ho_ten)}
              </div>
              <strong>${chongXss(tv.ho_ten)}</strong>
            </div>
          </td>
          <td>${chongXss(tv.vai_tro_trong_du_an)}</td>
          <td><strong>${tv.tong_duoc_giao}</strong></td>
          <td>${tv.can_lam}</td>
          <td>${tv.dang_thuc_hien}</td>
          <td><strong style="color:#10b981;">${tv.hoan_thanh}</strong></td>
          <td><strong style="color:#4f46e5;">${tv.ty_le_hoan_thanh}%</strong></td>
        </tr>
      `)
      .join('');
  } catch (loi) {
    hienThongBao('Không thể tải thống kê: ' + loi.message, 'loi');
  }
}
