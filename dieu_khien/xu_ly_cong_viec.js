const fs = require('fs');
const path = require('path');
const multer = require('multer');
const khoDuLieu = require('../cau_hinh/ket_noi_csdl');
const { taoMaNgauNhien } = require('../co_so_du_lieu/du_lieu_mau');
const { layNguoiDungTuYeuCau } = require('./xu_ly_tai_khoan');

const THU_MUC_TAI_LEN = path.join(__dirname, '..', 'tep_tai_len');
if (!fs.existsSync(THU_MUC_TAI_LEN)) {
  fs.mkdirSync(THU_MUC_TAI_LEN, { recursive: true });
}

const luuTruTep = multer.diskStorage({
  destination: (yeuCau, tep, goiLai) => goiLai(null, THU_MUC_TAI_LEN),
  filename: (yeuCau, tep, goiLai) => {
    const tenGoc = Buffer.from(tep.originalname, 'latin1').toString('utf8');
    const phanMoRong = path.extname(tenGoc);
    const tenAnToan = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}${phanMoRong}`;
    goiLai(null, tenAnToan);
  }
});

const boTaiLenTep = multer({
  storage: luuTruTep,
  limits: { fileSize: 15 * 1024 * 1024 } // Tối đa 15MB
});

const TRANG_THAI_HOP_LE = ['can_lam', 'dang_thuc_hien', 'hoan_thanh'];
const DO_UU_TIEN_HOP_LE = ['thap', 'trung_binh', 'cao', 'khan_cap'];

async function layCongViecTheoDuAn(yeuCau, phanHoi) {
  try {
    const maDuAn = yeuCau.params.ma;
    const danhSach = await khoDuLieu.layCongViecTheoDuAn(maDuAn);
    return phanHoi.json({ cong_viec: danhSach });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Không thể tải danh sách công việc: ' + loi.message });
  }
}

async function taoCongViec(yeuCau, phanHoi) {
  try {
    const { ma_du_an, tieu_de, mo_ta, trang_thai, do_uu_tien, ma_nguoi_phu_trach, han_chot } = yeuCau.body || {};
    if (!ma_du_an || !tieu_de || !tieu_de.trim()) {
      return phanHoi.status(400).json({ loi: 'Vui lòng nhập tiêu đề công việc và chọn dự án.' });
    }

    const trangThaiChuan = TRANG_THAI_HOP_LE.includes(trang_thai) ? trang_thai : 'can_lam';
    const uuTienChuan = DO_UU_TIEN_HOP_LE.includes(do_uu_tien) ? do_uu_tien : 'trung_binh';
    const thoiGian = new Date().toISOString().replace('T', ' ').slice(0, 19);

    const congViecMoi = {
      ma_cong_viec: taoMaNgauNhien('cv'),
      ma_du_an,
      tieu_de: tieu_de.trim(),
      mo_ta: (mo_ta || '').trim(),
      trang_thai: trangThaiChuan,
      do_uu_tien: uuTienChuan,
      ma_nguoi_phu_trach: ma_nguoi_phu_trach || null,
      han_chot: han_chot || '',
      ngay_tao: thoiGian,
      ngay_cap_nhat: thoiGian
    };

    const ketQua = await khoDuLieu.themCongViec(congViecMoi);
    return phanHoi.status(201).json({ thong_bao: 'Đã thêm công việc mới.', cong_viec: ketQua });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi tạo công việc: ' + loi.message });
  }
}

async function capNhatCongViec(yeuCau, phanHoi) {
  try {
    const maCongViec = yeuCau.params.ma;
    const hienTai = await khoDuLieu.layCongViecTheoMa(maCongViec);
    if (!hienTai) {
      return phanHoi.status(404).json({ loi: 'Không tìm thấy công việc.' });
    }

    const { tieu_de, mo_ta, trang_thai, do_uu_tien, ma_nguoi_phu_trach, han_chot } = yeuCau.body || {};
    if (tieu_de !== undefined && !String(tieu_de).trim()) {
      return phanHoi.status(400).json({ loi: 'Tiêu đề công việc không được để trống.' });
    }

    const duLieuCapNhat = {
      tieu_de: tieu_de !== undefined ? String(tieu_de).trim() : hienTai.tieu_de,
      mo_ta: mo_ta !== undefined ? String(mo_ta).trim() : hienTai.mo_ta,
      trang_thai: TRANG_THAI_HOP_LE.includes(trang_thai) ? trang_thai : hienTai.trang_thai,
      do_uu_tien: DO_UU_TIEN_HOP_LE.includes(do_uu_tien) ? do_uu_tien : hienTai.do_uu_tien,
      ma_nguoi_phu_trach: ma_nguoi_phu_trach !== undefined ? (ma_nguoi_phu_trach || null) : hienTai.ma_nguoi_phu_trach,
      han_chot: han_chot !== undefined ? han_chot : hienTai.han_chot
    };

    const ketQua = await khoDuLieu.capNhatCongViec(maCongViec, duLieuCapNhat);
    return phanHoi.json({ thong_bao: 'Đã cập nhật công việc.', cong_viec: ketQua });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi cập nhật công việc: ' + loi.message });
  }
}

async function doiTrangThaiCongViec(yeuCau, phanHoi) {
  try {
    const maCongViec = yeuCau.params.ma;
    const { trang_thai } = yeuCau.body || {};
    if (!TRANG_THAI_HOP_LE.includes(trang_thai)) {
      return phanHoi.status(400).json({ loi: 'Trạng thái cột Kanban không hợp lệ.' });
    }

    const ketQua = await khoDuLieu.capNhatTrangThaiCongViec(maCongViec, trang_thai);
    if (!ketQua) {
      return phanHoi.status(404).json({ loi: 'Không tìm thấy công việc.' });
    }
    return phanHoi.json({ thong_bao: 'Đã chuyển trạng thái thẻ công việc.', cong_viec: ketQua });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi chuyển trạng thái: ' + loi.message });
  }
}

async function xoaCongViec(yeuCau, phanHoi) {
  try {
    const maCongViec = yeuCau.params.ma;
    const daXoa = await khoDuLieu.xoaCongViec(maCongViec);
    if (!daXoa) {
      return phanHoi.status(404).json({ loi: 'Không tìm thấy công việc để xóa.' });
    }
    return phanHoi.json({ thong_bao: 'Đã xóa công việc.', da_xoa: true });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi xóa công việc: ' + loi.message });
  }
}

async function taiLenTepDinhKem(yeuCau, phanHoi) {
  try {
    const maCongViec = yeuCau.params.ma;
    const congViec = await khoDuLieu.layCongViecTheoMa(maCongViec);
    if (!congViec) {
      return phanHoi.status(404).json({ loi: 'Không tìm thấy công việc.' });
    }
    if (!yeuCau.file) {
      return phanHoi.status(400).json({ loi: 'Vui lòng chọn tệp tài liệu cần tải lên.' });
    }

    const nguoiDung = await layNguoiDungTuYeuCau(yeuCau);
    const tenGoc = Buffer.from(yeuCau.file.originalname, 'latin1').toString('utf8');

    const tepMoi = {
      ma_tep: taoMaNgauNhien('tep'),
      ma_cong_viec: maCongViec,
      ten_tep: tenGoc,
      duong_dan_tep: `/tep_tai_len/${yeuCau.file.filename}`,
      kich_thuoc: yeuCau.file.size,
      loai_tep: yeuCau.file.mimetype || 'application/octet-stream',
      ma_nguoi_tai_len: nguoiDung ? nguoiDung.ma_nguoi_dung : null,
      ngay_tai_len: new Date().toISOString().replace('T', ' ').slice(0, 19)
    };

    await khoDuLieu.themTepDinhKem(tepMoi);
    const congViecCapNhat = await khoDuLieu.layCongViecTheoMa(maCongViec);

    return phanHoi.status(201).json({
      thong_bao: 'Tải lên tệp đính kèm thành công.',
      tep_dinh_kem: tepMoi,
      cong_viec: congViecCapNhat
    });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi tải lên tệp: ' + loi.message });
  }
}

async function xoaTepDinhKem(yeuCau, phanHoi) {
  try {
    const maCongViec = yeuCau.params.ma;
    const maTep = yeuCau.params.maTep;
    const tep = await khoDuLieu.layTepDinhKemTheoMa(maTep);

    if (tep && tep.duong_dan_tep && tep.duong_dan_tep.startsWith('/tep_tai_len/')) {
      const duongDanVatLy = path.join(THU_MUC_TAI_LEN, path.basename(tep.duong_dan_tep));
      if (fs.existsSync(duongDanVatLy)) {
        fs.unlinkSync(duongDanVatLy);
      }
    }

    await khoDuLieu.xoaTepDinhKem(maTep);
    const congViecCapNhat = await khoDuLieu.layCongViecTheoMa(maCongViec);
    return phanHoi.json({ thong_bao: 'Đã xóa tệp đính kèm.', cong_viec: congViecCapNhat });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi xóa tệp: ' + loi.message });
  }
}

async function themBinhLuan(yeuCau, phanHoi) {
  try {
    const maCongViec = yeuCau.params.ma;
    const { noi_dung } = yeuCau.body || {};
    if (!noi_dung || !noi_dung.trim()) {
      return phanHoi.status(400).json({ loi: 'Nội dung bình luận không được để trống.' });
    }

    const congViec = await khoDuLieu.layCongViecTheoMa(maCongViec);
    if (!congViec) {
      return phanHoi.status(404).json({ loi: 'Không tìm thấy công việc.' });
    }

    const nguoiDung = await layNguoiDungTuYeuCau(yeuCau);
    const dsNd = await khoDuLieu.layTatCaNguoiDung();
    const maNguoiDung = nguoiDung ? nguoiDung.ma_nguoi_dung : (dsNd[0] ? dsNd[0].ma_nguoi_dung : 'nd_quantri');

    const binhLuanMoi = {
      ma_binh_luan: taoMaNgauNhien('bl'),
      ma_cong_viec: maCongViec,
      ma_nguoi_dung: maNguoiDung,
      noi_dung: noi_dung.trim(),
      ngay_tao: new Date().toISOString().replace('T', ' ').slice(0, 19)
    };

    await khoDuLieu.themBinhLuan(binhLuanMoi);
    const congViecCapNhat = await khoDuLieu.layCongViecTheoMa(maCongViec);

    return phanHoi.status(201).json({
      thong_bao: 'Đã gửi bình luận.',
      cong_viec: congViecCapNhat
    });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi gửi bình luận: ' + loi.message });
  }
}

module.exports = {
  boTaiLenTep,
  layCongViecTheoDuAn,
  taoCongViec,
  capNhatCongViec,
  doiTrangThaiCongViec,
  xoaCongViec,
  taiLenTepDinhKem,
  xoaTepDinhKem,
  themBinhLuan
};
