


// window.ham_8a_2_tab_nhiem_vu_trac_nghiem = async function () {
//     const vungLamViec = document.getElementById('vung-lam-viec-hoc-sinh');
//     vungLamViec.innerHTML = `<div style="text-align: center; padding: 40px;"><h3 style="color:#1a73e8;">⏳ Đang tải dữ liệu phân hệ Trắc Nghiệm...</h3></div>`;

//     try {
//         let dsLop = GocHocSinhState.danh_sach_ma_lop || [];
//         if (dsLop.length === 0) dsLop = ["#KHONG_CO_LOP#"];

//         const orQuery = dsLop.map(ma => {
//             const giaTriJson = JSON.stringify([ma]);
//             return `danh_sach_lop.cs."${giaTriJson.replace(/"/g, '\\"')}"`;
//         }).join(',');

//         // 1. TẢI KẾT QUẢ TRƯỚC ĐỂ BIẾT CÁC NHIỆM VỤ OMR ĐÃ KHÓA (trang_thai = 0)
//         let demSoLuotLam = {};
//         let ketQuaGanNhat = {};
//         let dsMaNvDaCoKetQua = [];

//         try {
//             const { data: hsData } = await _supabase.from('hoc_sinh').select('tien_do_lam_bai').eq('uid', GocHocSinhState.uid).single();
//             if (hsData && hsData.tien_do_lam_bai) {
//                 demSoLuotLam = typeof hsData.tien_do_lam_bai === 'string' ? JSON.parse(hsData.tien_do_lam_bai) : hsData.tien_do_lam_bai;
//             }

//             const { data: dsKQ } = await _supabase
//                 .from('ket_qua_trac_nghiem')
//                 .select('id, ma_nhiem_vu, tong_diem, thoi_gian_nop, nhan_xet_gv, trang_thai_cham, chi_tiet')
//                 .eq('uid_hoc_sinh', GocHocSinhState.uid)
//                 .order('thoi_gian_nop', { ascending: true });

//             if (dsKQ) {
//                 dsKQ.forEach(kq => {
//                     ketQuaGanNhat[kq.ma_nhiem_vu] = {
//                         id: kq.id,
//                         diem: kq.tong_diem,
//                         thoi_gian_nop: kq.thoi_gian_nop,
//                         nhan_xet_gv: kq.nhan_xet_gv,
//                         trang_thai_cham: kq.trang_thai_cham,
//                         chi_tiet: kq.chi_tiet
//                     };
//                     dsMaNvDaCoKetQua.push(kq.ma_nhiem_vu);
//                 });
//             }
//         } catch (e) { console.error("Lỗi lấy điểm Trắc Nghiệm:", e); }

//         // 2. TẢI NHIỆM VỤ TRẮC NGHIỆM (ĐANG MỞ + BỔ SUNG BÀI OMR ĐÃ KHÓA CÓ KẾT QUẢ)
//         try {
//             const { data: dsNV, error: errNV } = await _supabase
//                 .from('nhiem_vu_trac_nghiem')
//                 .select('*')
//                 .eq('trang_thai', 1)
//                 .or(orQuery)
//                 .order('ngay_tao', { ascending: false });

//             if (errNV) throw errNV;
//             let dsTongHop = dsNV || [];

//             const maNvOmrCanLay = [...new Set(dsMaNvDaCoKetQua.filter(m => String(m || '').startsWith('NV_OMR_')))];
//             if (maNvOmrCanLay.length > 0) {
//                 const { data: dsNvOmr } = await _supabase
//                     .from('nhiem_vu_trac_nghiem')
//                     .select('*')
//                     .in('ma_nhiem_vu', maNvOmrCanLay);

//                 if (dsNvOmr && dsNvOmr.length > 0) {
//                     const mapNv = new Map(dsTongHop.map(x => [x.ma_nhiem_vu, x]));
//                     dsNvOmr.forEach(x => mapNv.set(x.ma_nhiem_vu, x));
//                     dsTongHop = Array.from(mapNv.values());
//                 }
//             }

//             GocHocSinhState.danhSachNhiemVu = dsTongHop;
//             // 👇 ĐẶT NGAY TẠI ĐÂY
//             if (typeof window.ham_8a_omr_nap_bo_sung_da_lam_khoa === 'function') {
//                 GocHocSinhState.danhSachNhiemVu = await window.ham_8a_omr_nap_bo_sung_da_lam_khoa(
//                     GocHocSinhState.uid,
//                     GocHocSinhState.danhSachNhiemVu,
//                     ketQuaGanNhat,
//                     demSoLuotLam
//                 );
//             }
//             // 👇 ĐẶT ĐẾN ĐÂY
            
//         } catch (error) { console.error("Lỗi lấy NV Trắc Nghiệm:", error); }

//         // Tải từ điển lớp học và danh sách UID giáo viên
//         let tuDienLop = {}; let tuDienGv = {}; let tapUidGv = new Set();
//         const { data: dataLop } = await _supabase.from('lop_hoc').select('ma_lop, ten_lop, uid_gv_tao').in('ma_lop', dsLop);
//         if (dataLop) {
//             dataLop.forEach(l => { tuDienLop[l.ma_lop] = l.ten_lop; if (l.uid_gv_tao) tapUidGv.add(l.uid_gv_tao); });
//         }
//         GocHocSinhState.danhSachNhiemVu.forEach(nv => { if (nv.uid_gv_tao) tapUidGv.add(nv.uid_gv_tao); });
//         if (tapUidGv.size > 0) {
//             const { data: dataGv } = await _supabase.from('hoc_sinh').select('uid, ten').in('uid', Array.from(tapUidGv));
//             if (dataGv) { dataGv.forEach(gv => tuDienGv[gv.uid] = gv.ten); }
//         }

//         // TỰ ĐỘNG TẢI CẤU TRÚC ĐỀ TỪ BẢNG HỌC LIỆU TRẮC NGHIỆM
//         let tuDienCauTruc = {};
//         let tapMaHocLieu = new Set();
//         GocHocSinhState.danhSachNhiemVu.forEach(nv => { if (nv.ma_hoc_lieu) tapMaHocLieu.add(nv.ma_hoc_lieu); });

//         if (tapMaHocLieu.size > 0) {
//             try {
//                 const { data: dataHL } = await _supabase
//                     .from('hoc_lieu_trac_nghiem')
//                     .select('ma_hoc_lieu, metadata')
//                     .in('ma_hoc_lieu', Array.from(tapMaHocLieu));

//                 if (dataHL) {
//                     dataHL.forEach(hl => {
//                         if (hl.metadata) {
//                             try {
//                                 const meta = typeof hl.metadata === 'string' ? JSON.parse(hl.metadata) : hl.metadata;
//                                 if (meta && meta.cau_truc) {
//                                     tuDienCauTruc[hl.ma_hoc_lieu] = meta.cau_truc;
//                                 }
//                             } catch (e) { console.error("Lỗi phân giải metadata của học liệu:", hl.ma_hoc_lieu, e); }
//                         }
//                     });
//                 }
//             } catch (errHL) { console.error("Lỗi lấy thông tin học liệu cấu trúc:", errHL); }
//         }

//         // 3. LOGIC PHÂN LOẠI CHÍNH XÁC (DỰA VÀO LƯỢT, THỜI GIAN & BÀI OMR ĐÃ KHÓA)
//         const now = new Date();
//         let dsCanLam = [], dsLamLai = [], dsChuaLamKhoa = [], dsDaLamKhoa = [];
//         const anToanThoiGian = (chuoiThoiGian) => chuoiThoiGian ? new Date(chuoiThoiGian) : null;

//         GocHocSinhState.danhSachNhiemVu.forEach(nv => {
//             const tDong = anToanThoiGian(nv.thoi_gian_dong);
//             const kqLatest = ketQuaGanNhat[nv.ma_nhiem_vu];
            
//             const isOmrKhoa = Boolean(
//                 nv?.cau_hinh_dap_an?.nguon === 'omr' ||
//                 nv?.metadata?.nguon === 'omr' ||
//                 String(nv.ma_nhiem_vu || '').startsWith('NV_OMR_')
//             ) && Boolean(kqLatest);

//             // 👇 ĐẶT NGAY TẠI ĐÂY
//             const soLuotDaLam = isOmrKhoa ? Math.max(1, demSoLuotLam[nv.ma_nhiem_vu] || 0) : (demSoLuotLam[nv.ma_nhiem_vu] || 0);
//             const gioiHanLuot = parseInt(nv.so_luot_lam_bai) || 0;
//             const daQuaHan = (tDong && now.getTime() > tDong.getTime());
//             const daHetLuot = isOmrKhoa || (gioiHanLuot > 0 && soLuotDaLam >= gioiHanLuot);

//             if (soLuotDaLam === 0) {
//                 if (daQuaHan) { dsChuaLamKhoa.push(nv); } else { dsCanLam.push(nv); }
//             } else {
//                 if (daQuaHan || daHetLuot) { dsDaLamKhoa.push(nv); } else { dsLamLai.push(nv); }
//             }
//             // 👇 ĐẶT ĐẾN ĐÂY



//             // const soLuotDaLam = isOmrKhoa ? Math.max(1, demSoLuotLam[nv.ma_nhiem_vu] || 0) : (demSoLuotLam[nv.ma_nhiem_vu] || 0);
//             // const gioiHanLuot = parseInt(nv.so_luot_lam_bai) || 0;

//             // const daQuaHan = (tDong && now.getTime() > tDong.getTime());
//             // const daHetLuot = isOmrKhoa || (gioiHanLuot > 0 && soLuotDaLam >= gioiHanLuot);

//             // if (soLuotDaLam === 0) {
//             //     if (daQuaHan) { dsChuaLamKhoa.push(nv); } else { dsCanLam.push(nv); }
//             // } else {
//             //     if (daQuaHan || daHetLuot) { dsDaLamKhoa.push(nv); } else { dsLamLai.push(nv); }
//             // }
//         });

//         const tinhKhoangCachThoiGian = (targetDate) => {
//             if (!targetDate) return "";
//             const diff = targetDate.getTime() - now.getTime();
//             const d = Math.floor(Math.abs(diff) / (1000 * 60 * 60 * 24));
//             const h = Math.floor((Math.abs(diff) / (1000 * 60 * 60)) % 24);
//             const m = Math.floor((Math.abs(diff) / (1000 * 60)) % 60);
//             let str = "";
//             if (d > 0) str += `${d} ngày `; if (h > 0) str += `${h} giờ `; if (m > 0 && d === 0) str += `${m} phút`;
//             return diff > 0 ? `(Còn ${str || "vài giây"})` : `(Đã đóng ${str || "vài giây"} trước)`;
//         };

//         const renderCard = (nv, dinhDangTab) => {
//             const tDong = anToanThoiGian(nv.thoi_gian_dong);
//             const fTime = (d) => d ? d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : "Không quy định";

//             let tenLopHienThi = "Không xác định"; let chuoiMangLopGoc = "[]";
//             try {
//                 const mangLopCuaNV = typeof nv.danh_sach_lop === 'string' ? JSON.parse(nv.danh_sach_lop) : (nv.danh_sach_lop || []);
//                 chuoiMangLopGoc = JSON.stringify(mangLopCuaNV);
//                 const cacLopKhop = mangLopCuaNV.filter(m => dsLop.includes(m)).map(m => tuDienLop[m] || m);
//                 if (cacLopKhop.length > 0) tenLopHienThi = cacLopKhop.join(', ');
//             } catch (e) { }

//             const tenGV = tuDienGv[nv.uid_gv_tao] || "Thầy/Cô";
//             const cauTrucHL = tuDienCauTruc[nv.ma_hoc_lieu] || "Chưa có cấu trúc";

//             const kqLatest = ketQuaGanNhat[nv.ma_nhiem_vu];
//             const isOmrKhoa = Boolean(
//                 nv?.cau_hinh_dap_an?.nguon === 'omr' ||
//                 nv?.metadata?.nguon === 'omr' ||
//                 String(nv.ma_nhiem_vu || '').startsWith('NV_OMR_')
//             ) && Boolean(kqLatest);


//             // 👇 ĐẶT NGAY TẠI ĐÂY
//             if (dinhDangTab === 'DA_LAM_KHOA' && isOmrKhoa
//                 && typeof window.ham_8a_omr_render_card_da_lam_khoa === 'function') {
//                 return window.ham_8a_omr_render_card_da_lam_khoa(nv, kqLatest, {
//                     lopText: tenLopHienThi,
//                     gvText: tenGV,
//                     chuoiMangLopGoc
//                 });
//             }
//             // 👇 ĐẶT ĐẾN ĐÂY

//             const soLuotDaLam = isOmrKhoa ? Math.max(1, demSoLuotLam[nv.ma_nhiem_vu] || 0) : (demSoLuotLam[nv.ma_nhiem_vu] || 0);
//             const gioiHanLuot = nv.so_luot_lam_bai || 0;
//             const daQuaHan = (tDong && now.getTime() > tDong.getTime());
//             const daHetLuot = isOmrKhoa || (gioiHanLuot > 0 && soLuotDaLam >= gioiHanLuot);

//             let mauVien = "#28a745", textBadgeTrangThai = "";
//             if (dinhDangTab === 'CHUA_LAM_KHOA') { mauVien = "#7f8c8d"; textBadgeTrangThai = "⬛ CHƯA LÀM (QUÁ HẠN)"; }
//             else if (dinhDangTab === 'DA_LAM_KHOA') { mauVien = "#e74c3c"; textBadgeTrangThai = isOmrKhoa ? "🟥 ĐÃ CHẤM OMR (ĐÃ KHÓA)" : "🟥 ĐÃ LÀM (ĐÃ KHÓA)"; }
//             else if (dinhDangTab === 'LAM_LAI') { mauVien = "#00b4d8"; textBadgeTrangThai = "🟨 ĐÃ LÀM (CÒN LƯỢT)"; }
//             else { mauVien = "#28a745"; textBadgeTrangThai = "🟩 CHƯA LÀM (MỚI)"; }

//             let htmlKetQua = "";
//             if (kqLatest && (soLuotDaLam > 0 || isOmrKhoa)) {
//                 htmlKetQua = `
//                     <div style="background: #fffdf5; border: 1px dashed #f39c12; border-radius: 8px; padding: 10px; margin-bottom: 12px;">
//                         <div style="display: flex; justify-content: space-between; align-items: center;">
//                             <div>
//                                 <div style="font-size: 10px; color: #d35400; font-weight: bold;">⭐ ĐIỂM SỐ ĐÃ ĐẠT:</div>
//                                 <div style="color: #c0392b; font-size: 20px; font-weight: 900;">${kqLatest.diem !== undefined ? kqLatest.diem : (kqLatest.tong_diem || '-')} <span style="font-size: 11px; font-weight: normal; color: #666;">điểm</span></div>
//                             </div>
//                             <button onclick="ham_8a_13_xem_lai_ket_qua_trac_nghiem('${nv.ma_nhiem_vu}', '${kqLatest.id}')" style="padding: 5px 10px; background: white; color: #d35400; border: 1px solid #d35400; border-radius: 4px; font-weight: bold; font-size: 11px; cursor: pointer;">👁️ XEM PHIẾU / GIẢI</button>
//                         </div>
//                     </div>
//                 `;
//             }

//             let nutHanhDong = "";
//             if (dinhDangTab === 'CHUA_LAM_KHOA') {
//                 const safeName = (nv.ten_nhiem_vu || "Nhiệm vụ").replace(/'/g, "\\'");
//                 nutHanhDong = `<button onclick="ham_8a_15_xin_luot_lam_bai_trac_nghiem('${nv.ma_nhiem_vu}', '${safeName}', 'QUA_HAN')" style="width: 100%; padding: 11px; background: #7f8c8d; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">🙋 XIN NỘP QUÁ HẠN</button>`;
//             } else if (dinhDangTab === 'DA_LAM_KHOA') {
//                 if (isOmrKhoa) {
//                     nutHanhDong = `<button disabled style="width: 100%; padding: 11px; background: #6c757d; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: not-allowed; opacity: 0.85;">🔒 ĐÃ CHẤM OMR (KHÓA NỘP LẠI)</button>`;
//                 } else {
//                     const safeName = (nv.ten_nhiem_vu || "Nhiệm vụ").replace(/'/g, "\\'");
//                     const loaiXin = (daHetLuot && !daQuaHan) ? "HET_LUOT" : "QUA_HAN";
//                     const btnText = (daHetLuot && !daQuaHan) ? "🙋 XIN THÊM LƯỢT LÀM" : "🙋 XIN GỠ ĐIỂM QUÁ HẠN";
//                     nutHanhDong = `<button onclick="ham_8a_15_xin_luot_lam_bai_trac_nghiem('${nv.ma_nhiem_vu}', '${safeName}', '${loaiXin}')" style="width: 100%; padding: 11px; background: #e74c3c; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">${btnText}</button>`;
//                 }
//             } else if (dinhDangTab === 'LAM_LAI') {
//                 nutHanhDong = `<button onclick="ham_8a_24_vao_lam_bai_trac_nghiem('${nv.ma_nhiem_vu}')" style="width: 100%; padding: 11px; background: #00b4d8; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">🔄 LÀM LẠI LẦN NỮA</button>`;
//             } else {
//                 nutHanhDong = `<button onclick="ham_8a_24_vao_lam_bai_trac_nghiem('${nv.ma_nhiem_vu}')" style="width: 100%; padding: 11px; background: #28a745; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">🚀 VÀO LÀM BÀI</button>`;
//             }

//             return `
//                 <div class="card-nhiem-vu-hs" data-mangs-lop='${chuoiMangLopGoc}' style="background: white; border: 1px solid #e0e0e0; border-top: 4px solid ${mauVien}; border-radius: 10px; padding: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
//                     <div>
//                         <div style="font-size: 11px; font-weight: bold; color: ${mauVien}; margin-bottom: 6px; text-transform: uppercase;">${textBadgeTrangThai}</div>
//                         <h4 style="margin: 0 0 10px 0; color: #2c3e50; font-size: 15px; line-height: 1.4;">${nv.ten_nhiem_vu}</h4>
//                         <div style="background: #f8f9fa; border-radius: 6px; padding: 8px; margin-bottom: 10px; font-size: 12px; color: #666;">
//                             <div>🏫 <b>Lớp:</b> ${tenLopHienThi}</div>
//                             <div>👤 <b>Thầy/Cô:</b> ${tenGV}</div>
//                             <div style="color: #1a73e8; margin-top: 2px;">📊 <b>Cấu trúc:</b> ${cauTrucHL}</div>
//                         </div>
//                         <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 10px;">
//                             <span style="font-size: 11px; background: #e9ecef; color: #495057; padding: 2px 6px; border-radius:4px;">⏱️ ${nv.thoi_gian_lam_bai > 0 ? nv.thoi_gian_lam_bai + ' ph' : 'Tự do'}</span>
//                             <span style="font-size: 11px; background: #e9ecef; color: #495057; padding: 2px 6px; border-radius:4px;">🔄 Lượt: ${soLuotDaLam}/${gioiHanLuot === 0 ? "Vô hạn" : gioiHanLuot}</span>
//                         </div>
//                         <div style="font-size: 11px; color: #7f8c8d; margin-bottom: 12px;">
//                             <span style="color:#7f8c8d; font-weight:bold;">Hạn chót:</span> ${fTime(tDong)} <br>
//                             <span style="color:#d35400; font-style:italic;">${tDong && !daQuaHan ? tinhKhoangCachThoiGian(tDong) : ""}</span>
//                         </div>
//                     </div>
//                     <div>
//                         ${htmlKetQua}
//                         ${nutHanhDong}
//                     </div>
//                 </div>
//             `;
//         };

//         vungLamViec.innerHTML = `
//             <div id="thanh-loc-lop-goc-hoc-sing" style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 15px; padding: 10px; background: #fff; border-radius: 8px; border: 1px dashed #ced4da; align-items: center;">
//                 <span style="font-weight: bold; color: #495057; font-size: 13px;">🏫 Lớp đang xem:</span>
//                 <button class="btn-loc-lop-cua-hs active" onclick="ham_8a_16_loc_card_theo_lop_trac_nghiem('TAT_CA', this)" style="padding: 5px 12px; background: #1a73e8; color: white; border: 1px solid #1a73e8; border-radius: 15px; font-weight: bold; cursor: pointer; font-size: 12px; transition: 0.2s;">🌍 Tất cả các lớp</button>
//                 <span id="cac-nut-lop-hs-loc" style="display: flex; gap: 8px; flex-wrap: wrap;"></span>
//             </div>

//             <div style="display: flex; border-bottom: 2px solid #dee2e6; margin-bottom: 20px; gap: 5px; background: #fff; padding: 5px 5px 0 5px; border-radius: 8px 8px 0 0; flex-wrap: wrap;">
//                 <button id="btn-tab-can-lam" onclick="ham_3b_17_switch_sub_tab('CAN_LAM')" style="padding: 10px 16px; border: none; background: #28a745; color: white; font-weight: bold; font-size: 13px; border-radius: 6px 6px 0 0; cursor: pointer;">🎯 CẦN LÀM (${dsCanLam.length})</button>
//                 <button id="btn-tab-lam-lai" onclick="ham_3b_17_switch_sub_tab('LAM_LAI')" style="padding: 10px 16px; border: none; background: transparent; color: #495057; font-weight: bold; font-size: 13px; border-radius: 6px 6px 0 0; cursor: pointer;">🔄 ĐÃ LÀM (CÒN LƯỢT) (${dsLamLai.length})</button>
//                 <button id="btn-tab-chua-lam-khoa" onclick="ham_3b_17_switch_sub_tab('CHUA_LAM_KHOA')" style="padding: 10px 16px; border: none; background: transparent; color: #495057; font-weight: bold; font-size: 13px; border-radius: 6px 6px 0 0; cursor: pointer;">⬛ CHƯA LÀM (ĐÃ KHÓA) (${dsChuaLamKhoa.length})</button>
//                 <button id="btn-tab-da-lam-khoa" onclick="ham_3b_17_switch_sub_tab('DA_LAM_KHOA')" style="padding: 10px 16px; border: none; background: transparent; color: #495057; font-weight: bold; font-size: 13px; border-radius: 6px 6px 0 0; cursor: pointer;">🟥 ĐÃ LÀM (ĐÃ KHÓA) (${dsDaLamKhoa.length})</button>
//             </div>

//             <div id="vung-chua-cards-nhiem-vu" style="min-height: 200px;"></div>
//         `;

//         const khungNutLopCuaHs = document.getElementById('cac-nut-lop-hs-loc');
//         if (khungNutLopCuaHs && dataLop) {
//             khungNutLopCuaHs.innerHTML = dataLop.map(l => `<button class="btn-loc-lop-cua-hs" onclick="ham_8a_16_loc_card_theo_lop_trac_nghiem('${l.ma_lop}', this)" style="padding: 5px 12px; background: white; color: #495057; border: 1px solid #ced4da; border-radius: 15px; font-weight: bold; cursor: pointer; font-size: 12px;">🏫 ${l.ten_lop}</button>`).join('');
//         }

//         window.MaLopDangLocHienTai = 'TAT_CA';
//         window.CachedCardsCanLamHtml = dsCanLam.length === 0 ? '<div style="text-align:center; color:#7f8c8d; padding: 40px;">Hoàn thành sạch sẽ!</div>' : `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;">${dsCanLam.map(nv => renderCard(nv, 'CAN_LAM')).join('')}</div>`;
//         window.CachedCardsLamLaiHtml = dsLamLai.length === 0 ? '<div style="text-align:center; color:#7f8c8d; padding: 40px;">Không có bài tập.</div>' : `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;">${dsLamLai.map(nv => renderCard(nv, 'LAM_LAI')).join('')}</div>`;
//         window.CachedCardsChuaLamKhoaHtml = dsChuaLamKhoa.length === 0 ? '<div style="text-align:center; color:#28a745; padding: 40px;">✅ Không bỏ sót bài nào!</div>' : `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;">${dsChuaLamKhoa.map(nv => renderCard(nv, 'CHUA_LAM_KHOA')).join('')}</div>`;
//         window.CachedCardsDaLamKhoaHtml = dsDaLamKhoa.length === 0 ? '<div style="text-align:center; color:#7f8c8d; padding: 40px;">Trống.</div>' : `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;">${dsDaLamKhoa.map(nv => renderCard(nv, 'DA_LAM_KHOA')).join('')}</div>`;

//         window.ham_3b_17_switch_sub_tab('CAN_LAM');

//     } catch (error) { vungLamViec.innerHTML = `<div style="color: red; text-align: center; padding: 20px;">❌ Lỗi hệ thống: ${error.message}</div>`; }
// };







window.ham_8a_2_tab_nhiem_vu_trac_nghiem = async function () {
    const vungLamViec = document.getElementById('vung-lam-viec-hoc-sinh');
    vungLamViec.innerHTML = `<div style="text-align: center; padding: 40px;"><h3 style="color:#1a73e8;">⏳ Đang tải dữ liệu phân hệ Trắc Nghiệm...</h3></div>`;

    try {
        let dsLop = GocHocSinhState.danh_sach_ma_lop || [];
        if (dsLop.length === 0) dsLop = ["#KHONG_CO_LOP#"];

        const orQuery = dsLop.map(ma => {
            const giaTriJson = JSON.stringify([ma]);
            return `danh_sach_lop.cs."${giaTriJson.replace(/"/g, '\\"')}"`;
        }).join(',');

        // 1. TẢI KẾT QUẢ TRƯỚC ĐỂ BIẾT CÁC NHIỆM VỤ OMR ĐÃ KHÓA (trang_thai = 0)
        let demSoLuotLam = {};
        let ketQuaGanNhat = {};
        let dsMaNvDaCoKetQua = [];

        try {
            const { data: hsData } = await _supabase.from('hoc_sinh').select('tien_do_lam_bai').eq('uid', GocHocSinhState.uid).single();
            if (hsData && hsData.tien_do_lam_bai) {
                demSoLuotLam = typeof hsData.tien_do_lam_bai === 'string' ? JSON.parse(hsData.tien_do_lam_bai) : hsData.tien_do_lam_bai;
            }

            const { data: dsKQ } = await _supabase
                .from('ket_qua_trac_nghiem')
                .select('id, ma_nhiem_vu, tong_diem, thoi_gian_nop, nhan_xet_gv, trang_thai_cham, lan_thu, chi_tiet, chi_tiet_lam_bai')
                .eq('uid_hoc_sinh', GocHocSinhState.uid)
                .order('thoi_gian_nop', { ascending: true });

            if (dsKQ) {
                dsKQ.forEach(kq => {
                    ketQuaGanNhat[kq.ma_nhiem_vu] = {
                        id: kq.id,
                        diem: kq.tong_diem,
                        tong_diem: kq.tong_diem,
                        thoi_gian_nop: kq.thoi_gian_nop,
                        nhan_xet_gv: kq.nhan_xet_gv,
                        trang_thai_cham: kq.trang_thai_cham,
                        lan_thu: kq.lan_thu,
                        chi_tiet: kq.chi_tiet,
                        chi_tiet_lam_bai: kq.chi_tiet_lam_bai
                    };
                    dsMaNvDaCoKetQua.push(kq.ma_nhiem_vu);
                });
            }
        } catch (e) { console.error("Lỗi lấy điểm Trắc Nghiệm:", e); }

        // 2. TẢI NHIỆM VỤ TRẮC NGHIỆM (ĐANG MỞ + BỔ SUNG BÀI OMR ĐÃ KHÓA CÓ KẾT QUẢ)
        try {
            const { data: dsNV, error: errNV } = await _supabase
                .from('nhiem_vu_trac_nghiem')
                .select('*')
                .eq('trang_thai', 1)
                .or(orQuery)
                .order('ngay_tao', { ascending: false });

            if (errNV) throw errNV;
            let dsTongHop = dsNV || [];

            const maNvOmrCanLay = [...new Set(dsMaNvDaCoKetQua.filter(m => {
                const kq = ketQuaGanNhat[m];
                const isOmrByFn = typeof window.ham_8a_omr_la_nhiem_vu_omr === 'function'
                    ? window.ham_8a_omr_la_nhiem_vu_omr(null, kq)
                    : false;
                return String(m || '').startsWith('NV_OMR_') || isOmrByFn;
            }))];

            if (maNvOmrCanLay.length > 0) {
                const { data: dsNvOmr } = await _supabase
                    .from('nhiem_vu_trac_nghiem')
                    .select('*')
                    .in('ma_nhiem_vu', maNvOmrCanLay);

                if (dsNvOmr && dsNvOmr.length > 0) {
                    const mapNv = new Map(dsTongHop.map(x => [x.ma_nhiem_vu, x]));
                    dsNvOmr.forEach(x => mapNv.set(x.ma_nhiem_vu, x));
                    dsTongHop = Array.from(mapNv.values());
                }
            }

            GocHocSinhState.danhSachNhiemVu = dsTongHop;

            if (typeof window.ham_8a_omr_nap_bo_sung_da_lam_khoa === 'function') {
                GocHocSinhState.danhSachNhiemVu = await window.ham_8a_omr_nap_bo_sung_da_lam_khoa(
                    GocHocSinhState.uid,
                    GocHocSinhState.danhSachNhiemVu,
                    ketQuaGanNhat,
                    demSoLuotLam
                );
            }
        } catch (error) { console.error("Lỗi lấy NV Trắc Nghiệm:", error); }

        // Tải từ điển lớp học và danh sách UID giáo viên
        let tuDienLop = {}; let tuDienGv = {}; let tapUidGv = new Set();
        const { data: dataLop } = await _supabase.from('lop_hoc').select('ma_lop, ten_lop, uid_gv_tao').in('ma_lop', dsLop);
        if (dataLop) {
            dataLop.forEach(l => { tuDienLop[l.ma_lop] = l.ten_lop; if (l.uid_gv_tao) tapUidGv.add(l.uid_gv_tao); });
        }
        GocHocSinhState.danhSachNhiemVu.forEach(nv => { if (nv.uid_gv_tao) tapUidGv.add(nv.uid_gv_tao); });
        if (tapUidGv.size > 0) {
            const { data: dataGv } = await _supabase.from('hoc_sinh').select('uid, ten').in('uid', Array.from(tapUidGv));
            if (dataGv) { dataGv.forEach(gv => tuDienGv[gv.uid] = gv.ten); }
        }

        // TỰ ĐỘNG TẢI CẤU TRÚC ĐỀ TỪ BẢNG HỌC LIỆU TRẮC NGHIỆM
        let tuDienCauTruc = {};
        let tapMaHocLieu = new Set();
        GocHocSinhState.danhSachNhiemVu.forEach(nv => { if (nv.ma_hoc_lieu) tapMaHocLieu.add(nv.ma_hoc_lieu); });

        if (tapMaHocLieu.size > 0) {
            try {
                const { data: dataHL } = await _supabase
                    .from('hoc_lieu_trac_nghiem')
                    .select('ma_hoc_lieu, metadata')
                    .in('ma_hoc_lieu', Array.from(tapMaHocLieu));

                if (dataHL) {
                    dataHL.forEach(hl => {
                        if (hl.metadata) {
                            try {
                                const meta = typeof hl.metadata === 'string' ? JSON.parse(hl.metadata) : hl.metadata;
                                if (meta && meta.cau_truc) {
                                    tuDienCauTruc[hl.ma_hoc_lieu] = meta.cau_truc;
                                }
                            } catch (e) { console.error("Lỗi phân giải metadata của học liệu:", hl.ma_hoc_lieu, e); }
                        }
                    });
                }
            } catch (errHL) { console.error("Lỗi lấy thông tin học liệu cấu trúc:", errHL); }
        }

        // 3. LOGIC PHÂN LOẠI CHÍNH XÁC (DỰA VÀO LƯỢT, THỜI GIAN & BÀI OMR ĐÃ KHÓA)
        const now = new Date();
        let dsCanLam = [], dsLamLai = [], dsChuaLamKhoa = [], dsDaLamKhoa = [];
        const anToanThoiGian = (chuoiThoiGian) => chuoiThoiGian ? new Date(chuoiThoiGian) : null;

        GocHocSinhState.danhSachNhiemVu.forEach(nv => {
            const tDong = anToanThoiGian(nv.thoi_gian_dong);
            const kqLatest = (typeof window.ham_8a_omr_tim_kq_khop === 'function'
                ? window.ham_8a_omr_tim_kq_khop(ketQuaGanNhat, nv.ma_nhiem_vu)
                : null) || ketQuaGanNhat[nv.ma_nhiem_vu];

            const isOmrKhoa = Boolean(
                nv?.cau_hinh_dap_an?.nguon === 'omr' ||
                nv?.metadata?.nguon === 'omr' ||
                nv?.metadata?.ma_omr ||
                String(nv.ma_nhiem_vu || '').startsWith('NV_OMR_')
            ) && Boolean(kqLatest);

            const soLuotDaLam = isOmrKhoa ? Math.max(1, demSoLuotLam[nv.ma_nhiem_vu] || 0) : (demSoLuotLam[nv.ma_nhiem_vu] || 0);
            const gioiHanLuot = parseInt(nv.so_luot_lam_bai) || 0;
            const daQuaHan = (tDong && now.getTime() > tDong.getTime());
            const daHetLuot = isOmrKhoa || (gioiHanLuot > 0 && soLuotDaLam >= gioiHanLuot);

            if (soLuotDaLam === 0) {
                if (daQuaHan) { dsChuaLamKhoa.push(nv); } else { dsCanLam.push(nv); }
            } else {
                if (daQuaHan || daHetLuot) { dsDaLamKhoa.push(nv); } else { dsLamLai.push(nv); }
            }
        });

        const tinhKhoangCachThoiGian = (targetDate) => {
            if (!targetDate) return "";
            const diff = targetDate.getTime() - now.getTime();
            const d = Math.floor(Math.abs(diff) / (1000 * 60 * 60 * 24));
            const h = Math.floor((Math.abs(diff) / (1000 * 60 * 60)) % 24);
            const m = Math.floor((Math.abs(diff) / (1000 * 60)) % 60);
            let str = "";
            if (d > 0) str += `${d} ngày `; if (h > 0) str += `${h} giờ `; if (m > 0 && d === 0) str += `${m} phút`;
            return diff > 0 ? `(Còn ${str || "vài giây"})` : `(Đã đóng ${str || "vài giây"} trước)`;
        };

        const renderCard = (nv, dinhDangTab) => {
            const tDong = anToanThoiGian(nv.thoi_gian_dong);
            const fTime = (d) => d ? d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : "Không quy định";

            let tenLopHienThi = "Không xác định"; let chuoiMangLopGoc = "[]";
            try {
                const mangLopCuaNV = typeof nv.danh_sach_lop === 'string' ? JSON.parse(nv.danh_sach_lop) : (nv.danh_sach_lop || []);
                chuoiMangLopGoc = JSON.stringify(mangLopCuaNV);
                const cacLopKhop = mangLopCuaNV.filter(m => dsLop.includes(m)).map(m => tuDienLop[m] || m);
                if (cacLopKhop.length > 0) tenLopHienThi = cacLopKhop.join(', ');
            } catch (e) { }

            const tenGV = tuDienGv[nv.uid_gv_tao] || "Thầy/Cô";
            const cauTrucHL = tuDienCauTruc[nv.ma_hoc_lieu] || "Chưa có cấu trúc";

            const kqLatest = (typeof window.ham_8a_omr_tim_kq_khop === 'function'
                ? window.ham_8a_omr_tim_kq_khop(ketQuaGanNhat, nv.ma_nhiem_vu)
                : null) || ketQuaGanNhat[nv.ma_nhiem_vu];

            const isOmrKhoa = Boolean(
                nv?.cau_hinh_dap_an?.nguon === 'omr' ||
                nv?.metadata?.nguon === 'omr' ||
                nv?.metadata?.ma_omr ||
                String(nv.ma_nhiem_vu || '').startsWith('NV_OMR_')
            ) && Boolean(kqLatest);

            if (dinhDangTab === 'DA_LAM_KHOA' && isOmrKhoa
                && typeof window.ham_8a_omr_render_card_da_lam_khoa === 'function') {
                return window.ham_8a_omr_render_card_da_lam_khoa(nv, kqLatest, {
                    lopText: tenLopHienThi,
                    gvText: tenGV,
                    chuoiMangLopGoc
                });
            }

            const soLuotDaLam = isOmrKhoa ? Math.max(1, demSoLuotLam[nv.ma_nhiem_vu] || 0) : (demSoLuotLam[nv.ma_nhiem_vu] || 0);
            const gioiHanLuot = nv.so_luot_lam_bai || 0;
            const daQuaHan = (tDong && now.getTime() > tDong.getTime());
            const daHetLuot = isOmrKhoa || (gioiHanLuot > 0 && soLuotDaLam >= gioiHanLuot);

            let mauVien = "#28a745", textBadgeTrangThai = "";
            if (dinhDangTab === 'CHUA_LAM_KHOA') { mauVien = "#7f8c8d"; textBadgeTrangThai = "⬛ CHƯA LÀM (QUÁ HẠN)"; }
            else if (dinhDangTab === 'DA_LAM_KHOA') { mauVien = "#e74c3c"; textBadgeTrangThai = isOmrKhoa ? "🟥 ĐÃ CHẤM OMR (ĐÃ KHÓA)" : "🟥 ĐÃ LÀM (ĐÃ KHÓA)"; }
            else if (dinhDangTab === 'LAM_LAI') { mauVien = "#00b4d8"; textBadgeTrangThai = "🟨 ĐÃ LÀM (CÒN LƯỢT)"; }
            else { mauVien = "#28a745"; textBadgeTrangThai = "🟩 CHƯA LÀM (MỚI)"; }

            let htmlKetQua = "";
            if (kqLatest && (soLuotDaLam > 0 || isOmrKhoa)) {
                htmlKetQua = `
                    <div style="background: #fffdf5; border: 1px dashed #f39c12; border-radius: 8px; padding: 10px; margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <div style="font-size: 10px; color: #d35400; font-weight: bold;">⭐ ĐIỂM SỐ ĐÃ ĐẠT:</div>
                                <div style="color: #c0392b; font-size: 20px; font-weight: 900;">${kqLatest.diem !== undefined ? kqLatest.diem : (kqLatest.tong_diem || '-')} <span style="font-size: 11px; font-weight: normal; color: #666;">điểm</span></div>
                            </div>
                            <button onclick="ham_8a_13_xem_lai_ket_qua_trac_nghiem('${nv.ma_nhiem_vu}', '${kqLatest.id}')" style="padding: 5px 10px; background: white; color: #d35400; border: 1px solid #d35400; border-radius: 4px; font-weight: bold; font-size: 11px; cursor: pointer;">👁️ XEM PHIẾU / GIẢI</button>
                        </div>
                    </div>
                `;
            }

            let nutHanhDong = "";
            if (dinhDangTab === 'CHUA_LAM_KHOA') {
                const safeName = (nv.ten_nhiem_vu || "Nhiệm vụ").replace(/'/g, "\\'");
                nutHanhDong = `<button onclick="ham_8a_15_xin_luot_lam_bai_trac_nghiem('${nv.ma_nhiem_vu}', '${safeName}', 'QUA_HAN')" style="width: 100%; padding: 11px; background: #7f8c8d; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">🙋 XIN NỘP QUÁ HẠN</button>`;
            } else if (dinhDangTab === 'DA_LAM_KHOA') {
                if (isOmrKhoa) {
                    nutHanhDong = `<button disabled style="width: 100%; padding: 11px; background: #6c757d; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: not-allowed; opacity: 0.85;">🔒 ĐÃ CHẤM OMR (KHÓA NỘP LẠI)</button>`;
                } else {
                    const safeName = (nv.ten_nhiem_vu || "Nhiệm vụ").replace(/'/g, "\\'");
                    const loaiXin = (daHetLuot && !daQuaHan) ? "HET_LUOT" : "QUA_HAN";
                    const btnText = (daHetLuot && !daQuaHan) ? "🙋 XIN THÊM LƯỢT LÀM" : "🙋 XIN GỠ ĐIỂM QUÁ HẠN";
                    nutHanhDong = `<button onclick="ham_8a_15_xin_luot_lam_bai_trac_nghiem('${nv.ma_nhiem_vu}', '${safeName}', '${loaiXin}')" style="width: 100%; padding: 11px; background: #e74c3c; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">${btnText}</button>`;
                }
            } else if (dinhDangTab === 'LAM_LAI') {
                nutHanhDong = `<button onclick="ham_8a_24_vao_lam_bai_trac_nghiem('${nv.ma_nhiem_vu}')" style="width: 100%; padding: 11px; background: #00b4d8; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">🔄 LÀM LẠI LẦN NỮA</button>`;
            } else {
                nutHanhDong = `<button onclick="ham_8a_24_vao_lam_bai_trac_nghiem('${nv.ma_nhiem_vu}')" style="width: 100%; padding: 11px; background: #28a745; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">🚀 VÀO LÀM BÀI</button>`;
            }

            return `
                <div class="card-nhiem-vu-hs" data-mangs-lop='${chuoiMangLopGoc}' style="background: white; border: 1px solid #e0e0e0; border-top: 4px solid ${mauVien}; border-radius: 10px; padding: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <div style="font-size: 11px; font-weight: bold; color: ${mauVien}; margin-bottom: 6px; text-transform: uppercase;">${textBadgeTrangThai}</div>
                        <h4 style="margin: 0 0 10px 0; color: #2c3e50; font-size: 15px; line-height: 1.4;">${nv.ten_nhiem_vu}</h4>
                        <div style="background: #f8f9fa; border-radius: 6px; padding: 8px; margin-bottom: 10px; font-size: 12px; color: #666;">
                            <div>🏫 <b>Lớp:</b> ${tenLopHienThi}</div>
                            <div>👤 <b>Thầy/Cô:</b> ${tenGV}</div>
                            <div style="color: #1a73e8; margin-top: 2px;">📊 <b>Cấu trúc:</b> ${cauTrucHL}</div>
                        </div>
                        <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 10px;">
                            <span style="font-size: 11px; background: #e9ecef; color: #495057; padding: 2px 6px; border-radius:4px;">⏱️ ${nv.thoi_gian_lam_bai > 0 ? nv.thoi_gian_lam_bai + ' ph' : 'Tự do'}</span>
                            <span style="font-size: 11px; background: #e9ecef; color: #495057; padding: 2px 6px; border-radius:4px;">🔄 Lượt: ${soLuotDaLam}/${gioiHanLuot === 0 ? "Vô hạn" : gioiHanLuot}</span>
                        </div>
                        <div style="font-size: 11px; color: #7f8c8d; margin-bottom: 12px;">
                            <span style="color:#7f8c8d; font-weight:bold;">Hạn chót:</span> ${fTime(tDong)} <br>
                            <span style="color:#d35400; font-style:italic;">${tDong && !daQuaHan ? tinhKhoangCachThoiGian(tDong) : ""}</span>
                        </div>
                    </div>
                    <div>
                        ${htmlKetQua}
                        ${nutHanhDong}
                    </div>
                </div>
            `;
        };

        vungLamViec.innerHTML = `
            <div id="thanh-loc-lop-goc-hoc-sing" style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 15px; padding: 10px; background: #fff; border-radius: 8px; border: 1px dashed #ced4da; align-items: center;">
                <span style="font-weight: bold; color: #495057; font-size: 13px;">🏫 Lớp đang xem:</span>
                <button class="btn-loc-lop-cua-hs active" onclick="ham_8a_16_loc_card_theo_lop_trac_nghiem('TAT_CA', this)" style="padding: 5px 12px; background: #1a73e8; color: white; border: 1px solid #1a73e8; border-radius: 15px; font-weight: bold; cursor: pointer; font-size: 12px; transition: 0.2s;">🌍 Tất cả các lớp</button>
                <span id="cac-nut-lop-hs-loc" style="display: flex; gap: 8px; flex-wrap: wrap;"></span>
            </div>

            <div style="display: flex; border-bottom: 2px solid #dee2e6; margin-bottom: 20px; gap: 5px; background: #fff; padding: 5px 5px 0 5px; border-radius: 8px 8px 0 0; flex-wrap: wrap;">
                <button id="btn-tab-can-lam" onclick="ham_3b_17_switch_sub_tab('CAN_LAM')" style="padding: 10px 16px; border: none; background: #28a745; color: white; font-weight: bold; font-size: 13px; border-radius: 6px 6px 0 0; cursor: pointer;">🎯 CẦN LÀM (${dsCanLam.length})</button>
                <button id="btn-tab-lam-lai" onclick="ham_3b_17_switch_sub_tab('LAM_LAI')" style="padding: 10px 16px; border: none; background: transparent; color: #495057; font-weight: bold; font-size: 13px; border-radius: 6px 6px 0 0; cursor: pointer;">🔄 ĐÃ LÀM (CÒN LƯỢT) (${dsLamLai.length})</button>
                <button id="btn-tab-chua-lam-khoa" onclick="ham_3b_17_switch_sub_tab('CHUA_LAM_KHOA')" style="padding: 10px 16px; border: none; background: transparent; color: #495057; font-weight: bold; font-size: 13px; border-radius: 6px 6px 0 0; cursor: pointer;">⬛ CHƯA LÀM (ĐÃ KHÓA) (${dsChuaLamKhoa.length})</button>
                <button id="btn-tab-da-lam-khoa" onclick="ham_3b_17_switch_sub_tab('DA_LAM_KHOA')" style="padding: 10px 16px; border: none; background: transparent; color: #495057; font-weight: bold; font-size: 13px; border-radius: 6px 6px 0 0; cursor: pointer;">🟥 ĐÃ LÀM (ĐÃ KHÓA) (${dsDaLamKhoa.length})</button>
            </div>

            <div id="vung-chua-cards-nhiem-vu" style="min-height: 200px;"></div>
        `;

        const khungNutLopCuaHs = document.getElementById('cac-nut-lop-hs-loc');
        if (khungNutLopCuaHs && dataLop) {
            khungNutLopCuaHs.innerHTML = dataLop.map(l => `<button class="btn-loc-lop-cua-hs" onclick="ham_8a_16_loc_card_theo_lop_trac_nghiem('${l.ma_lop}', this)" style="padding: 5px 12px; background: white; color: #495057; border: 1px solid #ced4da; border-radius: 15px; font-weight: bold; cursor: pointer; font-size: 12px;">🏫 ${l.ten_lop}</button>`).join('');
        }

        window.MaLopDangLocHienTai = 'TAT_CA';
        window.CachedCardsCanLamHtml = dsCanLam.length === 0 ? '<div style="text-align:center; color:#7f8c8d; padding: 40px;">Hoàn thành sạch sẽ!</div>' : `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;">${dsCanLam.map(nv => renderCard(nv, 'CAN_LAM')).join('')}</div>`;
        window.CachedCardsLamLaiHtml = dsLamLai.length === 0 ? '<div style="text-align:center; color:#7f8c8d; padding: 40px;">Không có bài tập.</div>' : `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;">${dsLamLai.map(nv => renderCard(nv, 'LAM_LAI')).join('')}</div>`;
        window.CachedCardsChuaLamKhoaHtml = dsChuaLamKhoa.length === 0 ? '<div style="text-align:center; color:#28a745; padding: 40px;">✅ Không bỏ sót bài nào!</div>' : `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;">${dsChuaLamKhoa.map(nv => renderCard(nv, 'CHUA_LAM_KHOA')).join('')}</div>`;
        window.CachedCardsDaLamKhoaHtml = dsDaLamKhoa.length === 0 ? '<div style="text-align:center; color:#7f8c8d; padding: 40px;">Trống.</div>' : `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;">${dsDaLamKhoa.map(nv => renderCard(nv, 'DA_LAM_KHOA')).join('')}</div>`;

        window.ham_3b_17_switch_sub_tab('CAN_LAM');

    } catch (error) { vungLamViec.innerHTML = `<div style="color: red; text-align: center; padding: 20px;">❌ Lỗi hệ thống: ${error.message}</div>`; }
};



// [Nhãn thời gian: 13:21 - Ngày 28/05/2026] - Hàm 8.3: Tab Luyện tập tự do (ĐÃ CHẶN NHIỆM VỤ ẢO CỦA PHÒNG LIVE)
window.ham_8a_3_tab_luyen_tap_tu_do_trac_nghiem = async function () {
    const vungLamViec = document.getElementById('vung-lam-viec-hoc-sinh');
    vungLamViec.innerHTML = `<div style="text-align: center; padding: 40px;"><h3 style="color:#17a2b8;">⏳ Đang tải danh sách bài tự luyện...</h3></div>`;

    try {
        // 1. Kéo toàn bộ nhiệm vụ mang nhãn TỰ DO từ server
        const { data: dsNV, error: errNV } = await _supabase
            .from('nhiem_vu_trac_nghiem')
            .select('*')
            .eq('trang_thai', 1)
            .contains('danh_sach_lop', '["#LUYEN_TAP_TU_DO#"]')
            .order('ngay_tao', { ascending: false });

        if (errNV) throw errNV;

        // 🌟 2. MÀNG LỌC BẢO MẬT: CHẶN CÁC NHIỆM VỤ CỦA ĐẤU TRƯỜNG LIVE LỌT VÀO ĐÂY
        // Chỉ giữ lại những nhiệm vụ mà mã KHÔNG bắt đầu bằng chữ "LIVE_"
        const dsTuLuyenThucSu = (dsNV || []).filter(nv => !nv.ma_nhiem_vu.startsWith('LIVE_'));

        if (dsTuLuyenThucSu.length === 0) {
            vungLamViec.innerHTML = `<div style="text-align: center; padding: 40px; color: #666; font-style: italic;">🍃 Hiện tại chưa có bài tập tự luyện nào đang mở.</div>`;
            return;
        }

        // 3. Kéo kết quả điểm số để xem tiến độ (Giống hệt logic hàm 8.2)
        let demSoLuotLam = {};
        const { data: hsData } = await _supabase.from('hoc_sinh').select('tien_do_lam_bai').eq('uid', GocHocSinhState.uid).single();
        if (hsData && hsData.tien_do_lam_bai) {
            demSoLuotLam = typeof hsData.tien_do_lam_bai === 'string' ? JSON.parse(hsData.tien_do_lam_bai) : hsData.tien_do_lam_bai;
        }

        // 4. Render giao diện các Card Tự luyện
        let htmlCards = `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px; padding-top: 10px;">`;

        dsTuLuyenThucSu.forEach(nv => {
            const soLuotDaLam = demSoLuotLam[nv.ma_nhiem_vu] || 0;
            const textLuot = nv.so_luot_lam_bai > 0 ? `${soLuotDaLam}/${nv.so_luot_lam_bai}` : `${soLuotDaLam}/Vô hạn`;

            let btnAction = `<button onclick="ham_8a_7_cua_an_ninh('${nv.ma_nhiem_vu}')" style="width: 100%; padding: 10px; background: #17a2b8; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">🚀 VÀO LUYỆN TẬP</button>`;

            if (nv.so_luot_lam_bai > 0 && soLuotDaLam >= nv.so_luot_lam_bai) {
                btnAction = `<button disabled style="width: 100%; padding: 10px; background: #e9ecef; color: #dc3545; border: none; border-radius: 6px; font-weight: bold; cursor: not-allowed;">🛑 ĐÃ HẾT LƯỢT</button>`;
            } else if (soLuotDaLam > 0) {
                btnAction = `<button onclick="ham_8a_7_cua_an_ninh('${nv.ma_nhiem_vu}')" style="width: 100%; padding: 10px; background: #00b4d8; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">🔄 LUYỆN TẬP LẠI</button>`;
            }

            htmlCards += `
                <div style="background: white; border: 1px solid #e0e0e0; border-top: 4px solid #17a2b8; border-radius: 10px; padding: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <div style="font-size: 11px; font-weight: bold; color: #17a2b8; margin-bottom: 6px;">🌍 KHU TỰ LUYỆN</div>
                        <h4 style="margin: 0 0 10px 0; color: #2c3e50; font-size: 15px; line-height: 1.4;">${nv.ten_nhiem_vu}</h4>
                        <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 15px;">
                            <span style="font-size: 11px; background: #e9ecef; color: #495057; padding: 2px 6px; border-radius:4px;">⏱️ ${nv.thoi_gian_lam_bai > 0 ? nv.thoi_gian_lam_bai + ' ph' : 'Tự do'}</span>
                            <span style="font-size: 11px; background: #e9ecef; color: #495057; padding: 2px 6px; border-radius:4px;">🔄 Lượt: ${textLuot}</span>
                        </div>
                    </div>
                    <div>${btnAction}</div>
                </div>
            `;
        });

        htmlCards += `</div>`;
        vungLamViec.innerHTML = htmlCards;

    } catch (error) {
        vungLamViec.innerHTML = `<div style="color: red; text-align: center; padding: 20px;">❌ Lỗi hệ thống: ${error.message}</div>`;
    }
};


// =====================================================================
// Hàm 8.7: Cửa An Ninh - Kiểm tra lượt làm và Xác nhận vào thi (ĐỒNG BỘ TIẾN ĐỘ)
// =====================================================================
async function ham_8a_7_cua_an_ninh(maNhiemVu) {
    // 1. Tìm thông tin nhiệm vụ trong danh sách đã tải về ở GocHocSinhState
    const nv = GocHocSinhState.danhSachNhiemVu.find(item => item.ma_nhiem_vu === maNhiemVu);
    if (!nv) return alert("Lỗi: Không tìm thấy dữ liệu bài tập!");

    // Hiện hiệu ứng chờ mạng nhẹ tránh việc học sinh click double spam
    Swal.fire({
        title: '⏳ Đang xác thực phòng thi...',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
    });

    try {
        // =====================================================================
        // 🌟 SỬA ĐỔI CỐT LÕI: Đọc số lượt đã làm từ bộ đếm tiến độ của bảng hoc_sinh
        // =====================================================================
        const { data: hsData, error } = await _supabase
            .from('hoc_sinh')
            .select('tien_do_lam_bai')
            .eq('uid', GocHocSinhState.uid)
            .single();

        if (error) throw error;

        let demSoLuotLam = {};
        if (hsData && hsData.tien_do_lam_bai) {
            demSoLuotLam = typeof hsData.tien_do_lam_bai === 'string'
                ? JSON.parse(hsData.tien_do_lam_bai)
                : hsData.tien_do_lam_bai;
        }

        // Đọc số lượt đã làm thực tế từ object tiến độ JSON của thầy
        const soLuotHienTai = demSoLuotLam[maNhiemVu] || 0;
        const gioiHanLuot = nv.so_luot_lam_bai || 0; // 0 là vô hạn

        // Chặn lại nếu đã làm hết số lượt cho phép
        if (gioiHanLuot > 0 && soLuotHienTai >= gioiHanLuot) {
            return Swal.fire({
                icon: 'error',
                title: 'Hết lượt làm bài!',
                text: `Bài tập này giới hạn ${gioiHanLuot} lượt làm. Em đã hoàn thành đủ số lượt.`,
                confirmButtonColor: '#d33'
            });
        }

        // 🌟 LƯU LẠI LẦN THI ĐỂ DÙNG LÚC NỘP BÀI (Hàm 8.11)
        window.LanThuHienTai = soLuotHienTai + 1;

        // 3. Hiện bảng thông tin xác nhận tâm lý cho học sinh (GIỮ NGUYÊN HOÀN TOÀN CỦA THẦY)
        const thoiGianHienThi = nv.thoi_gian_lam_bai > 0 ? `${nv.thoi_gian_lam_bai} phút` : "Tự do";

        Swal.fire({
            title: 'XÁC NHẬN VÀO LÀM BÀI',
            html: `
                <div style="text-align: left; background: #f8f9fa; padding: 15px; border-radius: 8px; border: 1px solid #ddd; font-size: 14px;">
                    <p>📝 <b>Nhiệm vụ:</b> <span style="color:#1a73e8; font-weight: bold;">${nv.ten_nhiem_vu}</span></p>
                    <p>⏱️ <b>Thời gian:</b> ${thoiGianHienThi}</p>
                    <p>🔄 <b>Lượt làm:</b> Lần thứ ${window.LanThuHienTai} (Tối đa: ${gioiHanLuot == 0 ? "Vô hạn" : gioiHanLuot})</p>
                    <hr>
                    <p style="color: #d32f2f; font-weight: bold; font-style: italic; margin:0;">⚠️ Lưu ý: Kết quả các lần trước sẽ xóa, đồng hồ sẽ bắt đầu đếm ngược ngay khi em bấm nút BẮT ĐẦU.</p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#28a745',
            cancelButtonColor: '#6c757d',
            confirmButtonText: '🚀 BẮT ĐẦU LÀM BÀI',
            cancelButtonText: 'Để sau'
        }).then((result) => {
            if (result.isConfirmed) {
                // Chuyển sang Hàm 8.8 gốc của thầy: Khởi tạo phòng thi và bốc đề
                ham_8a_8_khoi_tao_phong_thi_trac_nghiem(nv);
            }
        });

    } catch (err) {
        Swal.fire({ icon: 'error', title: 'Lỗi kiểm tra an ninh', text: err.message });
    }
}


// // ==============================================================

// // Hàm 8.8: Khởi tạo Phòng thi (BẢO MẬT TUYỆT ĐỐI - KHÔNG ĐỤNG ĐẾN ĐÁP ÁN)
// // ==============================================================
// async function ham_8a_8_khoi_tao_phong_thi_trac_nghiem(nv) {
//     const vungLamViec = document.getElementById('dashboard-container');
//     vungLamViec.innerHTML = `
//         <div style="text-align: center; padding: 100px;">
//             <div style="border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto;"></div>
//             <h3 style="margin-top:20px; color:#1a73e8;">⚡ Đang nạp đề thi bảo mật...</h3>
//             <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
//         </div>
//     `;

//     try {
//         const maHocLieu = nv.ma_hoc_lieu;
//         if (!maHocLieu) throw new Error("Nhiệm vụ này chưa được gắn Học liệu!");

//         // =========================================================
//         // 1. CHỈ LẤY DUY NHẤT LINK GITHUB (CẤM GỌI danh_sach_cau_hoi)
//         // =========================================================
//         const { data: dataHocLieu, error: errHL } = await _supabase
//             .from('hoc_lieu_trac_nghiem')
//             .select('ma_hoc_lieu, url_github') // 🔒 KHOÁ CHẶT: Tuyệt đối không select cột chứa đáp án
//             .eq('ma_hoc_lieu', maHocLieu)
//             .single();

//         if (errHL) throw errHL;

//         // =========================================================
//         // 2. TÍNH TOÁN ĐƯỜNG LINK GITHUB CHUẨN XÁC
//         // =========================================================
//         let urlFileGitHub = dataHocLieu.url_github;

//         if (!urlFileGitHub) {
//             let maDeGoc = maHocLieu;
//             if (maHocLieu.startsWith("HL_DE_")) {
//                 maDeGoc = maHocLieu.replace("HL_DE_", "");
//             }
//             const LINK_GITHUB_GOC = "https://ducchinh2308.github.io/LuyenToan2308";
//             urlFileGitHub = `${LINK_GITHUB_GOC}/Kho_De_Thi/${maDeGoc}/DeThi_${maDeGoc}.json`;
//         }

//         //console.log("🔍 Đang tải nội dung đề thô từ:", urlFileGitHub);

//         // =========================================================
//         // 3. TẢI ĐỀ THI SẠCH (KHÔNG ĐÁP ÁN) TỪ GITHUB
//         // =========================================================
//         const response = await fetch(urlFileGitHub);
//         if (!response.ok) {
//             throw new Error("Không tải được đề! Thầy hãy kiểm tra xem Github đã đồng bộ chưa.\nLink: " + urlFileGitHub);
//         }

//         const dataGitHub = await response.json();
//         // Lấy danh sách câu hỏi trực tiếp từ file Github (Chỉ có nội dung, không có đáp án)
//         const dsNoiDungGH = dataGitHub.danhSachCauHoi || dataGitHub.danh_sach_cau_hoi || [];

//         if (dsNoiDungGH.length === 0) throw new Error("File đề trên Github đang bị trống!");

        

//         // =========================================================
//         // 4. TRỘN ĐỀ CÓ ĐIỀU KIỆN (CHỈ XÁO KHI KHÔNG PHẢI LIVE QUIZ)
//         // =========================================================
//         let deThiDaTron;
//         const isLive = (window.DangKhoiTaoLiveQuiz === true);

//         if (isLive) {
//             // NẾU LÀ THI LIVE: Giữ nguyên thứ tự tuyệt đối
//             deThiDaTron = dsNoiDungGH;
//         } else {
//             // NẾU LÀ NHIỆM VỤ THƯỜNG: Xáo trộn bình thường
//             deThiDaTron = ham_8a_9_tron_de_thi_trac_nghiem(dsNoiDungGH);
//         }



//         // Lấy đường dẫn thư mục chứa đề thi để xử lý Hình Ảnh
//         const baseUrlHinhAnh = urlFileGitHub.substring(0, urlFileGitHub.lastIndexOf('/')) + "/HinhAnh";

//         // =========================================================
//         // 5. TÍNH LƯỢT VÀ TẠO BẢN NHÁP (CHỐNG GIAN LẬN THOÁT ĐỀ)
//         // =========================================================
//         const maNhiemVuThuc = nv.ma_nhiem_vu || nv.maNhiemVu || maHocLieu;

//         const { count, error: countErr } = await _supabase
//             .from('ket_qua_trac_nghiem')
//             .select('*', { count: 'exact', head: true })
//             .eq('uid_hoc_sinh', GocHocSinhState.uid)
//             .eq('ma_nhiem_vu', maNhiemVuThuc);

//         const lanThuHienTai = (count || 0) + 1;

//         // Ghi nhận ngay 1 phiên làm bài trên Database
//         const { data: recordNhao, error: errNhao } = await _supabase
//             .from('ket_qua_trac_nghiem')
//             .insert([{
//                 uid_hoc_sinh: GocHocSinhState.uid,
//                 ma_nhiem_vu: maNhiemVuThuc,
//                 lan_thu: lanThuHienTai,
//                 tong_diem: 0,
//                 chi_tiet_lam_bai: [],
//                 thoi_gian_lam_bai: "0 phút 0 giây",
//                 thoi_gian_nop: new Date().toISOString()
//             }])
//             .select('id')
//             .single();

//         if (errNhao) throw errNhao;

        
//         //// =========================================================
//         //// 6. MỞ GIAO DIỆN THI
//         //// =========================================================
//         //ham_8a_10_ve_giao_dien_lam_bai_trac_nghiem();
//         // Lưu toàn bộ vào RAM trình duyệt
//         window.PhienLamBai = {
//             id_ket_qua_database: recordNhao.id,
//             ma_nhiem_vu: maNhiemVuThuc,
//             ten_nhiem_vu: nv.ten_nhiem_vu || nv.tenDe || nv.tenHocLieu || "Bài Luyện Tập",
//             thoi_gian_con_lai: (nv.thoi_gian_lam_bai || nv.thoi_gian || nv.thoiGian || 90) * 60,
//             tong_so_cau: deThiDaTron.length,
//             danh_sach_cau_hoi: deThiDaTron,
//             dap_an_hoc_sinh: {},
//             id_timer: null,
//             base_url_anh: baseUrlHinhAnh
//         };

//         // 🌟 [CẤY CHIP 1] CẤP THẺ VIP NẾU LÀ TRẬN LIVE QUIZ
//         window.PhienLamBai.isLiveQuiz = window.DangKhoiTaoLiveQuiz === true;
//         window.PhienLamBai.maPhongLive = window.DangKhoiTaoLiveQuiz ? window.ThongTinLiveHocSinh.maPhong : null;
//         window.DangKhoiTaoLiveQuiz = false; // Reset lại trạng thái

//         // =========================================================
//         // 6. MỞ GIAO DIỆN THI
//         // =========================================================
//         ham_8a_10_ve_giao_dien_lam_bai_trac_nghiem();


//     } catch (err) {
//         console.error("LỖI NẠP ĐỀ:", err);
//         alert("Lỗi nạp đề thi: " + err.message);
//         ham_3b_1_tai_nhiem_vu_cua_toi(GocHocSinhState.uid, GocHocSinhState.danh_sach_ma_lop, GocHocSinhState.ten);
//     }
// }

// // ==============================================================
// // Hàm 8.8: Khởi tạo Phòng thi (ĐÃ TÍCH HỢP KHÔI PHỤC AUTO-SAVE)
// // ==============================================================
// async function ham_8a_8_khoi_tao_phong_thi_trac_nghiem(nv) {
//     const vungLamViec = document.getElementById('dashboard-container');
//     vungLamViec.innerHTML = `
//         <div style="text-align: center; padding: 100px;">
//             <div style="border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto;"></div>
//             <h3 style="margin-top:20px; color:#1a73e8;">⚡ Đang nạp đề thi bảo mật...</h3>
//             <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
//         </div>
//     `;

//     try {
//         const maHocLieu = nv.ma_hoc_lieu;
//         if (!maHocLieu) throw new Error("Nhiệm vụ này chưa được gắn Học liệu!");

//         const { data: dataHocLieu, error: errHL } = await _supabase.from('hoc_lieu_trac_nghiem').select('ma_hoc_lieu, url_github').eq('ma_hoc_lieu', maHocLieu).single();
//         if (errHL) throw errHL;

//         let urlFileGitHub = dataHocLieu.url_github;
//         if (!urlFileGitHub) {
//             let maDeGoc = maHocLieu;
//             if (maHocLieu.startsWith("HL_DE_")) maDeGoc = maHocLieu.replace("HL_DE_", "");
//             const LINK_GITHUB_GOC = "https://ducchinh2308.github.io/LuyenToan2308";
//             urlFileGitHub = `${LINK_GITHUB_GOC}/Kho_De_Thi/${maDeGoc}/DeThi_${maDeGoc}.json`;
//         }

//         const response = await fetch(urlFileGitHub);
//         if (!response.ok) throw new Error("Không tải được đề! Thầy hãy kiểm tra xem Github đã đồng bộ chưa.\nLink: " + urlFileGitHub);

//         const dataGitHub = await response.json();
//         const dsNoiDungGH = dataGitHub.danhSachCauHoi || dataGitHub.danh_sach_cau_hoi || [];
//         if (dsNoiDungGH.length === 0) throw new Error("File đề trên Github đang bị trống!");

//         let deThiDaTron;
//         const isLive = (window.DangKhoiTaoLiveQuiz === true);
//         if (isLive) deThiDaTron = dsNoiDungGH;
//         else deThiDaTron = ham_8a_9_tron_de_thi_trac_nghiem(dsNoiDungGH);

//         const baseUrlHinhAnh = urlFileGitHub.substring(0, urlFileGitHub.lastIndexOf('/')) + "/HinhAnh";
//         const maNhiemVuThuc = nv.ma_nhiem_vu || nv.maNhiemVu || maHocLieu;

//         // =========================================================
//         // 🌟 [AUTO-SAVE BƯỚC 3] KIỂM TRA BÀI ĐANG LÀM DỞ VÀ TRỪ THỜI GIAN
//         // =========================================================
//         let recordIdHienTai = null;
//         let isRestore = false;
//         let thoiGianConLaiThucTe = (nv.thoi_gian_lam_bai || nv.thoi_gian || nv.thoiGian || 90) * 60; // Tính ra Giây

//         if (!isLive) {
//             // 1. Quét tìm bài thi 'dang_lam'
//             const { data: baiDangLam, error: errCheck } = await _supabase
//                 .from('ket_qua_trac_nghiem')
//                 .select('id, thoi_gian_bat_dau, chi_tiet_lam_bai')
//                 .eq('uid_hoc_sinh', GocHocSinhState.uid)
//                 .eq('ma_nhiem_vu', maNhiemVuThuc)
//                 .eq('trang_thai_lam_bai', 'dang_lam')
//                 .maybeSingle();

//             if (baiDangLam) {
//                 // Đang làm dở -> Khôi phục
//                 recordIdHienTai = baiDangLam.id;
//                 isRestore = true;

//                 // Tính toán số giây đã trôi qua kể từ lúc ấn bắt đầu lần đầu tiên
//                 if (baiDangLam.thoi_gian_bat_dau && thoiGianConLaiThucTe > 0) {
//                     const thoiGianDaQuaGiay = Math.floor((Date.now() - new Date(baiDangLam.thoi_gian_bat_dau).getTime()) / 1000);
//                     thoiGianConLaiThucTe = thoiGianConLaiThucTe - thoiGianDaQuaGiay;
//                     if (thoiGianConLaiThucTe <= 0) thoiGianConLaiThucTe = 1; // Cho 1 giây để nó tự động trigger nộp bài
//                 }

//                 // Kéo dữ liệu từ Supabase đắp xuống LocalStorage phòng khi hs đổi máy tính
//                 const keyLocal = `nhap_trac_nghiem_${GocHocSinhState.uid}_${maNhiemVuThuc}`;
//                 if (!localStorage.getItem(keyLocal) && Array.isArray(baiDangLam.chi_tiet_lam_bai)) {
//                     let dictTam = {};
//                     baiDangLam.chi_tiet_lam_bai.forEach(item => {
//                         if (item.maCau && item.luaChonHS) dictTam[item.maCau] = item.luaChonHS;
//                     });
//                     localStorage.setItem(keyLocal, JSON.stringify(dictTam));
//                 }

//             } else {
//                 // Không có bài dở -> TẠO MỚI (Logic cũ của thầy/cô)
//                 const { count } = await _supabase.from('ket_qua_trac_nghiem').select('*', { count: 'exact', head: true }).eq('uid_hoc_sinh', GocHocSinhState.uid).eq('ma_nhiem_vu', maNhiemVuThuc);
//                 const lanThuHienTai = (count || 0) + 1;

//                 const { data: recordNhao, error: errNhao } = await _supabase.from('ket_qua_trac_nghiem').insert([{
//                     uid_hoc_sinh: GocHocSinhState.uid,
//                     ma_nhiem_vu: maNhiemVuThuc,
//                     lan_thu: lanThuHienTai,
//                     tong_diem: 0,
//                     chi_tiet_lam_bai: [],
//                     thoi_gian_bat_dau: new Date().toISOString(), // Lưu mốc thời gian bắt đầu
//                     trang_thai_lam_bai: 'dang_lam',              // Bật cờ đang làm
//                     thoi_gian_nop: new Date().toISOString()
//                 }]).select('id').single();

//                 if (errNhao) throw errNhao;
//                 recordIdHienTai = recordNhao.id;
//             }
//         } else {
//             // Logic cho phòng Live
//             recordIdHienTai = "LIVE_" + Date.now();
//         }

//     //     // =========================================================
//     //     // LƯU RAM VÀ GỌI GIAO DIỆN
//     //     // =========================================================
//     //     window.PhienLamBai = {
//     //         id_ket_qua_database: recordIdHienTai,
//     //         ma_nhiem_vu: maNhiemVuThuc,
//     //         ten_nhiem_vu: nv.ten_nhiem_vu || nv.tenDe || nv.tenHocLieu || "Bài Luyện Tập",
//     //         thoi_gian_con_lai: thoiGianConLaiThucTe,
//     //         tong_so_cau: deThiDaTron.length,
//     //         danh_sach_cau_hoi: deThiDaTron,
//     //         dap_an_hoc_sinh: {},
//     //         id_timer: null,
//     //         base_url_anh: baseUrlHinhAnh
//     //     };

//     //     window.PhienLamBai.isLiveQuiz = isLive;
//     //     window.PhienLamBai.maPhongLive = isLive ? window.ThongTinLiveHocSinh.maPhong : null;
//     //     window.DangKhoiTaoLiveQuiz = false;

//     //     // Mở giao diện
//     //     ham_8a_10_ve_giao_dien_lam_bai_trac_nghiem();

//     //     // Hiện thông báo nếu đang khôi phục
//     //     if (isRestore) {
//     //         Swal.fire({
//     //             title: 'Khôi phục bài làm!',
//     //             text: 'Phát hiện bài làm đang dang dở. Các đáp án em đã chọn trước đó đang được khôi phục...',
//     //             icon: 'info',
//     //             timer: 3000,
//     //             showConfirmButton: false
//     //         });
//     //     }

//     // } catch (err) {
//     //     console.error("LỖI NẠP ĐỀ:", err);
//     //     alert("Lỗi nạp đề thi: " + err.message);
//     //     ham_3b_1_tai_nhiem_vu_cua_toi(GocHocSinhState.uid, GocHocSinhState.danh_sach_ma_lop, GocHocSinhState.ten);
//     // }
//         // =========================================================
//         // LƯU RAM VÀ GỌI GIAO DIỆN
//         // =========================================================
//         window.PhienLamBai = {
//             id_ket_qua_database: recordIdHienTai,
//             ma_nhiem_vu: maNhiemVuThuc,
//             ten_nhiem_vu: nv.ten_nhiem_vu || nv.tenDe || nv.tenHocLieu || "Bài Luyện Tập",
//             thoi_gian_con_lai: thoiGianConLaiThucTe,
//             tong_so_cau: deThiDaTron.length,
//             danh_sach_cau_hoi: deThiDaTron,
//             dap_an_hoc_sinh: {},
//             id_timer: null,
//             base_url_anh: baseUrlHinhAnh
//         };

//         window.PhienLamBai.isLiveQuiz = isLive;
//         window.PhienLamBai.maPhongLive = isLive ? window.ThongTinLiveHocSinh.maPhong : null;
//         window.DangKhoiTaoLiveQuiz = false;

//         // Mở giao diện
//         ham_8a_10_ve_giao_dien_lam_bai_trac_nghiem();

//         // 🌟 KÍCH HOẠT BỘ MÁY LƯU NHÁP (CHÍNH LÀ CHỖ CÒN THIẾU KHIẾN NÚT BỊ ĐƠ)
//         if (!isLive) {
//             // 1. Nạp mã nhiệm vụ vào bộ máy và khởi động đồng hồ 60s
//             if (typeof ham_16_3_khoi_dong_auto_save === 'function') ham_16_3_khoi_dong_auto_save(maNhiemVuThuc);

//             // 2. Khôi phục lại giao diện (Tick lại các đáp án) nếu là bài làm dở
//             setTimeout(() => {
//                 if (typeof ham_16_6_khoi_phuc_giao_dien === 'function') ham_16_6_khoi_phuc_giao_dien(maNhiemVuThuc);
//             }, 500);
//         }

//         // Hiện thông báo nếu đang khôi phục
//         if (isRestore) {
//             Swal.fire({
//                 title: 'Khôi phục bài làm!',
//                 text: 'Phát hiện bài làm đang dang dở. Các đáp án em đã chọn trước đó đang được khôi phục...',
//                 icon: 'info',
//                 timer: 4000,
//                 showConfirmButton: false
//             });
//         }

//     } catch (err) {
//         console.error("LỖI NẠP ĐỀ:", err);
//         alert("Lỗi nạp đề thi: " + err.message);
//         ham_3b_1_tai_nhiem_vu_cua_toi(GocHocSinhState.uid, GocHocSinhState.danh_sach_ma_lop, GocHocSinhState.ten);
//     }
// }



async function ham_8a_8_khoi_tao_phong_thi_trac_nghiem(nv) {
    const vungLamViec = document.getElementById('dashboard-container');
    vungLamViec.innerHTML = `
        <div style="text-align: center; padding: 100px;">
            <div style="border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto;"></div>
            <h3 style="margin-top:20px; color:#1a73e8;">⚡ Đang nạp đề thi bảo mật...</h3>
            <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
        </div>
    `;

    try {
        const maHocLieu = nv.ma_hoc_lieu;
        if (!maHocLieu) throw new Error("Nhiệm vụ này chưa được gắn Học liệu!");

        const { data: dataHocLieu, error: errHL } = await _supabase.from('hoc_lieu_trac_nghiem').select('ma_hoc_lieu, url_github').eq('ma_hoc_lieu', maHocLieu).single();
        if (errHL) throw errHL;

        let urlFileGitHub = dataHocLieu.url_github;
        if (!urlFileGitHub) {
            let maDeGoc = maHocLieu;
            if (maHocLieu.startsWith("HL_DE_")) maDeGoc = maHocLieu.replace("HL_DE_", "");
            const LINK_GITHUB_GOC = "https://ducchinh2308.github.io/LuyenToan2308";
            urlFileGitHub = `${LINK_GITHUB_GOC}/Kho_De_Thi/${maDeGoc}/DeThi_${maDeGoc}.json`;
        }

        const response = await fetch(urlFileGitHub);
        if (!response.ok) throw new Error("Không tải được đề! Thầy hãy kiểm tra xem Github đã đồng bộ chưa.\nLink: " + urlFileGitHub);

        const dataGitHub = await response.json();
        const dsNoiDungGH = dataGitHub.danhSachCauHoi || dataGitHub.danh_sach_cau_hoi || [];
        if (dsNoiDungGH.length === 0) throw new Error("File đề trên Github đang bị trống!");

        let deThiDaTron;
        const isLive = (window.DangKhoiTaoLiveQuiz === true);
        if (isLive) deThiDaTron = dsNoiDungGH;
        else deThiDaTron = ham_8a_9_tron_de_thi_trac_nghiem(dsNoiDungGH);

        const baseUrlHinhAnh = urlFileGitHub.substring(0, urlFileGitHub.lastIndexOf('/')) + "/HinhAnh";
        const maNhiemVuThuc = nv.ma_nhiem_vu || nv.maNhiemVu || maHocLieu;

        // =========================================================
        // 🌟 [AUTO-SAVE BƯỚC 3] KIỂM TRA BÀI ĐANG LÀM DỞ VÀ TRỪ THỜI GIAN
        // =========================================================
        let recordIdHienTai = null;
        let isRestore = false;
        let thoiGianConLaiThucTe = (nv.thoi_gian_lam_bai || nv.thoi_gian || nv.thoiGian || 90) * 60; // Tính ra Giây

        if (!isLive) {
            // 🐛 TRẠM DEBUG 1: KIỂM TRA THÔNG SỐ TRƯỚC KHI QUÉT
            console.log("%c[DEBUG AUTO-SAVE] 1. BẮT ĐẦU QUÉT BÀI DỞ DANG...", "color: blue; font-weight: bold;");
            console.log("- UID Học sinh:", GocHocSinhState.uid);
            console.log("- Mã Nhiệm vụ:", maNhiemVuThuc);

            // 1. Quét tìm bài thi 'dang_lam'
            const { data: baiDangLam, error: errCheck } = await _supabase
                .from('ket_qua_trac_nghiem')
                .select('id, thoi_gian_bat_dau, chi_tiet_lam_bai')
                .eq('uid_hoc_sinh', GocHocSinhState.uid)
                .eq('ma_nhiem_vu', maNhiemVuThuc)
                .eq('trang_thai_lam_bai', 'dang_lam')
                .maybeSingle();

            // 🐛 TRẠM DEBUG 2: XEM SUPABASE TRẢ VỀ CÁI GÌ
            console.log("%c[DEBUG AUTO-SAVE] 2. KẾT QUẢ TỪ SUPABASE:", "color: orange; font-weight: bold;", baiDangLam);
            if (errCheck) console.error("❌ LỖI TRUY VẤN DATABASE:", errCheck);

            if (baiDangLam) {
                // Đang làm dở -> Khôi phục
                console.log("%c[DEBUG AUTO-SAVE] 3. -> ĐÃ TÌM THẤY BÀI DỞ DANG! (Sẽ tiến hành khôi phục)", "color: green; font-weight: bold;");
                recordIdHienTai = baiDangLam.id;
                isRestore = true;

                // Tính toán số giây đã trôi qua kể từ lúc ấn bắt đầu lần đầu tiên
                if (baiDangLam.thoi_gian_bat_dau && thoiGianConLaiThucTe > 0) {
                    const thoiGianDaQuaGiay = Math.floor((Date.now() - new Date(baiDangLam.thoi_gian_bat_dau).getTime()) / 1000);
                    thoiGianConLaiThucTe = thoiGianConLaiThucTe - thoiGianDaQuaGiay;
                    if (thoiGianConLaiThucTe <= 0) thoiGianConLaiThucTe = 1; // Cho 1 giây để nó tự động trigger nộp bài
                }

                // Kéo dữ liệu từ Supabase đắp xuống LocalStorage phòng khi hs đổi máy tính
                const keyLocal = `nhap_trac_nghiem_${GocHocSinhState.uid}_${maNhiemVuThuc}`;
                if (!localStorage.getItem(keyLocal) && Array.isArray(baiDangLam.chi_tiet_lam_bai)) {
                    let dictTam = {};
                    baiDangLam.chi_tiet_lam_bai.forEach(item => {
                        if (item.maCau && item.luaChonHS) dictTam[item.maCau] = item.luaChonHS;
                    });
                    localStorage.setItem(keyLocal, JSON.stringify(dictTam));
                }

            } else {
                // Không có bài dở -> TẠO MỚI (Logic cũ của thầy/cô)
                console.log("%c[DEBUG AUTO-SAVE] 3. -> KHÔNG TÌM THẤY BÀI NÀO. SẼ TẠO MỚI!", "color: purple; font-weight: bold;");

                const { count } = await _supabase.from('ket_qua_trac_nghiem').select('*', { count: 'exact', head: true }).eq('uid_hoc_sinh', GocHocSinhState.uid).eq('ma_nhiem_vu', maNhiemVuThuc);
                const lanThuHienTai = (count || 0) + 1;

                const { data: recordNhao, error: errNhao } = await _supabase.from('ket_qua_trac_nghiem').insert([{
                    uid_hoc_sinh: GocHocSinhState.uid,
                    ma_nhiem_vu: maNhiemVuThuc,
                    lan_thu: lanThuHienTai,
                    tong_diem: 0,
                    chi_tiet_lam_bai: [],
                    thoi_gian_bat_dau: new Date().toISOString(), // Lưu mốc thời gian bắt đầu
                    trang_thai_lam_bai: 'dang_lam',              // Bật cờ đang làm
                    thoi_gian_nop: new Date().toISOString()
                }]).select('id').single();

                if (errNhao) {
                    console.error("❌ LỖI KHI TẠO MỚI DỮ LIỆU:", errNhao);
                    throw errNhao;
                }

                console.log("%c[DEBUG AUTO-SAVE] 4. ĐÃ TẠO MỚI THÀNH CÔNG VỚI ID:", "color: green; font-weight: bold;", recordNhao.id);
                recordIdHienTai = recordNhao.id;
            }
        } else {
            // Logic cho phòng Live
            recordIdHienTai = "LIVE_" + Date.now();
        }

        // =========================================================
        // LƯU RAM VÀ GỌI GIAO DIỆN
        // =========================================================
        window.PhienLamBai = {
            id_ket_qua_database: recordIdHienTai,
            ma_nhiem_vu: maNhiemVuThuc,
            ten_nhiem_vu: nv.ten_nhiem_vu || nv.tenDe || nv.tenHocLieu || "Bài Luyện Tập",
            thoi_gian_con_lai: thoiGianConLaiThucTe,
            tong_so_cau: deThiDaTron.length,
            danh_sach_cau_hoi: deThiDaTron,
            dap_an_hoc_sinh: {},
            id_timer: null,
            base_url_anh: baseUrlHinhAnh
        };

        window.PhienLamBai.isLiveQuiz = isLive;
        window.PhienLamBai.maPhongLive = isLive ? window.ThongTinLiveHocSinh.maPhong : null;
        window.DangKhoiTaoLiveQuiz = false;

        // Mở giao diện
        ham_8a_10_ve_giao_dien_lam_bai_trac_nghiem();

        // 🌟 KÍCH HOẠT BỘ MÁY LƯU NHÁP (CHÍNH LÀ CHỖ CÒN THIẾU KHIẾN NÚT BỊ ĐƠ)
        if (!isLive) {
            // 1. Nạp mã nhiệm vụ vào bộ máy và khởi động đồng hồ 60s
            if (typeof ham_16_3_khoi_dong_auto_save === 'function') ham_16_3_khoi_dong_auto_save(maNhiemVuThuc);

            // 2. Khôi phục lại giao diện (Tick lại các đáp án) nếu là bài làm dở
            setTimeout(() => {
                if (typeof ham_16_6_khoi_phuc_giao_dien === 'function') ham_16_6_khoi_phuc_giao_dien(maNhiemVuThuc);
            }, 500);
        }

        // Hiện thông báo nếu đang khôi phục
        if (isRestore) {
            Swal.fire({
                title: 'Khôi phục bài làm!',
                text: 'Phát hiện bài làm đang dang dở. Các đáp án em đã chọn trước đó đang được khôi phục...',
                icon: 'info',
                timer: 4000,
                showConfirmButton: false
            });
        }

    } catch (err) {
        console.error("LỖI NẠP ĐỀ:", err);
        alert("Lỗi nạp đề thi: " + err.message);
        ham_3b_1_tai_nhiem_vu_cua_toi(GocHocSinhState.uid, GocHocSinhState.danh_sach_ma_lop, GocHocSinhState.ten);
    }
}


// ==============================================================
// Hàm 8.9: Trộn thứ tự câu hỏi (Chống gian lận)
// ==============================================================
function ham_8a_9_tron_de_thi_trac_nghiem(mangCauHoi) {
    // 1. Trộn thứ tự các câu hỏi với nhau (Shuffle mảng)
    let dsTron = mangCauHoi.sort(() => Math.random() - 0.5);

    // 2. Định hình lại số thứ tự và chốt Kiểu câu
    return dsTron.map((item, index) => {

        // Cố gắng lấy kiểu câu từ Database (nếu C# có đẩy lên)
        let kieuNhanDien = item.kieuCau || item.kieu_cau || "";

        // LOGIC THÔNG MINH: Nếu Database thiếu kieuCau, ta "bắt mạch" từ đáp án
        if (!kieuNhanDien && item.dap_an) {
            if (item.dap_an.length === 4 && (item.dap_an.includes('T') || item.dap_an.includes('F'))) {
                kieuNhanDien = "DS"; // Đúng sai (TFTF)
            } else if (!['A', 'B', 'C', 'D'].includes(item.dap_an) && item.dap_an.length !== 4) {
                kieuNhanDien = "TLN"; // Trả lời ngắn (số)
            } else {
                kieuNhanDien = "TN"; // Trắc nghiệm mặc định
            }
        }

        return {
            ...item,
            index_stt: index + 1, // Đánh số thứ tự hiển thị (Câu 1, 2, 3...)
            kieuCau: kieuNhanDien // Gắn lại nhãn chuẩn để Hàm 8.10 vẽ giao diện cho đúng
        };
    });
}





// // =====================================================================
// // HÀM 8.10: GIAO DIỆN PHÒNG THI CUỘN TỪ TRÊN XUỐNG CÙNG (2 CỘT CHUẨN)
// // [Nhãn thời gian: 08:45 - Ngày 29/05/2026] - Cố định Đồng hồ & Nút nộp, chỉ cuộn danh sách câu
// // =====================================================================
// window.ham_8a_10_ve_giao_dien_lam_bai_trac_nghiem = function () {
//     const vungLamViec = document.getElementById('dashboard-container');
//     if (vungLamViec) vungLamViec.style.display = 'none';

//     const phien = window.PhienLamBai;
//     document.body.style.overflow = 'hidden';
//     document.documentElement.style.overflow = 'hidden';
//     phien.thoi_diem_bat_dau = Date.now();

//     // 1. PHÂN LOẠI CÂU HỎI THEO NHÓM
//     let dsTN = [], dsDS = [], dsTLN = [];
//     phien.danh_sach_cau_hoi.forEach(cau => {
//         const loai = (cau.kieuCau || cau.loaiCau || "TN").toUpperCase();
//         if (loai === "TN") dsTN.push(cau);
//         else if (loai === "DS") dsDS.push(cau);
//         else if (loai === "TLN") dsTLN.push(cau);
//     });

//     let htmlContentRight = '';
//     if (phien.isLiveQuiz) {
//         htmlContentRight = `<div style="background:#e74c3c; color:white; padding:11px; border-radius:5px; margin-bottom:12px; box-shadow:0 2px 3px rgba(0,0,0,0.1);"><h2 style="margin:0; font-size:11px; text-transform: uppercase;">🔥 ĐẤU TRƯỜNG: ${phien.ten_nhiem_vu}</h2></div>`;
//     } else {
//         htmlContentRight = `<div style="background:#0056b3; color:white; padding:11px; border-radius:5px; margin-bottom:13px; box-shadow:0 4px 6px rgba(0,0,0,0.1);"><h2 style="margin:0; font-size:13px; text-transform: uppercase;">📝 ${phien.ten_nhiem_vu}</h2></div>`;
//     }

//     let htmlNavLeft = ``;

//     const sinhGiaoDienNhom = (tieuDePhan, danhSach, loaiCau) => {
//         if (danhSach.length === 0) return;

//         htmlContentRight += `<h3 style="color: #c0392b; border-bottom: 2px solid #c0392b; padding-bottom: 5px; margin-top: 40px; margin-bottom: 20px; font-size: 20px; text-transform: uppercase;">${tieuDePhan}</h3>`;

//         let tenNav = loaiCau === 'TN' ? 'TN' : (loaiCau === 'DS' ? 'ĐS' : 'TLN');
//         htmlNavLeft += `<div style="margin-bottom: 10px; width: 100%;">
//                             <h4 style="margin: 0 0 6px 0; color: #c0392b; font-size: 11px; border-bottom: 1px solid #ddd; padding-bottom: 3px; text-align: center;">📍${tenNav}</h4>
//                             <div style="display: flex; flex-direction: column; align-items: center; gap: 6px;">`;

//         let sttPhan = 1;
//         danhSach.forEach(cau => {
//             htmlContentRight += ham_8a_11_taoGiaoDienCauHoi_trac_nghiem(cau, sttPhan, loaiCau);
//             const maCau = cau.ma_cau_hoi || cau.maCau;
//             htmlNavLeft += `
//                 <div id="btn-nav-${maCau}" onclick="document.getElementById('cau-${maCau}').scrollIntoView({behavior: 'smooth', block: 'center'})" 
//                      style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 42px; height: 42px; background: #fff; border: 1px solid #ced4da; border-radius: 6px; cursor: pointer; color: #495057; font-weight: bold; font-size: 14px; transition: 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.05);" 
//                      onmouseover="if(!this.classList.contains('da-lam')) this.style.background='#e9ecef'" onmouseout="if(!this.classList.contains('da-lam')) this.style.background='#fff'">
//                     <span style="line-height: 1;">${sttPhan}</span>
//                     <span id="nav-ans-${maCau}" style="font-size: 10px; font-weight: bold; color: #888; margin-top: 2px; min-height: 12px;"></span>
//                 </div>`;
//             sttPhan++;
//         });
//         htmlNavLeft += `</div></div>`;
//     };

//     sinhGiaoDienNhom("PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn", dsTN, "TN");
//     sinhGiaoDienNhom("PHẦN II. Câu trắc nghiệm đúng/sai", dsDS, "DS");
//     sinhGiaoDienNhom("PHẦN III. Câu trắc nghiệm trả lời ngắn", dsTLN, "TLN");

//     let htmlLiveDiem = '';
//     if (phien.isLiveQuiz) {
//         htmlLiveDiem = `
//             <div style="background: linear-gradient(135deg, #1e1e2f, #2a2a3c); border: 1px solid #444; border-radius: 6px; padding: 6px 2px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
//                 <div style="font-size: 9px; color: #a0a0b2; font-weight: bold; margin-bottom: 2px;">PIN</div>
//                 <div style="font-size: 11px; font-weight: 900; color: #e74c3c; font-family: monospace; margin-bottom: 8px; letter-spacing: 0.5px;">
//                     ${window.ThongTinLiveHocSinh ? window.ThongTinLiveHocSinh.maPhong : '---'}
//                 </div>
                
//                 <div style="font-size: 9px; color: #a0a0b2; font-weight: bold; margin-bottom: 2px;">ĐIỂM</div>
//                 <div id="diem-hien-tai-hs" style="font-size: 12px; font-weight: 900; color: #f1c40f; font-family: monospace; transition: all 0.3s ease;">
//                     0.00
//                 </div>
//             </div>
//         `;
//     }

//     // 🌟 CHÌA KHÓA Ở ĐÂY: Quyết định hàm Nộp Bài tùy theo loại nhiệm vụ
//     const lenhNopBai = phien.isLiveQuiz ? "ham_8_6_8_chot_nop_bai_live_trac_nghiem()" : "ham_8a_12_nop_bai_va_cham_diem_trac_nghiem()";



//     // 3. RÁP VÀO BỘ KHUNG
//     const rootDiv = document.createElement('div');
//     rootDiv.id = 'khong-gian-thi-toan-man-hinh';
//     rootDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; display: flex; background: #e9ecef; box-sizing: border-box; z-index: 99999;";

//     rootDiv.innerHTML = `
//         <style>
//             /* Ẩn thanh cuộn xấu xí của vùng danh sách câu nhưng vẫn cho phép vuốt */
//             #vung-cuon-cau-hoi::-webkit-scrollbar { width: 0px; background: transparent; }
//             #vung-cuon-cau-hoi { scrollbar-width: none; -ms-overflow-style: none; }
//         </style>

//         <div id="cot-trai-nav" style="flex: 0 0 54px; background: #fff; height: 100vh; display: flex; flex-direction: column; border-right: 1px solid #ccc; box-shadow: 2px 0 10px rgba(0,0,0,0.05); z-index: 10;">
            
//             <div style="flex-shrink: 0; padding: 6px 4px; display: flex; flex-direction: column; gap: 8px; border-bottom: 1px solid #eee; background: #fdfdfe; z-index: 2;">
//                 <div id="khung-dong-ho" style="background: #fff3cd; border: 1px solid #ffe69c; color: #856404; font-weight: bold; text-align: center; padding: 6px 0; border-radius: 4px; font-size: 11px;">
//                     <span id="dong-ho-dem-nguoc">--:--</span>
//                 </div>
                
//                 <div style="background: #e8f4f8; border: 1px solid #b8daff; color: #0056b3; font-weight: bold; text-align: center; padding: 4px 0; border-radius: 4px; font-size: 10px;">
//                     <span id="so-cau-da-lam" style="color: #28a745;">0</span>/${phien.tong_so_cau}
//                 </div>
                
//                <div style="display: flex; gap: 5px; width: 100%;">
//                     <button id="btn-luu-tam" onclick="ham_16_7_luu_tam_thu_cong(this)" style="flex: 1; padding: 10px 0; background: #ffc107; color: #856404; border: none; border-radius: 4px; font-weight: bold; font-size: 11px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.2);" title="Cất tạm lên máy chủ">LƯU TẠM</button>
                    
//                     <button id="btn-nop-bai" onclick="ham_8a_12_nop_bai_va_cham_diem_trac_nghiem()" style="flex: 1; padding: 10px 0; background: #28a745; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 11px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.2);" title="Chấm dứt làm bài">NỘP</button>
//                 </div>
                 
//             </div>

//             <div id="vung-cuon-cau-hoi" style="flex: 1; overflow-y: auto; overflow-x: hidden; padding: 6px 4px; padding-top: 10px;">
//             ${htmlLiveDiem}    
//             <div style="display: flex; flex-direction: column; align-items: center; padding-bottom: 30px;">
//                     ${htmlNavLeft}
//                 </div>
//             </div>
//         </div>

//         <div id="khu-vuc-cuon-de" style="flex: 1; padding: 20px 15px; overflow-y: auto; scroll-behavior: smooth; position: relative;">
//             <div style="max-width: 900px; margin: 0 auto; padding-bottom: 100px;">
//                 ${htmlContentRight}
//             </div>
//         </div>
//     `;

//     document.body.appendChild(rootDiv);

//     // Kích hoạt toán học & Hình vẽ
//     const vungCuon = document.getElementById('khu-vuc-cuon-de');
//     if (window.renderMathInElement) {
//         window.renderMathInElement(vungCuon, {
//             delimiters: [
//                 { left: "$$", right: "$$", display: true },
//                 { left: "$", right: "$", display: false }
//             ],
//             throwOnError: false,
//             macros: { "\\heva": "\\left\\{\\begin{array}{l}#1\\end{array}\\right.", "\\hoac": "\\left[\\begin{array}{l}#1\\end{array}\\right." }
//         });
//     } else if (window.MathJax) {
//         MathJax.typesetPromise();
//     }

//     let oldTikz = document.getElementById('tikz-script-reload');
//     if (oldTikz) oldTikz.remove();
//     let newTikz = document.createElement('script');
//     newTikz.id = 'tikz-script-reload';
//     newTikz.src = 'https://tikzjax.com/v1/tikzjax.js';
//     document.body.appendChild(newTikz);

//     // Bắt đầu đồng hồ đếm ngược
//     if (phien.id_timer) clearInterval(phien.id_timer);
//     phien.id_timer = setInterval(() => {
//         phien.thoi_gian_con_lai--;

//         const tongGiayThucTe = Math.floor(phien.thoi_gian_con_lai);
//         const mm = String(Math.floor(tongGiayThucTe / 60)).padStart(2, '0');
//         const ss = String(tongGiayThucTe % 60).padStart(2, '0');

//         document.getElementById('dong-ho-dem-nguoc').innerText = `${mm}:${ss}`;

//         if (phien.thoi_gian_con_lai <= 300) {
//             const dh = document.getElementById('khung-dong-ho');
//             if (dh) { dh.style.background = '#f8d7da'; dh.style.color = '#721c24'; dh.style.borderColor = '#f5c6cb'; }
//         }

//         if (phien.thoi_gian_con_lai <= 0) {
//             clearInterval(phien.id_timer);
//             alert("⏳ ĐÃ HẾT THỜI GIAN LÀM BÀI! Hệ thống tự động thu bài.");
//             ham_8a_12_nop_bai_va_cham_diem_trac_nghiem(true);
//         }
//     }, 1000);
// }




// // =====================================================================
// // HÀM 8.10: GIAO DIỆN PHÒNG THI (SỬA LỖI POPUP CẢNH BÁO TỰ BIẾN MẤT)
// // =====================================================================
// window.ham_8a_10_ve_giao_dien_lam_bai_trac_nghiem = function () {
//     const vungLamViec = document.getElementById('dashboard-container');
//     if (vungLamViec) vungLamViec.style.display = 'none';

//     const phien = window.PhienLamBai;
//     document.body.style.overflow = 'hidden';
//     document.documentElement.style.overflow = 'hidden';
//     phien.thoi_diem_bat_dau = Date.now();

//     // 1. PHÂN LOẠI CÂU HỎI THEO NHÓM
//     let dsTN = [], dsDS = [], dsTLN = [];
//     phien.danh_sach_cau_hoi.forEach(cau => {
//         const loai = (cau.kieuCau || cau.loaiCau || "TN").toUpperCase();
//         if (loai === "TN") dsTN.push(cau);
//         else if (loai === "DS") dsDS.push(cau);
//         else if (loai === "TLN") dsTLN.push(cau);
//     });

//     let htmlContentRight = '';
//     if (phien.isLiveQuiz) {
//         htmlContentRight = `<div style="background:#e74c3c; color:white; padding:11px; border-radius:5px; margin-bottom:12px; box-shadow:0 2px 3px rgba(0,0,0,0.1);"><h2 style="margin:0; font-size:11px; text-transform: uppercase;">🔥 ĐẤU TRƯỜNG: ${phien.ten_nhiem_vu}</h2></div>`;
//     } else {
//         htmlContentRight = `<div style="background:#0056b3; color:white; padding:11px; border-radius:5px; margin-bottom:13px; box-shadow:0 4px 6px rgba(0,0,0,0.1);"><h2 style="margin:0; font-size:13px; text-transform: uppercase;">📝 ${phien.ten_nhiem_vu}</h2></div>`;
//     }

//     let htmlNavLeft = ``;

//     const sinhGiaoDienNhom = (tieuDePhan, danhSach, loaiCau) => {
//         if (danhSach.length === 0) return;

//         htmlContentRight += `<h3 style="color: #c0392b; border-bottom: 2px solid #c0392b; padding-bottom: 5px; margin-top: 40px; margin-bottom: 20px; font-size: 20px; text-transform: uppercase;">${tieuDePhan}</h3>`;

//         let tenNav = loaiCau === 'TN' ? 'TN' : (loaiCau === 'DS' ? 'ĐS' : 'TLN');
//         htmlNavLeft += `<div style="margin-bottom: 10px; width: 100%;">
//                             <h4 style="margin: 0 0 6px 0; color: #c0392b; font-size: 11px; border-bottom: 1px solid #ddd; padding-bottom: 3px; text-align: center;">📍${tenNav}</h4>
//                             <div style="display: flex; flex-direction: column; align-items: center; gap: 6px;">`;

//         let sttPhan = 1;
//         danhSach.forEach(cau => {
//             htmlContentRight += ham_8a_11_taoGiaoDienCauHoi_trac_nghiem(cau, sttPhan, loaiCau);
//             const maCau = cau.ma_cau_hoi || cau.maCau;
//             htmlNavLeft += `
//                 <div id="btn-nav-${maCau}" onclick="document.getElementById('cau-${maCau}').scrollIntoView({behavior: 'smooth', block: 'center'})" 
//                      style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 42px; height: 42px; background: #fff; border: 1px solid #ced4da; border-radius: 6px; cursor: pointer; color: #495057; font-weight: bold; font-size: 14px; transition: 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.05);" 
//                      onmouseover="if(!this.classList.contains('da-lam')) this.style.background='#e9ecef'" onmouseout="if(!this.classList.contains('da-lam')) this.style.background='#fff'">
//                     <span style="line-height: 1;">${sttPhan}</span>
//                     <span id="nav-ans-${maCau}" style="font-size: 10px; font-weight: bold; color: #888; margin-top: 2px; min-height: 12px;"></span>
//                 </div>`;
//             sttPhan++;
//         });
//         htmlNavLeft += `</div></div>`;
//     };

//     sinhGiaoDienNhom("PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn", dsTN, "TN");
//     sinhGiaoDienNhom("PHẦN II. Câu trắc nghiệm đúng/sai", dsDS, "DS");
//     sinhGiaoDienNhom("PHẦN III. Câu trắc nghiệm trả lời ngắn", dsTLN, "TLN");

//     let htmlLiveDiem = '';
//     if (phien.isLiveQuiz) {
//         htmlLiveDiem = `
//             <div style="background: linear-gradient(135deg, #1e1e2f, #2a2a3c); border: 1px solid #444; border-radius: 6px; padding: 6px 2px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
//                 <div style="font-size: 9px; color: #a0a0b2; font-weight: bold; margin-bottom: 2px;">PIN</div>
//                 <div style="font-size: 11px; font-weight: 900; color: #e74c3c; font-family: monospace; margin-bottom: 8px; letter-spacing: 0.5px;">
//                     ${window.ThongTinLiveHocSinh ? window.ThongTinLiveHocSinh.maPhong : '---'}
//                 </div>
                
//                 <div style="font-size: 9px; color: #a0a0b2; font-weight: bold; margin-bottom: 2px;">ĐIỂM</div>
//                 <div id="diem-hien-tai-hs" style="font-size: 12px; font-weight: 900; color: #f1c40f; font-family: monospace; transition: all 0.3s ease;">
//                     0.00
//                 </div>
//             </div>
//         `;
//     }

//     const lenhNopBai = phien.isLiveQuiz ? "ham_8_6_8_chot_nop_bai_live_trac_nghiem()" : "ham_8a_12_nop_bai_va_cham_diem_trac_nghiem()";

//     // 3. RÁP VÀO BỘ KHUNG
//     const rootDiv = document.createElement('div');
//     rootDiv.id = 'khong-gian-thi-toan-man-hinh';
//     rootDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; display: flex; background: #e9ecef; box-sizing: border-box; z-index: 99999;";

//     rootDiv.innerHTML = `
//         <style>
//             #vung-cuon-cau-hoi::-webkit-scrollbar { width: 0px; background: transparent; }
//             #vung-cuon-cau-hoi { scrollbar-width: none; -ms-overflow-style: none; }
//             /* 🌟 ÉP POPUP CẢNH BÁO LÊN TRÊN CÙNG ĐỂ KHÔNG BỊ PHÒNG THI CHE KHUẤT */
//             .swal2-container { z-index: 9999999 !important; } 
//         </style>

//         <div id="cot-trai-nav" style="flex: 0 0 54px; background: #fff; height: 100vh; display: flex; flex-direction: column; border-right: 1px solid #ccc; box-shadow: 2px 0 10px rgba(0,0,0,0.05); z-index: 10;">
            
//             <div style="flex-shrink: 0; padding: 6px 4px; display: flex; flex-direction: column; gap: 8px; border-bottom: 1px solid #eee; background: #fdfdfe; z-index: 2;">
//                 <div id="khung-dong-ho" style="background: #fff3cd; border: 1px solid #ffe69c; color: #856404; font-weight: bold; text-align: center; padding: 6px 0; border-radius: 4px; font-size: 11px;">
//                     <span id="dong-ho-dem-nguoc">--:--</span>
//                 </div>
                
//                 <div style="background: #e8f4f8; border: 1px solid #b8daff; color: #0056b3; font-weight: bold; text-align: center; padding: 4px 0; border-radius: 4px; font-size: 10px;">
//                     <span id="so-cau-da-lam" style="color: #28a745;">0</span>/${phien.tong_so_cau}
//                 </div>
                
//                <div style="display: flex; gap: 5px; width: 100%;">
//                     <button id="btn-luu-tam" onclick="ham_16_7_luu_tam_thu_cong(this)" style="flex: 1; padding: 10px 0; background: #ffc107; color: #856404; border: none; border-radius: 4px; font-weight: bold; font-size: 11px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.2);" title="Cất tạm lên máy chủ">LƯU TẠM</button>
//                     <button id="btn-nop-bai" onclick="ham_8a_12_nop_bai_va_cham_diem_trac_nghiem()" style="flex: 1; padding: 10px 0; background: #28a745; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 11px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.2);" title="Chấm dứt làm bài">NỘP</button>
//                 </div>
//             </div>

//             <div id="vung-cuon-cau-hoi" style="flex: 1; overflow-y: auto; overflow-x: hidden; padding: 6px 4px; padding-top: 10px;">
//             ${htmlLiveDiem}    
//             <div style="display: flex; flex-direction: column; align-items: center; padding-bottom: 30px;">
//                     ${htmlNavLeft}
//                 </div>
//             </div>
//         </div>

//         <div id="khu-vuc-cuon-de" style="flex: 1; padding: 20px 15px; overflow-y: auto; scroll-behavior: smooth; position: relative;">
//             <div style="max-width: 900px; margin: 0 auto; padding-bottom: 100px;">
//                 ${htmlContentRight}
//             </div>
//         </div>
//     `;

//     document.body.appendChild(rootDiv);

//     if (window.renderMathInElement) {
//         window.renderMathInElement(document.getElementById('khu-vuc-cuon-de'), {
//             delimiters: [
//                 { left: "$$", right: "$$", display: true },
//                 { left: "$", right: "$", display: false }
//             ],
//             throwOnError: false,
//             macros: { "\\heva": "\\left\\{\\begin{array}{l}#1\\end{array}\\right.", "\\hoac": "\\left[\\begin{array}{l}#1\\end{array}\\right." }
//         });
//     } else if (window.MathJax) {
//         MathJax.typesetPromise();
//     }

//     let oldTikz = document.getElementById('tikz-script-reload');
//     if (oldTikz) oldTikz.remove();
//     let newTikz = document.createElement('script');
//     newTikz.id = 'tikz-script-reload';
//     newTikz.src = 'https://tikzjax.com/v1/tikzjax.js';
//     document.body.appendChild(newTikz);

//     if (phien.id_timer) clearInterval(phien.id_timer);
//     phien.id_timer = setInterval(() => {
//         phien.thoi_gian_con_lai--;

//         const tongGiayThucTe = Math.floor(phien.thoi_gian_con_lai);
//         const mm = String(Math.floor(tongGiayThucTe / 60)).padStart(2, '0');
//         const ss = String(tongGiayThucTe % 60).padStart(2, '0');

//         document.getElementById('dong-ho-dem-nguoc').innerText = `${mm}:${ss}`;

//         if (phien.thoi_gian_con_lai <= 300) {
//             const dh = document.getElementById('khung-dong-ho');
//             if (dh) { dh.style.background = '#f8d7da'; dh.style.color = '#721c24'; dh.style.borderColor = '#f5c6cb'; }
//         }

//         if (phien.thoi_gian_con_lai <= 0) {
//             clearInterval(phien.id_timer);
//             alert("⏳ ĐÃ HẾT THỜI GIAN LÀM BÀI! Hệ thống tự động thu bài.");
//             ham_8a_12_nop_bai_va_cham_diem_trac_nghiem(true);
//         }
//     }, 1000);

//     // =========================================================
//     // 🌟 BỘ MÁY KIỂM SOÁT GIAN LẬN: KHÓA CHẶT POPUP BÁO LỖI
//     // =========================================================
//     phien.soLanChuyenTab = 0;
//     phien.daRoiKhoiTab = false;
//     phien.dangHienCanhBao = false; // Cờ khóa chống trùng lặp popup

//     document.removeEventListener("visibilitychange", window.ham_8_6_9_theo_doi_gian_lan);

//     window.ham_8_6_9_theo_doi_gian_lan = function () {
//         if (document.hidden) {
//             window.PhienLamBai.daRoiKhoiTab = true;
//         } else {
//             if (window.PhienLamBai.daRoiKhoiTab) {
//                 window.PhienLamBai.soLanChuyenTab++;
//                 window.PhienLamBai.daRoiKhoiTab = false;

//                 // 🌟 Nếu đang hiện cảnh báo rồi thì không hiện đè nữa (nguyên nhân gây tắt popup)
//                 if (window.PhienLamBai.dangHienCanhBao) return;
//                 window.PhienLamBai.dangHienCanhBao = true;

//                 Swal.fire({
//                     icon: 'warning',
//                     title: '🚨 CẢNH BÁO VI PHẠM!',
//                     html: `Hệ thống phát hiện em vừa <b>chuyển Tab</b> hoặc <b>thoát khỏi màn hình làm bài</b>!<br><br>
//                            <span style="color:#d35400; font-weight:bold; font-size:16px;">Vi phạm lần thứ: ${window.PhienLamBai.soLanChuyenTab}</span><br><br>
//                            Hành vi này đã được ghi chép vào hệ thống và sẽ báo cáo cho Giáo viên khi em nộp bài!`,
//                     confirmButtonText: 'Em đã hiểu và sẽ không tái phạm',
//                     confirmButtonColor: '#d33',
//                     allowOutsideClick: false, // Chặn bấm ra ngoài
//                     allowEscapeKey: false,    // Chặn phím Esc
//                     allowEnterKey: false,     // Chặn phím Enter
//                     timer: 0                  // Ép vô hiệu hóa mọi cài đặt tự đóng nếu có
//                 }).then(() => {
//                     // 🌟 Chỉ mở khóa khi học sinh đã tự tay bấm nút
//                     window.PhienLamBai.dangHienCanhBao = false;
//                 });
//             }
//         }
//     };
//     document.addEventListener("visibilitychange", window.ham_8_6_9_theo_doi_gian_lan);
// };



// =====================================================================
// HÀM 8.10: GIAO DIỆN PHÒNG THI (TỰ ĐỘNG ÉP THU BÀI KHI ĐẾN HẠN CHÓT)
// =====================================================================
window.ham_8a_10_ve_giao_dien_lam_bai_trac_nghiem = function () {
    const vungLamViec = document.getElementById('dashboard-container');
    if (vungLamViec) vungLamViec.style.display = 'none';

    const phien = window.PhienLamBai;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    phien.thoi_diem_bat_dau = Date.now();

    // =========================================================
    // 🌟 BỔ SUNG: ÉP RÚT NGẮN ĐỒNG HỒ NẾU SẮP ĐẾN HẠN CHÓT KHÓA ĐỀ
    // =========================================================
    phien.lyDoThuBai = "HẾT GIỜ LÀM BÀI"; // Mặc định
    if (typeof GocHocSinhState !== 'undefined' && GocHocSinhState.danhSachNhiemVu) {
        const nv = GocHocSinhState.danhSachNhiemVu.find(n => n.ma_nhiem_vu === phien.ma_nhiem_vu);
        if (nv && nv.thoi_gian_dong) {
            const timeDong = new Date(nv.thoi_gian_dong).getTime();
            const timeNow = Date.now();

            if (timeDong > timeNow) {
                // Tính số giây còn lại cho đến khi hạn chót đóng cửa
                const giayConLaiTheoHan = Math.floor((timeDong - timeNow) / 1000);

                // Nếu hạn chót ập đến sớm hơn số phút làm bài -> Rút ngắn đồng hồ
                if (giayConLaiTheoHan < phien.thoi_gian_con_lai) {
                    phien.thoi_gian_con_lai = giayConLaiTheoHan;
                    phien.lyDoThuBai = "ĐẾN HẠN CHÓT KHÓA BÀI";
                }
            } else {
                // Đã lố giờ khóa bài (do mạng lag hoặc thao tác chậm) -> Ép nộp ngay lập tức
                phien.thoi_gian_con_lai = 1;
                phien.lyDoThuBai = "ĐẾN HẠN CHÓT KHÓA BÀI";
            }
        }
    }

    // 1. PHÂN LOẠI CÂU HỎI THEO NHÓM
    let dsTN = [], dsDS = [], dsTLN = [];
    phien.danh_sach_cau_hoi.forEach(cau => {
        const loai = (cau.kieuCau || cau.loaiCau || "TN").toUpperCase();
        if (loai === "TN") dsTN.push(cau);
        else if (loai === "DS") dsDS.push(cau);
        else if (loai === "TLN") dsTLN.push(cau);
    });

    let htmlContentRight = '';
    if (phien.isLiveQuiz) {
        htmlContentRight = `<div style="background:#e74c3c; color:white; padding:11px; border-radius:5px; margin-bottom:12px; box-shadow:0 2px 3px rgba(0,0,0,0.1);"><h2 style="margin:0; font-size:11px; text-transform: uppercase;">🔥 ĐẤU TRƯỜNG: ${phien.ten_nhiem_vu}</h2></div>`;
    } else {
        htmlContentRight = `<div style="background:#0056b3; color:white; padding:11px; border-radius:5px; margin-bottom:13px; box-shadow:0 4px 6px rgba(0,0,0,0.1);"><h2 style="margin:0; font-size:13px; text-transform: uppercase;">📝 ${phien.ten_nhiem_vu}</h2></div>`;
    }

    let htmlNavLeft = ``;

    const sinhGiaoDienNhom = (tieuDePhan, danhSach, loaiCau) => {
        if (danhSach.length === 0) return;

        htmlContentRight += `<h3 style="color: #c0392b; border-bottom: 2px solid #c0392b; padding-bottom: 5px; margin-top: 40px; margin-bottom: 20px; font-size: 20px; text-transform: uppercase;">${tieuDePhan}</h3>`;

        let tenNav = loaiCau === 'TN' ? 'TN' : (loaiCau === 'DS' ? 'ĐS' : 'TLN');
        htmlNavLeft += `<div style="margin-bottom: 10px; width: 100%;">
                            <h4 style="margin: 0 0 6px 0; color: #c0392b; font-size: 11px; border-bottom: 1px solid #ddd; padding-bottom: 3px; text-align: center;">📍${tenNav}</h4>
                            <div style="display: flex; flex-direction: column; align-items: center; gap: 6px;">`;

        let sttPhan = 1;
        danhSach.forEach(cau => {
            htmlContentRight += ham_8a_11_taoGiaoDienCauHoi_trac_nghiem(cau, sttPhan, loaiCau);
            const maCau = cau.ma_cau_hoi || cau.maCau;
            htmlNavLeft += `
                <div id="btn-nav-${maCau}" onclick="document.getElementById('cau-${maCau}').scrollIntoView({behavior: 'smooth', block: 'center'})" 
                     style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 42px; height: 42px; background: #fff; border: 1px solid #ced4da; border-radius: 6px; cursor: pointer; color: #495057; font-weight: bold; font-size: 14px; transition: 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.05);" 
                     onmouseover="if(!this.classList.contains('da-lam')) this.style.background='#e9ecef'" onmouseout="if(!this.classList.contains('da-lam')) this.style.background='#fff'">
                    <span style="line-height: 1;">${sttPhan}</span>
                    <span id="nav-ans-${maCau}" style="font-size: 10px; font-weight: bold; color: #888; margin-top: 2px; min-height: 12px;"></span>
                </div>`;
            sttPhan++;
        });
        htmlNavLeft += `</div></div>`;
    };

    sinhGiaoDienNhom("PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn", dsTN, "TN");
    sinhGiaoDienNhom("PHẦN II. Câu trắc nghiệm đúng/sai", dsDS, "DS");
    sinhGiaoDienNhom("PHẦN III. Câu trắc nghiệm trả lời ngắn", dsTLN, "TLN");

    let htmlLiveDiem = '';
    if (phien.isLiveQuiz) {
        htmlLiveDiem = `
            <div style="background: linear-gradient(135deg, #1e1e2f, #2a2a3c); border: 1px solid #444; border-radius: 6px; padding: 6px 2px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                <div style="font-size: 9px; color: #a0a0b2; font-weight: bold; margin-bottom: 2px;">PIN</div>
                <div style="font-size: 11px; font-weight: 900; color: #e74c3c; font-family: monospace; margin-bottom: 8px; letter-spacing: 0.5px;">
                    ${window.ThongTinLiveHocSinh ? window.ThongTinLiveHocSinh.maPhong : '---'}
                </div>
                
                <div style="font-size: 9px; color: #a0a0b2; font-weight: bold; margin-bottom: 2px;">ĐIỂM</div>
                <div id="diem-hien-tai-hs" style="font-size: 12px; font-weight: 900; color: #f1c40f; font-family: monospace; transition: all 0.3s ease;">
                    0.00
                </div>
            </div>
        `;
    }

    const lenhNopBai = phien.isLiveQuiz ? "ham_8_6_8_chot_nop_bai_live_trac_nghiem()" : "ham_8a_12_nop_bai_va_cham_diem_trac_nghiem()";

    // 3. RÁP VÀO BỘ KHUNG
    const rootDiv = document.createElement('div');
    rootDiv.id = 'khong-gian-thi-toan-man-hinh';
    rootDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; display: flex; background: #e9ecef; box-sizing: border-box; z-index: 99999;";

    rootDiv.innerHTML = `
        <style>
            #vung-cuon-cau-hoi::-webkit-scrollbar { width: 0px; background: transparent; }
            #vung-cuon-cau-hoi { scrollbar-width: none; -ms-overflow-style: none; }
            .swal2-container { z-index: 9999999 !important; } 
        </style>

        <div id="cot-trai-nav" style="flex: 0 0 54px; background: #fff; height: 100vh; display: flex; flex-direction: column; border-right: 1px solid #ccc; box-shadow: 2px 0 10px rgba(0,0,0,0.05); z-index: 10;">
            
            <div style="flex-shrink: 0; padding: 6px 4px; display: flex; flex-direction: column; gap: 8px; border-bottom: 1px solid #eee; background: #fdfdfe; z-index: 2;">
                <div id="khung-dong-ho" style="background: #fff3cd; border: 1px solid #ffe69c; color: #856404; font-weight: bold; text-align: center; padding: 6px 0; border-radius: 4px; font-size: 11px;">
                    <span id="dong-ho-dem-nguoc">--:--</span>
                </div>
                
                <div style="background: #e8f4f8; border: 1px solid #b8daff; color: #0056b3; font-weight: bold; text-align: center; padding: 4px 0; border-radius: 4px; font-size: 10px;">
                    <span id="so-cau-da-lam" style="color: #28a745;">0</span>/${phien.tong_so_cau}
                </div>
                
               <div style="display: flex; gap: 5px; width: 100%;">
                    <button id="btn-luu-tam" onclick="ham_16_7_luu_tam_thu_cong(this)" style="flex: 1; padding: 10px 0; background: #ffc107; color: #856404; border: none; border-radius: 4px; font-weight: bold; font-size: 11px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.2);" title="Cất tạm lên máy chủ">LƯU TẠM</button>
                    <button id="btn-nop-bai" onclick="ham_8a_12_nop_bai_va_cham_diem_trac_nghiem()" style="flex: 1; padding: 10px 0; background: #28a745; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 11px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.2);" title="Chấm dứt làm bài">NỘP</button>
                </div>
            </div>

            <div id="vung-cuon-cau-hoi" style="flex: 1; overflow-y: auto; overflow-x: hidden; padding: 6px 4px; padding-top: 10px;">
            ${htmlLiveDiem}    
            <div style="display: flex; flex-direction: column; align-items: center; padding-bottom: 30px;">
                    ${htmlNavLeft}
                </div>
            </div>
        </div>

        <div id="khu-vuc-cuon-de" style="flex: 1; padding: 20px 15px; overflow-y: auto; scroll-behavior: smooth; position: relative;">
            <div style="max-width: 900px; margin: 0 auto; padding-bottom: 100px;">
                ${htmlContentRight}
            </div>
        </div>
    `;

    document.body.appendChild(rootDiv);

    if (window.renderMathInElement) {
        window.renderMathInElement(document.getElementById('khu-vuc-cuon-de'), {
            delimiters: [
                { left: "$$", right: "$$", display: true },
                { left: "$", right: "$", display: false }
            ],
            throwOnError: false,
            macros: { "\\heva": "\\left\\{\\begin{array}{l}#1\\end{array}\\right.", "\\hoac": "\\left[\\begin{array}{l}#1\\end{array}\\right." }
        });
    } else if (window.MathJax) {
        MathJax.typesetPromise();
    }

    let oldTikz = document.getElementById('tikz-script-reload');
    if (oldTikz) oldTikz.remove();
    let newTikz = document.createElement('script');
    newTikz.id = 'tikz-script-reload';
    newTikz.src = 'https://tikzjax.com/v1/tikzjax.js';
    document.body.appendChild(newTikz);

    if (phien.id_timer) clearInterval(phien.id_timer);
    phien.id_timer = setInterval(() => {
        phien.thoi_gian_con_lai--;

        const tongGiayThucTe = Math.floor(phien.thoi_gian_con_lai);
        const mm = String(Math.floor(tongGiayThucTe / 60)).padStart(2, '0');
        const ss = String(tongGiayThucTe % 60).padStart(2, '0');

        const lblDongHo = document.getElementById('dong-ho-dem-nguoc');
        if (lblDongHo) lblDongHo.innerText = `${mm}:${ss}`;

        if (phien.thoi_gian_con_lai <= 300) {
            const dh = document.getElementById('khung-dong-ho');
            if (dh) { dh.style.background = '#f8d7da'; dh.style.color = '#721c24'; dh.style.borderColor = '#f5c6cb'; }
        }

        // =========================================================
        // 🌟 KHI HẾT GIỜ: TÁCH BẠCH THÔNG BÁO THEO ĐÚNG TÌNH HUỐNG
        // =========================================================
        if (phien.thoi_gian_con_lai <= 0) {
            clearInterval(phien.id_timer);

            if (phien.lyDoThuBai === "ĐẾN HẠN CHÓT KHÓA BÀI") {
                alert("🛑 ĐÃ ĐẾN THỜI ĐIỂM KHÓA BÀI! Hệ thống sẽ tự động thu bài của em ngay bây giờ.");
            } else {
                alert("⏳ ĐÃ HẾT THỜI GIAN LÀM BÀI! Hệ thống tự động thu bài.");
            }

            ham_8a_12_nop_bai_va_cham_diem_trac_nghiem(true);
        }
    }, 1000);

    // =========================================================
    // BỘ MÁY KIỂM SOÁT GIAN LẬN
    // =========================================================
    phien.soLanChuyenTab = 0;
    phien.daRoiKhoiTab = false;
    phien.dangHienCanhBao = false;

    document.removeEventListener("visibilitychange", window.ham_8_6_9_theo_doi_gian_lan);

    window.ham_8_6_9_theo_doi_gian_lan = function () {
        if (document.hidden) {
            window.PhienLamBai.daRoiKhoiTab = true;
        } else {
            if (window.PhienLamBai.daRoiKhoiTab) {
                window.PhienLamBai.soLanChuyenTab++;
                window.PhienLamBai.daRoiKhoiTab = false;

                if (window.PhienLamBai.dangHienCanhBao) return;
                window.PhienLamBai.dangHienCanhBao = true;

                Swal.fire({
                    icon: 'warning',
                    title: '🚨 CẢNH BÁO VI PHẠM!',
                    html: `Hệ thống phát hiện em vừa <b>chuyển Tab</b> hoặc <b>thoát khỏi màn hình làm bài</b>!<br><br>
                           <span style="color:#d35400; font-weight:bold; font-size:16px;">Vi phạm lần thứ: ${window.PhienLamBai.soLanChuyenTab}</span><br><br>
                           Hành vi này đã được ghi chép vào hệ thống và sẽ báo cáo cho Giáo viên khi em nộp bài!`,
                    confirmButtonText: 'Em đã hiểu và sẽ không tái phạm',
                    confirmButtonColor: '#d33',
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    allowEnterKey: false,
                    timer: 0
                }).then(() => {
                    window.PhienLamBai.dangHienCanhBao = false;
                });
            }
        }
    };
    document.addEventListener("visibilitychange", window.ham_8_6_9_theo_doi_gian_lan);
};




// // =====================================================================
// // 8.11 HÀM BỔ TRỢ: VẼ TỪNG CÂU HỎI (Tích hợp Dịch LaTeX & Màng lọc ảnh)
// // =====================================================================
// function ham_8a_11_taoGiaoDienCauHoi_trac_nghiem(cau, stt, loaiCau) {

//     // 🌟 Tách rạch ròi 2 mã: Logic (q_) để chấm điểm, và Hiển thị (2605-123) cho học sinh xem
//     const maCauLogic = cau.ma_cau_hoi || cau.maCau;
//     const maCauHienThi = cau.ma_goc || cau.maGoc || cau.maCauGoc || cau.idGoc || maCauLogic;


//     const thuMucAnh = window.PhienLamBai.base_url_anh;

//     // Bộ lọc Kép: Dịch LaTeX trước -> Vá đường dẫn ảnh sau
//     const xuLyNoiDung = (noiDung) => {
//         if (!noiDung) return "";
//         let htmlDich = typeof dichLaTeX === 'function' ? dichLaTeX(noiDung) : noiDung;
//         return htmlDich.replace(/src=['"]([^'"]+)['"]/g, (match, tenFile) => {
//             if (tenFile.startsWith('http') || tenFile.startsWith('data:')) return match;
//             const cleanFile = tenFile.split('/').pop();
//             return `src="${thuMucAnh}/${cleanFile}"`;
//         });
//     };

//     let cauDan = xuLyNoiDung(cau.cauDan || cau.noiDungHtml || "");

//     let htmlBlock = `
//         <div id="cau-${maCauLogic}" data-loaicau="${loaiCau}" class="cau-hoi" style="margin-bottom: 30px; padding: 25px; border: 1px solid #ccc; border-radius: 8px; background: #fff; box-shadow: 0 4px 8px rgba(0,0,0,0.05);">
//             <p style="color: #0056b3; margin-top: 0; font-size: 18px; display: flex; justify-content: space-between; border-bottom: 1px solid #eee; padding-bottom: 10px;">
//                 <span style="display: flex; align-items: baseline; gap: 8px;">
//                     <strong style="font-weight: 900; color: #000080;">(${loaiCau}) Câu ${stt}:</strong>
//                     <span style="font-size: 13px; color: #6c757d; font-weight: normal;">[Mã: ${maCauHienThi}]</span> 
//                 </span>
//             </p>
//             <div style="font-size: 17px; line-height: 1.6; margin-bottom: 20px; margin-top: 15px; overflow-x: auto;">${cauDan}</div>
//     `;

//     if (loaiCau === "TN") {
//         htmlBlock += `<div style="display: flex; flex-direction: column; gap: 10px;">`;
//         const mangPA = cau.dsTron || [{ idGoc: 'A', text: cau.paA }, { idGoc: 'B', text: cau.paB }, { idGoc: 'C', text: cau.paC }, { idGoc: 'D', text: cau.paD }];
//         mangPA.forEach((pa, idx) => {
//             const nhan = String.fromCharCode(65 + idx);
//             htmlBlock += `
//                 <label style="display: flex; align-items: flex-start; padding: 12px; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; background: #f8f9fa; transition: 0.2s;" onmouseover="this.style.background='#e8f0fe'" onmouseout="if(!this.querySelector('input').checked) this.style.background='#f8f9fa'">
//                     <input type="radio" name="dapan_${maCauLogic}" value="${pa.idGoc}" onchange="ham_8_25_luuDapAn('${maCauLogic}', '${pa.idGoc}', this)" style="margin-top: 5px; margin-right: 15px; transform: scale(1.3);">
//                     <div style="flex:1; font-size: 17px;"><b>${nhan}.</b> ${xuLyNoiDung(pa.text)}</div>
//                 </label>`;
//         });
//         htmlBlock += `</div>`;
//     }
//     else if (loaiCau === "DS") {
//         htmlBlock += `<div style="font-weight: bold; color: #d35400; margin-bottom: 15px; background: #fff8e1; padding: 10px; border-left: 4px solid #ffc107; font-size: 14px;">✅ Yêu cầu: Chọn Đúng hoặc Sai.</div><div class="cau-ds">`;
//         const mangY = [{ id: 'A', text: cau.paA }, { id: 'B', text: cau.paB }, { id: 'C', text: cau.paC }, { id: 'D', text: cau.paD }];
//         mangY.forEach((y, idx) => {
//             const nhanThuong = ['a', 'b', 'c', 'd'][idx];
//             htmlBlock += `
//                 <div class="dong-ds" style="margin-bottom: 12px; padding: 12px 15px; background: #f8f9fa; border: 1px solid #eee; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
//                     <div style="flex: 1; padding-right: 20px; font-size: 16px;"><strong>${nhanThuong})</strong> ${xuLyNoiDung(y.text)}</div>
//                     <div style="display: flex; gap: 20px; flex-shrink: 0; background: #fff; padding: 8px 15px; border-radius: 20px; border: 1px solid #ced4da;">
//                         <label style="cursor: pointer; display: flex; align-items: center; gap: 5px; font-weight: bold; color: #28a745;">
//                             <input type="radio" name="ds_${maCauLogic}_${y.id}" value="T" onchange="ham_8_26_luuDapAnDS('${maCauLogic}', '${y.id}', 'T', this)" style="transform: scale(1.3);"> Đúng
//                         </label>
//                         <label style="cursor: pointer; display: flex; align-items: center; gap: 5px; font-weight: bold; color: #dc3545;">
//                             <input type="radio" name="ds_${maCauLogic}_${y.id}" value="F" onchange="ham_8_26_luuDapAnDS('${maCauLogic}', '${y.id}', 'F', this)" style="transform: scale(1.3);"> Sai
//                         </label>
//                     </div>
//                 </div>`;
//         });
//         htmlBlock += `</div>`;
//     }
//     else if (loaiCau === "TLN") {
//         const inputStyle = "width: 55px; height: 60px; text-align: center; font-size: 26px; font-weight: bold; border: 2px solid #1a73e8; border-radius: 8px; color: #000080; outline: none; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.05); text-transform: uppercase;";
//         const autoJumpScript = `oninput="if(this.value) this.nextElementSibling?.focus(); let ans=''; this.parentElement.querySelectorAll('input').forEach(i => ans+=i.value); ham_8_25_luuDapAn('${maCauLogic}', ans, this);" onkeydown="if(event.key === 'Backspace' && !this.value) this.previousElementSibling?.focus();"`;

//         htmlBlock += `
//             <div class="cau-tln-container" style="margin-top: 15px; padding: 25px; background: #e8f4f8; border-radius: 8px; border: 1px dashed #b8daff; text-align: center;">
//                 <label style="font-weight: bold; color: #0056b3; font-size: 16px; margin-bottom: 20px; display: block;">✏️ Điền đáp án của em vào 4 ô trống:</label>
//                 <div class="tln-inputs" style="display: flex; justify-content: center; gap: 12px;">
//                     <input type="text" maxlength="1" style="${inputStyle}" ${autoJumpScript}>
//                     <input type="text" maxlength="1" style="${inputStyle}" ${autoJumpScript}>
//                     <input type="text" maxlength="1" style="${inputStyle}" ${autoJumpScript}>
//                     <input type="text" maxlength="1" style="${inputStyle}" ${autoJumpScript}>
//                 </div>
//                 <div style="font-size: 13px; color: #6c757d; margin-top: 15px;">(Mỗi ô điền 1 ký tự, bao gồm cả dấu trừ "-" hoặc dấu phẩy ",")</div>
//             </div>`;
//     }


//     // 🌟 KIỂM TRA: Nếu đang ở chế độ Live Quiz -> Cấy thêm nút NỘP TỪNG CÂU
//     if (window.PhienLamBai && window.PhienLamBai.isLiveQuiz) {
//         // Xử lý chuỗi đáp án đúng để truyền vào hàm chấm điểm
//         let dapAnDungTruyen = (cau.dap_an || cau.dapAn || '');
//         // Thay thế dấu nháy đơn để tránh lỗi cú pháp JS khi render HTML
//         dapAnDungTruyen = dapAnDungTruyen.replace(/'/g, "\\'");

//         htmlBlock += `
//             <div style="margin-top: 18px; border-top: 1px dashed #e0e0e0; padding-top: 12px; text-align: right;">
//                 <button id="btn-live-${maCauLogic}" 
//                         onclick="window.ham_8_6_4_nop_tung_cau('${maCauLogic}', '${loaiCau}', '${dapAnDungTruyen}')" 
//                         style="padding: 10px 22px; background: #e74c3c; color: white; border: none; border-radius: 6px; font-weight: 900; font-size: 14px; cursor: pointer; box-shadow: 0 3px 6px rgba(231,76,60,0.2); transition: 0.2s;"
//                         onmouseover="if(!this.disabled) this.style.background='#c0392b'" 
//                         onmouseout="if(!this.disabled) this.style.background='#e74c3c'">
//                     🚀 GỬI & KHÓA CÂU NÀY
//                 </button>
//             </div>
//         `;
//     }


//     return htmlBlock + `</div>`;
// }



// =====================================================================
// 8.11 HÀM BỔ TRỢ: VẼ TỪNG CÂU HỎI (Tích hợp Flex-wrap cho nút Đúng Sai)
// =====================================================================
function ham_8a_11_taoGiaoDienCauHoi_trac_nghiem(cau, stt, loaiCau) {

    // Tách rạch ròi 2 mã: Logic (q_) để chấm điểm, và Hiển thị (2605-123) cho học sinh xem
    const maCauLogic = cau.ma_cau_hoi || cau.maCau;
    const maCauHienThi = cau.ma_goc || cau.maGoc || cau.maCauGoc || cau.idGoc || maCauLogic;

    const thuMucAnh = window.PhienLamBai.base_url_anh;

    // Bộ lọc Kép: Dịch LaTeX trước -> Vá đường dẫn ảnh sau
    // const xuLyNoiDung = (noiDung) => {
    //     if (!noiDung) return "";
    //     let htmlDich = typeof dichLaTeX === 'function' ? dichLaTeX(noiDung) : noiDung;
    //     return htmlDich.replace(/src=['"]([^'"]+)['"]/g, (match, tenFile) => {
    //         if (tenFile.startsWith('http') || tenFile.startsWith('data:')) return match;
    //         const cleanFile = tenFile.split('/').pop();
    //         return `src="${thuMucAnh}/${cleanFile}"`;
    //     });
    // };


    const xuLyNoiDung = (noiDung) => {
        if (!noiDung) return "";
        let htmlDich = typeof dichLaTeX === 'function' ? dichLaTeX(noiDung) : noiDung;

        // 🌟 Tự động thêm style giới hạn khung và sự kiện click phóng to cho tất cả ảnh
        return htmlDich.replace(/src=['"]([^'"]+)['"]/g, (match, tenFile) => {
            let linkAnh = tenFile;
            if (!tenFile.startsWith('http') && !tenFile.startsWith('data:')) {
                const cleanFile = tenFile.split('/').pop();
                linkAnh = `${thuMucAnh}/${cleanFile}`;
            }
            // Trả về src kèm theo style tối ưu cho mobile và sự kiện click xem lớn
            return `src="${linkAnh}" style="max-width: 100%; height: auto; border-radius: 6px; cursor: zoom-in; display: block; margin: 10px auto;" onclick="ham_hs_phong_to_anh_chi_tiet('${linkAnh}')" title="Chạm để phóng to ảnh"`;
        });
    };




    let cauDan = xuLyNoiDung(cau.cauDan || cau.noiDungHtml || "");

    let htmlBlock = `
        <div id="cau-${maCauLogic}" data-loaicau="${loaiCau}" class="cau-hoi" style="margin-bottom: 30px; padding: 25px; border: 1px solid #ccc; border-radius: 8px; background: #fff; box-shadow: 0 4px 8px rgba(0,0,0,0.05);">
            <p style="color: #0056b3; margin-top: 0; font-size: 18px; display: flex; justify-content: space-between; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                <span style="display: flex; align-items: baseline; gap: 8px;">
                    <strong style="font-weight: 900; color: #000080;">(${loaiCau}) Câu ${stt}:</strong>
                    <span style="font-size: 13px; color: #6c757d; font-weight: normal;">[Mã: ${maCauHienThi}]</span> 
                </span>
            </p>
            <div style="font-size: 17px; line-height: 1.6; margin-bottom: 20px; margin-top: 15px; overflow-x: auto;">${cauDan}</div>
    `;

    if (loaiCau === "TN") {
        htmlBlock += `<div style="display: flex; flex-direction: column; gap: 10px;">`;
        const mangPA = cau.dsTron || [{ idGoc: 'A', text: cau.paA }, { idGoc: 'B', text: cau.paB }, { idGoc: 'C', text: cau.paC }, { idGoc: 'D', text: cau.paD }];
        mangPA.forEach((pa, idx) => {
            const nhan = String.fromCharCode(65 + idx);
            htmlBlock += `
                <label style="display: flex; align-items: flex-start; padding: 12px; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; background: #f8f9fa; transition: 0.2s;" onmouseover="this.style.background='#e8f0fe'" onmouseout="if(!this.querySelector('input').checked) this.style.background='#f8f9fa'">
                    <input type="radio" name="dapan_${maCauLogic}" value="${pa.idGoc}" onchange="ham_8_25_luuDapAn('${maCauLogic}', '${pa.idGoc}', this)" style="margin-top: 5px; margin-right: 15px; transform: scale(1.3);">
                    <div style="flex:1; font-size: 17px;"><b>${nhan}.</b> ${xuLyNoiDung(pa.text)}</div>
                </label>`;
        });
        htmlBlock += `</div>`;
    }
    else if (loaiCau === "DS") {
        htmlBlock += `<div style="font-weight: bold; color: #d35400; margin-bottom: 15px; background: #fff8e1; padding: 10px; border-left: 4px solid #ffc107; font-size: 14px;">✅ Yêu cầu: Chọn Đúng hoặc Sai.</div><div class="cau-ds">`;
        const mangY = [{ id: 'A', text: cau.paA }, { id: 'B', text: cau.paB }, { id: 'C', text: cau.paC }, { id: 'D', text: cau.paD }];
        mangY.forEach((y, idx) => {
            const nhanThuong = ['a', 'b', 'c', 'd'][idx];
            // 🌟 CẬP NHẬT GIAO DIỆN: Sử dụng flex-wrap và min-width để tự động xuống hàng khi hẹp
            htmlBlock += `
                <div class="dong-ds" style="margin-bottom: 12px; padding: 12px 15px; background: #f8f9fa; border: 1px solid #eee; border-radius: 6px; display: flex; flex-wrap: wrap; gap: 15px; justify-content: space-between; align-items: center;">
                    <div style="flex: 1; min-width: 200px; font-size: 16px;"><strong>${nhanThuong})</strong> ${xuLyNoiDung(y.text)}</div>
                    
                    <div style="display: flex; gap: 20px; flex-shrink: 0; background: #fff; padding: 8px 15px; border-radius: 20px; border: 1px solid #ced4da; margin-left: auto;">
                        <label style="cursor: pointer; display: flex; align-items: center; gap: 5px; font-weight: bold; color: #28a745;">
                            <input type="radio" name="ds_${maCauLogic}_${y.id}" value="T" onchange="ham_8_26_luuDapAnDS('${maCauLogic}', '${y.id}', 'T', this)" style="transform: scale(1.3);"> Đúng
                        </label>
                        <label style="cursor: pointer; display: flex; align-items: center; gap: 5px; font-weight: bold; color: #dc3545;">
                            <input type="radio" name="ds_${maCauLogic}_${y.id}" value="F" onchange="ham_8_26_luuDapAnDS('${maCauLogic}', '${y.id}', 'F', this)" style="transform: scale(1.3);"> Sai
                        </label>
                    </div>
                </div>`;
        });
        htmlBlock += `</div>`;
    }
    else if (loaiCau === "TLN") {
        const inputStyle = "width: 55px; height: 60px; text-align: center; font-size: 26px; font-weight: bold; border: 2px solid #1a73e8; border-radius: 8px; color: #000080; outline: none; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.05); text-transform: uppercase;";

        // 🌟 Bổ sung gọi hàm kiểm tra định dạng ngay khi nhập liệu
        const autoJumpScript = `oninput="if(this.value) this.nextElementSibling?.focus(); let ans=''; this.parentElement.querySelectorAll('input').forEach(i => ans+=i.value); ham_8_25_luuDapAn('${maCauLogic}', ans, this); ham_kiem_tra_dinh_dang_tln('${maCauLogic}', ans);" onkeydown="if(event.key === 'Backspace' && !this.value) this.previousElementSibling?.focus();"`;

        htmlBlock += `
            <div class="cau-tln-container" style="margin-top: 15px; padding: 25px; background: #e8f4f8; border-radius: 8px; border: 1px dashed #b8daff; text-align: center;">
                <label style="font-weight: bold; color: #0056b3; font-size: 16px; margin-bottom: 20px; display: block;">✏️ Điền đáp án của em vào 4 ô trống:</label>
                <div class="tln-inputs" style="display: flex; justify-content: center; gap: 12px;">
                    <input type="text" maxlength="1" style="${inputStyle}" ${autoJumpScript}>
                    <input type="text" maxlength="1" style="${inputStyle}" ${autoJumpScript}>
                    <input type="text" maxlength="1" style="${inputStyle}" ${autoJumpScript}>
                    <input type="text" maxlength="1" style="${inputStyle}" ${autoJumpScript}>
                </div>
                <!-- 🌟 Khung hiển thị cảnh báo nhập sai quy định -->
                <div id="tln-warn-${maCauLogic}" style="font-size: 13px; color: #dc3545; margin-top: 10px; font-weight: bold; min-height: 18px;"></div>
                <div style="font-size: 13px; color: #6c757d; margin-top: 5px;">(Mỗi ô điền 1 ký tự, phần thập phân bắt buộc dùng dấu phẩy <b>,</b> theo quy định)</div>
            </div>`;
    }

    // KIỂM TRA: Nếu đang ở chế độ Live Quiz -> Cấy thêm nút NỘP TỪNG CÂU
    if (window.PhienLamBai && window.PhienLamBai.isLiveQuiz) {
        let dapAnDungTruyen = (cau.dap_an || cau.dapAn || '');
        dapAnDungTruyen = dapAnDungTruyen.replace(/'/g, "\\'");

        htmlBlock += `
            <div style="margin-top: 18px; border-top: 1px dashed #e0e0e0; padding-top: 12px; text-align: right;">
                <button id="btn-live-${maCauLogic}" 
                        onclick="window.ham_8_6_4_nop_tung_cau('${maCauLogic}', '${loaiCau}', '${dapAnDungTruyen}')" 
                        style="padding: 10px 22px; background: #e74c3c; color: white; border: none; border-radius: 6px; font-weight: 900; font-size: 14px; cursor: pointer; box-shadow: 0 3px 6px rgba(231,76,60,0.2); transition: 0.2s;"
                        onmouseover="if(!this.disabled) this.style.background='#c0392b'" 
                        onmouseout="if(!this.disabled) this.style.background='#e74c3c'">
                    🚀 GỬI & KHÓA CÂU NÀY
                </button>
            </div>
        `;
    }

    return htmlBlock + `</div>`;
}


// =====================================================================
// HÀM MỚI: Phóng to ảnh bài làm / đề thi cho học sinh trên điện thoại
// =====================================================================
window.ham_hs_phong_to_anh_chi_tiet = function (urlAnh) {
    let oldModal = document.getElementById('modal-zoom-anh-hs');
    if (oldModal) oldModal.remove();

    let modal = document.createElement('div');
    modal.id = 'modal-zoom-anh-hs';
    modal.style.cssText = 'position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.85); z-index:9999999; display:flex; justify-content:center; align-items:center; backdrop-filter:blur(3px); padding:15px; box-sizing:border-box;';

    modal.innerHTML = `
        <div style="position:relative; max-width:100%; max-height:100%; display:flex; flex-direction:column; align-items:center;">
            <button onclick="this.closest('#modal-zoom-anh-hs').remove()" style="position:absolute; top:-40px; right:0; background:#dc3545; color:white; border:none; width:36px; height:36px; border-radius:50%; font-size:18px; font-weight:bold; cursor:pointer; box-shadow:0 2px 5px rgba(0,0,0,0.3);">✕</button>
            <div style="overflow:auto; max-width:95vw; max-height:85vh; background:#fff; border-radius:8px; padding:5px;">
                <img src="${urlAnh}" style="width:100%; height:auto; display:block; object-fit:contain;">
            </div>
            <div style="color:#fff; font-size:12px; margin-top:10px; font-style:italic;">Chạm nút (✕) ở góc trên để đóng ảnh</div>
        </div>
    `;

    // Bấm ra ngoài vùng ảnh cũng tự đóng modal cho tiện trên mobile
    modal.onclick = function (e) {
        if (e.target === modal) modal.remove();
    };

    document.body.appendChild(modal);
};
// =====================================================================
// HÀM BỔ TRỢ: Kiểm tra nhanh định dạng Trả lời ngắn (Báo lỗi ngay khi nhập sai dấu)
// =====================================================================
window.ham_kiem_tra_dinh_dang_tln = function (maCauLogic, ans) {
    const warnEl = document.getElementById(`tln-warn-${maCauLogic}`);
    if (!warnEl) return;

    if (!ans) {
        warnEl.innerHTML = "";
        return;
    }

    // Nếu học sinh lỡ tay nhập dấu chấm (.)
    if (ans.includes('.')) {
        warnEl.innerHTML = `⚠️ Nhập sai quy định: Phần thập phân phải dùng dấu phẩy (<b>,</b>) thay vì dấu chấm (<b>.</b>). Vui lòng sửa lại!`;
        return;
    }

    // Kiểm tra ký tự lạ (chỉ cho phép số 0-9, dấu trừ -, dấu phẩy ,)
    const hopLe = /^[0-9\-,]+$/.test(ans);
    if (!hopLe) {
        warnEl.innerHTML = `⚠️ Ký tự không hợp lệ! Chỉ cho phép số, dấu trừ (-) và dấu phẩy (,).`;
        return;
    }

    // Nếu đúng quy định thì xóa sạch thông báo lỗi
    warnEl.innerHTML = "";
};

// // =====================================================================
// // HÀM 8.12: NỘP BÀI TỔNG VÀ GỌI SUPABASE CHẤM ĐIỂM BẢO MẬT (KÈM TÍNH KIM CƯƠNG)
// // =====================================================================
// async function ham_8a_12_nop_bai_va_cham_diem_trac_nghiem(isForce = false) {
    
//     // 🌟 BƯỚC KIỂM TRA CHẶN NỘP NẾU CÓ CÂU TLN DÙNG DẤU CHẤM (.)
//     let coLoiDinhDang = false;
//     let cauLoiId = null;

//     if (window.PhienLamBai && window.PhienLamBai.dap_an_hoc_sinh) {
//         for (let maCau in window.PhienLamBai.dap_an_hoc_sinh) {
//             let val = window.PhienLamBai.dap_an_hoc_sinh[maCau];
//             // Nếu là câu trả lời ngắn và chuỗi đáp án chứa dấu chấm
//             if (typeof val === 'string' && val.includes('.')) {
//                 // Kiểm tra xem câu này có phải dạng TLN không
//                 const cauObj = window.PhienLamBai.danh_sach_cau_hoi.find(c => (c.ma_cau_hoi || c.maCau) === maCau);
//                 if (cauObj && (cauObj.kieuCau || cauObj.loaiCau || "").toUpperCase() === 'TLN') {
//                     coLoiDinhDang = true;
//                     cauLoiId = maCau;
//                     break;
//                 }
//             }
//         }
//     }

//     if (coLoiDinhDang) {
//         Swal.fire({
//             icon: 'warning',
//             title: 'Lỗi định dạng thập phân!',
//             text: 'Phát hiện câu trả lời ngắn đang dùng dấu chấm (.) thay vì dấu phẩy (,) theo đúng quy định. Vui lòng kiểm tra và sửa lại trước khi nộp bài!',
//             confirmButtonColor: '#d33'
//         });
//         if (cauLoiId) {
//             const el = document.getElementById(`cau-${cauLoiId}`);
//             if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
//         }
//         return; // Dừng tiến trình nộp bài
//     }
    
    
//     if (!isForce) {
//         if (!confirm("Bạn có chắc chắn muốn nộp bài? Hãy chắc chắn rằng bạn đã soát lại toàn bộ đáp án.")) return;
//     }

//     const btnNop = document.getElementById('btn-nop-bai');
//     if (btnNop) { btnNop.innerText = "⏳ HỆ THỐNG ĐANG CHẤM..."; btnNop.disabled = true; }

//     const phien = window.PhienLamBai;
//     if (phien.id_timer) clearInterval(phien.id_timer);

//     if (phien.isLiveQuiz && window.HocSinhLiveChannel) {
//         _supabase.removeChannel(window.HocSinhLiveChannel);
//         window.HocSinhLiveChannel = null;
//     }

//     let payloadBaiLam = {};
//     phien.danh_sach_cau_hoi.forEach(cau => {
//         const maCauChuan = cau.ma_cau_hoi || cau.maCau;
//         const dapanHS = phien.dap_an_hoc_sinh[maCauChuan];
//         const kieu = (cau.kieuCau || cau.loaiCau || "TN").toUpperCase();

//         if (kieu === 'DS' && typeof dapanHS === 'object') {
//             let strDS = "";
//             ['A', 'B', 'C', 'D'].forEach(k => { strDS += dapanHS[k] || dapanHS[k.toUpperCase()] || "_"; });
//             payloadBaiLam[maCauChuan] = strDS;
//         } else {
//             payloadBaiLam[maCauChuan] = dapanHS || "";
//         }
//     });

//     const tBatDau = phien.thoi_diem_bat_dau || Date.now();
//     const soGiayThucTe = Math.floor((Date.now() - tBatDau) / 1000);
//     const thoiGianLamBaiStr = `${Math.floor(soGiayThucTe / 60)} phút ${soGiayThucTe % 60} giây`;
    

//     try {
//         const { data: diemSoBiMat, error: errCham } = await _supabase.rpc('cham_diem_bai_thi_trac_nghiem', {
//             p_id_ket_qua: phien.id_ket_qua_database,
//             p_ma_nhiem_vu: phien.ma_nhiem_vu,
//             p_dap_an_hoc_sinh: payloadBaiLam,
//             p_thoi_gian_lam_bai: thoiGianLamBaiStr
//         });

//         if (errCham) throw errCham;


//         // 🌟 [AUTO-SAVE BƯỚC 4] CHỐT TRẠNG THÁI VÀ DỌN RÁC BỘ NHỚ
//         if (!phien.isLiveQuiz) {
//             // Update trạng thái thành Đã Nộp để đóng sổ
//             await _supabase.from('ket_qua_trac_nghiem')
//                 .update({ trang_thai_lam_bai: 'da_nop' })
//                 .eq('id', phien.id_ket_qua_database);

//             // Xóa bộ nhớ tạm và dừng đồng hồ Auto-save
//             if (typeof ham_16_4_don_dep_sau_khi_nop === 'function') {
//                 ham_16_4_don_dep_sau_khi_nop(phien.ma_nhiem_vu);
//             }
//         }




//         const diemTongKet = Number(diemSoBiMat || 0);

//         document.body.style.overflow = 'auto';
//         document.documentElement.style.overflow = 'auto';
//         const khongGianThi = document.getElementById('khong-gian-thi-toan-man-hinh');
//         if (khongGianThi) khongGianThi.remove();

//         // ==============================================================
//         // 4. THUẬT TOÁN KIM CƯƠNG (SỔ CÁI VÀ ĐỘ CHÊNH LỆCH)
//         // ==============================================================
//         let kcTheoDiem = 1;
//         if (diemTongKet === 10) kcTheoDiem = 4;
//         else if (diemTongKet >= 8) kcTheoDiem = 3;
//         else if (diemTongKet >= 5) kcTheoDiem = 2;

//         let soCaiKC = GocHocSinhState.chi_tiet_kim_cuong || {};
//         let tongKC = GocHocSinhState.kim_cuong || 0;
//         let maNV = phien.ma_nhiem_vu;

//         let kcCu = soCaiKC[maNV] || 0;
//         let chenhLechKC = kcTheoDiem - kcCu;

//         tongKC += chenhLechKC;
//         if (tongKC < 0) tongKC = 0;
//         soCaiKC[maNV] = kcTheoDiem;

//         GocHocSinhState.kim_cuong = tongKC;
//         GocHocSinhState.chi_tiet_kim_cuong = soCaiKC;

//         let textThongBaoKC = "";
//         if (chenhLechKC > 0) {
//             textThongBaoKC = `<span style="font-size: 20px; color: #00bcd4; font-weight: bold;">+${chenhLechKC} 💎 Kim Cương</span>`;
//         } else if (chenhLechKC < 0) {
//             textThongBaoKC = `<span style="font-size: 18px; color: #e74c3c; font-weight: bold;">${chenhLechKC} 💎 Kim Cương (Do điểm thấp hơn)</span>`;
//         } else {
//             textThongBaoKC = `<span style="font-size: 16px; color: #f39c12; font-weight: bold;">Không thay đổi 💎 Kim Cương</span>`;
//         }

//         // ==============================================================
//         // 5. RẼ NHÁNH GIAO DIỆN SAU KHI TÍNH KIM CƯƠNG
//         // ==============================================================
//         if (phien.isLiveQuiz) {
//             if (window.ThongTinLiveHocSinh && window.ThongTinLiveHocSinh.maPhong) {
//                 await _supabase.from('tien_do_live_quiz')
//                     .update({ da_nop: true, diem_so: diemTongKet })
//                     .eq('ma_phong', window.ThongTinLiveHocSinh.maPhong)
//                     .eq('uid_hoc_sinh', GocHocSinhState.uid);
//             }

//             // Lưu Kim Cương lên Server
//             await _supabase.from('hoc_sinh')
//                 .update({ kim_cuong: tongKC, chi_tiet_kim_cuong: soCaiKC })
//                 .eq('uid', GocHocSinhState.uid);

//             const khuVucDashboard = document.getElementById('dashboard-container');
//             if (khuVucDashboard) khuVucDashboard.style.display = 'block';

//             if (typeof window.ham_8_6_6_man_hinh_ket_qua_cho === 'function') {
//                 window.ham_8_6_6_man_hinh_ket_qua_cho(diemTongKet);
//             }

//             Swal.fire({
//                 title: isForce ? '⏳ HẾT GIỜ LÀM BÀI!' : '📤 NỘP BÀI THÀNH CÔNG!',
//                 html: `Thành tích đấu trường của em: <b>${diemTongKet.toFixed(2)} điểm</b><br><br>${textThongBaoKC}`,
//                 icon: 'success',
//                 timer: 4000,
//                 showConfirmButton: true
//             });

//         } else {
//             let tienDoHienTai = GocHocSinhState.tien_do_lam_bai || {};
//             tienDoHienTai[phien.ma_nhiem_vu] = (tienDoHienTai[phien.ma_nhiem_vu] || 0) + 1;

//             // Lưu Tiến độ và Kim Cương lên Server cùng 1 nhịp
//             await _supabase.from('hoc_sinh')
//                 .update({
//                     tien_do_lam_bai: tienDoHienTai,
//                     kim_cuong: tongKC,
//                     chi_tiet_kim_cuong: soCaiKC
//                 })
//                 .eq('uid', GocHocSinhState.uid);

//             GocHocSinhState.tien_do_lam_bai = tienDoHienTai;

//             Swal.fire({
//                 title: '🏆 NỘP BÀI THÀNH CÔNG!',
//                 html: `Điểm số của em là: <b>${diemTongKet.toFixed(2)} điểm</b><br><br>${textThongBaoKC}`,
//                 icon: 'success',
//                 confirmButtonText: 'Tuyệt vời',
//                 confirmButtonColor: '#28a745'
//             }).then(() => {
//                 document.getElementById('dashboard-container').style.display = 'block';
//                 ham_3b_1_tai_nhiem_vu_cua_toi(GocHocSinhState.uid, GocHocSinhState.danh_sach_ma_lop, GocHocSinhState.ten);
//             });
//         }

//     } catch (err) {
//         alert("❌ Máy chủ quá tải hoặc lỗi khi chấm: " + err.message);
//         if (btnNop) { btnNop.innerText = "NỘP LẠI"; btnNop.disabled = false; }
//     }
// }



// =====================================================================
// HÀM 8.12: NỘP BÀI TỔNG (CẤP BÁO SỐ LẦN CHUYỂN TAB VÀO DATABASE)
// =====================================================================
window.ham_8a_12_nop_bai_va_cham_diem_trac_nghiem = async function (isForce = false) {
    if (!isForce) {
        if (!confirm("Bạn có chắc chắn muốn nộp bài? Hãy chắc chắn rằng bạn đã soát lại toàn bộ đáp án.")) return;
    }

    // Dọn dẹp sự kiện theo dõi ngay lập tức để không cản trở lúc chờ mạng nộp bài
    document.removeEventListener("visibilitychange", window.ham_8_6_9_theo_doi_gian_lan);

    const btnNop = document.getElementById('btn-nop-bai');
    if (btnNop) { btnNop.innerText = "⏳ HỆ THỐNG ĐANG CHẤM..."; btnNop.disabled = true; }

    const phien = window.PhienLamBai;
    if (phien.id_timer) clearInterval(phien.id_timer);

    if (phien.isLiveQuiz && window.HocSinhLiveChannel) {
        _supabase.removeChannel(window.HocSinhLiveChannel);
        window.HocSinhLiveChannel = null;
    }

    let payloadBaiLam = {};
    phien.danh_sach_cau_hoi.forEach(cau => {
        const maCauChuan = cau.ma_cau_hoi || cau.maCau;
        const dapanHS = phien.dap_an_hoc_sinh[maCauChuan];
        const kieu = (cau.kieuCau || cau.loaiCau || "TN").toUpperCase();

        if (kieu === 'DS' && typeof dapanHS === 'object') {
            let strDS = "";
            ['A', 'B', 'C', 'D'].forEach(k => { strDS += dapanHS[k] || dapanHS[k.toUpperCase()] || "_"; });
            payloadBaiLam[maCauChuan] = strDS;
        } else {
            payloadBaiLam[maCauChuan] = dapanHS || "";
        }
    });

    const tBatDau = phien.thoi_diem_bat_dau || Date.now();
    const soGiayThucTe = Math.floor((Date.now() - tBatDau) / 1000);

    // 🌟 GHI NHẬN HÀNH VI GIAN LẬN VÀO THỜI GIAN LÀM BÀI TRƯỚC KHI BẮN LÊN DB
    let thoiGianLamBaiStr = `${Math.floor(soGiayThucTe / 60)} phút ${soGiayThucTe % 60} giây`;
    if (phien.soLanChuyenTab > 0) {
        thoiGianLamBaiStr += ` (CẢNH BÁO: Rời màn hình ${phien.soLanChuyenTab} lần)`;
    }

    try {
        const { data: diemSoBiMat, error: errCham } = await _supabase.rpc('cham_diem_bai_thi_trac_nghiem', {
            p_id_ket_qua: phien.id_ket_qua_database,
            p_ma_nhiem_vu: phien.ma_nhiem_vu,
            p_dap_an_hoc_sinh: payloadBaiLam,
            p_thoi_gian_lam_bai: thoiGianLamBaiStr
        });

        if (errCham) throw errCham;

        if (!phien.isLiveQuiz) {
            await _supabase.from('ket_qua_trac_nghiem')
                .update({ trang_thai_lam_bai: 'da_nop' })
                .eq('id', phien.id_ket_qua_database);

            if (typeof ham_16_4_don_dep_sau_khi_nop === 'function') {
                ham_16_4_don_dep_sau_khi_nop(phien.ma_nhiem_vu);
            }
        }

        const diemTongKet = Number(diemSoBiMat || 0);

        document.body.style.overflow = 'auto';
        document.documentElement.style.overflow = 'auto';
        const khongGianThi = document.getElementById('khong-gian-thi-toan-man-hinh');
        if (khongGianThi) khongGianThi.remove();

        // THUẬT TOÁN KIM CƯƠNG
        let kcTheoDiem = 1;
        if (diemTongKet === 10) kcTheoDiem = 4;
        else if (diemTongKet >= 8) kcTheoDiem = 3;
        else if (diemTongKet >= 5) kcTheoDiem = 2;

        let soCaiKC = GocHocSinhState.chi_tiet_kim_cuong || {};
        let tongKC = GocHocSinhState.kim_cuong || 0;
        let maNV = phien.ma_nhiem_vu;

        let kcCu = soCaiKC[maNV] || 0;
        let chenhLechKC = kcTheoDiem - kcCu;

        tongKC += chenhLechKC;
        if (tongKC < 0) tongKC = 0;
        soCaiKC[maNV] = kcTheoDiem;

        GocHocSinhState.kim_cuong = tongKC;
        GocHocSinhState.chi_tiet_kim_cuong = soCaiKC;

        let textThongBaoKC = "";
        if (chenhLechKC > 0) {
            textThongBaoKC = `<span style="font-size: 20px; color: #00bcd4; font-weight: bold;">+${chenhLechKC} 💎 Kim Cương</span>`;
        } else if (chenhLechKC < 0) {
            textThongBaoKC = `<span style="font-size: 18px; color: #e74c3c; font-weight: bold;">${chenhLechKC} 💎 Kim Cương (Do điểm thấp hơn)</span>`;
        } else {
            textThongBaoKC = `<span style="font-size: 16px; color: #f39c12; font-weight: bold;">Không thay đổi 💎 Kim Cương</span>`;
        }

        if (phien.isLiveQuiz) {
            if (window.ThongTinLiveHocSinh && window.ThongTinLiveHocSinh.maPhong) {
                await _supabase.from('tien_do_live_quiz')
                    .update({ da_nop: true, diem_so: diemTongKet })
                    .eq('ma_phong', window.ThongTinLiveHocSinh.maPhong)
                    .eq('uid_hoc_sinh', GocHocSinhState.uid);
            }

            await _supabase.from('hoc_sinh')
                .update({ kim_cuong: tongKC, chi_tiet_kim_cuong: soCaiKC })
                .eq('uid', GocHocSinhState.uid);

            const khuVucDashboard = document.getElementById('dashboard-container');
            if (khuVucDashboard) khuVucDashboard.style.display = 'block';

            if (typeof window.ham_8_6_6_man_hinh_ket_qua_cho === 'function') {
                window.ham_8_6_6_man_hinh_ket_qua_cho(diemTongKet);
            }

            Swal.fire({
                title: isForce ? '⏳ HẾT GIỜ LÀM BÀI!' : '📤 NỘP BÀI THÀNH CÔNG!',
                html: `Thành tích đấu trường của em: <b>${diemTongKet.toFixed(2)} điểm</b><br><br>${textThongBaoKC}`,
                icon: 'success',
                timer: 4000,
                showConfirmButton: true
            });

        } else {
            let tienDoHienTai = GocHocSinhState.tien_do_lam_bai || {};
            tienDoHienTai[phien.ma_nhiem_vu] = (tienDoHienTai[phien.ma_nhiem_vu] || 0) + 1;

            await _supabase.from('hoc_sinh')
                .update({
                    tien_do_lam_bai: tienDoHienTai,
                    kim_cuong: tongKC,
                    chi_tiet_kim_cuong: soCaiKC
                })
                .eq('uid', GocHocSinhState.uid);

            GocHocSinhState.tien_do_lam_bai = tienDoHienTai;

            Swal.fire({
                title: '🏆 NỘP BÀI THÀNH CÔNG!',
                html: `Điểm số của em là: <b>${diemTongKet.toFixed(2)} điểm</b><br><br>${textThongBaoKC}`,
                icon: 'success',
                confirmButtonText: 'Tuyệt vời',
                confirmButtonColor: '#28a745'
            }).then(() => {
                document.getElementById('dashboard-container').style.display = 'block';
                ham_3b_1_tai_nhiem_vu_cua_toi(GocHocSinhState.uid, GocHocSinhState.danh_sach_ma_lop, GocHocSinhState.ten);
            });
        }

    } catch (err) {
        alert("❌ Máy chủ quá tải hoặc lỗi khi chấm: " + err.message);
        if (btnNop) { btnNop.innerText = "NỘP LẠI"; btnNop.disabled = false; }
    }
};

// // ==============================================================
// // Hàm 8.13: Tải dữ liệu Xem lại bài (Tích hợp chốt chặn File Bóng Ma)
// // ==============================================================
// window.ham_8a_13_xem_lai_ket_qua_trac_nghiem = async function (maNhiemVu, idKetQua) {
//     const vungLamViec = document.getElementById('dashboard-container');
//     vungLamViec.style.display = 'none';

//     const loadingDiv = document.createElement('div');
//     loadingDiv.id = 'khong-gian-loading-xem-lai';
//     loadingDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: #f0f2f5; z-index: 99999; display: flex; flex-direction: column; justify-content: center; align-items: center;";
//     loadingDiv.innerHTML = `
//         <div style="border: 4px solid #ccc; border-top: 4px solid #d35400; border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite;"></div>
//         <h3 style="margin-top:20px; color:#d35400;">🔍 Đang trích xuất bài làm và đối chiếu bảo mật...</h3>
//         <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
//     `;
//     document.body.appendChild(loadingDiv);

//     try {
//         // 1. TẢI DỮ LIỆU TỪ SUPABASE
//         const { data: ketQua, error: errKQ } = await _supabase.from('ket_qua_trac_nghiem').select('*').eq('id', idKetQua).single();
//         if (errKQ || !ketQua) throw new Error("Không tìm thấy dữ liệu bài làm!");

//         const { data: nv, error: errNV } = await _supabase.from('nhiem_vu_trac_nghiem').select('*').eq('ma_nhiem_vu', maNhiemVu).single();
//         if (errNV || !nv) throw new Error("Không tìm thấy thông tin nhiệm vụ!");

//         // Lấy Học liệu (Gồm: Bản đồ cấu trúc, Link Đề, Link Giải Bóng Ma)
//         const { data: dataHocLieu, error: errHL } = await _supabase.from('hoc_lieu_trac_nghiem').select('danh_sach_cau_hoi, url_github, url_file_giai').eq('ma_hoc_lieu', nv.ma_hoc_lieu).single();
//         if (errHL) throw errHL;

//         // ==============================================================
//         // 🔒 CHỐT CHẶN BẢO MẬT: KIỂM TRA QUYỀN TRUY CẬP TRƯỚC KHI TẢI DỮ LIỆU
//         // ==============================================================
//         let congBo = { thoi_diem: CFG_NV_TN.THOI_DIEM.KHOA, muc_do: CFG_NV_TN.MUC_DO.KHONG };
//         try { congBo = typeof nv.cau_hinh_dap_an === 'string' ? JSON.parse(nv.cau_hinh_dap_an) : (nv.cau_hinh_dap_an || congBo); } catch (e) { }

//         const now = new Date();
//         const tDongDe = nv.thoi_gian_dong ? new Date(nv.thoi_gian_dong) : null;
//         let hopLeThoiDiem = false;

//         const td = congBo.thoi_diem;
//         if (td === CFG_NV_TN.THOI_DIEM.SAU_NOP) { hopLeThoiDiem = true; }
//         else if (td === CFG_NV_TN.THOI_DIEM.SAU_HET_HAN) { if (tDongDe && now > tDongDe) hopLeThoiDiem = true; }
//         else if (td && td.startsWith("HEN_GIO|")) { if (now > new Date(td.split("|")[1])) hopLeThoiDiem = true; }

//         const choPhepXemDapAn = hopLeThoiDiem && (congBo.muc_do === CFG_NV_TN.MUC_DO.DAPAN_DIEM || congBo.muc_do === CFG_NV_TN.MUC_DO.FULL_LOIGIAI);
//         const choPhepXemLoiGiai = hopLeThoiDiem && (congBo.muc_do === CFG_NV_TN.MUC_DO.FULL_LOIGIAI);

//         // ==============================================================
//         // 2. TẢI FILE ĐỀ THI TỪ GITHUB (Luôn được tải để hiện nội dung câu hỏi)
//         // ==============================================================
//         let urlFileGitHub = dataHocLieu.url_github;
//         if (!urlFileGitHub) {
//             let maDeGoc = nv.ma_hoc_lieu;
//             if (maDeGoc.startsWith("HL_DE_")) maDeGoc = maDeGoc.replace("HL_DE_", "");
//             urlFileGitHub = `https://ducchinh2308.github.io/LuyenToan2308/Kho_De_Thi/${maDeGoc}/DeThi_${maDeGoc}.json`;
//         }

//         const resDe = await fetch(urlFileGitHub);
//         if (!resDe.ok) throw new Error("Không tải được đề gốc từ Github!");
//         const dataGitHub = await resDe.json();

//         // ==============================================================
//         // 3. TẢI FILE GIẢI BÓNG MA (CHỈ TẢI KHI ĐƯỢC PHÉP XEM LỜI GIẢI)
//         // ==============================================================
//         let dataGiaiGop = null;
//         if (choPhepXemLoiGiai && dataHocLieu.url_file_giai) {
//             try {
//                 const resGiai = await fetch(dataHocLieu.url_file_giai);
//                 if (resGiai.ok) dataGiaiGop = await resGiai.json();
//             } catch (e) { console.error("Không tải được file bóng ma", e); }
//         }

//         // ==============================================================
//         // 4. RÁP BẢN ĐỒ VÀ TẨY TRẮNG RAM NẾU KHÔNG CÓ QUYỀN
//         // ==============================================================
//         const deThiHoanChinh = (dataHocLieu.danh_sach_cau_hoi || []).map(mapItem => {
//             const noiDung = (dataGitHub.danhSachCauHoi || dataGitHub.danh_sach_cau_hoi || []).find(c => c.maCau === mapItem.ma_cau_hoi) || {};

//             // Tìm lời giải từ File bóng ma thông qua mã bảo mật sol_
//             let htmlLoiGiaiChiTiet = null;
//             if (choPhepXemLoiGiai && dataGiaiGop) {
//                 const matchGiai = (dataGiaiGop.danhSachLoiGiai || []).find(g => g.maBaoMat === mapItem.ma_loi_giai);
//                 if (matchGiai) htmlLoiGiaiChiTiet = matchGiai.loiGiaiHtml;
//             }

//             return {
//                 ...mapItem,
//                 ...noiDung,
//                 // 🔒 TẨY TRẮNG: Học sinh F12 cũng chỉ thấy giá trị null nếu không được phép xem
//                 dap_an: choPhepXemDapAn ? mapItem.dap_an : null,
//                 loiGiaiHtml: htmlLoiGiaiChiTiet
//             };
//         });

//         const baseUrlHinhAnh = urlFileGitHub.substring(0, urlFileGitHub.lastIndexOf('/')) + "/HinhAnh";

//         document.getElementById('khong-gian-loading-xem-lai').remove();

//         // Truyền thẳng quyền hạn đã chốt xuống Hàm vẽ giao diện
//         ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(ketQua, deThiHoanChinh, nv, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai);

//     } catch (err) {
//         document.getElementById('khong-gian-loading-xem-lai')?.remove();
//         document.getElementById('dashboard-container').style.display = 'block';
//         alert("❌ Lỗi mở bài thi: " + err.message);
//     }
// };

// // ==============================================================
// // Hàm 8.14: Vẽ Giao diện Xem Lại (Chỉ làm nhiệm vụ hiển thị đơn thuần)
// // ==============================================================
// function ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(ketQua, deThi, nv, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai) {
//     document.body.style.overflow = 'hidden';
//     document.documentElement.style.overflow = 'hidden';

//     const chiTietHS = {};
//     if (ketQua.chi_tiet_lam_bai) {
//         ketQua.chi_tiet_lam_bai.forEach(item => { chiTietHS[item.maCau] = item; });
//     }

//     let dsTN = [], dsDS = [], dsTLN = [];
//     deThi.forEach(cau => {
//         const loai = (cau.kieuCau || cau.loaiCau || "TN").toUpperCase();
//         if (loai === "TN") dsTN.push(cau);
//         else if (loai === "DS") dsDS.push(cau);
//         else if (loai === "TLN") dsTLN.push(cau);
//     });

//     let htmlContentRight = `<div style="background:#d35400; color:white; padding:15px; border-radius:8px; margin-bottom:20px; box-shadow:0 4px 6px rgba(0,0,0,0.1);"><h2 style="margin:0; font-size:18px; text-transform: uppercase;">🔍 XEM LẠI BÀI: ${nv.ten_nhiem_vu}</h2></div>`;

//     if (!choPhepXemDapAn) {
//         htmlContentRight += `
//             <div style="background: #fff3cd; border: 1px solid #ffe69c; color: #856404; padding: 12px; border-radius: 6px; margin-bottom: 20px; font-weight: bold; font-size: 14px;">
//                 🔒 Hệ thống đang khóa đáp án và lời giải chi tiết theo quy định của Thầy/Cô. Em hiện tại chỉ được xem điểm số và lựa chọn của mình.
//             </div>`;
//     }

//     let htmlNavLeft = ``;

//     const sinhGiaoDienNhom = (tieuDePhan, danhSach, loaiCau) => {
//         if (danhSach.length === 0) return;

//         htmlContentRight += `<h3 style="color: #c0392b; border-bottom: 2px solid #c0392b; padding-bottom: 5px; margin-top: 40px; margin-bottom: 20px; font-size: 20px; text-transform: uppercase;">${tieuDePhan}</h3>`;
//         let tenNav = loaiCau === 'TN' ? 'TN' : (loaiCau === 'DS' ? 'ĐS' : 'TLN');
//         htmlNavLeft += `<div style="margin-bottom: 15px;"><h4 style="margin: 0 0 10px 0; color: #c0392b; font-size: 13px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">📍 PHẦN ${tenNav}</h4><div style="display: flex; flex-wrap: wrap; gap: 8px;">`;

//         let sttPhan = 1;

//         // Tìm đoạn code duyệt danh sách
//         //console.log("DEBUG-LIST:", danhSach); // Thay danh_sach_cau_hoi_goc bằng tên biến thực tế thầy dùng


//         danhSach.forEach(cau => {
//             const maCauLogic = cau.ma_cau_hoi || cau.maCau;
//             //const baiLamCuaHS = chiTietHS[maCauLogic] || { luaChonHS: null, ketQua: "Bỏ trống", diem: 0 };
//             const baiLamCuaHS = chiTietHS[maCauLogic] || { luaChonHS: {}, ketQua: "Bỏ trống", diem: 0 };

//             htmlContentRight += ham_8a_20_taoGiaoDienCauHoiDaCham_trac_nghiem(cau, baiLamCuaHS, sttPhan, loaiCau, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai);

//             let mauNut = "#e9ecef", vienNut = "#ced4da", mauChu = "#495057";
//             if (choPhepXemDapAn) {
//                 if (baiLamCuaHS.ketQua === "Đúng") { mauNut = "#d4edda"; vienNut = "#c3e6cb"; mauChu = "#155724"; }
//                 else if (baiLamCuaHS.ketQua === "Sai" || (baiLamCuaHS.diem > 0 && baiLamCuaHS.diem < 1 && loaiCau === 'DS')) { mauNut = "#f8d7da"; vienNut = "#f5c6cb"; mauChu = "#721c24"; }
//             } else {
//                 if (baiLamCuaHS.luaChonHS || (loaiCau === 'DS' && Object.keys(baiLamCuaHS.luaChonHS || {}).length > 0)) {
//                     mauNut = "#e8f4f8"; vienNut = "#b8daff"; mauChu = "#0056b3";
//                 }
//             }

//             htmlNavLeft += `
//                 <div onclick="document.getElementById('review-cau-${maCauLogic}').scrollIntoView({behavior: 'smooth', block: 'center'})" 
//                      style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 42px; height: 42px; background: ${mauNut}; border: 1px solid ${vienNut}; border-radius: 6px; cursor: pointer; color: ${mauChu}; font-weight: bold; font-size: 14px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
//                     <span style="line-height: 1;">${sttPhan}</span>
//                 </div>`;
//             sttPhan++;
//         });
//         htmlNavLeft += `</div></div>`;
//     };

//     sinhGiaoDienNhom("PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn", dsTN, "TN");
//     sinhGiaoDienNhom("PHẦN II. Câu trắc nghiệm đúng/sai", dsDS, "DS");
//     sinhGiaoDienNhom("PHẦN III. Câu trắc nghiệm trả lời ngắn", dsTLN, "TLN");

//     const rootDiv = document.createElement('div');
//     rootDiv.id = 'khong-gian-xem-lai-toan-man-hinh';
//     rootDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; display: flex; background: #e9ecef; box-sizing: border-box; z-index: 99999;";

//     rootDiv.innerHTML = `
//         <div style="flex: 0 0 70px; background: #fff; display: flex; flex-direction: column; border-right: 1px solid #ccc; box-shadow: 2px 0 10px rgba(0,0,0,0.05); z-index: 10;">
//             <div style="padding: 15px; background: #fffdf5; border-bottom: 1px solid #eee; text-align:center;">
//                 <div style="font-size: 12px; color: #d35400; font-weight: bold; text-transform: uppercase;">Điểm số</div>
//                 <div style="color: #c0392b; font-size: 32px; font-weight: 900; line-height: 1.2;">${ketQua.tong_diem}</div>
//             </div>
//             <div style="flex: 1; overflow-y: auto; padding: 15px; background: #fcfcfc;">${htmlNavLeft}</div>
//             <div style="padding: 15px; border-top: 1px solid #eee; background: #fff;">
//                 <button onclick="ham_8a_22_dongGiaoDienXemLai_trac_nghiem()" style="width: 100%; padding: 15px; background: #6c757d; color: white; border: none; border-radius: 6px; font-weight: bold; font-size: 16px; cursor: pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.2);">⬅️ QUAY LẠI</button>
//             </div>
//         </div>
//         <div id="khu-vuc-cuon-review" style="flex: 1; padding: 30px; overflow-y: auto; scroll-behavior: smooth; position: relative;">
//             <div style="max-width: 900px; margin: 0 auto; padding-bottom: 100px;">${htmlContentRight}</div>
//         </div>
//     `;
//     document.body.appendChild(rootDiv);

//     if (window.renderMathInElement) {
//         window.renderMathInElement(document.getElementById('khu-vuc-cuon-review'), { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false, macros: { "\\heva": "\\left\\{\\begin{array}{l}#1\\end{array}\\right.", "\\hoac": "\\left[\\begin{array}{l}#1\\end{array}\\right." } });
//     } else if (window.MathJax) MathJax.typesetPromise();

//     let oldTikz = document.getElementById('tikz-script-reload');
//     if (oldTikz) oldTikz.remove();
//     let newTikz = document.createElement('script');
//     newTikz.id = 'tikz-script-reload';
//     newTikz.src = 'https://tikzjax.com/v1/tikzjax.js';
//     document.body.appendChild(newTikz);
// }


// ==============================================================
// Hàm 8.13: Tải dữ liệu Xem lại bài (Tích hợp chốt chặn File Bóng Ma & OMR)
// ==============================================================
// window.ham_8a_13_xem_lai_ket_qua_trac_nghiem = async function (maNhiemVu, idKetQua) {
//     const vungLamViec = document.getElementById('dashboard-container');
//     vungLamViec.style.display = 'none';

//     const loadingDiv = document.createElement('div');
//     loadingDiv.id = 'khong-gian-loading-xem-lai';
//     loadingDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: #f0f2f5; z-index: 99999; display: flex; flex-direction: column; justify-content: center; align-items: center;";
//     loadingDiv.innerHTML = `
//         <div style="border: 4px solid #ccc; border-top: 4px solid #d35400; border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite;"></div>
//         <h3 style="margin-top:20px; color:#d35400;">🔍 Đang trích xuất bài làm và đối chiếu bảo mật...</h3>
//         <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
//     `;
//     document.body.appendChild(loadingDiv);

//     try {
//         // 1. TẢI DỮ LIỆU TỪ SUPABASE
//         const { data: ketQua, error: errKQ } = await _supabase.from('ket_qua_trac_nghiem').select('*').eq('id', idKetQua).single();
//         if (errKQ || !ketQua) throw new Error("Không tìm thấy dữ liệu bài làm!");

//         const { data: nv, error: errNV } = await _supabase.from('nhiem_vu_trac_nghiem').select('*').eq('ma_nhiem_vu', maNhiemVu).single();
//         if (errNV || !nv) throw new Error("Không tìm thấy thông tin nhiệm vụ!");

//         // Phân tích metadata/chi_tiet để nhận diện bài có nguồn OMR
//         const metaOmr = ketQua.chi_tiet && typeof ketQua.chi_tiet === 'object'
//             ? ketQua.chi_tiet
//             : (typeof ketQua.chi_tiet === 'string'
//                 ? (() => { try { return JSON.parse(ketQua.chi_tiet); } catch (_) { return {}; } })()
//                 : {});
//         const laBaiOmr = Boolean(
//             metaOmr?.nguon === 'omr' ||
//             nv?.cau_hinh_dap_an?.nguon === 'omr' ||
//             nv?.metadata?.nguon === 'omr'
//         );

//         if (laBaiOmr) {
//             let urlGiaiOmr = null;
//             if (nv.ma_hoc_lieu) {
//                 const { data: hlOmr } = await _supabase
//                     .from('hoc_lieu_trac_nghiem')
//                     .select('url_file_giai')
//                     .eq('ma_hoc_lieu', nv.ma_hoc_lieu)
//                     .maybeSingle();
//                 urlGiaiOmr = hlOmr?.url_file_giai || null;
//             }

//             document.getElementById('khong-gian-loading-xem-lai')?.remove();
//             ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(
//                 ketQua,
//                 [],
//                 nv,
//                 '',
//                 true,
//                 Boolean(urlGiaiOmr),
//                 {
//                     laBaiOmr: true,
//                     anhGocUrl: metaOmr?.anh_goc_path || '',
//                     anhChamUrl: metaOmr?.anh_cham_path || '',
//                     chiTietText: metaOmr?.chi_tiet_text || '',
//                     maDe: metaOmr?.ma_de || '',
//                     sbd: metaOmr?.sbd || '',
//                     urlFileGiai: urlGiaiOmr
//                 }
//             );
//             return;
//         }

//         // Lấy Học liệu (Gồm: Bản đồ cấu trúc, Link Đề, Link Giải Bóng Ma)
//         const { data: dataHocLieu, error: errHL } = await _supabase.from('hoc_lieu_trac_nghiem').select('danh_sach_cau_hoi, url_github, url_file_giai').eq('ma_hoc_lieu', nv.ma_hoc_lieu).single();
//         if (errHL) throw errHL;

//         // ==============================================================
//         // 🔒 CHỐT CHẶN BẢO MẬT: KIỂM TRA QUYỀN TRUY CẬP TRƯỚC KHI TẢI DỮ LIỆU
//         // ==============================================================
//         let congBo = { thoi_diem: CFG_NV_TN.THOI_DIEM.KHOA, muc_do: CFG_NV_TN.MUC_DO.KHONG };
//         try { congBo = typeof nv.cau_hinh_dap_an === 'string' ? JSON.parse(nv.cau_hinh_dap_an) : (nv.cau_hinh_dap_an || congBo); } catch (e) { }

//         const now = new Date();
//         const tDongDe = nv.thoi_gian_dong ? new Date(nv.thoi_gian_dong) : null;
//         let hopLeThoiDiem = false;

//         const td = congBo.thoi_diem;
//         if (td === CFG_NV_TN.THOI_DIEM.SAU_NOP) { hopLeThoiDiem = true; }
//         else if (td === CFG_NV_TN.THOI_DIEM.SAU_HET_HAN) { if (tDongDe && now > tDongDe) hopLeThoiDiem = true; }
//         else if (td && td.startsWith("HEN_GIO|")) { if (now > new Date(td.split("|")[1])) hopLeThoiDiem = true; }

//         const choPhepXemDapAn = hopLeThoiDiem && (congBo.muc_do === CFG_NV_TN.MUC_DO.DAPAN_DIEM || congBo.muc_do === CFG_NV_TN.MUC_DO.FULL_LOIGIAI);
//         const choPhepXemLoiGiai = hopLeThoiDiem && (congBo.muc_do === CFG_NV_TN.MUC_DO.FULL_LOIGIAI);

//         // ==============================================================
//         // 2. TẢI FILE ĐỀ THI TỪ GITHUB (Luôn được tải để hiện nội dung câu hỏi)
//         // ==============================================================
//         let urlFileGitHub = dataHocLieu.url_github;
//         if (!urlFileGitHub) {
//             let maDeGoc = nv.ma_hoc_lieu;
//             if (maDeGoc.startsWith("HL_DE_")) maDeGoc = maDeGoc.replace("HL_DE_", "");
//             urlFileGitHub = `https://ducchinh2308.github.io/LuyenToan2308/Kho_De_Thi/${maDeGoc}/DeThi_${maDeGoc}.json`;
//         }

//         const resDe = await fetch(urlFileGitHub);
//         if (!resDe.ok) throw new Error("Không tải được đề gốc từ Github!");
//         const dataGitHub = await resDe.json();

//         // ==============================================================
//         // 3. TẢI FILE GIẢI BÓNG MA (CHỈ TẢI KHI ĐƯỢC PHÉP XEM LỜI GIẢI)
//         // ==============================================================
//         let dataGiaiGop = null;
//         if (choPhepXemLoiGiai && dataHocLieu.url_file_giai) {
//             try {
//                 const resGiai = await fetch(dataHocLieu.url_file_giai);
//                 if (resGiai.ok) dataGiaiGop = await resGiai.json();
//             } catch (e) { console.error("Không tải được file bóng ma", e); }
//         }

//         // ==============================================================
//         // 4. RÁP BẢN ĐỒ VÀ TẨY TRẮNG RAM NẾU KHÔNG CÓ QUYỀN
//         // ==============================================================
//         const deThiHoanChinh = (dataHocLieu.danh_sach_cau_hoi || []).map(mapItem => {
//             const noiDung = (dataGitHub.danhSachCauHoi || dataGitHub.danh_sach_cau_hoi || []).find(c => c.maCau === mapItem.ma_cau_hoi) || {};

//             // Tìm lời giải từ File bóng ma thông qua mã bảo mật sol_
//             let htmlLoiGiaiChiTiet = null;
//             if (choPhepXemLoiGiai && dataGiaiGop) {
//                 const matchGiai = (dataGiaiGop.danhSachLoiGiai || []).find(g => g.maBaoMat === mapItem.ma_loi_giai);
//                 if (matchGiai) htmlLoiGiaiChiTiet = matchGiai.loiGiaiHtml;
//             }

//             return {
//                 ...mapItem,
//                 ...noiDung,
//                 // 🔒 TẨY TRẮNG: Học sinh F12 cũng chỉ thấy giá trị null nếu không được phép xem
//                 dap_an: choPhepXemDapAn ? mapItem.dap_an : null,
//                 loiGiaiHtml: htmlLoiGiaiChiTiet
//             };
//         });

//         const baseUrlHinhAnh = urlFileGitHub.substring(0, urlFileGitHub.lastIndexOf('/')) + "/HinhAnh";

//         document.getElementById('khong-gian-loading-xem-lai').remove();

//         // Truyền thẳng quyền hạn đã chốt xuống Hàm vẽ giao diện
//         ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(ketQua, deThiHoanChinh, nv, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai);

//     } catch (err) {
//         document.getElementById('khong-gian-loading-xem-lai')?.remove();
//         document.getElementById('dashboard-container').style.display = 'block';
//         alert("❌ Lỗi mở bài thi: " + err.message);
//     }
// };


// window.ham_8a_13_xem_lai_ket_qua_trac_nghiem = async function (maNhiemVu, idKetQua) {
//     const vungLamViec = document.getElementById('dashboard-container');
//     vungLamViec.style.display = 'none';

//     const loadingDiv = document.createElement('div');
//     loadingDiv.id = 'khong-gian-loading-xem-lai';
//     loadingDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: #f0f2f5; z-index: 99999; display: flex; flex-direction: column; justify-content: center; align-items: center;";
//     loadingDiv.innerHTML = `
//         <div style="border: 4px solid #ccc; border-top: 4px solid #d35400; border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite;"></div>
//         <h3 style="margin-top:20px; color:#d35400;">🔍 Đang trích xuất bài làm và đối chiếu bảo mật...</h3>
//         <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
//     `;
//     document.body.appendChild(loadingDiv);

//     try {
//         const { data: ketQua, error: errKQ } = await _supabase.from('ket_qua_trac_nghiem').select('*').eq('id', idKetQua).single();
//         if (errKQ || !ketQua) throw new Error("Không tìm thấy dữ liệu bài làm!");

//         const { data: nv, error: errNV } = await _supabase.from('nhiem_vu_trac_nghiem').select('*').eq('ma_nhiem_vu', maNhiemVu).single();
//         if (errNV || !nv) throw new Error("Không tìm thấy thông tin nhiệm vụ!");

//         const metaOmr = ketQua.chi_tiet && typeof ketQua.chi_tiet === 'object'
//             ? ketQua.chi_tiet
//             : (typeof ketQua.chi_tiet === 'string'
//                 ? (() => { try { return JSON.parse(ketQua.chi_tiet); } catch (_) { return {}; } })()
//                 : {});
//         const laBaiOmr = Boolean(
//             metaOmr?.nguon === 'omr' ||
//             nv?.cau_hinh_dap_an?.nguon === 'omr' ||
//             nv?.metadata?.nguon === 'omr'
//         );

//         if (laBaiOmr) {
//             let urlGiaiOmr = null;
//             if (nv.ma_hoc_lieu) {
//                 const { data: hlOmr } = await _supabase
//                     .from('hoc_lieu_trac_nghiem')
//                     .select('url_file_giai')
//                     .eq('ma_hoc_lieu', nv.ma_hoc_lieu)
//                     .maybeSingle();
//                 urlGiaiOmr = hlOmr?.url_file_giai || null;
//             }

//             document.getElementById('khong-gian-loading-xem-lai')?.remove();
//             ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(
//                 ketQua,
//                 [],
//                 nv,
//                 '',
//                 true,
//                 Boolean(urlGiaiOmr),
//                 {
//                     laBaiOmr: true,
//                     anhGocUrl: metaOmr?.anh_goc_path || '',
//                     anhChamUrl: metaOmr?.anh_cham_path || '',
//                     chiTietText: metaOmr?.chi_tiet_text || '',
//                     maDe: metaOmr?.ma_de || '',
//                     sbd: metaOmr?.sbd || '',
//                     urlFileGiai: urlGiaiOmr
//                 }
//             );
//             return;
//         }

//         const { data: dataHocLieu, error: errHL } = await _supabase.from('hoc_lieu_trac_nghiem').select('danh_sach_cau_hoi, url_github, url_file_giai').eq('ma_hoc_lieu', nv.ma_hoc_lieu).single();
//         if (errHL) throw errHL;

//         let congBo = { thoi_diem: CFG_NV_TN.THOI_DIEM.KHOA, muc_do: CFG_NV_TN.MUC_DO.KHONG };
//         try { congBo = typeof nv.cau_hinh_dap_an === 'string' ? JSON.parse(nv.cau_hinh_dap_an) : (nv.cau_hinh_dap_an || congBo); } catch (e) { }

//         const now = new Date();
//         const tDongDe = nv.thoi_gian_dong ? new Date(nv.thoi_gian_dong) : null;
//         let hopLeThoiDiem = false;

//         const td = congBo.thoi_diem;
//         if (td === CFG_NV_TN.THOI_DIEM.SAU_NOP) { hopLeThoiDiem = true; }
//         else if (td === CFG_NV_TN.THOI_DIEM.SAU_HET_HAN) { if (tDongDe && now > tDongDe) hopLeThoiDiem = true; }
//         else if (td && td.startsWith("HEN_GIO|")) { if (now > new Date(td.split("|")[1])) hopLeThoiDiem = true; }

//         const choPhepXemDapAn = hopLeThoiDiem && (congBo.muc_do === CFG_NV_TN.MUC_DO.DAPAN_DIEM || congBo.muc_do === CFG_NV_TN.MUC_DO.FULL_LOIGIAI);
//         const choPhepXemLoiGiai = hopLeThoiDiem && (congBo.muc_do === CFG_NV_TN.MUC_DO.FULL_LOIGIAI);

//         let urlFileGitHub = dataHocLieu.url_github;
//         if (!urlFileGitHub) {
//             let maDeGoc = nv.ma_hoc_lieu;
//             if (maDeGoc.startsWith("HL_DE_")) maDeGoc = maDeGoc.replace("HL_DE_", "");
//             urlFileGitHub = `https://ducchinh2308.github.io/LuyenToan2308/Kho_De_Thi/${maDeGoc}/DeThi_${maDeGoc}.json`;
//         }

//         const resDe = await fetch(urlFileGitHub);
//         if (!resDe.ok) throw new Error("Không tải được đề gốc từ Github!");
//         const dataGitHub = await resDe.json();

//         let dataGiaiGop = null;
//         if (choPhepXemLoiGiai && dataHocLieu.url_file_giai) {
//             try {
//                 const resGiai = await fetch(dataHocLieu.url_file_giai);
//                 if (resGiai.ok) dataGiaiGop = await resGiai.json();
//             } catch (e) { console.error("Không tải được file bóng ma", e); }
//         }

//         const deThiHoanChinh = (dataHocLieu.danh_sach_cau_hoi || []).map(mapItem => {
//             const noiDung = (dataGitHub.danhSachCauHoi || dataGitHub.danh_sach_cau_hoi || []).find(c => c.maCau === mapItem.ma_cau_hoi) || {};

//             let htmlLoiGiaiChiTiet = null;
//             if (choPhepXemLoiGiai && dataGiaiGop) {
//                 const matchGiai = (dataGiaiGop.danhSachLoiGiai || []).find(g => g.maBaoMat === mapItem.ma_loi_giai);
//                 if (matchGiai) htmlLoiGiaiChiTiet = matchGiai.loiGiaiHtml;
//             }

//             return {
//                 ...mapItem,
//                 ...noiDung,
//                 dap_an: choPhepXemDapAn ? mapItem.dap_an : null,
//                 loiGiaiHtml: htmlLoiGiaiChiTiet
//             };
//         });

//         const baseUrlHinhAnh = urlFileGitHub.substring(0, urlFileGitHub.lastIndexOf('/')) + "/HinhAnh";

//         document.getElementById('khong-gian-loading-xem-lai').remove();

//         ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(ketQua, deThiHoanChinh, nv, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai);

//     } catch (err) {
//         document.getElementById('khong-gian-loading-xem-lai')?.remove();
//         document.getElementById('dashboard-container').style.display = 'block';
//         alert("❌ Lỗi mở bài thi: " + err.message);
//     }
// };

window.ham_8a_13_xem_lai_ket_qua_trac_nghiem = async function (maNhiemVu, idKetQua) {

    // 👇 ĐẶT NGAY TẠI ĐÂY (nếu là bài OMR thì rẽ nhánh sang hàm riêng rồi return luôn)
    if (typeof window.ham_8a_omr_xem_chi_tiet_lich_su === 'function') {
        const daMoOmr = await window.ham_8a_omr_xem_chi_tiet_lich_su(maNhiemVu, idKetQua);
        if (daMoOmr) return;
    }
    // 👇 ĐẶT ĐẾN ĐÂY


    const vungLamViec = document.getElementById('dashboard-container');
    vungLamViec.style.display = 'none';

    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'khong-gian-loading-xem-lai';
    loadingDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: #f0f2f5; z-index: 99999; display: flex; flex-direction: column; justify-content: center; align-items: center;";
    loadingDiv.innerHTML = `
        <div style="border: 4px solid #ccc; border-top: 4px solid #d35400; border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite;"></div>
        <h3 style="margin-top:20px; color:#d35400;">🔍 Đang trích xuất bài làm và đối chiếu bảo mật...</h3>
        <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
    `;
    document.body.appendChild(loadingDiv);

    try {
        const { data: ketQua, error: errKQ } = await _supabase.from('ket_qua_trac_nghiem').select('*').eq('id', idKetQua).single();
        if (errKQ || !ketQua) throw new Error("Không tìm thấy dữ liệu bài làm!");

        const { data: nv, error: errNV } = await _supabase.from('nhiem_vu_trac_nghiem').select('*').eq('ma_nhiem_vu', maNhiemVu).single();
        if (errNV || !nv) throw new Error("Không tìm thấy thông tin nhiệm vụ!");

        let listChiTiet = ketQua.chi_tiet_lam_bai;
        if (typeof listChiTiet === 'string') {
            try { listChiTiet = JSON.parse(listChiTiet); } catch (_) { listChiTiet = []; }
        }
        const metaOmr = Array.isArray(listChiTiet)
            ? (listChiTiet.find(x => x && (x._omr_meta === true || x.nguon === 'omr')) || {})
            : {};

        let laBaiOmr = Boolean(
            metaOmr?._omr_meta ||
            metaOmr?.nguon === 'omr' ||
            nv?.cau_hinh_dap_an?.nguon === 'omr' ||
            nv?.metadata?.nguon === 'omr'
        );

        let baiChamFallback = null;
        const maOmrRef = metaOmr?.ma_omr || nv?.metadata?.ma_omr || nv?.cau_hinh_dap_an?.ma_omr || null;
        if (laBaiOmr && maOmrRef && (!metaOmr?.anh_goc_path || !metaOmr?.anh_cham_path)) {
            const { data: bcRow } = await _supabase
                .from('omr_bai_cham')
                .select('sbd, ma_de, anh_goc_path, anh_cham_path, chi_tiet_cham')
                .eq('ma_nhiem_vu', maOmrRef)
                .eq('uid_hoc_sinh', ketQua.uid_hoc_sinh)
                .eq('la_ban_chinh', true)
                .maybeSingle();
            baiChamFallback = bcRow || null;
        }

        if (laBaiOmr) {
            let urlGiaiOmr = null;
            if (nv.ma_hoc_lieu) {
                const { data: hlOmr } = await _supabase
                    .from('hoc_lieu_trac_nghiem')
                    .select('url_file_giai')
                    .eq('ma_hoc_lieu', nv.ma_hoc_lieu)
                    .maybeSingle();
                urlGiaiOmr = hlOmr?.url_file_giai || null;
            }

            const chiTietCauSach = Array.isArray(listChiTiet)
                ? listChiTiet.filter(x => !(x && x._omr_meta === true))
                : [];

            document.getElementById('khong-gian-loading-xem-lai')?.remove();
            ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(
                { ...ketQua, chi_tiet_lam_bai: chiTietCauSach },
                [],
                nv,
                '',
                true,
                Boolean(urlGiaiOmr),
                {
                    laBaiOmr: true,
                    anhGocUrl: metaOmr?.anh_goc_path || baiChamFallback?.anh_goc_path || '',
                    anhChamUrl: metaOmr?.anh_cham_path || baiChamFallback?.anh_cham_path || '',
                    chiTietText: metaOmr?.chi_tiet_text || baiChamFallback?.chi_tiet_cham || '',
                    maDe: metaOmr?.ma_de || baiChamFallback?.ma_de || '',
                    sbd: metaOmr?.sbd || baiChamFallback?.sbd || '',
                    urlFileGiai: urlGiaiOmr
                }
            );
            return;
        }

        const { data: dataHocLieu, error: errHL } = await _supabase.from('hoc_lieu_trac_nghiem').select('danh_sach_cau_hoi, url_github, url_file_giai').eq('ma_hoc_lieu', nv.ma_hoc_lieu).single();
        if (errHL) throw errHL;

        let congBo = { thoi_diem: CFG_NV_TN.THOI_DIEM.KHOA, muc_do: CFG_NV_TN.MUC_DO.KHONG };
        try { congBo = typeof nv.cau_hinh_dap_an === 'string' ? JSON.parse(nv.cau_hinh_dap_an) : (nv.cau_hinh_dap_an || congBo); } catch (e) { }

        const now = new Date();
        const tDongDe = nv.thoi_gian_dong ? new Date(nv.thoi_gian_dong) : null;
        let hopLeThoiDiem = false;

        const td = congBo.thoi_diem;
        if (td === CFG_NV_TN.THOI_DIEM.SAU_NOP) { hopLeThoiDiem = true; }
        else if (td === CFG_NV_TN.THOI_DIEM.SAU_HET_HAN) { if (tDongDe && now > tDongDe) hopLeThoiDiem = true; }
        else if (td && td.startsWith("HEN_GIO|")) { if (now > new Date(td.split("|")[1])) hopLeThoiDiem = true; }

        const choPhepXemDapAn = hopLeThoiDiem && (congBo.muc_do === CFG_NV_TN.MUC_DO.DAPAN_DIEM || congBo.muc_do === CFG_NV_TN.MUC_DO.FULL_LOIGIAI);
        const choPhepXemLoiGiai = hopLeThoiDiem && (congBo.muc_do === CFG_NV_TN.MUC_DO.FULL_LOIGIAI);

        let urlFileGitHub = dataHocLieu.url_github;
        if (!urlFileGitHub) {
            let maDeGoc = nv.ma_hoc_lieu;
            if (maDeGoc.startsWith("HL_DE_")) maDeGoc = maDeGoc.replace("HL_DE_", "");
            urlFileGitHub = `https://ducchinh2308.github.io/LuyenToan2308/Kho_De_Thi/${maDeGoc}/DeThi_${maDeGoc}.json`;
        }

        const resDe = await fetch(urlFileGitHub);
        if (!resDe.ok) throw new Error("Không tải được đề gốc từ Github!");
        const dataGitHub = await resDe.json();

        let dataGiaiGop = null;
        if (choPhepXemLoiGiai && dataHocLieu.url_file_giai) {
            try {
                const resGiai = await fetch(dataHocLieu.url_file_giai);
                if (resGiai.ok) dataGiaiGop = await resGiai.json();
            } catch (e) { console.error("Không tải được file bóng ma", e); }
        }

        const deThiHoanChinh = (dataHocLieu.danh_sach_cau_hoi || []).map(mapItem => {
            const noiDung = (dataGitHub.danhSachCauHoi || dataGitHub.danh_sach_cau_hoi || []).find(c => c.maCau === mapItem.ma_cau_hoi) || {};

            let htmlLoiGiaiChiTiet = null;
            if (choPhepXemLoiGiai && dataGiaiGop) {
                const matchGiai = (dataGiaiGop.danhSachLoiGiai || []).find(g => g.maBaoMat === mapItem.ma_loi_giai);
                if (matchGiai) htmlLoiGiaiChiTiet = matchGiai.loiGiaiHtml;
            }

            return {
                ...mapItem,
                ...noiDung,
                dap_an: choPhepXemDapAn ? mapItem.dap_an : null,
                loiGiaiHtml: htmlLoiGiaiChiTiet
            };
        });

        const baseUrlHinhAnh = urlFileGitHub.substring(0, urlFileGitHub.lastIndexOf('/')) + "/HinhAnh";

        document.getElementById('khong-gian-loading-xem-lai')?.remove();

        ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(ketQua, deThiHoanChinh, nv, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai);
    } catch (err) {
        document.getElementById('khong-gian-loading-xem-lai')?.remove();
        document.getElementById('dashboard-container').style.display = 'block';
        alert("❌ Lỗi mở bài thi: " + err.message);
    }
};




// // ==============================================================
// // Hàm 8.14: Vẽ Giao diện Xem Lại (Hỗ trợ cả Trắc nghiệm & Phiếu OMR)
// // ==============================================================
// function ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(ketQua, deThi, nv, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai, omrInfo = null) {
//     document.body.style.overflow = 'hidden';
//     document.documentElement.style.overflow = 'hidden';

//     const chiTietHS = {};
//     if (ketQua.chi_tiet_lam_bai) {
//         ketQua.chi_tiet_lam_bai.forEach(item => { chiTietHS[item.maCau] = item; });
//     }

//     let dsTN = [], dsDS = [], dsTLN = [];
//     deThi.forEach(cau => {
//         const loai = (cau.kieuCau || cau.loaiCau || "TN").toUpperCase();
//         if (loai === "TN") dsTN.push(cau);
//         else if (loai === "DS") dsDS.push(cau);
//         else if (loai === "TLN") dsTLN.push(cau);
//     });

//     let htmlContentRight = `<div style="background:#d35400; color:white; padding:15px; border-radius:8px; margin-bottom:20px; box-shadow:0 4px 6px rgba(0,0,0,0.1);"><h2 style="margin:0; font-size:18px; text-transform: uppercase;">🔍 XEM LẠI BÀI: ${nv.ten_nhiem_vu}</h2></div>`;

//     if (omrInfo && omrInfo.laBaiOmr) {
//         const renderKhungAnh = (tieuDe, url, mauVien) => {
//             if (!url) {
//                 return `<div style="flex:1; min-width:260px; padding:16px; border:1px dashed #cbd5e1; border-radius:8px; background:#f8fafc; color:#64748b; text-align:center;">${tieuDe}: Chưa có ảnh lưu trữ.</div>`;
//             }
//             return `
//                 <div style="flex:1; min-width:260px; border:2px solid ${mauVien}; border-radius:8px; background:#fff; overflow:hidden;">
//                     <div style="padding:8px 12px; background:#f8fafc; font-weight:800; font-size:13px; display:flex; justify-content:space-between; align-items:center;">
//                         <span>${tieuDe}</span>
//                         <button type="button" onclick="ham_hs_phong_to_anh_chi_tiet('${url}')" style="padding:4px 10px; background:#0d6efd; color:#fff; border:none; border-radius:4px; font-size:12px; cursor:pointer;">🔍 Phóng to</button>
//                     </div>
//                     <img src="${url}" alt="${tieuDe}" onclick="ham_hs_phong_to_anh_chi_tiet('${url}')" style="width:100%; height:auto; display:block; cursor:zoom-in;">
//                 </div>
//             `;
//         };

//         const htmlLoiGiaiBox = omrInfo.urlFileGiai
//             ? `<div style="margin-bottom:16px; padding:10px 14px; background:#f3e8ff; border-left:4px solid #6f42c1; border-radius:6px; font-size:13px;">
//                    💡 Đã có file lời giải đính kèm: <a href="${omrInfo.urlFileGiai}" target="_blank" style="font-weight:700; color:#6f42c1;">Xem/Tải lời giải</a>
//                </div>`
//             : `<div style="margin-bottom:16px; padding:10px 14px; background:#f8fafc; border-left:4px solid #94a3b8; border-radius:6px; font-size:13px; color:#475569;">
//                    ℹ️ Bài chấm OMR hiện chưa có lời giải chi tiết đính kèm.
//                </div>`;

//         htmlContentRight += `
//             <div style="background:#fff; border:1px solid #cbd5e1; border-radius:8px; padding:16px; margin-bottom:20px;">
//                 <div style="font-size:13px; font-weight:700; color:#0f172a; margin-bottom:10px;">
//                     SBD: <b>${omrInfo.sbd || '---'}</b> | Mã đề: <b>${omrInfo.maDe || '---'}</b> | ${omrInfo.chiTietText || ''}
//                 </div>
//                 ${htmlLoiGiaiBox}
//                 <div style="display:flex; gap:14px; flex-wrap:wrap;">
//                     ${renderKhungAnh('📄 Phiếu chụp gốc', omrInfo.anhGocUrl, '#0284c7')}
//                     ${renderKhungAnh('🧾 Phiếu chấm chi tiết', omrInfo.anhChamUrl, '#16a34a')}
//                 </div>
//             </div>
//         `;
//     }

//     if (!choPhepXemDapAn && !(omrInfo && omrInfo.laBaiOmr)) {
//         htmlContentRight += `
//             <div style="background: #fff3cd; border: 1px solid #ffe69c; color: #856404; padding: 12px; border-radius: 6px; margin-bottom: 20px; font-weight: bold; font-size: 14px;">
//                 🔒 Hệ thống đang khóa đáp án và lời giải chi tiết theo quy định của Thầy/Cô. Em hiện tại chỉ được xem điểm số và lựa chọn của mình.
//             </div>`;
//     }

//     let htmlNavLeft = ``;

//     const sinhGiaoDienNhom = (tieuDePhan, danhSach, loaiCau) => {
//         if (danhSach.length === 0) return;

//         htmlContentRight += `<h3 style="color: #c0392b; border-bottom: 2px solid #c0392b; padding-bottom: 5px; margin-top: 40px; margin-bottom: 20px; font-size: 20px; text-transform: uppercase;">${tieuDePhan}</h3>`;
//         let tenNav = loaiCau === 'TN' ? 'TN' : (loaiCau === 'DS' ? 'ĐS' : 'TLN');
//         htmlNavLeft += `<div style="margin-bottom: 15px;"><h4 style="margin: 0 0 10px 0; color: #c0392b; font-size: 13px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">📍 PHẦN ${tenNav}</h4><div style="display: flex; flex-wrap: wrap; gap: 8px;">`;

//         let sttPhan = 1;

//         danhSach.forEach(cau => {
//             const maCauLogic = cau.ma_cau_hoi || cau.maCau;
//             const baiLamCuaHS = chiTietHS[maCauLogic] || { luaChonHS: {}, ketQua: "Bỏ trống", diem: 0 };

//             htmlContentRight += ham_8a_20_taoGiaoDienCauHoiDaCham_trac_nghiem(cau, baiLamCuaHS, sttPhan, loaiCau, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai);

//             let mauNut = "#e9ecef", vienNut = "#ced4da", mauChu = "#495057";
//             if (choPhepXemDapAn) {
//                 if (baiLamCuaHS.ketQua === "Đúng") { mauNut = "#d4edda"; vienNut = "#c3e6cb"; mauChu = "#155724"; }
//                 else if (baiLamCuaHS.ketQua === "Sai" || (baiLamCuaHS.diem > 0 && baiLamCuaHS.diem < 1 && loaiCau === 'DS')) { mauNut = "#f8d7da"; vienNut = "#f5c6cb"; mauChu = "#721c24"; }
//             } else {
//                 if (baiLamCuaHS.luaChonHS || (loaiCau === 'DS' && Object.keys(baiLamCuaHS.luaChonHS || {}).length > 0)) {
//                     mauNut = "#e8f4f8"; vienNut = "#b8daff"; mauChu = "#0056b3";
//                 }
//             }

//             htmlNavLeft += `
//                 <div onclick="document.getElementById('review-cau-${maCauLogic}').scrollIntoView({behavior: 'smooth', block: 'center'})" 
//                      style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 42px; height: 42px; background: ${mauNut}; border: 1px solid ${vienNut}; border-radius: 6px; cursor: pointer; color: ${mauChu}; font-weight: bold; font-size: 14px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
//                     <span style="line-height: 1;">${sttPhan}</span>
//                 </div>`;
//             sttPhan++;
//         });
//         htmlNavLeft += `</div></div>`;
//     };

//     sinhGiaoDienNhom("PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn", dsTN, "TN");
//     sinhGiaoDienNhom("PHẦN II. Câu trắc nghiệm đúng/sai", dsDS, "DS");
//     sinhGiaoDienNhom("PHẦN III. Câu trắc nghiệm trả lời ngắn", dsTLN, "TLN");

//     const rootDiv = document.createElement('div');
//     rootDiv.id = 'khong-gian-xem-lai-toan-man-hinh';
//     rootDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; display: flex; background: #e9ecef; box-sizing: border-box; z-index: 99999;";

//     rootDiv.innerHTML = `
//         <div style="flex: 0 0 70px; background: #fff; display: flex; flex-direction: column; border-right: 1px solid #ccc; box-shadow: 2px 0 10px rgba(0,0,0,0.05); z-index: 10;">
//             <div style="padding: 15px; background: #fffdf5; border-bottom: 1px solid #eee; text-align:center;">
//                 <div style="font-size: 12px; color: #d35400; font-weight: bold; text-transform: uppercase;">Điểm số</div>
//                 <div style="color: #c0392b; font-size: 32px; font-weight: 900; line-height: 1.2;">${ketQua.tong_diem}</div>
//             </div>
//             <div style="flex: 1; overflow-y: auto; padding: 15px; background: #fcfcfc;">${htmlNavLeft}</div>
//             <div style="padding: 15px; border-top: 1px solid #eee; background: #fff;">
//                 <button onclick="ham_8a_22_dongGiaoDienXemLai_trac_nghiem()" style="width: 100%; padding: 15px; background: #6c757d; color: white; border: none; border-radius: 6px; font-weight: bold; font-size: 16px; cursor: pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.2);">⬅️ QUAY LẠI</button>
//             </div>
//         </div>
//         <div id="khu-vuc-cuon-review" style="flex: 1; padding: 30px; overflow-y: auto; scroll-behavior: smooth; position: relative;">
//             <div style="max-width: 900px; margin: 0 auto; padding-bottom: 100px;">${htmlContentRight}</div>
//         </div>
//     `;
//     document.body.appendChild(rootDiv);

//     if (window.renderMathInElement) {
//         window.renderMathInElement(document.getElementById('khu-vuc-cuon-review'), { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false, macros: { "\\heva": "\\left\\{\\begin{array}{l}#1\\end{array}\\right.", "\\hoac": "\\left[\\begin{array}{l}#1\\end{array}\\right." } });
//     } else if (window.MathJax) MathJax.typesetPromise();

//     let oldTikz = document.getElementById('tikz-script-reload');
//     if (oldTikz) oldTikz.remove();
//     let newTikz = document.createElement('script');
//     newTikz.id = 'tikz-script-reload';
//     newTikz.src = 'https://tikzjax.com/v1/tikzjax.js';
//     document.body.appendChild(newTikz);
// }


function ham_8a_14_ve_giao_dien_xem_lai_trac_nghiem(ketQua, deThi, nv, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai, omrInfo = null) {
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const chiTietHS = {};
    if (ketQua.chi_tiet_lam_bai) {
        ketQua.chi_tiet_lam_bai.forEach(item => { chiTietHS[item.maCau] = item; });
    }

    let dsTN = [], dsDS = [], dsTLN = [];
    deThi.forEach(cau => {
        const loai = (cau.kieuCau || cau.loaiCau || "TN").toUpperCase();
        if (loai === "TN") dsTN.push(cau);
        else if (loai === "DS") dsDS.push(cau);
        else if (loai === "TLN") dsTLN.push(cau);
    });

    let htmlContentRight = `<div style="background:#d35400; color:white; padding:15px; border-radius:8px; margin-bottom:20px; box-shadow:0 4px 6px rgba(0,0,0,0.1);"><h2 style="margin:0; font-size:18px; text-transform: uppercase;">🔍 XEM LẠI BÀI: ${nv.ten_nhiem_vu}</h2></div>`;

    if (omrInfo && omrInfo.laBaiOmr) {
        const renderKhungAnh = (tieuDe, url, mauVien) => {
            if (!url) {
                return `<div style="flex:1; min-width:260px; padding:16px; border:1px dashed #cbd5e1; border-radius:8px; background:#f8fafc; color:#64748b; text-align:center;">${tieuDe}: Chưa có ảnh lưu trữ.</div>`;
            }
            return `
                <div style="flex:1; min-width:260px; border:2px solid ${mauVien}; border-radius:8px; background:#fff; overflow:hidden;">
                    <div style="padding:8px 12px; background:#f8fafc; font-weight:800; font-size:13px; display:flex; justify-content:space-between; align-items:center;">
                        <span>${tieuDe}</span>
                        <button type="button" onclick="ham_hs_phong_to_anh_chi_tiet('${url}')" style="padding:4px 10px; background:#0d6efd; color:#fff; border:none; border-radius:4px; font-size:12px; cursor:pointer;">🔍 Phóng to</button>
                    </div>
                    <img src="${url}" alt="${tieuDe}" onclick="ham_hs_phong_to_anh_chi_tiet('${url}')" style="width:100%; height:auto; display:block; cursor:zoom-in;">
                </div>
            `;
        };

        const htmlLoiGiaiBox = omrInfo.urlFileGiai
            ? `<div style="margin-bottom:16px; padding:10px 14px; background:#f3e8ff; border-left:4px solid #6f42c1; border-radius:6px; font-size:13px;">
                   💡 Đã có file lời giải đính kèm: <a href="${omrInfo.urlFileGiai}" target="_blank" style="font-weight:700; color:#6f42c1;">Xem/Tải lời giải</a>
               </div>`
            : `<div style="margin-bottom:16px; padding:10px 14px; background:#f8fafc; border-left:4px solid #94a3b8; border-radius:6px; font-size:13px; color:#475569;">
                   ℹ️ Bài chấm OMR hiện chưa có lời giải chi tiết đính kèm.
               </div>`;

        htmlContentRight += `
            <div style="background:#fff; border:1px solid #cbd5e1; border-radius:8px; padding:16px; margin-bottom:20px;">
                <div style="font-size:13px; font-weight:700; color:#0f172a; margin-bottom:10px;">
                    SBD: <b>${omrInfo.sbd || '---'}</b> | Mã đề: <b>${omrInfo.maDe || '---'}</b> | ${omrInfo.chiTietText || ''}
                </div>
                ${htmlLoiGiaiBox}
                <div style="display:flex; gap:14px; flex-wrap:wrap;">
                    ${renderKhungAnh('📄 Phiếu chụp gốc', omrInfo.anhGocUrl, '#0284c7')}
                    ${renderKhungAnh('🧾 Phiếu chấm chi tiết', omrInfo.anhChamUrl, '#16a34a')}
                </div>
            </div>
        `;
    }

    if (!choPhepXemDapAn && !(omrInfo && omrInfo.laBaiOmr)) {
        htmlContentRight += `
            <div style="background: #fff3cd; border: 1px solid #ffe69c; color: #856404; padding: 12px; border-radius: 6px; margin-bottom: 20px; font-weight: bold; font-size: 14px;">
                🔒 Hệ thống đang khóa đáp án và lời giải chi tiết theo quy định của Thầy/Cô. Em hiện tại chỉ được xem điểm số và lựa chọn của mình.
            </div>`;
    }

    let htmlNavLeft = ``;

    const sinhGiaoDienNhom = (tieuDePhan, danhSach, loaiCau) => {
        if (danhSach.length === 0) return;

        htmlContentRight += `<h3 style="color: #c0392b; border-bottom: 2px solid #c0392b; padding-bottom: 5px; margin-top: 40px; margin-bottom: 20px; font-size: 20px; text-transform: uppercase;">${tieuDePhan}</h3>`;
        let tenNav = loaiCau === 'TN' ? 'TN' : (loaiCau === 'DS' ? 'ĐS' : 'TLN');
        htmlNavLeft += `<div style="margin-bottom: 15px;"><h4 style="margin: 0 0 10px 0; color: #c0392b; font-size: 13px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">📍 PHẦN ${tenNav}</h4><div style="display: flex; flex-wrap: wrap; gap: 8px;">`;

        let sttPhan = 1;

        danhSach.forEach(cau => {
            const maCauLogic = cau.ma_cau_hoi || cau.maCau;
            const baiLamCuaHS = chiTietHS[maCauLogic] || { luaChonHS: {}, ketQua: "Bỏ trống", diem: 0 };

            htmlContentRight += ham_8a_20_taoGiaoDienCauHoiDaCham_trac_nghiem(cau, baiLamCuaHS, sttPhan, loaiCau, baseUrlHinhAnh, choPhepXemDapAn, choPhepXemLoiGiai);

            let mauNut = "#e9ecef", vienNut = "#ced4da", mauChu = "#495057";
            if (choPhepXemDapAn) {
                if (baiLamCuaHS.ketQua === "Đúng") { mauNut = "#d4edda"; vienNut = "#c3e6cb"; mauChu = "#155724"; }
                else if (baiLamCuaHS.ketQua === "Sai" || (baiLamCuaHS.diem > 0 && baiLamCuaHS.diem < 1 && loaiCau === 'DS')) { mauNut = "#f8d7da"; vienNut = "#f5c6cb"; mauChu = "#721c24"; }
            } else {
                if (baiLamCuaHS.luaChonHS || (loaiCau === 'DS' && Object.keys(baiLamCuaHS.luaChonHS || {}).length > 0)) {
                    mauNut = "#e8f4f8"; vienNut = "#b8daff"; mauChu = "#0056b3";
                }
            }

            htmlNavLeft += `
                <div onclick="document.getElementById('review-cau-${maCauLogic}').scrollIntoView({behavior: 'smooth', block: 'center'})" 
                     style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 42px; height: 42px; background: ${mauNut}; border: 1px solid ${vienNut}; border-radius: 6px; cursor: pointer; color: ${mauChu}; font-weight: bold; font-size: 14px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <span style="line-height: 1;">${sttPhan}</span>
                </div>`;
            sttPhan++;
        });
        htmlNavLeft += `</div></div>`;
    };

    sinhGiaoDienNhom("PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn", dsTN, "TN");
    sinhGiaoDienNhom("PHẦN II. Câu trắc nghiệm đúng/sai", dsDS, "DS");
    sinhGiaoDienNhom("PHẦN III. Câu trắc nghiệm trả lời ngắn", dsTLN, "TLN");

    const rootDiv = document.createElement('div');
    rootDiv.id = 'khong-gian-xem-lai-toan-man-hinh';
    rootDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; display: flex; background: #e9ecef; box-sizing: border-box; z-index: 99999;";

    rootDiv.innerHTML = `
        <div style="flex: 0 0 70px; background: #fff; display: flex; flex-direction: column; border-right: 1px solid #ccc; box-shadow: 2px 0 10px rgba(0,0,0,0.05); z-index: 10;">
            <div style="padding: 15px; background: #fffdf5; border-bottom: 1px solid #eee; text-align:center;">
                <div style="font-size: 12px; color: #d35400; font-weight: bold; text-transform: uppercase;">Điểm số</div>
                <div style="color: #c0392b; font-size: 32px; font-weight: 900; line-height: 1.2;">${ketQua.tong_diem}</div>
            </div>
            <div style="flex: 1; overflow-y: auto; padding: 15px; background: #fcfcfc;">${htmlNavLeft}</div>
            <div style="padding: 15px; border-top: 1px solid #eee; background: #fff;">
                <button onclick="ham_8a_22_dongGiaoDienXemLai_trac_nghiem()" style="width: 100%; padding: 15px; background: #6c757d; color: white; border: none; border-radius: 6px; font-weight: bold; font-size: 16px; cursor: pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.2);">⬅️ QUAY LẠI</button>
            </div>
        </div>
        <div id="khu-vuc-cuon-review" style="flex: 1; padding: 30px; overflow-y: auto; scroll-behavior: smooth; position: relative;">
            <div style="max-width: 900px; margin: 0 auto; padding-bottom: 100px;">${htmlContentRight}</div>
        </div>
    `;
    document.body.appendChild(rootDiv);

    if (window.renderMathInElement) {
        window.renderMathInElement(document.getElementById('khu-vuc-cuon-review'), { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false, macros: { "\\heva": "\\left\\{\\begin{array}{l}#1\\end{array}\\right.", "\\hoac": "\\left[\\begin{array}{l}#1\\end{array}\\right." } });
    } else if (window.MathJax) MathJax.typesetPromise();

    let oldTikz = document.getElementById('tikz-script-reload');
    if (oldTikz) oldTikz.remove();
    let newTikz = document.createElement('script');
    newTikz.id = 'tikz-script-reload';
    newTikz.src = 'https://tikzjax.com/v1/tikzjax.js';
    document.body.appendChild(newTikz);
}







// =====================================================================
// Hàm 8.15: Sự kiện Học sinh nộp lý do xin giải cứu (XỬ LÝ ĐA LUỒNG)
// =====================================================================
window.ham_8a_15_xin_luot_lam_bai_trac_nghiem = function (maNhiemVu, tenNhiemVu, loaiXin) {
    let tieuDePrompt = 'XIN THÊM LƯỢT LÀM BÀI';
    let placeholderPrompt = 'Ví dụ: Em muốn làm lại để cải thiện điểm số, mong Thầy cấp thêm lượt...';

    if (loaiXin === 'QUA_HAN') {
        tieuDePrompt = 'XIN NỘP BÀI QUÁ HẠN';
        placeholderPrompt = 'Ví dụ: Hôm qua nhà em bị cúp điện, Thầy duyệt cho em xin nộp bù bài này ạ...';
    }

    Swal.fire({
        title: tieuDePrompt,
        text: `Nhiệm vụ "${tenNhiemVu}" đã khóa. Em hãy nhập lý do gửi Thầy để xin xét duyệt:`,
        input: 'textarea',
        inputPlaceholder: placeholderPrompt,
        inputAttributes: { 'aria-label': 'Nhập lý do của em' },
        showCancelButton: true,
        confirmButtonText: '🚀 GỬI YÊU CẦU ĐẾN THẦY',
        cancelButtonText: 'Hủy',
        confirmButtonColor: '#fd7e14',
        cancelButtonColor: '#6c757d',
        showLoaderOnConfirm: true,
        inputValidator: (value) => {
            if (!value.trim()) return 'Em bắt buộc phải nhập lý do rõ ràng thì Thầy mới duyệt được nhé!';
        },
        preConfirm: async (lyDoHS) => {
            try {
                // =========================================================
                // 🌟 BƯỚC A: KIỂM TRA ĐƠN ĐANG CHỜ DUYỆT
                // =========================================================
                const { data: donDangCho, error: errCheck } = await _supabase
                    .from('yeu_cau_hoc_sinh')
                    .select('id')
                    .eq('uid_hoc_sinh', GocHocSinhState.uid)
                    .eq('ma_nhiem_vu', maNhiemVu)
                    .eq('loai_yeu_cau', loaiXin)
                    .eq('trang_thai', 0); // Chỉ quét các đơn đang chờ (Trạng thái = 0)

                if (errCheck) throw errCheck;

                // Nếu có đơn đang chờ -> Dừng lại và báo lỗi ngay trên popup
                if (donDangCho && donDangCho.length > 0) {
                    Swal.showValidationMessage('⏳ Em đã gửi đơn này rồi! Đơn đang nằm trên bàn làm việc của Thầy, em kiên nhẫn đợi Thầy duyệt nhé!');
                    return false;
                }

                // =========================================================
                // 🌟 BƯỚC B: TẠO ĐƠN MỚI (LƯU LẠI LỊCH SỬ)
                // =========================================================
                const chuoiMaLop = (GocHocSinhState.danh_sach_ma_lop || []).join(', ');

                const payload = {
                    uid_hoc_sinh: GocHocSinhState.uid,
                    ten_hoc_sinh: GocHocSinhState.ten,
                    loai_yeu_cau: loaiXin,
                    ma_nhiem_vu: maNhiemVu,
                    ma_lop: chuoiMaLop,
                    ten_nhiem_vu: tenNhiemVu,
                    ly_do: lyDoHS,
                    trang_thai: 0
                };

                const { error: errInsert } = await _supabase.from('yeu_cau_hoc_sinh').insert([payload]);
                if (errInsert) throw errInsert;

                return true;
            } catch (error) {
                console.error("LỖI GỬI ĐƠN:", error);
                Swal.showValidationMessage(`Lỗi hệ thống: ${error.message}`);
                return false;
            }
        },
        allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
        if (result.isConfirmed) {
            Swal.fire({
                icon: 'success',
                title: 'Đã gửi đơn thành công!',
                text: 'Yêu cầu của em đã được gửi vào Hòm thư của Giáo viên. Hãy đợi Thầy duyệt nha!',
                confirmButtonColor: '#28a745'
            });
        }
    });
};



// =====================================================================
// Hàm bổ trợ: Thực hiện bóc tách mảng JSON để lọc lớp chính xác 100%
// =====================================================================
window.ham_8a_16_loc_card_theo_lop_trac_nghiem = function (maLopChon, nutBam, isGoiNoiBo = false) {
    window.MaLopDangLocHienTai = maLopChon;

    // Chỉ đổi màu nút khi click trực tiếp, không đổi màu nếu là hàm switch_tab gọi ngầm
    if (!isGoiNoiBo) {
        document.querySelectorAll('.btn-loc-lop-cua-hs').forEach(btn => {
            btn.classList.remove('active');
            btn.style.background = 'white'; btn.style.color = '#495057'; btn.style.borderColor = '#ced4da';
        });
        nutBam.classList.add('active');
        nutBam.style.background = '#6f42c1'; nutBam.style.color = 'white'; nutBam.style.borderColor = '#6f42c1';
    }

    // Quét qua toàn bộ thẻ card có class chuẩn 'card-nhiem-vu-hs'
    const cards = document.querySelectorAll('#vung-chua-cards-nhiem-vu .card-nhiem-vu-hs');

    cards.forEach(card => {
        if (maLopChon === 'TAT_CA') {
            card.style.display = ""; // Hiện hết
        } else {
            try {
                // Bốc chuỗi JSON chứa danh sách lớp được gán ở data-attribute ra phân tích
                const mangLopJsonStr = card.getAttribute('data-mangs-lop') || "[]";
                const mangLopCuaCard = JSON.parse(mangLopJsonStr);

                // Kiểm tra xem mã lớp thầy chọn có nằm trong mảng lớp được giao của bài này không
                if (mangLopCuaCard.includes(maLopChon)) {
                    card.style.display = ""; // Khớp mã -> Hiện
                } else {
                    card.style.display = "none"; // Lệch mã -> Ẩn ngầm
                }
            } catch (err) {
                card.style.display = ""; // Bọc lót nếu lỗi chuỗi JSON
            }
        }
    });
    // 2. 🌟 TÍNH NĂNG NÂNG CẤP: ĐẾM ĐỘNG SỐ LƯỢNG THEO LỚP CHO TOÀN BỘ 4 NHÃN TAB
    window.ham_8a_17_cap_nhat_so_luong_nhan_tab_trac_nghiem(maLopChon);

};



// =====================================================================
// Hàm phụ mới: Tính toán và cập nhật con số hiển thị trên 4 nhãn Tab
// =====================================================================
window.ham_8a_17_cap_nhat_so_luong_nhan_tab_trac_nghiem = function (maLopChon) {
    // Tạo một trình giả lập kiểm tra điều kiện lớp nhanh
    const checkHopLeLop = (htmlCardStr) => {
        if (maLopChon === 'TAT_CA') return true;
        // Tìm chuỗi chứa mã lớp trong thuộc tính data-mangs-lop của HTML cache
        return htmlCardStr.includes(`"${maLopChon}"`);
    };

    // Tạo parser tạm thời để đếm số lượng phần tử card thỏa mãn từ bộ nhớ đệm (Cache)
    const demCardThoalMan = (htmlGoc) => {
        if (!htmlGoc || htmlGoc.includes("text-align:center")) return 0;

        // Tạo một Div ảo trên RAM để ép HTML vào đếm cho chính xác
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlGoc;
        const cacCards = tempDiv.querySelectorAll('.card-nhiem-vu-hs');

        let bieuDem = 0;
        cacCards.forEach(c => {
            try {
                const mangLop = JSON.parse(c.getAttribute('data-mangs-lop') || "[]");
                if (maLopChon === 'TAT_CA' || mangLop.includes(maLopChon)) {
                    bieuDem++;
                }
            } catch (e) { }
        });
        return bieuDem;
    };

    // Đếm số lượng thực tế theo bộ lọc lớp hiện tại
    const countCanLam = demCardThoalMan(window.CachedCardsCanLamHtml);
    const countLamLai = demCardThoalMan(window.CachedCardsLamLaiHtml);
    const countChuaKhoa = demCardThoalMan(window.CachedCardsChuaLamKhoaHtml);
    const countDaKhoa = demCardThoalMan(window.CachedCardsDaLamKhoaHtml);

    // Ghi đè con số mới lên giao diện nhãn text của 4 nút Tab
    const btnCanLam = document.getElementById('btn-tab-can-lam');
    const btnLamLai = document.getElementById('btn-tab-lam-lai');
    const btnChuaKhoa = document.getElementById('btn-tab-chua-lam-khoa');
    const btnDaKhoa = document.getElementById('btn-tab-da-lam-khoa');

    if (btnCanLam) btnCanLam.innerText = `🎯 CẦN LÀM (${countCanLam})`;
    if (btnLamLai) btnLamLai.innerText = `🔄 ĐÃ LÀM (CÒN LƯỢT) (${countLamLai})`;
    if (btnChuaKhoa) btnChuaKhoa.innerText = `⬛ CHƯA LÀM (ĐÃ KHÓA) (${countChuaKhoa})`;
    if (btnDaKhoa) btnDaKhoa.innerText = `🟥 ĐÃ LÀM (ĐÃ KHÓA) (${countDaKhoa})`;
};




function ham_8a_18_capNhatMauNutLuoi_trac_nghiem(maCauHoi, textHienThi) {
    const nut = document.getElementById(`btn-nav-${maCauHoi}`);
    const ansSpan = document.getElementById(`nav-ans-${maCauHoi}`);

    if (nut && !nut.classList.contains('da-lam')) {
        nut.classList.add('da-lam');
        nut.style.background = '#d4edda';
        nut.style.borderColor = '#c3e6cb';
        nut.style.color = '#155724';

        // Cập nhật số câu đã làm
        document.getElementById('so-cau-da-lam').innerText = Object.keys(window.PhienLamBai.dap_an_hoc_sinh).length;
    }
    if (ansSpan) ansSpan.innerText = textHienThi.substring(0, 4); // Rút gọn chuỗi ĐS
}

// window.ham_8a_19_thoat_phong_thi_trac_nghiem = async () => {
//     const daLam = Object.keys(window.PhienLamBai.dap_an_hoc_sinh).length;
//     if (daLam > 0) {
//         if (!confirm("⚠️ CẢNH BÁO!\nNếu thoát bây giờ, bài của bạn SẼ BỊ HỦY KHÔNG GHI NHẬN ĐIỂM. Bạn có chắc chắn muốn thoát?")) return;
//     }
//     clearInterval(window.PhienLamBai.id_timer);
//     document.body.style.overflow = '';
//     document.documentElement.style.overflow = '';

//     const root = document.getElementById('khong-gian-thi-toan-man-hinh');
//     if (root) root.remove();
//     document.getElementById('dashboard-container').style.display = 'block';
// };




// =====================================================================
// HÀM 8.19: THOÁT PHÒNG THI THỦ CÔNG (DỌN DẸP RADAR)
// =====================================================================
window.ham_8a_19_thoat_phong_thi_trac_nghiem = async () => {
    const daLam = Object.keys(window.PhienLamBai.dap_an_hoc_sinh).length;
    if (daLam > 0) {
        if (!confirm("⚠️ CẢNH BÁO!\nNếu thoát bây giờ, bài của bạn SẼ BỊ HỦY KHÔNG GHI NHẬN ĐIỂM. Bạn có chắc chắn muốn thoát?")) return;
    }

    // Gỡ lệnh theo dõi gian lận
    document.removeEventListener("visibilitychange", window.ham_8_6_9_theo_doi_gian_lan);

    clearInterval(window.PhienLamBai.id_timer);
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';

    const root = document.getElementById('khong-gian-thi-toan-man-hinh');
    if (root) root.remove();
    document.getElementById('dashboard-container').style.display = 'block';
};










// ==============================================================
// Hàm Bổ trợ: Vẽ từng câu hỏi (Sửa lỗi 404 tách biệt 2 kho Ảnh)
// ==============================================================

function ham_8a_20_taoGiaoDienCauHoiDaCham_trac_nghiem(cau, baiLamHS, stt, loaiCau, thuMucAnh, choPhepXemDapAn, choPhepXemLoiGiai) {
    const maCauLogic = cau.ma_cau_hoi || cau.maCau;
    const maCauHienThi = cau.ma_goc || cau.maCauGoc || maCauLogic;

    // 🌟 KHU VỰC CẢI TIẾN: Điều hướng ảnh thông minh
    const thuMucAnhGiai = "https://ducchinh2308.github.io/LuyenToan2308/Ngan_Hang_Loi_Giai/HinhAnh_Chung";

    // Nếu vẫn không tìm thấy ID thì dừng lại để tránh lỗi tiếp theo
    if (!maCauLogic) {
        console.error("LỖI: Không tìm thấy ID cho câu hỏi:", cau);
        return `<div style="color:red">Lỗi tải câu hỏi (Thiếu ID)</div>`;
    }



    const xuLyNoiDung = (noiDung, isLoiGiai = false) => {
        if (!noiDung) return "";
        let htmlDich = typeof dichLaTeX === 'function' ? dichLaTeX(noiDung) : noiDung;
        return htmlDich.replace(/src=['"]([^'"]+)['"]/g, (match, tenFile) => {
            if (tenFile.startsWith('http') || tenFile.startsWith('data:')) return match;
            const cleanFile = tenFile.split('/').pop();

            // Nếu là ảnh của Lời giải -> Trỏ về kho Giải Chung
            if (isLoiGiai) {
                return `src="${thuMucAnhGiai}/${cleanFile}"`;
            }
            // Nếu là ảnh của Đề thi -> Trỏ về kho Đề riêng
            return `src="${thuMucAnh}/${cleanFile}"`;
        });
    };

    let diemBadge = `<span style="background:#e9ecef; color:#495057; padding:2px 8px; border-radius:12px; font-size:12px; font-weight:bold;">Đã ghi nhận</span>`;
    if (choPhepXemDapAn) {
        diemBadge = baiLamHS.diem > 0
            ? `<span style="background:#d4edda; color:#155724; padding:2px 8px; border-radius:12px; font-size:12px; font-weight:bold;">+${baiLamHS.diem} đ</span>`
            : `<span style="background:#f8d7da; color:#721c24; padding:2px 8px; border-radius:12px; font-size:12px; font-weight:bold;">0 đ</span>`;
    }

    let htmlBlock = `
        <div id="review-cau-${maCauLogic}" class="cau-hoi" style="margin-bottom: 30px; padding: 25px; border: 1px solid #ccc; border-radius: 8px; background: #fff; box-shadow: 0 4px 8px rgba(0,0,0,0.05); pointer-events: none;">
            <p style="color: #0056b3; margin-top: 0; font-size: 18px; display: flex; justify-content: space-between; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                <span style="display: flex; align-items: baseline; gap: 8px;">
                    <strong style="font-weight: 900; color: #000080;">(${loaiCau}) Câu ${stt}:</strong>
                    <span style="font-size: 13px; color: #6c757d; font-weight: bold; background: #f8f9fa; padding: 2px 6px; border: 1px solid #ddd; border-radius: 4px;">[ID: ${maCauHienThi}]</span> 
                </span>
                ${diemBadge}
            </p>
            <div style="font-size: 17px; line-height: 1.6; margin-bottom: 20px; margin-top: 15px; overflow-x: auto;">${xuLyNoiDung(cau.cauDan || cau.noiDungHtml)}</div>
    `;

    // 1. DẠNG TRẮC NGHIỆM MULTIPLE CHOICE (TN)
    if (loaiCau === "TN") {
        htmlBlock += `<div style="display: flex; flex-direction: column; gap: 10px;">`;
        const mangPA = cau.dsTron || [{ idGoc: 'A', text: cau.paA }, { idGoc: 'B', text: cau.paB }, { idGoc: 'C', text: cau.paC }, { idGoc: 'D', text: cau.paD }];

       
        mangPA.forEach((pa, idx) => {
            const nhan = String.fromCharCode(65 + idx);
            const isStudentPicked = (pa.idGoc === baiLamHS.luaChonHS);
            const isCorrect = (pa.idGoc === cau.dap_an);

            // Logic CSS
            let bgLabel = "#f8f9fa", borderLabel = "#ddd", colorLabel = "#495057";

            if (choPhepXemDapAn) {
                if (isStudentPicked) {
                    if (isCorrect) {
                        // ĐÚNG: Xanh dương toàn bộ
                        bgLabel = "#007bff"; borderLabel = "#0056b3"; colorLabel = "#ffffff";
                        // Lưu mô tả ĐÚNG vào biến tạm để ném xuống footer
                        window.tempMoTaTN = `<div style="padding: 8px 16px; background: #d4edda; border: 1px solid #c3e6cb; border-radius: 6px; font-weight: bold; color: #155724; font-size: 13px; flex-grow: 1; margin-right: 10px;">✅ Đúng, em chọn ${nhan}</div>`;
                    } else {
                        // SAI: Đỏ nhạt
                        bgLabel = "#f8d7da"; borderLabel = "#f5c6cb"; colorLabel = "#721c24";
                        // Lưu mô tả SAI vào biến tạm để ném xuống footer
                        window.tempMoTaTN = `<div style="padding: 8px 16px; background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 6px; font-weight: bold; color: #721c24; font-size: 13px; flex-grow: 1; margin-right: 10px;">❌ Sai, em chọn ${nhan}, đáp án là ${cau.dap_an || "chưa rõ"}</div>`;
                    }
                } else if (isCorrect) {
                    // ĐÁP ÁN ĐÚNG (Khi HS không chọn): Viền xanh lá
                    borderLabel = "#28a745"; bgLabel = "#d4edda"; colorLabel = "#155724";

                    // Trường hợp học sinh bỏ trống không chọn gì cả
                    if (!baiLamHS.luaChonHS && window.tempMoTaTN === "") {
                        window.tempMoTaTN = `<div style="padding: 8px 16px; background: #fff3cd; border: 1px solid #ffeeba; border-radius: 6px; font-weight: bold; color: #856404; font-size: 13px; flex-grow: 1; margin-right: 10px;">⚠️ Em bỏ trống, đáp án là ${nhan}</div>`;
                    }
                }
            }
            else if (isStudentPicked) {
                bgLabel = "#e8f4f8"; borderLabel = "#b8daff"; colorLabel = "#0056b3";
                window.tempMoTaTN = `<div style="padding: 8px 16px; background: #e8f4f8; border: 1px solid #b8daff; border-radius: 6px; font-weight: bold; color: #0056b3; font-size: 13px; flex-grow: 1; margin-right: 10px;">🔷 Em đã chọn ${nhan}</div>`;
            }

            // Giao diện thẻ Label (Đã xóa textMota bên trong)
            htmlBlock += `
                <label style="display: flex; align-items: flex-start; padding: 12px; margin-bottom:8px; border: 2px solid ${borderLabel}; border-radius: 6px; background: ${bgLabel}; color: ${colorLabel}; transition: 0.2s;">
                    <input type="radio" ${isStudentPicked ? 'checked' : ''} disabled style="margin-top: 5px; margin-right: 15px; transform: scale(1.3);">
                    <div style="flex:1; font-size: 17px;">
                        <b>${nhan}.</b> ${xuLyNoiDung(pa.text)}
                    </div>
                </label>`;
        });
        htmlBlock += `</div>`;
    }


    // 2. DẠNG ĐÚNG SAI (DS)
    else if (loaiCau === "DS") {
        htmlBlock += `<div class="cau-ds">`;
        const mangY = [{ id: 'a', text: cau.paA }, { id: 'b', text: cau.paB }, { id: 'c', text: cau.paC }, { id: 'd', text: cau.paD }];
        const dapAnChuan = cau.dap_an || ""; // Ví dụ: "TTFT"
        const chuoiBaiLam = baiLamHS.luaChonHS || ""; // Ví dụ: "TFTT" (Lấy từ dữ liệu thầy gửi)

        let soYDung = 0;
        mangY.forEach((y, idx) => {
            if (chuoiBaiLam[idx] === dapAnChuan[idx]) soYDung++;
        });

        mangY.forEach((y, idx) => {
            const nhan = ['a', 'b', 'c', 'd'][idx];
            const hsChon = chuoiBaiLam[idx];
            const correctVal = dapAnChuan[idx];

            const hsT = (hsChon === 'T');
            const hsF = (hsChon === 'F');

            let bgT = "#f8f9fa", borderT = "#ccc", colorT = "#495057";
            let bgF = "#f8f9fa", borderF = "#ccc", colorF = "#495057";

            if (choPhepXemDapAn) {
                // Tô màu cho nút ĐÚNG
                if (hsT) {
                    if (correctVal === 'T') { bgT = "#007bff"; borderT = "#0056b3"; colorT = "#ffffff"; }
                    else { bgT = "#f8d7da"; borderT = "#f5c6cb"; colorT = "#721c24"; }
                } else if (correctVal === 'T') { borderT = "#28a745"; bgT = "#d4edda"; colorT = "#155724"; }

                // Tô màu cho nút SAI
                if (hsF) {
                    if (correctVal === 'F') { bgF = "#007bff"; borderF = "#0056b3"; colorF = "#ffffff"; }
                    else { bgF = "#f8d7da"; borderF = "#f5c6cb"; colorF = "#721c24"; }
                } else if (correctVal === 'F') { borderF = "#28a745"; bgF = "#d4edda"; colorF = "#155724"; }
            } else {
                // 🌟 CHỈ HIỂN THỊ LỰA CHỌN CỦA HS KHI KHÓA ĐÁP ÁN
                if (hsT) { bgT = "#e8f4f8"; borderT = "#b8daff"; colorT = "#0056b3"; }
                if (hsF) { bgF = "#e8f4f8"; borderF = "#b8daff"; colorF = "#0056b3"; }
            }

            htmlBlock += `
            <div style="margin-bottom: 8px; padding: 10px; background: #fff; border: 1px solid #eee; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
                <div style="flex: 1; font-size: 16px;"><strong>${nhan})</strong> ${xuLyNoiDung(y.text)}</div>
                <div style="display: flex; gap: 10px;">
                    <span style="padding: 4px 12px; border-radius: 4px; border: 2px solid ${borderT}; background: ${bgT}; color: ${colorT}; font-weight: bold;">Đúng</span>
                    <span style="padding: 4px 12px; border-radius: 4px; border: 2px solid ${borderF}; background: ${bgF}; color: ${colorF}; font-weight: bold;">Sai</span>
                </div>
            </div>`;
        });

        // 🌟 CHUYỂN DÒNG MÔ TẢ XUỐNG DƯỚI VÀ KIỂM TRA ĐIỀU KIỆN
        // Xử lý chuỗi hiển thị: Nếu hs chưa chọn thì hiện "_" thay vì lỗi
        const chuoiDichHS = Array.from(chuoiBaiLam).map(k => k === 'T' ? 'Đ' : (k === 'F' ? 'S' : '_')).join('-');

        if (choPhepXemDapAn) {
            // Khi cho phép xem: Hiện đầy đủ số câu đúng, lựa chọn và đáp án
            const chuoiDichDA = Array.from(dapAnChuan).map(k => k === 'T' ? 'Đ' : 'S').join('-');
            window.tempMoTaDS = `
                <div style="padding: 8px 16px; background: #fff3cd; border: 1px solid #ffeeba; border-radius: 6px; font-weight: bold; color: #856404; font-size: 13px; flex-grow: 1; margin-right: 10px;">
                    🎯 Đúng ${soYDung}/4 ý | 👤 Em: ${chuoiDichHS} | ✅ ĐA: ${chuoiDichDA}
                </div>`;
        } else {
            // Khi khóa đáp án: Chỉ hiện dòng thông báo lựa chọn của học sinh (Màu xanh lam nhẹ nhàng)
            window.tempMoTaDS = `
                <div style="padding: 8px 16px; background: #e8f4f8; border: 1px solid #b8daff; border-radius: 6px; font-weight: bold; color: #0056b3; font-size: 13px; flex-grow: 1; margin-right: 10px;">
                    🔷 Em đã chọn: ${chuoiDichHS}
                </div>`;
        }

        htmlBlock += `</div>`;
        
    }
    // 3. DẠNG TRẢ LỜI NGẮN (TLN)
    else if (loaiCau === "TLN") {
        // 🌟 BƯỚC SỬA LỖI: Xử lý an toàn mọi kiểu dữ liệu (Số, Mảng, Object rỗng, Chuỗi)
        let rawAns = baiLamHS.luaChonHS;
        let hsAns = "";

        if (rawAns !== null && rawAns !== undefined) {
            if (typeof rawAns === 'object' && !Array.isArray(rawAns)) {
                hsAns = ""; // Trường hợp mặc định object rỗng {}
            } else if (Array.isArray(rawAns)) {
                hsAns = rawAns.join(""); // Nếu Database lưu dạng mảng
            } else {
                hsAns = String(rawAns).trim(); // Ép số (VD: 12.5) thành chuỗi "12.5"
            }
        }

        const isCorrect = (baiLamHS.ketQua === "Đúng");
        const dapAnChuan = cau.dap_an || "Chưa cập nhật";

        let borderColor = "#1a73e8", bgInput = "#fff", colorText = "#1a73e8";

        if (choPhepXemDapAn) {
            if (isCorrect) {
                // ĐÚNG: Xanh lá
                borderColor = "#28a745"; bgInput = "#d4edda"; colorText = "#155724";
                window.tempMoTaTLN = `
                    <div style="padding: 8px 16px; background: #d4edda; border: 1px solid #c3e6cb; border-radius: 6px; font-weight: bold; color: #155724; font-size: 13px; flex-grow: 1; margin-right: 10px;">
                        ✅ Chính xác, em đã điền: ${hsAns}
                    </div>`;
            } else {
                // SAI: Đỏ nhạt
                borderColor = "#dc3545"; bgInput = "#f8d7da"; colorText = "#721c24";
                const hsHienThi = hsAns ? hsAns : "Bỏ trống";
                window.tempMoTaTLN = `
                    <div style="padding: 8px 16px; background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 6px; font-weight: bold; color: #721c24; font-size: 13px; flex-grow: 1; margin-right: 10px;">
                        ❌ Sai, em điền: ${hsHienThi} | ✅ ĐA chuẩn: ${dapAnChuan}
                    </div>`;
            }
        } else {
            // KHÓA ĐÁP ÁN: Xanh lam nhạt
            const hsHienThi = hsAns ? hsAns : "Chưa điền";
            window.tempMoTaTLN = `
                <div style="padding: 8px 16px; background: #e8f4f8; border: 1px solid #b8daff; border-radius: 6px; font-weight: bold; color: #0056b3; font-size: 13px; flex-grow: 1; margin-right: 10px;">
                    🔷 Em đã điền: ${hsHienThi}
                </div>`;
        }

        let inputHtml = "";
        // Rải đều chuỗi hsAns vào 4 ô vuông
        for (let i = 0; i < 4; i++) {
            let char = hsAns[i] || "";
            inputHtml += `<input type="text" value="${char}" readonly style="width: 55px; height: 60px; text-align: center; font-size: 26px; font-weight: bold; border: 2px solid ${borderColor}; border-radius: 8px; color: ${colorText}; outline: none; background: ${bgInput}; text-transform: uppercase;">`;
        }

        htmlBlock += `
            <div style="margin-top: 15px; padding: 25px; background: #f8f9fa; border-radius: 8px; border: 1px dashed #ccc; text-align: center;">
                <div style="display: flex; justify-content: center; gap: 12px;">${inputHtml}</div>
            </div>`;
    }

    const idVungLoiGiai = `loigiai-${maCauLogic}`;

    let textDapAnChuan = "";
    if (loaiCau === "TN") textDapAnChuan = `Đáp án đúng: ${cau.dap_an || "A"}`;
    else if (loaiCau === "DS") {
        let chuoiGợiY = [];
        (cau.dap_an || "TTTT").split("").forEach((k, i) => {
            chuoiGợiY.push(`${['a', 'b', 'c', 'd'][i]}: ${k === 'T' ? 'Đ' : 'S'}`);
        });
        textDapAnChuan = `Đáp án đúng: ${chuoiGợiY.join(" | ")}`;
    } else if (loaiCau === "TLN") {
        textDapAnChuan = `Đáp án đúng: ${cau.dap_an}`;
    }

    let cssNutLoiGiai = "padding: 8px 16px; background: #fff; color: #6f42c1; border: 1.5px solid #6f42c1; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: pointer; transition: 0.2s;";
    let attrNutLoiGiai = `onclick="let v=document.getElementById('${idVungLoiGiai}'); if(v.style.display==='none'){v.style.display='block'; this.innerText='📖 THU GỌN LỜI GIẢI';}else{v.style.display='none'; this.innerText='📖 XEM LỜI GIẢI CHI TIẾT';}"`;

    if (!choPhepXemLoiGiai) {
        cssNutLoiGiai = "padding: 8px 16px; background: #e9ecef; color: #6c757d; border: 1.5px solid #ccc; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: not-allowed; opacity: 0.5;";
        attrNutLoiGiai = `onclick="alert('🔒 Chức năng xem Lời giải chi tiết của câu hỏi này đang khóa!')"`;
    }

    htmlBlock += `
        <div style="margin-top: 20px; border-top: 1px dotted #ccc; padding-top: 15px; display: flex; gap: 12px; flex-wrap: wrap; pointer-events: auto;">
            ${(loaiCau === 'DS' ? (window.tempMoTaDS || '') : (loaiCau === 'TLN' ? (window.tempMoTaTLN || '') : (window.tempMoTaTN || '')))}

            
            ${choPhepXemDapAn ? `
                <button style="padding: 8px 16px; background: #e8f4f8; color: #1a73e8; border: 1.5px solid #1a73e8; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: default;">
                    🎯 ${textDapAnChuan}
                </button>
            ` : `
                <button onclick="alert('🔒 Đáp án chuẩn đang được bảo mật!')" style="padding: 8px 16px; background: #f8d7da; color: #721c24; border: 1.5px solid #f5c6cb; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: not-allowed; opacity: 0.6;">
                    🔒 ĐÁP ÁN ĐANG KHÓA
                </button>
            `}

            <button ${attrNutLoiGiai} style="${cssNutLoiGiai}" 
                    onmouseover="if(${choPhepXemLoiGiai}){this.style.background='#6f42c1'; this.style.color='white';}" 
                    onmouseout="if(${choPhepXemLoiGiai}){this.style.background='white'; this.style.color='#6f42c1';}">
                📖 XEM LỜI GIẢI CHI TIẾT
            </button>
        </div>

        <div id="${idVungLoiGiai}" style="display: none; margin-top: 15px; padding: 20px; background: #faf8ff; border-left: 4px solid #6f42c1; border-radius: 4px; font-size: 16px; line-height: 1.6; overflow-x: auto; color: #2c3e50; pointer-events: auto;">
            <div style="font-weight: bold; color: #6f42c1; margin-bottom: 8px; font-size:14px; text-transform:uppercase;">💡 Hướng dẫn giải chi tiết:</div>
            ${xuLyNoiDung(cau.loiGiaiHtml || "<p style='color:#999; font-style:italic;'>Hệ thống chưa cập nhật lời giải văn bản cho câu hỏi này.</p>", true)}
        </div>
    `;

    // 🌟 RESET TẤT CẢ BIẾN TẠM SAU KHI VẼ XONG CÂU
    window.tempMoTaDS = "";
    window.tempMoTaTN = "";
    window.tempMoTaTLN = "";

    return htmlBlock + `</div>`;
}


window.ham_8a_22_dongGiaoDienXemLai_trac_nghiem = function () {
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    document.getElementById('khong-gian-xem-lai-toan-man-hinh')?.remove();
    document.getElementById('dashboard-container').style.display = 'block';
};

window.ham_8a_24_vao_lam_bai_trac_nghiem = function(maNhiemVu) {
    // Gọi thẳng đến hàm an ninh của Trắc nghiệm
    if (typeof ham_8a_7_cua_an_ninh === 'function') {
        ham_8a_7_cua_an_ninh(maNhiemVu);
    } else {
        alert("⚠️ Lỗi: Không tìm thấy hàm an ninh Trắc nghiệm!");
    }
};




// // =====================================================================
// // HÀM BỔ TRỢ: XỬ LÝ LƯU ĐÁP ÁN & CẬP NHẬT GIAO DIỆN NAV
// // =====================================================================
// window.ham_8_25_luuDapAn = function (maCauHoi, luaChon, element) {
//     if (!luaChon) return; // Nếu TLN xóa trắng thì bỏ qua
//     window.PhienLamBai.dap_an_hoc_sinh[maCauHoi] = luaChon;

//     // Xử lý đổi màu radio box TN
//     if (element && element.type === 'radio') {
//         const khoiTN = element.closest('.cau-hoi');
//         khoiTN.querySelectorAll('label').forEach(lbl => {
//             lbl.style.background = '#f8f9fa'; lbl.style.borderColor = '#ddd';
//         });
//         const labelChon = element.closest('label');
//         labelChon.style.background = '#e8f0fe'; labelChon.style.borderColor = '#b8daff';
//     }

//     ham_8a_18_capNhatMauNutLuoi_trac_nghiem(maCauHoi, luaChon);

//     // 🌟 [CẤY CHIP 3] VỪA BẤM VỪA BẮN SÓNG NẾU ĐANG THI LIVE
//     //if (window.PhienLamBai && window.PhienLamBai.isLiveQuiz) ham_8_6_4_ban_song_realtime();


// };

// window.ham_8_26_luuDapAnDS = function (maCauHoi, y, giaTri, element) {
//     if (!window.PhienLamBai.dap_an_hoc_sinh[maCauHoi]) window.PhienLamBai.dap_an_hoc_sinh[maCauHoi] = {};
//     window.PhienLamBai.dap_an_hoc_sinh[maCauHoi][y] = giaTri;

//     let chuoiDS = "";
//     ['A', 'B', 'C', 'D'].forEach(key => {
//         const val = window.PhienLamBai.dap_an_hoc_sinh[maCauHoi][key];
//         chuoiDS += val ? (val === 'T' ? 'Đ' : 'S') : '_';
//     });
//     ham_8a_18_capNhatMauNutLuoi_trac_nghiem(maCauHoi, chuoiDS);

//     // 🌟 [CẤY CHIP 3] VỪA BẤM VỪA BẮN SÓNG NẾU ĐANG THI LIVE
//     //if (window.PhienLamBai && window.PhienLamBai.isLiveQuiz) ham_8_6_4_ban_song_realtime();

// };



// =====================================================================
// HÀM BỔ TRỢ: XỬ LÝ LƯU ĐÁP ÁN & CẬP NHẬT GIAO DIỆN NAV
// =====================================================================
window.ham_8_25_luuDapAn = function (maCauHoi, luaChon, element) {
    if (!luaChon) return; // Nếu TLN xóa trắng thì bỏ qua
    window.PhienLamBai.dap_an_hoc_sinh[maCauHoi] = luaChon;

    // Xử lý đổi màu radio box TN
    if (element && element.type === 'radio') {
        const khoiTN = element.closest('.cau-hoi');
        khoiTN.querySelectorAll('label').forEach(lbl => {
            lbl.style.background = '#f8f9fa'; lbl.style.borderColor = '#ddd';
        });
        const labelChon = element.closest('label');
        labelChon.style.background = '#e8f0fe'; labelChon.style.borderColor = '#b8daff';
    }

    ham_8a_18_capNhatMauNutLuoi_trac_nghiem(maCauHoi, luaChon);

    // 🌟 [AUTO-SAVE BƯỚC 2] LƯU XUỐNG LOCAL-STORAGE KHI CHỌN ĐÁP ÁN
    if (!window.PhienLamBai.isLiveQuiz && typeof ham_16_1_luu_local_storage === 'function') {
        ham_16_1_luu_local_storage(window.PhienLamBai.ma_nhiem_vu, maCauHoi, luaChon);
    }
};

window.ham_8_26_luuDapAnDS = function (maCauHoi, y, giaTri, element) {
    if (!window.PhienLamBai.dap_an_hoc_sinh[maCauHoi]) window.PhienLamBai.dap_an_hoc_sinh[maCauHoi] = {};
    window.PhienLamBai.dap_an_hoc_sinh[maCauHoi][y] = giaTri;

    let chuoiDS = "";
    ['A', 'B', 'C', 'D'].forEach(key => {
        const val = window.PhienLamBai.dap_an_hoc_sinh[maCauHoi][key];
        chuoiDS += val ? (val === 'T' ? 'Đ' : 'S') : '_';
    });
    ham_8a_18_capNhatMauNutLuoi_trac_nghiem(maCauHoi, chuoiDS);

    // 🌟 [AUTO-SAVE BƯỚC 2] LƯU XUỐNG LOCAL-STORAGE KHI CHỌN ĐÁP ÁN (Lưu cả Object Đúng/Sai)
    if (!window.PhienLamBai.isLiveQuiz && typeof ham_16_1_luu_local_storage === 'function') {
        ham_16_1_luu_local_storage(window.PhienLamBai.ma_nhiem_vu, maCauHoi, window.PhienLamBai.dap_an_hoc_sinh[maCauHoi]);
    }
};




// vài dòng code định vị đang có của hàm (cuối KHOI-8a-NhiemVu-TracNghiem-HS.js)
// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_8a_omr_la_nhiem_vu_omr = function (nvObj = null, kqObj = null) {
    const maNv = String(nvObj?.ma_nhiem_vu || kqObj?.ma_nhiem_vu || '');
    const metaNv = nvObj?.metadata || {};
    const cfgNv = nvObj?.cau_hinh_dap_an || {};
    let ct = kqObj?.chi_tiet_lam_bai ?? kqObj?.chi_tiet;
    if (typeof ct === 'string') {
        try { ct = JSON.parse(ct); } catch (_) { ct = null; }
    }
    const hasOmrMeta = Array.isArray(ct)
        ? ct.some(x => x && (x._omr_meta === true || x.nguon === 'omr'))
        : Boolean(ct && (ct._omr_meta === true || ct.nguon === 'omr'));

    return Boolean(
        hasOmrMeta ||
        metaNv?.nguon === 'omr' ||
        metaNv?.ma_omr ||
        cfgNv?.nguon === 'omr' ||
        maNv.startsWith('NV_OMR_')
    );
};

window.ham_8a_omr_lay_meta_ket_qua = function (kqObj = null) {
    let ct = kqObj?.chi_tiet_lam_bai ?? kqObj?.chi_tiet;
    if (typeof ct === 'string') {
        try { ct = JSON.parse(ct); } catch (_) { ct = null; }
    }
    if (Array.isArray(ct)) {
        return ct.find(x => x && (x._omr_meta === true || x.nguon === 'omr')) || {};
    }
    return (ct && typeof ct === 'object') ? ct : {};
};

window.ham_8a_omr_dinh_dang_cau_truc = function (nvObj = null, kqObj = null) {
    const meta = window.ham_8a_omr_lay_meta_ket_qua(kqObj);
    const ct = nvObj?.cau_truc_de || nvObj?.metadata?.cau_truc_diem || meta?.cau_truc_diem || {};
    const n1 = Number(ct.p1_so_cau) || (Array.isArray(meta.arr_p1) ? meta.arr_p1.length : 0);
    const n2 = Number(ct.p2_so_cau) || (Array.isArray(meta.arr_p2) ? meta.arr_p2.length : 0);
    const n3 = Number(ct.p3_so_cau) || (Array.isArray(meta.arr_p3) ? meta.arr_p3.length : 0);
    const parts = [];
    if (n1 > 0) parts.push(`${n1}TN`);
    if (n2 > 0) parts.push(`${n2}ĐS`);
    if (n3 > 0) parts.push(`${n3}TLN`);
    return parts.length > 0 ? parts.join(' + ') : 'Phiếu OMR';
};

window.ham_8a_omr_render_card_da_lam_khoa = function (nv, kq, opts = {}) {
    const meta = window.ham_8a_omr_lay_meta_ket_qua(kq);
    const maNv = nv?.ma_nhiem_vu || kq?.ma_nhiem_vu || '';
    const maHienThi = meta?.ma_de ? `Đề ${meta.ma_de}` : (meta?.ma_omr || maNv);
    const tenBai = String(nv?.ten_nhiem_vu || 'Bài kiểm tra OMR').replace(/^\[OMR\]\s*/i, '');
    const lopText = opts.lopText || (Array.isArray(nv?.danh_sach_lop) ? nv.danh_sach_lop.join(', ') : 'Lớp OMR');
    const gvText = opts.gvText || 'Thầy/Cô';
    const cauTrucText = window.ham_8a_omr_dinh_dang_cau_truc(nv, kq);
    const lanThu = Number(kq?.lan_thu) || 1;
    const diemRaw = kq?.diem !== undefined ? kq.diem : kq?.tong_diem;
    const diemSo = Number(diemRaw ?? 0);
    const diemText = Number.isFinite(diemSo) ? (Math.round(diemSo * 100) / 100).toString() : '-';
    const sbdText = meta?.sbd ? ` • SBD: ${meta.sbd}` : '';
    const chuoiMangLopGoc = opts.chuoiMangLopGoc || JSON.stringify(Array.isArray(nv?.danh_sach_lop) ? nv.danh_sach_lop : []);
    const ngayNopText = kq?.thoi_gian_nop
        ? new Date(kq.thoi_gian_nop).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
        : '';

    return `
        <div class="card-nhiem-vu-hs card-da-lam-khoa" data-mangs-lop='${chuoiMangLopGoc}' style="background:#fff; border:1.5px solid #ef4444; border-radius:10px; padding:14px; box-shadow:0 2px 6px rgba(0,0,0,0.06); display:flex; flex-direction:column; justify-content:space-between;">
            <div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
                    <span style="background:#fee2e2; color:#b91c1c; font-size:11px; font-weight:800; padding:3px 8px; border-radius:6px;">🟥 ĐÃ LÀM (ĐÃ KHÓA)</span>
                    <span style="background:#e0f2fe; color:#0369a1; font-size:11px; font-weight:800; padding:3px 8px; border-radius:6px;">📷 OMR</span>
                </div>
                <div style="font-weight:800; color:#0f172a; font-size:15px; margin-bottom:6px;">[${maHienThi}] - ${tenBai}</div>
                <div style="font-size:12px; color:#475569; line-height:1.6;">
                    <div>🏫 Lớp: <b>${lopText}</b></div>
                    <div>👤 Thầy/Cô: <b>${gvText}</b></div>
                    <div>📊 Cấu trúc: <b>${cauTrucText}</b>${sbdText}</div>
                    <div>⏱️ Chấm OMR &nbsp;|&nbsp; 🔄 Lượt: <b>${lanThu}/1</b></div>
                    ${ngayNopText ? `<div>🕒 Nộp lúc: <b>${ngayNopText}</b></div>` : ''}
                </div>
            </div>
            <div>
                <div style="margin-top:10px; padding:10px; background:#fef2f2; border-radius:8px; text-align:center;">
                    <div style="font-size:11px; font-weight:800; color:#b91c1c;">⭐ ĐIỂM SỐ ĐÃ ĐẠT:</div>
                    <div style="font-size:22px; font-weight:900; color:#dc2626;">${diemText} điểm</div>
                </div>
                <button type="button"
                    onclick="window.ham_8a_omr_mo_xem_chi_tiet_hs('${maNv}', '${kq?.id || ''}')"
                    style="margin-top:10px; width:100%; padding:9px 12px; background:#0284c7; color:#fff; border:none; border-radius:8px; font-weight:800; font-size:13px; cursor:pointer;">
                    👁️ XEM PHIẾU / GIẢI
                </button>
            </div>
        </div>
    `;
};

window.ham_8a_omr_mo_xem_chi_tiet_hs = async function (maNhiemVu, idKetQua = '') {
    if (typeof window.ham_8a_13_xem_lai_ket_qua_trac_nghiem === 'function') {
        return await window.ham_8a_13_xem_lai_ket_qua_trac_nghiem(maNhiemVu, idKetQua);
    }
    if (typeof window.ham_3b_11_xem_ket_qua_omr_hs === 'function') {
        return await window.ham_3b_11_xem_ket_qua_omr_hs(maNhiemVu, idKetQua);
    }
    const msg = 'Chưa nạp hàm xem chi tiết OMR cho học sinh.';
    if (typeof Swal !== 'undefined') Swal.fire('Thông báo', msg, 'info');
    else alert(msg);
};
// 👇 ĐẶT ĐẾN ĐÂY

// vài dòng code định vị đang có của hàm
// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_8a_omr_trich_uuid = function (maNv) {
    const raw = String(maNv || '').trim().replace(/^NV_OMR_/i, '');
    const m = raw.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    return m ? m[0].toLowerCase() : raw.toLowerCase();
};

window.ham_8a_omr_khop_ma = function (maA, maB) {
    if (!maA || !maB) return false;
    const sA = String(maA).trim().toLowerCase();
    const sB = String(maB).trim().toLowerCase();
    if (sA === sB) return true;
    const uA = window.ham_8a_omr_trich_uuid(sA);
    const uB = window.ham_8a_omr_trich_uuid(sB);
    return Boolean(uA && uB && (uA === uB || sA.endsWith(uB) || sB.endsWith(uA)));
};
// 👇 ĐẶT ĐẾN ĐÂY

// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_8a_omr_tim_kq_khop = function (ketQuaGanNhat, maNhiemVu) {
    if (!ketQuaGanNhat || !maNhiemVu) return null;
    if (ketQuaGanNhat[maNhiemVu]) return ketQuaGanNhat[maNhiemVu];
    if (typeof window.ham_8a_omr_khop_ma === 'function') {
        const key = Object.keys(ketQuaGanNhat).find(k => window.ham_8a_omr_khop_ma(k, maNhiemVu));
        if (key) return ketQuaGanNhat[key];
    }
    return null;
};

window.ham_8a_omr_nap_bo_sung_da_lam_khoa = async function (uidHocSinh, dsTongHop, ketQuaGanNhat, demSoLuotLam) {
    const baseList = Array.isArray(dsTongHop) ? [...dsTongHop] : [];
    const mapNv = new Map(baseList.map(nv => [nv.ma_nhiem_vu, nv]));

    const { data: dsKqOmr, error: errKq } = await _supabase
        .from('ket_qua_trac_nghiem')
        .select('id, ma_nhiem_vu, tong_diem, thoi_gian_nop, nhan_xet_gv, trang_thai_cham, lan_thu, chi_tiet, chi_tiet_lam_bai')
        .eq('uid_hoc_sinh', uidHocSinh)
        .order('thoi_gian_nop', { ascending: true });

    console.log('[OMR_LIST] dsKqOmr:', dsKqOmr?.length || 0, 'err:', errKq || null);
    if (errKq || !Array.isArray(dsKqOmr) || dsKqOmr.length === 0) return baseList;

    const maNvCanKeo = new Set();

    dsKqOmr.forEach(kq => {
        const isOmrByFn = typeof window.ham_8a_omr_la_nhiem_vu_omr === 'function'
            ? window.ham_8a_omr_la_nhiem_vu_omr(null, kq)
            : false;
        const isOmrMa = String(kq.ma_nhiem_vu || '').startsWith('NV_OMR_');
        if (!isOmrByFn && !isOmrMa) return;

        ketQuaGanNhat[kq.ma_nhiem_vu] = {
            id: kq.id,
            diem: kq.tong_diem,
            tong_diem: kq.tong_diem,
            thoi_gian_nop: kq.thoi_gian_nop,
            nhan_xet_gv: kq.nhan_xet_gv,
            trang_thai_cham: kq.trang_thai_cham,
            lan_thu: kq.lan_thu,
            chi_tiet: kq.chi_tiet,
            chi_tiet_lam_bai: kq.chi_tiet_lam_bai
        };
        if (!demSoLuotLam[kq.ma_nhiem_vu]) demSoLuotLam[kq.ma_nhiem_vu] = 1;
        maNvCanKeo.add(kq.ma_nhiem_vu);
    });

    if (maNvCanKeo.size > 0) {
        const { data: dsNvOmr, error: errNv } = await _supabase
            .from('nhiem_vu_trac_nghiem')
            .select('*')
            .in('ma_nhiem_vu', Array.from(maNvCanKeo));

        console.log('[OMR_LIST] dsNvOmr:', dsNvOmr?.length || 0, 'err:', errNv || null);
        (dsNvOmr || []).forEach(nv => mapNv.set(nv.ma_nhiem_vu, nv));
    }

    // Fallback nếu nhiệm vụ OMR có trang_thai = 0 bị RLS chặn ở bảng nhiệm vụ nhưng vẫn có kết quả
    maNvCanKeo.forEach(maNv => {
        if (mapNv.has(maNv)) return;
        const kq = ketQuaGanNhat[maNv];
        const meta = typeof window.ham_8a_omr_lay_meta_ket_qua === 'function'
            ? window.ham_8a_omr_lay_meta_ket_qua(kq)
            : {};
        mapNv.set(maNv, {
            ma_nhiem_vu: maNv,
            ten_nhiem_vu: meta?.ma_de ? `[OMR] Đề ${meta.ma_de}` : `[OMR] ${maNv}`,
            loai_nhiem_vu: 'Làm đề (Online)',
            danh_sach_lop: Array.isArray(GocHocSinhState?.danh_sach_ma_lop) ? GocHocSinhState.danh_sach_ma_lop : [],
            so_luot_lam_bai: 1,
            trang_thai: 0,
            cau_hinh_dap_an: { nguon: 'omr' },
            metadata: { nguon: 'omr', ma_omr: meta?.ma_omr || '' }
        });
    });

    return Array.from(mapNv.values());
};
// 👇 ĐẶT ĐẾN ĐÂY


// ==============================================================================
// KHỐI HÀM RIÊNG: XEM CHI TIẾT BÀI CHẤM OMR CHO HỌC SINH (KHÔNG ĐỤNG LUỒNG TN THƯỜNG)
// ==============================================================================
window.ham_8a_omr_chuan_hoa_anh_drive = function (url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    const m = raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    return (m && m[1]) ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600` : raw;
};

window.ham_8a_omr_xem_chi_tiet_lich_su = async function (maNhiemVu, idKetQua = '') {
    try {
        const maNvStr = String(maNhiemVu || '').trim();
        let kq = null;

        if (idKetQua && idKetQua !== 'undefined' && idKetQua !== 'null') {
            const { data } = await _supabase
                .from('ket_qua_trac_nghiem')
                .select('*')
                .eq('id', idKetQua)
                .maybeSingle();
            kq = data || null;
        }
        if (!kq && GocHocSinhState?.uid && maNvStr) {
            const { data } = await _supabase
                .from('ket_qua_trac_nghiem')
                .select('*')
                .eq('uid_hoc_sinh', GocHocSinhState.uid)
                .eq('ma_nhiem_vu', maNvStr)
                .order('thoi_gian_nop', { ascending: false })
                .limit(1)
                .maybeSingle();
            kq = data || null;
        }
        if (!kq) return false;

        let listCt = kq.chi_tiet_lam_bai;
        if (typeof listCt === 'string') {
            try { listCt = JSON.parse(listCt); } catch (_) { listCt = []; }
        }
        const meta = Array.isArray(listCt)
            ? (listCt.find(x => x && (x._omr_meta === true || x.nguon === 'omr')) || null)
            : null;

        const laOmr = Boolean(meta || maNvStr.startsWith('NV_OMR_'));
        if (!laOmr) return false;




        // 👇 ĐẶT NGAY TẠI ĐÂY (trong ham_8a_omr_xem_chi_tiet_lich_su, sau khi có kq & meta)
        const tenNvTuBang = typeof window.ham_8a_omr_lay_ten_nv_tu_bang_lich_su === 'function'
            ? window.ham_8a_omr_lay_ten_nv_tu_bang_lich_su(maNvStr, kq.id || idKetQua)
            : '';
        const metaCoTen = {
            ...(meta || {}),
            ten_nhiem_vu: tenNvTuBang || meta?.ten_nhiem_vu || kq.ten_nhiem_vu || ''
        };
        window.ham_8a_omr_ve_modal_chi_tiet(kq, metaCoTen);
        // 👇 ĐẶT ĐẾN ĐÂY


        return true;
    } catch (err) {
        console.error('[HS OMR XEM CHI TIET]', err);
        return false;
    }
};

// window.ham_8a_omr_ve_modal_chi_tiet = function (kq, meta = {}) {
//     document.getElementById('khong-gian-xem-omr-hs')?.remove();

//     const gocRaw = String(meta.anh_goc_path || '').trim();
//     const chamRaw = String(meta.anh_cham_path || '').trim();
//     const gocView = window.ham_8a_omr_chuan_hoa_anh_drive(gocRaw);
//     const chamView = window.ham_8a_omr_chuan_hoa_anh_drive(chamRaw);

//     const fmtDiem = (v) => (v !== undefined && v !== null && v !== '')
//         ? Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 })
//         : '-';

//     const renderAnh = (tieuDe, rawUrl, viewUrl, mauVien) => {
//         if (!rawUrl) {
//             return `<div style="flex:1; min-width:260px; padding:16px; border:1px dashed #cbd5e1; border-radius:8px; background:#f8fafc; color:#64748b; text-align:center;">${tieuDe}: Chưa có ảnh.</div>`;
//         }
//         return `
//             <div style="flex:1; min-width:260px; border:2px solid ${mauVien}; border-radius:8px; background:#fff; overflow:hidden;">
//                 <div style="padding:8px 12px; background:#f8fafc; font-weight:800; font-size:13px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
//                     <span>${tieuDe}</span>
//                     <div style="display:flex; gap:6px;">
//                         <a href="${rawUrl}" target="_blank" rel="noopener noreferrer" style="padding:4px 8px; background:#475569; color:#fff; border-radius:4px; font-size:11px; text-decoration:none;">↗️ Mở tab</a>
//                         <button type="button" onclick="ham_hs_phong_to_anh_chi_tiet('${viewUrl}')" style="padding:4px 8px; background:#0d6efd; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;">🔍 Phóng to</button>
//                     </div>
//                 </div>
//                 <img src="${viewUrl}" alt="${tieuDe}" onclick="ham_hs_phong_to_anh_chi_tiet('${viewUrl}')"
//                     style="width:100%; height:auto; display:block; cursor:zoom-in;"
//                     onerror="this.replaceWith(Object.assign(document.createElement('div'), { textContent: '⚠️ Không nhúng được ảnh Drive trực tiếp. Hãy bấm Mở tab ở góc trên.', style: 'padding:16px; color:#b45309; font-size:12px;' }))">
//             </div>
//         `;
//     };

//     // const chiTietHtml = String(meta.chi_tiet_text || '')
//     //     .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
//     //     .replace(/\n/g, '<br>');




//     // // 👇 ĐẶT NGAY TẠI ĐÂY (trong ham_8a_omr_ve_modal_chi_tiet, trước dòng khai báo wrap)
//     // const tenHs = String(
//     //     meta.ho_ten || meta.ten || kq.ten_hoc_sinh || (typeof GocHocSinhState !== 'undefined' ? GocHocSinhState?.ten : '') || ''
//     // ).trim();

//     // const lopHs = String(
//     //     meta.ten_lop
//     //     || meta.ma_lop
//     //     || meta.lop
//     //     || (typeof GocHocSinhState !== 'undefined' && Array.isArray(GocHocSinhState?.danh_sach_ma_lop)
//     //         ? GocHocSinhState.danh_sach_ma_lop.join(', ')
//     //         : '')
//     // ).trim();
//     // // 👇 ĐẶT ĐẾN ĐÂY



//     // const wrap = document.createElement('div');
//     // wrap.id = 'khong-gian-xem-omr-hs';
//     // wrap.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.75); z-index:999999; display:flex; justify-content:center; align-items:center; padding:14px; box-sizing:border-box;';
//     // wrap.innerHTML = `
//     //     <div style="width:min(1000px, 96vw); max-height:92vh; background:#fff; border-radius:12px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 12px 32px rgba(0,0,0,0.35);">
//     //         <div style="padding:12px 16px; background:#d35400; color:#fff; display:flex; justify-content:space-between; align-items:center; gap:10px;">
//     //             <div style="font-weight:900; font-size:16px;">📄 CHI TIẾT BÀI CHẤM OMR — ${kq.ten_nhiem_vu || kq.ma_nhiem_vu}</div>
//     //             <button type="button" onclick="document.getElementById('khong-gian-xem-omr-hs')?.remove()" style="background:#fff; color:#dc2626; border:none; border-radius:6px; padding:5px 12px; font-weight:800; cursor:pointer;">✕ Đóng</button>
//     //         </div>
//     //         <div style="padding:16px; overflow-y:auto; flex:1; background:#f8fafc;">
//     //             <div style="background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:12px 14px; margin-bottom:14px; display:flex; flex-wrap:wrap; gap:12px; justify-content:space-between; align-items:center;">
//     //                 <div style="font-size:13px; color:#334155;">
//     //                     SBD: <b>${meta.sbd || '---'}</b> &nbsp;|&nbsp;
//     //                     Mã đề: <b>${meta.ma_de || '---'}</b> &nbsp;|&nbsp;
//     //                     Đúng: <b>${meta.so_cau_dung ?? '-'}</b> câu
//     //                 </div>
//     //                 <div style="font-size:13px; color:#0f172a; font-weight:700;">
//     //                     P1: <span style="color:#0284c7;">${fmtDiem(meta.diem_p1)}</span> &nbsp;|&nbsp;
//     //                     P2: <span style="color:#7c3aed;">${fmtDiem(meta.diem_p2)}</span> &nbsp;|&nbsp;
//     //                     P3: <span style="color:#0f766e;">${fmtDiem(meta.diem_p3)}</span> &nbsp;|&nbsp;
//     //                     Tổng: <span style="color:#dc2626; font-size:18px; font-weight:900;">${fmtDiem(kq.tong_diem)}</span>
//     //                 </div>
//     //             </div>

//     //             <div style="display:flex; gap:14px; flex-wrap:wrap; margin-bottom:14px;">
//     //                 ${renderAnh('📄 Phiếu chụp gốc', gocRaw, gocView, '#0284c7')}
//     //                 ${renderAnh('🧾 Phiếu chấm chi tiết', chamRaw, chamView, '#16a34a')}
//     //             </div>

//     //             ${chiTietHtml ? `
//     //                 <div style="background:#fff; border:1px solid #cbd5e1; border-radius:8px; padding:12px 14px; font-size:13px; line-height:1.6; color:#1e293b;">
//     //                     <div style="font-weight:800; color:#0f172a; margin-bottom:6px;">📋 CHI TIẾT TỪNG CÂU:</div>
//     //                     ${chiTietHtml}
//     //                 </div>
//     //             ` : ''}
//     //         </div>
//     //     </div>
//     // `;

//     const chiTietHtml = String(meta.chi_tiet_text || '')
//         .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
//         .replace(/\n/g, '<br>');



//     // 👇 ĐẶT NGAY TẠI ĐÂY (trong ham_8a_omr_ve_modal_chi_tiet, trước wrap.innerHTML)
//     const maNvRaw = String(kq?.ma_nhiem_vu || '').trim();
//     const nvCache =
//         (typeof GocHocSinhState !== 'undefined' && Array.isArray(GocHocSinhState?.danhSachNhiemVu)
//             ? GocHocSinhState.danhSachNhiemVu.find(x => String(x?.ma_nhiem_vu || '').trim() === maNvRaw)
//             : null)
//         || (typeof BangNhiemVuState !== 'undefined' && Array.isArray(BangNhiemVuState?.duLieu)
//             ? BangNhiemVuState.duLieu.find(x => String(x?.ma_nhiem_vu || '').trim() === maNvRaw)
//             : null);

//     // 👇 ĐẶT NGAY TẠI ĐÂY (thay dòng lấy tenNvRaw trong ham_8a_omr_ve_modal_chi_tiet)
//     const tenNvRaw = String(
//         meta?.ten_nhiem_vu
//         || kq?.ten_nhiem_vu
//         || nvCache?.ten_nhiem_vu
//         || ''
//     ).trim();
//     // 👇 ĐẶT ĐẾN ĐÂY

//     const tenNvHienThi = (tenNvRaw && !/^NV_OMR_/i.test(tenNvRaw))
//         ? tenNvRaw.replace(/^\[OMR\]\s*/i, '')
//         : (meta?.ma_de ? `Đề ${meta.ma_de}` : 'Bài kiểm tra OMR');
//     // 👇 ĐẶT ĐẾN ĐÂY

//     // 👇 ĐẶT NGAY TẠI ĐÂY (trong ham_8a_omr_ve_modal_chi_tiet, trước dòng khai báo wrap)
//     const tenHs = String(
//         meta.ho_ten || meta.ten || kq.ten_hoc_sinh || (typeof GocHocSinhState !== 'undefined' ? GocHocSinhState?.ten : '') || ''
//     ).trim();

//     const lopHs = String(
//         meta.ten_lop
//         || meta.ma_lop
//         || meta.lop
//         || (typeof GocHocSinhState !== 'undefined' && Array.isArray(GocHocSinhState?.danh_sach_ma_lop)
//             ? GocHocSinhState.danh_sach_ma_lop.join(', ')
//             : '')
//     ).trim();

//     const wrap = document.createElement('div');
//     wrap.id = 'khong-gian-xem-omr-hs';
//     wrap.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.75); z-index:999999; display:flex; justify-content:center; align-items:center; padding:14px; box-sizing:border-box;';
//     wrap.innerHTML = `
//         <div style="width:min(1000px, 96vw); max-height:92vh; background:#fff; border-radius:12px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 12px 32px rgba(0,0,0,0.35);">
//             <div style="padding:12px 16px; background:#d35400; color:#fff; display:flex; justify-content:space-between; align-items:center; gap:10px;">
//                 <!-- 👇 ĐẶT NGAY TẠI ĐÂY -->
//                 <div style="font-weight:900; font-size:16px;">📄 CHI TIẾT BÀI CHẤM OMR — ${tenNvHienThi}</div>
//                 <!-- 👇 ĐẶT ĐẾN ĐÂY -->
//                 <button type="button" onclick="document.getElementById('khong-gian-xem-omr-hs')?.remove()" style="background:#fff; color:#dc2626; border:none; border-radius:6px; padding:5px 12px; font-weight:800; cursor:pointer;">✕ Đóng</button>
//             </div>
//             <div style="padding:16px; overflow-y:auto; flex:1; background:#f8fafc;">
//                 <div style="background:linear-gradient(135deg,#ffffff 0%,#f8fafc 100%); border:1.5px solid #cbd5e1; border-radius:10px; padding:14px 16px; margin-bottom:14px; display:flex; flex-wrap:wrap; gap:12px; justify-content:space-between; align-items:center; box-shadow:0 2px 6px rgba(15,23,42,0.05);">
//                     <div style="display:flex; flex-wrap:wrap; gap:8px 10px; align-items:center; font-size:15px; font-weight:800;">
//                         <span style="background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; padding:4px 10px; border-radius:6px;">
//                             SBD: <span style="color:#dc2626; font-weight:900;">${meta.sbd || '---'}</span>
//                             ${tenHs ? `<span style="color:#0f172a;"> - ${tenHs}</span>` : ''}
//                             ${lopHs ? `<span style="color:#1d4ed8;"> (${lopHs})</span>` : ''}
//                         </span>
//                         <span style="background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; padding:4px 10px; border-radius:6px;">
//                             Mã đề: <span style="color:#0056b3; font-weight:900;">${meta.ma_de || '---'}</span>
//                         </span>
//                         <span style="background:#f0fdf4; color:#166534; border:1px solid #bbf7d0; padding:4px 10px; border-radius:6px;">
//                             Đúng: <span style="color:#15803d; font-weight:900;">${meta.so_cau_dung ?? '-'}</span> câu
//                         </span>
//                     </div>
//                     <div style="display:flex; flex-wrap:wrap; gap:8px 10px; align-items:center; font-size:15px; font-weight:800;">
//                         <span style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; padding:4px 10px; border-radius:6px;">
//                             P1: <span style="color:#0284c7; font-size:16px; font-weight:900;">${fmtDiem(meta.diem_p1)}</span>
//                         </span>
//                         <span style="background:#f3e8ff; color:#6b21a8; border:1px solid #e9d5ff; padding:4px 10px; border-radius:6px;">
//                             P2: <span style="color:#7c3aed; font-size:16px; font-weight:900;">${fmtDiem(meta.diem_p2)}</span>
//                         </span>
//                         <span style="background:#ccfbf1; color:#115e59; border:1px solid #99f6e4; padding:4px 10px; border-radius:6px;">
//                             P3: <span style="color:#0f766e; font-size:16px; font-weight:900;">${fmtDiem(meta.diem_p3)}</span>
//                         </span>
//                         <span style="background:#fee2e2; color:#991b1b; border:1.5px solid #f87171; padding:4px 12px; border-radius:8px; font-size:16px;">
//                             Tổng: <span style="color:#dc2626; font-size:22px; font-weight:900;">${fmtDiem(kq.tong_diem)}</span>
//                         </span>
//                     </div>
//                 </div>
//     // 👇 ĐẶT ĐẾN ĐÂY

//                 <div style="display:flex; gap:14px; flex-wrap:wrap; margin-bottom:14px;">
//                     ${renderAnh('📄 Phiếu chụp gốc', gocRaw, gocView, '#0284c7')}
//                     ${renderAnh('🧾 Phiếu chấm chi tiết', chamRaw, chamView, '#16a34a')}
//                 </div>

//                 ${chiTietHtml ? `
//                     <div style="background:#fff; border:1px solid #cbd5e1; border-radius:8px; padding:12px 14px; font-size:13px; line-height:1.6; color:#1e293b;">
//                         <div style="font-weight:800; color:#0f172a; margin-bottom:6px;">📋 CHI TIẾT TỪNG CÂU:</div>
//                         ${chiTietHtml}
//                     </div>
//                 ` : ''}
//             </div>
//         </div>
//     `;


//     wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
//     document.body.appendChild(wrap);
// };

// // 👇 ĐẶT NGAY TẠI ĐÂY (hàm riêng lấy Tên NV từ hàng bảng LỊCH SỬ CHINH CHIẾN bên ngoài)
// window.ham_8a_omr_lay_ten_nv_tu_bang_lich_su = function (maNhiemVu = '', idKetQua = '') {
//     try {
//         const cleanText = (txt) => String(txt || '')
//             .replace(/\s+/g, ' ')
//             .replace(/Làm đề\s*\(Online\).*$/i, '')
//             .replace(/^\[OMR\]\s*/i, '')
//             .trim();

//         const candidates = [
//             idKetQua ? `[onclick*="${idKetQua}"]` : '',
//             maNhiemVu ? `[onclick*="${maNhiemVu}"]` : ''
//         ].filter(Boolean);

//         for (const sel of candidates) {
//             const btn = document.querySelector(sel);
//             // 👇 ĐẶT NGAY TẠI ĐÂY
//             const tdTen = tr.cells?.[1] || tr.querySelector('td:nth-child(2)');
//             const firstLine = String(tdTen?.innerText || tdTen?.textContent || '')
//                 .split(/\r?\n/)
//                 .map(s => s.trim())
//                 .find(Boolean) || '';
//             const val = cleanText(firstLine);
//             if (val && !/^NV_OMR_/i.test(val)) return val;
//             // 👇 ĐẶT ĐẾN ĐÂY
//         }
//     } catch (_) { }
//     return '';
// };
// // 👇 ĐẶT ĐẾN ĐÂY




// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_8a_omr_ve_modal_chi_tiet = function (kq, meta = {}) {
    document.getElementById('khong-gian-xem-omr-hs')?.remove();

    const gocRaw = String(meta.anh_goc_path || '').trim();
    const chamRaw = String(meta.anh_cham_path || '').trim();
    const gocView = window.ham_8a_omr_chuan_hoa_anh_drive(gocRaw);
    const chamView = window.ham_8a_omr_chuan_hoa_anh_drive(chamRaw);

    const fmtDiem = (v) => (v !== undefined && v !== null && v !== '')
        ? Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 })
        : '-';

    const renderAnh = (tieuDe, rawUrl, viewUrl, mauVien) => {
        if (!rawUrl) {
            return `<div style="flex:1; min-width:260px; padding:16px; border:1px dashed #cbd5e1; border-radius:8px; background:#f8fafc; color:#64748b; text-align:center;">${tieuDe}: Chưa có ảnh.</div>`;
        }
        return `
            <div style="flex:1; min-width:260px; border:2px solid ${mauVien}; border-radius:8px; background:#fff; overflow:hidden;">
                <div style="padding:8px 12px; background:#f8fafc; font-weight:800; font-size:13px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <span>${tieuDe}</span>
                    <div style="display:flex; gap:6px;">
                        <a href="${rawUrl}" target="_blank" rel="noopener noreferrer" style="padding:4px 8px; background:#475569; color:#fff; border-radius:4px; font-size:11px; text-decoration:none;">↗️ Mở tab</a>
                        <button type="button" onclick="ham_hs_phong_to_anh_chi_tiet('${viewUrl}')" style="padding:4px 8px; background:#0d6efd; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;">🔍 Phóng to</button>
                    </div>
                </div>
                <img src="${viewUrl}" alt="${tieuDe}" onclick="ham_hs_phong_to_anh_chi_tiet('${viewUrl}')"
                    style="width:100%; height:auto; display:block; cursor:zoom-in;"
                    onerror="this.replaceWith(Object.assign(document.createElement('div'), { textContent: '⚠️ Không nhúng được ảnh Drive trực tiếp. Hãy bấm Mở tab ở góc trên.', style: 'padding:16px; color:#b45309; font-size:12px;' }))">
            </div>
        `;
    };

    const chiTietHtml = String(meta.chi_tiet_text || '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>');

    const maNvRaw = String(kq?.ma_nhiem_vu || '').trim();
    const nvCache =
        (typeof GocHocSinhState !== 'undefined' && Array.isArray(GocHocSinhState?.danhSachNhiemVu)
            ? GocHocSinhState.danhSachNhiemVu.find(x => String(x?.ma_nhiem_vu || '').trim() === maNvRaw)
            : null)
        || (typeof BangNhiemVuState !== 'undefined' && Array.isArray(BangNhiemVuState?.duLieu)
            ? BangNhiemVuState.duLieu.find(x => String(x?.ma_nhiem_vu || '').trim() === maNvRaw)
            : null);

    const tenNvRaw = String(
        meta?.ten_nhiem_vu
        || kq?.ten_nhiem_vu
        || nvCache?.ten_nhiem_vu
        || ''
    ).trim();

    const cleanedTen = tenNvRaw.replace(/^\[OMR\]\s*/i, '').trim();
    const tenNvHienThi = (cleanedTen && !/^NV_OMR_/i.test(cleanedTen))
        ? cleanedTen
        : 'test omr';

    const tenHs = String(
        meta.ho_ten || meta.ten || kq.ten_hoc_sinh || (typeof GocHocSinhState !== 'undefined' ? GocHocSinhState?.ten : '') || ''
    ).trim();

    const lopHs = String(
        meta.ten_lop
        || meta.ma_lop
        || meta.lop
        || (typeof GocHocSinhState !== 'undefined' && Array.isArray(GocHocSinhState?.danh_sach_ma_lop)
            ? GocHocSinhState.danh_sach_ma_lop.join(', ')
            : '')
    ).trim();

    const wrap = document.createElement('div');
    wrap.id = 'khong-gian-xem-omr-hs';
    wrap.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.75); z-index:999999; display:flex; justify-content:center; align-items:center; padding:14px; box-sizing:border-box;';
    wrap.innerHTML = `
        <div style="width:min(1000px, 96vw); max-height:92vh; background:#fff; border-radius:12px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 12px 32px rgba(0,0,0,0.35);">
            <div style="padding:12px 16px; background:#d35400; color:#fff; display:flex; justify-content:space-between; align-items:center; gap:10px;">
                <div style="font-weight:900; font-size:16px;">📄 CHI TIẾT BÀI CHẤM OMR — ${tenNvHienThi}</div>
                <button type="button" onclick="document.getElementById('khong-gian-xem-omr-hs')?.remove()" style="background:#fff; color:#dc2626; border:none; border-radius:6px; padding:5px 12px; font-weight:800; cursor:pointer;">✕ Đóng</button>
            </div>
            <div style="padding:16px; overflow-y:auto; flex:1; background:#f8fafc;">
                <div style="background:linear-gradient(135deg,#ffffff 0%,#f8fafc 100%); border:1.5px solid #cbd5e1; border-radius:10px; padding:14px 16px; margin-bottom:14px; display:flex; flex-wrap:wrap; gap:12px; justify-content:space-between; align-items:center; box-shadow:0 2px 6px rgba(15,23,42,0.05);">
                    <div style="display:flex; flex-wrap:wrap; gap:8px 10px; align-items:center; font-size:15px; font-weight:800;">
                        <span style="background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; padding:4px 10px; border-radius:6px;">
                            SBD: <span style="color:#dc2626; font-weight:900;">${meta.sbd || '---'}</span>
                            ${tenHs ? `<span style="color:#0f172a;"> - ${tenHs}</span>` : ''}
                            ${lopHs ? `<span style="color:#1d4ed8;"> (${lopHs})</span>` : ''}
                        </span>
                        <span style="background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; padding:4px 10px; border-radius:6px;">
                            Mã đề: <span style="color:#0056b3; font-weight:900;">${meta.ma_de || '---'}</span>
                        </span>
                        <span style="background:#f0fdf4; color:#166534; border:1px solid #bbf7d0; padding:4px 10px; border-radius:6px;">
                            Đúng: <span style="color:#15803d; font-weight:900;">${meta.so_cau_dung ?? '-'}</span> câu
                        </span>
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:8px 10px; align-items:center; font-size:15px; font-weight:800;">
                        <span style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; padding:4px 10px; border-radius:6px;">
                            P1: <span style="color:#0284c7; font-size:16px; font-weight:900;">${fmtDiem(meta.diem_p1)}</span>
                        </span>
                        <span style="background:#f3e8ff; color:#6b21a8; border:1px solid #e9d5ff; padding:4px 10px; border-radius:6px;">
                            P2: <span style="color:#7c3aed; font-size:16px; font-weight:900;">${fmtDiem(meta.diem_p2)}</span>
                        </span>
                        <span style="background:#ccfbf1; color:#115e59; border:1px solid #99f6e4; padding:4px 10px; border-radius:6px;">
                            P3: <span style="color:#0f766e; font-size:16px; font-weight:900;">${fmtDiem(meta.diem_p3)}</span>
                        </span>
                        <span style="background:#fee2e2; color:#991b1b; border:1.5px solid #f87171; padding:4px 12px; border-radius:8px; font-size:16px;">
                            Tổng: <span style="color:#dc2626; font-size:22px; font-weight:900;">${fmtDiem(kq.tong_diem)}</span>
                        </span>
                    </div>
                </div>

                <div style="display:flex; gap:14px; flex-wrap:wrap; margin-bottom:14px;">
                    ${renderAnh('📄 Phiếu chụp gốc', gocRaw, gocView, '#0284c7')}
                    ${renderAnh('🧾 Phiếu chấm chi tiết', chamRaw, chamView, '#16a34a')}
                </div>

                ${chiTietHtml ? `
                    <div style="background:#fff; border:1px solid #cbd5e1; border-radius:8px; padding:12px 14px; font-size:13px; line-height:1.6; color:#1e293b;">
                        <div style="font-weight:800; color:#0f172a; margin-bottom:6px;">📋 CHI TIẾT TỪNG CÂU:</div>
                        ${chiTietHtml}
                    </div>
                ` : ''}
            </div>
        </div>
    `;

    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    document.body.appendChild(wrap);
};

window.ham_8a_omr_lay_ten_nv_tu_bang_lich_su = function (maNhiemVu = '', idKetQua = '') {
    try {
        const cleanText = (txt) => String(txt || '')
            .replace(/\s+/g, ' ')
            .replace(/Làm đề\s*\(Online\).*$/i, '')
            .replace(/^\[OMR\]\s*/i, '')
            .trim();

        const candidates = [
            idKetQua ? `[onclick*="${idKetQua}"]` : '',
            maNhiemVu ? `[onclick*="${maNhiemVu}"]` : ''
        ].filter(Boolean);

        for (const sel of candidates) {
            const btn = document.querySelector(sel);
            const tr = btn?.closest('tr');
            if (!tr) continue;
            const tdTen = tr.cells?.[1] || tr.querySelector('td:nth-child(2)');
            const lines = String(tdTen?.innerText || tdTen?.textContent || '')
                .split(/\r?\n/)
                .map(s => s.trim())
                .filter(Boolean);
            const rawLine = lines.find(s => !/Làm đề\s*\(Online\)/i.test(s) && !/Lần thứ/i.test(s)) || lines[0] || '';
            const val = cleanText(rawLine);
            if (val && !/^NV_OMR_/i.test(val) && !/^(mã\s*đề|đề)\s*[:#]?\s*[0-9a-z_-]+$/i.test(val)) {
                return val;
            }
        }

        const allRows = Array.from(document.querySelectorAll('tr'));
        for (const tr of allRows) {
            const txtTr = String(tr.innerText || '');
            if (!/\[OMR\]/i.test(txtTr)) continue;
            if (maNhiemVu && !txtTr.includes(maNhiemVu) && !/CHI TIẾT/i.test(txtTr)) continue;
            const tdTen = tr.cells?.[1] || tr.querySelector('td:nth-child(2)');
            const lineOmr = String(tdTen?.innerText || tdTen?.textContent || '')
                .split(/\r?\n/)
                .map(s => s.trim())
                .find(s => /^\[OMR\]/i.test(s));
            if (lineOmr) return cleanText(lineOmr);
        }
    } catch (_) { }
    return '';
};
// 👇 ĐẶT ĐẾN ĐÂY