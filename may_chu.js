require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const khoDuLieu = require('./cau_hinh/ket_noi_csdl');
const xuLyTaiKhoan = require('./dieu_khien/xu_ly_tai_khoan');
const xuLyDuAn = require('./dieu_khien/xu_ly_du_an');
const xuLyCongViec = require('./dieu_khien/xu_ly_cong_viec');
const xuLyThongKe = require('./dieu_khien/xu_ly_thong_ke');

const ungDung = express();
const CONG = Number(process.env.PORT || process.env.CONG_MAY_CHU || 3000);

ungDung.use(cors());
ungDung.use(express.json({ limit: '10mb' }));
ungDung.use(express.urlencoded({ extended: true }));

// Phục vụ tệp tĩnh cho giao diện, tệp đính kèm và tệp SQL mẫu
ungDung.use(express.static(path.join(__dirname, 'giao_dien')));
ungDung.use('/tep_tai_len', express.static(path.join(__dirname, 'tep_tai_len')));
ungDung.use('/co_so_du_lieu', express.static(path.join(__dirname, 'co_so_du_lieu')));

// ============================================================================
// 1. TRẠNG THÁI HỆ THỐNG & CƠ SỞ DỮ LIỆU
// ============================================================================
ungDung.get('/api/trang-thai-he-thong', (yeuCau, phanHoi) => {
  phanHoi.json(khoDuLieu.layTrangThaiKetNoi());
});

// ============================================================================
// 2. ĐỊNH TUYẾN TÀI KHOẢN & NGƯỜI DÙNG
// ============================================================================
ungDung.post('/api/tai-khoan/dang-ky', xuLyTaiKhoan.dangKy);
ungDung.post('/api/tai-khoan/dang-nhap', xuLyTaiKhoan.dangNhap);
ungDung.get('/api/tai-khoan/hien-tai', xuLyTaiKhoan.layThongTinHienTai);
ungDung.post('/api/tai-khoan/dang-xuat', xuLyTaiKhoan.dangXuat);
ungDung.get('/api/nguoi-dung', xuLyTaiKhoan.layDanhSachNguoiDung);

// ============================================================================
// 3. ĐỊNH TUYẾN QUẢN LÝ DỰ ÁN & THÀNH VIÊN NHÓM
// ============================================================================
ungDung.get('/api/du-an', xuLyDuAn.layDanhSachDuAn);
ungDung.post('/api/du-an', xuLyDuAn.taoDuAn);
ungDung.put('/api/du-an/:ma', xuLyDuAn.capNhatDuAn);
ungDung.delete('/api/du-an/:ma', xuLyDuAn.xoaDuAn);
ungDung.post('/api/du-an/:ma/thanh-vien', xuLyDuAn.themThanhVien);
ungDung.delete('/api/du-an/:ma/thanh-vien/:maNguoiDung', xuLyDuAn.xoaThanhVien);

// ============================================================================
// 4. ĐỊNH TUYẾN BẢNG KANBAN, CÔNG VIỆC, ĐÍNH KÈM & BÌNH LUẬN
// ============================================================================
ungDung.get('/api/du-an/:ma/cong-viec', xuLyCongViec.layCongViecTheoDuAn);
ungDung.post('/api/cong-viec', xuLyCongViec.taoCongViec);
ungDung.put('/api/cong-viec/:ma', xuLyCongViec.capNhatCongViec);
ungDung.patch('/api/cong-viec/:ma/trang-thai', xuLyCongViec.doiTrangThaiCongViec);
ungDung.delete('/api/cong-viec/:ma', xuLyCongViec.xoaCongViec);
ungDung.post(
  '/api/cong-viec/:ma/tep-dinh-kem',
  xuLyCongViec.boTaiLenTep.single('tep'),
  xuLyCongViec.taiLenTepDinhKem
);
ungDung.delete('/api/cong-viec/:ma/tep-dinh-kem/:maTep', xuLyCongViec.xoaTepDinhKem);
ungDung.post('/api/cong-viec/:ma/binh-luan', xuLyCongViec.themBinhLuan);

// ============================================================================
// 5. ĐỊNH TUYẾN THỐNG KÊ & BÁO CÁO TIẾN ĐỘ
// ============================================================================
ungDung.get('/api/du-an/:ma/thong-ke', xuLyThongKe.layThongKeDuAn);

// Trả về trang chủ mặc định
ungDung.get('*', (yeuCau, phanHoi) => {
  phanHoi.sendFile(path.join(__dirname, 'giao_dien', 'trang_chu.html'));
});

// Bộ xử lý lỗi chung (bao gồm lỗi tải tệp vượt quá dung lượng)
ungDung.use((loi, yeuCau, phanHoi, tiepTheo) => {
  console.error('[Lỗi hệ thống]:', loi);
  phanHoi.status(500).json({ loi: loi.message || 'Lỗi máy chủ nội bộ.' });
});

async function khoiChayMayChu() {
  const trangThaiCsdl = await khoDuLieu.khoiTaoCsdl();

  ungDung.listen(CONG, () => {
    console.log('==================================================================');
    console.log(`🚀 HỆ THỐNG TASKFLOW KANBAN ĐANG CHẠY TẠI: http://localhost:${CONG}`);
    console.log(`🗄️  Cơ sở dữ liệu : ${trangThaiCsdl.thongBaoKetNoi}`);
    console.log('🔑 Tài khoản Demo : dung@taskflow.vn / Mật khẩu: 123456');
    console.log('==================================================================');
  });
}

khoiChayMayChu();
