const khoDuLieu = require('../cau_hinh/ket_noi_csdl');
const { bamMatKhau, taoMaNgauNhien } = require('../co_so_du_lieu/du_lieu_mau');

async function layNguoiDungTuYeuCau(yeuCau) {
  const tieuDeXacThuc = yeuCau.headers['authorization'] || '';
  const maPhien = tieuDeXacThuc.startsWith('Bearer ') ? tieuDeXacThuc.slice(7).trim() : null;
  if (!maPhien) return null;
  return khoDuLieu.layNguoiDungTheoPhien(maPhien);
}

async function dangKy(yeuCau, phanHoi) {
  try {
    const { ho_ten, email, mat_khau, vai_tro } = yeuCau.body || {};

    if (!ho_ten || !ho_ten.trim() || !email || !email.trim() || !mat_khau) {
      return phanHoi.status(400).json({ loi: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu.' });
    }
    if (String(mat_khau).length < 6) {
      return phanHoi.status(400).json({ loi: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    const emailChuan = email.trim().toLowerCase();
    const daTonTai = await khoDuLieu.timNguoiDungTheoEmail(emailChuan);
    if (daTonTai) {
      return phanHoi.status(400).json({ loi: 'Email này đã được đăng ký trong hệ thống.' });
    }

    const danhSachMau = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6'];
    const tatCa = await khoDuLieu.layTatCaNguoiDung();

    const nguoiDungMoi = {
      ma_nguoi_dung: taoMaNgauNhien('nd'),
      ho_ten: ho_ten.trim(),
      email: emailChuan,
      mat_khau_bam: bamMatKhau(mat_khau),
      mau_anh_dai_dien: danhSachMau[tatCa.length % danhSachMau.length],
      vai_tro: (vai_tro || 'Thành viên').trim(),
      ngay_tao: new Date().toISOString().replace('T', ' ').slice(0, 19)
    };

    const nguoiDungAnToan = await khoDuLieu.themNguoiDung(nguoiDungMoi);

    // Tự động thêm tài khoản mới vào dự án đầu tiên để trải nghiệm ngay
    const dsDuAn = await khoDuLieu.layTatCaDuAn();
    if (dsDuAn.length > 0) {
      await khoDuLieu.themHoacCapNhatThanhVien(
        dsDuAn[0].ma_du_an,
        nguoiDungAnToan.ma_nguoi_dung,
        nguoiDungAnToan.vai_tro
      );
    }

    const maPhien = taoMaNgauNhien('phien');
    await khoDuLieu.luuPhienDangNhap(maPhien, nguoiDungAnToan.ma_nguoi_dung);

    return phanHoi.status(201).json({
      thong_bao: 'Đăng ký tài khoản thành công.',
      ma_phien: maPhien,
      nguoi_dung: nguoiDungAnToan
    });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi đăng ký tài khoản: ' + loi.message });
  }
}

async function dangNhap(yeuCau, phanHoi) {
  try {
    const { email, mat_khau } = yeuCau.body || {};
    if (!email || !mat_khau) {
      return phanHoi.status(400).json({ loi: 'Vui lòng nhập đầy đủ email và mật khẩu.' });
    }

    const nguoiDung = await khoDuLieu.timNguoiDungTheoEmail(email);
    if (!nguoiDung || nguoiDung.mat_khau_bam !== bamMatKhau(mat_khau)) {
      return phanHoi.status(401).json({ loi: 'Email hoặc mật khẩu không chính xác.' });
    }

    const maPhien = taoMaNgauNhien('phien');
    await khoDuLieu.luuPhienDangNhap(maPhien, nguoiDung.ma_nguoi_dung);

    return phanHoi.json({
      thong_bao: 'Đăng nhập thành công.',
      ma_phien: maPhien,
      nguoi_dung: khoDuLieu.anMatKhau(nguoiDung)
    });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi đăng nhập: ' + loi.message });
  }
}

async function layThongTinHienTai(yeuCau, phanHoi) {
  try {
    const nguoiDung = await layNguoiDungTuYeuCau(yeuCau);
    if (!nguoiDung) {
      return phanHoi.status(401).json({ loi: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
    }
    return phanHoi.json({ nguoi_dung: nguoiDung });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi xác thực phiên: ' + loi.message });
  }
}

async function dangXuat(yeuCau, phanHoi) {
  try {
    const tieuDe = yeuCau.headers['authorization'] || '';
    const maPhien = tieuDe.startsWith('Bearer ') ? tieuDe.slice(7).trim() : null;
    if (maPhien) await khoDuLieu.xoaPhienDangNhap(maPhien);
    return phanHoi.json({ thong_bao: 'Đã đăng xuất thành công.' });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: loi.message });
  }
}

async function layDanhSachNguoiDung(yeuCau, phanHoi) {
  try {
    const danhSach = await khoDuLieu.layTatCaNguoiDung();
    return phanHoi.json({ nguoi_dung: danhSach });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Không thể tải danh sách người dùng: ' + loi.message });
  }
}

module.exports = {
  layNguoiDungTuYeuCau,
  dangKy,
  dangNhap,
  layThongTinHienTai,
  dangXuat,
  layDanhSachNguoiDung
};
