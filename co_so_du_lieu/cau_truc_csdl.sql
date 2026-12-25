-- ============================================================================
-- HỆ THỐNG QUẢN LÝ CÔNG VIỆC VÀ THEO DÕI TIẾN ĐỘ DỰ ÁN KANBAN (TASKFLOW)
-- CƠ SỞ DỮ LIỆU MYSQL / MARIADB (TƯƠNG THÍCH XAMPP PHPMYADMIN)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS taskflow_csdl
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE taskflow_csdl;

-- 1. Bảng Người dùng (Quản lý tài khoản & phân quyền)
CREATE TABLE IF NOT EXISTS nguoi_dung (
    ma_nguoi_dung VARCHAR(50) PRIMARY KEY,
    ho_ten VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mat_khau_bam VARCHAR(255) NOT NULL,
    mau_anh_dai_dien VARCHAR(20) DEFAULT '#4f46e5',
    vai_tro VARCHAR(60) DEFAULT 'Thành viên',
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Bảng Dự án
CREATE TABLE IF NOT EXISTS du_an (
    ma_du_an VARCHAR(50) PRIMARY KEY,
    ten_du_an VARCHAR(180) NOT NULL,
    ma_ky_hieu VARCHAR(25) NOT NULL,
    mo_ta TEXT,
    ma_chu_so_huu VARCHAR(50) NOT NULL,
    ngay_bat_dau VARCHAR(20),
    ngay_ket_thuc VARCHAR(20),
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_du_an_chu_so_huu FOREIGN KEY (ma_chu_so_huu)
        REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Bảng Thành viên Dự án (Quan hệ N-N giữa Dự án và Người dùng)
CREATE TABLE IF NOT EXISTS thanh_vien_du_an (
    ma_du_an VARCHAR(50) NOT NULL,
    ma_nguoi_dung VARCHAR(50) NOT NULL,
    vai_tro_trong_du_an VARCHAR(80) DEFAULT 'Lập trình viên',
    ngay_tham_gia VARCHAR(20),
    PRIMARY KEY (ma_du_an, ma_nguoi_dung),
    CONSTRAINT fk_tv_du_an FOREIGN KEY (ma_du_an)
        REFERENCES du_an(ma_du_an) ON DELETE CASCADE,
    CONSTRAINT fk_tv_nguoi_dung FOREIGN KEY (ma_nguoi_dung)
        REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bảng Công việc (Thẻ trên Bảng Kanban)
CREATE TABLE IF NOT EXISTS cong_viec (
    ma_cong_viec VARCHAR(50) PRIMARY KEY,
    ma_du_an VARCHAR(50) NOT NULL,
    tieu_de VARCHAR(255) NOT NULL,
    mo_ta TEXT,
    trang_thai VARCHAR(30) NOT NULL DEFAULT 'can_lam',      -- can_lam | dang_thuc_hien | hoan_thanh
    do_uu_tien VARCHAR(30) NOT NULL DEFAULT 'trung_binh',   -- thap | trung_binh | cao | khan_cap
    ma_nguoi_phu_trach VARCHAR(50) NULL,
    han_chot VARCHAR(20) NULL,
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    ngay_cap_nhat DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_cv_du_an FOREIGN KEY (ma_du_an)
        REFERENCES du_an(ma_du_an) ON DELETE CASCADE,
    CONSTRAINT fk_cv_nguoi_phu_trach FOREIGN KEY (ma_nguoi_phu_trach)
        REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bảng Tệp đính kèm của Công việc
CREATE TABLE IF NOT EXISTS tep_dinh_kem (
    ma_tep VARCHAR(50) PRIMARY KEY,
    ma_cong_viec VARCHAR(50) NOT NULL,
    ten_tep VARCHAR(255) NOT NULL,
    duong_dan_tep VARCHAR(500) NOT NULL,
    kich_thuoc INT DEFAULT 0,
    loai_tep VARCHAR(120),
    ma_nguoi_tai_len VARCHAR(50) NULL,
    ngay_tai_len DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tep_cong_viec FOREIGN KEY (ma_cong_viec)
        REFERENCES cong_viec(ma_cong_viec) ON DELETE CASCADE,
    CONSTRAINT fk_tep_nguoi_tai FOREIGN KEY (ma_nguoi_tai_len)
        REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Bảng Bình luận & Trao đổi tiến độ công việc
CREATE TABLE IF NOT EXISTS binh_luan (
    ma_binh_luan VARCHAR(50) PRIMARY KEY,
    ma_cong_viec VARCHAR(50) NOT NULL,
    ma_nguoi_dung VARCHAR(50) NOT NULL,
    noi_dung TEXT NOT NULL,
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bl_cong_viec FOREIGN KEY (ma_cong_viec)
        REFERENCES cong_viec(ma_cong_viec) ON DELETE CASCADE,
    CONSTRAINT fk_bl_nguoi_dung FOREIGN KEY (ma_nguoi_dung)
        REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
