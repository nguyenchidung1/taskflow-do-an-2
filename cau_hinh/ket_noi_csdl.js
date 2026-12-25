const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { layDuLieuMauBanDau } = require('../co_so_du_lieu/du_lieu_mau');

const DUONG_DAN_SQL = path.join(__dirname, '..', 'co_so_du_lieu', 'cau_truc_csdl.sql');
const DUONG_DAN_JSON = path.join(__dirname, '..', 'co_so_du_lieu', 'du_lieu_du_phong.json');

let nhomKetNoiMysql = null;
let dungMysql = false;
let thongBaoKetNoi = 'Chưa khởi tạo';
const bangPhienBoNho = new Map();

function anMatKhau(nguoiDung) {
  if (!nguoiDung) return null;
  const { mat_khau_bam, ...thongTinAnToan } = nguoiDung;
  return thongTinAnToan;
}

function docTepJson() {
  if (!fs.existsSync(DUONG_DAN_JSON)) {
    const mau = layDuLieuMauBanDau();
    fs.writeFileSync(DUONG_DAN_JSON, JSON.stringify(mau, null, 2), 'utf8');
    return mau;
  }
  try {
    return JSON.parse(fs.readFileSync(DUONG_DAN_JSON, 'utf8'));
  } catch (loi) {
    const mau = layDuLieuMauBanDau();
    fs.writeFileSync(DUONG_DAN_JSON, JSON.stringify(mau, null, 2), 'utf8');
    return mau;
  }
}

function ghiTepJson(duLieu) {
  fs.writeFileSync(DUONG_DAN_JSON, JSON.stringify(duLieu, null, 2), 'utf8');
}

async function napDuLieuMauVaoMysql(ketNoi) {
  const [dong] = await ketNoi.query('SELECT COUNT(*) AS tong FROM nguoi_dung');
  if (dong[0].tong > 0) return;

  const mau = layDuLieuMauBanDau();

  for (const nd of mau.nguoi_dung) {
    await ketNoi.query(
      'INSERT IGNORE INTO nguoi_dung (ma_nguoi_dung, ho_ten, email, mat_khau_bam, mau_anh_dai_dien, vai_tro, ngay_tao) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nd.ma_nguoi_dung, nd.ho_ten, nd.email, nd.mat_khau_bam, nd.mau_anh_dai_dien, nd.vai_tro, nd.ngay_tao]
    );
  }

  for (const da of mau.du_an) {
    await ketNoi.query(
      'INSERT IGNORE INTO du_an (ma_du_an, ten_du_an, ma_ky_hieu, mo_ta, ma_chu_so_huu, ngay_bat_dau, ngay_ket_thuc, ngay_tao) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [da.ma_du_an, da.ten_du_an, da.ma_ky_hieu, da.mo_ta, da.ma_chu_so_huu, da.ngay_bat_dau, da.ngay_ket_thuc, da.ngay_tao]
    );
  }

  for (const tv of mau.thanh_vien_du_an) {
    await ketNoi.query(
      'INSERT IGNORE INTO thanh_vien_du_an (ma_du_an, ma_nguoi_dung, vai_tro_trong_du_an, ngay_tham_gia) VALUES (?, ?, ?, ?)',
      [tv.ma_du_an, tv.ma_nguoi_dung, tv.vai_tro_trong_du_an, tv.ngay_tham_gia]
    );
  }

  for (const cv of mau.cong_viec) {
    await ketNoi.query(
      'INSERT IGNORE INTO cong_viec (ma_cong_viec, ma_du_an, tieu_de, mo_ta, trang_thai, do_uu_tien, ma_nguoi_phu_trach, han_chot, ngay_tao, ngay_cap_nhat) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [cv.ma_cong_viec, cv.ma_du_an, cv.tieu_de, cv.mo_ta, cv.trang_thai, cv.do_uu_tien, cv.ma_nguoi_phu_trach, cv.han_chot, cv.ngay_tao, cv.ngay_cap_nhat]
    );
  }

  for (const tep of mau.tep_dinh_kem) {
    await ketNoi.query(
      'INSERT IGNORE INTO tep_dinh_kem (ma_tep, ma_cong_viec, ten_tep, duong_dan_tep, kich_thuoc, loai_tep, ma_nguoi_tai_len, ngay_tai_len) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [tep.ma_tep, tep.ma_cong_viec, tep.ten_tep, tep.duong_dan_tep, tep.kich_thuoc, tep.loai_tep, tep.ma_nguoi_tai_len, tep.ngay_tai_len]
    );
  }

  for (const bl of mau.binh_luan) {
    await ketNoi.query(
      'INSERT IGNORE INTO binh_luan (ma_binh_luan, ma_cong_viec, ma_nguoi_dung, noi_dung, ngay_tao) VALUES (?, ?, ?, ?, ?)',
      [bl.ma_binh_luan, bl.ma_cong_viec, bl.ma_nguoi_dung, bl.noi_dung, bl.ngay_tao]
    );
  }
}

async function khoiTaoCsdl() {
  const mayChu = (process.env.CSDL_MAY_CHU || 'localhost').trim();
  const cong = Number(process.env.CSDL_CONG || 3306);
  const taiKhoan = (process.env.CSDL_TAI_KHOAN || 'root').trim();
  const matKhau = process.env.CSDL_MAT_KHAU || '';
  const tenDb = (process.env.CSDL_TEN_DB || 'taskflow_csdl').trim();
  const laMayChuTuXa = mayChu !== 'localhost' && mayChu !== '127.0.0.1';
  const dungSsl = process.env.CSDL_SSL === 'true' || (laMayChuTuXa && process.env.CSDL_SSL !== 'false');

  const cauHinh = {
    host: mayChu,
    port: cong,
    user: taiKhoan,
    password: matKhau,
    multipleStatements: true,
    connectTimeout: 10000,
    ...(dungSsl ? { ssl: { rejectUnauthorized: false } } : {})
  };

  try {
    // Nếu là máy chủ cục bộ (XAMPP) thì tự tạo database nếu chưa có
    if (!laMayChuTuXa) {
      const ketNoiTam = await mysql.createConnection(cauHinh);
      await ketNoiTam.query(
        `CREATE DATABASE IF NOT EXISTS \`${tenDb}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await ketNoiTam.end();
    }

    nhomKetNoiMysql = mysql.createPool({
      ...cauHinh,
      database: tenDb,
      waitForConnections: true,
      connectionLimit: 10
    });

    // Tách và chạy các lệnh CREATE TABLE từ tệp cau_truc_csdl.sql (bỏ dòng CREATE DATABASE / USE cứng)
    const noiDungSql = fs.readFileSync(DUONG_DAN_SQL, 'utf8');
    const sqlTaoBang = noiDungSql
      .replace(/CREATE DATABASE[\s\S]*?;/gi, '')
      .replace(/USE\s+[^\s;]+;/gi, '')
      .trim();

    if (sqlTaoBang) {
      await nhomKetNoiMysql.query(sqlTaoBang);
    }

    await napDuLieuMauVaoMysql(nhomKetNoiMysql);
    dungMysql = true;
    thongBaoKetNoi = `MySQL (${mayChu}:${cong}/${tenDb})`;
  } catch (loi) {
    console.warn('[Cảnh báo kết nối MySQL]:', loi.message);
    dungMysql = false;
    docTepJson();
    thongBaoKetNoi = 'Tệp JSON cục bộ (Chưa bật MySQL)';
  }

  return { dungMysql, thongBaoKetNoi };
}

function layTrangThaiKetNoi() {
  return { dungMysql, thongBaoKetNoi };
}

// ============================================================================
// NGƯỜI DÙNG & PHIÊN ĐĂNG NHẬP
// ============================================================================
async function layTatCaNguoiDung() {
  if (dungMysql) {
    const [dong] = await nhomKetNoiMysql.query('SELECT * FROM nguoi_dung ORDER BY ngay_tao ASC');
    return dong.map(anMatKhau);
  }
  return docTepJson().nguoi_dung.map(anMatKhau);
}

async function timNguoiDungTheoEmail(email) {
  const emailChuan = String(email || '').trim().toLowerCase();
  if (dungMysql) {
    const [dong] = await nhomKetNoiMysql.query('SELECT * FROM nguoi_dung WHERE LOWER(email) = ? LIMIT 1', [emailChuan]);
    return dong[0] || null;
  }
  return docTepJson().nguoi_dung.find(nd => nd.email.toLowerCase() === emailChuan) || null;
}

async function timNguoiDungTheoMa(maNguoiDung) {
  if (!maNguoiDung) return null;
  if (dungMysql) {
    const [dong] = await nhomKetNoiMysql.query('SELECT * FROM nguoi_dung WHERE ma_nguoi_dung = ? LIMIT 1', [maNguoiDung]);
    return dong[0] || null;
  }
  return docTepJson().nguoi_dung.find(nd => nd.ma_nguoi_dung === maNguoiDung) || null;
}

async function themNguoiDung(nguoiDung) {
  if (dungMysql) {
    await nhomKetNoiMysql.query(
      'INSERT INTO nguoi_dung (ma_nguoi_dung, ho_ten, email, mat_khau_bam, mau_anh_dai_dien, vai_tro) VALUES (?, ?, ?, ?, ?, ?)',
      [nguoiDung.ma_nguoi_dung, nguoiDung.ho_ten, nguoiDung.email, nguoiDung.mat_khau_bam, nguoiDung.mau_anh_dai_dien, nguoiDung.vai_tro]
    );
    return anMatKhau(nguoiDung);
  }
  const duLieu = docTepJson();
  duLieu.nguoi_dung.push(nguoiDung);
  ghiTepJson(duLieu);
  return anMatKhau(nguoiDung);
}

async function luuPhienDangNhap(maPhien, maNguoiDung) {
  bangPhienBoNho.set(maPhien, maNguoiDung);
  if (!dungMysql) {
    const duLieu = docTepJson();
    duLieu.phien_dang_nhap = duLieu.phien_dang_nhap || {};
    duLieu.phien_dang_nhap[maPhien] = maNguoiDung;
    ghiTepJson(duLieu);
  }
}

async function layNguoiDungTheoPhien(maPhien) {
  if (!maPhien) return null;
  let maNguoiDung = bangPhienBoNho.get(maPhien);
  if (!maNguoiDung && !dungMysql) {
    const duLieu = docTepJson();
    maNguoiDung = duLieu.phien_dang_nhap ? duLieu.phien_dang_nhap[maPhien] : null;
  }
  if (!maNguoiDung) return null;
  const nd = await timNguoiDungTheoMa(maNguoiDung);
  return anMatKhau(nd);
}

async function xoaPhienDangNhap(maPhien) {
  bangPhienBoNho.delete(maPhien);
  if (!dungMysql) {
    const duLieu = docTepJson();
    if (duLieu.phien_dang_nhap && duLieu.phien_dang_nhap[maPhien]) {
      delete duLieu.phien_dang_nhap[maPhien];
      ghiTepJson(duLieu);
    }
  }
}

// ============================================================================
// DỰ ÁN & THÀNH VIÊN NHÓM
// ============================================================================
async function layTatCaDuAn() {
  if (dungMysql) {
    const [dsDuAn] = await nhomKetNoiMysql.query('SELECT * FROM du_an ORDER BY ngay_tao ASC');
    const [dsThanhVien] = await nhomKetNoiMysql.query(`
      SELECT tv.ma_du_an, tv.vai_tro_trong_du_an, tv.ngay_tham_gia,
             nd.ma_nguoi_dung, nd.ho_ten, nd.email, nd.mau_anh_dai_dien, nd.vai_tro
      FROM thanh_vien_du_an tv
      JOIN nguoi_dung nd ON tv.ma_nguoi_dung = nd.ma_nguoi_dung
    `);
    const [dsCongViec] = await nhomKetNoiMysql.query('SELECT ma_du_an, trang_thai FROM cong_viec');

    return dsDuAn.map(da => {
      const cvDuAn = dsCongViec.filter(c => c.ma_du_an === da.ma_du_an);
      const soHoanThanh = cvDuAn.filter(c => c.trang_thai === 'hoan_thanh').length;
      const danhSachThanhVien = dsThanhVien.filter(tv => tv.ma_du_an === da.ma_du_an);
      return {
        ...da,
        danh_sach_thanh_vien: danhSachThanhVien,
        tong_cong_viec: cvDuAn.length,
        so_hoan_thanh: soHoanThanh,
        phan_tram_hoan_thanh: cvDuAn.length ? Math.round((soHoanThanh / cvDuAn.length) * 100) : 0
      };
    });
  }

  const duLieu = docTepJson();
  return duLieu.du_an.map(da => {
    const cvDuAn = duLieu.cong_viec.filter(c => c.ma_du_an === da.ma_du_an);
    const soHoanThanh = cvDuAn.filter(c => c.trang_thai === 'hoan_thanh').length;
    const danhSachThanhVien = duLieu.thanh_vien_du_an
      .filter(tv => tv.ma_du_an === da.ma_du_an)
      .map(tv => {
        const nd = duLieu.nguoi_dung.find(u => u.ma_nguoi_dung === tv.ma_nguoi_dung);
        return nd ? { ...anMatKhau(nd), vai_tro_trong_du_an: tv.vai_tro_trong_du_an, ngay_tham_gia: tv.ngay_tham_gia } : null;
      })
      .filter(Boolean);

    return {
      ...da,
      danh_sach_thanh_vien: danhSachThanhVien,
      tong_cong_viec: cvDuAn.length,
      so_hoan_thanh: soHoanThanh,
      phan_tram_hoan_thanh: cvDuAn.length ? Math.round((soHoanThanh / cvDuAn.length) * 100) : 0
    };
  });
}

async function layDuAnTheoMa(maDuAn) {
  const ds = await layTatCaDuAn();
  return ds.find(da => da.ma_du_an === maDuAn) || null;
}

async function themDuAn(duAn) {
  const ngayHienTai = new Date().toISOString().slice(0, 10);
  if (dungMysql) {
    await nhomKetNoiMysql.query(
      'INSERT INTO du_an (ma_du_an, ten_du_an, ma_ky_hieu, mo_ta, ma_chu_so_huu, ngay_bat_dau, ngay_ket_thuc) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [duAn.ma_du_an, duAn.ten_du_an, duAn.ma_ky_hieu, duAn.mo_ta, duAn.ma_chu_so_huu, duAn.ngay_bat_dau, duAn.ngay_ket_thuc]
    );
    await nhomKetNoiMysql.query(
      'INSERT IGNORE INTO thanh_vien_du_an (ma_du_an, ma_nguoi_dung, vai_tro_trong_du_an, ngay_tham_gia) VALUES (?, ?, ?, ?)',
      [duAn.ma_du_an, duAn.ma_chu_so_huu, 'Quản lý dự án', ngayHienTai]
    );
    return layDuAnTheoMa(duAn.ma_du_an);
  }

  const duLieu = docTepJson();
  duLieu.du_an.push(duAn);
  duLieu.thanh_vien_du_an.push({
    ma_du_an: duAn.ma_du_an,
    ma_nguoi_dung: duAn.ma_chu_so_huu,
    vai_tro_trong_du_an: 'Quản lý dự án',
    ngay_tham_gia: ngayHienTai
  });
  ghiTepJson(duLieu);
  return layDuAnTheoMa(duAn.ma_du_an);
}

async function capNhatDuAn(maDuAn, duLieuMoi) {
  if (dungMysql) {
    await nhomKetNoiMysql.query(
      'UPDATE du_an SET ten_du_an = ?, ma_ky_hieu = ?, mo_ta = ?, ngay_bat_dau = ?, ngay_ket_thuc = ? WHERE ma_du_an = ?',
      [duLieuMoi.ten_du_an, duLieuMoi.ma_ky_hieu, duLieuMoi.mo_ta, duLieuMoi.ngay_bat_dau, duLieuMoi.ngay_ket_thuc, maDuAn]
    );
    return layDuAnTheoMa(maDuAn);
  }

  const duLieu = docTepJson();
  const viTri = duLieu.du_an.findIndex(d => d.ma_du_an === maDuAn);
  if (viTri === -1) return null;
  duLieu.du_an[viTri] = { ...duLieu.du_an[viTri], ...duLieuMoi };
  ghiTepJson(duLieu);
  return layDuAnTheoMa(maDuAn);
}

async function xoaDuAn(maDuAn) {
  if (dungMysql) {
    const [kq] = await nhomKetNoiMysql.query('DELETE FROM du_an WHERE ma_du_an = ?', [maDuAn]);
    return kq.affectedRows > 0;
  }

  const duLieu = docTepJson();
  const truoc = duLieu.du_an.length;
  duLieu.du_an = duLieu.du_an.filter(d => d.ma_du_an !== maDuAn);
  if (duLieu.du_an.length === truoc) return false;
  const dsMaCvXoa = new Set(duLieu.cong_viec.filter(c => c.ma_du_an === maDuAn).map(c => c.ma_cong_viec));
  duLieu.thanh_vien_du_an = duLieu.thanh_vien_du_an.filter(tv => tv.ma_du_an !== maDuAn);
  duLieu.cong_viec = duLieu.cong_viec.filter(c => c.ma_du_an !== maDuAn);
  duLieu.tep_dinh_kem = duLieu.tep_dinh_kem.filter(t => !dsMaCvXoa.has(t.ma_cong_viec));
  duLieu.binh_luan = duLieu.binh_luan.filter(b => !dsMaCvXoa.has(b.ma_cong_viec));
  ghiTepJson(duLieu);
  return true;
}

async function themHoacCapNhatThanhVien(maDuAn, maNguoiDung, vaiTroTrongDuAn) {
  const ngayThamGia = new Date().toISOString().slice(0, 10);
  if (dungMysql) {
    await nhomKetNoiMysql.query(
      `INSERT INTO thanh_vien_du_an (ma_du_an, ma_nguoi_dung, vai_tro_trong_du_an, ngay_tham_gia)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE vai_tro_trong_du_an = VALUES(vai_tro_trong_du_an)`,
      [maDuAn, maNguoiDung, vaiTroTrongDuAn, ngayThamGia]
    );
    return layDuAnTheoMa(maDuAn);
  }

  const duLieu = docTepJson();
  const hienCo = duLieu.thanh_vien_du_an.find(tv => tv.ma_du_an === maDuAn && tv.ma_nguoi_dung === maNguoiDung);
  if (hienCo) {
    hienCo.vai_tro_trong_du_an = vaiTroTrongDuAn;
  } else {
    duLieu.thanh_vien_du_an.push({ ma_du_an: maDuAn, ma_nguoi_dung: maNguoiDung, vai_tro_trong_du_an: vaiTroTrongDuAn, ngay_tham_gia: ngayThamGia });
  }
  ghiTepJson(duLieu);
  return layDuAnTheoMa(maDuAn);
}

async function xoaThanhVienKhoiDuAn(maDuAn, maNguoiDung) {
  if (dungMysql) {
    await nhomKetNoiMysql.query('DELETE FROM thanh_vien_du_an WHERE ma_du_an = ? AND ma_nguoi_dung = ?', [maDuAn, maNguoiDung]);
    return layDuAnTheoMa(maDuAn);
  }

  const duLieu = docTepJson();
  duLieu.thanh_vien_du_an = duLieu.thanh_vien_du_an.filter(
    tv => !(tv.ma_du_an === maDuAn && tv.ma_nguoi_dung === maNguoiDung)
  );
  ghiTepJson(duLieu);
  return layDuAnTheoMa(maDuAn);
}

// ============================================================================
// CÔNG VIỆC, TỆP ĐÍNH KÈM & BÌNH LUẬN
// ============================================================================
async function layCongViecTheoDuAn(maDuAn) {
  if (dungMysql) {
    const [dsCv] = await nhomKetNoiMysql.query('SELECT * FROM cong_viec WHERE ma_du_an = ? ORDER BY ngay_tao DESC', [maDuAn]);
    if (dsCv.length === 0) return [];

    const dsMaCv = dsCv.map(c => c.ma_cong_viec);
    const [dsNd] = await nhomKetNoiMysql.query('SELECT ma_nguoi_dung, ho_ten, email, mau_anh_dai_dien, vai_tro FROM nguoi_dung');
    const [dsTep] = await nhomKetNoiMysql.query('SELECT * FROM tep_dinh_kem WHERE ma_cong_viec IN (?) ORDER BY ngay_tai_len DESC', [dsMaCv]);
    const [dsBl] = await nhomKetNoiMysql.query(`
      SELECT bl.*, nd.ho_ten AS ten_nguoi_binh_luan, nd.mau_anh_dai_dien
      FROM binh_luan bl
      JOIN nguoi_dung nd ON bl.ma_nguoi_dung = nd.ma_nguoi_dung
      WHERE bl.ma_cong_viec IN (?)
      ORDER BY bl.ngay_tao ASC
    `, [dsMaCv]);

    return dsCv.map(cv => ({
      ...cv,
      nguoi_phu_trach: dsNd.find(u => u.ma_nguoi_dung === cv.ma_nguoi_phu_trach) || null,
      tep_dinh_kem: dsTep.filter(t => t.ma_cong_viec === cv.ma_cong_viec),
      binh_luan: dsBl.filter(b => b.ma_cong_viec === cv.ma_cong_viec)
    }));
  }

  const duLieu = docTepJson();
  return duLieu.cong_viec
    .filter(cv => cv.ma_du_an === maDuAn)
    .map(cv => {
      const nguoiPhuTrach = anMatKhau(duLieu.nguoi_dung.find(u => u.ma_nguoi_dung === cv.ma_nguoi_phu_trach));
      const tepDinhKem = duLieu.tep_dinh_kem.filter(t => t.ma_cong_viec === cv.ma_cong_viec);
      const binhLuan = duLieu.binh_luan
        .filter(b => b.ma_cong_viec === cv.ma_cong_viec)
        .map(b => {
          const nd = duLieu.nguoi_dung.find(u => u.ma_nguoi_dung === b.ma_nguoi_dung);
          return {
            ...b,
            ten_nguoi_binh_luan: nd ? nd.ho_ten : 'Thành viên',
            mau_anh_dai_dien: nd ? nd.mau_anh_dai_dien : '#64748b'
          };
        });
      return {
        ...cv,
        nguoi_phu_trach: nguoiPhuTrach,
        tep_dinh_kem: tepDinhKem,
        binh_luan: binhLuan
      };
    });
}

async function layCongViecTheoMa(maCongViec) {
  if (dungMysql) {
    const [dong] = await nhomKetNoiMysql.query('SELECT ma_du_an FROM cong_viec WHERE ma_cong_viec = ? LIMIT 1', [maCongViec]);
    if (!dong[0]) return null;
    const ds = await layCongViecTheoDuAn(dong[0].ma_du_an);
    return ds.find(c => c.ma_cong_viec === maCongViec) || null;
  }

  const duLieu = docTepJson();
  const cv = duLieu.cong_viec.find(c => c.ma_cong_viec === maCongViec);
  if (!cv) return null;
  const ds = await layCongViecTheoDuAn(cv.ma_du_an);
  return ds.find(c => c.ma_cong_viec === maCongViec) || null;
}

async function themCongViec(cv) {
  if (dungMysql) {
    await nhomKetNoiMysql.query(
      'INSERT INTO cong_viec (ma_cong_viec, ma_du_an, tieu_de, mo_ta, trang_thai, do_uu_tien, ma_nguoi_phu_trach, han_chot) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [cv.ma_cong_viec, cv.ma_du_an, cv.tieu_de, cv.mo_ta, cv.trang_thai, cv.do_uu_tien, cv.ma_nguoi_phu_trach || null, cv.han_chot || null]
    );
    return layCongViecTheoMa(cv.ma_cong_viec);
  }

  const duLieu = docTepJson();
  duLieu.cong_viec.unshift(cv);
  ghiTepJson(duLieu);
  return layCongViecTheoMa(cv.ma_cong_viec);
}

async function capNhatCongViec(maCongViec, duLieuMoi) {
  const thoiGian = new Date().toISOString().replace('T', ' ').slice(0, 19);
  if (dungMysql) {
    await nhomKetNoiMysql.query(
      'UPDATE cong_viec SET tieu_de = ?, mo_ta = ?, trang_thai = ?, do_uu_tien = ?, ma_nguoi_phu_trach = ?, han_chot = ?, ngay_cap_nhat = ? WHERE ma_cong_viec = ?',
      [
        duLieuMoi.tieu_de,
        duLieuMoi.mo_ta,
        duLieuMoi.trang_thai,
        duLieuMoi.do_uu_tien,
        duLieuMoi.ma_nguoi_phu_trach || null,
        duLieuMoi.han_chot || null,
        thoiGian,
        maCongViec
      ]
    );
    return layCongViecTheoMa(maCongViec);
  }

  const duLieu = docTepJson();
  const viTri = duLieu.cong_viec.findIndex(c => c.ma_cong_viec === maCongViec);
  if (viTri === -1) return null;
  duLieu.cong_viec[viTri] = {
    ...duLieu.cong_viec[viTri],
    ...duLieuMoi,
    ngay_cap_nhat: thoiGian
  };
  ghiTepJson(duLieu);
  return layCongViecTheoMa(maCongViec);
}

async function capNhatTrangThaiCongViec(maCongViec, trangThaiMoi) {
  const thoiGian = new Date().toISOString().replace('T', ' ').slice(0, 19);
  if (dungMysql) {
    const [kq] = await nhomKetNoiMysql.query(
      'UPDATE cong_viec SET trang_thai = ?, ngay_cap_nhat = ? WHERE ma_cong_viec = ?',
      [trangThaiMoi, thoiGian, maCongViec]
    );
    if (kq.affectedRows === 0) return null;
    return layCongViecTheoMa(maCongViec);
  }

  const duLieu = docTepJson();
  const cv = duLieu.cong_viec.find(c => c.ma_cong_viec === maCongViec);
  if (!cv) return null;
  cv.trang_thai = trangThaiMoi;
  cv.ngay_cap_nhat = thoiGian;
  ghiTepJson(duLieu);
  return layCongViecTheoMa(maCongViec);
}

async function xoaCongViec(maCongViec) {
  if (dungMysql) {
    const [kq] = await nhomKetNoiMysql.query('DELETE FROM cong_viec WHERE ma_cong_viec = ?', [maCongViec]);
    return kq.affectedRows > 0;
  }

  const duLieu = docTepJson();
  const truoc = duLieu.cong_viec.length;
  duLieu.cong_viec = duLieu.cong_viec.filter(c => c.ma_cong_viec !== maCongViec);
  if (duLieu.cong_viec.length === truoc) return false;
  duLieu.tep_dinh_kem = duLieu.tep_dinh_kem.filter(t => t.ma_cong_viec !== maCongViec);
  duLieu.binh_luan = duLieu.binh_luan.filter(b => b.ma_cong_viec !== maCongViec);
  ghiTepJson(duLieu);
  return true;
}

async function themTepDinhKem(tepMoi) {
  if (dungMysql) {
    await nhomKetNoiMysql.query(
      'INSERT INTO tep_dinh_kem (ma_tep, ma_cong_viec, ten_tep, duong_dan_tep, kich_thuoc, loai_tep, ma_nguoi_tai_len) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [tepMoi.ma_tep, tepMoi.ma_cong_viec, tepMoi.ten_tep, tepMoi.duong_dan_tep, tepMoi.kich_thuoc, tepMoi.loai_tep, tepMoi.ma_nguoi_tai_len || null]
    );
    return tepMoi;
  }

  const duLieu = docTepJson();
  duLieu.tep_dinh_kem.unshift(tepMoi);
  ghiTepJson(duLieu);
  return tepMoi;
}

async function layTepDinhKemTheoMa(maTep) {
  if (dungMysql) {
    const [dong] = await nhomKetNoiMysql.query('SELECT * FROM tep_dinh_kem WHERE ma_tep = ? LIMIT 1', [maTep]);
    return dong[0] || null;
  }
  return docTepJson().tep_dinh_kem.find(t => t.ma_tep === maTep) || null;
}

async function xoaTepDinhKem(maTep) {
  if (dungMysql) {
    const [kq] = await nhomKetNoiMysql.query('DELETE FROM tep_dinh_kem WHERE ma_tep = ?', [maTep]);
    return kq.affectedRows > 0;
  }

  const duLieu = docTepJson();
  const truoc = duLieu.tep_dinh_kem.length;
  duLieu.tep_dinh_kem = duLieu.tep_dinh_kem.filter(t => t.ma_tep !== maTep);
  if (duLieu.tep_dinh_kem.length === truoc) return false;
  ghiTepJson(duLieu);
  return true;
}

async function themBinhLuan(binhLuanMoi) {
  if (dungMysql) {
    await nhomKetNoiMysql.query(
      'INSERT INTO binh_luan (ma_binh_luan, ma_cong_viec, ma_nguoi_dung, noi_dung) VALUES (?, ?, ?, ?)',
      [binhLuanMoi.ma_binh_luan, binhLuanMoi.ma_cong_viec, binhLuanMoi.ma_nguoi_dung, binhLuanMoi.noi_dung]
    );
    return binhLuanMoi;
  }

  const duLieu = docTepJson();
  duLieu.binh_luan.push(binhLuanMoi);
  ghiTepJson(duLieu);
  return binhLuanMoi;
}

module.exports = {
  khoiTaoCsdl,
  layTrangThaiKetNoi,
  anMatKhau,
  layTatCaNguoiDung,
  timNguoiDungTheoEmail,
  timNguoiDungTheoMa,
  themNguoiDung,
  luuPhienDangNhap,
  layNguoiDungTheoPhien,
  xoaPhienDangNhap,
  layTatCaDuAn,
  layDuAnTheoMa,
  themDuAn,
  capNhatDuAn,
  xoaDuAn,
  themHoacCapNhatThanhVien,
  xoaThanhVienKhoiDuAn,
  layCongViecTheoDuAn,
  layCongViecTheoMa,
  themCongViec,
  capNhatCongViec,
  capNhatTrangThaiCongViec,
  xoaCongViec,
  themTepDinhKem,
  layTepDinhKemTheoMa,
  xoaTepDinhKem,
  themBinhLuan
};
