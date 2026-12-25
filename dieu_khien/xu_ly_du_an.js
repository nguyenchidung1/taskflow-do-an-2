const khoDuLieu = require('../cau_hinh/ket_noi_csdl');
const { taoMaNgauNhien } = require('../co_so_du_lieu/du_lieu_mau');
const { layNguoiDungTuYeuCau } = require('./xu_ly_tai_khoan');

async function layDanhSachDuAn(yeuCau, phanHoi) {
  try {
    const danhSach = await khoDuLieu.layTatCaDuAn();
    return phanHoi.json({ du_an: danhSach });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Không thể tải danh sách dự án: ' + loi.message });
  }
}

async function taoDuAn(yeuCau, phanHoi) {
  try {
    const { ten_du_an, ma_ky_hieu, mo_ta, ngay_bat_dau, ngay_ket_thuc } = yeuCau.body || {};
    if (!ten_du_an || !ten_du_an.trim()) {
      return phanHoi.status(400).json({ loi: 'Tên dự án không được để trống.' });
    }

    const nguoiDungHienTai = await layNguoiDungTuYeuCau(yeuCau);
    const dsNguoiDung = await khoDuLieu.layTatCaNguoiDung();
    const maChuSoHuu = nguoiDungHienTai
      ? nguoiDungHienTai.ma_nguoi_dung
      : (dsNguoiDung[0] ? dsNguoiDung[0].ma_nguoi_dung : 'nd_quantri');

    const homNay = new Date().toISOString().slice(0, 10);
    const duAnMoi = {
      ma_du_an: taoMaNgauNhien('da'),
      ten_du_an: ten_du_an.trim(),
      ma_ky_hieu: (ma_ky_hieu && ma_ky_hieu.trim() ? ma_ky_hieu.trim() : ten_du_an.trim().slice(0, 5)).toUpperCase(),
      mo_ta: (mo_ta || '').trim(),
      ma_chu_so_huu: maChuSoHuu,
      ngay_bat_dau: ngay_bat_dau || homNay,
      ngay_ket_thuc: ngay_ket_thuc || '2026-12-26',
      ngay_tao: new Date().toISOString().replace('T', ' ').slice(0, 19)
    };

    const ketQua = await khoDuLieu.themDuAn(duAnMoi);
    return phanHoi.status(201).json({ thong_bao: 'Tạo dự án mới thành công.', du_an: ketQua });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi tạo dự án: ' + loi.message });
  }
}

async function capNhatDuAn(yeuCau, phanHoi) {
  try {
    const maDuAn = yeuCau.params.ma;
    const hienTai = await khoDuLieu.layDuAnTheoMa(maDuAn);
    if (!hienTai) {
      return phanHoi.status(404).json({ loi: 'Không tìm thấy dự án.' });
    }

    const { ten_du_an, ma_ky_hieu, mo_ta, ngay_bat_dau, ngay_ket_thuc } = yeuCau.body || {};
    if (!ten_du_an || !ten_du_an.trim()) {
      return phanHoi.status(400).json({ loi: 'Tên dự án không được để trống.' });
    }

    const daCapNhat = await khoDuLieu.capNhatDuAn(maDuAn, {
      ten_du_an: ten_du_an.trim(),
      ma_ky_hieu: (ma_ky_hieu || hienTai.ma_ky_hieu).trim().toUpperCase(),
      mo_ta: mo_ta !== undefined ? mo_ta.trim() : hienTai.mo_ta,
      ngay_bat_dau: ngay_bat_dau || hienTai.ngay_bat_dau,
      ngay_ket_thuc: ngay_ket_thuc || hienTai.ngay_ket_thuc
    });

    return phanHoi.json({ thong_bao: 'Đã cập nhật dự án.', du_an: daCapNhat });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi cập nhật dự án: ' + loi.message });
  }
}

async function xoaDuAn(yeuCau, phanHoi) {
  try {
    const maDuAn = yeuCau.params.ma;
    const daXoa = await khoDuLieu.xoaDuAn(maDuAn);
    if (!daXoa) {
      return phanHoi.status(404).json({ loi: 'Không tìm thấy dự án để xóa.' });
    }
    return phanHoi.json({ thong_bao: 'Đã xóa dự án thành công.', da_xoa: true });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi xóa dự án: ' + loi.message });
  }
}

async function themThanhVien(yeuCau, phanHoi) {
  try {
    const maDuAn = yeuCau.params.ma;
    const { ma_nguoi_dung, vai_tro_trong_du_an } = yeuCau.body || {};
    if (!ma_nguoi_dung) {
      return phanHoi.status(400).json({ loi: 'Vui lòng chọn thành viên cần thêm.' });
    }

    const duAn = await khoDuLieu.layDuAnTheoMa(maDuAn);
    if (!duAn) {
      return phanHoi.status(404).json({ loi: 'Không tìm thấy dự án.' });
    }

    const ketQua = await khoDuLieu.themHoacCapNhatThanhVien(
      maDuAn,
      ma_nguoi_dung,
      (vai_tro_trong_du_an || 'Lập trình viên').trim()
    );
    return phanHoi.json({ thong_bao: 'Đã cập nhật thành viên dự án.', du_an: ketQua });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi thêm thành viên: ' + loi.message });
  }
}

async function xoaThanhVien(yeuCau, phanHoi) {
  try {
    const maDuAn = yeuCau.params.ma;
    const maNguoiDung = yeuCau.params.maNguoiDung;
    const ketQua = await khoDuLieu.xoaThanhVienKhoiDuAn(maDuAn, maNguoiDung);
    return phanHoi.json({ thong_bao: 'Đã xóa thành viên khỏi dự án.', du_an: ketQua });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi xóa thành viên: ' + loi.message });
  }
}

module.exports = {
  layDanhSachDuAn,
  taoDuAn,
  capNhatDuAn,
  xoaDuAn,
  themThanhVien,
  xoaThanhVien
};
