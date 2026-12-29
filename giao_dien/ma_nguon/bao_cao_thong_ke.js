// ============================================================================
// CHUYỂN CHẾ ĐỘ XEM, BIỂU ĐỒ CHART.JS, THỐNG KÊ TIẾN ĐỘ & XUẤT CSV
// ============================================================================

let bieuDoTrangThaiChart = null;
let bieuDoUuTienChart = null;

async function chuyenCheDoXem(cheDo) {
  trangThaiUngDung.cheDoXem = cheDo;
  const laKanban = cheDo === 'kanban';
  const laDanhSach = cheDo === 'danh_sach';
  const laThongKe = cheDo === 'thong_ke';

  document.getElementById('nutXemKanban').classList.toggle('dang-chon', laKanban);
  document.getElementById('nutXemDanhSach').classList.toggle('dang-chon', laDanhSach);
  document.getElementById('nutXemThongKe').classList.toggle('dang-chon', laThongKe);

  document.getElementById('khuVucKanban').classList.toggle('an', !laKanban);
  document.getElementById('khuVucDanhSach').classList.toggle('an', !laDanhSach);
  document.getElementById('khuVucThongKe').classList.toggle('an', !laThongKe);
  document.getElementById('thanhBoLoc').classList.toggle('an', laThongKe);

  if (laDanhSach) {
    veBangDanhSach();
  } else if (laThongKe) {
    await taiBaoCaoThongKe();
  }
}

async function taiBaoCaoThongKe() {
  if (!trangThaiUngDung.maDuAnDangChon) return;

  try {
    const tk = await goiApi(`/api/du-an/${trangThaiUngDung.maDuAnDangChon}/thong-ke`);
    trangThaiUngDung.duLieuThongKeGanNhat = tk;

    document.getElementById('chiSoTong').textContent = tk.tong_cong_viec;
    document.getElementById('chiSoTyLe').textContent = `${tk.ty_le_hoan_thanh}%`;
    document.getElementById('chiSoDangLam').textContent = tk.theo_trang_thai.dang_thuc_hien;
    document.getElementById('chiSoQuaHan').textContent = tk.so_qua_han;

    const elPhuTong = document.getElementById('phuDeChiSoTong');
    const elPhuTyLe = document.getElementById('phuDeChiSoTyLe');
    const elPhuDangLam = document.getElementById('phuDeChiSoDangLam');
    const elPhuQuaHan = document.getElementById('phuDeChiSoQuaHan');

    if (elPhuTong) elPhuTong.textContent = `${tk.theo_trang_thai.hoan_thanh}/${tk.tong_cong_viec} thẻ đã hoàn tất`;
    if (elPhuTyLe) elPhuTyLe.textContent = `${tk.theo_trang_thai.hoan_thanh} công việc đã xong`;
    if (elPhuDangLam) elPhuDangLam.textContent = `${tk.theo_trang_thai.can_lam} công việc đang chờ làm`;
    if (elPhuQuaHan) {
      elPhuQuaHan.textContent = tk.so_qua_han > 0 ? 'Cần ưu tiên xử lý ngay' : 'Tiến độ đang đúng hạn';
    }

    const tongChia = tk.tong_cong_viec || 1;

    // 1. Thanh tiến độ phân bổ theo Trạng thái
    const mucTrangThai = [
      { nhan: 'Hoàn thành (Done)', soLuong: tk.theo_trang_thai.hoan_thanh, mau: '#10b981' },
      { nhan: 'Đang thực hiện (In Progress)', soLuong: tk.theo_trang_thai.dang_thuc_hien, mau: '#3b82f6' },
      { nhan: 'Cần làm (To Do)', soLuong: tk.theo_trang_thai.can_lam, mau: '#64748b' }
    ];

    document.getElementById('bieuDoTrangThai').innerHTML = mucTrangThai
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

    // 2. Thanh tiến độ phân bổ theo Độ ưu tiên
    const mucUuTien = [
      { nhan: 'Khẩn cấp (Urgent)', soLuong: tk.theo_do_uu_tien.khan_cap, mau: '#ef4444' },
      { nhan: 'Cao (High)', soLuong: tk.theo_do_uu_tien.cao, mau: '#f59e0b' },
      { nhan: 'Trung bình (Medium)', soLuong: tk.theo_do_uu_tien.trung_binh, mau: '#0ea5e9' },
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

    // Vẽ biểu đồ tương tác Chart.js
    veBieuDoChartJs(tk);

    // 3. Danh sách cảnh báo công việc trễ hạn (nhấp để mở chi tiết ngay)
    const khungQuaHan = document.getElementById('danhSachQuaHan');
    if (!tk.danh_sach_qua_han || tk.danh_sach_qua_han.length === 0) {
      khungQuaHan.innerHTML = `<div class="hop-an-toan">Tuyệt vời! Hiện không có công việc nào bị quá hạn trong dự án này.</div>`;
    } else {
      khungQuaHan.innerHTML = tk.danh_sach_qua_han
        .map(cv => `
          <div class="muc-qua-han" onclick="moHopThoaiSuaCongViec('${cv.ma_cong_viec}')">
            <div class="tieu-de-qua-han">${chongXss(cv.tieu_de)}</div>
            <div class="chi-tiet-qua-han">
              Hạn chót: <b>${chongXss(dinhDangNgayHienThi(cv.han_chot))}</b> • Phụ trách: <b>${chongXss(cv.nguoi_phu_trach ? cv.nguoi_phu_trach.ho_ten : 'Chưa giao')}</b>
            </div>
          </div>
        `)
        .join('');
    }

    // 4. Bảng hiệu suất thành viên nhóm (kèm thanh tiến độ trực quan)
    const thanBang = document.getElementById('thanBangThanhVien');
    thanBang.innerHTML = (tk.thong_ke_thanh_vien || [])
      .map(tv => `
        <tr>
          <td>
            <div style="display:flex; align-items:center; gap:9px;">
              <div class="anh-dai-dien" style="background:${tv.mau_anh_dai_dien || '#4f46e5'}; width:28px; height:28px; font-size:11px;">
                ${layChuCaiDau(tv.ho_ten)}
              </div>
              <strong>${chongXss(tv.ho_ten)}</strong>
            </div>
          </td>
          <td class="chu-mo">${chongXss(tv.vai_tro_trong_du_an)}</td>
          <td><strong>${tv.tong_duoc_giao}</strong></td>
          <td>${tv.can_lam}</td>
          <td>${tv.dang_thuc_hien}</td>
          <td><strong style="color:#10b981;">${tv.hoan_thanh}</strong></td>
          <td>
            <div class="thanh-tien-do-o-bang">
              <div class="ray-tien-do">
                <div class="thanh-tien-do" style="width:${tv.ty_le_hoan_thanh}%; background:linear-gradient(90deg,#6366f1,#10b981);"></div>
              </div>
              <strong style="font-size:12px; min-width:34px; text-align:right; color:var(--mau-chinh);">${tv.ty_le_hoan_thanh}%</strong>
            </div>
          </td>
        </tr>
      `)
      .join('');
  } catch (loi) {
    hienThongBao('Không thể tải thống kê: ' + loi.message, 'loi');
  }
}

function veBieuDoChartJs(tk) {
  if (typeof Chart === 'undefined') {
    document.querySelectorAll('.vung-canvas-bieu-do').forEach(el => el.classList.add('an'));
    return;
  }

  document.querySelectorAll('.vung-canvas-bieu-do').forEach(el => el.classList.remove('an'));

  const mauChu = trangThaiUngDung.cheDoToi ? '#cbd5e1' : '#334155';
  const mauLuoi = trangThaiUngDung.cheDoToi ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)';
  const mauVien = trangThaiUngDung.cheDoToi ? '#111827' : '#ffffff';

  if (bieuDoTrangThaiChart) {
    bieuDoTrangThaiChart.destroy();
  }
  if (bieuDoUuTienChart) {
    bieuDoUuTienChart.destroy();
  }

  const ctxTrangThai = document.getElementById('canvasBieuDoTrangThai');
  if (ctxTrangThai) {
    bieuDoTrangThaiChart = new Chart(ctxTrangThai, {
      type: 'doughnut',
      data: {
        labels: ['Hoàn thành', 'Đang thực hiện', 'Cần làm'],
        datasets: [
          {
            data: [
              tk.theo_trang_thai.hoan_thanh,
              tk.theo_trang_thai.dang_thuc_hien,
              tk.theo_trang_thai.can_lam
            ],
            backgroundColor: ['#10b981', '#3b82f6', '#64748b'],
            borderColor: mauVien,
            borderWidth: 3,
            hoverOffset: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: mauChu,
              usePointStyle: true,
              padding: 16,
              font: { family: 'Plus Jakarta Sans, sans-serif', size: 12, weight: '600' }
            }
          }
        }
      }
    });
  }

  const ctxUuTien = document.getElementById('canvasBieuDoUuTien');
  if (ctxUuTien) {
    bieuDoUuTienChart = new Chart(ctxUuTien, {
      type: 'bar',
      data: {
        labels: ['Khẩn cấp', 'Cao', 'Trung bình', 'Thấp'],
        datasets: [
          {
            label: 'Số lượng công việc',
            data: [
              tk.theo_do_uu_tien.khan_cap,
              tk.theo_do_uu_tien.cao,
              tk.theo_do_uu_tien.trung_binh,
              tk.theo_do_uu_tien.thap
            ],
            backgroundColor: ['#ef4444', '#f59e0b', '#0ea5e9', '#94a3b8'],
            borderRadius: 8,
            maxBarThickness: 44
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: mauChu,
              font: { family: 'Plus Jakarta Sans, sans-serif', size: 12, weight: '600' }
            }
          },
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              color: mauChu,
              font: { family: 'Plus Jakarta Sans, sans-serif', size: 11.5 }
            },
            grid: { color: mauLuoi }
          }
        }
      }
    });
  }
}

function xuatBaoCaoCsv() {
  const duAn = trangThaiUngDung.danhSachDuAn.find(d => d.ma_du_an === trangThaiUngDung.maDuAnDangChon);
  const ds = trangThaiUngDung.danhSachCongViec || [];
  if (!duAn || ds.length === 0) {
    hienThongBao('Không có dữ liệu công việc để xuất CSV.', 'thong_tin');
    return;
  }

  const tenTrangThai = {
    can_lam: 'Cần làm',
    dang_thuc_hien: 'Đang thực hiện',
    hoan_thanh: 'Hoàn thành'
  };

  const thoatO = giaTri => `"${String(giaTri || '').replace(/"/g, '""')}"`;

  const dongTieuDe = ['Mã công việc', 'Tiêu đề', 'Trạng thái', 'Độ ưu tiên', 'Người phụ trách', 'Hạn chót', 'Mô tả'];
  const cacDong = ds.map(cv => [
    cv.ma_cong_viec,
    cv.tieu_de,
    tenTrangThai[cv.trang_thai] || cv.trang_thai,
    NHAN_DO_UU_TIEN[cv.do_uu_tien] || cv.do_uu_tien,
    cv.nguoi_phu_trach ? cv.nguoi_phu_trach.ho_ten : 'Chưa phân công',
    cv.han_chot || '',
    cv.mo_ta || ''
  ]);

  // Thêm UTF-8 BOM (\uFEFF) để Microsoft Excel mở tiếng Việt có dấu không bị lỗi font
  const noiDungCsv = '\uFEFF' + [dongTieuDe, ...cacDong].map(dong => dong.map(thoatO).join(',')).join('\r\n');
  const tepBlob = new Blob([noiDungCsv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(tepBlob);

  const theTai = document.createElement('a');
  const maFile = (duAn.ma_ky_hieu || 'TaskFlow').replace(/[^a-zA-Z0-9_-]/g, '_');
  theTai.href = url;
  theTai.download = `BaoCao_CongViec_${maFile}.csv`;
  document.body.appendChild(theTai);
  theTai.click();
  document.body.removeChild(theTai);
  URL.revokeObjectURL(url);

  hienThongBao('Đã xuất tệp báo cáo CSV (tương thích Excel)!');
}
