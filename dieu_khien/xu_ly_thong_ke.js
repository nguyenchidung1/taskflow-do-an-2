const khoDuLieu = require('../cau_hinh/ket_noi_csdl');

async function layThongKeDuAn(yeuCau, phanHoi) {
  try {
    const maDuAn = yeuCau.params.ma;
    const duAn = await khoDuLieu.layDuAnTheoMa(maDuAn);
    if (!duAn) {
      return phanHoi.status(404).json({ loi: 'Không tìm thấy dự án.' });
    }

    const dsCongViec = await khoDuLieu.layCongViecTheoDuAn(maDuAn);
    const homNay = new Date().toISOString().slice(0, 10);

    const theo_trang_thai = {
      can_lam: dsCongViec.filter(c => c.trang_thai === 'can_lam').length,
      dang_thuc_hien: dsCongViec.filter(c => c.trang_thai === 'dang_thuc_hien').length,
      hoan_thanh: dsCongViec.filter(c => c.trang_thai === 'hoan_thanh').length
    };

    const theo_do_uu_tien = {
      thap: dsCongViec.filter(c => c.do_uu_tien === 'thap').length,
      trung_binh: dsCongViec.filter(c => c.do_uu_tien === 'trung_binh').length,
      cao: dsCongViec.filter(c => c.do_uu_tien === 'cao').length,
      khan_cap: dsCongViec.filter(c => c.do_uu_tien === 'khan_cap').length
    };

    const danh_sach_qua_han = dsCongViec.filter(
      c => c.trang_thai !== 'hoan_thanh' && c.han_chot && c.han_chot < homNay
    );

    const thong_ke_thanh_vien = (duAn.danh_sach_thanh_vien || []).map(tv => {
      const cvDuocGiao = dsCongViec.filter(c => c.ma_nguoi_phu_trach === tv.ma_nguoi_dung);
      const soCanLam = cvDuocGiao.filter(c => c.trang_thai === 'can_lam').length;
      const soDangLam = cvDuocGiao.filter(c => c.trang_thai === 'dang_thuc_hien').length;
      const soHoanThanh = cvDuocGiao.filter(c => c.trang_thai === 'hoan_thanh').length;

      return {
        ma_nguoi_dung: tv.ma_nguoi_dung,
        ho_ten: tv.ho_ten,
        vai_tro_trong_du_an: tv.vai_tro_trong_du_an,
        mau_anh_dai_dien: tv.mau_anh_dai_dien,
        tong_duoc_giao: cvDuocGiao.length,
        can_lam: soCanLam,
        dang_thuc_hien: soDangLam,
        hoan_thanh: soHoanThanh,
        ty_le_hoan_thanh: cvDuocGiao.length ? Math.round((soHoanThanh / cvDuocGiao.length) * 100) : 0
      };
    });

    return phanHoi.json({
      ten_du_an: duAn.ten_du_an,
      ma_ky_hieu: duAn.ma_ky_hieu,
      tong_cong_viec: dsCongViec.length,
      ty_le_hoan_thanh: dsCongViec.length ? Math.round((theo_trang_thai.hoan_thanh / dsCongViec.length) * 100) : 0,
      theo_trang_thai,
      theo_do_uu_tien,
      so_qua_han: danh_sach_qua_han.length,
      danh_sach_qua_han,
      thong_ke_thanh_vien
    });
  } catch (loi) {
    return phanHoi.status(500).json({ loi: 'Lỗi tổng hợp thống kê: ' + loi.message });
  }
}

module.exports = {
  layThongKeDuAn
};
