const crypto = require('crypto');

function bamMatKhau(matKhau) {
  return crypto.createHash('sha256').update(String(matKhau) + '_muoi_bao_mat_taskflow').digest('hex');
}

function taoMaNgauNhien(tienTo = 'ma') {
  return `${tienTo}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

function layDuLieuMauBanDau() {
  const nguoi_dung = [
    {
      ma_nguoi_dung: 'nd_quantri',
      ho_ten: 'Nguyễn Chí Dũng (Nhóm trưởng)',
      email: 'dung@taskflow.vn',
      mat_khau_bam: bamMatKhau('123456'),
      mau_anh_dai_dien: '#4f46e5',
      vai_tro: 'Quản lý dự án',
      ngay_tao: '2026-10-27 08:00:00'
    },
    {
      ma_nguoi_dung: 'nd_frontend',
      ho_ten: 'Trần Minh Anh (Frontend)',
      email: 'anh@taskflow.vn',
      mat_khau_bam: bamMatKhau('123456'),
      mau_anh_dai_dien: '#0ea5e9',
      vai_tro: 'Lập trình Frontend',
      ngay_tao: '2026-10-27 08:10:00'
    },
    {
      ma_nguoi_dung: 'nd_backend',
      ho_ten: 'Lê Hoàng Nam (Backend)',
      email: 'nam@taskflow.vn',
      mat_khau_bam: bamMatKhau('123456'),
      mau_anh_dai_dien: '#10b981',
      vai_tro: 'Lập trình Backend',
      ngay_tao: '2026-10-27 08:15:00'
    },
    {
      ma_nguoi_dung: 'nd_kiemthu',
      ho_ten: 'Phạm Thảo Vy (Kiểm thử QA)',
      email: 'vy@taskflow.vn',
      mat_khau_bam: bamMatKhau('123456'),
      mau_anh_dai_dien: '#f59e0b',
      vai_tro: 'Kiểm thử QA',
      ngay_tao: '2026-10-27 08:20:00'
    }
  ];

  const du_an = [
    {
      ma_du_an: 'da_taskflow',
      ten_du_an: 'Hệ thống Quản lý Công việc Kanban (TaskFlow - ĐA2)',
      ma_ky_hieu: 'TF-DA2',
      mo_ta: 'Xây dựng hệ thống web quản lý công việc và theo dõi tiến độ dự án theo mô hình Kanban, hỗ trợ kéo thả thẻ công việc, phân công thành viên, đính kèm tài liệu và thống kê tiến độ nhóm.',
      ma_chu_so_huu: 'nd_quantri',
      ngay_bat_dau: '2026-10-27',
      ngay_ket_thuc: '2026-12-26',
      ngay_tao: '2026-10-27 09:00:00'
    },
    {
      ma_du_an: 'da_website_banhang',
      ten_du_an: 'Cổng Thông tin & Quản lý Sinh viên Khoa CNTT',
      ma_ky_hieu: 'CNTT-WEB',
      mo_ta: 'Phát triển hệ thống quản lý lịch thực hành, nộp bài tập và thông báo học vụ cho sinh viên.',
      ma_chu_so_huu: 'nd_quantri',
      ngay_bat_dau: '2026-11-01',
      ngay_ket_thuc: '2026-12-30',
      ngay_tao: '2026-11-01 09:00:00'
    }
  ];

  const thanh_vien_du_an = [
    { ma_du_an: 'da_taskflow', ma_nguoi_dung: 'nd_quantri', vai_tro_trong_du_an: 'Quản lý dự án', ngay_tham_gia: '2026-10-27' },
    { ma_du_an: 'da_taskflow', ma_nguoi_dung: 'nd_frontend', vai_tro_trong_du_an: 'Lập trình Frontend', ngay_tham_gia: '2026-10-27' },
    { ma_du_an: 'da_taskflow', ma_nguoi_dung: 'nd_backend', vai_tro_trong_du_an: 'Lập trình Backend', ngay_tham_gia: '2026-10-27' },
    { ma_du_an: 'da_taskflow', ma_nguoi_dung: 'nd_kiemthu', vai_tro_trong_du_an: 'Kiểm thử QA', ngay_tham_gia: '2026-10-27' },
    { ma_du_an: 'da_website_banhang', ma_nguoi_dung: 'nd_quantri', vai_tro_trong_du_an: 'Quản lý dự án', ngay_tham_gia: '2026-11-01' },
    { ma_du_an: 'da_website_banhang', ma_nguoi_dung: 'nd_frontend', vai_tro_trong_du_an: 'Thiết kế UI/UX', ngay_tham_gia: '2026-11-01' }
  ];

  const cong_viec = [
    {
      ma_cong_viec: 'cv_01',
      ma_du_an: 'da_taskflow',
      tieu_de: 'Khảo sát nghiệp vụ & Thiết kế CSDL MySQL 6 bảng (Mốc 14/11)',
      mo_ta: 'Xác định các tác nhân, phác thảo sơ đồ Use Case tổng quát và thiết kế 6 bảng CSDL MySQL: người dùng, dự án, thành viên dự án, công việc, tệp đính kèm và bình luận.',
      trang_thai: 'hoan_thanh',
      do_uu_tien: 'cao',
      ma_nguoi_phu_trach: 'nd_quantri',
      han_chot: '2026-11-14',
      ngay_tao: '2026-10-28 08:00:00',
      ngay_cap_nhat: '2026-11-13 15:00:00'
    },
    {
      ma_cong_viec: 'cv_02',
      ma_du_an: 'da_taskflow',
      tieu_de: 'Lập trình Đăng ký, Đăng nhập & Quản lý thành viên nhóm (Mốc 28/11)',
      mo_ta: 'Hoàn thiện API xác thực người dùng, mã hóa mật khẩu SHA-256, thêm/xóa thành viên nhóm và phân vai trò trong từng dự án.',
      trang_thai: 'hoan_thanh',
      do_uu_tien: 'cao',
      ma_nguoi_phu_trach: 'nd_backend',
      han_chot: '2026-11-28',
      ngay_tao: '2026-11-15 08:30:00',
      ngay_cap_nhat: '2026-11-26 17:00:00'
    },
    {
      ma_cong_viec: 'cv_03',
      ma_du_an: 'da_taskflow',
      tieu_de: 'Xây dựng Bảng Kanban kéo thả 3 cột & Bộ lọc tìm kiếm (Mốc 28/11)',
      mo_ta: 'Thiết kế giao diện bảng Kanban 3 cột (Cần làm, Đang thực hiện, Hoàn thành), hỗ trợ kéo thả thẻ công việc bằng HTML5 Drag & Drop API và tìm kiếm theo độ ưu tiên, thành viên.',
      trang_thai: 'hoan_thanh',
      do_uu_tien: 'khan_cap',
      ma_nguoi_phu_trach: 'nd_frontend',
      han_chot: '2026-11-28',
      ngay_tao: '2026-11-16 09:00:00',
      ngay_cap_nhat: '2026-11-27 16:30:00'
    },
    {
      ma_cong_viec: 'cv_04',
      ma_du_an: 'da_taskflow',
      tieu_de: 'Xây dựng Chi tiết công việc, Đính kèm tệp & Bình luận (Mốc 12/12)',
      mo_ta: 'Hoàn thiện cửa sổ chi tiết thẻ công việc cho phép cập nhật mô tả, hạn chót, độ ưu tiên, tải lên/xóa tệp đính kèm thực tế và gửi bình luận trao đổi.',
      trang_thai: 'dang_thuc_hien',
      do_uu_tien: 'khan_cap',
      ma_nguoi_phu_trach: 'nd_backend',
      han_chot: '2026-12-12',
      ngay_tao: '2026-12-01 08:00:00',
      ngay_cap_nhat: '2026-12-12 10:00:00'
    },
    {
      ma_cong_viec: 'cv_05',
      ma_du_an: 'da_taskflow',
      tieu_de: 'Hoàn thiện Trang Thống kê & Báo cáo tiến độ dự án (Mốc 12/12)',
      mo_ta: 'Tính toán tỷ lệ hoàn thành dự án (%), biểu đồ phân bổ công việc theo trạng thái và độ ưu tiên, cảnh báo công việc trễ hạn và bảng hiệu suất từng thành viên.',
      trang_thai: 'dang_thuc_hien',
      do_uu_tien: 'cao',
      ma_nguoi_phu_trach: 'nd_frontend',
      han_chot: '2026-12-25',
      ngay_tao: '2026-12-05 09:00:00',
      ngay_cap_nhat: '2026-12-20 14:00:00'
    },
    {
      ma_cong_viec: 'cv_06',
      ma_du_an: 'da_taskflow',
      tieu_de: 'Kiểm thử toàn diện, Đóng gói mã nguồn & Hoàn thiện Báo cáo ĐA2 (Mốc 26/12)',
      mo_ta: 'Kiểm thử tích hợp toàn bộ luồng nghiệp vụ, bắt lỗi dữ liệu đầu vào, tối ưu giao diện responsive và chuẩn bị slide bảo vệ Đồ án 2.',
      trang_thai: 'can_lam',
      do_uu_tien: 'trung_binh',
      ma_nguoi_phu_trach: 'nd_kiemthu',
      han_chot: '2026-12-26',
      ngay_tao: '2026-12-13 08:00:00',
      ngay_cap_nhat: '2026-12-13 08:00:00'
    },
    {
      ma_cong_viec: 'cv_07',
      ma_du_an: 'da_website_banhang',
      tieu_de: 'Thiết kế giao diện trang chủ tra cứu lịch thực hành',
      mo_ta: 'Xây dựng bố cục hiển thị lịch học theo tuần và bộ lọc theo lớp học phần.',
      trang_thai: 'can_lam',
      do_uu_tien: 'thap',
      ma_nguoi_phu_trach: 'nd_frontend',
      han_chot: '2026-12-29',
      ngay_tao: '2026-12-10 08:00:00',
      ngay_cap_nhat: '2026-12-10 08:00:00'
    }
  ];

  const tep_dinh_kem = [
    {
      ma_tep: 'tep_01',
      ma_cong_viec: 'cv_01',
      ten_tep: 'cau_truc_csdl_taskflow.sql',
      duong_dan_tep: '/co_so_du_lieu/cau_truc_csdl.sql',
      kich_thuoc: 3650,
      loai_tep: 'application/sql',
      ma_nguoi_tai_len: 'nd_quantri',
      ngay_tai_len: '2026-11-12 10:15:00'
    }
  ];

  const binh_luan = [
    {
      ma_binh_luan: 'bl_01',
      ma_cong_viec: 'cv_01',
      ma_nguoi_dung: 'nd_quantri',
      noi_dung: 'Đã hoàn thiện thiết kế 6 bảng chuẩn hóa 3NF và kiểm tra khóa ngoại trên MySQL XAMPP.',
      ngay_tao: '2026-11-13 14:30:00'
    },
    {
      ma_binh_luan: 'bl_02',
      ma_cong_viec: 'cv_04',
      ma_nguoi_dung: 'nd_backend',
      noi_dung: 'Đã tích hợp thư viện Multer để lưu trực tiếp tệp đính kèm vào thư mục tep_tai_len.',
      ngay_tao: '2026-12-11 16:45:00'
    }
  ];

  return {
    nguoi_dung,
    du_an,
    thanh_vien_du_an,
    cong_viec,
    tep_dinh_kem,
    binh_luan,
    phien_dang_nhap: {}
  };
}

module.exports = {
  bamMatKhau,
  taoMaNgauNhien,
  layDuLieuMauBanDau
};
