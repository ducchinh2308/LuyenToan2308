window.OMR_TN_LinkState = window.OMR_TN_LinkState || {};

window.ham_26_12_tao_ma_tn_tu_omr = function (maOmr) {
    const clean = String(maOmr || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 24);
    return `NV_OMR_${clean}`;
};

window.ham_26_12_dam_bao_nhiem_vu_tn_lien_ket = async function (omrTask, keys = []) {
    if (!omrTask || !omrTask.ma_nhiem_vu) throw new Error('Thiếu thông tin nhiệm vụ OMR.');

    const maOmr = omrTask.ma_nhiem_vu;
    const cauTruc = omrTask.cau_truc_diem || {};
    const dsLop = Array.isArray(omrTask.danh_sach_lop) && omrTask.danh_sach_lop.length > 0
        ? omrTask.danh_sach_lop
        : ['VANG_LAI'];

    let maTn = omrTask.ma_nhiem_vu_tn || omrTask.metadata?.ma_nhiem_vu_tn || null;

    if (!maTn) {
        const { data: foundByMeta } = await _supabase
            .from('nhiem_vu_trac_nghiem')
            .select('ma_nhiem_vu')
            .contains('metadata', { ma_omr: maOmr })
            .limit(1);
        if (foundByMeta?.[0]?.ma_nhiem_vu) maTn = foundByMeta[0].ma_nhiem_vu;
    }

    const cauHinhCongBo = {
        thoi_diem: 'SAU_KHI_NOP',
        muc_do: 'CHI_DAPAN',
        nguon: 'omr',
        ma_omr: maOmr,
        khoa_lam_bai: true
    };

    const metaTn = {
        ...(omrTask.metadata || {}),
        nguon: 'omr',
        ma_omr: maOmr,
        khoa_lam_bai: true,
        cau_truc_diem: cauTruc,
        ma_de_list: (keys || []).map(k => k.ma_de)
    };

    if (!maTn) {
        maTn = window.ham_26_12_tao_ma_tn_tu_omr(maOmr);
        const { error: errIns } = await _supabase
            .from('nhiem_vu_trac_nghiem')
            .insert([{
                ma_nhiem_vu: maTn,
                ten_nhiem_vu: `[OMR] ${omrTask.ten_nhiem_vu}`,
                loai_nhiem_vu: 'Làm đề (Online)',
                ma_hoc_lieu: omrTask.ma_hoc_lieu || null,
                danh_sach_lop: dsLop,
                cau_truc_de: cauTruc,
                cau_hinh_dap_an: cauHinhCongBo,
                dao_cau_hoi: { cau: false, abcd: false, ds: false },
                so_luot_lam_bai: 0,
                trang_thai: '0',
                metadata: metaTn,
                uid_gv_tao: (typeof AppState !== 'undefined' && AppState.user?.uid) ? AppState.user.uid : null,
                ngay_tao: new Date().toISOString()
            }]);
        if (errIns) throw errIns;
    } else {
        const { error: errUpTn } = await _supabase
            .from('nhiem_vu_trac_nghiem')
            .update({
                ten_nhiem_vu: `[OMR] ${omrTask.ten_nhiem_vu}`,
                danh_sach_lop: dsLop,
                cau_truc_de: cauTruc,
                cau_hinh_dap_an: cauHinhCongBo,
                trang_thai: '0',
                metadata: metaTn
            })
            .eq('ma_nhiem_vu', maTn);
        if (errUpTn) throw errUpTn;
    }

    const { error: errUpOmr } = await _supabase
        .from('omr_nhiem_vu')
        .update({
            ma_nhiem_vu_tn: maTn,
            metadata: { ...(omrTask.metadata || {}), ma_nhiem_vu_tn: maTn }
        })
        .eq('ma_nhiem_vu', maOmr);
    if (errUpOmr) throw errUpOmr;

    omrTask.ma_nhiem_vu_tn = maTn;
    omrTask.metadata = { ...(omrTask.metadata || {}), ma_nhiem_vu_tn: maTn };
    window.OMR_TN_LinkState[maOmr] = maTn;
    return maTn;
};

window.ham_26_12_da_co_nv_tn = function (taskObj = null) {
    const t = taskObj || window.OMR_CurrentTask || {};
    return Boolean(t.ma_nhiem_vu_tn || t.metadata?.ma_nhiem_vu_tn);
};

// window.ham_26_12_cap_nhat_nhan_nut_luu_csdl = function (taskObj = null) {
//     const btnLuu = document.getElementById('btn_luu_ket_qua');
//     if (!btnLuu) return;
//     const daCoTn = window.ham_26_12_da_co_nv_tn(taskObj);
//     btnLuu.innerHTML = daCoTn ? '🔄 CẬP NHẬT CSDL' : '💾 LƯU VÀO CSDL';
//     btnLuu.style.background = daCoTn ? '#0d6efd' : '#28a745';
// };

window.ham_26_12_dong_bo_trang_thai_nv_tn = async function (taskObj = null) {
    const task = taskObj || window.OMR_CurrentTask || {};
    const maOmr = task.ma_nhiem_vu || task.id;
    const btnLuu = document.getElementById('btn_luu_ket_qua');

    let maTn = task.ma_nhiem_vu_tn || task.metadata?.ma_nhiem_vu_tn || null;

    if (!maTn && maOmr && typeof _supabase !== 'undefined' && _supabase) {
        try {
            const { data: omrRows } = await _supabase
                .from('omr_nhiem_vu')
                .select('ma_nhiem_vu_tn, metadata')
                .eq('ma_nhiem_vu', maOmr)
                .limit(1);
            const omrRow = omrRows?.[0];
            maTn = omrRow?.ma_nhiem_vu_tn || omrRow?.metadata?.ma_nhiem_vu_tn || null;

            if (!maTn) {
                const { data: tnRows } = await _supabase
                    .from('nhiem_vu_trac_nghiem')
                    .select('ma_nhiem_vu')
                    .contains('metadata', { ma_omr: maOmr })
                    .limit(1);
                maTn = tnRows?.[0]?.ma_nhiem_vu || null;
            }
        } catch (_) { }
    }

    if (maTn) {
        task.ma_nhiem_vu_tn = maTn;
        task.metadata = { ...(task.metadata || {}), ma_nhiem_vu_tn: maTn };
        window.OMR_TN_LinkState = window.OMR_TN_LinkState || {};
        if (maOmr) window.OMR_TN_LinkState[maOmr] = maTn;
    }

    if (btnLuu) {
        const daCoTn = Boolean(maTn);
        btnLuu.innerHTML = daCoTn ? '🔄 CẬP NHẬT CSDL' : '💾 LƯU VÀO CSDL';
        btnLuu.style.background = daCoTn ? '#0d6efd' : '#28a745';
    }
    return maTn;
};

window.ham_26_12_xoa_lien_ket_nhiem_vu = async function ({ maOmr = null, maTn = null } = {}) {
    let resolvedOmr = maOmr;
    let resolvedTn = maTn;

    if (resolvedOmr && !resolvedTn) {
        const { data: omrRows } = await _supabase
            .from('omr_nhiem_vu')
            .select('ma_nhiem_vu, ma_nhiem_vu_tn, metadata')
            .eq('ma_nhiem_vu', resolvedOmr)
            .limit(1);
        resolvedTn = omrRows?.[0]?.ma_nhiem_vu_tn || omrRows?.[0]?.metadata?.ma_nhiem_vu_tn || null;
    }

    if (resolvedTn && !resolvedOmr) {
        const { data: tnRows } = await _supabase
            .from('nhiem_vu_trac_nghiem')
            .select('ma_nhiem_vu, metadata')
            .eq('ma_nhiem_vu', resolvedTn)
            .limit(1);
        resolvedOmr = tnRows?.[0]?.metadata?.ma_omr || null;
    }

    const msg = `⚠️ XÓA LIÊN KẾT 2 CHIỀU:\n` +
        `- OMR: ${resolvedOmr || '(không có)'}\n` +
        `- Trắc nghiệm: ${resolvedTn || '(không có)'}\n\n` +
        `Xóa 1 bên sẽ xóa luôn cả nhiệm vụ bên kia cùng kết quả liên quan. Tiếp tục?`;

    const ok = typeof Swal !== 'undefined'
        ? (await Swal.fire({
            title: 'Xác nhận xóa liên kết',
            text: msg,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            confirmButtonText: '🗑️ Xóa cả 2 bên',
            cancelButtonText: 'Hủy'
        })).isConfirmed
        : confirm(msg);

    if (!ok) return false;

    if (resolvedTn) {
        await _supabase.from('ket_qua_trac_nghiem').delete().eq('ma_nhiem_vu', resolvedTn);
        await _supabase.from('nhiem_vu_trac_nghiem').delete().eq('ma_nhiem_vu', resolvedTn);
    }
    if (resolvedOmr) {
        await _supabase.from('omr_bai_cham').delete().eq('ma_nhiem_vu', resolvedOmr);
        await _supabase.from('omr_dap_an').delete().eq('ma_nhiem_vu', resolvedOmr);
        await _supabase.from('omr_nhiem_vu').delete().eq('ma_nhiem_vu', resolvedOmr);
    }
    return true;
};

window.ham_26_12_tinh_diem_tu_mang = function (record, dGoc, cauTruc) {
    const fmt = (n) => (Math.round((Number(n) || 0) * 100) / 100).toString().replace('.', ',');
    const n1 = Number(cauTruc?.p1_so_cau) || 0;
    const n2 = Number(cauTruc?.p2_so_cau) || 0;
    const n3 = Number(cauTruc?.p3_so_cau) || 0;

    const arrP1 = Array.isArray(record.arr_p1) ? record.arr_p1 : [];
    const arrP2 = Array.isArray(record.arr_p2) ? record.arr_p2 : [];
    const arrP3 = Array.isArray(record.arr_p3) ? record.arr_p3 : [];

    let diemP1 = 0, soDungP1 = 0;
    const daP1 = String(dGoc?.dap_an_p1 || '').toUpperCase();
    const d1 = Number(cauTruc?.p1_diem_moi_cau) || 0;
    const chiTietItems = [];

    for (let i = 0; i < n1; i++) {
        const chon = String(arrP1[i] || '_').trim().toUpperCase();
        const dung = daP1.charAt(i) || '_';
        const dungCau = chon.length === 1 && chon !== '_' && chon !== '?' && chon === dung;
        if (dungCau) { diemP1 += d1; soDungP1++; }
        chiTietItems.push({
            maCau: `P1_${i + 1}`, phan: 1, cau: i + 1,
            luaChonHS: chon, dapAnGoc: dung,
            ketQua: chon === '_' ? 'Bỏ trống' : (dungCau ? 'Đúng' : 'Sai'),
            diem: dungCau ? d1 : 0
        });
    }

    let diemP2 = 0;
    const daP2 = Array.isArray(dGoc?.dap_an_p2) ? dGoc.dap_an_p2 : [];
    const baremP2 = cauTruc?.p2_diem_muc_do || [0.1, 0.25, 0.5, 1.0];
    for (let i = 0; i < n2; i++) {
        const chon4 = String(arrP2[i] || '____');
        const dung4 = String(daP2[i] || '____');
        let soY = 0;
        for (let s = 0; s < 4; s++) {
            if (chon4.charAt(s) && dung4.charAt(s) && chon4.charAt(s) !== '_' && chon4.charAt(s) === dung4.charAt(s)) soY++;
        }
        const diemCau = (soY > 0 && soY <= 4) ? (Number(baremP2[soY - 1]) || 0) : 0;
        diemP2 += diemCau;
        chiTietItems.push({
            maCau: `P2_${i + 1}`, phan: 2, cau: i + 1,
            luaChonHS: chon4, dapAnGoc: dung4,
            ketQua: soY === 4 ? 'Đúng' : (chon4 === '____' ? 'Bỏ trống' : `Đúng ${soY}/4 ý`),
            diem: diemCau
        });
    }

    let diemP3 = 0, soDungP3 = 0;
    const daP3 = Array.isArray(dGoc?.dap_an_p3) ? dGoc.dap_an_p3 : [];
    const d3 = Number(cauTruc?.p3_diem_moi_cau) || 0;
    for (let i = 0; i < n3; i++) {
        const chon = String(arrP3[i] || '_').replace(/\s/g, '').replace(/\./g, ',');
        const dung = String(daP3[i] || '').replace(/\s/g, '').replace(/\./g, ',');
        const dungCau = chon !== '_' && !chon.startsWith('ERR_') && dung !== '' && chon === dung;
        if (dungCau) { diemP3 += d3; soDungP3++; }
        chiTietItems.push({
            maCau: `P3_${i + 1}`, phan: 3, cau: i + 1,
            luaChonHS: chon, dapAnGoc: dung || '_',
            ketQua: chon === '_' ? 'Bỏ trống' : (dungCau ? 'Đúng' : 'Sai'),
            diem: dungCau ? d3 : 0
        });
    }

    diemP1 = Math.round(diemP1 * 100) / 100;
    diemP2 = Math.round(diemP2 * 100) / 100;
    diemP3 = Math.round(diemP3 * 100) / 100;
    const tongDiem = Math.round((diemP1 + diemP2 + diemP3) * 100) / 100;

    const chiTietText =
        `P1: ${fmt(diemP1)} (${soDungP1}/${n1}) | ` +
        `P2: ${fmt(diemP2)} | ` +
        `P3: ${fmt(diemP3)} (${soDungP3}/${n3}) | ` +
        `Tổng: ${fmt(tongDiem)}`;

    return { diemP1, diemP2, diemP3, tongDiem, soDungP1, soDungP3, chiTietText, chiTietItems };
};

window.ham_26_12_dung_anh_cham_chi_tiet_tu_goc = async function (anhGocUrl, rec, dGoc, cauTruc, kqCham) {
    if (!anhGocUrl) return '';
    const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Không tải được ảnh gốc để dựng lại phiếu chấm.'));
        el.src = anhGocUrl;
    });

    const c = document.createElement('canvas');
    c.width = img.naturalWidth || 1552;
    c.height = img.naturalHeight || 2254;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);

    const bannerH = Math.max(54, Math.round(c.height * 0.032));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(0, 0, c.width, bannerH);
    ctx.fillStyle = '#4ade80';
    ctx.font = `bold ${Math.max(18, Math.round(bannerH * 0.45))}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
        `SBD: ${rec.sbd || '---'} | Mã đề: ${rec.ma_de || '---'} | ${kqCham.chiTietText} (Cập nhật key)`,
        c.width / 2,
        bannerH / 2
    );

    return c.toDataURL('image/jpeg', 0.92);
};

window.ham_26_12_cap_nhat_phieu_cham_theo_key_moi = async function (maNhiemVuOmr, btnEl = null) {
    const oldHtml = btnEl ? btnEl.innerHTML : '';
    if (btnEl) {
        btnEl.disabled = true;
        btnEl.innerHTML = '⏳ Đang chấm lại...';
    }

    try {
        const { data: omrRows, error: errTask } = await _supabase
            .from('omr_nhiem_vu').select('*').eq('ma_nhiem_vu', maNhiemVuOmr).limit(1);
        if (errTask) throw errTask;
        const omrTask = omrRows?.[0];
        if (!omrTask) throw new Error('Không tìm thấy nhiệm vụ OMR.');

        const { data: keys, error: errKeys } = await _supabase
            .from('omr_dap_an').select('*').eq('ma_nhiem_vu', maNhiemVuOmr);
        if (errKeys) throw errKeys;

        const { data: phieuList, error: errPhieu } = await _supabase
            .from('omr_bai_cham')
            .select('*')
            .eq('ma_nhiem_vu', maNhiemVuOmr)
            .eq('la_ban_chinh', true);
        if (errPhieu) throw errPhieu;

        const maTn = await window.ham_26_12_dam_bao_nhiem_vu_tn_lien_ket(omrTask, keys);
        const keyMap = new Map((keys || []).map(k => [String(k.ma_de).trim(), k]));
        const cauTruc = omrTask.cau_truc_diem || {};

        for (const rec of (phieuList || [])) {
            const dGoc = keyMap.get(String(rec.ma_de || '').trim());
            if (!dGoc) continue;

            const kqCham = window.ham_26_12_tinh_diem_tu_mang(rec, dGoc, cauTruc);

            let anhChamMoiUrl = rec.anh_cham_path || '';
            if (rec.anh_goc_path && rec.drive_folder_id && typeof window.ham_26_11_3_upload_anh_phieu_drive === 'function') {
                const chamBase64 = await window.ham_26_12_dung_anh_cham_chi_tiet_tu_goc(rec.anh_goc_path, rec, dGoc, cauTruc, kqCham);
                const tenCham = rec.ten_file_cham || window.ham_26_11_1_tao_ten_phieu_drive({
                    sbd: rec.sbd,
                    hoTen: rec.lop || '',
                    stt: rec.stt_quet || 1,
                    matched: rec.trang_thai_khop === 'da_khop',
                    suffix: 'Cham'
                });
                const up = await window.ham_26_11_3_upload_anh_phieu_drive(rec.drive_folder_id, tenCham, chamBase64);
                anhChamMoiUrl = up.url || anhChamMoiUrl;
            }

            await _supabase
                .from('omr_bai_cham')
                .update({
                    tong_diem: kqCham.tongDiem,
                    diem_p1: kqCham.diemP1,
                    diem_p2: kqCham.diemP2,
                    diem_p3: kqCham.diemP3,
                    so_dung_p1: kqCham.soDungP1,
                    so_dung_p3: kqCham.soDungP3,
                    chi_tiet_cham: kqCham.chiTietText,
                    anh_cham_path: anhChamMoiUrl,
                    nguon_cham: 'cham_lai'
                })
                .eq('id', rec.id);

            if (rec.uid_hoc_sinh) {
                const soCauDungOmr = (kqCham.soDungP1 || 0) + (kqCham.soDungP3 || 0);
                const omrMetaItem = {
                    _omr_meta: true,
                    nguon: 'omr',
                    ma_omr: maNhiemVuOmr,
                    ma_de: rec.ma_de || '',
                    sbd: rec.sbd || '',
                    so_cau_dung: soCauDungOmr,
                    anh_goc_path: rec.anh_goc_path || '',
                    anh_cham_path: anhChamMoiUrl || '',
                    chi_tiet_text: kqCham.chiTietText
                };

                const payloadTn = {
                    uid_hoc_sinh: rec.uid_hoc_sinh,
                    ma_nhiem_vu: maTn,
                    tong_diem: kqCham.tongDiem,
                    trang_thai_lam_bai: 'da_nop',
                    trang_thai_cham: 1,
                    thoi_gian_lam_bai: 'Chấm OMR (Cập nhật key)',
                    thoi_gian_nop: rec.created_at || new Date().toISOString(),
                    chi_tiet_lam_bai: [omrMetaItem, ...kqCham.chiTietItems]
                };

                const { data: existKqRows } = await _supabase
                    .from('ket_qua_trac_nghiem')
                    .select('id')
                    .eq('ma_nhiem_vu', maTn)
                    .eq('uid_hoc_sinh', rec.uid_hoc_sinh)
                    .limit(1);
                const existKq = existKqRows?.[0];

                if (existKq?.id) {
                    await _supabase.from('ket_qua_trac_nghiem').update(payloadTn).eq('id', existKq.id);
                } else {
                    await _supabase.from('ket_qua_trac_nghiem').insert([payloadTn]);
                }
            }
        }

        if (typeof Swal !== 'undefined') {
            Swal.fire('Thành công', `Đã chấm lại ${(phieuList || []).length} phiếu & cập nhật nhiệm vụ TN [${maTn}].`, 'success');
        }
    } catch (err) {
        console.error(err);
        if (typeof Swal !== 'undefined') Swal.fire('Lỗi cập nhật phiếu chấm', err.message, 'error');
    } finally {
        if (btnEl) {
            btnEl.disabled = false;
            btnEl.innerHTML = oldHtml || '🔄 Cập nhật phiếu chấm';
        }
    }
};

window.ham_26_12_lay_thong_tin_anh_omr = async function ({ maNhiemVu, uidHocSinh, idKetQua = null, ketQuaRow = null }) {
    let kq = ketQuaRow || null;

    if (!kq && typeof _supabase !== 'undefined' && _supabase) {
        if (idKetQua) {
            const { data } = await _supabase
                .from('ket_qua_trac_nghiem')
                .select('*')
                .eq('id', idKetQua)
                .limit(1);
            kq = data?.[0] || null;
        } else if (maNhiemVu && uidHocSinh) {
            const { data } = await _supabase
                .from('ket_qua_trac_nghiem')
                .select('*')
                .eq('ma_nhiem_vu', maNhiemVu)
                .eq('uid_hoc_sinh', uidHocSinh)
                .order('thoi_gian_nop', { ascending: false })
                .limit(1);
            kq = data?.[0] || null;
        }
    }

    let listChiTiet = kq?.chi_tiet_lam_bai;
    if (typeof listChiTiet === 'string') {
        try { listChiTiet = JSON.parse(listChiTiet); } catch (_) { listChiTiet = []; }
    }
    const meta = Array.isArray(listChiTiet)
        ? (listChiTiet.find(x => x && (x._omr_meta === true || x.nguon === 'omr')) || {})
        : {};

    const maOmr = meta?.ma_omr || (String(maNhiemVu || '').startsWith('NV_OMR_') ? '' : maNhiemVu);
    let baiCham = null;

    if (typeof _supabase !== 'undefined' && _supabase && uidHocSinh) {
        let q = _supabase
            .from('omr_bai_cham')
            .select('id, ma_nhiem_vu, sbd, ma_de, anh_goc_path, anh_cham_path, chi_tiet_cham, la_ban_chinh, created_at')
            .eq('uid_hoc_sinh', uidHocSinh)
            .order('la_ban_chinh', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(1);

        if (maOmr) q = q.eq('ma_nhiem_vu', maOmr);

        const { data } = await q;
        baiCham = data?.[0] || null;
    }

    const anhGocUrl = meta?.anh_goc_path || baiCham?.anh_goc_path || '';
    const anhChamUrl = meta?.anh_cham_path || baiCham?.anh_cham_path || '';
    const isOmr = Boolean(
        meta?._omr_meta ||
        meta?.nguon === 'omr' ||
        String(maNhiemVu || '').startsWith('NV_OMR_') ||
        anhGocUrl ||
        anhChamUrl
    );

    return {
        isOmr,
        anhGocUrl,
        anhChamUrl,
        sbd: meta?.sbd || baiCham?.sbd || '',
        maDe: meta?.ma_de || baiCham?.ma_de || '',
        chiTietText: meta?.chi_tiet_text || baiCham?.chi_tiet_cham || '',
        ketQua: kq
    };
};

window.ham_26_12_chuan_hoa_url_anh_omr = function (url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    const matchFile = raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (matchFile && matchFile[1]) {
        return `https://drive.google.com/thumbnail?id=${matchFile[1]}&sz=w1600`;
    }
    return raw;
};

// window.ham_26_12_mo_anh_omr_modal = function (tieuDe, url) {
//     const rawUrl = String(url || '').trim();
//     if (!rawUrl) {
//         if (typeof Swal !== 'undefined') {
//             Swal.fire({ icon: 'info', title: 'Thiếu ảnh', text: `Chưa có ${tieuDe} trên hệ thống.`, target: 'body' });
//         } else {
//             alert(`Chưa có ${tieuDe}.`);
//         }
//         return;
//     }

//     const viewUrl = window.ham_26_12_chuan_hoa_url_anh_omr(rawUrl);

//     if (typeof Swal !== 'undefined') {
//         Swal.fire({
//             title: `🖼️ Xem ${tieuDe}`,
//             html: `
//                 <div style="text-align:center;">
//                     <div style="margin-bottom:10px;">
//                         <a href="${rawUrl}" target="_blank" rel="noopener noreferrer"
//                            style="display:inline-block; padding:6px 12px; background:#0d6efd; color:#fff; border-radius:6px; text-decoration:none; font-size:12px; font-weight:700;">
//                             ↗️ Mở ảnh gốc ở tab mới
//                         </a>
//                     </div>
//                     <div style="max-height:70vh; overflow:auto; border:1px solid #cbd5e1; border-radius:8px; background:#0f172a; padding:6px;">
//                         <img src="${viewUrl}" alt="${tieuDe}"
//                              style="max-width:100%; height:auto; display:block; margin:0 auto; border-radius:4px;"
//                              onerror="this.replaceWith(Object.assign(document.createElement('div'), { innerHTML: '⚠️ Không nhúng được trực tiếp ảnh này. Hãy bấm <b>Mở ảnh gốc ở tab mới</b> ở trên.', style: 'color:#fde047;padding:20px;font-size:13px;' }))">
//                     </div>
//                 </div>
//             `,
//             width: '820px',
//             confirmButtonText: 'Đóng',
//             confirmButtonColor: '#475569',
//             didOpen: () => {
//                 const c = document.querySelector('.swal2-container');
//                 if (c) c.style.zIndex = '2000000';
//             }
//         });
//         return;
//     }

//     window.open(rawUrl, '_blank', 'noopener,noreferrer');
// };


// window.ham_26_12_mo_anh_omr_modal = function (tieuDe, url, meta = null) {
//     const rawUrl = String(url || '').trim();
//     const fileName = String(meta?.fileName || meta?.tenFile || '').trim();
//     const folderId = String(meta?.folderId || meta?.driveFolderId || '').trim();

//     if (!rawUrl && !fileName) {
//         if (typeof Swal !== 'undefined') {
//             Swal.fire({ icon: 'info', title: 'Thiếu ảnh', text: `Chưa có ${tieuDe} trên hệ thống.`, target: 'body' });
//         } else {
//             alert(`Chưa có ${tieuDe}.`);
//         }
//         return;
//     }

//     const baseViewUrl = rawUrl
//         ? (typeof window.ham_26_12_chuan_hoa_url_anh_omr === 'function'
//             ? window.ham_26_12_chuan_hoa_url_anh_omr(rawUrl)
//             : rawUrl)
//         : '';
//     const sep = baseViewUrl.includes('?') ? '&' : '?';
//     const freshViewUrl = baseViewUrl ? `${baseViewUrl}${sep}_cb=${Date.now()}` : '';

//     if (typeof Swal !== 'undefined') {
//         Swal.fire({
//             title: `🖼️ Xem ${tieuDe}`,
//             html: `
//                 <div style="text-align:center;">
//                     <div style="margin-bottom:10px; display:flex; gap:8px; justify-content:center; align-items:center; flex-wrap:wrap;">
//                         ${rawUrl ? `
//                         <a href="${rawUrl}" target="_blank" rel="noopener noreferrer"
//                            style="display:inline-block; padding:6px 12px; background:#0d6efd; color:#fff; border-radius:6px; text-decoration:none; font-size:12px; font-weight:700;">
//                             ↗️ Mở ảnh gốc ở tab mới
//                         </a>` : ''}
//                         <span id="omr_modal_status" style="font-size:12px; color:#cbd5e1;">⏳ Đang kiểm tra ảnh trên Drive...</span>
//                     </div>
//                     <div id="omr_modal_box" style="max-height:70vh; overflow:auto; border:1px solid #cbd5e1; border-radius:8px; background:#0f172a; padding:6px; min-height:120px; display:flex; align-items:center; justify-content:center;">
//                         <img id="omr_modal_img" alt="${tieuDe}"
//                              style="max-width:100%; height:auto; display:none; margin:0 auto; border-radius:4px;">
//                     </div>
//                 </div>
//             `,
//             width: '820px',
//             confirmButtonText: 'Đóng',
//             confirmButtonColor: '#475569',
//             didOpen: async () => {
//                 const c = document.querySelector('.swal2-container');
//                 if (c) c.style.zIndex = '2000000';

//                 const imgEl = document.getElementById('omr_modal_img');
//                 const statusEl = document.getElementById('omr_modal_status');
//                 const boxEl = document.getElementById('omr_modal_box');
//                 if (!imgEl) return;

//                 const showDeleted = (msg = '⚠️ File đã bị xóa trên Google Drive hoặc không còn tồn tại.') => {
//                     imgEl.removeAttribute('src');
//                     imgEl.style.display = 'none';
//                     if (statusEl) {
//                         statusEl.innerText = msg;
//                         statusEl.style.color = '#fde047';
//                     }
//                     if (boxEl) {
//                         boxEl.innerHTML = `<div style="color:#fde047;padding:20px;font-size:13px;">${msg}</div>`;
//                     }
//                 };

//                 const gasUrl = String(window.CFG_HE_THONG?.URL_APPS_SCRIPT_API_TONG_HOP || '').trim();
//                 let loadedFromGas = false;

//                 if (gasUrl && (rawUrl || fileName)) {
//                     try {
//                         const res = await fetch(gasUrl, {
//                             method: 'POST',
//                             headers: { 'Content-Type': 'text/plain;charset=utf-8' },
//                             body: JSON.stringify({
//                                 action: 'omr_lay_anh_phieu',
//                                 folderId,
//                                 fileName,
//                                 fileUrl: rawUrl,
//                                 noCache: true
//                             })
//                         });
//                         if (res.ok) {
//                             const data = await res.json();
//                             if (data?.status === 'not_found' || data?.deleted === true) {
//                                 showDeleted('⚠️ File đã bị xóa trên Google Drive.');
//                                 return;
//                             }
//                             if (data?.status === 'success' && data?.base64Data) {
//                                 const mime = data.mimeType || 'image/jpeg';
//                                 imgEl.onload = () => {
//                                     imgEl.style.display = 'block';
//                                     if (statusEl) {
//                                         statusEl.innerText = '✅ Đã tải bản mới từ Drive';
//                                         statusEl.style.color = '#4ade80';
//                                     }
//                                 };
//                                 imgEl.src = data.base64Data.startsWith('data:')
//                                     ? data.base64Data
//                                     : `data:${mime};base64,${data.base64Data}`;
//                                 loadedFromGas = true;
//                             }
//                         }
//                     } catch (_) {
//                         // Bỏ qua nếu GAS chưa bật action omr_lay_anh_phieu, rơi xuống tải trực tiếp có cache-bust
//                     }
//                 }

//                 if (loadedFromGas) return;

//                 if (!freshViewUrl) {
//                     showDeleted('⚠️ Không có đường dẫn ảnh hợp lệ trên Drive.');
//                     return;
//                 }

//                 imgEl.onerror = () => {
//                     showDeleted('⚠️ Không tải được ảnh từ Drive (có thể đã bị xóa hoặc bị chặn nhúng). Hãy bấm <b>Mở ảnh gốc ở tab mới</b>.');
//                 };
//                 imgEl.onload = () => {
//                     imgEl.style.display = 'block';
//                     if (statusEl) {
//                         statusEl.innerText = '🔄 Đã tải lại (chống cache)';
//                         statusEl.style.color = '#93c5fd';
//                     }
//                 };
//                 imgEl.src = freshViewUrl;
//             }
//         });
//         return;
//     }

//     window.open(rawUrl, '_blank', 'noopener,noreferrer');
// };


window.ham_26_12_mo_anh_omr_modal = function (tieuDe, url, meta = null) {
    const rawUrl = String(url || '').trim();
    const fileName = String(meta?.fileName || meta?.tenFile || '').trim();
    const folderId = String(meta?.folderId || meta?.driveFolderId || '').trim();

    if (!rawUrl && !fileName) {
        if (typeof Swal !== 'undefined') {
            Swal.fire({ icon: 'info', title: 'Thiếu ảnh', text: `Chưa có ${tieuDe} trên hệ thống.`, target: 'body' });
        } else {
            alert(`Chưa có ${tieuDe}.`);
        }
        return;
    }

    const gasUrl = String(window.CFG_HE_THONG?.URL_APPS_SCRIPT_API_TONG_HOP || '').trim();

    if (typeof Swal !== 'undefined') {
        Swal.fire({
            title: `🖼️ Xem ${tieuDe}`,
            html: `
                <div style="text-align:center;">
                    <div style="margin-bottom:10px; display:flex; gap:8px; justify-content:center; align-items:center; flex-wrap:wrap;">
                        ${rawUrl ? `
                        <a href="${rawUrl}" target="_blank" rel="noopener noreferrer"
                           style="display:inline-block; padding:6px 12px; background:#0d6efd; color:#fff; border:none; border-radius:6px; text-decoration:none; font-size:12px; font-weight:700;">
                            ↗️ Mở ảnh gốc ở tab mới
                        </a>` : ''}
                        <span id="omr_modal_status" style="font-size:12px; color:#cbd5e1;">⏳ Đang xác minh file trên Drive...</span>
                    </div>
                    <div id="omr_modal_box" style="max-height:70vh; overflow:auto; border:1px solid #cbd5e1; border-radius:8px; background:#0f172a; padding:6px; min-height:120px; display:flex; align-items:center; justify-content:center;">
                        <img id="omr_modal_img" alt="${tieuDe}"
                             style="max-width:100%; height:auto; display:none; margin:0 auto; border-radius:4px;">
                    </div>
                </div>
            `,
            width: '820px',
            confirmButtonText: 'Đóng',
            confirmButtonColor: '#475569',
            didOpen: async () => {
                const c = document.querySelector('.swal2-container');
                if (c) c.style.zIndex = '2000000';

                const imgEl = document.getElementById('omr_modal_img');
                const statusEl = document.getElementById('omr_modal_status');
                const boxEl = document.getElementById('omr_modal_box');
                if (!imgEl) return;

                const showDeleted = (msg) => {
                    imgEl.removeAttribute('src');
                    imgEl.style.display = 'none';
                    if (statusEl) {
                        statusEl.innerText = msg;
                        statusEl.style.color = '#fde047';
                    }
                    if (boxEl) {
                        boxEl.innerHTML = `<div style="color:#fde047;padding:20px;font-size:13px;">${msg}</div>`;
                    }
                };

                if (!gasUrl) {
                    showDeleted('⚠️ Thiếu URL Apps Script để kiểm tra trực tiếp file trên Drive.');
                    return;
                }

                try {
                    const res = await fetch(gasUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                        cache: 'no-store',
                        body: JSON.stringify({
                            action: 'omr_lay_anh_phieu',
                            folderId,
                            fileName,
                            fileUrl: rawUrl,
                            noCache: true,
                            ts: Date.now()
                        })
                    });

                    const text = await res.text();
                    let data = null;
                    try { data = JSON.parse(text); } catch (_) { }

                    if (!res.ok || !data) {
                        showDeleted(`⚠️ Không xác minh được file trên Drive (HTTP ${res.status}).`);
                        return;
                    }

                    if (data.status === 'not_found' || data.deleted === true || data.trashed === true) {
                        showDeleted('⚠️ File đã bị xóa trên Google Drive (hoặc nằm trong Thùng rác).');
                        return;
                    }

                    if (data.status === 'success' && data.base64Data) {
                        const mime = data.mimeType || 'image/jpeg';
                        imgEl.onload = () => {
                            imgEl.style.display = 'block';
                            if (statusEl) {
                                statusEl.innerText = '✅ Đã tải trực tiếp từ Drive';
                                statusEl.style.color = '#4ade80';
                            }
                        };
                        imgEl.src = data.base64Data.startsWith('data:')
                            ? data.base64Data
                            : `data:${mime};base64,${data.base64Data}`;
                        return;
                    }

                    showDeleted(`⚠️ Drive phản hồi không có ảnh: ${data.message || data.status || 'unknown'}`);
                } catch (err) {
                    showDeleted(`⚠️ Lỗi kết nối khi kiểm tra Drive: ${err?.message || err}`);
                }
            }
        });
        return;
    }

    if (rawUrl) window.open(rawUrl, '_blank', 'noopener,noreferrer');
};


window.ham_26_12_render_nut_anh_omr = function (infoOmr) {
    if (!infoOmr?.isOmr) return '';
    const gocAttr = infoOmr.anhGocUrl ? '' : 'disabled';
    const gocStyle = infoOmr.anhGocUrl ? 'opacity:1;cursor:pointer;' : 'opacity:0.5;cursor:not-allowed;';
    const chamAttr = infoOmr.anhChamUrl ? '' : 'disabled';
    const chamStyle = infoOmr.anhChamUrl ? 'opacity:1;cursor:pointer;' : 'opacity:0.5;cursor:not-allowed;';

    return `
        <div id="omr_soi_bai_actions" style="display:flex; gap:8px; flex-wrap:wrap; margin:10px 0 14px 0;">
    <button type="button" ${gocAttr}
        onclick="window.ham_26_12_mo_anh_omr_modal('ảnh gốc', '${infoOmr.anhGocUrl || ''}', { fileName: '${infoOmr.tenFileGoc || ''}', folderId: '${infoOmr.driveFolderId || ''}' })"
        style="padding:8px 14px; background:#0284c7; color:#fff; border:none; border-radius:6px; font-weight:700; ${gocStyle}">
        🖼️ Xem ảnh gốc
    </button>
    <button type="button" ${chamAttr}
        onclick="window.ham_26_12_mo_anh_omr_modal('ảnh chấm chi tiết', '${infoOmr.anhChamUrl || ''}', { fileName: '${infoOmr.tenFileCham || ''}', folderId: '${infoOmr.driveFolderId || ''}' })"
        style="padding:8px 14px; background:#16a34a; color:#fff; border:none; border-radius:6px; font-weight:700; ${chamStyle}">
        🧾 Xem ảnh chấm chi tiết
    </button>
</div>
    `;
};

window.ham_26_12_luu_omr_nhiem_vu_an_toan = async function (supabaseClient, payload, matchColumn = 'ma_nhiem_vu') {
    const cleanPayload = { ...(payload || {}) };
    const maTn = cleanPayload.ma_nhiem_vu_tn;

    const thuGhi = async (body) => {
        if (body[matchColumn]) {
            return await supabaseClient
                .from('omr_nhiem_vu')
                .upsert(body, { onConflict: matchColumn });
        }
        return await supabaseClient.from('omr_nhiem_vu').insert(body);
    };

    let res = await thuGhi(cleanPayload);
    if (res?.error && /schema cache|ma_nhiem_vu_tn/i.test(res.error.message || '')) {
        const fallback = { ...cleanPayload };
        delete fallback.ma_nhiem_vu_tn;
        if (maTn && fallback.metadata && typeof fallback.metadata === 'object') {
            fallback.metadata = { ...fallback.metadata, ma_nhiem_vu_tn: maTn };
        }
        res = await thuGhi(fallback);
    }
    return res;
};

window._swalPopupZoomState = window._swalPopupZoomState || {
    expanded: false,
    defaultWidth: '480px'
};

window.ham_7a_22_ap_dung_kich_thuoc_popup = function (expanded, defaultWidth = null) {
    const popup = document.querySelector('.swal2-popup');
    const container = document.querySelector('.swal2-container');
    if (!popup) return;

    if (defaultWidth) {
        window._swalPopupZoomState.defaultWidth = defaultWidth;
    }
    const baseW = window._swalPopupZoomState.defaultWidth || '480px';
    window._swalPopupZoomState.expanded = Boolean(expanded);

    if (expanded) {
        if (container) {
            container.style.padding = '12px';
        }
        popup.style.width = '96vw';
        popup.style.maxWidth = '96vw';
        popup.style.minHeight = '88vh';
        popup.style.maxHeight = '94vh';
        popup.style.display = 'flex';
        popup.style.flexDirection = 'column';

        const htmlContainer = popup.querySelector('.swal2-html-container');
        if (htmlContainer) {
            htmlContainer.style.flex = '1 1 auto';
            htmlContainer.style.maxHeight = 'none';
            htmlContainer.style.overflow = 'auto';
        }
        const imgBox = document.getElementById('noi_dung_anh_omr_popup');
        if (imgBox) imgBox.style.maxHeight = '76vh';
    } else {
        if (container) container.style.padding = '';
        popup.style.width = baseW;
        popup.style.maxWidth = '92vw';
        popup.style.minHeight = '';
        popup.style.maxHeight = '';
        popup.style.display = '';
        popup.style.flexDirection = '';

        const htmlContainer = popup.querySelector('.swal2-html-container');
        if (htmlContainer) {
            htmlContainer.style.flex = '';
            htmlContainer.style.maxHeight = '';
            htmlContainer.style.overflow = '';
        }
        const imgBox = document.getElementById('noi_dung_anh_omr_popup');
        if (imgBox) imgBox.style.maxHeight = '68vh';
    }

    const btnMax = document.getElementById('btn_popup_max');
    const btnMin = document.getElementById('btn_popup_min');
    if (btnMax) btnMax.style.display = expanded ? 'none' : 'inline-flex';
    if (btnMin) btnMin.style.display = expanded ? 'inline-flex' : 'none';
};

window.ham_7a_22_gan_nut_min_max_popup = function (defaultWidth = '480px') {
    const popup = document.querySelector('.swal2-popup');
    const titleEl = popup?.querySelector('.swal2-title');
    if (!popup || !titleEl) return;

    window._swalPopupZoomState.defaultWidth = defaultWidth;
    window._swalPopupZoomState.expanded = false;

    popup.style.position = 'relative';

    let bar = document.getElementById('omr_popup_minmax_bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'omr_popup_minmax_bar';
        bar.style.cssText = 'position:absolute; top:12px; right:14px; display:flex; gap:6px; z-index:20;';
        bar.innerHTML = `
            <button id="btn_popup_max" type="button" title="Phóng to toàn màn hình"
                onclick="window.ham_7a_22_ap_dung_kich_thuoc_popup(true)"
                style="display:inline-flex; align-items:center; justify-content:center; width:32px; height:30px; border:1px solid #cbd5e1; border-radius:6px; background:#f8fafc; color:#0f172a; font-weight:800; font-size:13px; cursor:pointer;">
                ⛶
            </button>
            <button id="btn_popup_min" type="button" title="Thu nhỏ về kích thước chuẩn"
                onclick="window.ham_7a_22_ap_dung_kich_thuoc_popup(false)"
                style="display:none; align-items:center; justify-content:center; width:32px; height:30px; border:1px solid #93c5fd; border-radius:6px; background:#eff6ff; color:#1d4ed8; font-weight:800; font-size:13px; cursor:pointer;">
                🗗
            </button>
        `;
        popup.prepend(bar);
    }

    titleEl.style.paddingRight = '82px';
    window.ham_7a_22_ap_dung_kich_thuoc_popup(false, defaultWidth);
};


window.ham_26_12_luu_tat_ca_hoc_sinh_csdl = async function (luuMotBanGhiFn, options = {}) {
    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    if (items.length === 0) {
        return typeof luuMotBanGhiFn === 'function' ? await luuMotBanGhiFn(null) : null;
    }

    const btn = options.btnEl || document.getElementById('btn_luu_ket_qua');
    const status = document.getElementById('omr_camera_status');
    const savedIndex = window.OMR_BatchIndex;
    const oldText = btn ? btn.innerText : '';
    const oldDisabled = btn ? btn.disabled : false;

    const setProgress = (msg) => {
        if (btn) {
            btn.disabled = true;
            btn.style.opacity = '0.85';
            btn.innerText = msg;
        }
        if (status) status.innerText = msg;
    };

    const results = [];
    try {
        for (let i = 0; i < items.length; i++) {
            const it = items[i];
            setProgress(`⏳ Đang lưu CSDL ${i + 1}/${items.length}...`);

            if (window.OMR_BatchIndex !== i && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
                await new Promise(r => setTimeout(r, 80));
            }
            if (!it.graded && typeof window.ham_26_6_cham_diem === 'function') {
                window.ham_26_6_cham_diem({ silentNoKey: true });
                await new Promise(r => setTimeout(r, 80));
            }

            const res = await luuMotBanGhiFn(it, i, items.length);
            results.push({ index: i, sbd: it.sbd || '', ok: !res?.error, res });
        }

        if (savedIndex >= 0 && savedIndex !== window.OMR_BatchIndex && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
            await window.ham_26_10_7_hien_thi_va_cham_phieu(savedIndex);
        }

        const okCount = results.filter(r => r.ok).length;
        if (status) {
            status.innerText = `✅ Đã lưu CSDL ${okCount}/${items.length} học sinh`;
            status.style.background = okCount === items.length ? '#198754' : '#d97706';
        }
        return results;
    } finally {
        if (btn) {
            btn.disabled = oldDisabled;
            btn.style.opacity = '1';
            btn.innerText = oldText || '💾 LƯU VÀO CSDL';
        }
    }
};



window.ham_26_12_build_payload_hs = function (item, index = 0) {
    const task = window.OMR_CurrentTask || {};
    const sbd = String(item?.sbd || '').trim();
    const maDe = String(item?.maDe || '').trim();

    return {
        ma_nhiem_vu: task.ma_nhiem_vu || task.id || '',
        ma_nhiem_vu_tn: task.ma_nhiem_vu_tn || task.metadata?.ma_nhiem_vu_tn || null,
        stt: index + 1,
        sbd,
        ho_ten: String(item?.hoTen || '').trim(),
        lop: String(item?.lop || '').trim(),
        ma_de: maDe,
        diem_p1: Number(item?.diemP1 || 0),
        diem_p2: Number(item?.diemP2 || 0),
        diem_p3: Number(item?.diemP3 || 0),
        tong_diem: Number(item?.tongDiem || 0),
        so_dung_p1: Number(item?.soDungP1 || 0),
        so_dung_p3: Number(item?.soDungP3 || 0),
        chi_tiet_text: String(item?.chiTietText || ''),
        arr_p1: Array.isArray(item?.arr_p1) ? item.arr_p1 : [],
        arr_p2: Array.isArray(item?.arr_p2) ? item.arr_p2 : [],
        arr_p3: Array.isArray(item?.arr_p3) ? item.arr_p3 : []
    };
};


window.ham_26_12_xu_ly_btn_luu_ket_qua = async function (event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();

    // 👇 ĐẶT NGAY TẠI ĐÂY
    const _logBox = document.getElementById('omr_scan_logs');
    if (_logBox) {
        const _ts = new Date().toTimeString().slice(0, 8);
        const _bLen = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems.length : 0;
        const _bIdx = Number.isInteger(window.OMR_BatchIndex) ? window.OMR_BatchIndex : -1;
        _logBox.insertAdjacentHTML('beforeend', `<div style="color:#94a3b8;">[${_ts}] 🖱️ Click #btn_luu_ket_qua | batch=${_bLen} | idx=${_bIdx}</div>`);
        _logBox.scrollTop = _logBox.scrollHeight;
    }
    // 👇 ĐẶT ĐẾN ĐÂY


    const btn = document.getElementById('btn_luu_ket_qua');
    const status = document.getElementById('omr_camera_status');
    const supabaseClient = window.supabaseClient
        || window.sb
        || window.OMR_Supabase
        || (typeof _supabase !== 'undefined' ? _supabase : null);

    const task = window.OMR_CurrentTask || {};
    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const savedIdx = Number.isInteger(window.OMR_BatchIndex) && window.OMR_BatchIndex >= 0
        ? window.OMR_BatchIndex
        : 0;

    const danhSachCanLuu = items.length > 0
        ? items
        : (window.OMR_CurrentSheet ? [window.OMR_CurrentSheet] : []);

    if (danhSachCanLuu.length === 0) {
        alert('Chưa có phiếu học sinh nào để lưu CSDL!');
        return;
    }

    const oldText = btn ? btn.innerText : '';
    const oldDisabled = btn ? btn.disabled : false;
    const setTienTrinh = (msg) => {
        if (btn) {
            btn.disabled = true;
            btn.style.opacity = '0.85';
            btn.innerText = msg;
        }
        if (status) status.innerText = msg;
    };

    let savedCount = 0;
    const skipped = [];
    const failed = [];

    try {
        // Nhánh ưu tiên: Lưu từng phiếu qua ham_26_11_4_luu_bai_cham_omr (Drive + omr_bai_cham + ket_qua_trac_nghiem)
        if (typeof window.ham_26_11_4_luu_bai_cham_omr === 'function' && supabaseClient) {
            for (let i = 0; i < danhSachCanLuu.length; i++) {
                const it = danhSachCanLuu[i];
                setTienTrinh(`⏳ Đang lưu CSDL ${i + 1}/${danhSachCanLuu.length}...`);

                if (items.length > 0 && window.OMR_BatchIndex !== i && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                    await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
                    await new Promise(r => setTimeout(r, 80));
                }
                if (!it?.graded && typeof window.ham_26_6_cham_diem === 'function') {
                    window.ham_26_6_cham_diem({ silentNoKey: true });
                    await new Promise(r => setTimeout(r, 80));
                }

                const cur = items[i] || it;
                const sbd = String((i === window.OMR_BatchIndex ? document.getElementById('kq_sbd')?.value : null) ?? cur?.sbd ?? '').trim();
                const maDe = String((i === window.OMR_BatchIndex ? document.getElementById('kq_made')?.value : null) ?? cur?.maDe ?? cur?.ma_de ?? '').trim();

                // 👇 ĐẶT NGAY TẠI ĐÂY: tra cứu đủ thông tin HS để báo lỗi chi tiết
                const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
                    ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
                    : { hoTen: '', lop: '', matched: false };
                const hoTen = String(infoHs?.hoTen || cur?.hoTen || cur?.ho_ten || '').trim();
                const lop = String(infoHs?.lop || cur?.lop || '').trim();
                const fileName = String(cur?.fileName || cur?.file_goc_ten || window.OMR_CurrentImageName || '').trim();
                // 👇 ĐẶT ĐẾN ĐÂY


                if (!sbd || /[?!]/.test(sbd)) {
                    //skipped.push({ index: i, sbd, reason: 'Thiếu hoặc lỗi SBD' });
                    // 👇 THAY DÒNG skipped.push CŨ BẰNG ĐOẠN NÀY
                    const reason = !sbd ? 'Thiếu SBD' : 'SBD có dấu ?/! (chưa rõ nét)';
                    skipped.push({ index: i, sbd, hoTen, lop, fileName, reason });
                    if (typeof window.ham_26_12_ghi_log_luu_csdl === 'function') {
                        window.ham_26_12_ghi_log_luu_csdl(`⚠️ [${i + 1}/${danhSachCanLuu.length}] Bỏ qua SBD=${sbd || '(trống)'}${hoTen ? ` - ${hoTen}` : ''}${fileName ? ` [${fileName}]` : ''}: ${reason}`, '#facc15');
                    }
                    // 👇 ĐẶT ĐẾN ĐÂY
                    continue;
                }

                const record = {
                    ma_nhiem_vu: task.ma_nhiem_vu || task.id,
                    stt_quet: i + 1,
                    sbd,
                    ma_de: maDe,
                    ho_ten: cur?.hoTen || cur?.ho_ten || '',
                    lop: cur?.lop || '',
                    diem_p1: Number(cur?.diemP1 ?? cur?.diem_p1 ?? 0),
                    diem_p2: Number(cur?.diemP2 ?? cur?.diem_p2 ?? 0),
                    diem_p3: Number(cur?.diemP3 ?? cur?.diem_p3 ?? 0),
                    tong_diem: Number(cur?.tongDiem ?? cur?.tong_diem ?? 0),
                    so_dung_p1: Number(cur?.soDungP1 ?? cur?.so_dung_p1 ?? 0),
                    so_dung_p3: Number(cur?.soDungP3 ?? cur?.so_dung_p3 ?? 0),
                    arr_p1: cur?.arr_p1 || [],
                    arr_p2: cur?.arr_p2 || [],
                    arr_p3: cur?.arr_p3 || [],
                    chi_tiet_cham: cur?.chiTietText || cur?.chi_tiet_cham || '',
                    file_goc_ten: cur?.fileName || cur?.file_goc_ten || '',
                    nguon_cham: window.OMR_SavedManualEdits ? 'sua_o_to' : 'quet_omr',
                    anh_goc_base64: typeof window.ham_26_10_16_lay_anh_goc_dataurl === 'function'
                        ? window.ham_26_10_16_lay_anh_goc_dataurl(cur)
                        : (cur?.srcDataUrl || ''),
                    anh_cham_base64: typeof window.ham_26_10_3_xuat_anh_da_cham_dataurl === 'function'
                        ? window.ham_26_10_3_xuat_anh_da_cham_dataurl()
                        : (cur?.gradedImageDataUrl || '')
                };

                try {
                    await window.ham_26_11_4_luu_bai_cham_omr(record);
                    cur.savedDb = true;
                    savedCount++;
                } catch (err) {
                    //failed.push({ index: i, sbd, error: err?.message || String(err) });
                    //console.error(`[OMR BATCH SAVE #${i + 1}]`, err);

                    const errMsg = err?.message || String(err);
                    // 👇 THAY DÒNG failed.push CŨ BẰNG ĐOẠN NÀY
                    failed.push({ index: i, sbd, hoTen, lop, fileName, error: errMsg });
                    if (typeof window.ham_26_12_ghi_log_luu_csdl === 'function') {
                        window.ham_26_12_ghi_log_luu_csdl(`❌ [${i + 1}/${danhSachCanLuu.length}] Lỗi SBD=${sbd || '(trống)'}${hoTen ? ` - ${hoTen}` : ''}${fileName ? ` [${fileName}]` : ''}: ${errMsg}`, '#f87171');
                    }
                    // 👇 ĐẶT ĐẾN ĐÂY
                    console.error(`[OMR BATCH SAVE #${i + 1}]`, err);

                }
            }

            if (items.length > 0 && savedIdx < items.length && window.OMR_BatchIndex !== savedIdx
                && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                await window.ham_26_10_7_hien_thi_va_cham_phieu(savedIdx);
            }
        } else {
            throw new Error('Thiếu client Supabase hoặc hàm ham_26_11_4_luu_bai_cham_omr.');
        }

        const totalValid = savedCount + failed.length;
        const summaryMsg = `✅ Đã lưu CSDL ${savedCount}/${totalValid} HS`
            + (skipped.length ? ` | Bỏ qua ${skipped.length} phiếu lỗi SBD` : '')
            + (failed.length ? ` | Lỗi ${failed.length} HS` : '');

        // 👇 ĐẶT NGAY TẠI ĐÂY: định dạng danh sách lỗi chi tiết cho Swal & log
        const esc = (v) => String(v ?? '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

        const formatErrItems = (arr, getReason) => arr.map((e) => {
            const sbdTxt = esc(e.sbd || '(trống)');
            const tenTxt = e.hoTen ? ` - <b>${esc(e.hoTen)}</b>` : ' - <i>Chưa rõ tên</i>';
            const lopTxt = e.lop ? ` (${esc(e.lop)})` : '';
            const fileTxt = e.fileName ? ` <span style="color:#64748b;">[${esc(e.fileName)}]</span>` : '';
            const lyDoTxt = esc(getReason(e));
            return `<li style="margin:3px 0;">Phiếu #${(e.index ?? 0) + 1} · SBD <code>${sbdTxt}</code>${tenTxt}${lopTxt}${fileTxt}: <span style="color:#b91c1c;font-weight:700;">${lyDoTxt}</span></li>`;
        }).join('');

        const hasWarning = skipped.length > 0 || failed.length > 0;
        const detailHtml = !hasWarning
            ? `<div>${esc(summaryMsg)}</div>`
            : `
                <div style="text-align:left; font-size:13px; line-height:1.5;">
                    <div style="font-weight:700; margin-bottom:8px;">${esc(summaryMsg)}</div>
                    ${skipped.length ? `
                        <div style="color:#b45309; font-weight:700; margin-top:6px;">⚠️ Bỏ qua ${skipped.length} phiếu lỗi SBD:</div>
                        <ul style="margin:4px 0 8px 18px; padding:0; max-height:160px; overflow-y:auto;">
                            ${formatErrItems(skipped, (e) => e.reason || 'Thiếu hoặc lỗi SBD')}
                        </ul>
                    ` : ''}
                    ${failed.length ? `
                        <div style="color:#b91c1c; font-weight:700; margin-top:6px;">❌ Lỗi lưu CSDL ${failed.length} HS:</div>
                        <ul style="margin:4px 0 0 18px; padding:0; max-height:180px; overflow-y:auto;">
                            ${formatErrItems(failed, (e) => e.error || 'Lỗi không xác định')}
                        </ul>
                    ` : ''}
                </div>
            `;

        if (status) {
            status.innerText = summaryMsg;
            status.style.background = hasWarning ? '#d97706' : '#198754';
        }
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: hasWarning ? 'warning' : 'success',
                title: hasWarning ? 'Hoàn tất có cảnh báo' : 'Thành công',
                html: detailHtml,
                width: hasWarning ? '640px' : undefined,
                confirmButtonText: 'OK'
            });
        } else {
            const plainErrs = [
                ...skipped.map(e => `[Bỏ qua #${e.index + 1}] SBD=${e.sbd || '(trống)'} - ${e.hoTen || 'Chưa rõ tên'}: ${e.reason}`),
                ...failed.map(e => `[Lỗi #${e.index + 1}] SBD=${e.sbd || '(trống)'} - ${e.hoTen || 'Chưa rõ tên'}: ${e.error}`)
            ];
            alert(plainErrs.length ? `${summaryMsg}\n\n${plainErrs.join('\n')}` : summaryMsg);
        }
        // 👇 ĐẶT ĐẾN ĐÂY

        
    } catch (err) {
        console.error('❌ Lỗi lưu CSDL toàn bộ HS:', err);
        if (status) {
            status.innerText = `❌ Lỗi lưu CSDL: ${err?.message || err}`;
            status.style.background = '#dc3545';
        }
        alert(`Lỗi lưu CSDL: ${err?.message || err}`);
    // } finally {
    //     if (btn) {
    //         btn.disabled = oldDisabled;
    //         btn.style.opacity = '1';
    //         btn.innerText = oldText || '💾 LƯU VÀO CSDL';
    //     }
    //     if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
    //         window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(window.OMR_CurrentTask || null);
    //     }
    // }

    } finally {
        // 👇 ĐẶT NGAY TẠI ĐÂY
        const _curBtn = document.getElementById('btn_luu_ket_qua') || btn;
        if (_curBtn) {
            if (typeof window.ham_26_12_reset_nut_progress_bar === 'function') {
                window.ham_26_12_reset_nut_progress_bar(_curBtn, false);
            }
            _curBtn.disabled = oldDisabled;
            _curBtn.style.opacity = '1';
            _curBtn.innerText = oldText || '💾 LƯU VÀO CSDL';
        }
        // 👇 ĐẶT ĐẾN ĐÂY
        if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
            window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(window.OMR_CurrentTask || null);
        }
    }
};


// Gắn đè listener cũ của #btn_luu_ket_qua (cloneNode loại bỏ addEventListener cũ nếu cần)
window.ham_26_12_gan_nut_luu_csdl_tat_ca = function () {
    const oldBtn = document.getElementById('btn_luu_ket_qua');
    if (!oldBtn) return;
    const newBtn = oldBtn.cloneNode(true);
    oldBtn.parentNode.replaceChild(newBtn, oldBtn);
    newBtn.addEventListener('click', window.ham_26_12_xu_ly_btn_luu_ket_qua);
};

window.ham_26_12_bat_nut_luu_csdl = function (enable = true) {
    const btn = document.getElementById('btn_luu_ket_qua');
    if (!btn) return;
    btn.disabled = !enable;
    btn.style.opacity = enable ? '1' : '0.5';
    btn.style.cursor = enable ? 'pointer' : 'not-allowed';
    if (enable && typeof window.ham_26_gan_su_kien_luu_omr === 'function' && !btn.onclick) {
        window.ham_26_gan_su_kien_luu_omr(btn, window.OMR_CurrentSheet || null);
    }
};


window.ham_26_12_lay_supabase_client = function () {
    return window.supabaseClient
        || window.sb
        || window.OMR_Supabase
        || (typeof _supabase !== 'undefined' ? _supabase : null);
};


window.ham_26_12_cap_nhat_nhan_nut_luu_csdl = function (taskObj = null) {
    const btnLuu = document.getElementById('btn_luu_ket_qua');
    if (!btnLuu) return;

    const daCoTn = typeof window.ham_26_12_da_co_nv_tn === 'function'
        ? Boolean(window.ham_26_12_da_co_nv_tn(taskObj))
        : false;

    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const idx = Number.isInteger(window.OMR_BatchIndex) ? window.OMR_BatchIndex : -1;
    const curItem = (idx >= 0 && items[idx]) ? items[idx] : null;

    if (curItem && !window.OMR_CurrentSheet) {
        window.OMR_CurrentSheet = curItem;
    }

    const coDuLieuLuu = items.length > 0
        || Boolean(window.OMR_CurrentSheet || window.OMR_CurrentResult);

    btnLuu.innerHTML = daCoTn ? '🔄 CẬP NHẬT CSDL' : '💾 LƯU VÀO CSDL';
    btnLuu.style.background = daCoTn ? '#0d6efd' : '#28a745';
    btnLuu.disabled = !coDuLieuLuu;
    btnLuu.style.opacity = coDuLieuLuu ? '1' : '0.5';
    btnLuu.style.cursor = coDuLieuLuu ? 'pointer' : 'not-allowed';
};





window.ham_26_12_format_mb_vi = function (bytes) {
    const mb = Math.max(0, Number(bytes) || 0) / (1024 * 1024);
    return `${mb.toFixed(1).replace('.', ',')}MB`;
};

window.ham_26_12_luu_trang_thai_nut_goc = function (btn) {
    if (!btn || btn.dataset.origStyleSaved === '1') return;
    btn.dataset.origStyleSaved = '1';
    btn.dataset.origHtml = btn.innerHTML;
    btn.dataset.origBg = btn.style.background || '';
    btn.dataset.origColor = btn.style.color || '';
    btn.dataset.origOpacity = btn.style.opacity || '1';
};

window.ham_26_12_reset_nut_progress_bar = function (btn, restoreOrig = false) {
    if (!btn) return;
    if (btn._omrProgTimer) {
        clearInterval(btn._omrProgTimer);
        btn._omrProgTimer = null;
    }
    btn.style.backgroundImage = 'none';
    btn.style.backgroundSize = '';
    btn.style.backgroundRepeat = '';
    btn.style.transition = 'none';

    if (restoreOrig && btn.dataset.origStyleSaved === '1') {
        btn.disabled = false;
        btn.style.opacity = btn.dataset.origOpacity || '1';
        btn.style.background = btn.dataset.origBg || '#0d6efd';
        btn.style.color = btn.dataset.origColor || '#ffffff';
        btn.innerHTML = btn.dataset.origHtml || '💾 LƯU VÀO CSDL';
        delete btn.dataset.origStyleSaved;
    }
};

window.ham_26_12_cap_nhat_nut_progress_bar = function (btn, {
    loadedBytes = 0,
    totalBytes = 0,
    hsIndex = 1,
    hsTotal = 1,
    fileIndex = 1,
    fileTotal = 2,
    fileLabel = ''
} = {}) {
    if (!btn) return;
    if (typeof window.ham_26_12_luu_trang_thai_nut_goc === 'function') {
        window.ham_26_12_luu_trang_thai_nut_goc(btn);
    }

    // 👇 ĐẶT NGAY TẠI ĐÂY
    const _batchItems = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const _batchIdx = Number.isInteger(window.OMR_BatchIndex) ? window.OMR_BatchIndex : -1;
    const _hsTotal = (Number(hsTotal) > 1) ? Number(hsTotal) : Math.max(1, _batchItems.length || Number(hsTotal) || 1);
    const _hsIndex = (Number(hsIndex) > 1 || _batchIdx < 0) ? Number(hsIndex) : (_batchIdx + 1);
    // 👇 ĐẶT ĐẾN ĐÂY


    const safeTotal = Math.max(1, Number(totalBytes) || 1);
    const pct = Math.max(0, Math.min(100, (Number(loadedBytes) || 0) / safeTotal * 100));
    const fillColor = pct < 45 ? '#0284c7' : (pct < 85 ? '#0ea5e9' : '#16a34a');
    const trackColor = '#1e293b';

    btn.disabled = true;
    btn.style.opacity = '1';
    btn.style.color = '#ffffff';
    btn.style.backgroundColor = trackColor;
    btn.style.backgroundImage = `linear-gradient(90deg, ${fillColor} 0%, ${fillColor} ${pct.toFixed(1)}%, ${trackColor} ${pct.toFixed(1)}%, ${trackColor} 100%)`;

    const mbTxt = `${window.ham_26_12_format_mb_vi(loadedBytes)}/${window.ham_26_12_format_mb_vi(totalBytes)}`;
    btn.innerHTML = `⏳ HS ${_hsIndex}/${_hsTotal} · Ảnh ${fileIndex}/${fileTotal} · ${mbTxt}`;

    const status = document.getElementById('omr_camera_status');
    const fullText = `Đang lưu học sinh ${_hsIndex}/${_hsTotal}, ảnh số ${fileIndex}/${fileTotal}${fileLabel ? ` (${fileLabel})` : ''}, đang ${mbTxt}`;
    if (status) {
        status.innerText = `⏳ ${fullText}`;
        status.style.background = '#0284c7';
    }
};




window.ham_26_12_kiem_tra_va_lay_nv_tn_tuong_ung = async function (omrTask, keys = []) {
    if (!omrTask?.ma_nhiem_vu) {
        throw new Error('Thiếu ma_nhiem_vu của nhiệm vụ OMR.');
    }
    if (typeof _supabase === 'undefined' || !_supabase) {
        throw new Error('Chưa khởi tạo client _supabase.');
    }

    const maOmr = String(omrTask.ma_nhiem_vu).trim();
    let maTnUngVien = omrTask.ma_nhiem_vu_tn || omrTask.metadata?.ma_nhiem_vu_tn || null;

    // 1. Đọc omr_nhiem_vu an toàn (fallback nếu schema chưa có ma_nhiem_vu_tn hoặc metadata)
    let omrDb = null;
    {
        const resFull = await _supabase
            .from('omr_nhiem_vu')
            .select('ma_nhiem_vu, ten_nhiem_vu, danh_sach_lop, cau_truc_diem, ma_nhiem_vu_tn')
            .eq('ma_nhiem_vu', maOmr)
            .limit(1);

        if (!resFull.error) {
            omrDb = resFull.data?.[0] || null;
        } else if (/column|schema cache|ma_nhiem_vu_tn|metadata/i.test(resFull.error.message || '')) {
            const resBasic = await _supabase
                .from('omr_nhiem_vu')
                .select('ma_nhiem_vu, ten_nhiem_vu, danh_sach_lop, cau_truc_diem')
                .eq('ma_nhiem_vu', maOmr)
                .limit(1);
            if (resBasic.error) throw resBasic.error;
            omrDb = resBasic.data?.[0] || null;
        } else {
            throw resFull.error;
        }
    }

    if (omrDb) {
        omrTask.ten_nhiem_vu = omrDb.ten_nhiem_vu || omrTask.ten_nhiem_vu;
        omrTask.danh_sach_lop = omrDb.danh_sach_lop || omrTask.danh_sach_lop;
        omrTask.cau_truc_diem = omrDb.cau_truc_diem || omrTask.cau_truc_diem;
        if (omrDb.ma_nhiem_vu_tn) {
            maTnUngVien = omrDb.ma_nhiem_vu_tn;
        }
    }

    // 2. Xác minh nhiệm vụ TN có thực sự tồn tại và khớp ma_omr
    let tnRow = null;
    if (maTnUngVien) {
        const { data: byId } = await _supabase
            .from('nhiem_vu_trac_nghiem')
            .select('ma_nhiem_vu, metadata, so_luot_lam_bai')
            .eq('ma_nhiem_vu', maTnUngVien)
            .limit(1);
        tnRow = byId?.[0] || null;
        if (tnRow?.metadata?.ma_omr && tnRow.metadata.ma_omr !== maOmr) {
            tnRow = null;
            maTnUngVien = null;
        }
    }

    if (!tnRow) {
        const { data: byMeta } = await _supabase
            .from('nhiem_vu_trac_nghiem')
            .select('ma_nhiem_vu, metadata, so_luot_lam_bai')
            .contains('metadata', { ma_omr: maOmr })
            .limit(1);
        tnRow = byMeta?.[0] || null;
        if (tnRow) maTnUngVien = tnRow.ma_nhiem_vu;
    }

    // 3. Nếu chưa có hoặc bị lệch liên kết -> tạo/đồng bộ lại đúng nhiệm vụ TN của OMR này
    if (!tnRow && typeof window.ham_26_12_dam_bao_nhiem_vu_tn_lien_ket === 'function') {
        omrTask.ma_nhiem_vu_tn = null;
        omrTask.metadata = { ...(omrTask.metadata || {}), ma_omr: maOmr, ma_nhiem_vu_tn: null };
        maTnUngVien = await window.ham_26_12_dam_bao_nhiem_vu_tn_lien_ket(omrTask, keys);
    } else if (maTnUngVien) {
        omrTask.ma_nhiem_vu_tn = maTnUngVien;
        omrTask.metadata = { ...(omrTask.metadata || {}), ma_omr: maOmr, ma_nhiem_vu_tn: maTnUngVien };
        window.OMR_TN_LinkState = window.OMR_TN_LinkState || {};
        window.OMR_TN_LinkState[maOmr] = maTnUngVien;
    }

    if (!maTnUngVien) {
        throw new Error(`Không xác định được nhiệm vụ trắc nghiệm tương ứng cho OMR [${maOmr}].`);
    }
    return maTnUngVien;
};


window.ham_26_12_chuan_hoa_url_drive_moi = function (url, cacheBust = true) {
    const raw = String(url || '').trim();
    if (!raw) return '';

    // Tách fileId nếu là link Drive chuẩn
    const matchId = raw.match(/\/d\/([a-zA-Z0-9_-]+)/) || raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    let finalUrl = raw;
    if (matchId && /drive\.google\.com/i.test(raw)) {
        finalUrl = `https://drive.google.com/thumbnail?id=${matchId[1]}&sz=w1600`;
    }

    if (!cacheBust) return finalUrl;
    const sep = finalUrl.includes('?') ? '&' : '?';
    return `${finalUrl}${sep}_cb=${Date.now()}`;
};




window.ham_26_12_xoa_bai_cham_hoc_sinh = async function (opts = {}) {
    const {
        uidHs = '',
        sbd = '',
        hoTen = 'học sinh',
        maNvOmr = window.OMR_CurrentTask?.ma_nhiem_vu || window.OMR_CurrentTask?.id || '',
        maNvTn = window.OMR_CurrentTask?.ma_nhiem_vu_tn || '',
        ketQuaId = ''
    } = opts;

    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const extractUuid = (val) => {
        const s = String(val || '').trim().replace(/^NV_OMR_/i, '');
        return UUID_RE.test(s) ? s : '';
    };
    const omrUuid = extractUuid(maNvOmr);

    if (typeof _supabase === 'undefined' || !_supabase) {
        alert('❌ Chưa khởi tạo client _supabase.');
        return false;
    }

    if (typeof Swal !== 'undefined') {
        const ask = await Swal.fire({
            icon: 'warning',
            title: 'Xóa bài chấm OCR/OMR?',
            html: `Xóa toàn bộ dữ liệu chấm, kết quả TN liên kết và tìm xóa ảnh trên Drive của <b>${hoTen}</b>?`,
            showCancelButton: true,
            confirmButtonText: 'Xóa vĩnh viễn',
            cancelButtonText: 'Hủy',
            confirmButtonColor: '#dc2626',
            target: 'body'
        });
        if (!ask.isConfirmed) return false;
    } else if (!confirm(`Xóa bài chấm OCR/OMR của ${hoTen}?`)) {
        return false;
    }

    try {
        const gasUrl = String(window.CFG_HE_THONG?.URL_APPS_SCRIPT_API_TONG_HOP || '').trim();
        const omrRows = [];

        // 1. Tìm bản ghi omr_bai_cham (chỉ dùng ma_nhiem_vu khi đúng định dạng UUID)
        if (omrUuid && uidHs) {
            const { data, error } = await _supabase
                .from('omr_bai_cham')
                .select('*')
                .eq('ma_nhiem_vu', omrUuid)
                .eq('uid_hoc_sinh', uidHs);
            if (error) throw error;
            if (Array.isArray(data)) omrRows.push(...data);
        } else if (omrUuid && sbd) {
            const { data, error } = await _supabase
                .from('omr_bai_cham')
                .select('*')
                .eq('ma_nhiem_vu', omrUuid)
                .eq('sbd', String(sbd).trim());
            if (error) throw error;
            if (Array.isArray(data)) omrRows.push(...data);
        } else if (uidHs) {
            const { data, error } = await _supabase
                .from('omr_bai_cham')
                .select('*')
                .eq('uid_hoc_sinh', uidHs);
            if (!error && Array.isArray(data)) {
                omrRows.push(...data.filter(r =>
                    !maNvTn || r.ma_nhiem_vu_tn === maNvTn || r.ma_nhiem_vu === maNvTn
                ));
            }
        }

        // 2. Lấy bản ghi ket_qua_trac_nghiem tương ứng
        let kqRow = null;
        if (ketQuaId) {
            const { data, error } = await _supabase
                .from('ket_qua_trac_nghiem')
                .select('id, ma_nhiem_vu, uid_hoc_sinh, chi_tiet_lam_bai')
                .eq('id', ketQuaId)
                .maybeSingle();
            if (error) throw error;
            kqRow = data || null;
        } else if (maNvTn && uidHs) {
            const { data, error } = await _supabase
                .from('ket_qua_trac_nghiem')
                .select('id, ma_nhiem_vu, uid_hoc_sinh, chi_tiet_lam_bai')
                .eq('ma_nhiem_vu', maNvTn)
                .eq('uid_hoc_sinh', uidHs)
                .maybeSingle();
            if (error) throw error;
            kqRow = data || null;
        }

        // 3. Gom file Drive cần tìm & xóa
        const driveTargets = [];
        const seenTargets = new Set();
        const addTarget = (folderId, fileName, fileUrl) => {
            const fId = String(folderId || '').trim();
            const fName = String(fileName || '').trim();
            const fUrl = String(fileUrl || '').trim();
            if (!fId && !fName && !fUrl) return;
            const key = `${fId}::${fName}::${fUrl}`;
            if (seenTargets.has(key)) return;
            seenTargets.add(key);
            driveTargets.push({ folderId: fId, fileName: fName, fileUrl: fUrl });
        };

        for (const r of omrRows) {
            addTarget(r.drive_folder_id, r.ten_file_goc, r.anh_goc_path);
            addTarget(r.drive_folder_id, r.ten_file_cham, r.anh_cham_path);
            addTarget(r.drive_folder_id, r.file_goc_ten, '');
        }

        const chiTietArr = Array.isArray(kqRow?.chi_tiet_lam_bai) ? kqRow.chi_tiet_lam_bai : [];
        const omrMeta = chiTietArr.find(x => x && x._omr_meta) || null;
        if (omrMeta) {
            const fallbackFolder = omrRows[0]?.drive_folder_id || window.OMR_CurrentTask?.drive_folder_id || '';
            addTarget(fallbackFolder, omrRows[0]?.ten_file_goc || '', omrMeta.anh_goc_path || '');
            addTarget(fallbackFolder, omrRows[0]?.ten_file_cham || '', omrMeta.anh_cham_path || '');
        }

        // 4. Gọi GAS xóa file trên Drive
        if (gasUrl && driveTargets.length > 0) {
            try {
                await fetch(gasUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify({
                        action: 'omr_xoa_phieu_drive',
                        ma_nhiem_vu: omrUuid || maNvOmr || '',
                        uid_hoc_sinh: uidHs || '',
                        sbd: sbd || omrRows[0]?.sbd || '',
                        targets: driveTargets,
                        cleanupDuplicates: true
                    })
                });
            } catch (err) {
                console.warn('[OMR DELETE DRIVE]', err);
            }
        }

        // 5. Xóa dữ liệu trong omr_bai_cham
        if (omrRows.length > 0) {
            const ids = omrRows.map(r => r.id).filter(Boolean);
            if (ids.length > 0) {
                const { error: errDelOmr } = await _supabase
                    .from('omr_bai_cham')
                    .delete()
                    .in('id', ids);
                if (errDelOmr) throw errDelOmr;
            }
        } else if (omrUuid && uidHs) {
            const { error: errDelOmr } = await _supabase
                .from('omr_bai_cham')
                .delete()
                .eq('ma_nhiem_vu', omrUuid)
                .eq('uid_hoc_sinh', uidHs);
            if (errDelOmr) throw errDelOmr;
        }

        // 6. Xóa bản ghi trong ket_qua_trac_nghiem
        const targetMaTn = kqRow?.ma_nhiem_vu || maNvTn;
        if (kqRow?.id) {
            const { error: errDelKq } = await _supabase
                .from('ket_qua_trac_nghiem')
                .delete()
                .eq('id', kqRow.id);
            if (errDelKq) throw errDelKq;
        } else if (targetMaTn && uidHs) {
            const { error: errDelKq } = await _supabase
                .from('ket_qua_trac_nghiem')
                .delete()
                .eq('ma_nhiem_vu', targetMaTn)
                .eq('uid_hoc_sinh', uidHs);
            if (errDelKq) throw errDelKq;
        }

        // 7. Đồng bộ lại số lượt làm bài của nhiệm vụ TN
        if (targetMaTn) {
            const { count } = await _supabase
                .from('ket_qua_trac_nghiem')
                .select('id', { count: 'exact', head: true })
                .eq('ma_nhiem_vu', targetMaTn);

            await _supabase
                .from('nhiem_vu_trac_nghiem')
                .update({ so_luot_lam_bai: Number(count) || 0 })
                .eq('ma_nhiem_vu', targetMaTn);
        }

        // 8. Dọn RAM lô OMR nếu có
        if (Array.isArray(window.OMR_BatchItems) && (uidHs || sbd)) {
            const sbdTarget = String(sbd || omrRows[0]?.sbd || '').trim();
            window.OMR_BatchItems = window.OMR_BatchItems.filter(it => {
                if (uidHs && it?.uid_hoc_sinh === uidHs) return false;
                if (sbdTarget && String(it?.sbd || '').trim() === sbdTarget) return false;
                return true;
            });
        }

        if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
            window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(window.OMR_CurrentTask);
        }

        if (typeof Swal !== 'undefined') {
            await Swal.fire({
                icon: 'success',
                title: 'Đã xóa bài chấm',
                text: `Đã xóa bài chấm OCR/OMR và gửi yêu cầu dọn ảnh Drive của ${hoTen}.`,
                timer: 1800,
                showConfirmButton: false,
                target: 'body'
            });
        }

        return true;
    } catch (err) {
        const msg = err?.message || JSON.stringify(err) || String(err);
        console.error('[OMR DELETE ERROR]', err);
        if (typeof Swal !== 'undefined') {
            await Swal.fire({ icon: 'error', title: 'Lỗi xóa bài chấm', text: msg, target: 'body' });
        } else {
            alert('❌ Lỗi xóa bài chấm: ' + msg);
        }
        return false;
    }
};
window.ham_26_12_xem_phieu_audit_dong = async function (rowOrIdx) {
    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const auditRows = Array.isArray(window.OMR_BatchAuditRows) ? window.OMR_BatchAuditRows : [];

    let row = (rowOrIdx && typeof rowOrIdx === 'object')
        ? rowOrIdx
        : (auditRows.find(r => r && r.index === Number(rowOrIdx)) || null);

    let targetIdx = -1;
    if (row?._batchUid) {
        targetIdx = items.findIndex(it => it && it._batchUid === row._batchUid);
    }
    if (targetIdx < 0 && row?.fileName) {
        targetIdx = items.findIndex(it => it && it.fileName === row.fileName);
    }
    if (targetIdx < 0 && row?.sbd && !/[?!]/.test(String(row.sbd))) {
        const sbdNorm = String(row.sbd).trim().replace(/^0+/, '');
        targetIdx = items.findIndex(it => String(it?.sbd || '').trim().replace(/^0+/, '') === sbdNorm);
    }
    if (targetIdx < 0 && Number.isInteger(Number(rowOrIdx))) {
        const idxNum = Number(rowOrIdx);
        if (idxNum >= 0 && idxNum < items.length) targetIdx = idxNum;
    }

    if (targetIdx < 0) return;

    if (typeof window.ham_26_10_8_chuyen_phieu === 'function') {
        await window.ham_26_10_8_chuyen_phieu(targetIdx);
    } else if (typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
        await window.ham_26_10_7_hien_thi_va_cham_phieu(targetIdx);
    }
    window.ham_26_10_8_cap_nhat_combobox_phieu?.(targetIdx, { sort: false });
};

// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_26_12_mo_dung_phieu_audit = async function (btnEl) {
    const ghiLog = (msg, color = '#38bdf8') => {
        if (typeof window.ham_26_12_ghi_log_luu_csdl === 'function') {
            window.ham_26_12_ghi_log_luu_csdl(msg, color);
        } else {
            const logBox = document.getElementById('omr_scan_logs');
            if (logBox) {
                logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
                logBox.scrollTop = logBox.scrollHeight;
            }
            console.log(msg);
        }
    };

    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const uid = String(btnEl?.dataset?.uid || '').trim();
    const fileName = String(btnEl?.dataset?.file || '').trim();
    const sbd = String(btnEl?.dataset?.sbd || '').trim();
    const rawIdx = parseInt(btnEl?.dataset?.idx ?? '-1', 10);

    ghiLog(`👁️ [AUDIT VIEW] Click Xem | idx=${rawIdx} | sbd=${sbd || '---'} | file=${fileName || '---'} | uid=${uid || '---'}`, '#38bdf8');

    let targetIdx = -1;
    if (uid) {
        targetIdx = items.findIndex(it => it && String(it._batchUid || '') === uid);
    }
    if (targetIdx < 0 && fileName) {
        targetIdx = items.findIndex(it => it && String(it.fileName || '') === fileName);
    }
    if (targetIdx < 0 && sbd && !/[?!]/.test(sbd)) {
        const sbdNorm = sbd.replace(/^0+/, '');
        targetIdx = items.findIndex(it => String(it?.sbd || '').trim().replace(/^0+/, '') === sbdNorm);
    }
    if (targetIdx < 0 && Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx < items.length) {
        targetIdx = rawIdx;
    }

    if (targetIdx < 0) {
        ghiLog(`⚠️ [AUDIT VIEW] Không tìm thấy phiếu khớp trong OMR_BatchItems (tổng=${items.length}).`, '#f59e0b');
        return;
    }

    try {
        if (typeof window.ham_26_10_19_xem_va_sua_phieu_sbd_made === 'function') {
            await window.ham_26_10_19_xem_va_sua_phieu_sbd_made(targetIdx);
        } else if (typeof window.ham_26_10_8_chuyen_phieu === 'function') {
            await window.ham_26_10_8_chuyen_phieu(targetIdx);
        } else if (typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
            await window.ham_26_10_7_hien_thi_va_cham_phieu(targetIdx);
        }
        window.ham_26_10_8_cap_nhat_combobox_phieu?.(targetIdx, { sort: false });
        ghiLog(`✅ [AUDIT VIEW] Đã mở phiếu #${targetIdx + 1}/${items.length} (${items[targetIdx]?.fileName || ''}).`, '#4ade80');
    } catch (err) {
        ghiLog(`❌ [AUDIT VIEW] Lỗi mở phiếu: ${err?.message || err}`, '#f87171');
        console.error('[AUDIT VIEW]', err);
    }
};
// 👇 ĐẶT ĐẾN ĐÂY
// vài dòng code định vị đang có của hàm (cuối KHOI-26c-QuetOMR.js)