// ==============================================================================
// KHỐI 26: GIAO DIỆN CAMERA VÀ LÕI QUÉT OMR THEO PHƯƠNG PHÁP HOMOGRAPHY TỐI ƯU
// Chuyển đổi từ hệ thống tham khảo (APP-CODE-TONGHOP)
// ==============================================================================

window.OMR_CameraFacing = 'environment';
window.OMR_CameraStream = null;



// ==============================================================================
// KHỐI 26.1: GIAO DIỆN CHẤM BÀI CAMERA (HỖ TRỢ CHỌN NHIỀU ẢNH & DUYỆT PHIẾU)
// ==============================================================================
// window.ham_26_1_mo_giao_dien_cham_camera = function () {
//     const vungLamViec = document.getElementById('vung-lam-viec-chi-tiet');
//     if (!vungLamViec) return;

//     // Lấy dữ liệu nhiệm vụ hiện tại (đã nạp từ Khối 24)
//     let task = window.OMR_CurrentTask;

//     vungLamViec.innerHTML = `
//         <div style="padding: 10px; animation: fadeIn 0.3s; max-width: 100%; overflow-x: hidden;">
//             <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #fd7e14; padding-bottom: 12px; margin-bottom: 15px;">
//                 <h3 style="color: #d35400; margin: 0; font-size: 18px;">📸 CHẤM OMR: ${task.ten_nhiem_vu}</h3>
//                 <button onclick="window.ham_26_2_dong_camera(); window.ham_24_3_mo_giao_dien_nhap_dap_an('${task.ma_nhiem_vu}')" style="padding: 6px 12px; background: #6c757d; color: white; border: none; border-radius: 4px; font-weight:bold; font-size:12px;">⬅️ Quay lại Cấu hình</button>
//             </div>

//             <!-- BỐ CỤC CHIA ĐÔI MẶC ĐỊNH 7:3 CÓ THANH KÉO GIÃN RANH GIỚI Ở GIỮA -->
//             <div id="omr_split_wrapper" style="display: flex; align-items: flex-start; width: 100%; gap: 0;">
                
//                 <!-- BÊN TRÁI (70%): CAMERA VÀ HÌNH ẢNH PHIẾU -->
//                 <div id="omr_left_pane" style="flex: 0 0 50%; min-width: 260px; max-width: 85%; background: #212529; border-radius: 8px; overflow: hidden; position: relative; display: flex; flex-direction: column; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
//                     <!-- THANH TRẠNG THÁI NẰM NGOÀI VÙNG HIỂN THỊ PHIẾU -->
//                     <div style="background: #181b1e; padding: 7px 12px; display: flex; justify-content: center; align-items: center; border-bottom: 1px solid #343a40;">
//                         <div id="omr_camera_status" style="background: #6c757d; color: white; padding: 4px 14px; border-radius: 20px; font-weight: bold; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;">⏳ Đang khởi động...</div>
//                     </div>

//                     <div style="position: relative; width: 100%; aspect-ratio: 3/4; background: #000; display: flex; justify-content: center; align-items: center; overflow: hidden;" id="omr_camera_container">
//                         <video id="omr_video_stream" autoplay playsinline style="position: absolute; width: 100%; height: 100%; object-fit: contain; z-index: 1;"></video>
                        
//                         <!-- Khung dẫn hướng -->
//                         <div id="camera_guide" style="position: absolute; width: 85%; height: 85%; border: 2px solid rgba(34, 199, 184, 0.5); z-index: 2; pointer-events: none; display: flex; justify-content: space-between; flex-direction: column;">
//                             <div style="display: flex; justify-content: space-between; padding: 10px;">
//                                 <div style="width: 20px; height: 20px; border-top: 3px solid #22c7b8; border-left: 3px solid #22c7b8;"></div>
//                                 <div style="width: 20px; height: 20px; border-top: 3px solid #22c7b8; border-right: 3px solid #22c7b8;"></div>
//                             </div>
//                             <div style="display: flex; justify-content: space-between; padding: 10px;">
//                                 <div style="width: 20px; height: 20px; border-bottom: 3px solid #22c7b8; border-left: 3px solid #22c7b8;"></div>
//                                 <div style="width: 20px; height: 20px; border-bottom: 3px solid #22c7b8; border-right: 3px solid #22c7b8;"></div>
//                             </div>
//                         </div>

//                         <img id="omr_static_image" style="position: absolute; width: 100%; height: 100%; object-fit: contain; z-index: 3; display: none;">
//                         <canvas id="omr_canvas_debug" style="position: absolute; width: 100%; height: 100%; object-fit: contain; z-index: 4; pointer-events: none;"></canvas>
//                     </div>

//                     <!-- THANH DUYỆT DANH SÁCH PHIẾU ĐẶT NGAY TRÊN PHẦN NGƯỠNG ĐẬM & DIỆN TÍCH ĐẬM -->
//                     <div id="omr_batch_nav_bar" style="display: none; background: #1c2331; padding: 6px 10px; border-top: 1px solid #343a40; border-bottom: 1px solid #343a40; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;">
//                         <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap;">
//                             <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('first')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">⏮ Phiếu đầu</button>
//                             <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('prev')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">◀ Phiếu trước</button>
//                             <span id="omr_batch_counter" style="color: #00e5ff; font-weight: 800; font-size: 12px; padding: 0 6px;">Phiếu 0 / 0</span>
//                             <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('next')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">Phiếu sau ▶</button>
//                             <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('last')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">Phiếu cuối ⏭</button>
//                         </div>
//                         <button id="btn_cham_tat_ca" type="button" onclick="window.ham_26_10_9_cham_tat_ca_phieu()" style="padding: 4px 10px; background: #fd7e14; color: white; border: none; border-radius: 4px; font-weight: 800; font-size: 12px; cursor: pointer;">⚡ Chấm 1 lượt</button>
//                     </div>

//                     <!-- THANH KÉO TÙY CHỈNH ĐỘ ĐẬM & DIỆN TÍCH TÔ (DÙNG CHUNG CẢ 3 PHẦN) -->
//                     <div style="background: #2b3035; padding: 7px 12px; display: flex; gap: 12px; align-items: center; border-top: 1px solid #495057; color: #f8f9fa; font-size: 12px;">
//                         <div style="flex: 1; display: flex; flex-direction: column; gap: 2px;">
//                             <div style="display: flex; justify-content: space-between; font-weight: 700;">
//                                 <span>✏️ Ngưỡng đậm:</span>
//                                 <span id="omr_val_darkness" style="color: #00e5ff;">0.13</span>
//                             </div>
//                             <input type="range" id="omr_slider_darkness" min="0.05" max="0.45" step="0.01" value="0.13" style="width: 100%; cursor: pointer; accent-color: #00e5ff;">
//                         </div>
//                         <div style="flex: 1; display: flex; flex-direction: column; gap: 2px;">
//                             <div style="display: flex; justify-content: space-between; font-weight: 700;">
//                                 <span>📐 Tỷ lệ diện tích đậm:</span>
//                                 <span id="omr_val_area" style="color: #00ff00;">0.26</span>
//                             </div>
//                             <input type="range" id="omr_slider_area" min="0.10" max="0.60" step="0.01" value="0.26" style="width: 100%; cursor: pointer; accent-color: #00ff00;">
//                         </div>
//                     </div>
                    
//                     <!-- TOOLBAR ĐIỀU KHIỂN -->
//                     <div style="background: #343a40; padding: 8px 10px; display: flex; gap: 6px; flex-wrap: wrap; justify-content: space-between; border-top: 1px solid #495057;">
//                         <button onclick="window.ham_26_2_khoi_dong_camera()" style="flex: 1; min-width: 90px; padding: 7px 8px; background: #007bff; color: white; border: none; border-radius: 4px; font-weight: bold; font-size:12px; cursor: pointer;">🎥 Mở Camera</button>
//                         <button onclick="window.ham_26_2_doi_camera()" style="padding: 7px 10px; background: #6c757d; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer;"><i class="fas fa-sync"></i></button>
                        
//                         <label style="flex: 1; min-width: 85px; padding: 7px 8px; background: #17a2b8; color: white; border: none; border-radius: 4px; font-weight: bold; font-size:12px; text-align:center; margin:0; cursor:pointer;">
//                             🖼️ Tải Ảnh
//                             <input type="file" accept="image/*" style="display:none;" onchange="window.ham_26_3_xu_ly_anh_upload(this)">
//                         </label>

//                         <label style="flex: 1; min-width: 105px; padding: 7px 8px; background: #0d6efd; color: white; border: none; border-radius: 4px; font-weight: bold; font-size:12px; text-align:center; margin:0; cursor:pointer;">
//                             🗂️ Chọn nhiều ảnh
//                             <input type="file" accept="image/*" multiple style="display:none;" onchange="window.ham_26_10_6_nap_nhieu_anh(this)">
//                         </label>

//                         <button id="btn_do_4_goc" onclick="window.ham_26_7_bat_dau_do_4_goc()" style="padding: 7px 10px; background: #ff9800; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">🎯 Tọa độ 4 góc</button>
//                         <button id="btn_che_do_to_o" onclick="window.ham_26_9_3_bat_tat_che_do_to()" style="padding: 7px 10px; background: #6f42c1; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">✏️ Tô / Xóa tô</button>
//                         <button id="btn_loai_o_bat_nham" onclick="window.ham_26_9_4_bat_tat_che_do_loai_o()" title="Bấm vào ô HS đã tô để loại bỏ, tránh bắt nhầm" style="padding: 7px 10px; background: #495057; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">🚫 Loại ô tô</button>

//                     </div>

//                     <!-- THANH XÁC NHẬN LƯU CẬP NHẬT TÔ MỚI -->
//                     <div id="omr_confirm_edit_bar" style="display: none; background: #fff3cd; color: #664d03; padding: 8px 12px; border-top: 1px solid #ffecb5; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
//                         <span id="omr_confirm_edit_msg" style="font-size: 12px; font-weight: 700;">✏️ Đã chỉnh sửa tô trên phiếu. Lưu cập nhật tô mới?</span>
//                         <div style="display: flex; gap: 6px;">
//                             <button onclick="window.ham_26_9_9_luu_cap_nhat_to()" style="padding: 5px 10px; background: #198754; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">💾 Lưu cập nhật</button>
//                             <button onclick="window.ham_26_9_10_huy_cap_nhat_to()" style="padding: 5px 10px; background: #dc3545; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">↩️ Hoàn tác</button>
//                         </div>
//                     </div>
                    
//                     <div style="background: #212529; padding: 8px; text-align: center;">
//                         <button id="btn_chup_ngay" onclick="window.ham_26_4_chup_anh_tu_video()" style="padding: 10px 28px; background: #28a745; color: white; border: none; border-radius: 30px; font-weight: 900; font-size:15px; cursor: pointer; box-shadow: 0 4px 10px rgba(40,167,69,0.4); display: none;">
//                             📸 CHỤP PHIẾU
//                         </button>
//                     </div>
//                 </div>

//                 <!-- THANH RANH GIỚI KÉO GIÃN GIỮA 2 PHẦN -->
//                 <div id="omr_split_resizer" title="Kéo trái/phải để thay đổi kích thước 2 khung" style="flex: 0 0 14px; align-self: stretch; cursor: col-resize; display: flex; align-items: center; justify-content: center; user-select: none; touch-action: none;">
//                     <div style="width: 4px; height: 56px; border-radius: 4px; background: #adb5bd; transition: background 0.15s;"></div>
//                 </div>

//                 <!-- BÊN PHẢI (30%): KẾT QUẢ ĐỌC THÔ VÀ TÍNH ĐIỂM -->
//                 <div id="omr_right_pane" style="flex: 1 1 0%; min-width: 220px; display: flex; flex-direction: column; gap: 15px;">
//                     <div style="background: #fff; padding: 18px; border-radius: 8px; border: 1px solid #17a2b8; box-shadow: 0 4px 6px rgba(23,162,184,0.1);">
//                         <h4 style="margin: 0 0 12px 0; color: #17a2b8; border-bottom: 1px dashed #17a2b8; padding-bottom: 8px;">📊 KẾT QUẢ NHẬN DẠNG</h4>
                        
                        
                        
//                         <!-- Dữ liệu thô đọc được -->
//                         <div style="font-size: 11px; font-weight: bold; color: #6c757d; margin-bottom: 5px;">KẾT QUẢ ĐỌC THÔ (ABCD / ĐS / TLN):</div>
//                         <textarea id="kq_tho_p1" rows="2" style="width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 15px; font-weight: 600; letter-spacing: 0.3px; border: 1px solid #ccc; border-radius: 4px; padding: 6px; box-sizing: border-box; margin-bottom: 5px;" placeholder="P1..."></textarea>
//                         <textarea id="kq_tho_p2" rows="2" style="width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 15px; font-weight: 600; letter-spacing: 0.3px; border: 1px solid #ccc; border-radius: 4px; padding: 6px; box-sizing: border-box; margin-bottom: 5px;" placeholder="P2..."></textarea>
//                         <textarea id="kq_tho_p3" rows="2" style="width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 15px; font-weight: 600; letter-spacing: 0.3px; border: 1px solid #ccc; border-radius: 4px; padding: 6px; box-sizing: border-box;" placeholder="P3..."></textarea>
                        
//                         <button onclick="window.ham_26_6_cham_diem()" style="margin-top: 10px; width: 100%; padding: 10px; background: #fd7e14; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">
//                             ⚖️ TÍNH ĐIỂM
//                         </button>

//                         <!-- Chi tiết chấm từng câu & tổng từng phần -->
//                         <div id="kq_chi_tiet_cham" style="margin-top: 12px; padding: 12px; background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 8px; max-height: 300px; overflow-y: auto; font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; line-height: 1.55; display: none;"></div>

//                         <div style="display: flex; gap: 10px; margin-bottom: 12px;">
//                             <div style="flex: 1;">
//                                 <span style="font-size: 11px; font-weight:bold; color: #6c757d;">SỐ BÁO DANH:</span>
//                                 <input type="text" id="kq_sbd" style="width: 100%; padding: 8px; font-size: 18px; font-weight: 900; color: #dc3545; border: 2px solid #ffb3ba; border-radius: 6px; text-align: center; outline:none; background:#fff0f1; box-sizing: border-box;" placeholder="---">
//                             </div>
//                             <div style="flex: 1;">
//                                 <span style="font-size: 11px; font-weight:bold; color: #6c757d;">MÃ ĐỀ:</span>
//                                 <input type="text" id="kq_made" style="width: 100%; padding: 8px; font-size: 18px; font-weight: 900; color: #0056b3; border: 2px solid #b8daff; border-radius: 6px; text-align: center; outline:none; background:#f8fbff; box-sizing: border-box;" placeholder="---">
//                             </div>
//                         </div>



//                         <div id="kq_khoi_ten_hs" style="margin-bottom: 12px; padding: 8px 10px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px;">
//     <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px;">
//         <span style="font-size: 11px; font-weight: bold; color: #6c757d;">HỌ TÊN (DÒ THEO SBD):</span>
//         <span id="kq_ten_hs_sbd" style="font-size: 13px; font-weight: 800; color: #0f172a;">---</span>
//     </div>
//     <div style="font-size: 11px; font-weight: bold; color: #6c757d; margin-bottom: 4px;">ẢNH VÙNG GHI TÊN TRÊN PHIẾU:</div>
//     <div style="background: #fff; border: 1px dashed #94a3b8; border-radius: 4px; padding: 4px; min-height: 36px; display: flex; align-items: center; justify-content: center;">
//         <img id="kq_anh_ten_hs" alt="Ảnh tên học sinh" style="display: none; max-width: 100%; max-height: 64px; object-fit: contain;">
//         <span id="kq_anh_ten_hs_empty" style="font-size: 11px; color: #94a3b8;">Chưa có ảnh cắt</span>
//     </div>
// </div>


//                         <div style="margin-top: 12px;">
//                             <span style="font-size: 11px; font-weight:bold; color: #6c757d;">TỔNG ĐIỂM:</span>
//                             <div id="kq_tong_diem" style="font-size: 42px; font-weight: 900; color: #28a745; text-align: center; line-height: 1; padding: 10px; background: #e8f5e9; border-radius: 8px; border: 2px solid #c8e6c9;">
//                                 -.-
//                             </div>
//                         </div>

//                     </div>

//                     <button id="btn_luu_ket_qua" disabled style="padding: 14px; background: #28a745; color: white; border: none; border-radius: 8px; font-weight: 900; font-size: 16px; cursor: pointer; opacity: 0.5;">
//                         💾 LƯU VÀO CSDL
//                     </button>

//                     <div style="display: flex; gap: 6px; flex-wrap: wrap;">
//                         <button type="button" onclick="window.ham_26_10_10_luu_anh_phieu_da_cham_hien_tai()" style="flex: 1; min-width: 120px; padding: 9px 10px; background: #0d6efd; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
//                             🖼️ Lưu 1 ảnh chấm
//                         </button>
//                         <button type="button" onclick="window.ham_26_10_11_tai_tat_ca_anh_da_cham()" style="flex: 1; min-width: 120px; padding: 9px 10px; background: #0284c7; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
//                             🗂️ Tải tất cả ảnh chấm
//                         </button>
//                         <button type="button" onclick="window.ham_26_10_13_xuat_excel_zipgrade()" style="width: 100%; padding: 10px 12px; background: #15803d; color: white; border: none; border-radius: 6px; font-weight: 800; font-size: 13px; cursor: pointer;">
//                             📊 XUẤT EXCEL (2 SHEET)
//                         </button>
//                     </div>
//                 </div>
//             </div>
            
//             <div id="omr_scan_logs" style="width: 100%; height: 150px; background: #1e1e1e; color: #00ff00; font-family: monospace; font-size: 12px; padding: 10px; margin-top: 15px; overflow-y: auto; border-radius: 4px; border-top: 3px solid #6f42c1;"></div>
//         </div>
//     `;

//     window.ham_26_8_3_thiet_lap_zoom_anh();
//     if (typeof window.ham_26_9_11_thiet_lap_to_truc_tiep === 'function') {
//         window.ham_26_9_11_thiet_lap_to_truc_tiep();
//     }

//     const ganTuDongTinhDiemKhiSuaTho = () => {
//         let timer = null;
//         const kichHoat = () => {
//             clearTimeout(timer);
//             timer = setTimeout(() => {
//                 if (typeof window.ham_26_6_cham_diem === 'function') {
//                     window.ham_26_6_cham_diem({ silentNoKey: true });
//                 }
//             }, 150);
//         };

//         ['kq_tho_p1', 'kq_tho_p2', 'kq_tho_p3'].forEach((id) => {
//             const el = document.getElementById(id);
//             if (el && el.dataset.autoScoreBound !== '1') {
//                 el.dataset.autoScoreBound = '1';
//                 el.addEventListener('input', kichHoat);
//                 el.addEventListener('change', kichHoat);
//             }
//         });
//     };

//     ganTuDongTinhDiemKhiSuaTho();

//     window.OMR_PenConfig = window.OMR_PenConfig || {
//         darknessThresh: 0.13,
//         areaRatioThresh: 0.26
//     };

//     const ganThanhKeoButChi = () => {
//         const sDark = document.getElementById('omr_slider_darkness');
//         const sArea = document.getElementById('omr_slider_area');
//         const vDark = document.getElementById('omr_val_darkness');
//         const vArea = document.getElementById('omr_val_area');

//         if (!sDark || !sArea) return;
//         sDark.value = String(window.OMR_PenConfig.darknessThresh);
//         sArea.value = String(window.OMR_PenConfig.areaRatioThresh);
//         if (vDark) vDark.innerText = Number(sDark.value).toFixed(2);
//         if (vArea) vArea.innerText = Number(sArea.value).toFixed(2);

//         let rescanTimer = null;
//         const capNhatNguong = () => {
//             window.OMR_PenConfig = {
//                 darknessThresh: parseFloat(sDark.value) || 0.13,
//                 areaRatioThresh: parseFloat(sArea.value) || 0.26
//             };
//             if (vDark) vDark.innerText = window.OMR_PenConfig.darknessThresh.toFixed(2);
//             if (vArea) vArea.innerText = window.OMR_PenConfig.areaRatioThresh.toFixed(2);

//             clearTimeout(rescanTimer);
//             rescanTimer = setTimeout(() => {
//                 const imgEl = document.getElementById('omr_static_image');
//                 if (imgEl && imgEl.style.display !== 'none' && imgEl.naturalWidth > 0 && typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
//                     window.ham_26_5_loi_nhan_dien_homography(imgEl);
//                 }
//             }, 180);
//         };

//         sDark.addEventListener('input', capNhatNguong);
//         sArea.addEventListener('input', capNhatNguong);
//     };
//     ganThanhKeoButChi();

//     const thietLapKeoRanhGioi = () => {
//         const wrapper = document.getElementById('omr_split_wrapper');
//         const leftPane = document.getElementById('omr_left_pane');
//         const resizer = document.getElementById('omr_split_resizer');
//         if (!wrapper || !leftPane || !resizer) return;

//         const capNhatResponsive = () => {
//             if (window.innerWidth < 768) {
//                 wrapper.style.flexDirection = 'column';
//                 leftPane.style.flex = '1 1 auto';
//                 leftPane.style.width = '100%';
//                 leftPane.style.maxWidth = '100%';
//                 resizer.style.display = 'none';
//             } else {
//                 wrapper.style.flexDirection = 'row';
//                 if (!leftPane.dataset.customWidth) {
//                     leftPane.style.flex = '0 0 70%';
//                 }
//                 leftPane.style.maxWidth = '85%';
//                 resizer.style.display = 'flex';
//             }
//         };
//         capNhatResponsive();
//         window.addEventListener('resize', capNhatResponsive);

//         const bar = resizer.firstElementChild;
//         let isResizing = false;

//         resizer.addEventListener('pointerenter', () => {
//             if (bar) bar.style.background = '#0d6efd';
//         });
//         resizer.addEventListener('pointerleave', () => {
//             if (!isResizing && bar) bar.style.background = '#adb5bd';
//         });

//         resizer.addEventListener('pointerdown', (e) => {
//             e.preventDefault();
//             isResizing = true;
//             document.body.style.cursor = 'col-resize';
//             document.body.style.userSelect = 'none';
//             if (bar) bar.style.background = '#0d6efd';
//         });

//         window.addEventListener('pointermove', (e) => {
//             if (!isResizing) return;
//             const rect = wrapper.getBoundingClientRect();
//             if (!rect.width) return;

//             const offsetX = e.clientX - rect.left;
//             const minLeft = 240;
//             const maxLeft = Math.max(minLeft, rect.width - 220);
//             const clampedPx = Math.max(minLeft, Math.min(maxLeft, offsetX));
//             const pct = (clampedPx / rect.width) * 100;

//             leftPane.dataset.customWidth = '1';
//             leftPane.style.flex = `0 0 ${pct.toFixed(2)}%`;
//         });

//         const stopResize = () => {
//             if (!isResizing) return;
//             isResizing = false;
//             document.body.style.cursor = '';
//             document.body.style.userSelect = '';
//             if (bar) bar.style.background = '#adb5bd';
//         };

//         window.addEventListener('pointerup', stopResize);
//         window.addEventListener('pointercancel', stopResize);
//     };
//     thietLapKeoRanhGioi();

//     if (typeof window.ham_26_10_5_cap_nhat_thanh_dieu_huong === 'function') {
//         window.ham_26_10_5_cap_nhat_thanh_dieu_huong();
//     }

//     // Khởi động Camera ngay khi mở giao diện
//     window.ham_26_2_khoi_dong_camera();
// };



window.ham_26_1_mo_giao_dien_cham_camera = function () {
    const vungLamViec = document.getElementById('vung-lam-viec-chi-tiet');
    if (!vungLamViec) return;

    // Lấy dữ liệu nhiệm vụ hiện tại (đã nạp từ Khối 24)
    let task = window.OMR_CurrentTask;

    vungLamViec.innerHTML = `
        <div style="padding: 10px; animation: fadeIn 0.3s; max-width: 100%; overflow-x: hidden;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #fd7e14; padding-bottom: 12px; margin-bottom: 15px;">
                <h3 style="color: #d35400; margin: 0; font-size: 18px;">📸 CHẤM OMR: ${task.ten_nhiem_vu}</h3>
                <button onclick="window.ham_26_2_dong_camera(); window.ham_24_3_mo_giao_dien_nhap_dap_an('${task.ma_nhiem_vu}')" style="padding: 6px 12px; background: #6c757d; color: white; border: none; border-radius: 4px; font-weight:bold; font-size:12px;">⬅️ Quay lại Cấu hình</button>
            </div>

            <!-- BỐ CỤC CHIA ĐÔI MẶC ĐỊNH 50:50 CÓ THANH KÉO GIÃN RANH GIỚI Ở GIỮA -->
            <div id="omr_split_wrapper" style="display: flex; align-items: flex-start; width: 100%; gap: 0;">
                
                <!-- BÊN TRÁI (50%): CAMERA VÀ HÌNH ẢNH PHIẾU -->
                <div id="omr_left_pane" style="flex: 0 0 50%; min-width: 260px; max-width: 85%; background: #212529; border-radius: 8px; overflow: hidden; position: relative; display: flex; flex-direction: column; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
                    <!-- THANH TRẠNG THÁI NẰM NGOÀI VÙNG HIỂN THỊ PHIẾU -->
                    <div style="background: #181b1e; padding: 7px 12px; display: flex; justify-content: center; align-items: center; border-bottom: 1px solid #343a40;">
                        <div id="omr_camera_status" style="background: #6c757d; color: white; padding: 4px 14px; border-radius: 20px; font-weight: bold; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;">⏳ Đang khởi động...</div>
                    </div>

                    <div style="position: relative; width: 100%; aspect-ratio: 3/4; background: #000; display: flex; justify-content: center; align-items: center; overflow: hidden;" id="omr_camera_container">
                        <video id="omr_video_stream" autoplay playsinline style="position: absolute; width: 100%; height: 100%; object-fit: contain; z-index: 1;"></video>
                        
                        <!-- Khung dẫn hướng -->
                        <div id="camera_guide" style="position: absolute; width: 85%; height: 85%; border: 2px solid rgba(34, 199, 184, 0.5); z-index: 2; pointer-events: none; display: flex; justify-content: space-between; flex-direction: column;">
                            <div style="display: flex; justify-content: space-between; padding: 10px;">
                                <div style="width: 20px; height: 20px; border-top: 3px solid #22c7b8; border-left: 3px solid #22c7b8;"></div>
                                <div style="width: 20px; height: 20px; border-top: 3px solid #22c7b8; border-right: 3px solid #22c7b8;"></div>
                            </div>
                            <div style="display: flex; justify-content: space-between; padding: 10px;">
                                <div style="width: 20px; height: 20px; border-bottom: 3px solid #22c7b8; border-left: 3px solid #22c7b8;"></div>
                                <div style="width: 20px; height: 20px; border-bottom: 3px solid #22c7b8; border-right: 3px solid #22c7b8;"></div>
                            </div>
                        </div>

                        <img id="omr_static_image" style="position: absolute; width: 100%; height: 100%; object-fit: contain; z-index: 3; display: none;">
                        <canvas id="omr_canvas_debug" style="position: absolute; width: 100%; height: 100%; object-fit: contain; z-index: 4; pointer-events: none;"></canvas>
                    </div>

                    <!-- THANH DUYỆT DANH SÁCH PHIẾU ĐẶT NGAY TRÊN PHẦN NGƯỠNG ĐẬM & DIỆN TÍCH ĐẬM -->
                    <div id="omr_batch_nav_bar" style="display: none; background: #1c2331; padding: 6px 10px; border-top: 1px solid #343a40; border-bottom: 1px solid #343a40; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;">
                        <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap;">
                            <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('first')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">⏮ Phiếu đầu</button>
                            <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('prev')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">◀ Phiếu trước</button>
                            <span id="omr_batch_counter" style="color: #00e5ff; font-weight: 800; font-size: 12px; padding: 0 6px;">Phiếu 0 / 0</span>
                            <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('next')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">Phiếu sau ▶</button>
                            <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('last')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">Phiếu cuối ⏭</button>
                        </div>
                        <button id="btn_cham_tat_ca" type="button" onclick="window.ham_26_10_9_cham_tat_ca_phieu()" style="padding: 4px 10px; background: #fd7e14; color: white; border: none; border-radius: 4px; font-weight: 800; font-size: 12px; cursor: pointer;">⚡ Chấm 1 lượt</button>
                    </div>

                    <!-- THANH KÉO TÙY CHỈNH ĐỘ ĐẬM & DIỆN TÍCH TÔ (DÙNG CHUNG CẢ 3 PHẦN) -->
                    <div style="background: #2b3035; padding: 7px 12px; display: flex; gap: 12px; align-items: center; border-top: 1px solid #495057; color: #f8f9fa; font-size: 12px;">
                        <div style="flex: 1; display: flex; flex-direction: column; gap: 2px;">
                            <div style="display: flex; justify-content: space-between; font-weight: 700;">
                                <span>✏️ Ngưỡng đậm:</span>
                                <span id="omr_val_darkness" style="color: #00e5ff;">0.13</span>
                            </div>
                            <input type="range" id="omr_slider_darkness" min="0.05" max="0.45" step="0.01" value="0.13" style="width: 100%; cursor: pointer; accent-color: #00e5ff;">
                        </div>
                        <div style="flex: 1; display: flex; flex-direction: column; gap: 2px;">
                            <div style="display: flex; justify-content: space-between; font-weight: 700;">
                                <span>📐 Tỷ lệ diện tích đậm:</span>
                                <span id="omr_val_area" style="color: #00ff00;">0.26</span>
                            </div>
                            <input type="range" id="omr_slider_area" min="0.10" max="0.60" step="0.01" value="0.26" style="width: 100%; cursor: pointer; accent-color: #00ff00;">
                        </div>
                    </div>
                    
                    <!-- TOOLBAR ĐIỀU KHIỂN -->
                    <div style="background: #343a40; padding: 8px 10px; display: flex; gap: 6px; flex-wrap: wrap; justify-content: space-between; border-top: 1px solid #495057;">
                        <button onclick="window.ham_26_2_khoi_dong_camera()" style="flex: 1; min-width: 90px; padding: 7px 8px; background: #007bff; color: white; border: none; border-radius: 4px; font-weight: bold; font-size:12px; cursor: pointer;">🎥 Mở Camera</button>
                        <button onclick="window.ham_26_2_doi_camera()" style="padding: 7px 10px; background: #6c757d; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer;"><i class="fas fa-sync"></i></button>
                        
                        <label style="flex: 1; min-width: 85px; padding: 7px 8px; background: #17a2b8; color: white; border: none; border-radius: 4px; font-weight: bold; font-size:12px; text-align:center; margin:0; cursor:pointer;">
                            🖼️ Tải Ảnh
                            <input type="file" accept="image/*" style="display:none;" onchange="window.ham_26_3_xu_ly_anh_upload(this)">
                        </label>

                        <label style="flex: 1; min-width: 105px; padding: 7px 8px; background: #0d6efd; color: white; border: none; border-radius: 4px; font-weight: bold; font-size:12px; text-align:center; margin:0; cursor:pointer;">
                            🗂️ Chọn nhiều ảnh
                            <input type="file" accept="image/*" multiple style="display:none;" onchange="window.ham_26_10_6_nap_nhieu_anh(this)">
                        </label>

                        <button id="btn_do_4_goc" onclick="window.ham_26_7_bat_dau_do_4_goc()" style="padding: 7px 10px; background: #ff9800; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">🎯 Tọa độ 4 góc</button>
                        <button id="btn_che_do_to_o" onclick="window.ham_26_9_3_bat_tat_che_do_to()" style="padding: 7px 10px; background: #6f42c1; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">✏️ Tô / Xóa tô</button>
                        <button id="btn_loai_o_bat_nham" onclick="window.ham_26_9_4_bat_tat_che_do_loai_o()" title="Bấm vào ô HS đã tô để loại bỏ, tránh bắt nhầm" style="padding: 7px 10px; background: #495057; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">🚫 Loại ô tô</button>
                    </div>

                    <!-- THANH XÁC NHẬN LƯU CẬP NHẬT TÔ MỚI -->
                    <div id="omr_confirm_edit_bar" style="display: none; background: #fff3cd; color: #664d03; padding: 8px 12px; border-top: 1px solid #ffecb5; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                        <span id="omr_confirm_edit_msg" style="font-size: 12px; font-weight: 700;">✏️ Đã chỉnh sửa tô trên phiếu. Lưu cập nhật tô mới?</span>
                        <div style="display: flex; gap: 6px;">
                            <button onclick="window.ham_26_9_9_luu_cap_nhat_to()" style="padding: 5px 10px; background: #198754; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">💾 Lưu cập nhật</button>
                            <button onclick="window.ham_26_9_10_huy_cap_nhat_to()" style="padding: 5px 10px; background: #dc3545; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">↩️ Hoàn tác</button>
                        </div>
                    </div>
                    
                    <div style="background: #212529; padding: 8px; text-align: center;">
                        <button id="btn_chup_ngay" onclick="window.ham_26_4_chup_anh_tu_video()" style="padding: 10px 28px; background: #28a745; color: white; border: none; border-radius: 30px; font-weight: 900; font-size:15px; cursor: pointer; box-shadow: 0 4px 10px rgba(40,167,69,0.4); display: none;">
                            📸 CHỤP PHIẾU
                        </button>
                    </div>
                </div>

                <!-- THANH RANH GIỚI KÉO GIÃN GIỮA 2 PHẦN -->
                <div id="omr_split_resizer" title="Kéo trái/phải để thay đổi kích thước 2 khung" style="flex: 0 0 14px; align-self: stretch; cursor: col-resize; display: flex; align-items: center; justify-content: center; user-select: none; touch-action: none;">
                    <div style="width: 4px; height: 56px; border-radius: 4px; background: #adb5bd; transition: background 0.15s;"></div>
                </div>

                <!-- BÊN PHẢI (50%): KẾT QUẢ ĐỌC THÔ VÀ TÍNH ĐIỂM -->
                <div id="omr_right_pane" style="flex: 1 1 0%; min-width: 220px; display: flex; flex-direction: column; gap: 15px;">
                    <div style="background: #fff; padding: 18px; border-radius: 8px; border: 1px solid #17a2b8; box-shadow: 0 4px 6px rgba(23,162,184,0.1);">
                        <h4 style="margin: 0 0 12px 0; color: #17a2b8; border-bottom: 1px dashed #17a2b8; padding-bottom: 8px;">📊 KẾT QUẢ NHẬN DẠNG</h4>
                        
                        <!-- Dữ liệu thô đọc được -->
                        <div style="font-size: 11px; font-weight: bold; color: #6c757d; margin-bottom: 5px;">KẾT QUẢ ĐỌC THÔ (ABCD / ĐS / TLN):</div>
                        <textarea id="kq_tho_p1" rows="2" style="width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 15px; font-weight: 600; letter-spacing: 0.3px; border: 1px solid #ccc; border-radius: 4px; padding: 6px; box-sizing: border-box; margin-bottom: 5px;" placeholder="P1..."></textarea>
                        <textarea id="kq_tho_p2" rows="2" style="width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 15px; font-weight: 600; letter-spacing: 0.3px; border: 1px solid #ccc; border-radius: 4px; padding: 6px; box-sizing: border-box; margin-bottom: 5px;" placeholder="P2..."></textarea>
                        <textarea id="kq_tho_p3" rows="2" style="width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 15px; font-weight: 600; letter-spacing: 0.3px; border: 1px solid #ccc; border-radius: 4px; padding: 6px; box-sizing: border-box;" placeholder="P3..."></textarea>
                        
                        <button onclick="window.ham_26_6_cham_diem()" style="margin-top: 10px; width: 100%; padding: 10px; background: #fd7e14; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">
                            ⚖️ TÍNH ĐIỂM
                        </button>

                        <!-- Chi tiết chấm từng câu & tổng từng phần -->
                        <div id="kq_chi_tiet_cham" style="margin-top: 12px; padding: 12px; background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 8px; max-height: 300px; overflow-y: auto; font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; line-height: 1.55; display: none;"></div>

                        <div style="display: flex; gap: 10px; margin-bottom: 12px;">
                            <div style="flex: 1;">
                                <span style="font-size: 11px; font-weight:bold; color: #6c757d;">SỐ BÁO DANH:</span>
                                <input type="text" id="kq_sbd" style="width: 100%; padding: 8px; font-size: 18px; font-weight: 900; color: #dc3545; border: 2px solid #ffb3ba; border-radius: 6px; text-align: center; outline:none; background:#fff0f1; box-sizing: border-box;" placeholder="---">
                            </div>
                            <div style="flex: 1;">
                                <span style="font-size: 11px; font-weight:bold; color: #6c757d;">MÃ ĐỀ:</span>
                                <input type="text" id="kq_made" style="width: 100%; padding: 8px; font-size: 18px; font-weight: 900; color: #0056b3; border: 2px solid #b8daff; border-radius: 6px; text-align: center; outline:none; background:#f8fbff; box-sizing: border-box;" placeholder="---">
                            </div>
                        </div>

                        <div id="kq_khoi_ten_hs" style="margin-bottom: 12px; padding: 8px 10px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px;">
                            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px;">
                                <span style="font-size: 11px; font-weight: bold; color: #6c757d;">HỌ TÊN (DÒ THEO SBD):</span>
                                <span id="kq_ten_hs_sbd" style="font-size: 13px; font-weight: 800; color: #0f172a;">---</span>
                            </div>
                            <div style="font-size: 11px; font-weight: bold; color: #6c757d; margin-bottom: 4px;">ẢNH VÙNG GHI TÊN TRÊN PHIẾU:</div>
                            <div style="background: #fff; border: 1px dashed #94a3b8; border-radius: 4px; padding: 4px; min-height: 36px; display: flex; align-items: center; justify-content: center;">
                                <img id="kq_anh_ten_hs" alt="Ảnh tên học sinh" style="display: none; max-width: 100%; max-height: 64px; object-fit: contain;">
                                <span id="kq_anh_ten_hs_empty" style="font-size: 11px; color: #94a3b8;">Chưa có ảnh cắt</span>
                            </div>
                        </div>

                        <div style="margin-top: 12px;">
                            <span style="font-size: 11px; font-weight:bold; color: #6c757d;">TỔNG ĐIỂM:</span>
                            <div id="kq_tong_diem" style="font-size: 42px; font-weight: 900; color: #28a745; text-align: center; line-height: 1; padding: 10px; background: #e8f5e9; border-radius: 8px; border: 2px solid #c8e6c9;">
                                -.-
                            </div>
                        </div>
                    </div>

                    <button id="btn_luu_ket_qua" disabled style="padding: 14px; background: #28a745; color: white; border: none; border-radius: 8px; font-weight: 900; font-size: 16px; cursor: pointer; opacity: 0.5;">
                        💾 LƯU VÀO CSDL
                    </button>

                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                        <button type="button" onclick="window.ham_26_10_10_luu_anh_phieu_da_cham_hien_tai()" style="flex: 1; min-width: 120px; padding: 9px 10px; background: #0d6efd; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
                            🖼️ Lưu 1 ảnh chấm
                        </button>
                        <button type="button" onclick="window.ham_26_10_11_tai_tat_ca_anh_da_cham()" style="flex: 1; min-width: 120px; padding: 9px 10px; background: #0284c7; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
                            🗂️ Tải tất cả ảnh chấm
                        </button>
                        <button type="button" onclick="window.ham_26_10_16_xuat_excel_zipgrade()" style="width: 100%; padding: 10px 12px; background: #15803d; color: white; border: none; border-radius: 6px; font-weight: 800; font-size: 13px; cursor: pointer;">
                            📊 XUẤT EXCEL (2 SHEET)
                        </button>
                    </div>
                </div>
            </div>
            
            <div id="omr_scan_logs" style="width: 100%; height: 150px; background: #1e1e1e; color: #00ff00; font-family: monospace; font-size: 12px; padding: 10px; margin-top: 15px; overflow-y: auto; border-radius: 4px; border-top: 3px solid #6f42c1;"></div>
        </div>
    `;

    window.ham_26_8_3_thiet_lap_zoom_anh();
    if (typeof window.ham_26_9_11_thiet_lap_to_truc_tiep === 'function') {
        window.ham_26_9_11_thiet_lap_to_truc_tiep();
    }

    const ganTuDongTinhDiemKhiSuaTho = () => {
        let timer = null;
        const kichHoat = () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (typeof window.ham_26_6_cham_diem === 'function') {
                    window.ham_26_6_cham_diem({ silentNoKey: true });
                }
            }, 150);
        };

        ['kq_tho_p1', 'kq_tho_p2', 'kq_tho_p3'].forEach((id) => {
            const el = document.getElementById(id);
            if (el && el.dataset.autoScoreBound !== '1') {
                el.dataset.autoScoreBound = '1';
                el.addEventListener('input', kichHoat);
                el.addEventListener('change', kichHoat);
            }
        });
    };

    ganTuDongTinhDiemKhiSuaTho();

    window.OMR_PenConfig = window.OMR_PenConfig || {
        darknessThresh: 0.13,
        areaRatioThresh: 0.26
    };

    const ganThanhKeoButChi = () => {
        const sDark = document.getElementById('omr_slider_darkness');
        const sArea = document.getElementById('omr_slider_area');
        const vDark = document.getElementById('omr_val_darkness');
        const vArea = document.getElementById('omr_val_area');

        if (!sDark || !sArea) return;
        sDark.value = String(window.OMR_PenConfig.darknessThresh);
        sArea.value = String(window.OMR_PenConfig.areaRatioThresh);
        if (vDark) vDark.innerText = Number(sDark.value).toFixed(2);
        if (vArea) vArea.innerText = Number(sArea.value).toFixed(2);

        let rescanTimer = null;
        const capNhatNguong = () => {
            window.OMR_PenConfig = {
                darknessThresh: parseFloat(sDark.value) || 0.13,
                areaRatioThresh: parseFloat(sArea.value) || 0.26
            };
            if (vDark) vDark.innerText = window.OMR_PenConfig.darknessThresh.toFixed(2);
            if (vArea) vArea.innerText = window.OMR_PenConfig.areaRatioThresh.toFixed(2);

            clearTimeout(rescanTimer);
            rescanTimer = setTimeout(() => {
                const imgEl = document.getElementById('omr_static_image');
                if (imgEl && imgEl.style.display !== 'none' && imgEl.naturalWidth > 0 && typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
                    window.ham_26_5_loi_nhan_dien_homography(imgEl);
                }
            }, 180);
        };

        sDark.addEventListener('input', capNhatNguong);
        sArea.addEventListener('input', capNhatNguong);
    };
    ganThanhKeoButChi();

    const thietLapKeoRanhGioi = () => {
        const wrapper = document.getElementById('omr_split_wrapper');
        const leftPane = document.getElementById('omr_left_pane');
        const resizer = document.getElementById('omr_split_resizer');
        if (!wrapper || !leftPane || !resizer) return;

        const capNhatResponsive = () => {
            if (window.innerWidth < 768) {
                wrapper.style.flexDirection = 'column';
                leftPane.style.flex = '1 1 auto';
                leftPane.style.width = '100%';
                leftPane.style.maxWidth = '100%';
                resizer.style.display = 'none';
            } else {
                wrapper.style.flexDirection = 'row';
                if (!leftPane.dataset.customWidth) {
                    leftPane.style.flex = '0 0 50%';
                }
                leftPane.style.maxWidth = '85%';
                resizer.style.display = 'flex';
            }
        };
        capNhatResponsive();
        window.addEventListener('resize', capNhatResponsive);

        const bar = resizer.firstElementChild;
        let isResizing = false;

        resizer.addEventListener('pointerenter', () => {
            if (bar) bar.style.background = '#0d6efd';
        });
        resizer.addEventListener('pointerleave', () => {
            if (!isResizing && bar) bar.style.background = '#adb5bd';
        });

        resizer.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            isResizing = true;
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
            if (bar) bar.style.background = '#0d6efd';
        });

        window.addEventListener('pointermove', (e) => {
            if (!isResizing) return;
            const rect = wrapper.getBoundingClientRect();
            if (!rect.width) return;

            const offsetX = e.clientX - rect.left;
            const minLeft = 240;
            const maxLeft = Math.max(minLeft, rect.width - 220);
            const clampedPx = Math.max(minLeft, Math.min(maxLeft, offsetX));
            const pct = (clampedPx / rect.width) * 100;

            leftPane.dataset.customWidth = '1';
            leftPane.style.flex = `0 0 ${pct.toFixed(2)}%`;
        });

        const stopResize = () => {
            if (!isResizing) return;
            isResizing = false;
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            if (bar) bar.style.background = '#adb5bd';
        };

        window.addEventListener('pointerup', stopResize);
        window.addEventListener('pointercancel', stopResize);
    };
    thietLapKeoRanhGioi();

    if (typeof window.ham_26_10_5_cap_nhat_thanh_dieu_huong === 'function') {
        window.ham_26_10_5_cap_nhat_thanh_dieu_huong();
    }

    // Khởi động Camera ngay khi mở giao diện
    window.ham_26_2_khoi_dong_camera();
};







// ==============================================================================
// KHỐI 26.2: QUẢN LÝ THIẾT BỊ CAMERA
// ==============================================================================
window.ham_26_2_dong_camera = function () {
    if (window.OMR_CameraStream) {
        window.OMR_CameraStream.getTracks().forEach(track => track.stop());
        window.OMR_CameraStream = null;
    }
    let video = document.getElementById('omr_video_stream');
    if (video) video.srcObject = null;
    document.getElementById('btn_chup_ngay').style.display = 'none';
};

window.ham_26_2_khoi_dong_camera = async function () {
    window.ham_26_2_dong_camera();
    const video = document.getElementById('omr_video_stream');
    const status = document.getElementById('omr_camera_status');
    const btnChup = document.getElementById('btn_chup_ngay');

    // Ẩn ảnh tĩnh nếu đang mở
    document.getElementById('omr_static_image').style.display = 'none';
    document.getElementById('camera_guide').style.display = 'flex';
    video.style.display = 'block';

    // 👉 THÊM 2 DÒNG NÀY VÀO ĐÂY:
    // const debugCanvas = document.getElementById('omr_canvas_debug');
    // if (debugCanvas) debugCanvas.getContext('2d').clearRect(0, 0, debugCanvas.width, debugCanvas.height);


    const debugCanvas = document.getElementById('omr_canvas_debug');
    if (debugCanvas) debugCanvas.getContext('2d').clearRect(0, 0, debugCanvas.width, debugCanvas.height);

    if (typeof window.ham_26_8_2_reset_zoom === 'function') window.ham_26_8_2_reset_zoom();


    try {
        status.innerText = "⏳ Đang kết nối Camera...";
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: window.OMR_CameraFacing },
                width: { ideal: 1920 }, // Phân giải cao nhất có thể
                height: { ideal: 1080 }
            },
            audio: false
        });

        window.OMR_CameraStream = stream;
        video.srcObject = stream;

        video.onloadedmetadata = () => {
            video.play();
            status.innerText = "🟢 Camera sẵn sàng. Hãy căn 4 góc đen vào khung.";
            status.style.background = "#28a745";
            btnChup.style.display = 'inline-block';
        };
        

    } catch (err) {
        status.innerText = "🔴 Không kết nối được Camera.";
        status.style.background = "#dc3545";
    }
};

window.ham_26_2_doi_camera = function () {
    window.OMR_CameraFacing = window.OMR_CameraFacing === 'environment' ? 'user' : 'environment';
    window.ham_26_2_khoi_dong_camera();
};



window.ham_26_3_xu_ly_anh_upload = function (input) {
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];

    window.OMR_CurrentImageName = file.name.replace(/\.[^/.]+$/, '');



    input.value = "";

    window.ham_26_2_dong_camera();

    // Xóa toàn bộ thông tin quét / chấm điểm / bảng chi tiết của phiếu cũ
    ['kq_sbd', 'kq_made', 'kq_tho_p1', 'kq_tho_p2', 'kq_tho_p3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    const chiTietEl = document.getElementById('kq_chi_tiet_cham');
    if (chiTietEl) {
        chiTietEl.innerHTML = '';
        chiTietEl.style.display = 'none';
    }

    const tongDiemEl = document.getElementById('kq_tong_diem');
    if (tongDiemEl) {
        tongDiemEl.innerText = '-.-';
    }

    const btnLuu = document.getElementById('btn_luu_ket_qua');
    if (btnLuu) {
        btnLuu.disabled = true;
        btnLuu.style.opacity = '0.5';
        btnLuu.onclick = null;
    }

    const debugCanvas = document.getElementById('omr_canvas_debug');
    if (debugCanvas && debugCanvas.width && debugCanvas.height) {
        debugCanvas.getContext('2d').clearRect(0, 0, debugCanvas.width, debugCanvas.height);
    }

    window.OMR_Part3_Cells = [];


    window.OMR_ManualBubbleOverrides = {};
    window.OMR_SavedScanSnapshot = null;
    const editBar = document.getElementById('omr_confirm_edit_bar');
    if (editBar) editBar.style.display = 'none';




    const reader = new FileReader();
    reader.onload = function (e) {
        const imgEl = document.getElementById('omr_static_image');
        const videoEl = document.getElementById('omr_video_stream');
        const guideEl = document.getElementById('camera_guide');
        if (!imgEl) return;

        if (videoEl) videoEl.style.display = 'none';
        if (guideEl) guideEl.style.display = 'none';
        imgEl.style.display = 'block';





        if (typeof window.ham_26_8_2_reset_zoom === 'function') window.ham_26_8_2_reset_zoom();

        imgEl.onload = () => {
            requestAnimationFrame(() => {
                window.ham_26_5_loi_nhan_dien_homography(imgEl);
            });
        };
        imgEl.src = e.target.result;

        const keyImg = typeof window.ham_26_9_12_lay_khoa_anh_hien_tai === 'function'
            ? window.ham_26_9_12_lay_khoa_anh_hien_tai()
            : '';
        let savedPayload = keyImg ? window.OMR_SavedImageEdits?.[keyImg] : null;
        if (!savedPayload && keyImg) {
            try {
                const raw = localStorage.getItem(keyImg);
                if (raw) savedPayload = JSON.parse(raw);
            } catch (_) { }
        }
        if (savedPayload && typeof window.ham_26_9_13_ve_len_anh_phieu === 'function') {
            window.OMR_BubbleStates = savedPayload.bubbleStates || {};
            window.OMR_ManualBubbleOverrides = savedPayload.overrides || {};
            window.ham_26_9_13_ve_len_anh_phieu().then(() => {
                window.OMR_BubbleStates = {};
                window.OMR_ManualBubbleOverrides = {};
                if (typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
                    window.ham_26_5_loi_nhan_dien_homography(imgEl);
                }
            });
        }

    };
    reader.readAsDataURL(file);
};




window.ham_26_4_chup_anh_tu_video = function () {
    window.OMR_CurrentImageName = `phieu_chup_${Date.now()}`;


    const video = document.getElementById('omr_video_stream');
    if (!video.videoWidth) return;

    // Tạo canvas chụp nguyên khung hình video
    let canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    let ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Tắt camera, hiển thị ảnh tĩnh vừa chụp
    window.ham_26_2_dong_camera();

    // Xóa toàn bộ thông tin quét / chấm điểm / bảng chi tiết của phiếu cũ
    ['kq_sbd', 'kq_made', 'kq_tho_p1', 'kq_tho_p2', 'kq_tho_p3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    const chiTietEl = document.getElementById('kq_chi_tiet_cham');
    if (chiTietEl) {
        chiTietEl.innerHTML = '';
        chiTietEl.style.display = 'none';
    }

    const tongDiemEl = document.getElementById('kq_tong_diem');
    if (tongDiemEl) {
        tongDiemEl.innerText = '-.-';
    }

    const btnLuu = document.getElementById('btn_luu_ket_qua');
    if (btnLuu) {
        btnLuu.disabled = true;
        btnLuu.style.opacity = '0.5';
        btnLuu.onclick = null;
    }

    const debugCanvas = document.getElementById('omr_canvas_debug');
    if (debugCanvas && debugCanvas.width && debugCanvas.height) {
        debugCanvas.getContext('2d').clearRect(0, 0, debugCanvas.width, debugCanvas.height);
    }

    window.OMR_Part3_Cells = [];


    window.OMR_ManualBubbleOverrides = {};
    window.OMR_SavedScanSnapshot = null;
    const editBar = document.getElementById('omr_confirm_edit_bar');
    if (editBar) editBar.style.display = 'none';



    let imgEl = document.getElementById('omr_static_image');
    imgEl.src = canvas.toDataURL('image/jpeg', 0.95);
    imgEl.style.display = 'block';
    video.style.display = 'none';
    document.getElementById('camera_guide').style.display = 'none';


    if (typeof window.ham_26_8_2_reset_zoom === 'function') window.ham_26_8_2_reset_zoom();



    // Gọi Lõi nhận diện
    imgEl.onload = () => {
        window.ham_26_5_loi_nhan_dien_homography(imgEl);
    };
};


//     // Sau này thêm mẫu khác (vd: tnmaker40, phutho) chỉ cần copy block trên và đổi tọa độ
// };

window.OMR_TEMPLATES = {
    // 1. Mẫu chuẩn Bộ GD&ĐT 2025 (Đo chính xác từ file Phiếu TNTL 2025.pdf)
    bgd2025: {
        ten: "Mẫu chuẩn BGD 2025 (40-8-6)",
        refWidth: 1552,
        refHeight: 2254,
        // Tọa độ chính xác 4 mốc góc đen [TL, TR, BL, BR]
        anchors: [
            [96.7, 96.9],
            [1454.4, 96.9],
            [96.7, 2157.1],
            [1454.4, 2157.1]
        ],
        // Vùng dò tìm 4 mốc góc theo tỷ lệ ảnh [xMin, xMax, yMin, yMax]
        searchZones: [
            { name: "TL", zone: [0.01, 0.24, 0.01, 0.18] },
            { name: "TR", zone: [0.76, 0.99, 0.01, 0.18] },
            { name: "BL", zone: [0.01, 0.24, 0.82, 0.99] },
            { name: "BR", zone: [0.76, 0.99, 0.82, 0.99] }
        ],
        sbd: {
            // Vùng tô ô tròn (8 cột x 10 hàng 0-9)
            ToSBD: {
                box: [1046.1, 280.7, 1268.4, 708.2],
                xs: [1060.0, 1088.3, 1116.6, 1144.9, 1173.2, 1201.5, 1229.8, 1258.1],
                ys: [302.1, 344.5, 386.9, 429.3, 471.7, 514.1, 556.5, 598.9, 641.3, 683.7]
            },
            // Vùng ghi chữ/số SBD phía trên vùng tô
            GhiSBD: {
                box: [1046.1, 209.9, 1268.4, 280.7]
            }
        },
        // Mã đề thi gồm 4 cột (0-9) + tách GhiMaDe / ToMaDe
        maDe: {
            ToMaDe: {
                box: [1297.5, 280.7, 1412.7, 707.3],
                xs: [1311.9, 1340.7, 1369.5, 1398.3],
                ys: [302.1, 344.5, 386.9, 429.3, 471.7, 514.1, 556.5, 598.9, 641.3, 683.7]
            },
            GhiMaDe: {
                box: [1297.5, 211.7, 1412.7, 280.7]
            }
        },
        // Phần I: 40 câu (4 cột x 10 câu, mỗi câu A-B-C-D) - Tính từ 4 điểm thầy vừa đo
        part1: {
            box: [95.4, 759.3, 1454.5, 1229.8],
            maxQuestions: 40,
            perBlock: 10,
            colXs: [206.1, 262.6, 319.1, 375.6],
            blockOffsets: [0.0, 327.4, 654.8, 982.2],
            startY: 851.4,
            stepY: 37.0,
            labels: ['A', 'B', 'C', 'D']
        },
        // Phần II: 8 câu Đúng/Sai (4 cụm x 2 câu, mỗi câu 4 ý a,b,c,d, mỗi ý Đ/S)
        part2: {
            box: [95.4, 1230.3, 1454.5, 1532.4],
            questionXs: [
                [206.1, 262.6], [321.5, 378.0],
                [533.5, 590.0], [648.9, 705.4],
                [860.9, 917.4], [976.3, 1032.8],
                [1188.3, 1244.8], [1303.7, 1360.2]
            ],
            startY: 1364.0,
            stepY: 37.2,
            labels: ['Đ', 'S']
        },




        // Phần III: 6 câu Trả lời ngắn - giảm stepY còn 40.4 và giảm giãn cột còn 34.2
        part3: {
            box: [92.7, 1532.1, 1455.0, 2154.3],
            baseXs: [198.4, 407.5, 616.6, 825.7, 1034.8, 1243.9],
            colOffsets: [0.0, 34.2, 68.4, 102.6],
            minusY: 1640.7,
            commaY: 1680.2,
            startY: 1719.7,
            stepY: 40.4,
            commaCols: [1, 2]
        }
    }
};




// ==============================================================================
// HÀM CON 26.5a: TÍNH MA TRẬN INTEGRAL IMAGE (ĐỘ TỐI TÍCH LŨY)
// ==============================================================================
window.ham_26_5a_tinh_integral_image = function (px, width, height) {
    const stride = width + 1;
    const integral = new Float64Array((height + 1) * stride);
    for (let y = 0; y < height; y++) {
        let row = 0;
        for (let x = 0; x < width; x++) {
            const p = (y * width + x) * 4;
            row += 255 - (px[p] + px[p + 1] + px[p + 2]) / 3;
            integral[(y + 1) * stride + x + 1] = integral[y * stride + x + 1] + row;
        }
    }
    return { integral, stride };
};

// ==============================================================================
// HÀM CON 26.5b: TÌM 4 MỐC GÓC ĐEN THEO TƯƠNG PHẢN (LÕI ĐEN - VIỀN TRẮNG)
// ==============================================================================
window.ham_26_5b_tim_4_moc_goc = function (integralData, width, height, template, debugCtx, lineW, inLog) {
    const { integral, stride } = integralData;
    const sx = width / template.refWidth;
    const sy = height / template.refHeight;
    const scale = Math.max(0.3, Math.min(3, (sx + sy) / 2));

    const rectSum = (x0, y0, x1, y1) => {
        x0 = Math.max(0, Math.min(width, Math.round(x0)));
        y0 = Math.max(0, Math.min(height, Math.round(y0)));
        x1 = Math.max(0, Math.min(width, Math.round(x1)));
        y1 = Math.max(0, Math.min(height, Math.round(y1)));
        const area = Math.max(1, (x1 - x0) * (y1 - y0));
        const sum = integral[y1 * stride + x1] - integral[y0 * stride + x1] - integral[y1 * stride + x0] + integral[y0 * stride + x0];
        return { sum, area };
    };

    const sizes = [26, 34, 42, 52].map(v => Math.max(10, Math.round(v * scale)));
    const step = Math.max(2, Math.round(3 * scale));

    return template.searchZones.map(({ name, zone }) => {
        const [xMinF, xMaxF, yMinF, yMaxF] = zone;
        const xMin = Math.round(width * xMinF);
        const xMax = Math.round(width * xMaxF);
        const yMin = Math.round(height * yMinF);
        const yMax = Math.round(height * yMaxF);

        if (debugCtx) {
            debugCtx.save();
            debugCtx.strokeStyle = 'rgba(255, 193, 7, 0.9)';
            debugCtx.lineWidth = lineW;
            debugCtx.setLineDash([lineW * 3, lineW * 2]);
            debugCtx.strokeRect(xMin, yMin, xMax - xMin, yMax - yMin);
            debugCtx.restore();
        }

        let best = { score: 0, x: (xMin + xMax) / 2, y: (yMin + yMax) / 2, size: sizes[0] };
        for (const size of sizes) {
            const half = size / 2;
            const outerHalf = size * 1.1;
            for (let y = yMin + half; y <= yMax - half; y += step) {
                for (let x = xMin + half; x <= xMax - half; x += step) {
                    const inner = rectSum(x - half, y - half, x + half, y + half);
                    const outer = rectSum(x - outerHalf, y - outerHalf, x + outerHalf, y + outerHalf);
                    const innerMean = inner.sum / inner.area;
                    const ringMean = (outer.sum - inner.sum) / Math.max(1, outer.area - inner.area);
                    const contrast = innerMean - ringMean;
                    if (innerMean > 70 && contrast > best.score) {
                        best = { score: contrast, x, y, size };
                    }
                }
            }
        }

        if (best.score > 45) {
            inLog(`📍 Mốc ${name}: (${Math.round(best.x)}, ${Math.round(best.y)}) - Tương phản: ${Math.round(best.score)}`, "#00ff00");
            if (debugCtx) {
                debugCtx.save();
                debugCtx.strokeStyle = '#ff0000';
                debugCtx.lineWidth = lineW * 2;
                debugCtx.strokeRect(best.x - best.size / 2, best.y - best.size / 2, best.size, best.size);
                debugCtx.fillStyle = '#00ff00';
                debugCtx.beginPath();
                debugCtx.arc(best.x, best.y, lineW * 2, 0, Math.PI * 2);
                debugCtx.fill();
                debugCtx.restore();
            }
            return { x: best.x, y: best.y };
        }

        inLog(`❌ Không thấy mốc ${name} (Cao nhất: ${Math.round(best.score)})`, "#ff4444");
        return null;
    });
};

// ==============================================================================
// HÀM CON 26.5c: GIẢI MA TRẬN HOMOGRAPHY & TẠO HÀM ÁNH XẠ TỌA ĐỘ
// ==============================================================================
window.ham_26_5c_tao_ham_anh_xa_homography = function (baseAnchors, detectedCorners) {
    const a = [];
    baseAnchors.forEach(([x, y], i) => {
        const { x: u, y: v } = detectedCorners[i];
        a.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
        a.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    });

    for (let i = 0; i < 8; i++) {
        let best = i;
        for (let r = i + 1; r < 8; r++) if (Math.abs(a[r][i]) > Math.abs(a[best][i])) best = r;
        [a[i], a[best]] = [a[best], a[i]];
        const pivot = a[i][i];
        for (let j = i; j < 9; j++) a[i][j] /= pivot;
        for (let r = 0; r < 8; r++) {
            if (r !== i) {
                const f = a[r][i];
                for (let j = i; j < 9; j++) a[r][j] -= f * a[i][j];
            }
        }
    }

    const h = a.map(r => r[8]);
    return (x, y) => {
        const d = h[6] * x + h[7] * y + 1;
        return {
            x: (h[0] * x + h[1] * y + h[2]) / d,
            y: (h[3] * x + h[4] * y + h[5]) / d
        };
    };
};




window.ham_26_5d_tao_bo_cham_o_to = function (px, width, height, mapPoint, scale, debugCtx, inLog) {
    const luminance = (x, y) => {
        x = Math.max(0, Math.min(width - 1, Math.round(x)));
        y = Math.max(0, Math.min(height - 1, Math.round(y)));
        const p = (y * width + x) * 4;
        return (px[p] + px[p + 1] + px[p + 2]) / 3;
    };

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.26 };
    const darknessThresh = Number(penCfg.darknessThresh) || 0.13;
    const areaRatioThresh = Number(penCfg.areaRatioThresh) || 0.26;

    // const rScan = Math.max(5, Math.round(12 * scale));
    // const rOut = Math.max(9, Math.round(19 * scale));
    // const rBubble = Math.max(6, Math.round(14 * scale));



    const rScan = Math.max(7, Math.round(15 * scale));
    const rOut = Math.max(11, Math.round(22 * scale));
    const rBubble = window.OMR_BubbleRadius || Math.max(8, Math.round(16 * scale));

    if (typeof inLog === 'function') {
        inLog(
            `⭕ rBubble=${rBubble}px, rScan=${rScan}px | Ngưỡng đậm=${darknessThresh.toFixed(2)}, Diện tích đậm=${areaRatioThresh.toFixed(2)}`,
            "#00e5ff"
        );
    }

    return (x, y) => {
        const p = mapPoint(x, y);
        const samples = [];
        let sumRing = 0, cntRing = 0;

        for (let yy = -rOut; yy <= rOut; yy += 2) {
            for (let xx = -rOut; xx <= rOut; xx += 2) {
                const dist2 = xx * xx + yy * yy;
                const lum = luminance(p.x + xx, p.y + yy);
                if (dist2 <= rScan * rScan) {
                    samples.push(lum);
                } else if (dist2 <= rOut * rOut) {
                    sumRing += lum;
                    cntRing++;
                }
            }
        }

        const meanPaper = cntRing > 0 ? (sumRing / cntRing) : 240;
        const safePaper = Math.max(1, meanPaper);

        // Tính tỷ lệ diện tích vùng ô có độ đậm vượt ngưỡng darknessThresh (tránh bắt vạch kẻ mảnh / điểm đơn lẻ)
        let darkPixelCnt = 0;
        let sumDarkArea = 0;
        let sumAllScan = 0;

        for (let i = 0; i < samples.length; i++) {
            const lum = samples[i];
            sumAllScan += lum;
            const pixelDarkness = meanPaper > lum ? (meanPaper - lum) / safePaper : 0;
            if (pixelDarkness >= darknessThresh) {
                darkPixelCnt++;
                sumDarkArea += pixelDarkness;
            }
        }

        const totalSamples = Math.max(1, samples.length);
        const areaRatio = darkPixelCnt / totalSamples; // Tỷ lệ diện tích đậm của cả vùng ô (0..1)
        const avgDarkness = darkPixelCnt > 0
            ? (sumDarkArea / darkPixelCnt)
            : (meanPaper > (sumAllScan / totalSamples) ? (meanPaper - (sumAllScan / totalSamples)) / safePaper : 0);

        // Điểm tổng hợp kết hợp tỷ lệ diện tích đậm của vùng và độ đậm
        const areaScore = areaRatio * (0.5 + avgDarkness);
        const isMarked = (areaRatio >= areaRatioThresh) && (avgDarkness >= darknessThresh * 0.85);

        if (debugCtx) {
            debugCtx.save();
            debugCtx.beginPath();
            debugCtx.arc(p.x, p.y, rBubble, 0, Math.PI * 2);
            // Mặc định chỉ vẽ vòng tròn xanh dương định vị, không vẽ tròn xanh lá ở bước quét thô
            debugCtx.strokeStyle = 'rgba(0, 180, 255, 0.72)';
            debugCtx.lineWidth = Math.max(1.3, 1.2 * scale);
            debugCtx.stroke();
            debugCtx.restore();
        }
        return {
            score: areaScore,
            areaRatio,
            avgDarkness,
            isMarked
        };
    };
};











// ==============================================================================
// HÀM CON 26.5e: ĐỌC DỮ LIỆU SBD, MÃ ĐỀ, PHẦN I-II-III THEO CẤU HÌNH MẪU PHIẾU
// ==============================================================================
window.ham_26_5e_doc_du_lieu_theo_mau = function (template, scoreBubble, cauTruc, inLog) {
    const THRESH = 0.22;

    const pickChoice = (xs, y, labels) => {
        const values = xs.map(x => scoreBubble(x, y));
        const maxVal = Math.max(...values);
        return maxVal < THRESH ? '-' : labels[values.indexOf(maxVal)];
    };

    

    // A. SBD (gọi hàm riêng 26.5g) & Mã đề
    const student_no = window.ham_26_5g_doc_so_bao_danh(template.sbd, scoreBubble, inLog);
    const code = window.ham_26_5h_doc_ma_de(template.maDe, scoreBubble, inLog);
    

    // B. Phần I (gọi hàm riêng 26.5i)
    const part1 = window.ham_26_5i_doc_phan_1(template.part1, scoreBubble, cauTruc?.p1_so_cau, inLog);

    // C. Phần II (gọi hàm riêng 26.5j -> chuỗi "1._SĐS     2.ĐĐĐS...")
    const part2 = window.ham_26_5j_doc_phan_2(template.part2, scoreBubble, cauTruc?.p2_so_cau, inLog);

    // D. Phần III (gọi hàm riêng 26.5k -> chuỗi "1.12,5     2.-3...")
    const part3 = window.ham_26_5k_doc_phan_3(template.part3, scoreBubble, cauTruc?.p3_so_cau, inLog);

    return { student_no, code, part1, part2, part3 };
};







window.ham_26_5f_ve_khung_vung_quet = function (debugCtx, mapPoint, cfg, label, color, lineW, inLog) {
    if (!debugCtx || !cfg) return;

    let x0, y0, x1, y1;
    if (Array.isArray(cfg.box) && cfg.box.length === 4) {
        [x0, y0, x1, y1] = cfg.box;
    } else if (cfg.xs?.length && cfg.ys?.length) {
        const padX = cfg.xs.length > 1 ? Math.abs(cfg.xs[1] - cfg.xs[0]) * 0.6 : 20;
        const padY = cfg.ys.length > 1 ? Math.abs(cfg.ys[1] - cfg.ys[0]) * 0.6 : 20;
        x0 = Math.min(...cfg.xs) - padX;
        x1 = Math.max(...cfg.xs) + padX;
        y0 = Math.min(...cfg.ys) - padY;
        y1 = Math.max(...cfg.ys) + padY;
    } else {
        if (typeof inLog === 'function') inLog(`⚠️ Không có tọa độ khung cho: ${label}`, "#ff9800");
        return;
    }

    const tl = mapPoint(x0, y0);
    const tr = mapPoint(x1, y0);
    const br = mapPoint(x1, y1);
    const bl = mapPoint(x0, y1);

    debugCtx.save();
    debugCtx.strokeStyle = color;
    debugCtx.lineWidth = Math.max(2, Math.round(lineW * 0.8));
    debugCtx.setLineDash([Math.max(6, lineW * 3), Math.max(4, lineW * 2)]);
    debugCtx.beginPath();
    debugCtx.moveTo(tl.x, tl.y);
    debugCtx.lineTo(tr.x, tr.y);
    debugCtx.lineTo(br.x, br.y);
    debugCtx.lineTo(bl.x, bl.y);
    debugCtx.closePath();
    debugCtx.stroke();
    debugCtx.setLineDash([]);

    const fontSize = Math.max(14, Math.min(28, Math.round(debugCtx.canvas.width / 85)));
    debugCtx.font = `bold ${fontSize}px monospace`;
    const textW = debugCtx.measureText(label).width;
    const boxX = Math.max(4, Math.min(tl.x, debugCtx.canvas.width - textW - 12));
    const boxY = Math.max(fontSize + 8, tl.y - 6);

    debugCtx.fillStyle = color;
    debugCtx.fillRect(boxX - 2, boxY - fontSize, textW + 8, fontSize + 6);
    debugCtx.fillStyle = '#ffffff';
    debugCtx.fillText(label, boxX + 2, boxY);
    debugCtx.restore();
};





window.ham_26_5g_doc_so_bao_danh = function (sbdCfg, scoreBubble, inLog) {
    const grid = sbdCfg?.ToSBD || sbdCfg;
    if (!grid || !grid.xs?.length || !grid.ys?.length) return '';

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.20, areaRatioThresh: 0.25 };
    const areaThresh = Number(penCfg.areaRatioThresh) || 0.25;
    const darkThresh = Number(penCfg.darknessThresh) || 0.20;

    const getVal = (x, y) => {
        const raw = scoreBubble(x, y);
        if (typeof raw === 'object' && raw !== null) {
            const marked = Boolean(raw.isMarked || ((raw.areaRatio || 0) >= areaThresh && (raw.avgDarkness || 0) >= darkThresh * 0.85));
            return {
                val: Number(raw.areaRatio ?? raw.score ?? 0) || 0,
                marked
            };
        }
        const v = Number(raw) || 0;
        return { val: v, marked: v >= areaThresh };
    };

    return grid.xs.map((x, colIdx) => {
        const scores = grid.ys.map((y, i) => ({
            digit: String(i),
            ...getVal(x, y)
        }));

        const sorted = [...scores].sort((a, b) => b.val - a.val);
        const best = sorted[0];
        const second = sorted[1];
        const median = sorted[Math.floor(sorted.length / 2)];

        const daTo = best.marked && ((best.val - second.val) >= 0.04 || !second.marked);
        const chon = daTo ? best.digit : '?';

        if (typeof inLog === 'function') {
            const mau = daTo ? '#00ff00' : '#ff9800';
            inLog(
                `   • SBD Cột ${colIdx + 1}: [${chon}] (Đậm nhất: ${best.digit}=${Number(best.val).toFixed(2)} | Nhì: ${second.digit}=${Number(second.val).toFixed(2)} | Nền: ${Number(median.val).toFixed(2)})`,
                mau
            );
        }

        return chon;
    }).join('');
};



// ==============================================================================
// HÀM CON 26.5h: ĐỌC MÃ ĐỀ 4 CỘT RIÊNG BIỆT (THEO TƯƠNG PHẢN ĐỘNG TỪNG CỘT)
// ==============================================================================
window.ham_26_5h_doc_ma_de = function (maDeCfg, scoreBubble, inLog) {
    const grid = maDeCfg?.ToMaDe || maDeCfg;
    if (!grid || !grid.xs?.length || !grid.ys?.length) return '';

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.20, areaRatioThresh: 0.25 };
    const areaThresh = Number(penCfg.areaRatioThresh) || 0.25;
    const darkThresh = Number(penCfg.darknessThresh) || 0.20;

    const getVal = (x, y) => {
        const raw = scoreBubble(x, y);
        if (typeof raw === 'object' && raw !== null) {
            const marked = Boolean(raw.isMarked || ((raw.areaRatio || 0) >= areaThresh && (raw.avgDarkness || 0) >= darkThresh * 0.85));
            return {
                val: Number(raw.areaRatio ?? raw.score ?? 0) || 0,
                marked
            };
        }
        const v = Number(raw) || 0;
        return { val: v, marked: v >= areaThresh };
    };

    // Giới hạn tối đa 4 cột cho Mã đề
    const colsXs = grid.xs.slice(0, 4);

    return colsXs.map((x, colIdx) => {
        const scores = grid.ys.map((y, i) => ({
            digit: String(i),
            ...getVal(x, y)
        }));

        const sorted = [...scores].sort((a, b) => b.val - a.val);
        const best = sorted[0];
        const second = sorted[1];
        const median = sorted[Math.floor(sorted.length / 2)];

        const daTo = best.marked && ((best.val - second.val) >= 0.04 || !second.marked);
        const chon = daTo ? best.digit : '?';

        if (typeof inLog === 'function') {
            const mau = daTo ? '#00ff00' : '#ff9800';
            inLog(
                `   • Mã đề Cột ${colIdx + 1}: [${chon}] (Đậm nhất: ${best.digit}=${Number(best.val).toFixed(2)} | Nhì: ${second.digit}=${Number(second.val).toFixed(2)} | Nền: ${Number(median.val).toFixed(2)})`,
                mau
            );
        }

        return chon;
    }).join('');
};

window.ham_26_5i_doc_phan_1 = function (p1Cfg, scoreBubble, soCauCanDoc, inLog) {
    if (!p1Cfg || !p1Cfg.colXs?.length || !p1Cfg.blockOffsets?.length) return '';

    const tongCau = soCauCanDoc
        ? Math.min(soCauCanDoc, p1Cfg.maxQuestions || 40)
        : (p1Cfg.maxQuestions || 40);
    const perBlock = p1Cfg.perBlock || 10;
    const labels = p1Cfg.labels || ['A', 'B', 'C', 'D'];
    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.20, areaRatioThresh: 0.25 };
    const areaThresh = Number(penCfg.areaRatioThresh) || 0.25;
    const darkThresh = Number(penCfg.darknessThresh) || 0.20;

    let ketQua = '';

    for (let q = 0; q < tongCau; q++) {
        const blockIdx = Math.floor(q / perBlock);
        const rowIdx = q % perBlock;
        const offsetX = p1Cfg.blockOffsets[blockIdx] ?? 0;
        const y = p1Cfg.startY + rowIdx * p1Cfg.stepY;

        const choices = p1Cfg.colXs.map((baseX, idx) => {
            const raw = scoreBubble(baseX + offsetX, y);
            const info = (typeof raw === 'object' && raw !== null)
                ? raw
                : { score: Number(raw) || 0, areaRatio: Number(raw) || 0, avgDarkness: Number(raw) || 0, isMarked: (Number(raw) || 0) >= areaThresh };
            return {
                label: labels[idx],
                areaRatio: info.areaRatio,
                avgDarkness: info.avgDarkness,
                score: info.score,
                isMarked: info.isMarked || (info.areaRatio >= areaThresh && info.avgDarkness >= darkThresh * 0.85)
            };
        });

        // Ưu tiên các ô có diện tích đậm cao hơn ngưỡng; sắp xếp theo tỷ lệ diện tích đậm giảm dần
        const sorted = [...choices].sort((a, b) => (b.areaRatio - a.areaRatio) || (b.score - a.score));
        const best = sorted[0];
        const second = sorted[1];

        const chon = best.isMarked ? best.label : '_';
        ketQua += (q === 0 ? '' : '  ') + `${q + 1}.${chon}`;

        if (typeof inLog === 'function' && (chon === '_' || Math.abs(best.areaRatio - second.areaRatio) < 0.06)) {
            const mau = chon === '_' ? '#ff9800' : '#ffc107';
            inLog(`   • P.I Câu ${q + 1}: [${chon}] (S_đậm nhất: ${best.label}=${(best.areaRatio * 100).toFixed(0)}% | Nhì: ${second.label}=${(second.areaRatio * 100).toFixed(0)}%)`, mau);
        }
    }

    return ketQua;
};

window.ham_26_5j_doc_phan_2 = function (p2Cfg, scoreBubble, soCauCanDoc, inLog) {
    if (!p2Cfg || !p2Cfg.questionXs?.length) return '';

    const tongCau = soCauCanDoc
        ? Math.min(soCauCanDoc, p2Cfg.questionXs.length)
        : p2Cfg.questionXs.length;
    const labels = p2Cfg.labels || ['Đ', 'S'];
    const subLabels = ['a', 'b', 'c', 'd'];
    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.20, areaRatioThresh: 0.25 };
    const areaThresh = Number(penCfg.areaRatioThresh) || 0.25;
    const darkThresh = Number(penCfg.darknessThresh) || 0.20;

    const toInfo = (raw) => (typeof raw === 'object' && raw !== null)
        ? {
            areaRatio: raw.areaRatio || 0,
            avgDarkness: raw.avgDarkness || 0,
            score: raw.score || 0,
            isMarked: Boolean(raw.isMarked || ((raw.areaRatio || 0) >= areaThresh && (raw.avgDarkness || 0) >= darkThresh * 0.85))
        }
        : {
            areaRatio: Number(raw) || 0,
            avgDarkness: Number(raw) || 0,
            score: Number(raw) || 0,
            isMarked: (Number(raw) || 0) >= areaThresh
        };

    const ketQua = [];
    const canChuY = [];

    for (let q = 0; q < tongCau; q++) {
        const [xDung, xSai] = p2Cfg.questionXs[q];
        let cauStr = '';

        for (let r = 0; r < 4; r++) {
            const y = p2Cfg.startY + r * p2Cfg.stepY;
            const dInfo = toInfo(scoreBubble(xDung, y));
            const sInfo = toInfo(scoreBubble(xSai, y));

            let chon = '_';
            if (dInfo.isMarked && sInfo.isMarked) {
                // Cả Đ và S đều vượt ngưỡng -> lấy ô có tỷ lệ diện tích đậm cao hơn
                chon = dInfo.areaRatio >= sInfo.areaRatio ? labels[0] : labels[1];
            } else if (dInfo.isMarked) {
                chon = labels[0];
            } else if (sInfo.isMarked) {
                chon = labels[1];
            }

            cauStr += chon;
            if (chon === '_') {
                canChuY.push(`${q + 1}${subLabels[r]}(_)`);
            }
        }

        const circledNums = ['❶', '❷', '❸', '❹', '❺', '❻', '❼', '❽'];
        const prefix = circledNums[q] || `(${q + 1})`;
        ketQua.push(`${prefix}${cauStr}`);
    }

    if (typeof inLog === 'function' && canChuY.length > 0) {
        inLog(`   • P.II bỏ trống (${canChuY.length} ý): ${canChuY.join(', ')}`, "#ff9800");
    }

    return ketQua.join('     ');
};



window.ham_26_5k_doc_phan_3 = function (p3Cfg, scoreBubble, soCauCanDoc, inLog) {
    if (!p3Cfg || !p3Cfg.baseXs?.length || !p3Cfg.colOffsets?.length) return '';

    const tongCau = soCauCanDoc
        ? Math.min(soCauCanDoc, p3Cfg.baseXs.length)
        : p3Cfg.baseXs.length;
    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.20, areaRatioThresh: 0.25 };
    const areaThresh = Number(penCfg.areaRatioThresh) || 0.25;
    const darkThresh = Number(penCfg.darknessThresh) || 0.20;
    const ketQua = [];

    window.OMR_Part3_Cells = [];
    window.OMR_Part3_ColErrors = [];

    const checkCell = (x, y) => {
        const raw = scoreBubble(x, y);
        if (typeof raw === 'object' && raw !== null) {
            const areaRatio = Number(raw.areaRatio) || 0;
            const avgDarkness = Number(raw.avgDarkness) || 0;
            const score = Number(raw.score) || 0;
            const marked = Boolean(
                raw.isMarked ||
                (areaRatio >= areaThresh && avgDarkness >= darkThresh * 0.85)
            );
            return { marked, areaRatio, avgDarkness, score };
        }
        const v = Number(raw) || 0;
        return { marked: v >= areaThresh, areaRatio: v, avgDarkness: v, score: v };
    };

    const xuLyCotSo = (colX, colIdx, qIdx) => {
        const colCells = [];
        for (let r = 0; r < 10; r++) {
            const y = p3Cfg.startY + r * p3Cfg.stepY;
            const cInfo = checkCell(colX, y);
            colCells.push({ digit: String(r), x: colX, y, ...cInfo });
        }

        const markedCells = colCells.filter((c) => c.marked);
        if (markedCells.length === 0) {
            return { digit: '', colIdx, isError: false, cells: [] };
        }

        const sorted = [...markedCells].sort((a, b) =>
            (b.areaRatio - a.areaRatio) ||
            (b.avgDarkness - a.avgDarkness) ||
            (b.score - a.score)
        );

        if (sorted.length >= 2) {
            const c1 = sorted[0];
            const c2 = sorted[1];
            const diffArea = Math.abs(c1.areaRatio - c2.areaRatio);
            const diffDark = Math.abs(c1.avgDarkness - c2.avgDarkness);

            if (diffArea < 0.04 && diffDark < 0.04) {
                if (typeof inLog === 'function') {
                    inLog(
                        `❌ LỖI P.III Câu ${qIdx + 1} Cột ${colIdx + 1}: Tô 2 ô cùng cột ngang nhau [${c1.digit} & ${c2.digit}] -> Sai!`,
                        "#ff4444"
                    );
                }
                return {
                    digit: '!',
                    colIdx,
                    isError: true,
                    cells: [
                        { x: c1.x, y: c1.y, isConflict: true },
                        { x: c2.x, y: c2.y, isConflict: true }
                    ]
                };
            }
        }

        const best = sorted[0];
        return {
            digit: best.digit,
            colIdx,
            isError: false,
            cells: [{ x: best.x, y: best.y, isConflict: false }]
        };
    };

    for (let q = 0; q < tongCau; q++) {
        const base = p3Cfg.baseXs[q];
        const colErrors = [];
        const cellsTo = [];

        const isNegative = p3Cfg.minusY != null
            ? checkCell(base + p3Cfg.colOffsets[0], p3Cfg.minusY).marked
            : false;

        let commaCol = -1;
        if (p3Cfg.commaY != null && Array.isArray(p3Cfg.commaCols)) {
            const commaMarked = [];
            for (const cIdx of p3Cfg.commaCols) {
                if (p3Cfg.colOffsets[cIdx] != null) {
                    const cx = base + p3Cfg.colOffsets[cIdx];
                    const cInfo = checkCell(cx, p3Cfg.commaY);
                    if (cInfo.marked) {
                        commaMarked.push({ colIdx: cIdx, x: cx, y: p3Cfg.commaY, ...cInfo });
                    }
                }
            }
            if (commaMarked.length >= 2) {
                commaMarked.sort((a, b) => (b.areaRatio - a.areaRatio) || (b.score - a.score));
                if (Math.abs(commaMarked[0].areaRatio - commaMarked[1].areaRatio) < 0.04) {
                    commaCol = -2;
                    colErrors.push('Cột dấu phẩy');
                    cellsTo.push({ x: commaMarked[0].x, y: commaMarked[0].y, isConflict: true });
                    cellsTo.push({ x: commaMarked[1].x, y: commaMarked[1].y, isConflict: true });
                } else {
                    commaCol = commaMarked[0].colIdx;
                }
            } else if (commaMarked.length === 1) {
                commaCol = commaMarked[0].colIdx;
            }
        }

        const colResults = p3Cfg.colOffsets.map((off, colIdx) => {
            const res = xuLyCotSo(base + off, colIdx, q);
            if (res.isError) {
                colErrors.push(`Cột ${colIdx + 1}`);
            }
            res.cells.forEach((pt) => cellsTo.push(pt));
            return res;
        });

        const activeDigitCols = colResults
            .map((r, idx) => (r.digit && r.digit !== '!' ? { col: idx, digit: r.digit } : null))
            .filter(Boolean);

        // Chỉ báo lỗi cột khi có cột tô 2 ô ngang nhau (ERR_2O) hoặc có dấu phẩy nhưng không có chữ số nào đứng sau cột dấu phẩy
        let wrongCol = false;
        if (commaCol >= 0) {
            const hasDigitBeforeComma = activeDigitCols.some(d => d.col < commaCol);
            const hasDigitAfterComma = activeDigitCols.some(d => d.col > commaCol);
            if (!hasDigitBeforeComma || !hasDigitAfterComma) {
                wrongCol = true;
            }
        }

        let giaTri = '';
        if (colErrors.length > 0 || commaCol === -2) {
            giaTri = 'ERR_2O';
        } else if (wrongCol) {
            giaTri = 'ERR_COL';
            if (typeof inLog === 'function') {
                inLog(`❌ LỖI P.III Câu ${q + 1}: Tô dấu phẩy sai vị trí cột -> Tính Sai!`, "#ff4444");
            }
        } else {
            let parts = [];
            if (isNegative) parts.push('-');

            for (let col = 0; col < colResults.length; col++) {
                if (col === commaCol && parts.length > 0 && !parts.includes(',')) {
                    parts.push(',');
                }
                if (colResults[col].digit) {
                    parts.push(colResults[col].digit);
                }
            }

            giaTri = parts.join('').replace(/^,+|,+$/g, '');
            if (giaTri === '-' || !giaTri) giaTri = '_';
        }

        if (isNegative && p3Cfg.minusY != null) {
            cellsTo.unshift({ x: base + p3Cfg.colOffsets[0], y: p3Cfg.minusY, isConflict: false });
        }
        if (commaCol >= 0 && p3Cfg.commaY != null) {
            cellsTo.push({ x: base + p3Cfg.colOffsets[commaCol], y: p3Cfg.commaY, isConflict: false });
        }

        const circledNums = ['❶', '❷', '❸', '❹', '❺', '❻'];
        const prefix = circledNums[q] || `(${q + 1})`;
        window.OMR_Part3_Cells[q] = cellsTo;
        window.OMR_Part3_ColErrors[q] = colErrors;
        ketQua.push(`${prefix}${giaTri}`);

        if (typeof inLog === 'function' && giaTri === '_') {
            inLog(`   • P.III Câu ${q + 1}: [_] (Chưa đạt ngưỡng diện tích đậm)`, "#ff9800");
        }
    }

    return ketQua.join('     ');
};




window.ham_26_5m_cat_anh_ten_hoc_sinh = function (rectified, sbd = '') {
    const imgNameEl = document.getElementById('kq_anh_ten_hs');
    const emptyEl = document.getElementById('kq_anh_ten_hs_empty');
    const nameTxtEl = document.getElementById('kq_ten_hs_sbd');

    const cleanSbd = String(sbd || document.getElementById('kq_sbd')?.value || '').trim();
    let hoTen = '';
    if (cleanSbd && typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function') {
        const info = window.ham_26_10_1_tra_cuu_hoc_sinh(cleanSbd);
        hoTen = String(info?.hoTen || '').trim();
    }

    if (nameTxtEl) {
        if (hoTen) {
            nameTxtEl.innerText = hoTen;
            nameTxtEl.style.color = '#15803d';
        } else if (cleanSbd) {
            nameTxtEl.innerText = `Chưa có trong DS (SBD: ${cleanSbd})`;
            nameTxtEl.style.color = '#d97706';
        } else {
            nameTxtEl.innerText = '---';
            nameTxtEl.style.color = '#64748b';
        }
    }

    if (!rectified || !rectified.canvas || typeof rectified.mapPoint !== 'function') {
        return '';
    }

    // Khung đã đo trên hệ mẫu 1552x2254: X: 666.0 -> 1044.8, Y: 452.6 -> 529.4
    const pTL = rectified.mapPoint(666.0, 452.6);
    const pBR = rectified.mapPoint(1044.8, 529.4);

    const sx = Math.max(0, Math.floor(Math.min(pTL.x, pBR.x)));
    const sy = Math.max(0, Math.floor(Math.min(pTL.y, pBR.y)));
    const ex = Math.min(rectified.width, Math.ceil(Math.max(pTL.x, pBR.x)));
    const ey = Math.min(rectified.height, Math.ceil(Math.max(pTL.y, pBR.y)));
    const sw = Math.max(1, ex - sx);
    const sh = Math.max(1, ey - sy);

    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = sw;
    cropCanvas.height = sh;
    const cropCtx = cropCanvas.getContext('2d');


    if (
        !rectified ||
        !rectified.canvas ||
        !rectified.canvas.width ||
        !rectified.canvas.height ||
        typeof rectified.mapPoint !== 'function'
    ) {
        return '';
    }



    cropCtx.drawImage(rectified.canvas, sx, sy, sw, sh, 0, 0, sw, sh);

    const cropUrl = cropCanvas.toDataURL('image/jpeg', 0.94);
    window.OMR_LastCroppedNameImage = cropUrl;

    if (imgNameEl) {
        imgNameEl.src = cropUrl;
        imgNameEl.style.display = 'block';
    }
    if (emptyEl) {
        emptyEl.style.display = 'none';
    }

    return cropUrl;
};




// ==============================================================================
// HÀM CON 26.5l: TỰ KÉO / NẮN ẢNH CHỤP VỀ ĐÚNG TỶ LỆ MẪU PHIẾU GỐC (KHÔNG NGOẠI SUY)
// ==============================================================================
window.ham_26_5n_keo_anh_ve_mau_goc = function (srcCanvas, rawCorners, template, inLog) {
    if (!srcCanvas || !srcCanvas.width || !srcCanvas.height || !Array.isArray(rawCorners) || rawCorners.length < 4 || !template) {
        return null;
    }

    const refW = template.refWidth || 1552;
    const refH = template.refHeight || 2254;
    const anchors = template.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];

    // Giữ đúng tỷ lệ mẫu gốc (refW x refH), giới hạn cạnh dài nhất 1800px
    const outScale = Math.min(1, 1800 / Math.max(refW, refH));
    const dstW = Math.max(1, Math.round(refW * outScale));
    const dstH = Math.max(1, Math.round(refH * outScale));

    // Ánh xạ trực tiếp 4 điểm neo trên canvas đích -> 4 mốc góc thực tế trên ảnh nguồn
    const dstAnchors = anchors.map(([ax, ay]) => [ax * outScale, ay * outScale]);
    const mapDstToSrc = window.ham_26_5c_tao_ham_anh_xa_homography(dstAnchors, rawCorners);

    const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
    const srcData = srcCtx.getImageData(0, 0, srcCanvas.width, srcCanvas.height).data;
    const srcW = srcCanvas.width;
    const srcH = srcCanvas.height;

    const dstCanvas = document.createElement('canvas');
    dstCanvas.width = dstW;
    dstCanvas.height = dstH;
    const dstCtx = dstCanvas.getContext('2d', { willReadFrequently: true });
    const dstImg = dstCtx.createImageData(dstW, dstH);
    const dstData = dstImg.data;

    for (let y = 0; y < dstH; y++) {
        for (let x = 0; x < dstW; x++) {
            const pt = mapDstToSrc(x, y);
            const sx = pt.x;
            const sy = pt.y;
            const dIdx = (y * dstW + x) * 4;

            if (sx < 0 || sx >= srcW - 1 || sy < 0 || sy >= srcH - 1) {
                dstData[dIdx] = 255;
                dstData[dIdx + 1] = 255;
                dstData[dIdx + 2] = 255;
                dstData[dIdx + 3] = 255;
                continue;
            }

            const x0 = Math.floor(sx);
            const y0 = Math.floor(sy);
            const x1 = x0 + 1;
            const y1 = y0 + 1;
            const wx = sx - x0;
            const wy = sy - y0;

            const p00 = (y0 * srcW + x0) * 4;
            const p10 = (y0 * srcW + x1) * 4;
            const p01 = (y1 * srcW + x0) * 4;
            const p11 = (y1 * srcW + x1) * 4;

            for (let cCh = 0; cCh < 3; cCh++) {
                const top = srcData[p00 + cCh] * (1 - wx) + srcData[p10 + cCh] * wx;
                const bot = srcData[p01 + cCh] * (1 - wx) + srcData[p11 + cCh] * wx;
                dstData[dIdx + cCh] = Math.round(top * (1 - wy) + bot * wy);
            }
            dstData[dIdx + 3] = 255;
        }
    }

    dstCtx.putImageData(dstImg, 0, 0);

    const mapPointRectified = (refX, refY) => ({
        x: refX * outScale,
        y: refY * outScale
    });

    if (typeof inLog === 'function') {
        inLog(`🧲 Đã kéo nắn ảnh chuẩn theo 4 mốc góc (${dstW}x${dstH} px)`, "#00ff00");
    }

    return {
        canvas: dstCanvas,
        ctx: dstCtx,
        width: dstW,
        height: dstH,
        outScale,
        mapPoint: mapPointRectified
    };
};




// ==============================================================================
// HÀM CHÍNH 26.5: ĐIỀU PHỐI QUÉT PHIẾU THEO MẪU ĐÃ CHỌN & TỰ KÉO VỀ TỶ LỆ GỐC
// ==============================================================================
window.ham_26_5_loi_nhan_dien_homography = function (imgElement) {
    const status = document.getElementById('omr_camera_status');
    if (status) {
        status.innerText = "⚙️ Đang phân tích ảnh...";
        status.style.background = "#fd7e14";
    }

    const logBox = document.getElementById('omr_scan_logs');
    if (logBox) logBox.innerHTML = "";

    let scrollTimer = null;
    const inLog = (msg, color = "#fff") => {
        if (!logBox) return;
        logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
            logBox.scrollTop = logBox.scrollHeight;
        }, 30);
    };

    const debugCanvas = document.getElementById('omr_canvas_debug');
    let debugCtx = null;

    try {
        // 1. Chọn cấu hình mẫu phiếu từ Nhiệm vụ hiện tại (mặc định bgd2025)
        const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
        const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
        inLog(`--- QUÉT PHIẾU: ${template.ten} (${maMau}) ---`, "#00ffcc");

        // 2. Nạp ảnh vào Canvas (Tự động thu về tối đa 1800px để tránh lỗi Array buffer allocation failed)
        const MAX_DIM = 1800;
        const origW = imgElement.naturalWidth;
        const origH = imgElement.naturalHeight;
        const resizeRatio = Math.min(1, MAX_DIM / Math.max(origW, origH));

        const c = document.createElement('canvas');
        const ctx = c.getContext('2d', { willReadFrequently: true });
        c.width = Math.max(1, Math.round(origW * resizeRatio));
        c.height = Math.max(1, Math.round(origH * resizeRatio));
        ctx.drawImage(imgElement, 0, 0, c.width, c.height);

        if (debugCanvas) {
            debugCanvas.width = c.width;
            debugCanvas.height = c.height;
            debugCtx = debugCanvas.getContext('2d');
            debugCtx.clearRect(0, 0, debugCanvas.width, debugCanvas.height);
        }

        const px = ctx.getImageData(0, 0, c.width, c.height).data;
        const lineW = Math.max(2, Math.round(Math.min(c.width, c.height) / 300));
        inLog(`Kích thước ảnh: ${origW}x${origH} -> Xử lý ở: ${c.width}x${c.height} px`);

        // 3. Tính Integral Image & Tìm 4 mốc góc
        const integralData = window.ham_26_5a_tinh_integral_image(px, c.width, c.height);
        const corners = window.ham_26_5b_tim_4_moc_goc(integralData, c.width, c.height, template, debugCtx, lineW, inLog);

        if (corners.some(x => !x)) {
            throw new Error('Không xác định đủ 4 ô vuông đen ở các góc. Kiểm tra khung vàng/đỏ trên ảnh.');
        }

        // Vẽ khung tứ giác nối 4 mốc trên ảnh gốc trước khi kéo nắn
        if (debugCtx) {
            debugCtx.save();
            debugCtx.strokeStyle = '#00e5ff';
            debugCtx.lineWidth = lineW;
            debugCtx.beginPath();
            debugCtx.moveTo(corners[0].x, corners[0].y);
            debugCtx.lineTo(corners[1].x, corners[1].y);
            debugCtx.lineTo(corners[3].x, corners[3].y);
            debugCtx.lineTo(corners[2].x, corners[2].y);
            debugCtx.closePath();
            debugCtx.stroke();
            debugCtx.restore();
        }

        // Ánh xạ từ tọa độ ảnh đã thu nhỏ (c) -> hệ tọa độ mẫu chuẩn (refWidth x refHeight)
        const invToTemplate = window.ham_26_5c_tao_ham_anh_xa_homography(
            corners.map(p => [p.x, p.y]),
            template.anchors.map(([x, y]) => ({ x, y }))
        );

        // // 4. Tự kéo / nắn ảnh chụp về đúng tỷ lệ mẫu phiếu gốc ngay khi đủ 4 điểm neo
        // const rectified = typeof window.ham_26_5n_keo_anh_ve_mau_goc === 'function'
        //     ? window.ham_26_5n_keo_anh_ve_mau_goc(c, invToTemplate, template, inLog)
        //     : null;

        const rectified = typeof window.ham_26_5n_keo_anh_ve_mau_goc === 'function'
            ? window.ham_26_5n_keo_anh_ve_mau_goc(c, corners, template, inLog)
            : null;



        // Giải phóng canvas ảnh thô ban đầu
        c.width = 0;
        c.height = 0;

        let workPx, workW, workH, mapPoint, scale, workLineW;

        if (rectified && rectified.canvas) {
            workW = rectified.width;
            workH = rectified.height;
            scale = rectified.outScale;
            mapPoint = rectified.mapPoint;
            workLineW = Math.max(2, Math.round(Math.min(workW, workH) / 300));

            // Cập nhật ảnh hiển thị & canvas debug theo đúng tỷ lệ mẫu phiếu đã kéo
            const imgEl = document.getElementById('omr_static_image');
            if (imgEl) {
                imgEl.onload = null;
                imgEl.src = rectified.canvas.toDataURL('image/jpeg', 0.95);
            }

            if (debugCanvas) {
                debugCanvas.width = workW;
                debugCanvas.height = workH;
                debugCtx = debugCanvas.getContext('2d');
                debugCtx.clearRect(0, 0, workW, workH);
            }

            workPx = rectified.ctx.getImageData(0, 0, workW, workH).data;
        } else {
            // Dự phòng nếu chưa gắn hàm kéo ảnh: quét trực tiếp trên canvas hiện tại
            throw new Error('Không thể tự kéo ảnh về tỷ lệ mẫu phiếu gốc (thiếu ham_26_5n_keo_anh_ve_mau_goc).');
        }

        window.OMR_MapPoint = mapPoint;
        window.OMR_InvMapPoint = (rx, ry) => ({
            x: (rx / workW) * (template.refWidth || 1552),
            y: (ry / workH) * (template.refHeight || 2254)
        });
        // Tăng bán kính ô tròn xanh dương để bao rộng vùng tô (chống lệch tâm / phiếu giãn)
        window.OMR_BubbleRadius = Math.max(8, Math.round(16 * scale));

        const scoreBubble = window.ham_26_5d_tao_bo_cham_o_to(workPx, workW, workH, mapPoint, scale, debugCtx, inLog);

        // Vẽ lại khung 4 góc định vị cả phiếu trên debugCtx sau khi kéo nắn
        if (debugCtx) {
            const anchors = template.anchors || [
                [96.7, 96.9],
                [1454.4, 96.9],
                [96.7, 2157.1],
                [1454.4, 2157.1]
            ];
            const pts4 = anchors.map(([ax, ay]) => mapPoint(ax, ay));

            debugCtx.save();
            debugCtx.strokeStyle = '#00e5ff';
            debugCtx.lineWidth = Math.max(2, workLineW);
            debugCtx.beginPath();
            debugCtx.moveTo(pts4[0].x, pts4[0].y);
            debugCtx.lineTo(pts4[1].x, pts4[1].y);
            debugCtx.lineTo(pts4[3].x, pts4[3].y);
            debugCtx.lineTo(pts4[2].x, pts4[2].y);
            debugCtx.closePath();
            debugCtx.stroke();

            // Đánh dấu 4 điểm neo góc phiếu
            pts4.forEach((pt) => {
                debugCtx.fillStyle = '#ff0000';
                debugCtx.beginPath();
                debugCtx.arc(pt.x, pt.y, Math.max(4, workLineW * 2), 0, Math.PI * 2);
                debugCtx.fill();
            });
            debugCtx.restore();
        }


        // 5. Đọc dữ liệu theo cấu trúc nhiệm vụ
        const kq = window.ham_26_5e_doc_du_lieu_theo_mau(template, scoreBubble, window.OMR_CurrentTask?.cau_truc_diem, inLog);

        const logKhung = (tenVung, cfg, mauLog) => {
            if (!cfg?.box || cfg.box.length !== 4) return;
            const [x0, y0, x1, y1] = cfg.box;
            const tl = mapPoint(x0, y0);
            const tr = mapPoint(x1, y0);
            const br = mapPoint(x1, y1);
            const bl = mapPoint(x0, y1);
            const wVung = Math.round(Math.hypot(tr.x - tl.x, tr.y - tl.y));
            const hVung = Math.round(Math.hypot(bl.x - tl.x, bl.y - tl.y));

            inLog(`📦 ${tenVung} (Ảnh): Kích thước ${wVung} x ${hVung} px`, mauLog);
            inLog(`   ↳ TL(${Math.round(tl.x)}, ${Math.round(tl.y)}) | TR(${Math.round(tr.x)}, ${Math.round(tr.y)}) | BR(${Math.round(br.x)}, ${Math.round(br.y)}) | BL(${Math.round(bl.x)}, ${Math.round(bl.y)})`, mauLog);
        };

        if (debugCtx) {
            const soCauP1 = Math.min(
                window.OMR_CurrentTask?.cau_truc_diem?.p1_so_cau || template.part1.maxQuestions || 40,
                template.part1.maxQuestions || 40
            );
            window.ham_26_5f_ve_khung_vung_quet(debugCtx, mapPoint, template.sbd?.GhiSBD, `GhiSBD`, '#03a9f4', workLineW, inLog);
            window.ham_26_5f_ve_khung_vung_quet(debugCtx, mapPoint, template.sbd?.ToSBD, `ToSBD: ${kq.student_no}`, '#ff9800', workLineW, inLog);
            window.ham_26_5f_ve_khung_vung_quet(debugCtx, mapPoint, template.maDe?.GhiMaDe, `GhiMaDe`, '#ab47bc', workLineW, inLog);
            window.ham_26_5f_ve_khung_vung_quet(debugCtx, mapPoint, template.maDe?.ToMaDe, `ToMaDe: ${kq.code}`, '#e91e63', workLineW, inLog);
            window.ham_26_5f_ve_khung_vung_quet(debugCtx, mapPoint, template.part1, `Phần I (${soCauP1} câu)`, '#28a745', workLineW, inLog);

            window.ham_26_5f_ve_khung_vung_quet(
                debugCtx,
                mapPoint,
                template.part2,
                `Phần II (${window.OMR_CurrentTask?.cau_truc_diem?.p2_so_cau || template.part2.questionXs.length} câu)`,
                '#9c27b0',
                workLineW,
                inLog
            );

            window.ham_26_5f_ve_khung_vung_quet(
                debugCtx,
                mapPoint,
                template.part3,
                `Phần III (${window.OMR_CurrentTask?.cau_truc_diem?.p3_so_cau || template.part3.baseXs.length} câu)`,
                '#00bcd4',
                workLineW,
                inLog
            );
        }

        logKhung("GhiSBD", template.sbd?.GhiSBD, "#4fc3f7");
        logKhung("ToSBD", template.sbd?.ToSBD, "#ff9800");
        logKhung("GhiMaDe", template.maDe?.GhiMaDe, "#ce93d8");
        logKhung("ToMaDe", template.maDe?.ToMaDe, "#e91e63");

        if (template.sbd?.box?.length === 4) {
            const [x0, y0, x1, y1] = template.sbd.box;
            const tl = mapPoint(x0, y0);
            const tr = mapPoint(x1, y0);
            const br = mapPoint(x1, y1);
            const bl = mapPoint(x0, y1);
            const wSbd = Math.round(Math.hypot(tr.x - tl.x, tr.y - tl.y));
            const hSbd = Math.round(Math.hypot(bl.x - tl.x, bl.y - tl.y));

            inLog(`📦 Vùng SBD (Ảnh): Kích thước ${wSbd} x ${hSbd} px`, "#ff9800");
            inLog(`   ↳ TL(${Math.round(tl.x)}, ${Math.round(tl.y)}) | TR(${Math.round(tr.x)}, ${Math.round(tr.y)}) | BR(${Math.round(br.x)}, ${Math.round(br.y)}) | BL(${Math.round(bl.x)}, ${Math.round(bl.y)})`, "#ffcc80");
        }

        // 6. Xuất kết quả ra giao diện
        inLog(`✅ SBD: ${kq.student_no} | Mã đề: ${kq.code}`, "#00ff00");
        document.getElementById('kq_sbd').value = kq.student_no;
        document.getElementById('kq_made').value = kq.code;
        document.getElementById('kq_tho_p1').value = kq.part1;
        document.getElementById('kq_tho_p2').value = kq.part2 ?? '';
        document.getElementById('kq_tho_p3').value = kq.part3 ?? '';

        if (status) {
            status.innerText = "✅ Quét thành công! Vui lòng kiểm tra và Tính điểm.";
            status.style.background = "#28a745";
        }
        // Cắt ảnh vùng tên học sinh & dò tên theo SBD trước khi giải phóng canvas
        try {
            if (typeof window.ham_26_5m_cat_anh_ten_hoc_sinh === 'function') {
                window.ham_26_5m_cat_anh_ten_hoc_sinh(rectified, kq.student_no);
            }
        } catch (errCrop) {
            inLog(`⚠️ Không cắt được ảnh tên: ${errCrop.message}`, "#ff9800");
        }


        // Giải phóng canvas đã kéo sau khi xử lý xong
        rectified.canvas.width = 0;
        rectified.canvas.height = 0;

        // Cắt ảnh vùng tên học sinh & dò tên theo SBD (nếu có) trước khi giải phóng canvas
        if (typeof window.ham_26_5m_cat_anh_ten_hoc_sinh === 'function') {
            window.ham_26_5m_cat_anh_ten_hoc_sinh(rectified, kq.student_no);
        }


        // Tự động tính điểm & vẽ đối chiếu ngay sau khi quét/nạp ảnh xong
        if (typeof window.ham_26_6_cham_diem === 'function') {
            setTimeout(() => {
                window.ham_26_6_cham_diem({ silentNoKey: true });
            }, 30);
        }



    } catch (err) {
        if (status) {
            status.innerText = "🔴 " + err.message;
            status.style.background = "#dc3545";
        }
        inLog(`LỖI: ${err.message}`, "#ff0000");
    }
};






window.ham_26_6a_ve_doi_chieu_zipgrade = function (dGoc, cauTruc, arr_p1, arr_p2, arr_p3) {
    const canvas = document.getElementById('omr_canvas_debug');
    const mapPoint = window.OMR_MapPoint;
    if (!canvas || !canvas.width || typeof mapPoint !== 'function') return;

    const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
    const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
    if (!template) return;

    const ctx = canvas.getContext('2d');
    const r = window.OMR_BubbleRadius || Math.max(8, Math.round(canvas.width / 150));
    const lw = Math.max(2.5, Math.round(r * 0.28));
    const workLineW = Math.max(2, Math.round(Math.min(canvas.width, canvas.height) / 300));
    const scale = Math.max(0.45, Math.min(2.5, r / 16));

    // 1. Xóa sạch lớp vẽ cũ, vẽ lại khung 4 góc + khung vùng quét
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const anchors = template.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];
    const pts4 = anchors.map(([ax, ay]) => mapPoint(ax, ay));
    ctx.save();
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = workLineW;
    ctx.beginPath();
    ctx.moveTo(pts4[0].x, pts4[0].y);
    ctx.lineTo(pts4[1].x, pts4[1].y);
    ctx.lineTo(pts4[3].x, pts4[3].y);
    ctx.lineTo(pts4[2].x, pts4[2].y);
    ctx.closePath();
    ctx.stroke();
    pts4.forEach((pt) => {
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(4, workLineW * 2), 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.restore();

    if (typeof window.ham_26_5f_ve_khung_vung_quet === 'function') {
        const sbdVal = (document.getElementById('kq_sbd')?.value || '').trim();
        const codeVal = (document.getElementById('kq_made')?.value || '').trim();
        const soCauP1 = Math.min(cauTruc?.p1_so_cau || template.part1.maxQuestions || 40, template.part1.maxQuestions || 40);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.sbd?.GhiSBD, `GhiSBD`, '#03a9f4', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.sbd?.ToSBD, `ToSBD: ${sbdVal}`, '#ff9800', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.maDe?.GhiMaDe, `GhiMaDe`, '#ab47bc', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.maDe?.ToMaDe, `ToMaDe: ${codeVal}`, '#e91e63', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.part1, `Phần I (${soCauP1} câu)`, '#28a745', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.part2, `Phần II (${cauTruc?.p2_so_cau || template.part2.questionXs.length} câu)`, '#9c27b0', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.part3, `Phần III (${cauTruc?.p3_so_cau || template.part3.baseXs.length} câu)`, '#00bcd4', workLineW);
    }

    // 2. Vẽ lại vòng tròn xanh dương định vị mặc định cho toàn bộ các ô
    const veVongXanhDuong = (refX, refY) => {
        const p = mapPoint(refX, refY);
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 180, 255, 0.72)';
        ctx.lineWidth = Math.max(1.3, 1.2 * scale);
        ctx.stroke();
        ctx.restore();
    };

    if (template.sbd?.ToSBD) {
        template.sbd.ToSBD.xs.forEach(x => template.sbd.ToSBD.ys.forEach(y => veVongXanhDuong(x, y)));
    }
    if (template.maDe?.ToMaDe) {
        template.maDe.ToMaDe.xs.slice(0, 4).forEach(x => template.maDe.ToMaDe.ys.forEach(y => veVongXanhDuong(x, y)));
    }
    if (template.part1 && cauTruc.p1_so_cau > 0) {
        const p1 = template.part1;
        const perBlock = p1.perBlock || 10;
        for (let q = 0; q < cauTruc.p1_so_cau; q++) {
            const offsetX = p1.blockOffsets[Math.floor(q / perBlock)] ?? 0;
            const y = p1.startY + (q % perBlock) * p1.stepY;
            p1.colXs.forEach(bx => veVongXanhDuong(bx + offsetX, y));
        }
    }
    if (template.part2 && cauTruc.p2_so_cau > 0) {
        const p2 = template.part2;
        for (let q = 0; q < cauTruc.p2_so_cau; q++) {
            const xs = p2.questionXs?.[q];
            if (!xs) continue;
            for (let sub = 0; sub < 4; sub++) {
                const y = p2.startY + sub * p2.stepY;
                veVongXanhDuong(xs[0], y);
                veVongXanhDuong(xs[1], y);
            }
        }
    }
    if (template.part3 && cauTruc.p3_so_cau > 0) {
        const p3 = template.part3;
        for (let i = 0; i < cauTruc.p3_so_cau; i++) {
            const base = p3.baseXs?.[i];
            if (base == null) continue;
            p3.colOffsets.forEach((off, idx) => {
                if (p3.minusY != null && idx === 0) veVongXanhDuong(base + off, p3.minusY);
                if (p3.commaY != null && Array.isArray(p3.commaCols) && p3.commaCols.includes(idx)) {
                    veVongXanhDuong(base + off, p3.commaY);
                }
                for (let d = 0; d < 10; d++) {
                    veVongXanhDuong(base + off, p3.startY + d * p3.stepY);
                }
            });
        }
    }

    // 3. Vẽ đối chiếu kết quả:
    // - 'correct_key': Ô đáp án khi HS tô đúng -> xanh dương
    // - 'wrong_key'  : Ô đáp án khi HS tô sai HOẶC không tô -> vòng vàng có dấu '!'
    // - 'right'      : Ô HS tô đúng -> tròn xanh lá có tick '✓'
    // - 'wrong'      : Ô HS tô sai -> tròn đỏ có dấu '✕'
    const veOChuan = (x, y, type) => {
        const p = mapPoint(x, y);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (type === 'correct_key') {
            ctx.fillStyle = 'rgba(0, 176, 255, 0.25)';
            ctx.strokeStyle = '#00b0ff';
            ctx.lineWidth = lw * 0.9;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else if (type === 'wrong_key') {
            ctx.fillStyle = 'rgba(255, 214, 0, 0.22)';
            ctx.strokeStyle = '#ffd600';
            ctx.lineWidth = lw * 1.15;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffea00';
            ctx.strokeStyle = '#ffea00';
            ctx.lineWidth = Math.max(2, lw * 1.05);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y - r * 0.52);
            ctx.lineTo(p.x, p.y + r * 0.12);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(p.x, p.y + r * 0.42, Math.max(1.8, r * 0.12), 0, Math.PI * 2);
            ctx.fill();
        } else if (type === 'right') {
            ctx.strokeStyle = '#00e676';
            ctx.lineWidth = lw * 1.15;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(p.x - r * 0.48, p.y + r * 0.04);
            ctx.lineTo(p.x - r * 0.12, p.y + r * 0.42);
            ctx.lineTo(p.x + r * 0.52, p.y - r * 0.38);
            ctx.stroke();
        } else if (type === 'wrong') {
            ctx.fillStyle = 'rgba(255, 59, 48, 0.18)';
            ctx.strokeStyle = '#ff3b30';
            ctx.lineWidth = lw * 1.15;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            const d = r * 0.44;
            ctx.beginPath();
            ctx.moveTo(p.x - d, p.y - d);
            ctx.lineTo(p.x + d, p.y + d);
            ctx.moveTo(p.x + d, p.y - d);
            ctx.lineTo(p.x - d, p.y + d);
            ctx.stroke();
        }

        ctx.restore();
    };

    const isBlocked = (key) => window.OMR_BubbleStates?.[key] === 'blocked';

    // PHẦN I
    if (cauTruc.p1_so_cau > 0 && template.part1) {
        const p1 = template.part1;
        const da_p1 = dGoc.dap_an_p1 || '';
        const labels = p1.labels || ['A', 'B', 'C', 'D'];
        const perBlock = p1.perBlock || 10;

        for (let q = 0; q < cauTruc.p1_so_cau; q++) {
            const offsetX = p1.blockOffsets[Math.floor(q / perBlock)] ?? 0;
            const y = p1.startY + (q % perBlock) * p1.stepY;
            const chonRaw = String(arr_p1[q] || '_').trim().toUpperCase();
            const dung = String(da_p1.charAt(q) || '').trim().toUpperCase();

            let ch = [...chonRaw].find(c => labels.includes(c)) || '';
            if (ch && isBlocked(`p1:${q}:${ch}`)) {
                ch = '';
            }

            const hasMarked = Boolean(ch);
            const isRight = hasMarked && ch === dung;
            const needShowAlertKey = Boolean(dung) && !isRight;

            const idxDung = labels.indexOf(dung);
            if (idxDung >= 0) {
                veOChuan(p1.colXs[idxDung] + offsetX, y, needShowAlertKey ? 'wrong_key' : 'correct_key');
            }

            if (hasMarked) {
                const idxChon = labels.indexOf(ch);
                if (idxChon >= 0) {
                    veOChuan(p1.colXs[idxChon] + offsetX, y, isRight ? 'right' : 'wrong');
                }
            }
        }
    }

    // PHẦN II
    if (cauTruc.p2_so_cau > 0 && template.part2) {
        const p2 = template.part2;
        const da_p2 = dGoc.dap_an_p2 || [];
        const labels = p2.labels || ['Đ', 'S'];

        for (let q = 0; q < cauTruc.p2_so_cau; q++) {
            const xs = p2.questionXs?.[q];
            if (!xs) continue;
            const [xDung, xSai] = xs;
            const chon4Y = arr_p2[q] || '____';
            const dung4Y = da_p2[q] || '____';

            for (let sub = 0; sub < 4; sub++) {
                const y = p2.startY + sub * p2.stepY;
                let c = chon4Y.charAt(sub);
                const d = dung4Y.charAt(sub);

                if (c === labels[0] && isBlocked(`p2:${q}:${sub}:${labels[0]}`)) c = '_';
                if (c === labels[1] && isBlocked(`p2:${q}:${sub}:${labels[1]}`)) c = '_';

                const hasMarked = (c === 'Đ' || c === 'S');
                const isRight = hasMarked && (d === 'Đ' || d === 'S') && c === d;
                const needShowAlertKey = (d === 'Đ' || d === 'S') && !isRight;

                if (d === 'Đ') veOChuan(xDung, y, needShowAlertKey ? 'wrong_key' : 'correct_key');
                else if (d === 'S') veOChuan(xSai, y, needShowAlertKey ? 'wrong_key' : 'correct_key');

                if (c === 'Đ') {
                    veOChuan(xDung, y, d === 'Đ' ? 'right' : 'wrong');
                } else if (c === 'S') {
                    veOChuan(xSai, y, d === 'S' ? 'right' : 'wrong');
                }
            }
        }
    }


    // PHẦN III
    if (cauTruc.p3_so_cau > 0 && template.part3) {
        const p3 = template.part3;
        const da_p3 = dGoc.dap_an_p3 || [];

        const veChuoiPart3 = (base, rawStr, mode) => {
            if (!rawStr || rawStr === '_' || rawStr === 'ERR_2O') return;
            let colIdx = 0;

            if (rawStr.startsWith('-')) {
                if (p3.minusY != null && p3.colOffsets[colIdx] != null) {
                    veOChuan(base + p3.colOffsets[colIdx], p3.minusY, mode);
                }
                colIdx++;
            }

            const body = rawStr.startsWith('-') ? rawStr.slice(1) : rawStr;
            for (let k = 0; k < body.length && colIdx < p3.colOffsets.length; k++) {
                const ch = body.charAt(k);
                if (ch === ',') {
                    if (p3.commaY != null && p3.colOffsets[colIdx] != null) {
                        veOChuan(base + p3.colOffsets[colIdx], p3.commaY, mode);
                    }
                    colIdx++;
                } else {
                    const digitVal = parseInt(ch, 10);
                    if (!Number.isNaN(digitVal) && digitVal >= 0 && digitVal <= 9) {
                        veOChuan(base + p3.colOffsets[colIdx], p3.startY + digitVal * p3.stepY, mode);
                    }
                    colIdx++;
                }
            }
        };

        for (let i = 0; i < cauTruc.p3_so_cau; i++) {
            const base = p3.baseXs?.[i];
            if (base == null) continue;

            const dungStr = String(da_p3[i] || '').replace(/\s/g, '').replace(/\./g, ',');
            const markedCells = Array.isArray(window.OMR_Part3_Cells?.[i])
                ? window.OMR_Part3_Cells[i].filter(pt => {
                    if (p3.minusY != null && Math.abs(pt.y - p3.minusY) < 6) {
                        return !isBlocked(`p3:${i}:minus`);
                    }
                    if (p3.commaY != null && Math.abs(pt.y - p3.commaY) < 6) {
                        const cIdx = p3.colOffsets.findIndex(off => Math.abs((base + off) - pt.x) < 6);
                        return !isBlocked(`p3:${i}:${cIdx}:comma`);
                    }
                    const cIdx = p3.colOffsets.findIndex(off => Math.abs((base + off) - pt.x) < 6);
                    const dVal = Math.round((pt.y - p3.startY) / p3.stepY);
                    return !isBlocked(`p3:${i}:${cIdx}:${dVal}`);
                })
                : [];

            const hasDoubleMarkError = markedCells.some(pt => pt.isConflict);
            const chonStr = String(arr_p3[i] || '').replace(/\s/g, '').replace(/\./g, ',');
            const hasMarked = markedCells.length > 0 || (Boolean(chonStr && chonStr !== '_') && (!Array.isArray(window.OMR_Part3_Cells?.[i]) || window.OMR_Part3_Cells[i].length === 0));
            const isRight = !hasDoubleMarkError && chonStr !== 'ERR_2O' && hasMarked && dungStr !== '' && chonStr === dungStr;
            const needShowAlertKey = dungStr !== '' && dungStr !== '_' && !isRight;

            if (dungStr && dungStr !== '_') {
                veChuoiPart3(base, dungStr, needShowAlertKey ? 'wrong_key' : 'correct_key');
            }

            if (hasMarked) {
                const statusType = isRight ? 'right' : 'wrong';
                if (markedCells.length > 0) {
                    markedCells.forEach(pt => veOChuan(pt.x, pt.y, statusType));
                } else {
                    veChuoiPart3(base, chonStr, statusType);
                }
            }
        }
    }


    

};











window.ham_26_6b_ve_chi_tiet_len_anh = function (groupsData, tongDiemText = '') {
    const logBox = document.getElementById('omr_scan_logs');
    const logB = (msg, color = "#00e5ff") => {
        if (!logBox) return;
        logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
        logBox.scrollTop = logBox.scrollHeight;
    };

    try {
        const canvas = document.getElementById('omr_canvas_debug');
        const mapPoint = window.OMR_MapPoint;
        if (!canvas || !canvas.width || typeof mapPoint !== 'function' || !Array.isArray(groupsData) || groupsData.length === 0) {
            return;
        }

        const ctx = canvas.getContext('2d');

        // 1. KHUNG CHI TIẾT HÌNH CHỮ NHẬT CHUẨN (X: 105.6 -> 711.1 | Y: 135.1 -> 465.1), NỀN TRONG SUỐT
        const xMin = 105.6;
        const xMax = 711.1;
        const yMin = 135.1;
        const yMax = 465.1;

        const detTl = mapPoint(xMin, yMin);
        const detTr = mapPoint(xMax, yMin);
        const detBl = mapPoint(xMin, yMax);

        const detX = Math.max(4, Math.min(detTl.x, detBl.x));
        const detY = Math.max(4, Math.min(detTl.y, detTr.y));
        const detW = Math.max(140, Math.hypot(detTr.x - detTl.x, detTr.y - detTl.y));
        const detH = Math.max(100, Math.hypot(detBl.x - detTl.x, detBl.y - detTl.y));

        // Bắt đầu từ cỡ chữ lớn (ước lượng theo chiều cao khung) và tinh chỉnh khớp khít chiều cao detH
        let baseFont = Math.max(12, Math.round(detH / 12));
        let padX = Math.max(6, Math.round(baseFont * 0.45));
        let padY = Math.max(4, Math.round(baseFont * 0.3));
        let maxTextW = detW - padX * 2;

        const wrapRow = (segs, fontStr, h) => {
            ctx.save();
            ctx.font = fontStr;
            const lines = [[]];
            let curW = 0;

            for (const seg of segs) {
                const parts = String(seg.text || '').split(/(\s+)/);
                for (const tk of parts) {
                    if (!tk) continue;
                    const w = ctx.measureText(tk).width;
                    if (curW + w > maxTextW && lines[lines.length - 1].length > 0 && tk.trim() !== '') {
                        lines.push([]);
                        curW = 0;
                    }
                    if (lines[lines.length - 1].length === 0 && tk.trim() === '') continue;
                    lines[lines.length - 1].push({ text: tk, color: seg.color });
                    curW += w;
                }
            }
            ctx.restore();
            return lines.map(ln => ({ segs: ln, h, font: fontStr }));
        };

        const buildDetailLines = (fSize) => {
            const hSize = Math.round(fSize * 1.12);
            const lH = Math.round(fSize * 1.24);
            const hLH = Math.round(hSize * 1.24);

            const rowFont = `600 ${fSize}px "Segoe UI", Arial, sans-serif`;
            const headFont = `800 ${hSize}px "Segoe UI", Arial, sans-serif`;

            const list = [];
            for (const grp of groupsData) {
                if (grp.isFinal) continue;
                if (grp.headerText) {
                    list.push(...wrapRow([{ text: grp.headerText, color: '#111827' }], headFont, hLH));
                }
                if (Array.isArray(grp.subRows)) {
                    for (const sub of grp.subRows) {
                        list.push(...wrapRow(sub, rowFont, lH));
                    }
                }
            }
            return list;
        };

        let allLines = buildDetailLines(baseFont);
        let contentH = allLines.reduce((sum, l) => sum + l.h, 0);

        // 1. Phóng to cỡ chữ lên cho đến khi gần chạm hết chiều cao khung detH
        while (contentH + padY * 2 < detH * 0.96 && baseFont < 42) {
            const nextFont = baseFont + 1;
            const nextPadX = Math.max(6, Math.round(nextFont * 0.45));
            const nextPadY = Math.max(4, Math.round(nextFont * 0.3));
            maxTextW = detW - nextPadX * 2;
            const nextLines = buildDetailLines(nextFont);
            const nextContentH = nextLines.reduce((sum, l) => sum + l.h, 0);

            if (nextContentH + nextPadY * 2 <= detH) {
                baseFont = nextFont;
                padX = nextPadX;
                padY = nextPadY;
                allLines = nextLines;
                contentH = nextContentH;
            } else {
                break;
            }
        }

        // 2. Nếu ban đầu đã vượt chiều cao khung thì hạ dần cho vừa khít
        while (contentH + padY * 2 > detH && baseFont > 8) {
            baseFont -= 1;
            padX = Math.max(5, Math.round(baseFont * 0.45));
            padY = Math.max(4, Math.round(baseFont * 0.3));
            maxTextW = detW - padX * 2;
            allLines = buildDetailLines(baseFont);
            contentH = allLines.reduce((sum, l) => sum + l.h, 0);
        }

        // Căn đều khoảng cách dọc nếu còn dư vài pixel để phủ trọn chiều cao khung
        const extraSpace = Math.max(0, detH - padY * 2 - contentH);
        const extraPerLine = allLines.length > 1 ? extraSpace / (allLines.length - 1) : 0;

        // ctx.restore();
        ctx.save();
        // Nền trắng mờ ~50% để chữ tách biệt rõ khỏi phần bên dưới mà vẫn nhìn xuyên qua được
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.strokeStyle = 'rgba(13, 110, 253, 0.8)';
        ctx.lineWidth = 2;
        ctx.fillRect(detX, detY, detW, detH);
        ctx.strokeRect(detX, detY, detW, detH);

        let y = detY + padY;
        let drawn = 0;
        for (const line of allLines) {
            if (y + line.h > detY + detH + 1) break;
            ctx.font = line.font;
            ctx.textBaseline = 'top';
            let x = detX + padX;
            for (const seg of line.segs) {
                ctx.fillStyle = seg.color;
                ctx.fillText(seg.text, x, y);
                x += ctx.measureText(seg.text).width;
            }
            y += line.h + extraPerLine;
            drawn++;
        }
        ctx.restore();

        // 2. KHUNG TỔNG ĐIỂM FONT CỰC TO (X: 767.7 -> 1007.4 | Y: 139.0 -> 448.8)
        const finalScoreText = tongDiemText || (groupsData.find(g => g.isFinal)?.headerText || '').replace(/^Điểm:\s*/i, '');
        if (finalScoreText) {
            const scTl = mapPoint(767.7, 139.0);
            const scTr = mapPoint(1007.4, 139.0);
            const scBl = mapPoint(767.7, 448.8);

            const scX = Math.max(4, Math.min(scTl.x, scBl.x));
            const scY = Math.max(4, Math.min(scTl.y, scTr.y));
            const scW = Math.max(80, Math.hypot(scTr.x - scTl.x, scTr.y - scTl.y));
            const scH = Math.max(80, Math.hypot(scBl.x - scTl.x, scBl.y - scTl.y));

            ctx.save();
            ctx.fillStyle = 'rgba(232, 245, 233, 0.95)';
            ctx.strokeStyle = '#0b3d91';
            ctx.lineWidth = 2.5;
            ctx.fillRect(scX, scY, scW, scH);
            ctx.strokeRect(scX, scY, scW, scH);

            ctx.fillStyle = '#0b3d91';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const lblFont = Math.max(12, Math.round(scW * 0.11));
            ctx.font = `800 ${lblFont}px "Segoe UI", Arial, sans-serif`;
            ctx.fillText('TỔNG ĐIỂM', scX + scW / 2, scY + scH * 0.24);

            const bigFont = Math.max(24, Math.min(Math.round(scW * 0.42), Math.round(scH * 0.48)));
            ctx.font = `900 ${bigFont}px "Segoe UI", Arial, sans-serif`;
            ctx.fillText(String(finalScoreText), scX + scW / 2, scY + scH * 0.62);
            ctx.restore();
        }

        logB(`✅ [26.6b] Đã vẽ ${drawn}/${allLines.length} dòng trong khung chi tiết (${Math.round(detW)}x${Math.round(detH)}).`, "#00ff00");
    } catch (err) {
        logB(`❌ [26.6b] Lỗi: ${err.message}`, "#ff4444");
    }
};





window.ham_26_6_cham_diem = function (options = {}) {
    const silentNoKey = Boolean(options && options.silentNoKey);
    const logBox = document.getElementById('omr_scan_logs');
    const logCham = (msg, color = "#00e5ff") => {
        if (!logBox) return;
        logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
        logBox.scrollTop = logBox.scrollHeight;
    };

    const fmtDiem = (val) => (Math.round(val * 100) / 100).toString().replace('.', ',');

    try {
        let task = window.OMR_CurrentTask;
        let keys = window.OMR_CurrentKeys;
        if (!task || !keys) {
            if (!silentNoKey) {
                alert("Không tìm thấy cấu hình đáp án trong bộ nhớ.");
            }
            return;
        }

        let sbd = (document.getElementById('kq_sbd')?.value || '').trim();
        let maDe = (document.getElementById('kq_made')?.value || '').trim();
        let cauTruc = task.cau_truc_diem || {};

        let dGoc = keys.find(k => String(k.ma_de) === String(maDe));
        if (!dGoc) {
            logCham(`❌ Không tìm thấy đáp án cho mã đề [${maDe}].`, "#ff4444");
            if (!silentNoKey) {
                alert(`Cảnh báo: Mã đề [${maDe}] chưa có đáp án trong hệ thống! Vui lòng sửa lại mã đề.`);
            }
            return;
        }

        let bl_p1 = (document.getElementById('kq_tho_p1')?.value || '').trim();
        let bl_p2 = (document.getElementById('kq_tho_p2')?.value || '').trim();
        let bl_p3 = (document.getElementById('kq_tho_p3')?.value || '').trim();

        let arr_p1 = [];
        let arr_p2 = [];
        let arr_p3 = [];
        let diemP1 = 0, diemP2 = 0, diemP3 = 0;
        let soDungP1 = 0, soDungP3 = 0;

        let htmlChiTiet = '';
        const groupsData = [];

        // 1. PHẦN 1
        if (cauTruc.p1_so_cau > 0) {
            let da_p1 = dGoc.dap_an_p1 || "";
            let diemMoiCau1 = cauTruc.p1_diem_moi_cau || 0;
            arr_p1 = bl_p1
                .split(/\s{2,}/)
                .map(item => (item.split('.')[1] || '_').trim());

            htmlChiTiet += `<div style="font-weight: 800; color: #212529; margin-bottom: 4px;">Phần 1:</div>`;
            const itemsP1 = [];

            for (let i = 0; i < cauTruc.p1_so_cau; i++) {
                let chon = arr_p1[i] || "_";
                let dung = da_p1.charAt(i) || "_";
                let isRight = (chon.length === 1 && chon !== '_' && chon === dung);

                if (isRight) {
                    diemP1 += diemMoiCau1;
                    soDungP1++;
                    const dongTxt = `${i + 1}.${chon} (Đúng: ${fmtDiem(diemMoiCau1)}đ)`;
                    htmlChiTiet += `<div style="color: #0d6efd;">${dongTxt}</div>`;
                    itemsP1.push({ text: dongTxt, color: '#0d6efd' });
                } else {
                    const dongTxt = `${i + 1}.${chon} (ĐA: ${i + 1}.${dung} --> Sai)`;
                    htmlChiTiet += `<div style="color: #e05353;">${i + 1}.${chon} (ĐA: ${i + 1}.${dung} --&gt; Sai)</div>`;
                    itemsP1.push({ text: dongTxt, color: '#e05353' });
                }
            }

            diemP1 = Math.round(diemP1 * 100) / 100;
            const head1 = `Phần 1: ${fmtDiem(diemP1)} (đúng ${soDungP1}/${cauTruc.p1_so_cau})`;
            const subRows1 = [];

            // Tối đa 4 dòng x 3 câu/dòng = 12 câu trên khung đầu phiếu
            const maxRowsP1 = 4;
            for (let row = 0; row < maxRowsP1; row++) {
                const start = row * 3;
                if (start >= itemsP1.length) break;
                const chunk = itemsP1.slice(start, start + 3);
                const segs = [];
                chunk.forEach((it, idx) => {
                    const sep = idx < chunk.length - 1 ? '  |  ' : '';
                    segs.push({ text: it.text + sep, color: it.color });
                });
                subRows1.push(segs);
            }
            groupsData.push({ headerText: head1, subRows: subRows1, isFinal: false });
        }

        // 2. PHẦN 2
        if (cauTruc.p2_so_cau > 0) {
            let da_p2 = dGoc.dap_an_p2 || [];
            let baremP2 = cauTruc.p2_diem_muc_do || [0.1, 0.25, 0.5, 1.0];
            arr_p2 = bl_p2
                .split(/\s{2,}|\|/)
                .map(item => {
                    let cleaned = item.trim().replace(/^[①②③④⑤⑥⑦⑧❶❷❸❹❺❻❼❽]\s*/, '');
                    if (/^\d+\./.test(cleaned)) {
                        cleaned = cleaned.slice(cleaned.indexOf('.') + 1);
                    }
                    return cleaned.trim() || '____';
                })
                .filter(Boolean);

            htmlChiTiet += `<div style="font-weight: 800; color: #212529; margin-top: 8px; margin-bottom: 4px;">Phần 2:</div>`;
            const itemsP2 = [];

            for (let i = 0; i < cauTruc.p2_so_cau; i++) {
                let chon4Y = arr_p2[i] || "____";
                let dung4Y = da_p2[i] || "____";
                let soYRight = 0;
                for (let sub = 0; sub < 4; sub++) {
                    let c = chon4Y.charAt(sub);
                    let d = dung4Y.charAt(sub);
                    if (c && d && c !== '_' && c === d) soYRight++;
                }
                let diemCau2 = (soYRight > 0 && soYRight <= 4) ? (baremP2[soYRight - 1] || 0) : 0;
                diemP2 += diemCau2;

                let mauDong = soYRight === 4 ? '#0d6efd' : '#e05353';
                const dongTxt = `${i + 1}>${chon4Y} (ĐA: ${dung4Y} --> đúng ${soYRight}/4 ý: ${fmtDiem(diemCau2)}đ)`;
                htmlChiTiet += `<div style="color: ${mauDong};">${i + 1}&gt;${chon4Y} (ĐA: ${dung4Y} --&gt; đúng ${soYRight}/4 ý: ${fmtDiem(diemCau2)}đ)</div>`;
                itemsP2.push({ text: dongTxt, color: mauDong });
            }

            diemP2 = Math.round(diemP2 * 100) / 100;
            const head2 = `Phần 2:  ${fmtDiem(diemP2)}`;
            const subRows2 = [];
            for (let start = 0; start < itemsP2.length; start += 2) {
                const chunk = itemsP2.slice(start, start + 2);
                const segs = [];
                chunk.forEach((it, idx) => {
                    const sep = idx < chunk.length - 1 ? '   |   ' : '';
                    segs.push({ text: it.text + sep, color: it.color });
                });
                subRows2.push(segs);
            }
            groupsData.push({ headerText: head2, subRows: subRows2, isFinal: false });
        }

        // 3. PHẦN 3
        if (cauTruc.p3_so_cau > 0) {
            let da_p3 = dGoc.dap_an_p3 || [];
            let diemMoiCau3 = cauTruc.p3_diem_moi_cau || 0;
            arr_p3 = bl_p3
                .split(/\s{2,}|\|/)
                .map(item => {
                    let cleaned = item.trim().replace(/^[①②③④⑤⑥❶❷❸❹❺❻]\s*/, '');
                    if (/^\d+\./.test(cleaned)) {
                        cleaned = cleaned.slice(cleaned.indexOf('.') + 1);
                    }
                    return cleaned.replace(/\s/g, '').replace(/\./g, ',');
                })
                .filter(Boolean);

            htmlChiTiet += `<div style="font-weight: 800; color: #212529; margin-top: 8px; margin-bottom: 4px;">Phần 3:</div>`;
            const itemsP3 = [];

            for (let i = 0; i < cauTruc.p3_so_cau; i++) {
                let chon = arr_p3[i] || "_";
                let dung = String(da_p3[i] || "").replace(/\s/g, '').replace(/\./g, ',');
                let isRight = (chon !== "" && chon !== "_" && dung !== "" && chon === dung);

                if (isRight) {
                    diemP3 += diemMoiCau3;
                    soDungP3++;
                    const dongTxt = `${i + 1}> ${chon} (ĐA: ${dung} --> Đúng: ${fmtDiem(diemMoiCau3)}đ)`;
                    htmlChiTiet += `<div style="color: #0d6efd;">${i + 1}&gt; ${chon} (ĐA: ${dung} --&gt; Đúng: ${fmtDiem(diemMoiCau3)}đ)</div>`;
                    itemsP3.push({ text: dongTxt, color: '#0d6efd' });
                } else {
                    const dongTxt = `${i + 1}> ${chon} (ĐA: ${dung || '_'} --> Sai)`;
                    htmlChiTiet += `<div style="color: #e05353;">${i + 1}> ${chon} (ĐA: ${dung || '_'} --&gt; Sai)</div>`;
                    itemsP3.push({ text: dongTxt, color: '#e05353' });
                }
            }

            diemP3 = Math.round(diemP3 * 100) / 100;
            const head3 = `Phần 3: ${fmtDiem(diemP3)} (đúng ${soDungP3}/${cauTruc.p3_so_cau})`;
            const subRows3 = [];
            for (let start = 0; start < itemsP3.length; start += 3) {
                const chunk = itemsP3.slice(start, start + 3);
                const segs = [];
                chunk.forEach((it, idx) => {
                    const sep = idx < chunk.length - 1 ? '   |   ' : '';
                    segs.push({ text: it.text + sep, color: it.color });
                });
                subRows3.push(segs);
            }
            groupsData.push({ headerText: head3, subRows: subRows3, isFinal: false });
        }

        let tongDiem = Math.round((diemP1 + diemP2 + diemP3) * 100) / 100;
        const tongStr = `Điểm: ${fmtDiem(tongDiem)}`;

        htmlChiTiet += `<div style="margin-top: 10px; padding-top: 8px; border-top: 1px dashed #adb5bd; font-size: 16px; font-weight: 800; color: #111;">`;
        if (cauTruc.p1_so_cau > 0) {
            htmlChiTiet += `<div>phần 1: ${fmtDiem(diemP1)} (đúng ${soDungP1}/${cauTruc.p1_so_cau})</div>`;
        }
        if (cauTruc.p2_so_cau > 0) {
            htmlChiTiet += `<div>phần 2: ${fmtDiem(diemP2)}</div>`;
        }
        if (cauTruc.p3_so_cau > 0) {
            htmlChiTiet += `<div>phần 3: ${fmtDiem(diemP3)} (đúng ${soDungP3}/${cauTruc.p3_so_cau})</div>`;
        }
        htmlChiTiet += `<div style="font-size: 18px; color: #198754; margin-top: 4px;">${tongStr}</div>`;
        htmlChiTiet += `</div>`;

        groupsData.push({ headerText: tongStr, subRows: [], isFinal: true });

        const chiTietEl = document.getElementById('kq_chi_tiet_cham');
        if (chiTietEl) {
            chiTietEl.innerHTML = htmlChiTiet;
            chiTietEl.style.display = 'block';
        }

        if (typeof window.ham_26_6a_ve_doi_chieu_zipgrade === 'function') {
            window.ham_26_6a_ve_doi_chieu_zipgrade(dGoc, cauTruc, arr_p1, arr_p2, arr_p3);
        }

        if (typeof window.ham_26_6b_ve_chi_tiet_len_anh === 'function') {
            window.ham_26_6b_ve_chi_tiet_len_anh(groupsData);
        }

        let diemEl = document.getElementById('kq_tong_diem');
        if (diemEl) {
            diemEl.innerText = fmtDiem(tongDiem);
            diemEl.style.transform = 'scale(1.2)';
            setTimeout(() => { diemEl.style.transform = 'scale(1)'; }, 200);
        }

        // Lưu kết quả phiếu vào danh sách chấm nhiều ảnh (nếu có)
        if (typeof window.ham_26_10_4_cap_nhat_ket_qua_phieu_hien_tai === 'function') {
            window.ham_26_10_4_cap_nhat_ket_qua_phieu_hien_tai({
                sbd,
                maDe,
                arr_p1,
                arr_p2,
                arr_p3,
                diemP1: Math.round(diemP1 * 100) / 100,
                diemP2: Math.round(diemP2 * 100) / 100,
                diemP3: Math.round(diemP3 * 100) / 100,
                tongDiem,
                soDungP1,
                soDungP3,
                chiTietText: chiTietEl?.innerText || ''
            });
        }

        let btnLuu = document.getElementById('btn_luu_ket_qua');
        if (btnLuu) {
            btnLuu.disabled = false;
            btnLuu.style.opacity = '1';
            btnLuu.onclick = function () {
                if (typeof window.ham_26_10_10_luu_anh_phieu_da_cham_hien_tai === 'function') {
                    window.ham_26_10_10_luu_anh_phieu_da_cham_hien_tai();
                } else {
                    alert(`Đã lưu thành công SBD ${sbd} với ${fmtDiem(tongDiem)} điểm!`);
                }
            };
        }
    } catch (err) {
        logCham(`❌ LỖI TÍNH ĐIỂM: ${err.message}`, "#ff4444");
    }
};


// ==============================================================================
// KHỐI 26.7: CÔNG CỤ ĐO TỌA ĐỘ 4 GÓC KHUNG TÙY Ý & IN RA LOG
// ==============================================================================
window.OMR_PickPoints = [];
window.OMR_IsPicking = false;

window.ham_26_7_bat_dau_do_4_goc = function () {
    const canvas = document.getElementById('omr_canvas_debug');
    const logBox = document.getElementById('omr_scan_logs');
    const btn = document.getElementById('btn_do_4_goc');

    if (!canvas || !canvas.width) {
        alert("Vui lòng tải ảnh hoặc chụp phiếu trước khi đo tọa độ!");
        return;
    }

    // Bấm lại lần nữa khi đang đo -> Hủy chế độ đo
    if (window.OMR_IsPicking) {
        window.OMR_IsPicking = false;
        canvas.onclick = null;
        canvas.style.pointerEvents = 'none';
        canvas.style.cursor = 'default';
        if (btn) { btn.innerText = "🎯 Tọa độ 4 góc"; btn.style.background = "#ff9800"; }
        if (logBox) {
            logBox.innerHTML += `<div style="color:#aaa;">⏹️ Đã hủy chế độ đo 4 góc.</div>`;
            logBox.scrollTop = logBox.scrollHeight;
        }
        return;
    }

    window.OMR_IsPicking = true;
    window.OMR_PickPoints = [];
    canvas.style.pointerEvents = 'auto';
    canvas.style.cursor = 'crosshair';
    if (btn) { btn.innerText = "⏹️ Đang đo (0/4)..."; btn.style.background = "#dc3545"; }

    if (logBox) {
        logBox.innerHTML += `<div style="color:#ffc107; font-weight:bold; margin-top:8px;">🎯 BẮT ĐẦU ĐO 4 GÓC KHUNG: Bấm lần lượt 4 góc (TL → TR → BR → BL)</div>`;
        logBox.scrollTop = logBox.scrollHeight;
    }

    canvas.onclick = function (e) {
        const rect = canvas.getBoundingClientRect();
        const scale = Math.min(rect.width / canvas.width, rect.height / canvas.height);
        const offsetX = (rect.width - canvas.width * scale) / 2;
        const offsetY = (rect.height - canvas.height * scale) / 2;

        const imgX = (e.clientX - rect.left - offsetX) / scale;
        const imgY = (e.clientY - rect.top - offsetY) / scale;
        if (imgX < 0 || imgX > canvas.width || imgY < 0 || imgY > canvas.height) return;

        // Quy đổi sang hệ tọa độ chuẩn (1552 x 2254) nếu đã có Homography
        const refPt = window.OMR_InvMapPoint
            ? window.OMR_InvMapPoint(imgX, imgY)
            : { x: (imgX / canvas.width) * 1552, y: (imgY / canvas.height) * 2254 };

        const stt = window.OMR_PickPoints.length + 1;
        window.OMR_PickPoints.push({ imgX, imgY, refX: refPt.x, refY: refPt.y });
        if (btn) btn.innerText = `⏹️ Đang đo (${stt}/4)...`;

        // Vẽ chấm tròn vàng + số thứ tự lên canvas
        const ctx = canvas.getContext('2d');
        const r = Math.max(6, Math.round(canvas.width / 150));
        ctx.save();
        ctx.fillStyle = '#ffeb3b';
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(imgX, imgY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#000';
        ctx.font = `bold ${r * 2}px monospace`;
        ctx.fillText(String(stt), imgX + r + 3, imgY + r / 2);
        ctx.restore();

        if (logBox) {
            logBox.innerHTML += `<div style="color:#00e5ff;">📍 Góc ${stt}: Ảnh(${Math.round(imgX)}, ${Math.round(imgY)}) => <b>Chuẩn(${refPt.x.toFixed(1)}, ${refPt.y.toFixed(1)})</b></div>`;
            logBox.scrollTop = logBox.scrollHeight;
        }

        // Đủ 4 góc -> Vẽ khung nối 4 điểm & in tổng hợp tọa độ ra Log
        if (window.OMR_PickPoints.length === 4) {
            window.OMR_IsPicking = false;
            canvas.onclick = null;
            canvas.style.pointerEvents = 'none';
            canvas.style.cursor = 'default';
            if (btn) { btn.innerText = "🎯 Tọa độ 4 góc"; btn.style.background = "#ff9800"; }

            const pts = window.OMR_PickPoints;

            // Vẽ khung nối 4 góc vừa bấm
            ctx.save();
            ctx.strokeStyle = '#ffeb3b';
            ctx.lineWidth = Math.max(2, Math.round(canvas.width / 350));
            ctx.beginPath();
            ctx.moveTo(pts[0].imgX, pts[0].imgY);
            ctx.lineTo(pts[1].imgX, pts[1].imgY);
            ctx.lineTo(pts[2].imgX, pts[2].imgY);
            ctx.lineTo(pts[3].imgX, pts[3].imgY);
            ctx.closePath();
            ctx.stroke();
            ctx.restore();

            const minX = Math.min(...pts.map(p => p.refX));
            const maxX = Math.max(...pts.map(p => p.refX));
            const minY = Math.min(...pts.map(p => p.refY));
            const maxY = Math.max(...pts.map(p => p.refY));

            if (logBox) {
                logBox.innerHTML += `
                    <div style="color:#00ff00; border:1px dashed #00ff00; padding:6px; margin-top:6px;">
                        ✅ <b>TỔNG HỢP KHUNG VỪA ĐO (Hệ 1552x2254):</b><br>
                        X: <b>${minX.toFixed(1)}</b> → <b>${maxX.toFixed(1)}</b> (Rộng: ${(maxX - minX).toFixed(1)})<br>
                        Y: <b>${minY.toFixed(1)}</b> → <b>${maxY.toFixed(1)}</b> (Cao: ${(maxY - minY).toFixed(1)})<br>
                        4 góc: [${pts.map(p => `[${p.refX.toFixed(1)}, ${p.refY.toFixed(1)}]`).join(', ')}]
                    </div>`;
                logBox.scrollTop = logBox.scrollHeight;
            }
        }
    };
};



// ==============================================================================
// KHỐI 26.8: PHÓNG TO / THU NHỎ ẢNH PHIẾU BẰNG CTRL + LĂN CHUỘT
// ==============================================================================
window.OMR_ZoomState = { scale: 1, tx: 0, ty: 0 };

window.ham_26_8_1_ap_dung_zoom = function () {
    const { scale, tx, ty } = window.OMR_ZoomState;
    const transformVal = `translate(${tx}px, ${ty}px) scale(${scale})`;

    ['omr_static_image', 'omr_canvas_debug'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.style.transformOrigin = '0 0';
            el.style.transform = transformVal;
        }
    });
};

window.ham_26_8_2_reset_zoom = function () {
    window.OMR_ZoomState = { scale: 1, tx: 0, ty: 0 };
    window.ham_26_8_1_ap_dung_zoom();
};


window.ham_26_8_3_thiet_lap_zoom_anh = function () {
    const container = document.getElementById('omr_camera_container');
    if (!container) return;

    // Cho phép kéo mượt trên màn hình cảm ứng khi không ở chế độ đo 4 góc
    container.style.touchAction = 'none';

    if (container.dataset.zoomPanBound === '1') return;
    container.dataset.zoomPanBound = '1';

    // Zoom bằng Ctrl + lăn chuột
    container.addEventListener('wheel', function (e) {
        if (!e.ctrlKey) return;

        const imgEl = document.getElementById('omr_static_image');
        const hasStaticImg = imgEl && imgEl.style.display !== 'none' && imgEl.src;
        if (!hasStaticImg) return;

        e.preventDefault();

        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const st = window.OMR_ZoomState || { scale: 1, tx: 0, ty: 0 };
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        const nextScale = Math.max(1, Math.min(5, st.scale * factor));

        if (nextScale === 1) {
            st.scale = 1;
            st.tx = 0;
            st.ty = 0;
        } else {
            const ratio = nextScale / st.scale;
            st.tx = mouseX - (mouseX - st.tx) * ratio;
            st.ty = mouseY - (mouseY - st.ty) * ratio;
            st.scale = nextScale;
        }

        window.OMR_ZoomState = st;
        if (typeof window.ham_26_8_1_ap_dung_zoom === 'function') {
            window.ham_26_8_1_ap_dung_zoom();
        }
    }, { passive: false });

    // Kéo ảnh qua trái/phải/lên/xuống bằng chuột hoặc tay trên điện thoại
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let originTx = 0;
    let originTy = 0;
    let movedDistance = 0;

    container.addEventListener('pointerdown', function (e) {
        if (window.OMR_IsPicking) return; // Đang đo 4 góc thì nhường cho click đo điểm
        if (e.pointerType === 'mouse' && e.button !== 0) return;

        const imgEl = document.getElementById('omr_static_image');
        const hasStaticImg = imgEl && imgEl.style.display !== 'none' && imgEl.src;
        if (!hasStaticImg) return;

        const st = window.OMR_ZoomState || { scale: 1, tx: 0, ty: 0 };
        isDragging = true;
        movedDistance = 0;
        startX = e.clientX;
        startY = e.clientY;
        originTx = st.tx || 0;
        originTy = st.ty || 0;
        container.style.cursor = 'grabbing';
    });

    container.addEventListener('pointermove', function (e) {
        if (!isDragging || window.OMR_IsPicking) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        movedDistance = Math.hypot(dx, dy);

        // Giới hạn biên kéo để ảnh không bị kéo văng hẳn khỏi khung
        const rect = container.getBoundingClientRect();
        const st = window.OMR_ZoomState || { scale: 1, tx: 0, ty: 0 };
        const maxPanX = Math.max(rect.width * 0.75, rect.width * (st.scale - 0.35));
        const maxPanY = Math.max(rect.height * 0.75, rect.height * (st.scale - 0.35));

        st.tx = Math.max(-maxPanX, Math.min(maxPanX, originTx + dx));
        st.ty = Math.max(-maxPanY, Math.min(maxPanY, originTy + dy));
        window.OMR_ZoomState = st;

        if (typeof window.ham_26_8_1_ap_dung_zoom === 'function') {
            window.ham_26_8_1_ap_dung_zoom();
        }
    });

    const endDrag = function () {
        if (!isDragging) return;
        isDragging = false;
        container.style.cursor = 'grab';
        if (movedDistance > 6) {
            window.OMR_JustDragged = true;
            setTimeout(() => { window.OMR_JustDragged = false; }, 50);
        }
    };

    container.addEventListener('pointerup', endDrag);
    container.addEventListener('pointercancel', endDrag);
    container.addEventListener('pointerleave', endDrag);
};



// ==============================================================================
// KHỐI 26.9: TÔ / XÓA TÔ TRỰC TIẾP LÊN PHIẾU ĐANG QUÉT & LƯU CẬP NHẬT
// ==============================================================================
window.OMR_IsEditingBubbles = false;
window.OMR_ManualBubbleOverrides = {};
window.OMR_SavedScanSnapshot = null;

window.OMR_EditAction = 'paint'; // 'paint' (tô/xóa ô mới tô) | 'block' (loại ô HS đã tô tránh bắt nhầm)
window.OMR_BubbleStates = {};

window.ham_26_9_1_cap_nhat_nut_che_do = function () {
    const btnPaint = document.getElementById('btn_che_do_to_o');
    const btnBlock = document.getElementById('btn_loai_o_bat_nham');
    if (btnPaint) {
        const activePaint = window.OMR_IsEditingBubbles && window.OMR_EditAction === 'paint';
        btnPaint.innerText = activePaint ? "✅ Đang tô/xóa" : "✏️ Tô / Xóa tô";
        btnPaint.style.background = activePaint ? "#198754" : "#6f42c1";
    }
    if (btnBlock) {
        const activeBlock = window.OMR_IsEditingBubbles && window.OMR_EditAction === 'block';
        btnBlock.innerText = activeBlock ? "🚫 Đang loại ô tô" : "🚫 Loại ô tô";
        btnBlock.style.background = activeBlock ? "#dc3545" : "#495057";
    }
};



window.ham_26_9_2_chup_snapshot_hien_tai = function () {
    return {
        sbd: document.getElementById('kq_sbd')?.value || '',
        made: document.getElementById('kq_made')?.value || '',
        p1: document.getElementById('kq_tho_p1')?.value || '',
        p2: document.getElementById('kq_tho_p2')?.value || '',
        p3: document.getElementById('kq_tho_p3')?.value || '',
        part3Cells: JSON.parse(JSON.stringify(window.OMR_Part3_Cells || [])),
        bubbleStates: JSON.parse(JSON.stringify(window.OMR_BubbleStates || {})),
        overrides: JSON.parse(JSON.stringify(window.OMR_ManualBubbleOverrides || {}))
    };
};


window.ham_26_9_3_bat_tat_che_do_to = function () {
    const canvas = document.getElementById('omr_canvas_debug');
    const container = document.getElementById('omr_camera_container');
    if (!canvas || !canvas.width || typeof window.OMR_InvMapPoint !== 'function') {
        alert("Vui lòng tải ảnh hoặc chụp phiếu trước khi tô/xóa ô!");
        return;
    }
    if (window.OMR_IsPicking && typeof window.ham_26_7_bat_dau_do_4_goc === 'function') {
        window.ham_26_7_bat_dau_do_4_goc();
    }

    if (window.OMR_IsEditingBubbles && window.OMR_EditAction === 'paint') {
        window.OMR_IsEditingBubbles = false;
        if (container) container.style.cursor = "grab";
    } else {
        if (!window.OMR_SavedScanSnapshot && typeof window.ham_26_9_2_chup_snapshot_hien_tai === 'function') {
            window.OMR_SavedScanSnapshot = window.ham_26_9_2_chup_snapshot_hien_tai();
        }
        window.OMR_IsEditingBubbles = true;
        window.OMR_EditAction = 'paint';
        if (container) container.style.cursor = "pointer";
    }
    window.ham_26_9_1_cap_nhat_nut_che_do();
};


window.ham_26_9_4_bat_tat_che_do_loai_o = function () {
    const canvas = document.getElementById('omr_canvas_debug');
    const container = document.getElementById('omr_camera_container');
    if (!canvas || !canvas.width || typeof window.OMR_InvMapPoint !== 'function') {
        alert("Vui lòng tải ảnh hoặc chụp phiếu trước khi loại ô tô!");
        return;
    }
    if (window.OMR_IsPicking && typeof window.ham_26_7_bat_dau_do_4_goc === 'function') {
        window.ham_26_7_bat_dau_do_4_goc();
    }

    if (window.OMR_IsEditingBubbles && window.OMR_EditAction === 'block') {
        window.OMR_IsEditingBubbles = false;
        if (container) container.style.cursor = "grab";
    } else {
        if (!window.OMR_SavedScanSnapshot && typeof window.ham_26_9_2_chup_snapshot_hien_tai === 'function') {
            window.OMR_SavedScanSnapshot = window.ham_26_9_2_chup_snapshot_hien_tai();
        }
        window.OMR_IsEditingBubbles = true;
        window.OMR_EditAction = 'block';
        if (container) container.style.cursor = "not-allowed";
    }
    window.ham_26_9_1_cap_nhat_nut_che_do();
};



window.ham_26_9_5_tao_key_o = function (hit) {
    if (!hit) return '';
    if (hit.zone === 'sbd') return `sbd:${hit.col}:${hit.val}`;
    if (hit.zone === 'made') return `made:${hit.col}:${hit.val}`;
    if (hit.zone === 'p1') return `p1:${hit.q}:${hit.val}`;
    if (hit.zone === 'p2') return `p2:${hit.q}:${hit.sub}:${hit.val}`;
    if (hit.zone === 'p3') {
        if (hit.val === '-') return `p3:${hit.q}:minus`;
        if (hit.val === ',') return `p3:${hit.q}:${hit.col}:comma`;
        return `p3:${hit.q}:${hit.col}:${hit.val}`;
    }
    return '';
};



window.ham_26_9_6_tim_o_gan_nhat = function (refX, refY) {
    const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
    const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
    const cauTruc = window.OMR_CurrentTask?.cau_truc_diem || {};
    if (!template) return null;

    let best = null;
    let minDist = 24; // Bán kính bắt điểm chạm trong hệ tọa độ 1552x2254

    const checkPoint = (x, y, meta) => {
        const d = Math.hypot(refX - x, refY - y);
        if (d <= minDist) {
            minDist = d;
            best = { ...meta, x, y, dist: d };
        }
    };

    // 1. SBD (8 cột x 10 số)
    if (template.sbd?.ToSBD) {
        template.sbd.ToSBD.xs.forEach((x, col) => {
            template.sbd.ToSBD.ys.forEach((y, digit) => {
                checkPoint(x, y, { zone: 'sbd', col, val: String(digit) });
            });
        });
    }

    // 2. Mã đề (4 cột x 10 số)
    if (template.maDe?.ToMaDe) {
        template.maDe.ToMaDe.xs.slice(0, 4).forEach((x, col) => {
            template.maDe.ToMaDe.ys.forEach((y, digit) => {
                checkPoint(x, y, { zone: 'made', col, val: String(digit) });
            });
        });
    }

    // 3. Phần I
    const soCauP1 = cauTruc.p1_so_cau || template.part1?.maxQuestions || 40;
    if (template.part1 && soCauP1 > 0) {
        const p1 = template.part1;
        const perBlock = p1.perBlock || 10;
        const labels = p1.labels || ['A', 'B', 'C', 'D'];
        for (let q = 0; q < soCauP1; q++) {
            const offsetX = p1.blockOffsets[Math.floor(q / perBlock)] ?? 0;
            const y = p1.startY + (q % perBlock) * p1.stepY;
            p1.colXs.forEach((bx, idx) => {
                checkPoint(bx + offsetX, y, { zone: 'p1', q, val: labels[idx] });
            });
        }
    }

    // 4. Phần II
    const soCauP2 = cauTruc.p2_so_cau || template.part2?.questionXs?.length || 0;
    if (template.part2 && soCauP2 > 0) {
        const p2 = template.part2;
        const labels = p2.labels || ['Đ', 'S'];
        for (let q = 0; q < soCauP2; q++) {
            const xs = p2.questionXs?.[q];
            if (!xs) continue;
            for (let sub = 0; sub < 4; sub++) {
                const y = p2.startY + sub * p2.stepY;
                checkPoint(xs[0], y, { zone: 'p2', q, sub, val: labels[0] });
                checkPoint(xs[1], y, { zone: 'p2', q, sub, val: labels[1] });
            }
        }
    }

    // 5. Phần III
    const soCauP3 = cauTruc.p3_so_cau || template.part3?.baseXs?.length || 0;
    if (template.part3 && soCauP3 > 0) {
        const p3 = template.part3;
        for (let q = 0; q < soCauP3; q++) {
            const base = p3.baseXs?.[q];
            if (base == null) continue;
            p3.colOffsets.forEach((off, col) => {
                if (p3.minusY != null && col === 0) {
                    checkPoint(base + off, p3.minusY, { zone: 'p3', q, col, val: '-' });
                }
                if (p3.commaY != null && Array.isArray(p3.commaCols) && p3.commaCols.includes(col)) {
                    checkPoint(base + off, p3.commaY, { zone: 'p3', q, col, val: ',' });
                }
                for (let d = 0; d < 10; d++) {
                    checkPoint(base + off, p3.startY + d * p3.stepY, { zone: 'p3', q, col, val: String(d) });
                }
            });
        }
    }

    return best;
};


window.ham_26_9_7_ap_dung_trang_thai_o = function (key, detectedMarked, detectedScore = 0) {
    const state = window.OMR_BubbleStates?.[key];
    if (state === 'blocked') {
        return { marked: false, score: 0, blocked: true };
    }
    if (state === 'force_on') {
        return { marked: true, score: Math.max(Number(detectedScore) || 0, 0.99), blocked: false };
    }
    return { marked: Boolean(detectedMarked), score: Number(detectedScore) || 0, blocked: false };
};


window.ham_26_9_8_ap_dung_thao_tac_o = function (hit) {
    if (!hit) return;
    const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
    const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
    const cauTruc = window.OMR_CurrentTask?.cau_truc_diem || {};
    const key = typeof window.ham_26_9_5_tao_key_o === 'function' ? window.ham_26_9_5_tao_key_o(hit) : '';

    window.OMR_BubbleStates = window.OMR_BubbleStates || {};
    window.OMR_ManualBubbleOverrides = window.OMR_ManualBubbleOverrides || {};

    let moTa = '';
    let forceRemove = false;

    if (window.OMR_EditAction === 'block' && key) {
        if (window.OMR_BubbleStates[key] === 'blocked') {
            delete window.OMR_BubbleStates[key];
            delete window.OMR_ManualBubbleOverrides[key];
            moTa = `Đã mở lại ô ${key}`;
        } else {
            window.OMR_BubbleStates[key] = 'blocked';
            window.OMR_ManualBubbleOverrides[key] = 'blocked';
            forceRemove = true;
            moTa = `Đã loại ô tô (${key}) -> coi như không tô`;
        }
    } else if (key && window.OMR_BubbleStates[key] === 'blocked') {
        delete window.OMR_BubbleStates[key];
        delete window.OMR_ManualBubbleOverrides[key];
    }

    if (hit.zone === 'sbd') {
        const el = document.getElementById('kq_sbd');
        const cols = template?.sbd?.ToSBD?.xs?.length || 8;
        const arr = (el?.value || '').padEnd(cols, '?').slice(0, cols).split('');
        if (forceRemove) {
            if (arr[hit.col] === hit.val) arr[hit.col] = '?';
        } else {
            const isSame = arr[hit.col] === hit.val;
            arr[hit.col] = isSame ? '?' : hit.val;
            if (key) {
                if (isSame) {
                    delete window.OMR_BubbleStates[key];
                    delete window.OMR_ManualBubbleOverrides[key];
                } else {
                    window.OMR_BubbleStates[key] = 'force_on';
                    window.OMR_ManualBubbleOverrides[key] = 'force_on';
                }
            }
            moTa = isSame ? `Xóa tô SBD cột ${hit.col + 1}` : `Tô SBD cột ${hit.col + 1} = ${hit.val}`;
        }
        if (el) el.value = arr.join('');
    } else if (hit.zone === 'made') {
        const el = document.getElementById('kq_made');
        const cols = Math.min(4, template?.maDe?.ToMaDe?.xs?.length || 4);
        const arr = (el?.value || '').padEnd(cols, '?').slice(0, cols).split('');
        if (forceRemove) {
            if (arr[hit.col] === hit.val) arr[hit.col] = '?';
        } else {
            const isSame = arr[hit.col] === hit.val;
            arr[hit.col] = isSame ? '?' : hit.val;
            if (key) {
                if (isSame) {
                    delete window.OMR_BubbleStates[key];
                    delete window.OMR_ManualBubbleOverrides[key];
                } else {
                    window.OMR_BubbleStates[key] = 'force_on';
                    window.OMR_ManualBubbleOverrides[key] = 'force_on';
                }
            }
            moTa = isSame ? `Xóa tô Mã đề cột ${hit.col + 1}` : `Tô Mã đề cột ${hit.col + 1} = ${hit.val}`;
        }
        if (el) el.value = arr.join('');
    } else if (hit.zone === 'p1') {
        const el = document.getElementById('kq_tho_p1');
        const soCau = cauTruc.p1_so_cau || template?.part1?.maxQuestions || 40;
        const rawItems = (el?.value || '').trim().split(/\s{2,}/).filter(Boolean);
        const ansArr = Array.from({ length: soCau }, (_, i) => {
            const part = rawItems[i]?.split('.')[1]?.trim();
            return part || '_';
        });
        if (forceRemove) {
            if (ansArr[hit.q] === hit.val) ansArr[hit.q] = '_';
        } else {
            const isSame = ansArr[hit.q] === hit.val;
            ansArr[hit.q] = isSame ? '_' : hit.val;
            if (key) {
                if (isSame) {
                    delete window.OMR_BubbleStates[key];
                    delete window.OMR_ManualBubbleOverrides[key];
                } else {
                    window.OMR_BubbleStates[key] = 'force_on';
                    window.OMR_ManualBubbleOverrides[key] = 'force_on';
                }
            }
            moTa = isSame ? `Xóa tô P.I Câu ${hit.q + 1}` : `Tô P.I Câu ${hit.q + 1} = ${hit.val}`;
        }
        if (el) el.value = ansArr.map((v, i) => `${i + 1}.${v}`).join('  ');
    } else if (hit.zone === 'p2') {
        const el = document.getElementById('kq_tho_p2');
        const soCau = cauTruc.p2_so_cau || template?.part2?.questionXs?.length || 8;
        const circledNums = ['❶', '❷', '❸', '❹', '❺', '❻', '❼', '❽'];
        const subNames = ['a', 'b', 'c', 'd'];
        const rawItems = (el?.value || '').trim().split(/\s{2,}|\|/).filter(Boolean);
        const ansArr = Array.from({ length: soCau }, (_, i) => {
            let cleaned = (rawItems[i] || '').trim().replace(/^[①②③④⑤⑥⑦⑧❶❷❸❹❺❻❼❽]\s*/, '');
            if (/^\d+\./.test(cleaned)) cleaned = cleaned.slice(cleaned.indexOf('.') + 1);
            return (cleaned || '____').padEnd(4, '_').slice(0, 4);
        });
        const chars = ansArr[hit.q].split('');
        if (forceRemove) {
            if (chars[hit.sub] === hit.val) chars[hit.sub] = '_';
        } else {
            const isSame = chars[hit.sub] === hit.val;
            chars[hit.sub] = isSame ? '_' : hit.val;
            if (key) {
                if (isSame) {
                    delete window.OMR_BubbleStates[key];
                    delete window.OMR_ManualBubbleOverrides[key];
                } else {
                    window.OMR_BubbleStates[key] = 'force_on';
                    window.OMR_ManualBubbleOverrides[key] = 'force_on';
                }
            }
            moTa = isSame
                ? `Xóa tô P.II Câu ${hit.q + 1}${subNames[hit.sub]}`
                : `Tô P.II Câu ${hit.q + 1}${subNames[hit.sub]} = ${hit.val}`;
        }
        ansArr[hit.q] = chars.join('');
        if (el) {
            el.value = ansArr.map((str, i) => `${circledNums[i] || `(${i + 1})`}${str}`).join('     ');
        }
    } else if (hit.zone === 'p3') {
        const el = document.getElementById('kq_tho_p3');
        const p3 = template?.part3;
        const soCau = cauTruc.p3_so_cau || p3?.baseXs?.length || 6;
        const circledNums = ['❶', '❷', '❸', '❹', '❺', '❻'];

        window.OMR_Part3_Cells = window.OMR_Part3_Cells || [];
        let cells = Array.isArray(window.OMR_Part3_Cells[hit.q]) ? [...window.OMR_Part3_Cells[hit.q]] : [];

        if (cells.length === 0 && p3) {
            const rawItems = (el?.value || '').trim().split(/\s{2,}|\|/).filter(Boolean);
            let curStr = (rawItems[hit.q] || '').trim().replace(/^[①②③④⑤⑥❶❷❸❹❺❻]\s*/, '');
            if (/^\d+\./.test(curStr)) curStr = curStr.slice(curStr.indexOf('.') + 1);
            curStr = curStr.replace(/\s/g, '').replace(/\./g, ',');
            if (curStr && curStr !== '_') {
                const base = p3.baseXs[hit.q];
                let cIdx = 0;
                if (curStr.startsWith('-') && p3.minusY != null) {
                    cells.push({ x: base + p3.colOffsets[cIdx++], y: p3.minusY });
                }
                const body = curStr.startsWith('-') ? curStr.slice(1) : curStr;
                for (let k = 0; k < body.length && cIdx < p3.colOffsets.length; k++) {
                    const ch = body.charAt(k);
                    if (ch === ',' && p3.commaY != null) {
                        cells.push({ x: base + p3.colOffsets[cIdx++], y: p3.commaY });
                    } else {
                        const dVal = parseInt(ch, 10);
                        if (!Number.isNaN(dVal)) {
                            cells.push({ x: base + p3.colOffsets[cIdx++], y: p3.startY + dVal * p3.stepY });
                        }
                    }
                }
            }
        }

        if (forceRemove) {
            cells = cells.filter(pt => !(Math.abs(pt.x - hit.x) < 6 && Math.abs(pt.y - hit.y) < 6));
        } else {
            const exactIdx = cells.findIndex(pt => Math.abs(pt.x - hit.x) < 4 && Math.abs(pt.y - hit.y) < 4);
            let isRemoved = false;
            if (exactIdx >= 0) {
                cells.splice(exactIdx, 1);
                isRemoved = true;
                if (key) {
                    delete window.OMR_BubbleStates[key];
                    delete window.OMR_ManualBubbleOverrides[key];
                }
            } else {
                cells = cells.filter(pt => Math.abs(pt.x - hit.x) >= 4);
                cells.push({ x: hit.x, y: hit.y });
                if (key) {
                    window.OMR_BubbleStates[key] = 'force_on';
                    window.OMR_ManualBubbleOverrides[key] = 'force_on';
                }
            }
            moTa = isRemoved ? `Xóa tô P.III Câu ${hit.q + 1} (${hit.val})` : `Tô P.III Câu ${hit.q + 1} (${hit.val})`;
        }

        cells.sort((a, b) => a.x - b.x);
        window.OMR_Part3_Cells[hit.q] = cells;

        const decoded = cells.map(pt => {
            if (p3.minusY != null && Math.abs(pt.y - p3.minusY) < 6) return '-';
            if (p3.commaY != null && Math.abs(pt.y - p3.commaY) < 6) return ',';
            const digit = Math.round((pt.y - p3.startY) / p3.stepY);
            return (digit >= 0 && digit <= 9) ? String(digit) : '';
        }).join('');
        const finalVal = decoded && decoded !== '-' ? decoded : '_';

        const rawItems = (el?.value || '').trim().split(/\s{2,}|\|/).filter(Boolean);
        const ansArr = Array.from({ length: soCau }, (_, i) => {
            if (i === hit.q) return finalVal;
            let cleaned = (rawItems[i] || '').trim().replace(/^[①②③④⑤⑥❶❷❸❹❺❻]\s*/, '');
            if (/^\d+\./.test(cleaned)) cleaned = cleaned.slice(cleaned.indexOf('.') + 1);
            return cleaned || '_';
        });
        if (el) {
            el.value = ansArr.map((v, i) => `${circledNums[i] || `(${i + 1})`}${v}`).join('     ');
        }
    }

    const editBar = document.getElementById('omr_confirm_edit_bar');
    const editMsg = document.getElementById('omr_confirm_edit_msg');
    if (editBar) editBar.style.display = 'flex';
    if (editMsg) editMsg.innerText = `✏️ ${moTa}. Lưu cập nhật tô mới?`;

    const logBox = document.getElementById('omr_scan_logs');
    if (logBox && moTa) {
        logBox.insertAdjacentHTML('beforeend', `<div style="color:#ffd600;">✏️ ${moTa}</div>`);
        logBox.scrollTop = logBox.scrollHeight;
    }

    if (typeof window.ham_26_6_cham_diem === 'function') {
        window.ham_26_6_cham_diem({ silentNoKey: true });
    }
};






window.ham_26_9_9_luu_cap_nhat_to = async function () {
    let savedFileName = '';

    if (typeof window.ham_26_9_13_ve_len_anh_phieu === 'function') {
        await window.ham_26_9_13_ve_len_anh_phieu();
    }

    if (typeof window.ham_26_9_14_tai_anh_phieu_da_sua === 'function') {
        savedFileName = window.ham_26_9_14_tai_anh_phieu_da_sua() || '';
    }

    // Sau khi đã vẽ trực tiếp lên ảnh phiếu, xóa trạng thái ép/chặn tạm thời để quét lại đọc đúng trên ảnh mới
    window.OMR_BubbleStates = {};
    window.OMR_ManualBubbleOverrides = {};

    const snap = window.ham_26_9_2_chup_snapshot_hien_tai();
    window.OMR_SavedScanSnapshot = snap;
    window.OMR_SavedManualEdits = JSON.parse(JSON.stringify(snap));

    const editBar = document.getElementById('omr_confirm_edit_bar');
    if (editBar) editBar.style.display = 'none';

    const status = document.getElementById('omr_camera_status');
    if (status) {
        status.innerText = savedFileName
            ? `✅ Đã lưu & tải ảnh mới: ${savedFileName} (giữ nguyên ảnh gốc)`
            : "✅ Đã lưu cập nhật tô/xóa thẳng lên ảnh phiếu!";
        status.style.background = "#198754";
    }

    const logBox = document.getElementById('omr_scan_logs');
    if (logBox) {
        logBox.insertAdjacentHTML(
            'beforeend',
            `<div style="color:#00ff00; font-weight:bold;">💾 Đã lưu cập nhật tô/xóa trực tiếp lên ảnh phiếu${savedFileName ? ` (${savedFileName})` : ''}!</div>`
        );
        logBox.scrollTop = logBox.scrollHeight;
    }

    if (window.OMR_IsEditingBubbles) {
        window.OMR_IsEditingBubbles = false;
        const container = document.getElementById('omr_camera_container');
        if (container) container.style.cursor = "grab";
        if (typeof window.ham_26_9_1_cap_nhat_nut_che_do === 'function') {
            window.ham_26_9_1_cap_nhat_nut_che_do();
        }
    }

    const imgEl = document.getElementById('omr_static_image');
    if (imgEl && imgEl.style.display !== 'none' && imgEl.naturalWidth > 0 && typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
        window.ham_26_5_loi_nhan_dien_homography(imgEl);
    } else if (typeof window.ham_26_6_cham_diem === 'function') {
        window.ham_26_6_cham_diem({ silentNoKey: true });
    }
};



window.ham_26_9_10_huy_cap_nhat_to = function () {
    const snap = window.OMR_SavedScanSnapshot;
    if (snap) {
        if (document.getElementById('kq_sbd')) document.getElementById('kq_sbd').value = snap.sbd;
        if (document.getElementById('kq_made')) document.getElementById('kq_made').value = snap.made;
        if (document.getElementById('kq_tho_p1')) document.getElementById('kq_tho_p1').value = snap.p1;
        if (document.getElementById('kq_tho_p2')) document.getElementById('kq_tho_p2').value = snap.p2;
        if (document.getElementById('kq_tho_p3')) document.getElementById('kq_tho_p3').value = snap.p3;
        window.OMR_Part3_Cells = JSON.parse(JSON.stringify(snap.part3Cells || []));
        window.OMR_BubbleStates = JSON.parse(JSON.stringify(snap.bubbleStates || {}));
        window.OMR_ManualBubbleOverrides = JSON.parse(JSON.stringify(snap.overrides || {}));
    }

    const editBar = document.getElementById('omr_confirm_edit_bar');
    if (editBar) editBar.style.display = 'none';

    if (typeof window.ham_26_6_cham_diem === 'function') {
        window.ham_26_6_cham_diem({ silentNoKey: true });
    }
};





window.ham_26_9_11_thiet_lap_to_truc_tiep = function () {
    const container = document.getElementById('omr_camera_container');
    if (!container || container.dataset.directPaintBound === '1') return;
    container.dataset.directPaintBound = '1';

    container.addEventListener('click', function (e) {
        if (!window.OMR_IsEditingBubbles || window.OMR_IsPicking || window.OMR_JustDragged) return;

        const canvas = document.getElementById('omr_canvas_debug');
        if (!canvas || !canvas.width || typeof window.OMR_InvMapPoint !== 'function') return;

        // Tính chính xác tọa độ trên canvas kể cả khi đang zoom hoặc kéo pan
        const rect = canvas.getBoundingClientRect();
        const scale = Math.min(rect.width / canvas.width, rect.height / canvas.height);
        const offsetX = (rect.width - canvas.width * scale) / 2;
        const offsetY = (rect.height - canvas.height * scale) / 2;

        const imgX = (e.clientX - rect.left - offsetX) / scale;
        const imgY = (e.clientY - rect.top - offsetY) / scale;
        if (imgX < 0 || imgX > canvas.width || imgY < 0 || imgY > canvas.height) return;

        const refPt = window.OMR_InvMapPoint(imgX, imgY);
        const hit = window.ham_26_9_6_tim_o_gan_nhat(refPt.x, refPt.y);
        if (hit) {
            window.ham_26_9_8_ap_dung_thao_tac_o(hit);
        }
    });
};


window.ham_26_9_12_lay_khoa_anh_hien_tai = function () {
    const imgEl = document.getElementById('omr_static_image');
    const src = imgEl?.src || '';
    if (!src) return '';
    let hash = 0;
    const sample = src.length > 4000 ? (src.slice(0, 2000) + src.slice(-2000)) : src;
    for (let i = 0; i < sample.length; i++) {
        hash = ((hash << 5) - hash + sample.charCodeAt(i)) | 0;
    }
    const taskId = window.OMR_CurrentTask?.ma_nhiem_vu || 'default';
    return `omr_img_edit_${taskId}_${Math.abs(hash)}`;
};

window.ham_26_9_13_ve_len_anh_phieu = async function () {
    const imgEl = document.getElementById('omr_static_image');
    if (!imgEl || !imgEl.src) return;

    const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
    const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
    const cauTruc = window.OMR_CurrentTask?.cau_truc_diem || {};
    if (!template) return;

    await new Promise((resolve) => {
        if (imgEl.complete && imgEl.naturalWidth > 0) return resolve();
        imgEl.addEventListener('load', resolve, { once: true });
    });

    const w = imgEl.naturalWidth;
    const h = imgEl.naturalHeight;
    if (!w || !h) return;

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(imgEl, 0, 0, w, h);

    const sx = w / (template.refWidth || 1552);
    const sy = h / (template.refHeight || 2254);
    const rFill = Math.max(6, Math.round(12 * ((sx + sy) / 2)));

    const toPx = (refX, refY) => ({
        x: refX * sx,
        y: refY * sy
    });

    // Tô đen các ô đang ở trạng thái 'force_on' (mới tô thêm)
    // Tẩy trắng (nét nền giấy) các ô đang ở trạng thái 'blocked' (loại ô tô)
    const states = window.OMR_BubbleStates || {};
    const veO = (refX, refY, mode) => {
        const pt = toPx(refX, refY);
        ctx.save();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rFill, 0, Math.PI * 2);
        if (mode === 'force_on') {
            ctx.fillStyle = '#181818';
            ctx.fill();
        } else if (mode === 'blocked') {
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.strokeStyle = '#d0d7de';
            ctx.lineWidth = Math.max(1.5, Math.round(rFill * 0.14));
            ctx.stroke();
        }
        ctx.restore();
    };

    // Duyệt toàn bộ ô theo template để áp dụng những ô có trạng thái lưu tay
    if (template.sbd?.ToSBD) {
        template.sbd.ToSBD.xs.forEach((x, col) => {
            template.sbd.ToSBD.ys.forEach((y, digit) => {
                const st = states[`sbd:${col}:${digit}`];
                if (st) veO(x, y, st);
            });
        });
    }
    if (template.maDe?.ToMaDe) {
        template.maDe.ToMaDe.xs.slice(0, 4).forEach((x, col) => {
            template.maDe.ToMaDe.ys.forEach((y, digit) => {
                const st = states[`made:${col}:${digit}`];
                if (st) veO(x, y, st);
            });
        });
    }
    if (template.part1) {
        const p1 = template.part1;
        const soCau = cauTruc.p1_so_cau || p1.maxQuestions || 40;
        const perBlock = p1.perBlock || 10;
        const labels = p1.labels || ['A', 'B', 'C', 'D'];
        for (let q = 0; q < soCau; q++) {
            const offsetX = p1.blockOffsets[Math.floor(q / perBlock)] ?? 0;
            const y = p1.startY + (q % perBlock) * p1.stepY;
            p1.colXs.forEach((bx, idx) => {
                const st = states[`p1:${q}:${labels[idx]}`];
                if (st) veO(bx + offsetX, y, st);
            });
        }
    }
    if (template.part2) {
        const p2 = template.part2;
        const soCau = cauTruc.p2_so_cau || p2.questionXs?.length || 8;
        const labels = p2.labels || ['Đ', 'S'];
        for (let q = 0; q < soCau; q++) {
            const xs = p2.questionXs?.[q];
            if (!xs) continue;
            for (let sub = 0; sub < 4; sub++) {
                const y = p2.startY + sub * p2.stepY;
                const stD = states[`p2:${q}:${sub}:${labels[0]}`];
                const stS = states[`p2:${q}:${sub}:${labels[1]}`];
                if (stD) veO(xs[0], y, stD);
                if (stS) veO(xs[1], y, stS);
            }
        }
    }
    if (template.part3) {
        const p3 = template.part3;
        const soCau = cauTruc.p3_so_cau || p3.baseXs?.length || 6;
        for (let q = 0; q < soCau; q++) {
            const base = p3.baseXs?.[q];
            if (base == null) continue;
            p3.colOffsets.forEach((off, col) => {
                if (p3.minusY != null && col === 0) {
                    const st = states[`p3:${q}:minus`];
                    if (st) veO(base + off, p3.minusY, st);
                }
                if (p3.commaY != null && Array.isArray(p3.commaCols) && p3.commaCols.includes(col)) {
                    const st = states[`p3:${q}:${col}:comma`];
                    if (st) veO(base + off, p3.commaY, st);
                }
                for (let d = 0; d < 10; d++) {
                    const st = states[`p3:${q}:${col}:${d}`];
                    if (st) veO(base + off, p3.startY + d * p3.stepY, st);
                }
            });
        }
    }

    const updatedDataUrl = c.toDataURL('image/jpeg', 0.95);
    imgEl.onload = null;
    imgEl.src = updatedDataUrl;
    window.OMR_LastBakedImage = updatedDataUrl;

    // Lưu bản sửa theo khóa ảnh vào bộ nhớ trình duyệt để lần sau mở lại ảnh vẫn giữ nguyên
    const keyImg = window.ham_26_9_12_lay_khoa_anh_hien_tai();
    if (keyImg) {
        window.OMR_SavedImageEdits = window.OMR_SavedImageEdits || {};
        const payload = {
            bubbleStates: window.OMR_BubbleStates || {},
            overrides: window.OMR_ManualBubbleOverrides || {}
        };
        window.OMR_SavedImageEdits[keyImg] = payload;
        try {
            localStorage.setItem(keyImg, JSON.stringify(payload));
        } catch (_) { }
    }
};



window.ham_26_9_14_tai_anh_phieu_da_sua = function () {
    const dataUrl = window.OMR_LastBakedImage || document.getElementById('omr_static_image')?.src;
    if (!dataUrl || !dataUrl.startsWith('data:image')) return '';

    const sbd = (document.getElementById('kq_sbd')?.value || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const made = (document.getElementById('kq_made')?.value || '').replace(/[^a-zA-Z0-9_-]/g, '');

    // Lấy tên file hiện tại, bỏ hậu tố trùng tên của trình duyệt dạng " (1)", " (2)"
    let rawName = (window.OMR_CurrentImageName || 'phieu_omr')
        .trim()
        .replace(/\s*\(\d+\)$/, '');

    // Nếu là ảnh đã sửa từ lần trước -> cắt bỏ toàn bộ đoạn hậu tố cập nhật cũ (_SBD_..._MD_..._da_sua)
    if (/(_da_sua|_cap_nhat)/i.test(rawName)) {
        rawName = rawName.replace(/(?:_SBD_[a-zA-Z0-9-]+)?(?:_MD_[a-zA-Z0-9-]+)?(?:_da_sua|_cap_nhat).*$/i, '');
    }

    const baseName = (rawName || 'phieu_omr').replace(/[^a-zA-Z0-9_-]/g, '_');

    const suffix = [sbd ? `SBD_${sbd}` : '', made ? `MD_${made}` : '', 'da_sua']
        .filter(Boolean)
        .join('_');
    const newFileName = `${baseName}_${suffix}.jpg`;

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = newFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    return newFileName;
};











window.OMR_BatchItems = [];
window.OMR_BatchIndex = -1;

window.ham_26_10_1_tra_cuu_hoc_sinh = function (sbd) {
    const cleanSbd = String(sbd || '').trim();
    if (!cleanSbd) return { hoTen: '', lop: '' };

    const ds = window.OMR_CurrentTask?.danh_sach_hoc_sinh
        || window.OMR_StudentList
        || window.DS_HOC_SINH
        || [];

    if (Array.isArray(ds) && ds.length > 0) {
        const found = ds.find((hs) => {
            const ma = String(hs.sbd || hs.so_bao_danh || hs.ma_hs || '').trim();
            return ma === cleanSbd || ma.replace(/^0+/, '') === cleanSbd.replace(/^0+/, '');
        });
        if (found) {
            return {
                hoTen: String(found.ho_ten || found.hoTen || found.ten || '').trim(),
                lop: String(found.lop || found.ten_lop || found.class || '').trim()
            };
        }
    }
    return { hoTen: '', lop: '' };
};

window.ham_26_10_2_tao_ten_file_phieu = function (item) {
    const cleanPart = (str, fallback) => {
        const val = String(str ?? '')
            .trim()
            .replace(/[\\/:*?"<>|]+/g, '')
            .replace(/\s+/g, ' ');
        return val || fallback;
    };

    const sbd = cleanPart(item?.sbd || document.getElementById('kq_sbd')?.value, 'KhongSBD');
    const infoHs = window.ham_26_10_1_tra_cuu_hoc_sinh(sbd);
    const hoTen = cleanPart(item?.hoTen || infoHs.hoTen, 'ChuaRoTen');
    const lop = cleanPart(item?.lop || infoHs.lop, 'ChuaRoLop');
    const maDe = cleanPart(item?.maDe || document.getElementById('kq_made')?.value, 'KhongMaDe');

    const rawDiem = item?.tongDiem != null
        ? (Math.round(Number(item.tongDiem) * 100) / 100).toString().replace('.', ',')
        : (document.getElementById('kq_tong_diem')?.innerText || '').trim();
    const diem = cleanPart(rawDiem === '-.-' ? '' : rawDiem, '0');

    return `${sbd}-${hoTen}-${lop}-${maDe}-${diem}.jpg`;
};

window.ham_26_10_3_xuat_anh_da_cham_dataurl = function () {
    const imgEl = document.getElementById('omr_static_image');
    const debugCanvas = document.getElementById('omr_canvas_debug');
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return '';

    const outCanvas = document.createElement('canvas');
    outCanvas.width = imgEl.naturalWidth;
    outCanvas.height = imgEl.naturalHeight;
    const ctx = outCanvas.getContext('2d');

    ctx.drawImage(imgEl, 0, 0, outCanvas.width, outCanvas.height);

    if (debugCanvas && debugCanvas.width > 0 && debugCanvas.height > 0) {
        ctx.drawImage(debugCanvas, 0, 0, outCanvas.width, outCanvas.height);
    }

    const sbd = (document.getElementById('kq_sbd')?.value || '').trim() || 'KhongSBD';
    const maDe = (document.getElementById('kq_made')?.value || '').trim() || 'KhongMaDe';
    const tongDiem = (document.getElementById('kq_tong_diem')?.innerText || '').trim() || '0';
    const infoHs = window.ham_26_10_1_tra_cuu_hoc_sinh(sbd);
    const hoTen = (infoHs.hoTen || '').trim() || 'Chưa rõ tên';

    const mainLine = `SBD: ${sbd} - ${hoTen} - Mã đề: ${maDe} - Điểm: ${tongDiem}`;

    const boxH = Math.max(46, Math.round(outCanvas.height * 0.026));
    const boxY = Math.max(8, Math.round(outCanvas.height * 0.008));

    let fontMain = Math.max(18, Math.round(boxH * 0.54));
    ctx.save();
    ctx.font = `bold ${fontMain}px Arial, sans-serif`;

    const maxTextW = outCanvas.width * 0.92;
    let measuredMainW = ctx.measureText(mainLine).width;
    while (measuredMainW > maxTextW && fontMain > 11) {
        fontMain -= 1;
        ctx.font = `bold ${fontMain}px Arial, sans-serif`;
        measuredMainW = ctx.measureText(mainLine).width;
    }

    const boxW = Math.min(outCanvas.width * 0.96, Math.max(measuredMainW + 36, Math.round(outCanvas.width * 0.50)));
    const boxX = (outCanvas.width - boxW) / 2;
    const centerX = outCanvas.width / 2;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(2, Math.round(outCanvas.width * 0.002));
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4ade80';
    ctx.font = `bold ${fontMain}px Arial, sans-serif`;
    ctx.fillText(mainLine, centerX, boxY + boxH / 2);

    ctx.restore();

    return outCanvas.toDataURL('image/jpeg', 0.94);
};

window.ham_26_10_4_cap_nhat_ket_qua_phieu_hien_tai = function (resultObj) {
    if (window.OMR_BatchIndex < 0 || !window.OMR_BatchItems[window.OMR_BatchIndex]) return;

    const item = window.OMR_BatchItems[window.OMR_BatchIndex];
    const infoHs = window.ham_26_10_1_tra_cuu_hoc_sinh(resultObj.sbd);

    item.graded = true;
    item.sbd = resultObj.sbd || '';
    item.hoTen = infoHs.hoTen || '';
    item.lop = infoHs.lop || '';
    item.maDe = resultObj.maDe || '';
    item.arr_p1 = [...(resultObj.arr_p1 || [])];
    item.arr_p2 = [...(resultObj.arr_p2 || [])];
    item.arr_p3 = [...(resultObj.arr_p3 || [])];
    item.diemP1 = Number(resultObj.diemP1 || 0);
    item.diemP2 = Number(resultObj.diemP2 || 0);
    item.diemP3 = Number(resultObj.diemP3 || 0);
    item.tongDiem = Number(resultObj.tongDiem || 0);
    item.soDungP1 = Number(resultObj.soDungP1 || 0);
    item.soDungP3 = Number(resultObj.soDungP3 || 0);
    item.chiTietText = resultObj.chiTietText || '';
    item.gradedImageDataUrl = window.ham_26_10_3_xuat_anh_da_cham_dataurl();

    window.ham_26_10_5_cap_nhat_thanh_dieu_huong();
};

window.ham_26_10_5_cap_nhat_thanh_dieu_huong = function () {
    const bar = document.getElementById('omr_batch_nav_bar');
    const counter = document.getElementById('omr_batch_counter');
    const total = window.OMR_BatchItems.length;

    if (!bar) return;
    if (total === 0) {
        bar.style.display = 'none';
        return;
    }

    bar.style.display = 'flex';
    const curItem = window.OMR_BatchItems[window.OMR_BatchIndex];
    const doneCnt = window.OMR_BatchItems.filter(x => x.graded).length;
    const tag = curItem?.graded
        ? `✅ ${String(curItem.tongDiem).replace('.', ',')}đ`
        : '⏳ Chưa chấm';

    if (counter) {
        counter.innerText = `Phiếu ${window.OMR_BatchIndex + 1} / ${total} (Đã chấm: ${doneCnt}/${total} | ${tag})`;
    }
};

window.ham_26_10_6_nap_nhieu_anh = async function (input) {
    if (!input.files || input.files.length === 0) return;
    const files = Array.from(input.files);
    input.value = '';

    if (typeof window.ham_26_2_dong_camera === 'function') {
        window.ham_26_2_dong_camera();
    }

    const readFileAsDataURL = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const items = [];
    for (const f of files) {
        const dataUrl = await readFileAsDataURL(f);
        items.push({
            fileName: f.name,
            baseName: f.name.replace(/\.[^/.]+$/, ''),
            srcDataUrl: dataUrl,
            graded: false,
            sbd: '',
            hoTen: '',
            lop: '',
            maDe: '',
            arr_p1: [],
            arr_p2: [],
            arr_p3: [],
            diemP1: 0,
            diemP2: 0,
            diemP3: 0,
            tongDiem: 0,
            soDungP1: 0,
            soDungP3: 0,
            chiTietText: '',
            gradedImageDataUrl: ''
        });
    }

    window.OMR_BatchItems = items;
    window.OMR_BatchIndex = 0;
    window.ham_26_10_5_cap_nhat_thanh_dieu_huong();
    await window.ham_26_10_7_hien_thi_va_cham_phieu(0);
};

window.ham_26_10_7_hien_thi_va_cham_phieu = function (idx) {
    return new Promise((resolve) => {
        const total = window.OMR_BatchItems.length;
        if (idx < 0 || idx >= total) return resolve();

        window.OMR_BatchIndex = idx;
        const item = window.OMR_BatchItems[idx];
        window.OMR_CurrentImageName = item.baseName;

        ['kq_sbd', 'kq_made', 'kq_tho_p1', 'kq_tho_p2', 'kq_tho_p3'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });

        const chiTietEl = document.getElementById('kq_chi_tiet_cham');
        if (chiTietEl) {
            chiTietEl.innerHTML = '';
            chiTietEl.style.display = 'none';
        }
        const tongDiemEl = document.getElementById('kq_tong_diem');
        if (tongDiemEl) tongDiemEl.innerText = '-.-';

        const debugCanvas = document.getElementById('omr_canvas_debug');
        if (debugCanvas && debugCanvas.width && debugCanvas.height) {
            debugCanvas.getContext('2d').clearRect(0, 0, debugCanvas.width, debugCanvas.height);
        }

        window.OMR_Part3_Cells = [];
        window.OMR_BubbleStates = {};
        window.OMR_ManualBubbleOverrides = {};
        window.OMR_SavedScanSnapshot = null;

        const editBar = document.getElementById('omr_confirm_edit_bar');
        if (editBar) editBar.style.display = 'none';

        const imgEl = document.getElementById('omr_static_image');
        const videoEl = document.getElementById('omr_video_stream');
        const guideEl = document.getElementById('camera_guide');
        if (!imgEl) return resolve();

        if (videoEl) videoEl.style.display = 'none';
        if (guideEl) guideEl.style.display = 'none';
        imgEl.style.display = 'block';

        if (typeof window.ham_26_8_2_reset_zoom === 'function') {
            window.ham_26_8_2_reset_zoom();
        }
        window.ham_26_10_5_cap_nhat_thanh_dieu_huong();

        imgEl.onload = () => {
            requestAnimationFrame(() => {
                if (typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
                    window.ham_26_5_loi_nhan_dien_homography(imgEl);
                }
                setTimeout(resolve, 100);
            });
        };
        imgEl.src = item.srcDataUrl;
    });
};

window.ham_26_10_8_chuyen_phieu = async function (direction) {
    const total = window.OMR_BatchItems.length;
    if (total === 0) return;

    let nextIdx = window.OMR_BatchIndex;
    if (direction === 'first') nextIdx = 0;
    else if (direction === 'prev') nextIdx = Math.max(0, window.OMR_BatchIndex - 1);
    else if (direction === 'next') nextIdx = Math.min(total - 1, window.OMR_BatchIndex + 1);
    else if (direction === 'last') nextIdx = total - 1;

    await window.ham_26_10_7_hien_thi_va_cham_phieu(nextIdx);
};

window.ham_26_10_9_cham_tat_ca_phieu = async function () {
    const total = window.OMR_BatchItems.length;
    if (total === 0) {
        alert("Vui lòng chọn nhiều ảnh phiếu trước!");
        return;
    }

    const btn = document.getElementById('btn_cham_tat_ca');
    if (btn) {
        btn.disabled = true;
        btn.innerText = "⏳ Đang chấm 1 lượt...";
    }

    for (let i = 0; i < total; i++) {
        await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
    }

    if (btn) {
        btn.disabled = false;
        btn.innerText = "⚡ Chấm 1 lượt tất cả";
    }

    const status = document.getElementById('omr_camera_status');
    if (status) {
        status.innerText = `✅ Đã chấm xong ${total}/${total} phiếu!`;
        status.style.background = "#198754";
    }
};

// window.ham_26_10_10_luu_anh_phieu_da_cham_hien_tai = function () {
//     const dataUrl = window.ham_26_10_3_xuat_anh_da_cham_dataurl();
//     if (!dataUrl) {
//         alert("Chưa có ảnh phiếu đã chấm để lưu!");
//         return;
//     }

//     const curItem = window.OMR_BatchItems[window.OMR_BatchIndex] || null;
//     const fileName = window.ham_26_10_2_tao_ten_file_phieu(curItem);

//     const a = document.createElement('a');
//     a.href = dataUrl;
//     a.download = fileName;
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);

//     const status = document.getElementById('omr_camera_status');
//     if (status) {
//         status.innerText = `💾 Đã lưu ảnh: ${fileName}`;
//         status.style.background = "#198754";
//     }
// };

// window.ham_26_10_11_tai_tat_ca_anh_da_cham = async function () {
//     if (window.OMR_BatchItems.length === 0) {
//         window.ham_26_10_10_luu_anh_phieu_da_cham_hien_tai();
//         return;
//     }

//     for (let i = 0; i < window.OMR_BatchItems.length; i++) {
//         if (!window.OMR_BatchItems[i].graded || !window.OMR_BatchItems[i].gradedImageDataUrl) {
//             await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
//         }
//     }

//     for (let i = 0; i < window.OMR_BatchItems.length; i++) {
//         const it = window.OMR_BatchItems[i];
//         const imgUrl = it.gradedImageDataUrl || window.ham_26_10_3_xuat_anh_da_cham_dataurl();
//         if (!imgUrl) continue;
//         const fileName = window.ham_26_10_2_tao_ten_file_phieu(it);
//         const a = document.createElement('a');
//         a.href = imgUrl;
//         a.download = fileName;
//         document.body.appendChild(a);
//         a.click();
//         document.body.removeChild(a);
//         await new Promise(r => setTimeout(r, 220));
//     }
// };



window.ham_26_10_10_luu_anh_phieu_da_cham_hien_tai = function () {
    const gradedUrl = window.ham_26_10_3_xuat_anh_da_cham_dataurl();
    if (!gradedUrl) {
        alert("Chưa có ảnh phiếu đã chấm để lưu!");
        return;
    }

    const curItem = window.OMR_BatchItems?.[window.OMR_BatchIndex] || null;
    const gradedName = window.ham_26_10_2_tao_ten_file_phieu(curItem);
    const origUrl = window.ham_26_10_16_lay_anh_goc_dataurl(curItem);
    const origName = window.ham_26_10_15_tao_ten_file_anh_goc(curItem);

    const triggerDownload = (url, name) => {
        if (!url) return;
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    triggerDownload(gradedUrl, gradedName);
    if (origUrl) {
        setTimeout(() => triggerDownload(origUrl, origName), 180);
    }

    const status = document.getElementById('omr_camera_status');
    if (status) {
        status.innerText = `💾 Đã lưu: ${gradedName} & ${origName}`;
        status.style.background = "#198754";
    }
};

// window.ham_26_10_11_tai_tat_ca_anh_da_cham = async function () {
//     const folderName = typeof window.ham_26_10_14_lay_ten_thu_muc_bai_cham === 'function'
//         ? window.ham_26_10_14_lay_ten_thu_muc_bai_cham()
//         : 'CHAM_OMR';
//     const status = document.getElementById('omr_camera_status');
//     const filesToSave = [];

//     if (window.OMR_BatchItems && window.OMR_BatchItems.length > 0) {
//         for (let i = 0; i < window.OMR_BatchItems.length; i++) {
//             if (!window.OMR_BatchItems[i].graded || !window.OMR_BatchItems[i].gradedImageDataUrl) {
//                 await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
//             }
//         }
//         for (let i = 0; i < window.OMR_BatchItems.length; i++) {
//             const it = window.OMR_BatchItems[i];
//             const gradedUrl = it.gradedImageDataUrl || window.ham_26_10_3_xuat_anh_da_cham_dataurl();
//             if (gradedUrl) {
//                 filesToSave.push({
//                     fileName: window.ham_26_10_2_tao_ten_file_phieu(it),
//                     dataUrl: gradedUrl
//                 });
//             }
//             const origUrl = window.ham_26_10_16_lay_anh_goc_dataurl(it);
//             if (origUrl) {
//                 filesToSave.push({
//                     fileName: window.ham_26_10_15_tao_ten_file_anh_goc(it),
//                     dataUrl: origUrl
//                 });
//             }
//         }
//     } else {
//         const gradedUrl = window.ham_26_10_3_xuat_anh_da_cham_dataurl();
//         if (!gradedUrl) {
//             alert("Chưa có ảnh phiếu đã chấm để lưu!");
//             return;
//         }
//         const curItem = window.OMR_BatchItems?.[window.OMR_BatchIndex] || null;
//         filesToSave.push({
//             fileName: window.ham_26_10_2_tao_ten_file_phieu(curItem),
//             dataUrl: gradedUrl
//         });
//         const origUrl = window.ham_26_10_16_lay_anh_goc_dataurl(curItem);
//         if (origUrl) {
//             filesToSave.push({
//                 fileName: window.ham_26_10_15_tao_ten_file_anh_goc(curItem),
//                 dataUrl: origUrl
//             });
//         }
//     }

//     if (filesToSave.length === 0) {
//         alert("Không có ảnh nào để lưu!");
//         return;
//     }

//     const dataUrlToBlob = (dataUrl) => {
//         const parts = dataUrl.split(',');
//         const mimeMatch = parts[0].match(/:(.*?);/);
//         const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
//         const bstr = atob(parts[1]);
//         let n = bstr.length;
//         const u8arr = new Uint8Array(n);
//         while (n--) u8arr[n] = bstr.charCodeAt(n);
//         return new Blob([u8arr], { type: mime });
//     };

//     if (typeof window.showDirectoryPicker === 'function') {
//         try {
//             const rootDirHandle = await window.showDirectoryPicker({
//                 id: 'omr_desktop_root_dir',
//                 startIn: 'desktop',
//                 mode: 'readwrite'
//             });

//             const targetDirHandle = rootDirHandle.name === folderName
//                 ? rootDirHandle
//                 : await rootDirHandle.getDirectoryHandle(folderName, { create: true });

//             for (let i = 0; i < filesToSave.length; i++) {
//                 const { fileName, dataUrl } = filesToSave[i];
//                 const fileHandle = await targetDirHandle.getFileHandle(fileName, { create: true });
//                 const writable = await fileHandle.createWritable();
//                 await writable.write(dataUrlToBlob(dataUrl));
//                 await writable.close();
//             }

//             if (status) {
//                 status.innerText = `✅ Đã lưu ${filesToSave.length} file (ảnh chấm + ảnh gốc) vào "${folderName}"`;
//                 status.style.background = "#198754";
//             }
//             alert(`Đã lưu ${filesToSave.length} file (gồm cả ảnh chấm chi tiết và ảnh gốc) vào:\n${rootDirHandle.name}\\${folderName}`);
//             return;
//         } catch (err) {
//             if (err && err.name === 'AbortError') {
//                 return;
//             }
//         }
//     }

//     for (let i = 0; i < filesToSave.length; i++) {
//         const { fileName, dataUrl } = filesToSave[i];
//         const a = document.createElement('a');
//         a.href = dataUrl;
//         a.download = fileName;
//         document.body.appendChild(a);
//         a.click();
//         document.body.removeChild(a);
//         await new Promise(r => setTimeout(r, 200));
//     }

//     if (status) {
//         status.innerText = `💾 Đã tải ${filesToSave.length} file (Thư mục: ${folderName})`;
//         status.style.background = "#198754";
//     }
// };



window.ham_26_10_11_tai_tat_ca_anh_da_cham = async function () {
    const folderName = typeof window.ham_26_10_14_lay_ten_thu_muc_bai_cham === 'function'
        ? window.ham_26_10_14_lay_ten_thu_muc_bai_cham()
        : 'CHAM_OMR';
    const status = document.getElementById('omr_camera_status');
    const filesToSave = [];
    const usedFileNames = new Set();

    const pushUniqueFile = (fileName, dataUrl) => {
        if (!dataUrl || !fileName) return;
        const extIdx = fileName.lastIndexOf('.');
        const stem = extIdx > 0 ? fileName.slice(0, extIdx) : fileName;
        const ext = extIdx > 0 ? fileName.slice(extIdx) : '.jpg';

        let finalName = fileName;
        let idx = 2;
        while (usedFileNames.has(finalName.toLowerCase())) {
            finalName = `${stem}_${String(idx).padStart(2, '0')}${ext}`;
            idx++;
        }
        usedFileNames.add(finalName.toLowerCase());
        filesToSave.push({ fileName: finalName, dataUrl });
    };

    if (window.OMR_BatchItems && window.OMR_BatchItems.length > 0) {
        for (let i = 0; i < window.OMR_BatchItems.length; i++) {
            if (!window.OMR_BatchItems[i].graded || !window.OMR_BatchItems[i].gradedImageDataUrl) {
                await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
            }
        }
        for (let i = 0; i < window.OMR_BatchItems.length; i++) {
            const it = window.OMR_BatchItems[i];
            const gradedUrl = it.gradedImageDataUrl || window.ham_26_10_3_xuat_anh_da_cham_dataurl();
            if (gradedUrl) {
                pushUniqueFile(window.ham_26_10_2_tao_ten_file_phieu(it), gradedUrl);
            }
            const origUrl = window.ham_26_10_16_lay_anh_goc_dataurl(it);
            if (origUrl) {
                pushUniqueFile(window.ham_26_10_15_tao_ten_file_anh_goc(it, usedFileNames), origUrl);
            }
        }
    } else {
        const gradedUrl = window.ham_26_10_3_xuat_anh_da_cham_dataurl();
        if (!gradedUrl) {
            alert("Chưa có ảnh phiếu đã chấm để lưu!");
            return;
        }
        const curItem = window.OMR_BatchItems?.[window.OMR_BatchIndex] || null;
        pushUniqueFile(window.ham_26_10_2_tao_ten_file_phieu(curItem), gradedUrl);
        const origUrl = window.ham_26_10_16_lay_anh_goc_dataurl(curItem);
        if (origUrl) {
            pushUniqueFile(window.ham_26_10_15_tao_ten_file_anh_goc(curItem, usedFileNames), origUrl);
        }
    }

    if (filesToSave.length === 0) {
        alert("Không có ảnh nào để lưu!");
        return;
    }

    const dataUrlToBlob = (dataUrl) => {
        const parts = dataUrl.split(',');
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) u8arr[n] = bstr.charCodeAt(n);
        return new Blob([u8arr], { type: mime });
    };

    if (typeof window.showDirectoryPicker === 'function') {
        try {
            const rootDirHandle = await window.showDirectoryPicker({
                id: 'omr_desktop_root_dir',
                startIn: 'desktop',
                mode: 'readwrite'
            });

            const targetDirHandle = rootDirHandle.name === folderName
                ? rootDirHandle
                : await rootDirHandle.getDirectoryHandle(folderName, { create: true });

            for (let i = 0; i < filesToSave.length; i++) {
                const { fileName, dataUrl } = filesToSave[i];
                const fileHandle = await targetDirHandle.getFileHandle(fileName, { create: true });
                const writable = await fileHandle.createWritable();
                await writable.write(dataUrlToBlob(dataUrl));
                await writable.close();
            }

            if (status) {
                status.innerText = `✅ Đã lưu ${filesToSave.length} file (ảnh chấm + ảnh gốc) vào "${folderName}"`;
                status.style.background = "#198754";
            }
            alert(`Đã lưu ${filesToSave.length} file (gồm cả ảnh chấm chi tiết và ảnh gốc) vào:\n${rootDirHandle.name}\\${folderName}`);
            return;
        } catch (err) {
            if (err && err.name === 'AbortError') {
                return;
            }
        }
    }

    for (let i = 0; i < filesToSave.length; i++) {
        const { fileName, dataUrl } = filesToSave[i];
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        await new Promise(r => setTimeout(r, 200));
    }

    if (status) {
        status.innerText = `💾 Đã tải ${filesToSave.length} file (Thư mục: ${folderName})`;
        status.style.background = "#198754";
    }
};





window.ham_26_10_12_dam_bao_thu_vien_xlsx = function () {
    return new Promise((resolve, reject) => {
        if (window.XLSX) return resolve(window.XLSX);
        const s = document.createElement('script');
        s.src = 'https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js';
        s.onload = () => resolve(window.XLSX);
        s.onerror = () => reject(new Error('Không tải được thư viện xuất Excel (SheetJS).'));
        document.head.appendChild(s);
    });
};

window.ham_26_10_13_xuat_excel_zipgrade = async function () {
    const task = window.OMR_CurrentTask || {};
    const keys = window.OMR_CurrentKeys || [];
    const cauTruc = task.cau_truc_diem || {};

    let records = window.OMR_BatchItems.filter(x => x.graded);
    if (records.length === 0) {
        const sbd = (document.getElementById('kq_sbd')?.value || '').trim();
        const maDe = (document.getElementById('kq_made')?.value || '').trim();
        if (!sbd && !maDe) {
            alert("Chưa có dữ liệu phiếu đã chấm để xuất Excel!");
            return;
        }
        window.ham_26_6_cham_diem({ silentNoKey: true });
        records = window.OMR_BatchItems.filter(x => x.graded);
        if (records.length === 0) {
            const infoHs = window.ham_26_10_1_tra_cuu_hoc_sinh(sbd);
            records = [{
                fileName: window.OMR_CurrentImageName || 'phieu_le.jpg',
                sbd,
                hoTen: infoHs.hoTen,
                lop: infoHs.lop,
                maDe,
                arr_p1: [],
                arr_p2: [],
                arr_p3: [],
                diemP1: 0,
                diemP2: 0,
                diemP3: 0,
                tongDiem: parseFloat((document.getElementById('kq_tong_diem')?.innerText || '0').replace(',', '.')) || 0,
                soDungP1: 0,
                soDungP3: 0,
                chiTietText: document.getElementById('kq_chi_tiet_cham')?.innerText || ''
            }];
        }
    }

    const XLSX = await window.ham_26_10_12_dam_bao_thu_vien_xlsx();
    const wb = XLSX.utils.book_new();

    const nP1 = cauTruc.p1_so_cau || Math.max(0, ...records.map(r => (r.arr_p1 || []).length));
    const nP2 = cauTruc.p2_so_cau || Math.max(0, ...records.map(r => (r.arr_p2 || []).length));
    const nP3 = cauTruc.p3_so_cau || Math.max(0, ...records.map(r => (r.arr_p3 || []).length));

    // SHEET 1: KẾT QUẢ ĐIỂM, ĐÁP ÁN CHỌN TỪNG CÂU & CHẤM CHI TIẾT TỪNG HỌC SINH
    const headerS1 = [
        'STT', 'SBD', 'Họ và tên', 'Lớp', 'Mã đề',
        'Tổng điểm', 'Điểm P.I', 'Điểm P.II', 'Điểm P.III',
        'Số câu đúng P.I', 'Số câu đúng P.III'
    ];
    for (let i = 1; i <= nP1; i++) headerS1.push(`P1_C${i}`);
    for (let i = 1; i <= nP2; i++) headerS1.push(`P2_C${i}`);
    for (let i = 1; i <= nP3; i++) headerS1.push(`P3_C${i}`);
    headerS1.push('Chi tiết chấm từng câu', 'Tên file gốc');

    const rowsS1 = [headerS1];
    records.forEach((rec, idx) => {
        const infoHs = window.ham_26_10_1_tra_cuu_hoc_sinh(rec.sbd);
        const r = [
            idx + 1,
            rec.sbd || '',
            rec.hoTen || infoHs.hoTen || '',
            rec.lop || infoHs.lop || '',
            rec.maDe || '',
            rec.tongDiem,
            rec.diemP1,
            rec.diemP2,
            rec.diemP3,
            rec.soDungP1,
            rec.soDungP3
        ];
        for (let i = 0; i < nP1; i++) r.push(rec.arr_p1?.[i] || '_');
        for (let i = 0; i < nP2; i++) r.push(rec.arr_p2?.[i] || '____');
        for (let i = 0; i < nP3; i++) r.push(rec.arr_p3?.[i] || '_');
        r.push((rec.chiTietText || '').replace(/\s+/g, ' ').trim());
        r.push(rec.fileName || '');
        rowsS1.push(r);
    });

    const ws1 = XLSX.utils.aoa_to_sheet(rowsS1);
    XLSX.utils.book_append_sheet(wb, ws1, 'Ket_Qua_Hoc_Sinh');

    // SHEET 2: THỐNG KÊ & PHÂN TÍCH ĐỀ CHI TIẾT (CHUẨN ZIPGRADE)
    const tongHS = records.length;
    const sortedByScore = [...records].sort((a, b) => b.tongDiem - a.tongDiem);
    const groupSize = Math.max(1, Math.round(tongHS * 0.27));
    const topGroup = sortedByScore.slice(0, groupSize);
    const botGroup = sortedByScore.slice(-groupSize);

    const diemTB = tongHS ? (records.reduce((s, r) => s + r.tongDiem, 0) / tongHS) : 0;
    const diemMax = tongHS ? Math.max(...records.map(r => r.tongDiem)) : 0;
    const diemMin = tongHS ? Math.min(...records.map(r => r.tongDiem)) : 0;

    const fmtStat = (cnt) => `${cnt} (${tongHS ? ((cnt / tongHS) * 100).toFixed(1) : '0.0'}%)`;
    const danhGiaCau = (tyLeDung, disc) => {
        if (tyLeDung < 20) return 'Rất khó (<20%)';
        if (tyLeDung > 90) return 'Rất dễ (>90%)';
        if (tongHS >= 6 && disc < 0.15) return 'Độ phân biệt thấp';
        if (disc >= 0.30) return 'Phân hóa tốt';
        return 'Đạt chuẩn';
    };

    const rowsS2 = [
        ['THỐNG KÊ TỔNG QUAN BÀI CHẤM', task.ten_nhiem_vu || ''],
        ['Tổng số phiếu', tongHS, 'Điểm trung bình', Math.round(diemTB * 100) / 100, 'Điểm cao nhất', diemMax, 'Điểm thấp nhất', diemMin],
        [],
        [
            'Phần', 'Câu / Ý', 'Đáp án chuẩn',
            'Số HS làm đúng', 'Tỷ lệ đúng (%)', 'Độ khó (p)',
            'Phân biệt (Top 27% - Bot 27%)',
            'Chọn A', 'Chọn B', 'Chọn C', 'Chọn D',
            'Chọn Đ', 'Chọn S', 'Bỏ trống / Khác',
            'Đánh giá câu'
        ]
    ];

    for (let q = 0; q < nP1; q++) {
        let cntA = 0, cntB = 0, cntC = 0, cntD = 0, cntBlank = 0, cntRight = 0;
        const keySamples = new Set();

        records.forEach((rec) => {
            const dGoc = keys.find(k => String(k.ma_de).trim() === String(rec.maDe).trim());
            const dung = (dGoc?.dap_an_p1 || '').charAt(q) || '';
            if (dung) keySamples.add(dung);

            const ch = String(rec.arr_p1?.[q] || '_').trim().toUpperCase();
            if (ch === 'A') cntA++;
            else if (ch === 'B') cntB++;
            else if (ch === 'C') cntC++;
            else if (ch === 'D') cntD++;
            else cntBlank++;

            if (dung && ch === dung) cntRight++;
        });

        const topRight = topGroup.filter(rec => {
            const d = (keys.find(k => String(k.ma_de).trim() === String(rec.maDe).trim())?.dap_an_p1 || '').charAt(q);
            return d && String(rec.arr_p1?.[q] || '').trim().toUpperCase() === d;
        }).length / groupSize;

        const botRight = botGroup.filter(rec => {
            const d = (keys.find(k => String(k.ma_de).trim() === String(rec.maDe).trim())?.dap_an_p1 || '').charAt(q);
            return d && String(rec.arr_p1?.[q] || '').trim().toUpperCase() === d;
        }).length / groupSize;

        const pVal = tongHS ? (cntRight / tongHS) : 0;
        const disc = Math.round((topRight - botRight) * 100) / 100;

        rowsS2.push([
            'Phần I',
            `Câu ${q + 1}`,
            [...keySamples].join('/') || '-',
            cntRight,
            Number((pVal * 100).toFixed(1)),
            Number(pVal.toFixed(2)),
            disc,
            fmtStat(cntA),
            fmtStat(cntB),
            fmtStat(cntC),
            fmtStat(cntD),
            '-',
            '-',
            fmtStat(cntBlank),
            danhGiaCau(pVal * 100, disc)
        ]);
    }

    const subNames = ['a', 'b', 'c', 'd'];
    for (let q = 0; q < nP2; q++) {
        for (let sub = 0; sub < 4; sub++) {
            let cntDung = 0, cntSai = 0, cntBlank = 0, cntRight = 0;
            const keySamples = new Set();

            records.forEach((rec) => {
                const dGoc = keys.find(k => String(k.ma_de).trim() === String(rec.maDe).trim());
                const dung = (dGoc?.dap_an_p2?.[q] || '').charAt(sub) || '';
                if (dung) keySamples.add(dung);

                const ch = (rec.arr_p2?.[q] || '____').charAt(sub);
                if (ch === 'Đ') cntDung++;
                else if (ch === 'S') cntSai++;
                else cntBlank++;

                if (dung && ch === dung) cntRight++;
            });

            const topRight = topGroup.filter(rec => {
                const d = (keys.find(k => String(k.ma_de).trim() === String(rec.maDe).trim())?.dap_an_p2?.[q] || '').charAt(sub);
                return d && (rec.arr_p2?.[q] || '____').charAt(sub) === d;
            }).length / groupSize;

            const botRight = botGroup.filter(rec => {
                const d = (keys.find(k => String(k.ma_de).trim() === String(rec.maDe).trim())?.dap_an_p2?.[q] || '').charAt(sub);
                return d && (rec.arr_p2?.[q] || '____').charAt(sub) === d;
            }).length / groupSize;

            const pVal = tongHS ? (cntRight / tongHS) : 0;
            const disc = Math.round((topRight - botRight) * 100) / 100;

            rowsS2.push([
                'Phần II',
                `Câu ${q + 1}${subNames[sub]}`,
                [...keySamples].join('/') || '-',
                cntRight,
                Number((pVal * 100).toFixed(1)),
                Number(pVal.toFixed(2)),
                disc,
                '-', '-', '-', '-',
                fmtStat(cntDung),
                fmtStat(cntSai),
                fmtStat(cntBlank),
                danhGiaCau(pVal * 100, disc)
            ]);
        }
    }

    for (let q = 0; q < nP3; q++) {
        let cntRight = 0, cntBlank = 0;
        const keySamples = new Set();
        const freqMap = {};

        records.forEach((rec) => {
            const dGoc = keys.find(k => String(k.ma_de).trim() === String(rec.maDe).trim());
            const dung = String(dGoc?.dap_an_p3?.[q] || '').replace(/\s/g, '').replace(/\./g, ',');
            if (dung) keySamples.add(dung);

            const ch = String(rec.arr_p3?.[q] || '_').replace(/\s/g, '').replace(/\./g, ',');
            if (!ch || ch === '_') {
                cntBlank++;
            } else {
                freqMap[ch] = (freqMap[ch] || 0) + 1;
                if (dung && ch === dung) cntRight++;
            }
        });

        const topRight = topGroup.filter(rec => {
            const d = String(keys.find(k => String(k.ma_de).trim() === String(rec.maDe).trim())?.dap_an_p3?.[q] || '').replace(/\s/g, '').replace(/\./g, ',');
            const c = String(rec.arr_p3?.[q] || '_').replace(/\s/g, '').replace(/\./g, ',');
            return d && c === d;
        }).length / groupSize;

        const botRight = botGroup.filter(rec => {
            const d = String(keys.find(k => String(k.ma_de).trim() === String(rec.maDe).trim())?.dap_an_p3?.[q] || '').replace(/\s/g, '').replace(/\./g, ',');
            const c = String(rec.arr_p3?.[q] || '_').replace(/\s/g, '').replace(/\./g, ',');
            return d && c === d;
        }).length / groupSize;

        const pVal = tongHS ? (cntRight / tongHS) : 0;
        const disc = Math.round((topRight - botRight) * 100) / 100;
        const topAnswers = Object.entries(freqMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([ans, c]) => `${ans} (${c} HS)`)
            .join('; ');

        rowsS2.push([
            'Phần III',
            `Câu ${q + 1}`,
            [...keySamples].join('/') || '-',
            cntRight,
            Number((pVal * 100).toFixed(1)),
            Number(pVal.toFixed(2)),
            disc,
            topAnswers || '-', '-', '-', '-',
            '-', '-',
            fmtStat(cntBlank),
            danhGiaCau(pVal * 100, disc)
        ]);
    }

    const ws2 = XLSX.utils.aoa_to_sheet(rowsS2);
    XLSX.utils.book_append_sheet(wb, ws2, 'Thong_Ke_Phan_Tich_De');

    const tenNhiemVu = (task.ten_nhiem_vu || 'KetQua_OMR').replace(/[\\/:*?"<>|]+/g, '_');
    XLSX.writeFile(wb, `${tenNhiemVu}_ZipGrade_Report.xlsx`);
};



window.ham_26_10_14_lay_ten_thu_muc_bai_cham = function () {
    const task = window.OMR_CurrentTask || {};
    const h3Text = document.querySelector('#vung-lam-viec-chi-tiet h3')?.innerText || '';
    const rawName = (h3Text || task.ten_nhiem_vu || 'CHAM_OMR').trim();

    // Loại bỏ biểu tượng, dấu hai chấm và ký tự không hợp lệ cho tên thư mục
    const cleaned = rawName
        .replace(/[^\p{L}\p{N}\s_-]+/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim() || 'CHAM_OMR';

    const now = new Date();
    const pad2 = (n) => String(n).padStart(2, '0');
    const timeTag =
        `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}_` +
        `${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;

    return `${cleaned}_${timeTag}`;
};


// window.ham_26_10_15_tao_ten_file_anh_goc = function (item) {
//     const cleanPart = (str, fallback) => {
//         const val = String(str ?? '')
//             .trim()
//             .replace(/[\\/:*?"<>|]+/g, '')
//             .replace(/\s+/g, ' ');
//         return val || fallback;
//     };

//     const sbd = cleanPart(item?.sbd || document.getElementById('kq_sbd')?.value, 'KhongSBD');
//     const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
//         ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
//         : { hoTen: '', lop: '' };
//     const hoTen = cleanPart(item?.hoTen || infoHs.hoTen, 'ChuaRoTen');
//     const lop = cleanPart(item?.lop || infoHs.lop, 'ChuaRoLop');
//     const maDe = cleanPart(item?.maDe || document.getElementById('kq_made')?.value, 'KhongMaDe');

//     return `_AnhGoc-${sbd}-${hoTen}-${lop}-${maDe}.jpg`;
// };


window.ham_26_10_15_tao_ten_file_anh_goc = function (item, usedNames = null) {
    const cleanPart = (str, fallback) => {
        const val = String(str ?? '')
            .trim()
            .replace(/[\\/:*?"<>|]+/g, '')
            .replace(/\s+/g, ' ');
        return val || fallback;
    };

    const sbd = cleanPart(item?.sbd || document.getElementById('kq_sbd')?.value, 'KhongSBD');
    const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
        ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
        : { hoTen: '', lop: '' };
    const hoTen = cleanPart(item?.hoTen || infoHs.hoTen, 'ChuaRoTen');
    const lop = cleanPart(item?.lop || infoHs.lop, 'ChuaRoLop');
    const maDe = cleanPart(item?.maDe || document.getElementById('kq_made')?.value, 'KhongMaDe');

    const baseFileName = `_AnhGoc-${sbd}-${hoTen}-${lop}-${maDe}`;
    const ext = '.jpg';

    window.OMR_UsedOrigFileNames = window.OMR_UsedOrigFileNames || new Set();
    const registry = usedNames instanceof Set ? usedNames : window.OMR_UsedOrigFileNames;

    let candidate = `${baseFileName}${ext}`;
    if (!registry.has(candidate.toLowerCase())) {
        registry.add(candidate.toLowerCase());
        return candidate;
    }

    // Nếu trùng tên: ưu tiên gắn tên file gốc rút gọn / chỉ số phiếu / số thứ tự tăng dần
    const rawHint = cleanPart(item?.baseName || item?.fileName || window.OMR_CurrentImageName || '', '');
    const hintPart = rawHint
        ? rawHint.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 20)
        : '';

    if (hintPart) {
        const hintedName = `${baseFileName}_${hintPart}${ext}`;
        if (!registry.has(hintedName.toLowerCase())) {
            registry.add(hintedName.toLowerCase());
            return hintedName;
        }
    }

    let counter = 2;
    while (true) {
        const suffix = `_${String(counter).padStart(2, '0')}`;
        candidate = `${baseFileName}${suffix}${ext}`;
        if (!registry.has(candidate.toLowerCase())) {
            registry.add(candidate.toLowerCase());
            return candidate;
        }
        counter++;
    }
};




window.ham_26_10_16_lay_anh_goc_dataurl = function (item) {
    if (item && typeof item.srcDataUrl === 'string' && item.srcDataUrl.startsWith('data:image')) {
        return item.srcDataUrl;
    }
    if (typeof window.OMR_OriginalImageDataUrl === 'string' && window.OMR_OriginalImageDataUrl.startsWith('data:image')) {
        return window.OMR_OriginalImageDataUrl;
    }
    const imgEl = document.getElementById('omr_static_image');
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return '';

    const c = document.createElement('canvas');
    c.width = imgEl.naturalWidth;
    c.height = imgEl.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(imgEl, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.95);
};





