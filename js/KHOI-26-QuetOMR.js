// ==============================================================================
// KHỐI 26: GIAO DIỆN CAMERA VÀ LÕI QUÉT OMR THEO PHƯƠNG PHÁP HOMOGRAPHY TỐI ƯU
// Chuyển đổi từ hệ thống tham khảo (APP-CODE-TONGHOP)
// ==============================================================================

window.OMR_CameraFacing = 'environment';
window.OMR_CameraStream = null;


window.OMR_PenConfig = Object.assign(
    { darknessThresh: 0.13, areaRatioThresh: 0.31 },
    window.OMR_PenConfig || {}
);

window.OMR_AdaptiveBlendConfig = Object.assign(
    {
        mode: 'hybrid',   // 'auto' | 'hybrid' | 'manual'
        alpha: 0.8,       // 8 phần cá nhân (P1+P2) : 2 phần chỉnh tay (thanh trượt)
        minSamples: 3,
        floorDark: 0.08,
        ceilDark: 0.35,
        floorArea: 0.16,
        ceilArea: 0.52
    },
    window.OMR_AdaptiveBlendConfig || {}
);



window.ham_26_1_mo_giao_dien_cham_camera = function () {
    const vungLamViec = document.getElementById('vung-lam-viec-chi-tiet');
    if (!vungLamViec) return;

    let task = window.OMR_CurrentTask;
    const daCoNvTn = Boolean(task?.ma_nhiem_vu_tn || task?.metadata?.ma_nhiem_vu_tn);

    vungLamViec.innerHTML = `
        <div style="padding: 10px; animation: fadeIn 0.3s; max-width: 100%; overflow-x: hidden;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #fd7e14; padding-bottom: 8px; margin-bottom: 10px;">
                <h3 style="color: #d35400; margin: 0; font-size: 18px;">📸 CHẤM OMR: ${task.ten_nhiem_vu}</h3>
                <button onclick="window.ham_26_2_dong_camera(); window.ham_24_3_mo_giao_dien_nhap_dap_an('${task.ma_nhiem_vu}')" style="padding: 6px 12px; background: #6c757d; color: white; border: none; border-radius: 4px; font-weight:bold; font-size:12px; cursor:pointer;">⬅️ Quay lại Cấu hình</button>
            </div>

            <!-- BỐ CỤC CHIA ĐÔI CÓ THANH KÉO GIÃN RANH GIỚI Ở GIỮA -->
            <div id="omr_split_wrapper" style="display: flex; align-items: stretch; width: 100%; gap: 0;">
                
                <!-- BÊN TRÁI: CHỈ DÀNH RIÊNG KHUNG HIỆN ẢNH PHIẾU / CAMERA CANH SÁT LỀ TRÊN -->
                <div id="omr_left_pane" style="flex: 0 0 55%; min-width: 280px; max-width: 85%; background: #181b1e; border-radius: 8px; overflow: hidden; position: relative; display: flex; flex-direction: column; box-shadow: 0 4px 10px rgba(0,0,0,0.25);">
                    <div style="background: #121417; padding: 6px 12px; display: flex; justify-content: center; align-items: center; border-bottom: 1px solid #343a40; flex: 0 0 auto;">
                        <div id="omr_camera_status" style="background: #6c757d; color: white; padding: 4px 14px; border-radius: 20px; font-weight: bold; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;">⏳ Đang khởi động...</div>
                    </div>

                    <div id="omr_camera_container" style="position: relative; flex: 1 1 auto; width: 100%; min-height: calc(100vh - 145px); height: calc(100vh - 145px); background: #000; display: flex; justify-content: center; align-items: flex-start; overflow: hidden;">
                        <video id="omr_video_stream" autoplay playsinline style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: contain; object-position: top center; z-index: 1;"></video>
                        
                        <!-- Khung dẫn hướng -->
                        <div id="camera_guide" style="position: absolute; width: 85%; height: 85%; top: 4%; border: 2px solid rgba(34, 199, 184, 0.5); z-index: 2; pointer-events: none; display: flex; justify-content: space-between; flex-direction: column;">
                            <div style="display: flex; justify-content: space-between; padding: 10px;">
                                <div style="width: 20px; height: 20px; border-top: 3px solid #22c7b8; border-left: 3px solid #22c7b8;"></div>
                                <div style="width: 20px; height: 20px; border-top: 3px solid #22c7b8; border-right: 3px solid #22c7b8;"></div>
                            </div>
                            <div style="display: flex; justify-content: space-between; padding: 10px;">
                                <div style="width: 20px; height: 20px; border-bottom: 3px solid #22c7b8; border-left: 3px solid #22c7b8;"></div>
                                <div style="width: 20px; height: 20px; border-bottom: 3px solid #22c7b8; border-right: 3px solid #22c7b8;"></div>
                            </div>
                        </div>

                        <img id="omr_static_image" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: contain; object-position: top center; z-index: 3; display: none;">
                        <canvas id="omr_canvas_debug" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: contain; object-position: top center; z-index: 4; pointer-events: none;"></canvas>
                    </div>
                </div>

                <!-- THANH RANH GIỚI KÉO GIÃN GIỮA 2 PHẦN -->
                <div id="omr_split_resizer" title="Kéo trái/phải để thay đổi kích thước 2 khung" style="flex: 0 0 14px; align-self: stretch; cursor: col-resize; display: flex; align-items: center; justify-content: center; user-select: none; touch-action: none;">
                    <div style="width: 4px; height: 56px; border-radius: 4px; background: #adb5bd; transition: background 0.15s;"></div>
                </div>

                <!-- BÊN PHẢI: 1. KẾT QUẢ NHẬN DẠNG (GỌN) -> 2. THANH DUYỆT & NÚT ĐIỀU KHIỂN -> 3. TÍNH ĐIỂM 2 CỘT -->
                <div id="omr_right_pane" style="flex: 1 1 0%; min-width: 260px; display: flex; flex-direction: column; gap: 10px;">
                    
                    <!-- 1. KHỐI KẾT QUẢ NHẬN DẠNG (THU GỌN CHIỀU CAO VỪA ĐỦ HIỂN THỊ CHỮ, SỐ) -->
                    <div style="background: #fff; padding: 10px 12px; border-radius: 8px; border: 1px solid #17a2b8; box-shadow: 0 3px 6px rgba(23,162,184,0.08);">
                        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #17a2b8; padding-bottom: 4px; margin-bottom: 6px;">
                            <h4 style="margin: 0; color: #17a2b8; font-size: 14px;">📊 KẾT QUẢ NHẬN DẠNG</h4>
                            <span style="font-size: 11px; font-weight: 700; color: #6c757d;">ĐỌC THÔ (ABCD / ĐS / TLN)</span>
                        </div>

                        <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px;">
                            <textarea id="kq_tho_p1" rows="1" style="width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; font-weight: 600; line-height: 1.3; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px 6px; box-sizing: border-box; resize: vertical;" placeholder="P1..."></textarea>
                            <textarea id="kq_tho_p2" rows="1" style="width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; font-weight: 600; line-height: 1.3; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px 6px; box-sizing: border-box; resize: vertical;" placeholder="P2..."></textarea>
                            <textarea id="kq_tho_p3" rows="1" style="width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; font-weight: 600; line-height: 1.3; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px 6px; box-sizing: border-box; resize: vertical;" placeholder="P3..."></textarea>
                        </div>

                        <!-- SBD + MÃ ĐỀ + TỔNG ĐIỂM GỌN TRÊN 1 HÀNG -->
                        <div style="display: flex; gap: 8px; align-items: stretch; margin-bottom: 6px;">
                            <div style="flex: 1; min-width: 85px;">
                                <div style="font-size: 10px; font-weight: 700; color: #6c757d; margin-bottom: 2px;">SỐ BÁO DANH:</div>
                                <input type="text" id="kq_sbd" style="width: 100%; padding: 4px 6px; font-size: 16px; font-weight: 900; line-height: 1.2; color: #dc3545; border: 1.5px solid #ffb3ba; border-radius: 5px; text-align: center; outline:none; background:#fff0f1; box-sizing: border-box;" placeholder="---">
                            </div>
                            <div style="flex: 1; min-width: 75px;">
                                <div style="font-size: 10px; font-weight: 700; color: #6c757d; margin-bottom: 2px;">MÃ ĐỀ:</div>
                                <input type="text" id="kq_made" style="width: 100%; padding: 4px 6px; font-size: 16px; font-weight: 900; line-height: 1.2; color: #0056b3; border: 1.5px solid #b8daff; border-radius: 5px; text-align: center; outline:none; background:#f8fbff; box-sizing: border-box;" placeholder="---">
                            </div>
                            <div style="flex: 1.1; min-width: 90px; display: flex; flex-direction: column;">
                                <div style="font-size: 10px; font-weight: 700; color: #6c757d; margin-bottom: 2px;">TỔNG ĐIỂM:</div>
                                <div id="kq_tong_diem" style="flex: 1; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 900; color: #198754; line-height: 1; padding: 3px 6px; background: #e8f5e9; border-radius: 5px; border: 1.5px solid #a3cfbb;">
                                    -.-
                                </div>
                            </div>
                        </div>

                        <!-- HỌ TÊN + ẢNH VÙNG TÊN THU GỌN -->
                        <div id="kq_khoi_ten_hs" style="padding: 5px 8px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 5px; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                            <div style="min-width: 140px;">
                                <span style="font-size: 10px; font-weight: bold; color: #6c757d;">HỌ TÊN: </span>
                                <span id="kq_ten_hs_sbd" style="font-size: 13px; font-weight: 800; color: #0f172a;">---</span>
                            </div>
                            <div style="background: #fff; border: 1px dashed #94a3b8; border-radius: 4px; padding: 2px 6px; min-height: 26px; display: flex; align-items: center; justify-content: center;">
                                <img id="kq_anh_ten_hs" alt="Ảnh tên học sinh" style="display: none; max-width: 180px; max-height: 34px; object-fit: contain;">
                                <span id="kq_anh_ten_hs_empty" style="font-size: 10px; color: #94a3b8;">Ảnh tên trên phiếu</span>
                            </div>
                        </div>
                    </div>

                    <!-- 2. KHỐI DUYỆT PHIẾU, NGƯỠNG & CÁC NÚT ĐIỀU KHIỂN -->
                    <div style="background: #212529; border-radius: 8px; overflow: hidden; border: 1px solid #343a40; box-shadow: 0 3px 6px rgba(0,0,0,0.15);">
                        <!-- THANH DUYỆT DANH SÁCH PHIẾU -->
                        <div id="omr_batch_nav_bar" style="display: none; background: #1c2331; padding: 6px 10px; border-bottom: 1px solid #343a40; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;">
                            <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap;">
                                <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('first')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">⏮ Phiếu đầu</button>
                                <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('prev')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">◀ Phiếu trước</button>
                                <span id="omr_batch_counter" style="color: #00e5ff; font-weight: 800; font-size: 12px; padding: 0 6px;">Phiếu 0 / 0</span>
                                <select id="omr_batch_jump_select" title="Chọn nhanh phiếu" onchange="window.ham_26_10_8_den_phieu(this.value)" style="padding: 3px 6px; background: #0f172a; color: #e2e8f0; border: 1px solid #475569; border-radius: 4px; font-size: 12px; font-weight: 700; cursor: pointer; max-width: 320px;">
                                    <option value="">-- Đến phiếu --</option>
                                </select>
                                <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('next')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">Phiếu sau ▶</button>
                                <button type="button" onclick="window.ham_26_10_8_chuyen_phieu('last')" style="padding: 4px 8px; background: #334155; color: #fff; border: none; border-radius: 4px; font-weight: 700; font-size: 12px; cursor: pointer;">Phiếu cuối ⏭</button>
                                <button id="btn_cham_tat_ca" type="button" onclick="window.ham_26_10_9_cham_tat_ca_phieu(this)" style="padding: 4px 10px; background: #fd7e14; color: white; border: none; border-radius: 4px; font-weight: 800; font-size: 12px; cursor: pointer;">⚡ Chấm 1 lượt</button>
                            </div>
                        </div>

                        <!-- THANH KÉO TÙY CHỈNH ĐỘ ĐẬM, DIỆN TÍCH TÔ & CÁ NHÂN HÓA (3 CỘT CÙNG HÀNG) -->
                        <div style="background: #2b3035; padding: 7px 12px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; align-items: center; border-bottom: 1px solid #495057; color: #f8f9fa; font-size: 12px;">
                            <div style="min-width: 0; display: flex; flex-direction: column; gap: 2px;">
                                <div style="display: flex; justify-content: space-between; font-weight: 700; white-space: nowrap;">
                                    <span>✏️ Ngưỡng đậm:</span>
                                    <span id="omr_val_darkness" style="color: #00e5ff;">0.13</span>
                                </div>
                                <input type="range" id="omr_slider_darkness" min="0.05" max="0.45" step="0.01" value="0.13" style="width: 100%; cursor: pointer; accent-color: #00e5ff;">
                            </div>

                            <div style="min-width: 0; display: flex; flex-direction: column; gap: 2px;">
                                <div style="display: flex; justify-content: space-between; font-weight: 700; white-space: nowrap;">
                                    <span>📐 Diện tích đậm:</span>
                                    <span id="omr_val_area" style="color: #00ff00;">0.31</span>
                                </div>
                                <input type="range" id="omr_slider_area" min="0.10" max="0.60" step="0.01" value="0.31" style="width: 100%; cursor: pointer; accent-color: #00ff00;">
                            </div>

                            <div style="min-width: 0; display: flex; flex-direction: column; gap: 2px;">
                                <div style="display: flex; justify-content: space-between; font-weight: 700; white-space: nowrap;">
                                    <span>🎯 Cá nhân hóa:</span>
                                    <span id="omr_val_alpha" style="color: #facc15;">0.80</span>
                                </div>
                                <input type="range" id="omr_slider_alpha" min="0" max="1" step="0.05" value="0.70" style="width: 100%; cursor: pointer; accent-color: #facc15;">
                            </div>
                        </div>

                        <!-- TOOLBAR NÚT ĐIỀU KHIỂN -->
                        <div style="background: #343a40; padding: 8px 10px; display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
                            <button type="button" onclick="window.ham_26_2_khoi_dong_camera()" style="flex: 1; min-width: 105px; padding: 7px 8px; background: #007bff; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">🎥 Mở Camera</button>
                            <button type="button" onclick="window.ham_26_2_doi_camera()" title="Đổi camera" style="padding: 7px 10px; background: #6c757d; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;"><i class="fas fa-sync"></i></button>

                            

                            <label style="flex: 1; min-width: 110px; padding: 7px 8px; background: #0d6efd; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; text-align: center; margin: 0; cursor: pointer;">
                                🗂️ Chọn ảnh
                                <input type="file" accept="image/*" multiple style="display:none;" onchange="window.ham_26_10_6_nap_nhieu_anh(this)">
                            </label>

                            <button id="btn_crop_phieu" type="button" onclick="window.ham_26_8_7_bat_tat_crop_phieu()" title="Kéo 4 cạnh Trên / Dưới / Trái / Phải để cắt bỏ phần thừa" style="padding: 7px 10px; background: #14b8a6; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">✂️ Crop phiếu</button>
                            <button id="btn_do_4_goc" type="button" onclick="window.ham_26_7_bat_dau_do_4_goc()" style="padding: 7px 10px; background: #ff9800; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">🎯 Tọa độ 4 góc</button>
                            <button id="btn_che_do_to_o" type="button" onclick="window.ham_26_9_3_bat_tat_che_do_to()" style="padding: 7px 10px; background: #6f42c1; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">✏️ Tô / Xóa tô</button>
                            <button id="btn_ve_moc_paint" type="button" onclick="window.ham_26_9_20_bat_tat_ve_paint()" title="Rê chuột vẽ bù ô vuông mốc định vị như Paint" style="padding: 7px 10px; background: #0f766e; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">🖌️ Vẽ</button>
                        </div>

                        <!-- THANH XÁC NHẬN LƯU CẬP NHẬT TÔ MỚI -->
                        <div id="omr_confirm_edit_bar" style="display: none; background: #fff3cd; color: #664d03; padding: 8px 12px; border-top: 1px solid #ffecb5; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                            <span id="omr_confirm_edit_msg" style="font-size: 12px; font-weight: 700;">✏️ Đã chỉnh sửa tô trên phiếu. Lưu cập nhật tô mới?</span>
                            <div style="display: flex; gap: 6px;">
                                <button type="button" onclick="window.ham_26_9_9_luu_cap_nhat_to()" style="padding: 5px 10px; background: #198754; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">💾 Lưu cập nhật</button>
                                <button type="button" onclick="window.ham_26_9_10_huy_cap_nhat_to()" style="padding: 5px 10px; background: #dc3545; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">↩️ Hoàn tác</button>
                            </div>
                        </div>

                        <!-- THANH XÁC NHẬN CROP PHIẾU -->
                        <div id="omr_confirm_crop_bar" style="display: none; background: #e0f2fe; color: #0c4a6e; padding: 8px 12px; border-top: 1px solid #7dd3fc; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                            <span id="omr_confirm_crop_msg" style="font-size: 12px; font-weight: 700;">✂️ Kéo 4 cạnh vào trong để bỏ phần thừa, rồi Lưu để tự bắt ảnh & chấm.</span>
                            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                <button id="btn_luu_crop_moi" type="button" onclick="window.ham_26_8_9_luu_anh_crop('new')" style="padding: 5px 10px; background: #0284c7; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">💾 Lưu mới</button>
                                <button id="btn_luu_crop_de" type="button" onclick="window.ham_26_8_9_luu_anh_crop('overwrite')" style="padding: 5px 10px; background: #198754; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">♻️ Lưu & tự chấm</button>
                                <button type="button" onclick="window.ham_26_8_10_huy_crop_phieu()" style="padding: 5px 10px; background: #dc3545; color: white; border: none; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer;">✖️ Hủy</button>
                            </div>
                        </div>

                        <!-- NÚT CHỤP PHIẾU KHI BẬT CAMERA -->
                        <div id="omr_capture_bar" style="background: #212529; padding: 6px; text-align: center; border-top: 1px solid #343a40;">
                            <button id="btn_chup_ngay" type="button" onclick="window.ham_26_4_chup_anh_tu_video()" style="padding: 8px 22px; background: #28a745; color: white; border: none; border-radius: 30px; font-weight: 900; font-size: 14px; cursor: pointer; box-shadow: 0 4px 10px rgba(40,167,69,0.4); display: none;">
                                📸 CHỤP PHIẾU
                            </button>
                        </div>
                    </div>

                    <!-- 3. KHỐI TÍNH ĐIỂM & CHI TIẾT CHẤM 2 CỘT -->
                    <div style="background: #fff; padding: 10px 12px; border-radius: 8px; border: 1px solid #fd7e14; box-shadow: 0 3px 6px rgba(253,126,20,0.08);">
                        <button type="button" onclick="window.ham_26_6_cham_diem()" style="width: 100%; padding: 8px 10px; background: #fd7e14; color: white; border: none; border-radius: 6px; font-weight: bold; font-size: 14px; cursor: pointer;">
                            ⚖️ TÍNH ĐIỂM
                        </button>

                        <!-- Chi tiết chấm từng câu 2 cột & tổng từng phần -->
                        <div id="kq_chi_tiet_cham" style="margin-top: 8px; padding: 8px 10px; background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 6px; max-height: 140px; overflow-y: auto; font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; line-height: 1.4; display: none;"></div>
                    </div>

                   <button id="btn_luu_ket_qua" type="button"
    onclick="window.ham_26_11_5_luu_phieu_omr_vao_csdl(this, window.OMR_CurrentSheet || null)"
    style="padding: 11px; background: ${daCoNvTn ? '#38bdf8' : '#28a745'}; color: #0f172a; border: none; border-radius: 8px; font-weight: 900; font-size: 15px; cursor: pointer; opacity: 1;">
    ${daCoNvTn ? '🔄 CẬP NHẬT CSDL' : '💾 LƯU VÀO CSDL'}
</button>
                    <div style="display: flex; flex-direction: column; gap: 8px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px;">
                        <!-- NHÓM 1: LƯU XUỐNG MÁY -->
                        <div style="display: flex; flex-direction: column; gap: 5px;">
                            <div style="font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.3px;">
                                💻 Lưu xuống máy
                            </div>
                            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                <button type="button" onclick="window.ham_26_10_10a_luu_1_anh_goc_co_ten()" style="flex: 1; min-width: 120px; padding: 7px 8px; background: #0369a1; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
                                    📥 Lưu 1 ảnh gốc có tên
                                </button>
                                <button type="button" onclick="window.ham_26_10_11a_tai_tat_ca_anh_goc_co_ten(this)" style="flex: 1; min-width: 120px; padding: 7px 8px; background: #0284c7; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
                                    📚 Lưu các ảnh gốc có tên
                                </button>
                                <button type="button" onclick="window.ham_26_10_10b_luu_1_phieu_cham()" style="flex: 1; min-width: 120px; padding: 7px 8px; background: #0d6efd; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
                                    🖼️ Lưu 1 ảnh chấm
                                </button>
                            </div>
                        </div>

                        <!-- NHÓM 2: LƯU BÀI CHẤM LÊN DRIVE -->
                        <div style="display: flex; flex-direction: column; gap: 5px; border-top: 1px dashed #cbd5e1; padding-top: 8px;">
                            <div style="font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.3px;">
                                ☁️ Lưu bài chấm lên Drive
                            </div>
                            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                <button type="button" onclick="window.ham_26_11_drive_luu_1_anh_goc_co_ten(this)" style="flex: 1; min-width: 120px; padding: 7px 8px; background: #4f46e5; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
                                    ☁️ Lưu 1 ảnh gốc có tên
                                </button>
                                <button type="button" onclick="window.ham_26_11_drive_luu_cac_anh_goc_co_ten(this)" style="flex: 1; min-width: 120px; padding: 7px 8px; background: #4338ca; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
                                    ☁️ Lưu các ảnh gốc có tên
                                </button>
                                <button type="button" onclick="window.ham_26_11_drive_luu_1_anh_cham(this)" style="flex: 1; min-width: 120px; padding: 7px 8px; background: #0e7490; color: white; border: none; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer;">
                                    ☁️ Lưu 1 ảnh chấm
                                </button>
                            </div>
                        </div>

                        <!-- NHÓM 3: LƯU BÀI CHẤM VÀO CSDL CỦA HỌC SINH -->
                        <div style="display: flex; flex-direction: column; gap: 5px; border-top: 1px dashed #cbd5e1; padding-top: 8px;">
                            <div style="font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.3px;">
                                💾 Lưu bài chấm vào CSDL của học sinh
                            </div>
                            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                <button id="btn_luu_csdl_1_hs" type="button" onclick="window.ham_26_11_luu_1_hs_vao_csdl(this)" style="flex: 1; min-width: 140px; padding: 9px 10px; background: #16a34a; color: white; border: none; border-radius: 6px; font-weight: 800; font-size: 13px; cursor: pointer;">
                                    👤 Lưu 1 HS
                                </button>
                                <button id="btn_luu_ket_qua" type="button" onclick="window.ham_26_11_5_luu_phieu_omr_vao_csdl(this, window.OMR_CurrentSheet || null)" style="flex: 1; min-width: 140px; padding: 9px 10px; background: ${daCoNvTn ? '#38bdf8' : '#15803d'}; color: ${daCoNvTn ? '#0f172a' : '#ffffff'}; border: none; border-radius: 6px; font-weight: 900; font-size: 13px; cursor: pointer;">
                                    ${daCoNvTn ? '🔄 Lưu tất cả HS (Cập nhật)' : '👥 Lưu tất cả HS'}
                                </button>
                            </div>
                        </div>

                        <button type="button" onclick="window.ham_26_10_13_xuat_excel_zipgrade()" style="width: 100%; padding: 8px 12px; background: #166534; color: white; border: none; border-radius: 6px; font-weight: 800; font-size: 13px; cursor: pointer; margin-top: 2px;">
                            📊 XUẤT EXCEL (2 SHEET)
                        </button>
                    </div>
                </div>
            </div>

            <!-- BẢNG KẾT QUẢ CHẤM 1 LƯỢT (7 CỘT: STT, SBD, HỌ TÊN, LỚP, MÃ ĐỀ, ĐIỂM, THAO TÁC) -->
            <div id="omr_sbd_made_check_panel" style="display: none; margin-top: 12px; background: #ffffff; border: 1.5px solid #0f766e; border-radius: 8px; overflow: hidden; box-shadow: 0 3px 8px rgba(0,0,0,0.08);">
                <div style="background: #0f766e; color: #fff; padding: 8px 12px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <div id="omr_sbd_made_check_summary" style="font-size: 13px; font-weight: 800;">
                        📊 Kết quả chấm 1 lượt
                    </div>
                    <div style="display: flex; gap: 6px;">

                        <!-- 👇 ĐẶT NGAY TẠI ĐÂY -->
                        <button id="btn_xuat_phieu_loi" type="button" onclick="window.ham_26_10_20_xuat_phieu_loi(this)" style="padding: 4px 10px; background: #f59e0b; color: #0f172a; border: none; border-radius: 4px; font-size: 12px; font-weight: 800; cursor: pointer;">
                            ⚠️ Xuất phiếu lỗi
                        </button>
                        <!-- 👇 ĐẶT ĐẾN ĐÂY -->


                        <button type="button" onclick="window.ham_26_10_9_cham_tat_ca_phieu(null, true)" style="padding: 4px 10px; background: #f8fafc; color: #0f172a; border: none; border-radius: 4px; font-size: 12px; font-weight: 700; cursor: pointer;">
                            🔄 Quét lại
                        </button>
                        <button type="button" onclick="document.getElementById('omr_sbd_made_check_panel').style.display='none'" style="padding: 4px 10px; background: #dc3545; color: #fff; border: none; border-radius: 4px; font-size: 12px; font-weight: 700; cursor: pointer;">
                            ✖ Ẩn
                        </button>
                    </div>
                </div>
                <!-- 👇 ĐẶT NGAY TẠI ĐÂY -->
                <div id="omr_sbd_made_class_filter_bar" style="display:none; padding:6px 12px; background:#f0fdfa; border-bottom:1px solid #99f6e4; gap:6px; flex-wrap:wrap; align-items:center;"></div>
                <!-- 👇 ĐẶT ĐẾN ĐÂY -->
                <div id="omr_sbd_made_check_body" style="max-height: 280px; overflow: auto;"></div>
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

        const maDeEl = document.getElementById('kq_made');
        if (maDeEl && maDeEl.dataset.enterScoreBound !== '1') {
            maDeEl.dataset.enterScoreBound = '1';
            maDeEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.keyCode === 13) {
                    e.preventDefault();
                    clearTimeout(timer);
                    if (typeof window.ham_26_6_cham_diem === 'function') {
                        window.ham_26_6_cham_diem();
                    }
                }
            });
        }
    };

    ganTuDongTinhDiemKhiSuaTho();

    window.OMR_PenConfig = window.OMR_PenConfig || {
        darknessThresh: 0.13,
        areaRatioThresh: 0.31
    };

    

    const ganThanhKeoButChi = () => {
        const sDark = document.getElementById('omr_slider_darkness');
        const sArea = document.getElementById('omr_slider_area');
        const sAlpha = document.getElementById('omr_slider_alpha');
        const vDark = document.getElementById('omr_val_darkness');
        const vArea = document.getElementById('omr_val_area');
        const vAlpha = document.getElementById('omr_val_alpha');

        if (!sDark || !sArea) return;

        sDark.value = String(window.OMR_PenConfig.darknessThresh);
        sArea.value = String(window.OMR_PenConfig.areaRatioThresh);
        if (sAlpha) sAlpha.value = String(window.OMR_AdaptiveBlendConfig.alpha ?? 0.70);

        if (vDark) vDark.innerText = Number(sDark.value).toFixed(2);
        if (vArea) vArea.innerText = Number(sArea.value).toFixed(2);
        if (vAlpha && sAlpha) vAlpha.innerText = Number(sAlpha.value).toFixed(2);

        let rescanTimer = null;
        const capNhatNguong = () => {
            window.OMR_PenConfig = {
                darknessThresh: parseFloat(sDark.value) || 0.13,
                areaRatioThresh: parseFloat(sArea.value) || 0.31
            };

            const alphaVal = sAlpha ? parseFloat(sAlpha.value) : 0.70;
            window.OMR_AdaptiveBlendConfig.alpha = Number.isFinite(alphaVal) ? alphaVal : 0.70;
            window.OMR_AdaptiveBlendConfig.mode =
                window.OMR_AdaptiveBlendConfig.alpha <= 0 ? 'manual'
                    : (window.OMR_AdaptiveBlendConfig.alpha >= 1 ? 'auto' : 'hybrid');

            if (vDark) vDark.innerText = window.OMR_PenConfig.darknessThresh.toFixed(2);
            if (vArea) vArea.innerText = window.OMR_PenConfig.areaRatioThresh.toFixed(2);
            if (vAlpha) vAlpha.innerText = window.OMR_AdaptiveBlendConfig.alpha.toFixed(2);

            clearTimeout(rescanTimer);
            rescanTimer = setTimeout(() => {
                const imgEl = document.getElementById('omr_static_image');
                if (!imgEl || imgEl.style.display === 'none' || !imgEl.naturalWidth) return;

                if (imgEl.dataset.omrStitchAllParts === '1' && typeof window.ham_26_5_chinh_xu_ly_phieu_ghep === 'function') {
                    window.ham_26_5_chinh_xu_ly_phieu_ghep(imgEl);
                } else if (typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
                    window.ham_26_5_loi_nhan_dien_homography(imgEl);
                }
            }, 180);
        };

        sDark.addEventListener('input', capNhatNguong);
        sArea.addEventListener('input', capNhatNguong);
        if (sAlpha) sAlpha.addEventListener('input', capNhatNguong);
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
                    leftPane.style.flex = '0 0 55%';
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
            const minLeft = 260;
            const maxLeft = Math.max(minLeft, rect.width - 240);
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

    window.ham_26_2_khoi_dong_camera();

    if (typeof window.ham_26_10_0_nap_ds_hoc_sinh_sbd_tu_db === 'function') {
        window.ham_26_10_0_nap_ds_hoc_sinh_sbd_tu_db(task).catch(() => { });
    }

    if (typeof window.ham_26_12_dong_bo_trang_thai_nv_tn === 'function') {
        window.ham_26_12_dong_bo_trang_thai_nv_tn(task).catch(() => { });
    }
    // 👇 ĐẶT NGAY TẠI ĐÂY
    if (typeof window.ham_26_12_gan_log_click_luu_csdl === 'function') {
        window.ham_26_12_gan_log_click_luu_csdl();
    }

    // 👇 SỬA / THÊM Ở CUỐI ham_26_1_mo_giao_dien_cham_camera:
    if (typeof window.ham_26_12_gan_nut_luu_csdl_tat_ca === 'function') {
        window.ham_26_12_gan_nut_luu_csdl_tat_ca();
    }
    if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
        window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(task);
    }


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
    window.OMR_StitchedCleanCanvas = null;
    window.OMR_StitchedCleanSourceUrl = '';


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
            imgEl.onload = null;
            requestAnimationFrame(() => {
                if (typeof window.ham_26_5_log_neu_anh_sua_to === 'function') {
                    window.ham_26_5_log_neu_anh_sua_to(imgEl, 'upload');
                }
                const isStitchedFile = typeof window.ham_26_5_la_phieu_ghep_da_nang === 'function'
                    && window.ham_26_5_la_phieu_ghep_da_nang(imgEl);

                if (isStitchedFile) {
                    imgEl.dataset.omrStitchAllParts = '1';
                    window.ham_26_5_chinh_xu_ly_phieu_ghep(imgEl);
                } else {
                    imgEl.dataset.omrStitchAllParts = '0';
                    window.ham_26_5_loi_nhan_dien_homography(imgEl);
                }
            });
        };
        imgEl.dataset.omrStitchAllParts = '0';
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
    window.OMR_StitchedCleanCanvas = null;
    window.OMR_StitchedCleanSourceUrl = '';



    const editBar = document.getElementById('omr_confirm_edit_bar');
    if (editBar) editBar.style.display = 'none';



    let imgEl = document.getElementById('omr_static_image');

    imgEl.dataset.omrStitchAllParts = '0';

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

        // // Vùng dò tìm 4 mốc góc theo tỷ lệ ảnh [xMin, xMax, yMin, yMax] (mở rộng vùng quét)
        // searchZones: [
        //     { name: "TL", zone: [0.00, 0.32, 0.00, 0.35] },
        //     { name: "TR", zone: [0.68, 1.00, 0.00, 0.35] },
        //     { name: "BL", zone: [0.00, 0.32, 0.55, 0.99] },
        //     { name: "BR", zone: [0.68, 1.00, 0.55, 0.99] }
        // ],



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



window.ham_26_5_la_phieu_ghep_da_nang = function (imgEl) {
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return false;
    const tpl = window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    if (!tpl) return false;

    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * ((tpl.refHeight || 2254) / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * ((tpl.refHeight || 2254) / (Number(marginCfg.sheetHeightCm) || 26.5)));

    const totalRefH = (tpl.refHeight || 2254) + padTopRef + padBotRef;
    const expectedRatio = (tpl.refWidth || 1552) / Math.max(1, totalRefH);
    const actualRatio = imgEl.naturalWidth / imgEl.naturalHeight;

    // Khớp tỷ lệ phiếu ghép (có lề trên/dưới) và có hàm xử lý phiếu ghép
    return typeof window.ham_26_5_chinh_xu_ly_phieu_ghep === 'function'
        && Math.abs(actualRatio - expectedRatio) < 0.035
        && imgEl.naturalHeight >= 1400;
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


window.ham_26_5c_tao_ham_anh_xa_homography = function (baseAnchors, detectedCorners) {
    if (!Array.isArray(baseAnchors) || !Array.isArray(detectedCorners) || baseAnchors.length < 4 || detectedCorners.length < 4) {
        return (x, y) => ({ x, y });
    }

    const toXY = (pt) => {
        if (Array.isArray(pt)) return { x: Number(pt[0]), y: Number(pt[1]) };
        if (pt && typeof pt === 'object') return { x: Number(pt.x), y: Number(pt.y) };
        return { x: 0, y: 0 };
    };

    const a = [];
    for (let i = 0; i < 4; i++) {
        const src = toXY(baseAnchors[i]);
        const dst = toXY(detectedCorners[i]);
        const x = src.x;
        const y = src.y;
        const u = dst.x;
        const v = dst.y;
        a.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
        a.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    }

    for (let i = 0; i < 8; i++) {
        let best = i;
        for (let r = i + 1; r < 8; r++) if (Math.abs(a[r][i]) > Math.abs(a[best][i])) best = r;
        [a[i], a[best]] = [a[best], a[i]];
        const pivot = a[i][i];
        if (!pivot) return (x, y) => ({ x, y });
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


window.OMR_RadiusConfig = window.OMR_RadiusConfig || {
    headerBubbleRef: 10.5,   // Bán kính vẽ ô SBD & Mã đề (hệ ref)
    answerBubbleRef: 16.0,  // Bán kính vẽ ô Trả lời P1/P2/P3 (to hơn)
    headerScanRef: 10.0,    // Bán kính lấy mẫu quét SBD & Mã đề (hệ ref)
    answerScanRef: 14.5     // Bán kính lấy mẫu quét Trả lời P1/P2/P3 (hệ ref)
};


window.ham_26_5d_tao_bo_cham_o_to = function (px, width, height, mapPoint, scale, debugCtx, inLog) {
    const luminance = (x, y) => {
        x = Math.max(0, Math.min(width - 1, Math.round(x)));
        y = Math.max(0, Math.min(height - 1, Math.round(y)));
        const p = (y * width + x) * 4;
        return (px[p] + px[p + 1] + px[p + 2]) / 3;
    };

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const darknessThresh = Number(penCfg.darknessThresh) || 0.13;
    const areaRatioThresh = Number(penCfg.areaRatioThresh) || 0.31;

    const rCfg = window.OMR_RadiusConfig || {};
    const rBubbleHeader = window.OMR_HeaderBubbleRadius || Math.max(4, Math.round((Number(rCfg.headerBubbleRef) || 10.5) * scale));
    const rBubbleAnswer = window.OMR_AnswerBubbleRadius || Math.max(6, Math.round((Number(rCfg.answerBubbleRef) || 16.0) * scale));
    const rScanHeader = Math.max(5, Math.round((Number(rCfg.headerScanRef) || 10.0) * scale));
    const rScanAnswer = Math.max(7, Math.round((Number(rCfg.answerScanRef) || 14.5) * scale));
    const rOut = Math.max(11, Math.round(22 * scale));

    if (typeof inLog === 'function') {
        inLog(
            `⭕ Bán kính SBD/Mã đề=${rBubbleHeader}px (quét=${rScanHeader}px) | Bán kính Trả lời=${rBubbleAnswer}px (quét=${rScanAnswer}px)`,
            "#00e5ff"
        );
    }

    const chamTaiPx = (pxX, pxY, zone = 'answer', drawCircle = true) => {
        const isHeaderZone = zone === 'sbd' || zone === 'made' || zone === 'header';
        const rScan = isHeaderZone ? rScanHeader : rScanAnswer;
        const rBubble = isHeaderZone ? rBubbleHeader : rBubbleAnswer;

        const samples = [];
        let sumRing = 0, cntRing = 0;

        for (let yy = -rOut; yy <= rOut; yy += 2) {
            for (let xx = -rOut; xx <= rOut; xx += 2) {
                const dist2 = xx * xx + yy * yy;
                const lum = luminance(pxX + xx, pxY + yy);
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
        const areaRatio = darkPixelCnt / totalSamples;
        const avgDarkness = darkPixelCnt > 0
            ? (sumDarkArea / darkPixelCnt)
            : (meanPaper > (sumAllScan / totalSamples) ? (meanPaper - (sumAllScan / totalSamples)) / safePaper : 0);

        const areaScore = areaRatio * (0.5 + avgDarkness);
        const isMarked = (areaRatio >= areaRatioThresh) && (avgDarkness >= darknessThresh * 0.85);

        if (debugCtx && drawCircle) {
            debugCtx.save();
            debugCtx.beginPath();
            debugCtx.arc(pxX, pxY, rBubble, 0, Math.PI * 2);
            debugCtx.strokeStyle = 'rgba(0, 180, 255, 0.72)';
            debugCtx.lineWidth = Math.max(1.2, 1.1 * scale);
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
    window.ham_26_5d_cham_px_truc_tiep = (pxX, pxY, zone = 'header') => chamTaiPx(pxX, pxY, zone, false);

    return (x, y, zone = 'answer') => {
        const p = mapPoint(x, y);
        return chamTaiPx(p.x, p.y, zone, true);
    };
};



window.ham_26_5f_ve_khung_vung_quet = function (debugCtx, mapPoint, cfg, label, color, lineW, inLog) {
    if (!debugCtx || !cfg) return;

    let tl, tr, br, bl, descBox = '';
    const baseKey = label?.split(':')[0]?.trim();
    const quad = (baseKey && typeof window.ham_26_0_lay_tu_giac_header_hieu_chinh === 'function' && window.OMR_HeaderQuads?.[baseKey])
        ? window.ham_26_0_lay_tu_giac_header_hieu_chinh(baseKey, window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025'] || window.OMR_TEMPLATES?.bgd2025, inLog)
        : (cfg.quad || window.OMR_HeaderQuads?.[baseKey]);

    if (Array.isArray(quad) && quad.length === 4) {
        const [qTL, qTR, qBR, qBL] = quad;
        tl = mapPoint(qTL[0], qTL[1]);
        tr = mapPoint(qTR[0], qTR[1]);
        br = mapPoint(qBR[0], qBR[1]);
        bl = mapPoint(qBL[0], qBL[1]);
        descBox = `Tứ giác[${qTL.map(n => n.toFixed(1))}..${qBR.map(n => n.toFixed(1))}]`;
    } else if (Array.isArray(cfg.box) && cfg.box.length === 4) {
        const [x0, y0, x1, y1] = cfg.box;
        tl = mapPoint(x0, y0);
        tr = mapPoint(x1, y0);
        br = mapPoint(x1, y1);
        bl = mapPoint(x0, y1);
        descBox = `Mẫu[${x0}, ${y0}, ${x1}, ${y1}]`;
    } else if (cfg.xs?.length && cfg.ys?.length) {
        const padX = cfg.xs.length > 1 ? Math.abs(cfg.xs[1] - cfg.xs[0]) * 0.6 : 20;
        const padY = cfg.ys.length > 1 ? Math.abs(cfg.ys[1] - cfg.ys[0]) * 0.6 : 20;
        const x0 = Math.min(...cfg.xs) - padX;
        const x1 = Math.max(...cfg.xs) + padX;
        const y0 = Math.min(...cfg.ys) - padY;
        const y1 = Math.max(...cfg.ys) + padY;
        tl = mapPoint(x0, y0);
        tr = mapPoint(x1, y0);
        br = mapPoint(x1, y1);
        bl = mapPoint(x0, y1);
        descBox = `Mẫu[${x0.toFixed(1)}, ${y0.toFixed(1)}, ${x1.toFixed(1)}, ${y1.toFixed(1)}]`;
    } else {
        if (typeof inLog === 'function') inLog(`⚠️ Không có tọa độ khung cho: ${label}`, "#ff9800");
        return;
    }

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

    [tl, tr, br, bl].forEach((pt) => {
        debugCtx.fillStyle = color;
        debugCtx.beginPath();
        debugCtx.arc(pt.x, pt.y, Math.max(3.5, lineW * 1.4), 0, Math.PI * 2);
        debugCtx.fill();
    });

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

    if (typeof inLog === 'function') {
        const wVung = Math.round(Math.hypot(tr.x - tl.x, tr.y - tl.y));
        const hVung = Math.round(Math.hypot(bl.x - tl.x, bl.y - tl.y));
        inLog(
            `🖼️ [26.5f] Khung "${label}": ${descBox} => Ảnh TL(${Math.round(tl.x)}, ${Math.round(tl.y)}) → BR(${Math.round(br.x)}, ${Math.round(br.y)}) | ${wVung}x${hVung} px`,
            color
        );
    }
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




// window.ham_26_5m_cat_anh_ten_hoc_sinh = function (rectified, sbd = '') {
//     // 👇 ĐẶT NGAY TẠI ĐÂY: fallback cắt từ ảnh/canvas phiếu ghép theo hệ 1552x2254
//     if (!rectified || !rectified.canvas || typeof rectified.mapPoint !== 'function') {
//         const imgEl = document.getElementById('omr_static_image');
//         const srcCanvas = (rectified && rectified.canvas && rectified.canvas.width)
//             ? rectified.canvas
//             : ((imgEl && imgEl.naturalWidth) ? imgEl : null);
//         if (!srcCanvas) return '';

//         const natW = srcCanvas.naturalWidth || srcCanvas.width;
//         const natH = srcCanvas.naturalHeight || srcCanvas.height;
//         const tpl = window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025'] || window.OMR_TEMPLATES?.bgd2025;
//         const refW = tpl?.refWidth || 1552;
//         const refH = tpl?.refHeight || 2254;
//         const meta = window.OMR_RectifiedMeta || {};
//         const padTopRef = typeof meta.padTopRef === 'number' ? meta.padTopRef : 0;
//         const padBotRef = typeof meta.padBotRef === 'number' ? meta.padBotRef : 0;
//         const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

//         const sx = Math.max(0, Math.floor((670.5 / refW) * natW));
//         const sy = Math.max(0, Math.floor(((489.4 + padTopRef) / totalRefH) * natH));
//         const sw = Math.max(1, Math.ceil(((1036.0 - 670.5) / refW) * natW));
//         const sh = Math.max(1, Math.ceil(((574.7 - 489.4) / totalRefH) * natH));

//         const c = document.createElement('canvas');
//         c.width = sw;
//         c.height = sh;
//         c.getContext('2d').drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
//         const cropUrl = c.toDataURL('image/jpeg', 0.94);
//         window.OMR_LastCroppedNameImage = cropUrl;

//         if (imgNameEl) {
//             imgNameEl.src = cropUrl;
//             imgNameEl.style.display = 'block';
//         }
//         if (emptyEl) emptyEl.style.display = 'none';
//         return cropUrl;
//     }
//     // 👇 ĐẶT ĐẾN ĐÂY
    
    
//     const imgNameEl = document.getElementById('kq_anh_ten_hs');
//     const emptyEl = document.getElementById('kq_anh_ten_hs_empty');
//     const nameTxtEl = document.getElementById('kq_ten_hs_sbd');

//     const cleanSbd = String(sbd || document.getElementById('kq_sbd')?.value || '').trim();
//     let hoTen = '';
//     if (cleanSbd && typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function') {
//         const info = window.ham_26_10_1_tra_cuu_hoc_sinh(cleanSbd);
//         hoTen = String(info?.hoTen || '').trim();
//     }

//     if (nameTxtEl) {
//         if (hoTen) {
//             nameTxtEl.innerText = hoTen;
//             nameTxtEl.style.color = '#15803d';
//         } else if (cleanSbd) {
//             nameTxtEl.innerText = `Chưa có trong DS (SBD: ${cleanSbd})`;
//             nameTxtEl.style.color = '#d97706';
//         } else {
//             nameTxtEl.innerText = '---';
//             nameTxtEl.style.color = '#64748b';
//         }
//     }

//     if (!rectified || !rectified.canvas || typeof rectified.mapPoint !== 'function') {
//         return '';
//     }

//     // // Khung đã đo trên hệ mẫu 1552x2254: X: 666.0 -> 1044.8, Y: 452.6 -> 529.4
//     // const pTL = rectified.mapPoint(666.0, 452.6);
//     // const pBR = rectified.mapPoint(1044.8, 529.4);


//     // 👇 ĐẶT NGAY TẠI ĐÂY: khung tên HS vừa đo (X: 670.5 -> 1036.0, Y: 489.4 -> 574.7)
//     const pTL = rectified.mapPoint(670.5, 489.4);
//     const pBR = rectified.mapPoint(1036.0, 574.7);
//     // 👇 ĐẶT ĐẾN ĐÂY



//     const sx = Math.max(0, Math.floor(Math.min(pTL.x, pBR.x)));
//     const sy = Math.max(0, Math.floor(Math.min(pTL.y, pBR.y)));
//     const ex = Math.min(rectified.width, Math.ceil(Math.max(pTL.x, pBR.x)));
//     const ey = Math.min(rectified.height, Math.ceil(Math.max(pTL.y, pBR.y)));
//     const sw = Math.max(1, ex - sx);
//     const sh = Math.max(1, ey - sy);

//     const cropCanvas = document.createElement('canvas');
//     cropCanvas.width = sw;
//     cropCanvas.height = sh;
//     const cropCtx = cropCanvas.getContext('2d');


//     if (
//         !rectified ||
//         !rectified.canvas ||
//         !rectified.canvas.width ||
//         !rectified.canvas.height ||
//         typeof rectified.mapPoint !== 'function'
//     ) {
//         return '';
//     }



//     cropCtx.drawImage(rectified.canvas, sx, sy, sw, sh, 0, 0, sw, sh);

//     const cropUrl = cropCanvas.toDataURL('image/jpeg', 0.94);
//     window.OMR_LastCroppedNameImage = cropUrl;

//     if (imgNameEl) {
//         imgNameEl.src = cropUrl;
//         imgNameEl.style.display = 'block';
//     }
//     if (emptyEl) {
//         emptyEl.style.display = 'none';
//     }

//     return cropUrl;
// };


// vài dòng code định vị bên trên (trong KHOI-26-QuetOMR.js)
// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_26_5m_cat_anh_ten_hoc_sinh = function (rectified, sbd = '') {
    const imgNameEl = document.getElementById('kq_anh_ten_hs');
    const emptyEl = document.getElementById('kq_anh_ten_hs_empty');
    const nameTxtEl = document.getElementById('kq_ten_hs_sbd');
    const logBox = document.getElementById('omr_scan_logs');

    const logName = (msg, color = '#38bdf8') => {
        if (logBox) {
            logBox.insertAdjacentHTML('beforeend', `<div style="color:${color};">${msg}</div>`);
            logBox.scrollTop = logBox.scrollHeight;
        }
    };

    const ganAnhVaoKhung = (cropUrl, infoLog) => {
        if (!cropUrl) return '';
        window.OMR_LastCroppedNameImage = cropUrl;
        if (imgNameEl) {
            imgNameEl.src = cropUrl;
            imgNameEl.style.display = 'block';
        }
        if (emptyEl) emptyEl.style.display = 'none';
        logName(`🪪 [ẢNH TÊN] ${infoLog}`, '#4ade80');
        return cropUrl;
    };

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

    // Nhánh 1: có rectified + mapPoint (chuẩn homography)
    if (rectified && rectified.canvas && rectified.canvas.width && rectified.canvas.height && typeof rectified.mapPoint === 'function') {
        const pTL = rectified.mapPoint(670.5, 489.4);
        const pBR = rectified.mapPoint(1036.0, 574.7);

        const maxW = rectified.width || rectified.canvas.width;
        const maxH = rectified.height || rectified.canvas.height;
        const sx = Math.max(0, Math.floor(Math.min(pTL.x, pBR.x)));
        const sy = Math.max(0, Math.floor(Math.min(pTL.y, pBR.y)));
        const ex = Math.min(maxW, Math.ceil(Math.max(pTL.x, pBR.x)));
        const ey = Math.min(maxH, Math.ceil(Math.max(pTL.y, pBR.y)));
        const sw = ex - sx;
        const sh = ey - sy;

        if (sw > 4 && sh > 4) {
            const cropCanvas = document.createElement('canvas');
            cropCanvas.width = sw;
            cropCanvas.height = sh;
            cropCanvas.getContext('2d').drawImage(rectified.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
            const url = cropCanvas.toDataURL('image/jpeg', 0.94);
            cropCanvas.width = 0;
            cropCanvas.height = 0;
            return ganAnhVaoKhung(url, `mapPoint => (${sx},${sy}) ${sw}x${sh}`);
        }
        logName(`⚠️ [ẢNH TÊN] Vùng cắt rỗng (${sw}x${sh}), thử fallback ảnh tĩnh`, '#facc15');
    }

    // Nhánh 2: fallback cho phiếu ghép / thiếu mapPoint
    const imgEl = document.getElementById('omr_static_image');
    const srcCanvas = (rectified && rectified.canvas && rectified.canvas.width && rectified.canvas.height)
        ? rectified.canvas
        : ((imgEl && imgEl.naturalWidth && imgEl.naturalHeight) ? imgEl : null);

    if (!srcCanvas) {
        logName('❌ [ẢNH TÊN] Không có nguồn ảnh để cắt tên', '#f87171');
        return '';
    }

    const natW = srcCanvas.naturalWidth || srcCanvas.width;
    const natH = srcCanvas.naturalHeight || srcCanvas.height;
    const tpl = window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025'] || window.OMR_TEMPLATES?.bgd2025;
    const refW = tpl?.refWidth || 1552;
    const refH = tpl?.refHeight || 2254;
    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    const isStitched = imgEl?.dataset?.omrStitchAllParts === '1' || Boolean(window.OMR_RectifiedMeta);
    const sx = Math.max(0, Math.floor((670.5 / refW) * natW));
    const sy = Math.max(0, Math.floor(((489.4 + (isStitched ? padTopRef : 0)) / (isStitched ? totalRefH : refH)) * natH));
    const sw = Math.max(1, Math.ceil(((1036.0 - 670.5) / refW) * natW));
    const sh = Math.max(1, Math.ceil(((574.7 - 489.4) / (isStitched ? totalRefH : refH)) * natH));

    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    c.getContext('2d').drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
    const url = c.toDataURL('image/jpeg', 0.94);
    c.width = 0;
    c.height = 0;

    return ganAnhVaoKhung(url, `fallback(${isStitched ? 'ghép' : 'gốc'}) => (${sx},${sy}) ${sw}x${sh}`);
};
// 👇 ĐẶT ĐẾN ĐÂY
// vài dòng code định vị bên dưới




window.ham_26_5p_tim_4_goc_vung = function (integralData, width, height, roughMapRefToImg, boxRef, scale, padRef = 55) {
    const [x0, y0, x1, y1] = boxRef;
    const refCorners = [
        [x0, y0], // TL
        [x1, y0], // TR
        [x0, y1], // BL
        [x1, y1]  // BR
    ];

    const projected = refCorners.map(([rx, ry]) => roughMapRefToImg(rx, ry));
    if (!integralData || !integralData.integral || !integralData.stride) {
        return projected;
    }

    const { integral, stride } = integralData;
    const rectSum = (ax0, ay0, ax1, ay1) => {
        ax0 = Math.max(0, Math.min(width, Math.round(ax0)));
        ay0 = Math.max(0, Math.min(height, Math.round(ay0)));
        ax1 = Math.max(0, Math.min(width, Math.round(ax1)));
        ay1 = Math.max(0, Math.min(height, Math.round(ay1)));
        const area = Math.max(1, (ax1 - ax0) * (ay1 - ay0));
        const sum = integral[ay1 * stride + ax1] - integral[ay0 * stride + ax1] - integral[ay1 * stride + ax0] + integral[ay0 * stride + ax0];
        return { sum, area };
    };

    const padPx = Math.max(14, Math.round(padRef * scale));
    const sizes = [18, 26, 34, 44].map(v => Math.max(8, Math.round(v * scale)));
    const step = Math.max(2, Math.round(2.5 * scale));

    return projected.map((pt, idx) => {
        const cx = pt.x;
        const cy = pt.y;
        const xMin = Math.max(0, Math.round(cx - padPx));
        const xMax = Math.min(width, Math.round(cx + padPx));
        const yMin = Math.max(0, Math.round(cy - padPx));
        const yMax = Math.min(height, Math.round(cy + padPx));

        const scanLeftToRight = (idx === 0 || idx === 2);
        const scanTopToBottom = (idx === 0 || idx === 1);
        const outerX = scanLeftToRight ? xMin : xMax;
        const outerY = scanTopToBottom ? yMin : yMax;

        let best = { score: 0, x: cx, y: cy, distFromOuter: Infinity };

        for (const size of sizes) {
            const half = size / 2;
            const outerHalf = size * 1.1;
            const ys = [];
            const xs = [];

            if (scanTopToBottom) {
                for (let y = yMin + half; y <= yMax - half; y += step) ys.push(y);
            } else {
                for (let y = yMax - half; y >= yMin + half; y -= step) ys.push(y);
            }

            if (scanLeftToRight) {
                for (let x = xMin + half; x <= xMax - half; x += step) xs.push(x);
            } else {
                for (let x = xMax - half; x >= xMin + half; x -= step) xs.push(x);
            }

            for (const y of ys) {
                for (const x of xs) {
                    const inner = rectSum(x - half, y - half, x + half, y + half);
                    const outer = rectSum(x - outerHalf, y - outerHalf, x + outerHalf, y + outerHalf);
                    const innerMean = inner.sum / inner.area;
                    const ringMean = (outer.sum - inner.sum) / Math.max(1, outer.area - inner.area);
                    const contrast = innerMean - ringMean;

                    if (innerMean > 70 && contrast > 42) {
                        const distFromOuter = Math.hypot(x - outerX, y - outerY);
                        const isOuterAnchor = best.score <= 42 || (distFromOuter + 8 * scale < best.distFromOuter && contrast >= best.score * 0.85);
                        const isStronger = contrast > best.score * 1.3;
                        if (isOuterAnchor || isStronger) {
                            best = { score: contrast, x, y, distFromOuter };
                        }
                    }
                }
            }
        }

        // Chỉ nhận điểm dò cục bộ nếu nằm hợp lý quanh vị trí chiếu thô (tránh nhảy nhầm sang ô tô/chữ)
        if (best.score > 42 && Math.hypot(best.x - cx, best.y - cy) <= padPx * 0.9) {
            return { x: best.x, y: best.y };
        }
        return { x: cx, y: cy };
    });
};

window.ham_26_5q_tim_4_goc_tieu_de = function (integralData, width, height, roughMapRefToImg, headerCornersRef, scale, searchRadiusRef = 65, inLog = null, sheetTopCorners = null) {
    // 2 góc trên lấy thẳng từ 2 mốc góc trên của giấy tổng (không quét tìm)
    const topLeft = (sheetTopCorners && sheetTopCorners[0]) || roughMapRefToImg(headerCornersRef[0][0], headerCornersRef[0][1]);
    const topRight = (sheetTopCorners && sheetTopCorners[1]) || roughMapRefToImg(headerCornersRef[1][0], headerCornersRef[1][1]);

    const blEst = roughMapRefToImg(headerCornersRef[2][0], headerCornersRef[2][1]);
    const brEst = roughMapRefToImg(headerCornersRef[3][0], headerCornersRef[3][1]);

    if (!integralData || !integralData.integral || !integralData.stride) {
        return [topLeft, topRight, blEst, brEst];
    }

    const { integral, stride } = integralData;
    const rectSum = (x0, y0, x1, y1) => {
        x0 = Math.max(0, Math.min(width, Math.round(x0)));
        y0 = Math.max(0, Math.min(height, Math.round(y0)));
        x1 = Math.max(0, Math.min(width, Math.round(x1)));
        y1 = Math.max(0, Math.min(height, Math.round(y1)));
        const area = Math.max(1, (x1 - x0) * (y1 - y0));
        const sum = integral[y1 * stride + x1] - integral[y0 * stride + x1] - integral[y1 * stride + x0] + integral[y0 * stride + x0];
        return { sum, area };
    };

    const radiusPx = Math.max(18, Math.round(searchRadiusRef * scale));
    const sizes = [16, 22, 30, 40].map(v => Math.max(8, Math.round(v * scale)));
    const step = Math.max(2, Math.round(2.5 * scale));

    const timMotGocDuoi = (estPt, name, isLeft) => {
        const xMin = Math.max(0, Math.round(estPt.x - radiusPx));
        const xMax = Math.min(width, Math.round(estPt.x + radiusPx));
        const yMin = Math.max(0, Math.round(estPt.y - radiusPx));
        const yMax = Math.min(height, Math.round(estPt.y + radiusPx));
        const outerX = isLeft ? xMin : xMax;

        let best = {
            score: 0,
            x: estPt.x,
            y: estPt.y,
            distFromOuter: Infinity
        };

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

                    if (innerMean > 70 && contrast > 45) {
                        const distToEst = Math.hypot(x - estPt.x, y - estPt.y);
                        const bestDistToEst = Math.hypot(best.x - estPt.x, best.y - estPt.y);
                        const isBetterContrast = contrast > best.score * 1.08;
                        const isCloserWithSimilarContrast = Math.abs(contrast - best.score) <= 6 && distToEst < bestDistToEst;
                        const distFromOuter = Math.hypot(x - outerX, y - yMax);

                        if (best.score <= 45 || isBetterContrast || isCloserWithSimilarContrast) {
                            best = { score: contrast, x, y, distFromOuter };
                        }
                    }
                }
            }
        }

        if (best.score > 45) {
            if (typeof inLog === 'function') {
                inLog(
                    `   ↳ ${name}: (${Math.round(best.x)}, ${Math.round(best.y)}) [lệch ước tính ${Math.round(Math.hypot(best.x - estPt.x, best.y - estPt.y))}px | tương phản ${Math.round(best.score)}]`,
                    "#00e5ff"
                );
            }
            return { x: best.x, y: best.y };
        }

        if (typeof inLog === 'function') {
            inLog(`   ↳ ${name}: dùng vị trí ước tính (${Math.round(estPt.x)}, ${Math.round(estPt.y)})`, "#ffc107");
        }
        return { x: estPt.x, y: estPt.y };
    };

    const botLeft = timMotGocDuoi(blEst, 'BL_TieuDe', true);
    const botRight = timMotGocDuoi(brEst, 'BR_TieuDe', false);

    return [topLeft, topRight, botLeft, botRight];
};

// ==============================================================================
// VẼ RIÊNG KHUNG TỔNG / KHUNG TIÊU ĐỀ (MẶC ĐỊNH TẮT KHUNG TIÊU ĐỀ ĐỂ RÀ SOÁT)
// ==============================================================================
window.ham_26_5r_ve_khung_tong_va_tieu_de = function (ctx, lineW, {
    tongCorners = null,
    tieuDeCorners = null,
    tongLabel = 'KHUNG TỔNG',
    tieuDeLabel = 'KHUNG TIÊU ĐỀ',
    drawTong = true,
    drawTieuDe = false
} = {}, inLog = null) {
    if (!ctx) return;
    const lw = Math.max(2, lineW || 2);
    const cw = ctx.canvas?.width || 1552;
    const ch = ctx.canvas?.height || 2254;
    const fontSize = Math.max(13, Math.min(26, Math.round(cw / 88)));

    const veTuGiac = (pts, strokeStyle, fillDotStyle, label, dash = []) => {
        if (!Array.isArray(pts) || pts.length < 4 || pts.some(p => !p || typeof p.x !== 'number' || typeof p.y !== 'number')) {
            return;
        }
        const order = [pts[0], pts[1], pts[3], pts[2]];

        ctx.save();
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lw;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(order[0].x, order[0].y);
        ctx.lineTo(order[1].x, order[1].y);
        ctx.lineTo(order[2].x, order[2].y);
        ctx.lineTo(order[3].x, order[3].y);
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);

        if (fillDotStyle) {
            order.forEach((pt) => {
                ctx.fillStyle = fillDotStyle;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, Math.max(4, lw * 1.8), 0, Math.PI * 2);
                ctx.fill();
            });
        }

        if (label) {
            const lx = Math.max(4, Math.min(order[0].x, cw - 180));
            const ly = Math.max(fontSize + 8, order[0].y - 6);
            ctx.font = `bold ${fontSize}px monospace`;
            const tw = ctx.measureText(label).width;
            ctx.fillStyle = strokeStyle;
            ctx.fillRect(lx - 2, ly - fontSize, tw + 8, fontSize + 6);
            ctx.fillStyle = '#0f172a';
            ctx.fillText(label, lx + 2, ly);
        }
        ctx.restore();
    };

    if (drawTong) {
        veTuGiac(tongCorners, '#00e5ff', '#ff0000', tongLabel, []);
    }
    if (drawTieuDe) {
        veTuGiac(tieuDeCorners, '#f59e0b', '#ffeb3b', tieuDeLabel, [lw * 3, lw * 2]);
    }

    if (typeof window.ham_26_5s_log_thong_tin_khung === 'function') {
        window.ham_26_5s_log_thong_tin_khung({
            stage: `26.5r (drawTong=${Boolean(drawTong)}, drawTieuDe=${Boolean(drawTieuDe)})`,
            canvasSize: { width: cw, height: ch },
            tongCorners: drawTong ? tongCorners : null,
            tieuDeCorners: drawTieuDe ? tieuDeCorners : null
        }, inLog);
    }
};
// ==============================================================================
// HÀM RÀ SOÁT & LOG THÔNG TIN CÁC KHUNG
// ==============================================================================
window.ham_26_5s_log_thong_tin_khung = function (info = {}, inLog = null) {
    const logK = (msg, color = "#00e5ff") => {
        if (typeof inLog === 'function') {
            inLog(msg, color);
            return;
        }
        const logBox = document.getElementById('omr_scan_logs');
        if (logBox) {
            logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
            logBox.scrollTop = logBox.scrollHeight;
        }
    };

    const {
        stage = 'KHÔNG RÕ BƯỚC',
        canvasSize = null,
        tongCorners = null,
        tieuDeCorners = null,
        searchZones = null,
        extraBoxes = null
    } = info || {};

    logK(`📐 [RÀ SOÁT KHUNG - ${stage}]${canvasSize ? ` Canvas: ${canvasSize.width}x${canvasSize.height} px` : ''}`, "#00ffcc");

    if (Array.isArray(searchZones) && searchZones.length > 0) {
        searchZones.forEach((z) => {
            if (!z || !Array.isArray(z.zone)) return;
            const [xMin, xMax, yMin, yMax] = z.pxBox || [];
            logK(
                `   • Vùng dò mốc [${z.name}]: tỷ lệ [${z.zone.join(', ')}]${xMin != null ? ` => PX [${xMin}..${xMax}, ${yMin}..${yMax}] (${xMax - xMin}x${yMax - yMin} px)` : ''}`,
                "#ffd600"
            );
        });
    }

    const logTuGiac = (tenKhung, pts, mau = "#00e5ff") => {
        if (!Array.isArray(pts) || pts.length < 4 || pts.some(p => !p || typeof p.x !== 'number' || typeof p.y !== 'number')) {
            logK(`   • ${tenKhung}: chưa có đủ 4 điểm hợp lệ`, "#ff9800");
            return;
        }
        const [tl, tr, bl, br] = pts;
        const wTop = Math.round(Math.hypot(tr.x - tl.x, tr.y - tl.y));
        const wBot = Math.round(Math.hypot(br.x - bl.x, br.y - bl.y));
        const hLeft = Math.round(Math.hypot(bl.x - tl.x, bl.y - tl.y));
        const hRight = Math.round(Math.hypot(br.x - tr.x, br.y - tr.y));

        logK(
            `   • ${tenKhung}: TL(${Math.round(tl.x)}, ${Math.round(tl.y)}) | TR(${Math.round(tr.x)}, ${Math.round(tr.y)}) | BR(${Math.round(br.x)}, ${Math.round(br.y)}) | BL(${Math.round(bl.x)}, ${Math.round(bl.y)})`,
            mau
        );
        logK(
            `     ↳ Cạnh trên=${wTop}px, dưới=${wBot}px | trái=${hLeft}px, phải=${hRight}px`,
            "#cbd5e1"
        );
    };

    if (tongCorners) logTuGiac('Khung tổng (4 mốc)', tongCorners, "#00e5ff");
    if (tieuDeCorners) logTuGiac('Khung tiêu đề (4 góc)', tieuDeCorners, "#f59e0b");

    if (Array.isArray(extraBoxes) && extraBoxes.length > 0) {
        extraBoxes.forEach((b) => {
            if (!b) return;
            logK(`   • Khung [${b.label}]: ${b.desc || ''}`, b.color || "#94a3b8");
        });
    }
};




// VẼ KHUNG CHI TIẾT & TỔNG ĐIỂM (26.6b) + LOG THÔNG TIN KHUNG
// ==============================================================================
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

        logB(`🖼️ [26.6b] Khung Chi tiết: Mẫu[${xMin}, ${yMin}, ${xMax}, ${yMax}] => Ảnh(${Math.round(detX)}, ${Math.round(detY)}) | ${Math.round(detW)}x${Math.round(detH)} px`, "#38bdf8");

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

        while (contentH + padY * 2 > detH && baseFont > 8) {
            baseFont -= 1;
            padX = Math.max(5, Math.round(baseFont * 0.45));
            padY = Math.max(4, Math.round(baseFont * 0.3));
            maxTextW = detW - padX * 2;
            allLines = buildDetailLines(baseFont);
            contentH = allLines.reduce((sum, l) => sum + l.h, 0);
        }

        const extraSpace = Math.max(0, detH - padY * 2 - contentH);
        const extraPerLine = allLines.length > 1 ? extraSpace / (allLines.length - 1) : 0;

        ctx.save();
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

        const finalScoreText = tongDiemText || (groupsData.find(g => g.isFinal)?.headerText || '').replace(/^Điểm:\s*/i, '');
        if (finalScoreText) {
            const scTl = mapPoint(767.7, 139.0);
            const scTr = mapPoint(1007.4, 139.0);
            const scBl = mapPoint(767.7, 448.8);

            const scX = Math.max(4, Math.min(scTl.x, scBl.x));
            const scY = Math.max(4, Math.min(scTl.y, scTr.y));
            const scW = Math.max(80, Math.hypot(scTr.x - scTl.x, scTr.y - scTl.y));
            const scH = Math.max(80, Math.hypot(scBl.x - scTl.x, scBl.y - scTl.y));

            logB(`🖼️ [26.6b] Khung Tổng điểm: Mẫu[767.7, 139.0, 1007.4, 448.8] => Ảnh(${Math.round(scX)}, ${Math.round(scY)}) | ${Math.round(scW)}x${Math.round(scH)} px`, "#198754");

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
window.OMR_ZoomState = window.OMR_ZoomState || { scale: 1, tx: 0, ty: 0 };
window.OMR_IsCropping = false;
window.OMR_CropRectNorm = null; // { left, top, right, bottom } chuẩn hóa 0..1 trên ảnh gốc

window.ham_26_8_1_ap_dung_zoom = function () {
    const { scale, tx, ty } = window.OMR_ZoomState || { scale: 1, tx: 0, ty: 0 };
    const transformVal = `translate(${tx}px, ${ty}px) scale(${scale})`;

    ['omr_static_image', 'omr_canvas_debug'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.style.transformOrigin = '0 0';
            el.style.transform = transformVal;
        }
    });

    if (window.OMR_IsCropping && typeof window.ham_26_8_8_ve_khung_crop === 'function') {
        window.ham_26_8_8_ve_khung_crop();
    }
};

window.ham_26_8_2_reset_zoom = function () {
    window.OMR_ZoomState = { scale: 1, tx: 0, ty: 0 };
    window.ham_26_8_1_ap_dung_zoom();
};

window.ham_26_8_3_thiet_lap_zoom_anh = function () {
    const container = document.getElementById('omr_camera_container');
    if (!container) return;

    container.style.touchAction = 'none';

    if (container.dataset.zoomPanBound === '1') return;
    container.dataset.zoomPanBound = '1';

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

    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let originTx = 0;
    let originTy = 0;
    let movedDistance = 0;

    container.addEventListener('pointerdown', function (e) {
        if (window.OMR_IsPicking || window.OMR_IsCropping) return;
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
        if (!isDragging || window.OMR_IsPicking || window.OMR_IsCropping) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        movedDistance = Math.hypot(dx, dy);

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

window.ham_26_8_8_ve_khung_crop = function () {
    const container = document.getElementById('omr_camera_container');
    if (!container) return;

    let overlay = document.getElementById('omr_crop_selection_overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'omr_crop_selection_overlay';
        overlay.style.position = 'absolute';
        overlay.style.inset = '0';
        overlay.style.zIndex = '6';
        overlay.style.pointerEvents = 'none';
        overlay.style.display = 'none';
        container.appendChild(overlay);
    }

    const imgEl = document.getElementById('omr_static_image');
    const r = window.OMR_CropRectNorm;
    if (!window.OMR_IsCropping || !r || !imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) {
        overlay.style.display = 'none';
        overlay.innerHTML = '';
        return;
    }

    const cRect = container.getBoundingClientRect();
    const natW = imgEl.naturalWidth;
    const natH = imgEl.naturalHeight;
    const baseScale = Math.min(cRect.width / natW, cRect.height / natH);
    const drawW = natW * baseScale;
    const drawH = natH * baseScale;
    const drawX = (cRect.width - drawW) / 2;
    const drawY = (cRect.height - drawH) / 2;

    const st = window.OMR_ZoomState || { scale: 1, tx: 0, ty: 0 };
    const sc = Number(st.scale) || 1;
    const tx = Number(st.tx) || 0;
    const ty = Number(st.ty) || 0;

    const imgPtToCss = (nx, ny) => ({
        x: tx + (drawX + nx * drawW) * sc,
        y: ty + (drawY + ny * drawH) * sc
    });

    const pTL = imgPtToCss(r.left, r.top);
    const pBR = imgPtToCss(r.right, r.bottom);

    const boxLeft = Math.max(0, Math.min(cRect.width, pTL.x));
    const boxTop = Math.max(0, Math.min(cRect.height, pTL.y));
    const boxW = Math.max(12, Math.min(cRect.width - boxLeft, pBR.x - pTL.x));
    const boxH = Math.max(12, Math.min(cRect.height - boxTop, pBR.y - pTL.y));

    const edgeStyle = 'position:absolute;background:#38bdf8;border-radius:3px;box-shadow:0 0 3px rgba(0,0,0,0.8);';
    const cornerStyle = 'position:absolute;width:12px;height:12px;background:#facc15;border:2px solid #0f172a;border-radius:2px;box-sizing:border-box;';

    overlay.innerHTML = `
        <div id="omr_crop_box" style="
            position:absolute;
            left:${boxLeft.toFixed(1)}px;
            top:${boxTop.toFixed(1)}px;
            width:${boxW.toFixed(1)}px;
            height:${boxH.toFixed(1)}px;
            border:2px solid #38bdf8;
            box-shadow:0 0 0 9999px rgba(0,0,0,0.48);
            box-sizing:border-box;
        ">
            <div style="${edgeStyle} top:-4px; left:50%; transform:translateX(-50%); width:36px; height:6px;"></div>
            <div style="${edgeStyle} bottom:-4px; left:50%; transform:translateX(-50%); width:36px; height:6px;"></div>
            <div style="${edgeStyle} left:-4px; top:50%; transform:translateY(-50%); width:6px; height:36px;"></div>
            <div style="${edgeStyle} right:-4px; top:50%; transform:translateY(-50%); width:6px; height:36px;"></div>

            <div style="${cornerStyle} top:-6px; left:-6px;"></div>
            <div style="${cornerStyle} top:-6px; right:-6px;"></div>
            <div style="${cornerStyle} bottom:-6px; left:-6px;"></div>
            <div style="${cornerStyle} bottom:-6px; right:-6px;"></div>
        </div>
    `;
    overlay.style.display = 'block';
};

window.ham_26_8_7_bat_tat_crop_phieu = function (forceEnable = null) {
    const imgEl = document.getElementById('omr_static_image');
    const container = document.getElementById('omr_camera_container');
    const btnCrop = document.getElementById('btn_crop_phieu');
    const cropBar = document.getElementById('omr_confirm_crop_bar');

    const isVisible = imgEl && window.getComputedStyle(imgEl).display !== 'none' && imgEl.src;
    if (!isVisible) {
        alert("Vui lòng tải ảnh hoặc chụp phiếu trước khi crop!");
        return;
    }

    if (window.OMR_IsPicking && typeof window.ham_26_7_bat_dau_do_4_goc === 'function') {
        window.ham_26_7_bat_dau_do_4_goc();
    }

    const nextState = typeof forceEnable === 'boolean' ? forceEnable : !window.OMR_IsCropping;
    window.OMR_IsCropping = nextState;

    if (nextState) {
        window.OMR_IsEditingBubbles = false;
        if (typeof window.ham_26_9_1_cap_nhat_nut_che_do === 'function') {
            window.ham_26_9_1_cap_nhat_nut_che_do();
        }

        window.OMR_CropRectNorm = { left: 0, top: 0, right: 1, bottom: 1 };

        if (cropBar) cropBar.style.display = 'flex';
        if (btnCrop) {
            btnCrop.innerText = '✂️ Đang crop';
            btnCrop.style.background = '#0284c7';
        }

        if (container) {
            container.style.touchAction = 'none';
            container.style.cursor = 'crosshair';

            if (!container.dataset.cropEdgeBound) {
                container.dataset.cropEdgeBound = '1';
                let activeHandle = null;
                let activePointerId = null;
                let startClientX = 0;
                let startClientY = 0;
                let startRect = null;

                const getBoxCssRect = () => {
                    const cRect = container.getBoundingClientRect();
                    const natW = imgEl.naturalWidth || 1;
                    const natH = imgEl.naturalHeight || 1;
                    const baseScale = Math.min(cRect.width / natW, cRect.height / natH);
                    const drawW = natW * baseScale;
                    const drawH = natH * baseScale;
                    const drawX = (cRect.width - drawW) / 2;
                    const drawY = (cRect.height - drawH) / 2;

                    const st = window.OMR_ZoomState || { scale: 1, tx: 0, ty: 0 };
                    const sc = Number(st.scale) || 1;
                    const tx = Number(st.tx) || 0;
                    const ty = Number(st.ty) || 0;

                    const r = window.OMR_CropRectNorm || { left: 0, top: 0, right: 1, bottom: 1 };
                    const toCss = (nx, ny) => ({
                        x: tx + (drawX + nx * drawW) * sc,
                        y: ty + (drawY + ny * drawH) * sc
                    });
                    const p0 = toCss(r.left, r.top);
                    const p1 = toCss(r.right, r.bottom);
                    return {
                        cRect,
                        drawW: Math.max(1, drawW * sc),
                        drawH: Math.max(1, drawH * sc),
                        left: p0.x,
                        top: p0.y,
                        right: p1.x,
                        bottom: p1.y
                    };
                };

                const detectHandle = (clientX, clientY) => {
                    const b = getBoxCssRect();
                    const x = clientX - b.cRect.left;
                    const y = clientY - b.cRect.top;
                    const tol = 24;

                    const nearL = Math.abs(x - b.left) <= tol && y >= b.top - tol && y <= b.bottom + tol;
                    const nearR = Math.abs(x - b.right) <= tol && y >= b.top - tol && y <= b.bottom + tol;
                    const nearT = Math.abs(y - b.top) <= tol && x >= b.left - tol && x <= b.right + tol;
                    const nearB = Math.abs(y - b.bottom) <= tol && x >= b.left - tol && x <= b.right + tol;

                    if (nearT && nearL) return 'tl';
                    if (nearT && nearR) return 'tr';
                    if (nearB && nearL) return 'bl';
                    if (nearB && nearR) return 'br';
                    if (nearT) return 'top';
                    if (nearB) return 'bottom';
                    if (nearL) return 'left';
                    if (nearR) return 'right';
                    if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) return 'move';
                    return null;
                };

                const cursorMap = {
                    top: 'ns-resize',
                    bottom: 'ns-resize',
                    left: 'ew-resize',
                    right: 'ew-resize',
                    tl: 'nwse-resize',
                    br: 'nwse-resize',
                    tr: 'nesw-resize',
                    bl: 'nesw-resize',
                    move: 'move'
                };

                container.addEventListener('pointerdown', (e) => {
                    if (!window.OMR_IsCropping) return;
                    if (e.pointerType === 'mouse' && e.button !== 0) return;

                    const h = detectHandle(e.clientX, e.clientY);
                    if (!h) return;

                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();

                    activeHandle = h;
                    activePointerId = e.pointerId;
                    startClientX = e.clientX;
                    startClientY = e.clientY;
                    startRect = { ...(window.OMR_CropRectNorm || { left: 0, top: 0, right: 1, bottom: 1 }) };
                    container.style.cursor = cursorMap[h] || 'crosshair';

                    try { container.setPointerCapture(e.pointerId); } catch (_) { }
                }, true);

                const handleMove = (e) => {
                    if (!window.OMR_IsCropping) return;

                    if (!activeHandle) {
                        const h = detectHandle(e.clientX, e.clientY);
                        container.style.cursor = h ? cursorMap[h] : 'crosshair';
                        return;
                    }

                    if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) {
                        return;
                    }

                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();

                    const b = getBoxCssRect();
                    const dNormX = (e.clientX - startClientX) / b.drawW;
                    const dNormY = (e.clientY - startClientY) / b.drawH;
                    const minSize = 0.04;
                    const next = { ...startRect };

                    if (activeHandle === 'move') {
                        const w = startRect.right - startRect.left;
                        const h = startRect.bottom - startRect.top;
                        const nl = Math.max(0, Math.min(1 - w, startRect.left + dNormX));
                        const nt = Math.max(0, Math.min(1 - h, startRect.top + dNormY));
                        next.left = nl;
                        next.right = nl + w;
                        next.top = nt;
                        next.bottom = nt + h;
                    } else {
                        if (activeHandle.includes('l') || activeHandle === 'left') {
                            next.left = Math.max(0, Math.min(startRect.right - minSize, startRect.left + dNormX));
                        }
                        if (activeHandle.includes('r') || activeHandle === 'right') {
                            next.right = Math.min(1, Math.max(startRect.left + minSize, startRect.right + dNormX));
                        }
                        if (activeHandle.includes('t') || activeHandle === 'top') {
                            next.top = Math.max(0, Math.min(startRect.bottom - minSize, startRect.top + dNormY));
                        }
                        if (activeHandle.includes('b') || activeHandle === 'bottom') {
                            next.bottom = Math.min(1, Math.max(startRect.top + minSize, startRect.bottom + dNormY));
                        }
                    }

                    window.OMR_CropRectNorm = next;
                    if (typeof window.ham_26_8_8_ve_khung_crop === 'function') {
                        window.ham_26_8_8_ve_khung_crop();
                    }
                };

                const endEdgeDrag = (e) => {
                    if (!activeHandle) return;
                    if (e && activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) {
                        return;
                    }

                    if (e) {
                        e.stopPropagation();
                        e.stopImmediatePropagation();
                    }

                    if (activePointerId !== null) {
                        try { container.releasePointerCapture(activePointerId); } catch (_) { }
                    }

                    activeHandle = null;
                    activePointerId = null;
                    startRect = null;
                    container.style.cursor = window.OMR_IsCropping ? 'crosshair' : 'default';
                };

                container.addEventListener('pointermove', handleMove, true);
                window.addEventListener('pointermove', handleMove, true);
                container.addEventListener('pointerup', endEdgeDrag, true);
                container.addEventListener('pointercancel', endEdgeDrag, true);
                window.addEventListener('pointerup', endEdgeDrag, true);
                window.addEventListener('pointercancel', endEdgeDrag, true);
            }
        }
        if (typeof window.ham_26_8_8_ve_khung_crop === 'function') {
            window.ham_26_8_8_ve_khung_crop();
        }
    } else {
        if (cropBar) cropBar.style.display = 'none';
        if (btnCrop) {
            btnCrop.innerText = '✂️ Crop phiếu';
            btnCrop.style.background = '#14b8a6';
        }
        if (container) container.style.cursor = 'default';
        if (typeof window.ham_26_8_8_ve_khung_crop === 'function') {
            window.ham_26_8_8_ve_khung_crop();
        }
    }
};

window.ham_26_8_9_luu_anh_crop = function (mode = 'overwrite') {
    const imgEl = document.getElementById('omr_static_image');
    const r = window.OMR_CropRectNorm;
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight || !r) {
        alert("Chưa có khung crop hợp lệ!");
        return;
    }

    const natW = imgEl.naturalWidth;
    const natH = imgEl.naturalHeight;
    const sx = Math.max(0, Math.floor(r.left * natW));
    const sy = Math.max(0, Math.floor(r.top * natH));
    const ex = Math.min(natW, Math.ceil(r.right * natW));
    const ey = Math.min(natH, Math.ceil(r.bottom * natH));
    const sw = Math.max(1, ex - sx);
    const sh = Math.max(1, ey - sy);

    const outC = document.createElement('canvas');
    outC.width = sw;
    outC.height = sh;
    const outCtx = outC.getContext('2d');
    outCtx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, sw, sh);
    const croppedUrl = outC.toDataURL('image/jpeg', 0.98);
    outC.width = 0;
    outC.height = 0;

    const baseName = String(window.OMR_CurrentImageName || 'phieu_omr')
        .trim()
        .replace(/\s*\(\d+\)$/, '')
        .replace(/[^a-zA-Z0-9_-]/g, '_') || 'phieu_omr';

    if (mode === 'new') {
        const fileName = `${baseName}_crop.jpg`;
        const a = document.createElement('a');
        a.href = croppedUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    window.ham_26_8_7_bat_tat_crop_phieu(false);
    if (typeof window.ham_26_8_2_reset_zoom === 'function') {
        window.ham_26_8_2_reset_zoom();
    }

    if (Array.isArray(window.OMR_BatchItems) && window.OMR_BatchIndex >= 0 && window.OMR_BatchItems[window.OMR_BatchIndex]) {
        const curItem = window.OMR_BatchItems[window.OMR_BatchIndex];
        curItem.srcDataUrl = croppedUrl;
        curItem.graded = false;
        curItem.gradedImageDataUrl = '';
    }

    // Tự động bắt 4 mốc và chấm sau khi crop
    imgEl.onload = () => {
        requestAnimationFrame(() => {
            if (typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
                window.ham_26_5_loi_nhan_dien_homography(imgEl);
            }
        });
    };

    imgEl.dataset.omrStitchAllParts = '0';
    imgEl.src = croppedUrl;

    const status = document.getElementById('omr_camera_status');
    if (status) {
        status.innerText = mode === 'new'
            ? `💾 Đã lưu ${baseName}_crop.jpg & đang tự bắt ảnh chấm...`
            : "♻️ Đã lưu crop & đang tự bắt ảnh chấm...";
        status.style.background = "#198754";
    }
};

window.ham_26_8_10_huy_crop_phieu = function () {
    window.OMR_CropRectNorm = null;
    window.ham_26_8_7_bat_tat_crop_phieu(false);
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


const coTheChinhSuaTrenPhieu = (canvas) => {
    if (!canvas || !canvas.width) return false;
    if (typeof window.OMR_InvMapPoint === 'function') return true;
    const imgEl = document.getElementById('omr_static_image');
    return Boolean(
        imgEl?.dataset?.omrStitchAllParts === '1' ||
        window.OMR_RectifiedMeta ||
        window.OMR_StitchedP1Grid ||
        window.OMR_StitchedP2Grid ||
        window.OMR_StitchedP3Grid ||
        window.OMR_StitchedSbdGrid ||
        window.OMR_StitchedMaDeGrid
    );
};


window.ham_26_9_3_bat_tat_che_do_to = function () {
    const canvas = document.getElementById('omr_canvas_debug');
    const container = document.getElementById('omr_camera_container');
    const imgEl = document.getElementById('omr_static_image');
    const isStitched = imgEl?.dataset?.omrStitchAllParts === '1' || Boolean(window.OMR_RectifiedMeta);

    if (!canvas || !canvas.width || (!isStitched && typeof window.OMR_InvMapPoint !== 'function')) {
        alert("Vui lòng tải ảnh hoặc chụp phiếu trước khi sửa ô tô!");
        return;
    }

    if (window.OMR_IsPicking && typeof window.ham_26_7_bat_dau_do_4_goc === 'function') {
        window.ham_26_7_bat_dau_do_4_goc();
    }

    // 👇 ĐẶT NGAY TẠI ĐÂY: tắt hẳn chế độ Vẽ Paint & crop trước khi bật sửa ô tô
    if (window.OMR_PaintState?.active && typeof window.ham_26_9_20_bat_tat_ve_paint === 'function') {
        window.ham_26_9_20_bat_tat_ve_paint(false);
    }
    if (window.OMR_IsCropping && typeof window.ham_26_8_7_bat_tat_crop_phieu === 'function') {
        window.ham_26_8_7_bat_tat_crop_phieu(false);
    }
    const debugCanvas = document.getElementById('omr_canvas_debug');
    if (debugCanvas) debugCanvas.style.pointerEvents = 'none';
// 👇 ĐẶT ĐẾN ĐÂY

    window.OMR_EditAction = 'toggle';

    if (window.OMR_IsEditingBubbles) {
        window.OMR_IsEditingBubbles = false;
        if (container) container.style.cursor = "grab";
    } else {
        if (!window.OMR_SavedScanSnapshot && typeof window.ham_26_9_2_chup_snapshot_hien_tai === 'function') {
            window.OMR_SavedScanSnapshot = window.ham_26_9_2_chup_snapshot_hien_tai();
        }
        window.OMR_IsEditingBubbles = true;
        if (container) container.style.cursor = "pointer";
    }

    const btnPaint = document.getElementById('btn_che_do_to_o');
    const btnBlock = document.getElementById('btn_loai_o_bat_nham');
    if (btnPaint) {
        btnPaint.innerText = window.OMR_IsEditingBubbles ? "✅ Đang sửa ô tô" : "✏️ Tô / Xóa tô";
        btnPaint.style.background = window.OMR_IsEditingBubbles ? "#198754" : "#6f42c1";
    }
    if (btnBlock) {
        btnBlock.style.display = 'none';
    }
};

window.ham_26_9_4_bat_tat_che_do_loai_o = function () {
    window.ham_26_9_3_bat_tat_che_do_to();
};




window.ham_26_9_4_bat_tat_che_do_loai_o = function () {
    const canvas = document.getElementById('omr_canvas_debug');
    const container = document.getElementById('omr_camera_container');
    if (!coTheChinhSuaTrenPhieu(canvas)) {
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




window.ham_26_9_6_tim_o_gan_nhat = function (refX, refY, stitchedPx = null) {
    const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
    const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
    const cauTruc = window.OMR_CurrentTask?.cau_truc_diem || {};
    if (!template) return null;

    // Ưu tiên dò trực tiếp theo tọa độ pixel trên phiếu ghép nếu đang ở phiếu ghép và có lưới ô
    const imgEl = document.getElementById('omr_static_image');
    const isStitched = imgEl?.dataset?.omrStitchAllParts === '1' || Boolean(window.OMR_RectifiedMeta);
    if (isStitched && stitchedPx && typeof stitchedPx.px === 'number' && typeof stitchedPx.py === 'number') {
        const { px, py } = stitchedPx;
        let bestPx = null;
        let minPxDist = 26;

        const checkStitchedCell = (cx, cy, meta) => {
            if (typeof cx !== 'number' || typeof cy !== 'number') return;
            const d = Math.hypot(px - cx, py - cy);
            if (d <= minPxDist) {
                minPxDist = d;
                bestPx = { ...meta, x: meta.refX ?? refX, y: meta.refY ?? refY, pxX: cx, pxY: cy, dist: d };
            }
        };

        const sbdGrid = window.OMR_StitchedSbdGrid?.gridPts;
        if (Array.isArray(sbdGrid)) {
            sbdGrid.forEach((row, digit) => {
                (row || []).forEach((pt, col) => {
                    checkStitchedCell(pt.x, pt.y, {
                        zone: 'sbd',
                        col: pt.col ?? col,
                        val: String(pt.digit ?? digit),
                        refX: pt.refX,
                        refY: pt.refY
                    });
                });
            });
        }

        const madeGrid = window.OMR_StitchedMaDeGrid?.gridPts;
        if (Array.isArray(madeGrid)) {
            madeGrid.forEach((row, digit) => {
                (row || []).forEach((pt, col) => {
                    checkStitchedCell(pt.x, pt.y, {
                        zone: 'made',
                        col: pt.col ?? col,
                        val: String(pt.digit ?? digit),
                        refX: pt.refX,
                        refY: pt.refY
                    });
                });
            });
        }

        const p1Cells = window.OMR_StitchedP1Grid?.cells;
        if (Array.isArray(p1Cells)) {
            p1Cells.forEach((cell) => {
                checkStitchedCell(cell.x, cell.y, {
                    zone: 'p1',
                    q: cell.q,
                    val: String(cell.choice || ''),
                    refX: cell.refX,
                    refY: cell.refY
                });
            });
        }

        const p2Cells = window.OMR_StitchedP2Grid?.cells;
        if (Array.isArray(p2Cells)) {
            p2Cells.forEach((cell) => {
                checkStitchedCell(cell.x, cell.y, {
                    zone: 'p2',
                    q: cell.q,
                    sub: cell.sub,
                    val: String(cell.choice || ''),
                    refX: cell.refX,
                    refY: cell.refY
                });
            });
        }

        const p3Cells = window.OMR_StitchedP3Grid?.cells;
        if (Array.isArray(p3Cells)) {
            p3Cells.forEach((cell) => {
                checkStitchedCell(cell.x, cell.y, {
                    zone: 'p3',
                    q: cell.q,
                    col: cell.col,
                    val: String(cell.char || ''),
                    refX: cell.refX,
                    refY: cell.refY
                });
            });
        }

        if (bestPx) return bestPx;
    }

    let best = null;
    let minDist = 24;

    const checkPoint = (x, y, meta) => {
        const d = Math.hypot(refX - x, refY - y);
        if (d <= minDist) {
            minDist = d;
            best = { ...meta, x, y, dist: d };
        }
    };

    if (template.sbd?.ToSBD) {
        template.sbd.ToSBD.xs.forEach((x, col) => {
            template.sbd.ToSBD.ys.forEach((y, digit) => {
                checkPoint(x, y, { zone: 'sbd', col, val: String(digit) });
            });
        });
    }

    if (template.maDe?.ToMaDe) {
        template.maDe.ToMaDe.xs.slice(0, 4).forEach((x, col) => {
            template.maDe.ToMaDe.ys.forEach((y, digit) => {
                checkPoint(x, y, { zone: 'made', col, val: String(digit) });
            });
        });
    }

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





window.ham_26_9_8b_luu_nen_goc_phieu_ghep = function (imgEl = null) {
    const targetImg = imgEl || document.getElementById('omr_static_image');
    if (!targetImg || !targetImg.naturalWidth || !targetImg.naturalHeight) return null;

    const w = targetImg.naturalWidth;
    const h = targetImg.naturalHeight;

    // Chỉ lưu lần đầu cho từng ảnh ghép mới để tránh lưu đè lên nét đã sửa
    if (
        window.OMR_StitchedCleanCanvas &&
        window.OMR_StitchedCleanCanvas.width === w &&
        window.OMR_StitchedCleanCanvas.height === h &&
        window.OMR_StitchedCleanSourceUrl === targetImg.src
    ) {
        return window.OMR_StitchedCleanCanvas;
    }

    const cleanC = document.createElement('canvas');
    cleanC.width = w;
    cleanC.height = h;
    const cleanCtx = cleanC.getContext('2d');
    cleanCtx.drawImage(targetImg, 0, 0, w, h);

    window.OMR_StitchedCleanCanvas = cleanC;
    window.OMR_StitchedCleanSourceUrl = targetImg.src;
    return cleanC;
};

window.OMR_MarkedCellsSet = window.OMR_MarkedCellsSet || new Set();

window.ham_26_9_8c_dong_bo_o_dang_to_tu_ket_qua_hien_tai = function () {
    const set = new Set();
    const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
    const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
    const cauTruc = window.OMR_CurrentTask?.cau_truc_diem || {};

    const sbdVal = (document.getElementById('kq_sbd')?.value || '').trim();
    for (let c = 0; c < sbdVal.length; c++) {
        const ch = sbdVal.charAt(c);
        if (/^[0-9]$/.test(ch)) set.add(`sbd:${c}:${ch}`);
    }

    const madeVal = (document.getElementById('kq_made')?.value || '').trim();
    for (let c = 0; c < madeVal.length; c++) {
        const ch = madeVal.charAt(c);
        if (/^[0-9]$/.test(ch)) set.add(`made:${c}:${ch}`);
    }

    const p1Val = (document.getElementById('kq_tho_p1')?.value || '').trim();
    if (p1Val) {
        p1Val.split(/\s{2,}/).filter(Boolean).forEach((item) => {
            const parts = item.split('.');
            const qNum = parseInt(parts[0], 10) - 1;
            const ch = (parts[1] || '').trim().toUpperCase();
            if (!Number.isNaN(qNum) && qNum >= 0 && ['A', 'B', 'C', 'D'].includes(ch)) {
                set.add(`p1:${qNum}:${ch}`);
            }
        });
    }

    const p2Val = (document.getElementById('kq_tho_p2')?.value || '').trim();
    if (p2Val) {
        const items2 = p2Val.split(/\s{2,}|\|/).filter(Boolean);
        items2.forEach((item, qIdx) => {
            let cleaned = item.trim().replace(/^[①②③④⑤⑥⑦⑧❶❷❸❹❺❻❼❽]\s*/, '');
            if (/^\d+\./.test(cleaned)) cleaned = cleaned.slice(cleaned.indexOf('.') + 1);
            cleaned = cleaned.trim();
            for (let sub = 0; sub < 4; sub++) {
                const ch = cleaned.charAt(sub);
                if (ch === 'Đ' || ch === 'S') set.add(`p2:${qIdx}:${sub}:${ch}`);
            }
        });
    }

    const p3 = template?.part3;
    if (Array.isArray(window.OMR_Part3_Cells)) {
        window.OMR_Part3_Cells.forEach((qCells, qIdx) => {
            if (!Array.isArray(qCells) || !p3) return;
            qCells.forEach((pt) => {
                if (p3.minusY != null && Math.abs(pt.y - p3.minusY) < 6) {
                    set.add(`p3:${qIdx}:minus`);
                    return;
                }
                if (p3.commaY != null && Math.abs(pt.y - p3.commaY) < 6) {
                    const cIdx = (p3.colOffsets || []).findIndex(off => Math.abs((p3.baseXs[qIdx] + off) - pt.x) < 8);
                    if (cIdx >= 0) set.add(`p3:${qIdx}:${cIdx}:comma`);
                    return;
                }
                const cIdx = (p3.colOffsets || []).findIndex(off => Math.abs((p3.baseXs[qIdx] + off) - pt.x) < 8);
                const dVal = Math.round((pt.y - p3.startY) / p3.stepY);
                if (cIdx >= 0 && dVal >= 0 && dVal <= 9) {
                    set.add(`p3:${qIdx}:${cIdx}:${dVal}`);
                }
            });
        });
    }

    window.OMR_MarkedCellsSet = set;
    return set;
};


window.ham_26_9_8d_cap_nhat_ket_qua_vung = function (zone, qTarget = null) {
    const set = window.OMR_MarkedCellsSet || new Set();
    const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
    const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
    const cauTruc = window.OMR_CurrentTask?.cau_truc_diem || {};

    if (zone === 'sbd') {
        const numCols = window.OMR_StitchedSbdGrid?.gridPts?.[0]?.length || template?.sbd?.ToSBD?.xs?.length || 8;
        const numRows = window.OMR_StitchedSbdGrid?.gridPts?.length || template?.sbd?.ToSBD?.ys?.length || 10;
        const digits = [];
        for (let c = 0; c < numCols; c++) {
            const markedInCol = [];
            for (let r = 0; r < numRows; r++) {
                if (set.has(`sbd:${c}:${r}`)) markedInCol.push(String(r));
            }
            // 1 cột tô >= 2 ô -> coi như sai ('?')
            digits.push(markedInCol.length === 1 ? markedInCol[0] : '?');
        }
        const el = document.getElementById('kq_sbd');
        if (el) el.value = digits.join('');
    }

    if (zone === 'made') {
        const numCols = window.OMR_StitchedMaDeGrid?.gridPts?.[0]?.length || Math.min(4, template?.maDe?.ToMaDe?.xs?.length || 4);
        const numRows = window.OMR_StitchedMaDeGrid?.gridPts?.length || template?.maDe?.ToMaDe?.ys?.length || 10;
        const digits = [];
        for (let c = 0; c < numCols; c++) {
            const markedInCol = [];
            for (let r = 0; r < numRows; r++) {
                if (set.has(`made:${c}:${r}`)) markedInCol.push(String(r));
            }
            // 1 cột tô >= 2 ô -> coi như sai ('?')
            digits.push(markedInCol.length === 1 ? markedInCol[0] : '?');
        }
        const el = document.getElementById('kq_made');
        if (el) el.value = digits.join('');
    }

    if (zone === 'p1') {
        const soCau = Number(cauTruc.p1_so_cau) || template?.part1?.maxQuestions || 40;
        const labels = template?.part1?.labels || ['A', 'B', 'C', 'D'];
        const circledNums = [
            '❶', '❷', '❸', '❹', '❺', '❻', '❼', '❽', '❾', '❿',
            '⓫', '⓬', '⓭', '⓮', '⓯', '⓰', '⓱', '⓲', '⓳', '⓴',
            '㉑', '㉒', '㉓', '㉔', '㉕', '㉖', '㉗', '㉘', '㉙', '㉚',
            '㉛', '㉜', '㉝', '㉞', '㉟', '㊱', '㊲', '㊳', '㊴', '㊵'
        ];
        const tokens = [];
        for (let q = 0; q < soCau; q++) {
            const markedChoices = labels.filter(lb => set.has(`p1:${q}:${lb}`));
            // 1 câu ABCD tô >= 2 ô cùng hàng -> coi như sai ('_')
            const chon = markedChoices.length === 1 ? markedChoices[0] : '_';
            const prefix = circledNums[q] || `(${q + 1})`;
            tokens.push(`${prefix}.${chon}`);
        }
        const el = document.getElementById('kq_tho_p1');
        if (el) el.value = tokens.join('  ');
    }

    if (zone === 'p2') {
        const soCau = Number(cauTruc.p2_so_cau) || template?.part2?.questionXs?.length || 8;
        const circledNums = ['❶', '❷', '❸', '❹', '❺', '❻', '❼', '❽'];
        const tokens = [];
        for (let q = 0; q < soCau; q++) {
            let cauStr = '';
            for (let sub = 0; sub < 4; sub++) {
                const hasD = set.has(`p2:${q}:${sub}:Đ`);
                const hasS = set.has(`p2:${q}:${sub}:S`);
                // 1 ý tô cả Đ lẫn S -> coi như sai ('_')
                if (hasD && hasS) cauStr += '_';
                else if (hasD) cauStr += 'Đ';
                else if (hasS) cauStr += 'S';
                else cauStr += '_';
            }
            tokens.push(`${circledNums[q] || `(${q + 1})`}${cauStr}`);
        }
        const el = document.getElementById('kq_tho_p2');
        if (el) el.value = tokens.join('     ');
    }

    if (zone === 'p3') {
        const p3 = template?.part3;
        const soCau = Number(cauTruc.p3_so_cau) || p3?.baseXs?.length || 6;
        const numCols = p3?.colOffsets?.length || 4;
        const circledNums = ['❶', '❷', '❸', '❹', '❺', '❻'];
        const p3Cells = window.OMR_StitchedP3Grid?.cells || [];
        window.OMR_Part3_Cells = window.OMR_Part3_Cells || [];

        const tokens = [];
        for (let q = 0; q < soCau; q++) {
            const hasMinus = set.has(`p3:${q}:minus`);
            let commaCol = -1;
            let commaCount = 0;
            const colDigits = [];
            let hasDoubleInCol = false;
            const activeCols = new Set();
            const qSavedCells = [];

            if (hasMinus) {
                activeCols.add(0);
                const mCell = p3Cells.find(c => c.q === q && c.char === '-');
                if (mCell) qSavedCells.push({ x: mCell.x, y: mCell.y, isConflict: false });
            }

            for (let col = 0; col < numCols; col++) {
                if (set.has(`p3:${q}:${col}:comma`)) {
                    commaCol = col;
                    commaCount++;
                    activeCols.add(col);
                    const cCell = p3Cells.find(c => c.q === q && c.col === col && c.char === ',');
                    if (cCell) qSavedCells.push({ x: cCell.x, y: cCell.y, isConflict: false });
                }

                const digitsInCol = [];
                for (let d = 0; d <= 9; d++) {
                    if (set.has(`p3:${q}:${col}:${d}`)) {
                        digitsInCol.push(String(d));
                        const dCell = p3Cells.find(c => c.q === q && c.col === col && c.char === String(d));
                        if (dCell) qSavedCells.push({ x: dCell.x, y: dCell.y, isConflict: false });
                    }
                }

                if (digitsInCol.length >= 2) {
                    hasDoubleInCol = true;
                    activeCols.add(col);
                } else if (digitsInCol.length === 1) {
                    colDigits[col] = digitsInCol[0];
                    activeCols.add(col);
                }
            }

            window.OMR_Part3_Cells[q] = qSavedCells;

            let valStr = '_';
            if (hasDoubleInCol || commaCount >= 2) {
                // 1 cột tô 2 ô -> coi như sai
                valStr = 'ERR_2O';
            } else if (activeCols.size > 0) {
                const sortedCols = [...activeCols].sort((a, b) => a - b);
                // Tô bỏ cột tính từ trái sang (không liền mạch từ cột đầu tiên sang cột cuối cùng) -> sai
                let hasGap = false;
                for (let c = sortedCols[0]; c <= sortedCols[sortedCols.length - 1]; c++) {
                    if (!activeCols.has(c)) {
                        hasGap = true;
                        break;
                    }
                }

                if (hasGap) {
                    valStr = 'ERR_COL';
                } else {
                    let s = hasMinus ? '-' : '';
                    for (let col = 0; col < numCols; col++) {
                        if (col === commaCol) {
                            if (!s || s === '-') s += '0';
                            s += ',';
                        }
                        if (colDigits[col] != null) {
                            s += colDigits[col];
                        }
                    }
                    valStr = (!s || s === '-') ? '_' : s;
                }
            }

            if (qTarget === q && window.OMR_LastEditLogFn) {
                window.OMR_LastEditLogFn(q, valStr);
            }
            tokens.push(`${circledNums[q] || `(${q + 1})`}${valStr}`);
        }

        const el = document.getElementById('kq_tho_p3');
        if (el) el.value = tokens.join('     ');
    }
};

window.OMR_TeacherAddedSet = window.OMR_TeacherAddedSet || new Set();
window.OMR_StudentErasedSet = window.OMR_StudentErasedSet || new Set();
window.OMR_PreTeacherPaintCanvas = window.OMR_PreTeacherPaintCanvas || null;

window.ham_26_9_8e_luu_nen_truoc_khi_gv_to = function (imgEl) {
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return null;
    const w = imgEl.naturalWidth;
    const h = imgEl.naturalHeight;

    const preC = document.createElement('canvas');
    preC.width = w;
    preC.height = h;
    const preCtx = preC.getContext('2d');
    preCtx.drawImage(imgEl, 0, 0, w, h);
    window.OMR_PreTeacherPaintCanvas = preC;
    return preC;
};

window.OMR_CellManualState = window.OMR_CellManualState || {};

window.ham_26_9_8a_ve_hoac_xoa_tron_tren_anh_ghep = function (hit, mode, radiusPx = 12, onDone = null) {
    const imgEl = document.getElementById('omr_static_image');
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return;

    const w = imgEl.naturalWidth;
    const h = imgEl.naturalHeight;

    const tpl = window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    const refW = tpl?.refWidth || 1552;
    const refH = tpl?.refHeight || 2254;
    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);
    const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (w / refW);
    const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (h / totalRefH);

    const px = (typeof hit.pxX === 'number') ? hit.pxX : (hit.x * pxPerRefX);
    const py = (typeof hit.pxY === 'number') ? hit.pxY : ((hit.y + padTopRef) * pxPerRefY);
    const r = Math.max(5, Math.round(radiusPx || 12));

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(imgEl, 0, 0, w, h);

    // // 👇 ĐẶT NGAY TẠI ĐÂY
    // for (const s of (st.strokes || [])) {
    //     window.ham_26_9_22b_ve_net_vuong(ctx, s);
    // }
    // // 👇 ĐẶT ĐẾN ĐÂY

    // 👇 ĐẶT NGAY TẠI ĐÂY: vẽ đúng ô tròn theo mode (không dùng biến st ngoài phạm vi)
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = mode === 'gv_paint' ? '#3a3a3a' : '#e5e7eb';
    ctx.fill();
    ctx.restore();
    // 👇 ĐẶT ĐẾN ĐÂY




    const nextUrl = c.toDataURL('image/jpeg', 0.96);
    c.width = 0;
    c.height = 0;

    window.OMR_LastBakedImage = nextUrl;
    imgEl.onload = () => {
        imgEl.onload = null;
        if (typeof onDone === 'function') onDone(imgEl);
    };
    imgEl.dataset.omrStitchAllParts = '1';
    imgEl.src = nextUrl;
};

window.ham_26_9_8_ap_dung_thao_tac_o = function (hit) {
    if (!hit) return;
    const key = typeof window.ham_26_9_5_tao_key_o === 'function' ? window.ham_26_9_5_tao_key_o(hit) : '';
    if (!key) return;

    if (!window.OMR_MarkedCellsSet || window.OMR_MarkedCellsSet.size === 0) {
        if (typeof window.ham_26_9_8c_dong_bo_o_dang_to_tu_ket_qua_hien_tai === 'function') {
            window.ham_26_9_8c_dong_bo_o_dang_to_tu_ket_qua_hien_tai();
        } else {
            window.OMR_MarkedCellsSet = new Set();
        }
    }

    window.OMR_CellManualState = window.OMR_CellManualState || {};
    const markedSet = window.OMR_MarkedCellsSet;
    const stateMap = window.OMR_CellManualState;

    // Xác định trạng thái hiện tại của ô: đã tô ('marked') hay chưa tô ('unmarked')
    const curState = stateMap[key] || (markedSet.has(key) ? 'marked' : 'unmarked');

    let visualMode = 'gv_paint';
    let moTa = '';

    if (curState === 'marked') {
        // Đang tô / HS đã tô được ghi nhận -> xóa ô, vẽ tròn xám trắng, cập nhật thành chưa tô
        markedSet.delete(key);
        stateMap[key] = 'unmarked';
        visualMode = 'erase_hs';
        moTa = `Xóa ô [${key}] (vẽ xám trắng -> chưa tô)`;
    } else {
        // Đang chưa tô -> tô ô, vẽ tròn xám đen, cập nhật thành đã tô
        markedSet.add(key);
        stateMap[key] = 'marked';
        visualMode = 'gv_paint';
        moTa = `Tô ô [${key}] (vẽ xám đen -> đã tô)`;
    }

    const radiusMap = {
        sbd: window.OMR_StitchedSbdGrid?.radiusPx || 11,
        made: window.OMR_StitchedMaDeGrid?.radiusPx || 11,
        p1: window.OMR_StitchedP1Grid?.radiusPx || 13,
        p2: window.OMR_StitchedP2Grid?.radiusPx || 13,
        p3: window.OMR_StitchedP3Grid?.radiusPx || 12
    };

    const editBar = document.getElementById('omr_confirm_edit_bar');
    const editMsg = document.getElementById('omr_confirm_edit_msg');
    if (editBar) editBar.style.display = 'flex';
    if (editMsg) editMsg.innerText = `✏️ ${moTa}. Đang quét & chấm lại phiếu ghép...`;

    const logBox = document.getElementById('omr_scan_logs');
    if (logBox && moTa) {
        logBox.insertAdjacentHTML('beforeend', `<div style="color:#ffd600;">✏️ ${moTa} → Chạy lại quét đọc phiếu ghép</div>`);
        logBox.scrollTop = logBox.scrollHeight;
    }

    window.ham_26_9_8a_ve_hoac_xoa_tron_tren_anh_ghep(hit, visualMode, radiusMap[hit.zone] || 12, (updatedImgEl) => {
        if (typeof window.ham_26_5_chinh_xu_ly_phieu_ghep === 'function') {
            window.ham_26_5_chinh_xu_ly_phieu_ghep(updatedImgEl);
        }
        if (editMsg) editMsg.innerText = `✏️ ${moTa}. Lưu cập nhật tô mới?`;
    });
};


window.ham_26_9_9_luu_cap_nhat_to = async function () {
    const imgEl = document.getElementById('omr_static_image');
    const curItem = (Array.isArray(window.OMR_BatchItems) && window.OMR_BatchIndex >= 0)
        ? window.OMR_BatchItems[window.OMR_BatchIndex]
        : null;

    const layAnhDangHienThi = () => {
        if (imgEl && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
            const c = document.createElement('canvas');
            c.width = imgEl.naturalWidth;
            c.height = imgEl.naturalHeight;
            const ctx = c.getContext('2d');
            ctx.drawImage(imgEl, 0, 0, c.width, c.height);
            const mime = (window.OMR_LastBakedImage || imgEl.src || '').startsWith('data:image/png')
                ? 'image/png'
                : 'image/jpeg';
            const out = mime === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.96);
            c.width = 0;
            c.height = 0;
            return out;
        }
        return window.OMR_LastBakedImage || imgEl?.src || '';
    };

    const dataUrl = layAnhDangHienThi();
    if (!dataUrl || !dataUrl.startsWith('data:image')) return;

    const tenGoc = curItem?.fileName || window.OMR_CurrentImageName || 'phieu_omr.jpg';
    let cheDoLuu = 'old'; // 'old' | 'new'

    if (typeof Swal !== 'undefined') {
        const ask = await Swal.fire({
            title: '💾 Lưu ảnh sửa tô',
            html: `
                <div style="text-align:left; font-size:13px; line-height:1.5;">
                    <div>• <b>File cũ:</b> Lưu đúng tên gốc <code>${tenGoc}</code> (không thêm hậu tố) để copy đè lên file gốc.</div>
                    <div style="margin-top:6px;">• <b>File mới:</b> Lưu kèm hậu tố <code>*_da_sua.jpg</code>.</div>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            showDenyButton: true,
            confirmButtonText: '📄 File cũ (đúng tên gốc)',
            denyButtonText: '✨ File mới (*_da_sua)',
            cancelButtonText: 'Hủy',
            confirmButtonColor: '#198754',
            denyButtonColor: '#0284c7'
        });
        if (ask.isDismissed) return;
        cheDoLuu = ask.isDenied ? 'new' : 'old';
    } else {
        cheDoLuu = confirm(`OK = File cũ (${tenGoc})\nCancel = File mới (*_da_sua.jpg)`) ? 'old' : 'new';
    }

    const savedFileName = typeof window.ham_26_9_14_tai_anh_phieu_da_sua === 'function'
        ? (window.ham_26_9_14_tai_anh_phieu_da_sua(cheDoLuu, dataUrl) || '')
        : '';

    if (imgEl && imgEl.naturalWidth > 0 && typeof window.ham_26_5_ghi_dau_vet_anh_sua_to === 'function') {
        window.ham_26_5_ghi_dau_vet_anh_sua_to(imgEl, {
            fileName: savedFileName || tenGoc,
            mode: cheDoLuu
        });
    }

    

    if (curItem && cheDoLuu === 'old') {
        curItem.srcDataUrl = dataUrl;
        curItem.graded = false;
        curItem.gradedImageDataUrl = '';
    }

    window.OMR_LastBakedImage = dataUrl;
    window.OMR_BubbleStates = {};
    window.OMR_ManualBubbleOverrides = {};
    window.OMR_CellManualState = {};
    window.OMR_RectifiedMeta = null;
    window.OMR_StitchedPartAnchors = null;
    window.OMR_StitchedCleanCanvas = null;
    window.OMR_StitchedCleanSourceUrl = '';

    const snap = window.ham_26_9_2_chup_snapshot_hien_tai();
    window.OMR_SavedScanSnapshot = snap;
    window.OMR_SavedManualEdits = JSON.parse(JSON.stringify(snap));

    const editBar = document.getElementById('omr_confirm_edit_bar');
    if (editBar) editBar.style.display = 'none';

    const status = document.getElementById('omr_camera_status');
    if (status) {
        status.innerText = cheDoLuu === 'old'
            ? `✅ Đã tải file cũ: ${savedFileName} (copy đè lên file gốc)`
            : `✅ Đã tải file mới: ${savedFileName}`;
        status.style.background = '#198754';
    }

    const logBox = document.getElementById('omr_scan_logs');
    if (logBox) {
        logBox.insertAdjacentHTML(
            'beforeend',
            `<div style="color:#00ff00; font-weight:bold;">💾 Đã lưu ${cheDoLuu === 'old' ? 'file cũ (đúng tên gốc)' : 'file mới'}: ${savedFileName}</div>`
        );
        logBox.scrollTop = logBox.scrollHeight;
    }

    if (window.OMR_IsEditingBubbles) {
        window.OMR_IsEditingBubbles = false;
        const container = document.getElementById('omr_camera_container');
        if (container) container.style.cursor = 'grab';
        if (typeof window.ham_26_9_1_cap_nhat_nut_che_do === 'function') {
            window.ham_26_9_1_cap_nhat_nut_che_do();
        }
    }

    if (imgEl && imgEl.style.display !== 'none' && imgEl.naturalWidth > 0 && typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
        imgEl.dataset.omrStitchAllParts = '0';
        window.ham_26_5_loi_nhan_dien_homography(imgEl);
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





// window.ham_26_9_11_thiet_lap_to_truc_tiep = function () {
//     const container = document.getElementById('omr_camera_container');
//     if (!container || container.dataset.directPaintBound === '1') return;
//     container.dataset.directPaintBound = '1';

//     container.addEventListener('click', function (e) {
//         if (!window.OMR_IsEditingBubbles || window.OMR_IsPicking || window.OMR_JustDragged) return;

//         const canvas = document.getElementById('omr_canvas_debug');
//         if (!canvas || !canvas.width || typeof window.OMR_InvMapPoint !== 'function') return;

//         // Tính chính xác tọa độ trên canvas kể cả khi đang zoom hoặc kéo pan
//         const rect = canvas.getBoundingClientRect();
//         const scale = Math.min(rect.width / canvas.width, rect.height / canvas.height);
//         const offsetX = (rect.width - canvas.width * scale) / 2;
//         const offsetY = (rect.height - canvas.height * scale) / 2;

//         const imgX = (e.clientX - rect.left - offsetX) / scale;
//         const imgY = (e.clientY - rect.top - offsetY) / scale;
//         if (imgX < 0 || imgX > canvas.width || imgY < 0 || imgY > canvas.height) return;

//         const refPt = window.OMR_InvMapPoint(imgX, imgY);
//         const hit = window.ham_26_9_6_tim_o_gan_nhat(refPt.x, refPt.y);
//         if (hit) {
//             window.ham_26_9_8_ap_dung_thao_tac_o(hit);
//         }
//     });
// };

window.ham_26_9_11_thiet_lap_to_truc_tiep = function () {
    const container = document.getElementById('omr_camera_container');
    if (!container || container.dataset.directPaintBound === '1') return;
    container.dataset.directPaintBound = '1';

    container.addEventListener('click', function (e) {
        // 👇 ĐẶT NGAY TẠI ĐÂY
        if (window.OMR_PaintState?.active) return;
        // 👇 ĐẶT ĐẾN ĐÂY

        if (!window.OMR_IsEditingBubbles || window.OMR_IsPicking || window.OMR_JustDragged) return;

        const canvas = document.getElementById('omr_canvas_debug');
        const imgEl = document.getElementById('omr_static_image');
        const isStitched = imgEl?.dataset?.omrStitchAllParts === '1' || Boolean(window.OMR_RectifiedMeta);

        if (!canvas || !canvas.width) return;
        if (!isStitched && typeof window.OMR_InvMapPoint !== 'function') return;

        // Tính chính xác tọa độ trên canvas kể cả khi đang zoom hoặc kéo pan
        const rect = canvas.getBoundingClientRect();
        const scale = Math.min(rect.width / canvas.width, rect.height / canvas.height);
        const offsetX = (rect.width - canvas.width * scale) / 2;
        const offsetY = (rect.height - canvas.height * scale) / 2;

        const imgX = (e.clientX - rect.left - offsetX) / scale;
        const imgY = (e.clientY - rect.top - offsetY) / scale;
        if (imgX < 0 || imgX > canvas.width || imgY < 0 || imgY > canvas.height) return;

        let refPt = null;
        if (!isStitched && typeof window.OMR_InvMapPoint === 'function') {
            refPt = window.OMR_InvMapPoint(imgX, imgY);
        } else {
            const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
            const tpl = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
            const refW = tpl?.refWidth || 1552;
            const refH = tpl?.refHeight || 2254;
            const meta = window.OMR_RectifiedMeta || {};
            const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
            const padTopRef = typeof meta.padTopRef === 'number'
                ? meta.padTopRef
                : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
            const padBotRef = typeof meta.padBotRef === 'number'
                ? meta.padBotRef
                : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
            const totalRefH = Math.max(1, refH + padTopRef + padBotRef);
            const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (canvas.width / refW);
            const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (canvas.height / totalRefH);

            refPt = {
                x: imgX / pxPerRefX,
                y: (imgY / pxPerRefY) - padTopRef
            };
        }

        const hit = window.ham_26_9_6_tim_o_gan_nhat(refPt.x, refPt.y, { px: imgX, py: imgY });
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



window.ham_26_9_14_tai_anh_phieu_da_sua = function (mode = 'new', customDataUrl = '') {
    const dataUrl = customDataUrl || window.OMR_LastBakedImage || document.getElementById('omr_static_image')?.src;
    if (!dataUrl || !dataUrl.startsWith('data:image')) return '';

    const curItem = (Array.isArray(window.OMR_BatchItems) && window.OMR_BatchIndex >= 0)
        ? window.OMR_BatchItems[window.OMR_BatchIndex]
        : null;

    const mimeMatch = dataUrl.match(/^data:image\/([a-zA-Z0-9+]+);/);
    const mimeExt = (mimeMatch?.[1] || 'jpeg').toLowerCase() === 'png' ? '.png' : '.jpg';

    const cleanFileName = (name, fallbackExt = '.jpg') => {
        const raw = String(name || '').trim().replace(/[\\/:*?"<>|]+/g, '_');
        if (!raw) return `phieu_omr${fallbackExt}`;
        return /\.[a-zA-Z0-9]{2,5}$/.test(raw) ? raw : `${raw}${fallbackExt}`;
    };

    let fileName = '';
    if (mode === 'old') {
        const origName = curItem?.fileName || window.OMR_CurrentImageName || 'phieu_omr';
        fileName = cleanFileName(origName, mimeExt);
    } else {
        const sbd = (document.getElementById('kq_sbd')?.value || '').replace(/[^a-zA-Z0-9_-]/g, '');
        const made = (document.getElementById('kq_made')?.value || '').replace(/[^a-zA-Z0-9_-]/g, '');

        let rawName = (curItem?.baseName || curItem?.fileName || window.OMR_CurrentImageName || 'phieu_omr')
            .trim()
            .replace(/\.[^/.]+$/, '')
            .replace(/\s*\(\d+\)$/, '');

        if (/(_da_sua|_cap_nhat)/i.test(rawName)) {
            rawName = rawName.replace(/(?:_SBD_[a-zA-Z0-9-]+)?(?:_MD_[a-zA-Z0-9-]+)?(?:_da_sua|_cap_nhat).*$/i, '');
        }

        const baseName = (rawName || 'phieu_omr').replace(/[^a-zA-Z0-9_-]/g, '_');
        const suffix = [sbd ? `SBD_${sbd}` : '', made ? `MD_${made}` : '', 'da_sua']
            .filter(Boolean)
            .join('_');
        fileName = `${baseName}_${suffix}${mimeExt}`;
    }

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    return fileName;
};




window.ham_26_9_15_ghi_de_file_o_cung = async function (dataUrl, curItem = null) {
    const handle = curItem?.fileHandle || window.OMR_CurrentFileHandle || null;

    if (!handle || typeof handle.createWritable !== 'function') {
        return {
            ok: false,
            reason: 'no_handle',
            message: 'Ảnh không có fileHandle (mở bằng <input type="file">).'
        };
    }

    if (typeof handle.queryPermission === 'function') {
        try {
            let perm = await handle.queryPermission({ mode: 'readwrite' });
            if (perm !== 'granted' && typeof handle.requestPermission === 'function') {
                perm = await handle.requestPermission({ mode: 'readwrite' });
            }
            if (perm !== 'granted') {
                return {
                    ok: false,
                    reason: 'permission_denied',
                    message: 'Trình duyệt hoặc người dùng chưa cấp quyền readwrite.'
                };
            }
        } catch (err) {
            return {
                ok: false,
                reason: err?.name || 'permission_error',
                message: err?.message || 'Không kiểm tra/xin được quyền ghi file.'
            };
        }
    }

    try {
        const mimeType = curItem?.mimeType || 'image/jpeg';
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const outBlob = blob.type === mimeType ? blob : new Blob([blob], { type: mimeType });

        const writable = await handle.createWritable();
        await writable.write(outBlob);
        await writable.close();

        return {
            ok: true,
            fileName: handle.name || curItem?.fileName || 'anh_goc.jpg'
        };
    } catch (err) {
        return {
            ok: false,
            reason: err?.name || 'write_error',
            message: err?.message || 'Lỗi khi ghi đè file lên ổ cứng.'
        };
    }
};



window.ham_26_9_16_chon_lai_file_de_ghi_de = async function (dataUrl, curItem = null) {
    if (typeof window.showOpenFilePicker !== 'function') {
        return { ok: false, reason: 'unsupported', message: 'Trình duyệt không hỗ trợ File System Access API.' };
    }
    const [pickedHandle] = await window.showOpenFilePicker({
        multiple: false,
        types: [{
            description: 'Ảnh phiếu OMR',
            accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }
        }]
    });
    if (!pickedHandle) return { ok: false, reason: 'cancelled' };

    const file = await pickedHandle.getFile().catch(() => null);
    if (curItem) {
        curItem.fileHandle = pickedHandle;
        curItem.mimeType = file?.type || curItem.mimeType || 'image/jpeg';
    }
    window.OMR_CurrentFileHandle = pickedHandle;

    if (typeof window.ham_26_9_15_ghi_de_file_o_cung === 'function') {
        return await window.ham_26_9_15_ghi_de_file_o_cung(dataUrl, curItem);
    }
    return { ok: false, reason: 'no_fn', message: 'Thiếu hàm ham_26_9_15_ghi_de_file_o_cung.' };
};


// 👇 ĐẶT NGAY TẠI ĐÂY (Vẽ rê chuột như Paint để bù mốc định vị trên phiếu gốc)
window.OMR_PaintState = window.OMR_PaintState || {
    active: false,
    drawing: false,
    color: '#000000', // '#000000' (mốc đen) | '#ffffff' (tẩy trắng)
    sizeRef: 16,       // cỡ nét trên hệ quy chiếu (quy đổi theo ảnh thật)
    strokes: [],       // lịch sử nét vẽ để Undo
    curStroke: null,
    baseImgUrl: ''
};

window.ham_26_9_21_doi_toa_do_client_sang_anh = function (clientX, clientY, imgEl) {
    const container = document.getElementById('omr_camera_container');
    if (!container || !imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return null;

    const cRect = container.getBoundingClientRect();
    const natW = imgEl.naturalWidth;
    const natH = imgEl.naturalHeight;
    const baseScale = Math.min(cRect.width / natW, cRect.height / natH);
    const drawW = natW * baseScale;
    const drawH = natH * baseScale;
    const drawX = (cRect.width - drawW) / 2;
    const drawY = 0; // khớp object-position: top center

    const st = window.OMR_ZoomState || { scale: 1, tx: 0, ty: 0 };
    const sc = Number(st.scale) || 1;
    const tx = Number(st.tx) || 0;
    const ty = Number(st.ty) || 0;

    const imgX = (clientX - cRect.left - tx) / sc - drawX;
    const imgY = (clientY - cRect.top - ty) / sc - drawY;

    return {
        x: (imgX / Math.max(1, drawW)) * natW,
        y: (imgY / Math.max(1, drawH)) * natH
    };
};


// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_26_9_22b_ve_net_vuong = function (targetCtx, stroke) {
    if (!targetCtx || !stroke || !Array.isArray(stroke.pts) || stroke.pts.length === 0) return;
    const size = Math.max(2, Number(stroke.widthPx) || 6);
    const half = size / 2;

    targetCtx.save();
    targetCtx.strokeStyle = stroke.color || '#000000';
    targetCtx.fillStyle = stroke.color || '#000000';
    targetCtx.lineWidth = size;
    targetCtx.lineCap = 'square';
    targetCtx.lineJoin = 'miter';
    targetCtx.miterLimit = 2;

    if (stroke.pts.length === 1) {
        targetCtx.fillRect(stroke.pts[0].x - half, stroke.pts[0].y - half, size, size);
    } else {
        targetCtx.beginPath();
        targetCtx.moveTo(stroke.pts[0].x, stroke.pts[0].y);
        for (let i = 1; i < stroke.pts.length; i++) {
            targetCtx.lineTo(stroke.pts[i].x, stroke.pts[i].y);
        }
        targetCtx.stroke();
        for (const pt of stroke.pts) {
            targetCtx.fillRect(pt.x - half, pt.y - half, size, size);
        }
    }
    targetCtx.restore();
};
// 👇 ĐẶT ĐẾN ĐÂY



window.ham_26_9_22_ve_preview_paint = function () {
    const imgEl = document.getElementById('omr_static_image');
    const canvas = document.getElementById('omr_canvas_debug');
    const st = window.OMR_PaintState;
    if (!imgEl || !imgEl.naturalWidth || !canvas || !st?.active) return;

    const w = imgEl.naturalWidth;
    const h = imgEl.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    // Nền mờ nhẹ giúp nhìn rõ nét đen/trắng đang vẽ đè lên mốc mờ
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.fillRect(0, 0, w, h);

    const allStrokes = st.curStroke ? [...st.strokes, st.curStroke] : st.strokes;
    // 👇 ĐẶT NGAY TẠI ĐÂY
    const drawSquareStroke = (targetCtx, s) => {
        if (!s || !Array.isArray(s.pts) || s.pts.length === 0) return;
        const w = Math.max(2, Number(s.widthPx) || 6);
        targetCtx.strokeStyle = s.color;
        targetCtx.fillStyle = s.color;
        targetCtx.lineWidth = w;
        targetCtx.lineCap = 'square';
        targetCtx.lineJoin = 'miter';
        targetCtx.miterLimit = 2;

        if (s.pts.length === 1) {
            targetCtx.fillRect(s.pts[0].x - w / 2, s.pts[0].y - w / 2, w, w);
        } else {
            targetCtx.beginPath();
            targetCtx.moveTo(s.pts[0].x, s.pts[0].y);
            for (let i = 1; i < s.pts.length; i++) targetCtx.lineTo(s.pts[i].x, s.pts[i].y);
            targetCtx.stroke();
            for (const pt of s.pts) {
                targetCtx.fillRect(pt.x - w / 2, pt.y - w / 2, w, w);
            }
        }
    };

    for (const s of allStrokes){ window.ham_26_9_22b_ve_net_vuong(ctx, s);
    }
    // 👇 ĐẶT ĐẾN ĐÂY
    ctx.restore();
};

window.ham_26_9_23_hien_thanh_paint = function (show) {
    let bar = document.getElementById('omr_confirm_paint_bar');
    const anchor = document.getElementById('omr_confirm_edit_bar');
    if (!bar && anchor?.parentNode) {
        bar = document.createElement('div');
        bar.id = 'omr_confirm_paint_bar';
        bar.style.cssText = 'display:none; background:#f0fdfa; color:#0f766e; padding:8px 12px; border-top:1px solid #99f6e4; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; font-size:12px;';
        bar.innerHTML = `
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-weight:700;">
                <span>🖌️ Vẽ mốc:</span>
                <button type="button" onclick="window.OMR_PaintState.color='#000000'" style="padding:3px 8px; background:#0f172a; color:#fff; border:none; border-radius:4px; cursor:pointer;">⬛ Đen</button>
                <button type="button" onclick="window.OMR_PaintState.color='#ffffff'" style="padding:3px 8px; background:#fff; color:#0f172a; border:1px solid #94a3b8; border-radius:4px; cursor:pointer;">⬜ Trắng</button>
                <label style="display:inline-flex; align-items:center; gap:4px;">
                    Nét:
                    <input type="range" min="4" max="36" step="1" value="12" oninput="window.OMR_PaintState.sizeRef=Number(this.value)||12" style="width:76px; cursor:pointer;">
                </label>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" onclick="window.ham_26_9_24_hoan_tac_paint()" style="padding:5px 9px; background:#e2e8f0; color:#0f172a; border:none; border-radius:4px; font-weight:700; cursor:pointer;">↩️ Hoàn tác</button>
                <button type="button" onclick="window.ham_26_9_24_luu_va_quet_lai_paint()" style="padding:5px 10px; background:#198754; color:#fff; border:none; border-radius:4px; font-weight:800; cursor:pointer;">💾 Áp & quét lại</button>
                <button type="button" onclick="window.ham_26_9_25_luu_phieu_goc_paint()" style="padding:5px 10px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-weight:800; cursor:pointer;">💾 Lưu phiếu gốc</button>
                <button type="button" onclick="window.ham_26_9_20_bat_tat_ve_paint(false)" style="padding:5px 9px; background:#dc3545; color:#fff; border:none; border-radius:4px; font-weight:700; cursor:pointer;">✖ Hủy</button>
            </div>
        `;
        anchor.insertAdjacentElement('afterend', bar);
    }
    if (bar) bar.style.display = show ? 'flex' : 'none';
};

window.ham_26_9_24_hoan_tac_paint = function () {
    const st = window.OMR_PaintState;
    if (!st || !st.strokes.length) return;
    st.strokes.pop();
    window.ham_26_9_22_ve_preview_paint();
};

// window.ham_26_9_24_luu_va_quet_lai_paint = function () {
//     const imgEl = document.getElementById('omr_static_image');
//     const st = window.OMR_PaintState;
//     if (!imgEl || !imgEl.naturalWidth || !st) return;

//     const w = imgEl.naturalWidth;
//     const h = imgEl.naturalHeight;
//     const c = document.createElement('canvas');
//     c.width = w;
//     c.height = h;
//     const ctx = c.getContext('2d');
//     ctx.drawImage(imgEl, 0, 0, w, h);

//     ctx.lineCap = 'round';
//     ctx.lineJoin = 'round';
//     for (const s of st.strokes) {
//         if (!s || !Array.isArray(s.pts) || s.pts.length === 0) continue;
//         ctx.strokeStyle = s.color;
//         ctx.fillStyle = s.color;
//         ctx.lineWidth = s.widthPx;
//         if (s.pts.length === 1) {
//             ctx.beginPath();
//             ctx.arc(s.pts[0].x, s.pts[0].y, s.widthPx / 2, 0, Math.PI * 2);
//             ctx.fill();
//         } else {
//             ctx.beginPath();
//             ctx.moveTo(s.pts[0].x, s.pts[0].y);
//             for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i].x, s.pts[i].y);
//             ctx.stroke();
//         }
//     }

//     const nextUrl = c.toDataURL('image/jpeg', 0.96);
//     c.width = 0;
//     c.height = 0;

//     if (Array.isArray(window.OMR_BatchItems) && window.OMR_BatchIndex >= 0 && window.OMR_BatchItems[window.OMR_BatchIndex]) {
//         const cur = window.OMR_BatchItems[window.OMR_BatchIndex];
//         cur.srcDataUrl = nextUrl;
//         cur.graded = false;
//         cur.gradedImageDataUrl = '';
//     }

//     window.OMR_RectifiedMeta = null;
//     window.OMR_StitchedPartAnchors = null;
//     window.OMR_StitchedCleanCanvas = null;
//     window.OMR_StitchedCleanSourceUrl = '';

//     // 👇 ĐẶT NGAY TẠI ĐÂY (giữ thanh lệnh & nét vẽ sau khi áp + quét lại)
//     st.drawing = false;
//     st.curStroke = null;
//     st.active = true;
//     window.ham_26_9_23_hien_thanh_paint(true);

//     imgEl.onload = () => {
//         imgEl.onload = null;
//         // 👇 ĐẶT NGAY TẠI ĐÂY: nét đã gộp vào nextUrl (imgEl) nên xóa strokes chờ để không vẽ đè lần 2
//         st.strokes = [];
//         st.curStroke = null;
//         // 👇 ĐẶT ĐẾN ĐÂY
//         if (typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
//             window.ham_26_5_loi_nhan_dien_homography(imgEl);
//         }
//         setTimeout(() => {
//             if (window.OMR_PaintState?.active) {
//                 window.ham_26_9_23_hien_thanh_paint(true);
//                 window.ham_26_9_22_ve_preview_paint();
//             }
//         }, 250);
//     };
//     imgEl.dataset.omrStitchAllParts = '0';
//     imgEl.src = nextUrl;
// };


window.ham_26_9_24_luu_va_quet_lai_paint = function () {
    const imgEl = document.getElementById('omr_static_image');
    const st = window.OMR_PaintState;
    if (!imgEl || !imgEl.naturalWidth || !st) return;

    const w = imgEl.naturalWidth;
    const h = imgEl.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(imgEl, 0, 0, w, h);

    // 👇 ĐẶT NGAY TẠI ĐÂY: chỉ vẽ nét vuông (đồng bộ với preview, bỏ nét tròn gây chồng 2 lần)
    for (const s of (st.strokes || [])) {
        if (!s || !Array.isArray(s.pts) || s.pts.length === 0) continue;
        if (typeof window.ham_26_9_22b_ve_net_vuong === 'function') {
            window.ham_26_9_22b_ve_net_vuong(ctx, s);
        } else {
            const size = Math.max(2, Number(s.widthPx) || 6);
            const half = size / 2;
            ctx.save();
            ctx.strokeStyle = s.color || '#000000';
            ctx.fillStyle = s.color || '#000000';
            ctx.lineWidth = size;
            ctx.lineCap = 'square';
            ctx.lineJoin = 'miter';
            ctx.miterLimit = 2;
            if (s.pts.length === 1) {
                ctx.fillRect(s.pts[0].x - half, s.pts[0].y - half, size, size);
            } else {
                ctx.beginPath();
                ctx.moveTo(s.pts[0].x, s.pts[0].y);
                for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i].x, s.pts[i].y);
                ctx.stroke();
                for (const pt of s.pts) ctx.fillRect(pt.x - half, pt.y - half, size, size);
            }
            ctx.restore();
        }
    }
    // 👇 ĐẶT ĐẾN ĐÂY

    const nextUrl = c.toDataURL('image/jpeg', 0.96);
    c.width = 0;
    c.height = 0;

    const cur = (Array.isArray(window.OMR_BatchItems) && window.OMR_BatchIndex >= 0)
        ? window.OMR_BatchItems[window.OMR_BatchIndex]
        : null;

    // 👇 ĐẶT NGAY TẠI ĐÂY: lưu riêng ảnh gốc đã bù nét cho nút "Lưu phiếu gốc"
    st.paintedRawUrl = nextUrl;
    if (cur) {
        if (!cur.rawBeforePaintUrl) cur.rawBeforePaintUrl = cur.srcDataUrl || '';
        cur.paintedRawUrl = nextUrl;
        cur.srcDataUrl = nextUrl;
        cur.graded = false;
        cur.gradedImageDataUrl = '';
    }
    // 👇 ĐẶT ĐẾN ĐÂY

    window.OMR_RectifiedMeta = null;
    window.OMR_StitchedPartAnchors = null;
    window.OMR_StitchedCleanCanvas = null;
    window.OMR_StitchedCleanSourceUrl = '';

    // giữ thanh lệnh sau khi áp + quét lại
    st.drawing = false;
    st.curStroke = null;
    st.active = true;
    window.ham_26_9_23_hien_thanh_paint(true);

    imgEl.onload = () => {
        imgEl.onload = null;
        // nét đã gộp vào nextUrl (imgEl) nên xóa strokes chờ để không vẽ đè lần 2
        st.strokes = [];
        st.curStroke = null;

        if (typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
            window.ham_26_5_loi_nhan_dien_homography(imgEl);
        }

        // 👇 ĐẶT NGAY TẠI ĐÂY: giữ nguyên phiếu đã ghép/quét được, không trả về phiếu gốc
        setTimeout(() => {
            if (imgEl.dataset.omrStitchAllParts === '1' && cur) {
                cur.scannedDataUrl = imgEl.src;
                cur.srcDataUrl = imgEl.src;
            }
            if (window.OMR_PaintState?.active) {
                window.ham_26_9_23_hien_thanh_paint(true);
                window.ham_26_9_22_ve_preview_paint();
            }
        }, 350);
        // 👇 ĐẶT ĐẾN ĐÂY
    };
    imgEl.dataset.omrStitchAllParts = '0';
    imgEl.src = nextUrl;
};

window.ham_26_9_25_luu_phieu_goc_paint = async function () {
    const imgEl = document.getElementById('omr_static_image');
    const st = window.OMR_PaintState;
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) {
        alert('Chưa có ảnh phiếu gốc để lưu!');
        return;
    }

    const curItem = (Array.isArray(window.OMR_BatchItems) && window.OMR_BatchIndex >= 0)
        ? window.OMR_BatchItems[window.OMR_BatchIndex]
        : null;

    // Gộp cả phần đã áp vào ảnh lẫn các nét đang chờ trên preview (nếu có)
    const c = document.createElement('canvas');
    c.width = imgEl.naturalWidth;
    c.height = imgEl.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(imgEl, 0, 0, c.width, c.height);

    const pendingStrokes = st?.strokes || [];
    if (pendingStrokes.length > 0) {
        // 👇 ĐẶT NGAY TẠI ĐÂY
        for (const s of pendingStrokes) {
            window.ham_26_9_22b_ve_net_vuong(ctx, s);
        }
        // 👇 ĐẶT ĐẾN ĐÂY
    }

    const dataUrl = c.toDataURL('image/jpeg', 0.96);
    c.width = 0;
    c.height = 0;

    if (curItem) {
        curItem.srcDataUrl = dataUrl;
        curItem.graded = false;
        curItem.gradedImageDataUrl = '';
    }
    window.OMR_OriginalImageDataUrl = dataUrl;

    let savedOk = false;
    if (typeof window.ham_26_9_15_ghi_de_file_o_cung === 'function') {
        const res = await window.ham_26_9_15_ghi_de_file_o_cung(dataUrl, curItem);
        savedOk = Boolean(res?.ok);
    }

    if (!savedOk && typeof window.ham_26_9_16_chon_lai_file_de_ghi_de === 'function' && window.showOpenFilePicker) {
        const askPick = typeof Swal !== 'undefined'
            ? (await Swal.fire({
                title: '💾 Lưu phiếu gốc',
                text: 'Chọn trực tiếp file gốc để ghi đè, hoặc tải xuống đúng tên file gốc.',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: '📂 Chọn file ghi đè',
                cancelButtonText: '⬇️ Tải đúng tên gốc'
            })).isConfirmed
            : confirm('Chọn file gốc để ghi đè trực tiếp? (Cancel = Tải xuống đúng tên gốc)');

        if (askPick) {
            const resPick = await window.ham_26_9_16_chon_lai_file_de_ghi_de(dataUrl, curItem);
            savedOk = Boolean(resPick?.ok);
        }
    }

    if (!savedOk) {
        const rawName = curItem?.fileName || window.OMR_CurrentImageName || 'phieu_goc';
        const fileName = /\.[a-zA-Z0-9]{2,5}$/.test(rawName) ? rawName : `${rawName}.jpg`;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    if (st) {
        st.strokes = [];
        st.curStroke = null;
        window.ham_26_9_22_ve_preview_paint();
    }

    const status = document.getElementById('omr_camera_status');
    if (status) {
        status.innerText = savedOk ? '✅ Đã ghi đè phiếu gốc thành công.' : '💾 Đã xuất phiếu gốc (đúng tên gốc để chép đè).';
        status.style.background = '#198754';
    }
};
// 👇 ĐẶT ĐẾN ĐÂY

window.ham_26_9_20_bat_tat_ve_paint = function (forceState = null) {
    const imgEl = document.getElementById('omr_static_image');
    const canvas = document.getElementById('omr_canvas_debug');
    const container = document.getElementById('omr_camera_container');
    const btn = document.getElementById('btn_ve_moc_paint');

    const isVisible = imgEl && window.getComputedStyle(imgEl).display !== 'none' && imgEl.naturalWidth > 0;
    const nextActive = typeof forceState === 'boolean' ? forceState : !window.OMR_PaintState.active;

    if (nextActive && !isVisible) {
        alert('Vui lòng tải ảnh hoặc chụp phiếu trước khi vẽ mốc định vị!');
        return;
    }

    if (nextActive) {
        if (window.OMR_IsPicking && typeof window.ham_26_7_bat_dau_do_4_goc === 'function') window.ham_26_7_bat_dau_do_4_goc();
        if (window.OMR_IsCropping && typeof window.ham_26_8_7_bat_tat_crop_phieu === 'function') window.ham_26_8_7_bat_tat_crop_phieu(false);
        window.OMR_IsEditingBubbles = false;
        if (typeof window.ham_26_9_1_cap_nhat_nut_che_do === 'function') window.ham_26_9_1_cap_nhat_nut_che_do();
    }

    window.OMR_PaintState.active = nextActive;
    window.OMR_PaintState.drawing = false;
    window.OMR_PaintState.strokes = [];
    window.OMR_PaintState.curStroke = null;

    if (btn) {
        btn.innerText = nextActive ? '✅ Đang vẽ' : '🖌️ Vẽ';
        btn.style.background = nextActive ? '#198754' : '#0f766e';
    }
    if (container) container.style.cursor = nextActive ? 'crosshair' : 'grab';
    if (canvas) canvas.style.pointerEvents = nextActive ? 'auto' : 'none';

    window.ham_26_9_23_hien_thanh_paint(nextActive);

    if (nextActive) {
        window.ham_26_9_22_ve_preview_paint();
        if (canvas && !canvas.dataset.paintBound) {
            canvas.dataset.paintBound = '1';

            canvas.addEventListener('pointerdown', (e) => {
                const st = window.OMR_PaintState;
                if (!st.active || e.button !== 0) return;
                const pt = window.ham_26_9_21_doi_toa_do_client_sang_anh(e.clientX, e.clientY, imgEl);
                if (!pt) return;
                e.preventDefault();
                e.stopPropagation();
                try { canvas.setPointerCapture(e.pointerId); } catch (_) { }

                const scaleRef = (imgEl.naturalWidth || 1552) / 1552;
                st.drawing = true;
                st.curStroke = {
                    color: st.color || '#000000',
                    widthPx: Math.max(2, (st.sizeRef || 12) * scaleRef * 0.7),
                    pts: [pt]
                };
                window.ham_26_9_22_ve_preview_paint();
            });

            canvas.addEventListener('pointermove', (e) => {
                const st = window.OMR_PaintState;
                if (!st.active || !st.drawing || !st.curStroke) return;
                const pt = window.ham_26_9_21_doi_toa_do_client_sang_anh(e.clientX, e.clientY, imgEl);
                if (!pt) return;
                e.preventDefault();
                e.stopPropagation();
                st.curStroke.pts.push(pt);
                window.ham_26_9_22_ve_preview_paint();
            });

            const finishStroke = () => {
                const st = window.OMR_PaintState;
                if (!st.drawing) return;
                st.drawing = false;
                if (st.curStroke && st.curStroke.pts.length > 0) {
                    st.strokes.push(st.curStroke);
                }
                st.curStroke = null;
                window.ham_26_9_22_ve_preview_paint();
            };

            canvas.addEventListener('pointerup', finishStroke);
            canvas.addEventListener('pointercancel', finishStroke);
        }
    } else if (canvas && canvas.width && canvas.height) {
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    }
};
// 👇 ĐẶT ĐẾN ĐÂY



window.OMR_StudentMapBySbd = window.OMR_StudentMapBySbd || new Map();

window.ham_26_10_0_nap_ds_hoc_sinh_sbd_tu_db = async function (taskObj = null) {
    const task = taskObj || window.OMR_CurrentTask || {};
    const dsLopTask = Array.isArray(task.danh_sach_lop)
        ? task.danh_sach_lop.filter(m => m && m !== 'VANG_LAI')
        : [];

    const mapLopTen = new Map();
    if (Array.isArray(window.tempDsLop)) {
        window.tempDsLop.forEach((l) => {
            const ma = String(l.ma_lop || l.ma || l.id || '').trim();
            if (ma) mapLopTen.set(ma, String(l.ten_lop || l.ten || ma).trim());
        });
    }

    let rows = [];
    if (typeof _supabase !== 'undefined' && _supabase) {
        const { data, error } = await _supabase
            .from('hoc_sinh')
            .select('uid, ten, sdt, sbd, danh_sach_ma_lop, vai_tro, trang_thai')
            .eq('vai_tro', 'hocsinh');
        if (error) throw error;
        rows = data || [];
    }

    const filtered = dsLopTask.length > 0
        ? rows.filter((hs) => {
            let arrLop = [];
            try {
                arrLop = typeof hs.danh_sach_ma_lop === 'string'
                    ? JSON.parse(hs.danh_sach_ma_lop)
                    : (hs.danh_sach_ma_lop || []);
            } catch (_) { }
            return Array.isArray(arrLop) && arrLop.some(m => dsLopTask.includes(m));
        })
        : rows;

    const mapBySbd = new Map();
    const mappedList = filtered.map((hs) => {
        let arrLop = [];
        try {
            arrLop = typeof hs.danh_sach_ma_lop === 'string'
                ? JSON.parse(hs.danh_sach_ma_lop)
                : (hs.danh_sach_ma_lop || []);
        } catch (_) { }
        const maLopChinh = dsLopTask.find(m => arrLop.includes(m)) || arrLop[0] || '';
        const tenLop = mapLopTen.get(maLopChinh) || maLopChinh;
        const sbd = String(hs.sbd ?? '').trim();

        const item = {
            uid: hs.uid,
            sbd,
            ho_ten: String(hs.ten ?? '').trim(),
            sdt: String(hs.sdt ?? '').trim(),
            lop: tenLop,
            ma_lop: maLopChinh
        };

        if (sbd) {
            mapBySbd.set(sbd, item);
            const norm = sbd.replace(/^0+/, '');
            if (norm && !mapBySbd.has(norm)) mapBySbd.set(norm, item);
        }
        return item;
    });

    window.OMR_StudentMapBySbd = mapBySbd;
    window.OMR_StudentList = mappedList;
    window.DS_HOC_SINH = mappedList;
    if (task && typeof task === 'object') {
        task.danh_sach_hoc_sinh = mappedList;
    }

    return mappedList;
};





window.OMR_BatchItems = [];
window.OMR_BatchIndex = -1;

window.ham_26_10_1_tra_cuu_hoc_sinh = function (sbd) {
    const cleanSbd = String(sbd ?? '').trim();
    if (!cleanSbd || /[?!]/.test(cleanSbd)) {
        return { uid: '', hoTen: '', lop: '', sdt: '', sbd: cleanSbd, matched: false };
    }

    const normSbd = cleanSbd.replace(/^0+/, '');
    const mapBySbd = window.OMR_StudentMapBySbd;

    let found = null;
    if (mapBySbd instanceof Map && mapBySbd.size > 0) {
        found = mapBySbd.get(cleanSbd) || (normSbd ? mapBySbd.get(normSbd) : null) || null;
    }

    if (!found) {
        const ds = window.OMR_CurrentTask?.danh_sach_hoc_sinh
            || window.OMR_StudentList
            || window.DS_HOC_SINH
            || [];
        found = ds.find((hs) => {
            const ma = String(hs?.sbd ?? hs?.so_bao_danh ?? hs?.ma_hs ?? '').trim();
            return ma && (ma === cleanSbd || (normSbd && ma.replace(/^0+/, '') === normSbd));
        }) || null;
    }

    if (!found) {
        return { uid: '', hoTen: '', lop: '', sdt: '', sbd: cleanSbd, matched: false };
    }

    return {
        uid: found.uid || '',
        hoTen: String(found.ho_ten ?? found.hoTen ?? found.ten ?? '').trim(),
        lop: String(found.lop ?? found.ten_lop ?? found.class ?? '').trim(),
        sdt: String(found.sdt ?? '').trim(),
        sbd: String(found.sbd ?? cleanSbd).trim(),
        matched: true
    };
};


window.ham_26_10_tao_timeline_cham_omr = function (item = null) {
    const rawDate = item?.thoiGianNop || item?.gradedAt || item?.created_at || new Date();
    const d = new Date(rawDate);
    const dt = Number.isNaN(d.getTime()) ? new Date() : d;
    const p2 = (n) => String(n).padStart(2, '0');
    return (
        `${dt.getFullYear()}${p2(dt.getMonth() + 1)}${p2(dt.getDate())}_` +
        `${p2(dt.getHours())}${p2(dt.getMinutes())}${p2(dt.getSeconds())}`
    );
};

window.ham_26_10_2_tao_ten_file_phieu = function (item, usedNames = null) {
    const cleanPart = (str, fallback = '') => {
        const val = String(str ?? '')
            .trim()
            .replace(/[\\/:*?"<>|]+/g, '')
            .replace(/\s+/g, ' ');
        return val || fallback;
    };

    const sbdRaw = String(item?.sbd ?? document.getElementById('kq_sbd')?.value ?? '').trim();
    const sbd = cleanPart(sbdRaw, 'Không SBD');

    const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
        ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbdRaw)
        : { hoTen: '', lop: '', matched: false };

    const hoTenRaw = String(item?.hoTen ?? infoHs.hoTen ?? '').trim();
    const matchedHs = Boolean(sbdRaw && !/[?!]/.test(sbdRaw) && hoTenRaw && (infoHs.matched || item?.hoTen));
    const hoTen = cleanPart(hoTenRaw, 'Không Tên');
    const lop = cleanPart(item?.lop ?? infoHs.lop ?? '', 'Không Lớp');
    const maDe = cleanPart(item?.maDe ?? document.getElementById('kq_made')?.value ?? '', 'Không Mã Đề');

    const rawDiem = item?.tongDiem != null
        ? (Math.round(Number(item.tongDiem) * 100) / 100).toString().replace('.', ',')
        : (document.getElementById('kq_tong_diem')?.innerText || '').trim();
    const diem = cleanPart(rawDiem === '-.-' ? '' : rawDiem, '0');

    const rawFileGoc = String(
        item?.baseName ||
        item?.fileName ||
        window.OMR_CurrentImageName ||
        'phieu_omr'
    ).trim().replace(/\.[^/.]+$/, '');
    const tenFileGoc = cleanPart(rawFileGoc, 'phieu_omr');
    const timelineCham = window.ham_26_10_tao_timeline_cham_omr(item);

    const baseName = matchedHs
        ? `${sbd}-${hoTen}-${lop}-${maDe}-${diem}-${timelineCham}`
        : `${tenFileGoc}-${sbd}-Không Tên-${maDe}-${diem}`;

    const ext = '.jpg';
    window.OMR_UsedGradedFileNames = window.OMR_UsedGradedFileNames || new Set();
    const registry = usedNames instanceof Set ? usedNames : window.OMR_UsedGradedFileNames;

    let candidate = `${baseName}${ext}`;
    if (!registry.has(candidate.toLowerCase())) {
        registry.add(candidate.toLowerCase());
        return candidate;
    }

    let counter = 2;
    while (true) {
        const nextName = `${baseName}_${String(counter).padStart(2, '0')}${ext}`;
        if (!registry.has(nextName.toLowerCase())) {
            registry.add(nextName.toLowerCase());
            return nextName;
        }
        counter++;
    }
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

    const chiTietMoi = String(resultObj.chiTietText || '').trim();
    const debugCanvas = document.getElementById('omr_canvas_debug');
    const coCanvasChiTiet = Boolean(debugCanvas && debugCanvas.width > 0 && debugCanvas.height > 0);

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
    if (chiTietMoi) {
        item.chiTietText = resultObj.chiTietText;
    }

    const nextGradedUrl = typeof window.ham_26_10_3_xuat_anh_da_cham_dataurl === 'function'
        ? window.ham_26_10_3_xuat_anh_da_cham_dataurl()
        : '';

    if (nextGradedUrl && (chiTietMoi || coCanvasChiTiet || !item.gradedImageDataUrl)) {
        item.gradedImageDataUrl = nextGradedUrl;
    }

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


window.ham_26_5_chu_ky_anh = function (imgEl) {
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return '';
    const w = imgEl.naturalWidth;
    const h = imgEl.naturalHeight;
    try {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(imgEl, 0, 0, 64, 64);
        const data = ctx.getImageData(0, 0, 64, 64).data;
        let hash = 2166136261;
        for (let i = 0; i < data.length; i += 16) {
            hash ^= data[i];
            hash = Math.imul(hash, 16777619);
            hash ^= data[i + 1];
            hash = Math.imul(hash, 16777619);
            hash ^= data[i + 2];
            hash = Math.imul(hash, 16777619);
        }
        c.width = 0;
        c.height = 0;
        return `${w}x${h}_${(hash >>> 0).toString(16)}`;
    } catch (_) {
        return `${w}x${h}`;
    }
};

window.ham_26_5_ghi_dau_vet_anh_sua_to = function (imgEl, meta = {}) {
    const sig = window.ham_26_5_chu_ky_anh(imgEl);
    if (!sig) return '';
    const taskId = window.OMR_CurrentTask?.ma_nhiem_vu || 'default';
    const key = `omr_edited_img_${taskId}_${sig}`;
    const record = {
        sig,
        fileName: meta.fileName || window.OMR_CurrentImageName || '',
        mode: meta.mode || 'old',
        savedAt: new Date().toISOString()
    };
    try {
        localStorage.setItem(key, JSON.stringify(record));
    } catch (_) { }
    window.OMR_EditedImageRegistry = window.OMR_EditedImageRegistry || {};
    window.OMR_EditedImageRegistry[sig] = record;
    return key;
};

window.ham_26_5_log_neu_anh_sua_to = function (imgEl, sourceLabel = 'upload') {
    const logBox = document.getElementById('omr_scan_logs');
    const writeLog = (msg, color = '#38bdf8') => {
        if (logBox) {
            logBox.insertAdjacentHTML('beforeend', `<div style="color:${color};">${msg}</div>`);
            logBox.scrollTop = logBox.scrollHeight;
        }
        console.log(msg);
    };

    const sig = window.ham_26_5_chu_ky_anh(imgEl);
    if (!sig) return null;

    const taskId = window.OMR_CurrentTask?.ma_nhiem_vu || 'default';
    const key = `omr_edited_img_${taskId}_${sig}`;
    let rec = window.OMR_EditedImageRegistry?.[sig] || null;
    if (!rec) {
        try {
            const raw = localStorage.getItem(key);
            if (raw) rec = JSON.parse(raw);
        } catch (_) { }
    }

    if (rec) {
        writeLog(
            `📝 [NHẬN DIỆN SỬA TÔ] Ảnh (${sourceLabel}, ${imgEl.naturalWidth}x${imgEl.naturalHeight}) khớp bản đã lưu từ sửa tô — file: ${rec.fileName || '(không rõ)'}, lưu lúc: ${rec.savedAt || ''}`,
            '#facc15'
        );
        return rec;
    }
    return null;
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
    document.getElementById('omr_batch_nav_bar').style.display = 'flex';
    window.ham_26_10_8_cap_nhat_combobox_phieu?.(0);
    // 👇 ĐẶT NGAY TẠI ĐÂY
    if (typeof window.ham_26_12_gan_nut_luu_csdl_tat_ca === 'function') {
        window.ham_26_12_gan_nut_luu_csdl_tat_ca();
    }
    if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
        window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(window.OMR_CurrentTask || null);
    }
    const _btnLuu = document.getElementById('btn_luu_ket_qua');
    if (_btnLuu) {
        if (typeof window.ham_26_12_reset_nut_progress_bar === 'function') {
            window.ham_26_12_reset_nut_progress_bar(_btnLuu, false);
        }
        delete _btnLuu.dataset.origStyleSaved;
        _btnLuu.disabled = false;
        _btnLuu.style.opacity = '1';
    }
    if (typeof window.ham_26_12_gan_nut_luu_csdl_tat_ca === 'function') {
        window.ham_26_12_gan_nut_luu_csdl_tat_ca();
    }
    if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
        window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(window.OMR_CurrentTask || null);
    }
    // 👇 ĐẶT ĐẾN ĐÂY
};


window.ham_26_10_6b_chon_nhieu_anh_co_ghi_de = async function () {
    if (typeof window.showOpenFilePicker !== 'function') {
        alert('Trình duyệt này không hỗ trợ ghi đè trực tiếp file trên ổ cứng. Hãy dùng nút "🗂️ Chọn nhiều ảnh" (sẽ tải file mới).');
        return;
    }

    const handles = await window.showOpenFilePicker({
        multiple: true,
        types: [{
            description: 'Ảnh phiếu OMR',
            accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }
        }]
    });
    if (!handles || handles.length === 0) return;

    if (typeof window.ham_26_2_dong_camera === 'function') window.ham_26_2_dong_camera();

    const items = [];
    for (const handle of handles) {
        const file = await handle.getFile();
        const dataUrl = await new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = (e) => resolve(e.target.result);
            r.onerror = reject;
            r.readAsDataURL(file);
        });
        items.push({
            fileName: file.name,
            baseName: file.name.replace(/\.[^/.]+$/, ''),
            mimeType: file.type || 'image/jpeg',
            fileHandle: handle, // <-- giữ handle để ghi đè file thật
            srcDataUrl: dataUrl,
            graded: false,
            sbd: '', hoTen: '', lop: '', maDe: '',
            arr_p1: [], arr_p2: [], arr_p3: [],
            diemP1: 0, diemP2: 0, diemP3: 0, tongDiem: 0,
            soDungP1: 0, soDungP3: 0, chiTietText: '', gradedImageDataUrl: ''
        });
    }

    window.OMR_BatchItems = items;
    window.OMR_BatchIndex = 0;
    window.ham_26_10_5_cap_nhat_thanh_dieu_huong();
    await window.ham_26_10_7_hien_thi_va_cham_phieu(0);
    document.getElementById('omr_batch_nav_bar').style.display = 'flex';
    window.ham_26_10_8_cap_nhat_combobox_phieu?.(0);
    // 👇 ĐẶT NGAY TẠI ĐÂY
    if (typeof window.ham_26_12_gan_nut_luu_csdl_tat_ca === 'function') {
        window.ham_26_12_gan_nut_luu_csdl_tat_ca();
    }
    if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
        window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(window.OMR_CurrentTask || null);
    }
    // 👇 ĐẶT ĐẾN ĐÂY
};


window.ham_26_10_6c_mo_anh_co_handle = async function (multiple = false, fallbackInput = null) {
    if (typeof window.showOpenFilePicker === 'function') {
        try {
            const handles = await window.showOpenFilePicker({
                multiple,
                types: [{
                    description: 'Ảnh phiếu OMR',
                    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }
                }]
            });
            if (!handles || handles.length === 0) return;

            if (typeof window.ham_26_2_dong_camera === 'function') window.ham_26_2_dong_camera();

            const readDataUrl = (file) => new Promise((resolve, reject) => {
                const r = new FileReader();
                r.onload = (e) => resolve(e.target.result);
                r.onerror = reject;
                r.readAsDataURL(file);
            });

            if (!multiple) {
                const handle = handles[0];
                const file = await handle.getFile();
                const dataUrl = await readDataUrl(file);
                window.OMR_CurrentFileHandle = handle;
                window.OMR_CurrentImageName = file.name.replace(/\.[^/.]+$/, '');
                window.OMR_BatchItems = [];
                window.OMR_BatchIndex = -1;

                const imgEl = document.getElementById('omr_static_image');
                if (imgEl) {
                    imgEl.dataset.omrStitchAllParts = '0';
                    imgEl.style.display = 'block';
                    imgEl.onload = () => {
                        imgEl.onload = null;
                        if (typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
                            window.ham_26_5_loi_nhan_dien_homography(imgEl);
                        }
                    };
                    imgEl.src = dataUrl;
                }
                return;
            }

            const items = [];
            for (const handle of handles) {
                const file = await handle.getFile();
                const dataUrl = await readDataUrl(file);
                items.push({
                    fileName: file.name,
                    baseName: file.name.replace(/\.[^/.]+$/, ''),
                    mimeType: file.type || 'image/jpeg',
                    fileHandle: handle,
                    srcDataUrl: dataUrl,
                    graded: false,
                    sbd: '', hoTen: '', lop: '', maDe: '',
                    arr_p1: [], arr_p2: [], arr_p3: [],
                    diemP1: 0, diemP2: 0, diemP3: 0, tongDiem: 0,
                    soDungP1: 0, soDungP3: 0, chiTietText: '', gradedImageDataUrl: ''
                });
            }
            window.OMR_BatchItems = items;
            window.OMR_BatchIndex = 0;
            if (typeof window.ham_26_10_5_cap_nhat_thanh_dieu_huong === 'function') {
                window.ham_26_10_5_cap_nhat_thanh_dieu_huong();
            }

            document.getElementById('omr_batch_nav_bar').style.display = 'flex';
            window.ham_26_10_8_cap_nhat_combobox_phieu?.(0);


            if (typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                await window.ham_26_10_7_hien_thi_va_cham_phieu(0);
            }
            return;
        } catch (err) {
            if (err?.name === 'AbortError') return;
        }
    }
    if (fallbackInput) fallbackInput.click();
};





window.ham_26_10_7_hien_thi_va_cham_phieu = function (idx) {
    return new Promise((resolve) => {
        const total = window.OMR_BatchItems.length;
        if (idx < 0 || idx >= total) return resolve();

        // Đóng khung & thanh xác nhận crop đang mở trên phiếu cũ khi chuyển sang phiếu khác
        window.OMR_IsCropping = false;
        window.OMR_CropRectNorm = null;
        if (typeof window.ham_26_8_8_ve_khung_crop === 'function') {
            window.ham_26_8_8_ve_khung_crop();
        }
        const cropBar = document.getElementById('omr_confirm_crop_bar');
        if (cropBar) cropBar.style.display = 'none';
        const btnCrop = document.getElementById('btn_crop_phieu');
        if (btnCrop) {
            btnCrop.innerText = '✂️ Crop phiếu';
            btnCrop.style.background = '#14b8a6';
        }
        const container = document.getElementById('omr_camera_container');
        if (container) container.style.cursor = 'default';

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
        window.OMR_StitchedCleanCanvas = null;
        window.OMR_StitchedCleanSourceUrl = '';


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

        // imgEl.onload = () => {
        //     imgEl.onload = null;
        //     requestAnimationFrame(() => {
        //         if (typeof window.ham_26_5_log_neu_anh_sua_to === 'function') {
        //             window.ham_26_5_log_neu_anh_sua_to(imgEl, `batch#${idx + 1}`);
        //         }
        //         const isStitchedFile = typeof window.ham_26_5_la_phieu_ghep_da_nang === 'function'
        //             && window.ham_26_5_la_phieu_ghep_da_nang(imgEl);

        //         if (isStitchedFile) {
        //             imgEl.dataset.omrStitchAllParts = '1';
        //             if (typeof window.ham_26_5_chinh_xu_ly_phieu_ghep === 'function') {
        //                 window.ham_26_5_chinh_xu_ly_phieu_ghep(imgEl);
        //             }
        //         } else {
        //             imgEl.dataset.omrStitchAllParts = '0';
        //             if (typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
        //                 window.ham_26_5_loi_nhan_dien_homography(imgEl);
        //             }
        //         }
        //         setTimeout(resolve, 100);
        //     });
        // };

        imgEl.onload = () => {
            imgEl.onload = null;
            // 👇 ĐẶT NGAY TẠI ĐÂY
            const runScan = () => {
                if (typeof window.ham_26_5_log_neu_anh_sua_to === 'function') {
                    window.ham_26_5_log_neu_anh_sua_to(imgEl, `batch#${idx + 1}`);
                }
                const isStitchedFile = typeof window.ham_26_5_la_phieu_ghep_da_nang === 'function'
                    && window.ham_26_5_la_phieu_ghep_da_nang(imgEl);

                if (isStitchedFile) {
                    imgEl.dataset.omrStitchAllParts = '1';
                    if (typeof window.ham_26_5_chinh_xu_ly_phieu_ghep === 'function') {
                        window.ham_26_5_chinh_xu_ly_phieu_ghep(imgEl);
                    }
                } else {
                    imgEl.dataset.omrStitchAllParts = '0';
                    if (typeof window.ham_26_5_loi_nhan_dien_homography === 'function') {
                        window.ham_26_5_loi_nhan_dien_homography(imgEl);
                    }
                }
                setTimeout(resolve, 100);
            };
            if (document.hidden) {
                setTimeout(runScan, 20);
            } else {
                requestAnimationFrame(runScan);
            }
            // 👇 ĐẶT ĐẾN ĐÂY
        };



        imgEl.dataset.omrStitchAllParts = '0';
        imgEl.src = item.srcDataUrl;
    });
};


// window.ham_26_10_8_chuyen_phieu = async function (direction) {
//     const total = window.OMR_BatchItems.length;
//     if (total === 0) return;

//     let nextIdx = window.OMR_BatchIndex;
//     if (direction === 'first') nextIdx = 0;
//     else if (direction === 'prev') nextIdx = Math.max(0, window.OMR_BatchIndex - 1);
//     else if (direction === 'next') nextIdx = Math.min(total - 1, window.OMR_BatchIndex + 1);
//     else if (direction === 'last') nextIdx = total - 1;

//     await window.ham_26_10_7_hien_thi_va_cham_phieu(nextIdx);
// };


window.ham_26_dong_bo_combobox_phieu = function (dsPhieu, idxHienTai) {
    const sel = document.getElementById('omr_select_phieu');
    if (!sel) return;

    const list = Array.isArray(dsPhieu)
        ? dsPhieu
        : (window.OMR_BatchQueue || window.OMR_DsPhieu || []);

    const curIdx = Number.isInteger(idxHienTai)
        ? idxHienTai
        : (Number(window.OMR_CurrentBatchIndex ?? window.OMR_IdxPhieu ?? 0) || 0);

    const prevLen = sel.options.length - 1;
    if (prevLen !== list.length) {
        sel.innerHTML = '<option value="">-- Đến phiếu --</option>';
        list.forEach((item, i) => {
            const opt = document.createElement('option');
            opt.value = String(i);
            const ma = item?.sbd || item?.ma_phieu || item?.ten_file || `Phiếu ${i + 1}`;
            const diem = (item?.diem !== undefined && item?.diem !== null && item?.diem !== '')
                ? ` · ${String(item.diem).replace('.', ',')}đ`
                : '';
            const mark = item?.da_cham ? '✓ ' : '';
            opt.textContent = `${mark}#${i + 1} - ${ma}${diem}`;
            sel.appendChild(opt);
        });
    } else {
        list.forEach((item, i) => {
            const opt = sel.options[i + 1];
            if (!opt) return;
            const ma = item?.sbd || item?.ma_phieu || item?.ten_file || `Phiếu ${i + 1}`;
            const diem = (item?.diem !== undefined && item?.diem !== null && item?.diem !== '')
                ? ` · ${String(item.diem).replace('.', ',')}đ`
                : '';
            const mark = item?.da_cham ? '✓ ' : '';
            opt.textContent = `${mark}#${i + 1} - ${ma}${diem}`;
        });
    }

    if (curIdx >= 0 && curIdx < list.length) {
        sel.value = String(curIdx);
    } else {
        sel.value = '';
    }
};

window.ham_26_gan_su_kien_combobox_phieu = function (onChuyenPhieu) {
    const sel = document.getElementById('omr_select_phieu');
    if (!sel || sel.dataset.bound === '1') return;
    sel.dataset.bound = '1';

    sel.addEventListener('change', () => {
        if (sel.value === '') return;
        const idx = parseInt(sel.value, 10);
        if (!Number.isInteger(idx) || idx < 0) return;

        if (typeof onChuyenPhieu === 'function') {
            onChuyenPhieu(idx);
        } else if (typeof window.ham_26_mo_phieu_theo_index === 'function') {
            window.ham_26_mo_phieu_theo_index(idx);
        }
    });
};



window.ham_26_10_8_chuyen_phieu = async function (direction) {
    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const total = items.length;
    if (total === 0) return;

    const curIdx = Number.isInteger(window.OMR_BatchIndex) ? window.OMR_BatchIndex : 0;
    let nextIdx = curIdx;

    if (direction === 'first') nextIdx = 0;
    else if (direction === 'prev') nextIdx = Math.max(0, curIdx - 1);
    else if (direction === 'next') nextIdx = Math.min(total - 1, curIdx + 1);
    else if (direction === 'last') nextIdx = total - 1;
    else if (typeof direction === 'number' || /^\d+$/.test(String(direction).trim())) {
        nextIdx = Math.max(0, Math.min(total - 1, parseInt(direction, 10)));
    } else {
        return;
    }

    await window.ham_26_10_7_hien_thi_va_cham_phieu(nextIdx);
    window.ham_26_10_8_cap_nhat_combobox_phieu?.(nextIdx);
};



window.OMR_BatchAuditRows = [];



window.ham_26_10_8_den_phieu = async function (val) {
    if (val === '' || val === null || val === undefined) return;
    const targetIdx = parseInt(String(val).trim(), 10);
    if (!Number.isInteger(targetIdx) || targetIdx < 0) return;

    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    if (targetIdx >= items.length) return;

    if (typeof window.ham_26_10_8_chuyen_phieu === 'function') {
        await window.ham_26_10_8_chuyen_phieu(targetIdx);
    } else if (typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
        await window.ham_26_10_7_hien_thi_va_cham_phieu(targetIdx);
        window.ham_26_10_8_cap_nhat_combobox_phieu?.(targetIdx, { sort: false });
    }
};

window.ham_26_10_8_lay_sbd_item = function (item) {
    const raw = (
        item?.sbd ??
        item?.soBaoDanh ??
        item?.so_bao_danh ??
        item?.ketQua?.sbd ??
        item?.result?.sbd ??
        ''
    );
    return String(raw).trim();
};

window.ham_26_10_8_la_sbd_hop_le = function (sbd) {
    if (!sbd) return false;
    // Loại các giá trị lỗi phổ biến: toàn dấu ?, _, -, khoảng trắng hoặc không có ký tự chữ/số
    const clean = String(sbd).trim();
    if (!clean) return false;
    if (/^[?_\-\s.]+$/.test(clean)) return false;
    if (/^(loi|lỗi|err|error|null|nan|none)$/i.test(clean)) return false;
    return /[0-9A-Za-z]/.test(clean);
};

window.ham_26_10_8_sort_lo_theo_sbd = function (options = {}) {
    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    if (items.length <= 1) {
        window.ham_26_10_8_cap_nhat_combobox_phieu?.(window.OMR_BatchIndex || 0);
        return items;
    }

    const activeItem = items[window.OMR_BatchIndex] || null;
    const keepActive = options.keepActive !== false;

    const decorated = items.map((item, oldIdx) => {
        const sbd = window.ham_26_10_8_lay_sbd_item(item);
        const valid = window.ham_26_10_8_la_sbd_hop_le(sbd);
        const isPureNum = valid && /^\d+$/.test(sbd);
        return { item, oldIdx, sbd, valid, isPureNum };

        
    });

    decorated.sort((a, b) => {
        // 1. SBD lỗi/trống luôn xuống cuối
        if (a.valid !== b.valid) return a.valid ? -1 : 1;
        if (!a.valid && !b.valid) return a.oldIdx - b.oldIdx;

        // 2. Cả hai đều là số thuần: so sánh số học (tránh 1, 10, 2)
        if (a.isPureNum && b.isPureNum) {
            const diff = Number(a.sbd) - Number(b.sbd);
            if (diff !== 0) return diff;
            return a.sbd.localeCompare(b.sbd, 'vi', { numeric: true }) || (a.oldIdx - b.oldIdx);
        }

        // 3. SBD có chữ/tiền tố: so sánh tự nhiên
        const cmp = a.sbd.localeCompare(b.sbd, 'vi', { numeric: true, sensitivity: 'base' });
        if (cmp !== 0) return cmp;
        return a.oldIdx - b.oldIdx;
    });

    const sorted = decorated.map((d) => d.item);
    window.OMR_BatchItems = sorted;


    // 👇 ĐẶT NGAY TẠI ĐÂY
    if (Array.isArray(window.OMR_BatchAuditRows)) {
        window.OMR_BatchAuditRows.forEach((row) => {
            if (!row) return;
            const foundIdx = sorted.findIndex((it) =>
                (row._batchUid && it?._batchUid === row._batchUid) ||
                (row.fileName && it?.fileName === row.fileName)
            );
            if (foundIdx >= 0) row.index = foundIdx;
        });
    }
    // 👇 ĐẶT ĐẾN ĐÂY


    if (keepActive && activeItem) {
        const newIdx = sorted.indexOf(activeItem);
        if (newIdx >= 0) window.OMR_BatchIndex = newIdx;
    }

    // Cập nhật lại bộ đếm nếu có
    const counter = document.getElementById('omr_batch_counter');
    if (counter && /^Phiếu\s+\d+\s*\/\s*\d+/i.test(counter.textContent.trim())) {
        const cur = (Number(window.OMR_BatchIndex) || 0) + 1;
        counter.textContent = counter.textContent.replace(
            /Phiếu\s+\d+\s*\/\s*\d+/i,
            `Phiếu ${cur} / ${sorted.length}`
        );
    }

    window.ham_26_10_8_cap_nhat_combobox_phieu?.(window.OMR_BatchIndex || 0);
    return sorted;
};



window.ham_26_10_8_cap_nhat_combobox_phieu = function (activeIdx, opts = {}) {
    const sel = document.getElementById('omr_batch_jump_select');
    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    
    // 👇 ĐẶT NGAY TẠI ĐÂY
    items.forEach((it, i) => {
        if (it && typeof it === 'object' && !it._batchUid) {
            it._batchUid = `omr_${Date.now().toString(36)}_${i}_${Math.random().toString(36).slice(2, 7)}`;
        }
    });
    // 👇 ĐẶT ĐẾN ĐÂY
    if (!sel) return;

    
    if (!sel) return;

    const shouldSort = opts.sort !== false && items.length > 1;
    const keepActive = opts.keepActive !== false;
    const curGlobalIdx = Number.isInteger(window.OMR_BatchIndex) ? window.OMR_BatchIndex : 0;
    const activeItem = items[curGlobalIdx] || null;

    if (shouldSort) {
        const decorated = items.map((it, oldIdx) => {
            const sbd = window.ham_26_10_8_lay_sbd_item(it);
            const valid = window.ham_26_10_8_la_sbd_hop_le(sbd);
            const isPureNum = valid && /^\d+$/.test(sbd);
            return { it, oldIdx, sbd, valid, isPureNum };
        });

        decorated.sort((a, b) => {
            if (a.valid !== b.valid) return a.valid ? -1 : 1;
            if (!a.valid && !b.valid) return a.oldIdx - b.oldIdx;

            if (a.isPureNum && b.isPureNum) {
                const diff = Number(a.sbd) - Number(b.sbd);
                if (diff !== 0) return diff;
                return a.sbd.localeCompare(b.sbd, 'vi', { numeric: true }) || (a.oldIdx - b.oldIdx);
            }

            const cmp = a.sbd.localeCompare(b.sbd, 'vi', { numeric: true, sensitivity: 'base' });
            return cmp !== 0 ? cmp : (a.oldIdx - b.oldIdx);
        });

        const sorted = decorated.map((d) => d.it);
        items.length = 0;
        items.push(...sorted);

        if (keepActive && activeItem) {
            const foundIdx = items.indexOf(activeItem);
            if (foundIdx >= 0) window.OMR_BatchIndex = foundIdx;
        }
    }

    const idx = Number.isInteger(activeIdx)
        ? activeIdx
        : (Number.isInteger(window.OMR_BatchIndex) ? window.OMR_BatchIndex : 0);

    const frag = document.createDocumentFragment();
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = items.length ? '-- Đến phiếu --' : '-- Không có phiếu --';
    frag.appendChild(ph);

    
    items.forEach((it, i) => {
        const opt = document.createElement('option');
        opt.value = String(i);

        const sbd = window.ham_26_10_8_lay_sbd_item?.(it) ?? String(it?.sbd ?? '').trim();
        const valid = window.ham_26_10_8_la_sbd_hop_le ? window.ham_26_10_8_la_sbd_hop_le(sbd) : Boolean(sbd);

        let hoTen = String(it?.hoTen ?? it?.ho_ten ?? it?.ten ?? '').trim();
        if (!hoTen && valid && typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function') {
            const infoHs = window.ham_26_10_1_tra_cuu_hoc_sinh(sbd);
            if (infoHs?.matched && infoHs?.hoTen) {
                hoTen = String(infoHs.hoTen).trim();
                it.hoTen = hoTen;
                if (!it.lop && infoHs.lop) it.lop = infoHs.lop;
            }
        }

        const ma = valid
            ? sbd
            : (it?.fileName || it?.file?.name || it?.name || it?.ma_phieu || 'SBD lỗi');
        const tenPart = (valid && hoTen) ? ` - ${hoTen}` : '';

        const diemRaw = it?.diem ?? it?.tongDiem ?? it?.score ?? '';
        const diem = diemRaw !== '' ? ` · ${String(diemRaw).replace('.', ',')}đ` : '';
        const done = (it?.graded || it?.daCham || it?.da_cham || it?.scored || diemRaw !== '') ? '✓' : '·';
        const warn = valid ? '' : ' ⚠️';

        const label = `${done} #${i + 1} · ${ma}${tenPart}${diem}${warn}`;
        opt.textContent = label;
        opt.title = label;
        frag.appendChild(opt);
    });

    sel.replaceChildren(frag);
    sel.value = (idx >= 0 && idx < items.length) ? String(idx) : '';
};

window.ham_26_10_9_cham_tat_ca_phieu = async function (btnEl = null, forceRescan = true) {
    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const panel = document.getElementById('omr_sbd_made_check_panel');
    const summary = document.getElementById('omr_sbd_made_check_summary');
    const body = document.getElementById('omr_sbd_made_check_body');

    if (items.length === 0) {
        alert('Vui lòng chọn nhiều ảnh phiếu trước!');
        return;
    }

    const btn = btnEl || document.getElementById('btn_cham_tat_ca');
    const oldText = btn ? btn.innerText : '';
    const savedIndex = window.OMR_BatchIndex;
    const keys = Array.isArray(window.OMR_CurrentKeys) ? window.OMR_CurrentKeys : [];
    const keySet = new Set(keys.map(k => String(k.ma_de || '').trim()).filter(Boolean));

    // Xóa trạng thái chấm cũ để ép quét & tính điểm lại toàn bộ từ đầu
    for (let i = 0; i < items.length; i++) {
        items[i].graded = false;
        items[i].gradedImageDataUrl = '';
        items[i].chiTietText = '';
        items[i].tongDiem = 0;
        items[i].diemP1 = 0;
        items[i].diemP2 = 0;
        items[i].diemP3 = 0;
        items[i].soDungP1 = 0;
        items[i].soDungP3 = 0;
    }

    if (panel) panel.style.display = 'block';
    if (btn) {
        btn.disabled = true;
        btn.innerText = '⏳ Đang chấm 1 lượt...';
    }

    let rows = [];

    try {
        for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (summary) {
                summary.innerText = `⏳ Đang quét & chấm lại phiếu ${i + 1} / ${items.length}...`;
            }

            if (typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
                await new Promise(r => setTimeout(r, 150));
            }
            if (typeof window.ham_26_6_cham_diem === 'function') {
                window.ham_26_6_cham_diem({ silentNoKey: true });
                await new Promise(r => setTimeout(r, 100));
            }

            const sbd = String(document.getElementById('kq_sbd')?.value ?? it.sbd ?? '').trim();
            const maDe = String(document.getElementById('kq_made')?.value ?? it.maDe ?? '').trim();

            const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
                ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
                : { hoTen: '', lop: '', matched: false };

            const hoTen = String(infoHs.hoTen || it.hoTen || '').trim();
            const lop = String(infoHs.lop || it.lop || '').trim();
            const matched = Boolean(infoHs.matched && hoTen);

            const diemRaw = (document.getElementById('kq_tong_diem')?.innerText || '').trim();
            const diemNum = (it.graded && Number.isFinite(Number(it.tongDiem)))
                ? Number(it.tongDiem)
                : (diemRaw && diemRaw !== '-.-' ? parseFloat(diemRaw.replace(',', '.')) : NaN);

            const p1Raw = String(document.getElementById('kq_tho_p1')?.value ?? (it.arr_p1 || []).join(' ') ?? '');
            const p2Raw = String(document.getElementById('kq_tho_p2')?.value ?? (it.arr_p2 || []).join(' ') ?? '');
            const p3Raw = String(document.getElementById('kq_tho_p3')?.value ?? (it.arr_p3 || []).join(' ') ?? '');

            const coHoiP1 = /\?/.test(p1Raw) || (Array.isArray(it.arr_p1) && it.arr_p1.some(v => String(v || '').includes('?')));
            const coHoiP2 = /\?/.test(p2Raw) || (Array.isArray(it.arr_p2) && it.arr_p2.some(v => String(v || '').includes('?')));
            const coHoiP3 = /\?/.test(p3Raw) || (Array.isArray(it.arr_p3) && it.arr_p3.some(v => String(v || '').includes('?')));
            const dsPhanHoi = [coHoiP1 ? 'P1' : '', coHoiP2 ? 'P2' : '', coHoiP3 ? 'P3' : ''].filter(Boolean);

            it.sbd = sbd;
            it.maDe = maDe;
            it.hoTen = hoTen;
            it.lop = lop;
            if (Number.isFinite(diemNum)) it.tongDiem = diemNum;

            const loi = [];
            const canhBao = [];

            if (!sbd) {
                loi.push('Thiếu SBD');
            } else if (/\?/.test(sbd)) {
                loi.push('SBD có ?');
                canhBao.push('SBD có ?');
            } else if (!matched) {
                loi.push(`Sai SBD (${sbd})`);
                canhBao.push(`Sai SBD (${sbd})`);
            }

            if (!maDe) {
                loi.push('Thiếu mã đề');
            } else if (/\?/.test(maDe)) {
                loi.push('Mã đề có ?');
                canhBao.push('Mã đề có ?');
            } else if (keySet.size > 0 && !keySet.has(maDe)) {
                loi.push(`Sai mã đề (${maDe})`);
                canhBao.push(`Sai mã đề (${maDe})`);
            }

            if (dsPhanHoi.length > 0) {
                const msgQ = `${dsPhanHoi.join(', ')} có ?`;
                loi.push(msgQ);
                canhBao.push(msgQ);
            }

            if (!Number.isFinite(diemNum)) {
                loi.push('Chưa có điểm');
            }

            rows.push({
                index: i,
                // 👇 ĐẶT NGAY TẠI ĐÂY
                _batchUid: it?._batchUid || '',
                fileName: it?.fileName || '',
                // 👇 ĐẶT ĐẾN ĐÂY
                stt: i + 1,
                sbd,
                hoTen,
                lop,
                maDe,
                diem: Number.isFinite(diemNum)
                    ? (Math.round(diemNum * 100) / 100).toString().replace('.', ',')
                    : '-.-',
                hasError: loi.length > 0,
                hasWarning: canhBao.length > 0,
                hasQ: dsPhanHoi.length > 0 || /\?/.test(sbd) || /\?/.test(maDe),
                canhBao,
                lyDo: loi.join(', ')
            });


        }

        window.OMR_BatchAuditRows = rows;
        // 👇 ĐẶT NGAY TẠI ĐÂY
        if (typeof window.ham_26_10_18a_ra_soat_loi_va_lop === 'function') {
            window.ham_26_10_18a_ra_soat_loi_va_lop(rows, items, keySet);
        }
        // 👇 ĐẶT ĐẾN ĐÂY

        window.ham_26_10_18_render_bang_kiem_tra_sbd_made();

        window.ham_26_10_8_sort_lo_theo_sbd({ keepActive: true });


        if (savedIndex >= 0 && savedIndex !== window.OMR_BatchIndex && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
            await window.ham_26_10_7_hien_thi_va_cham_phieu(savedIndex);
        }



        const status = document.getElementById('omr_camera_status');
        if (status) {
            status.innerText = `✅ Đã chấm lại xong ${items.length}/${items.length} phiếu!`;
            status.style.background = '#198754';
        }



    } catch (err) {
        console.error('❌ Lỗi chấm 1 lượt:', err);
        if (body) {
            body.innerHTML = `<div style="padding:12px; color:#dc3545; font-weight:700;">❌ Lỗi chấm 1 lượt: ${err?.message || err}</div>`;
        }
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerText = oldText || '⚡ Chấm 1 lượt';
        }
        if (rows.length === 0 && body && !body.innerHTML) {
            body.innerHTML = `<div style="padding:12px; color:#64748b;">Không có dữ liệu.</div>`;
        }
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

// vài dòng code định vị đang có (ngay sau ham_26_10_10_luu_anh_phieu_da_cham_hien_tai - KHOI-26-QuetOMR_3.js)
// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_26_10_10a_luu_1_anh_goc_co_ten = function () {
    const curItem = window.OMR_BatchItems?.[window.OMR_BatchIndex] || null;
    const origUrl = typeof window.ham_26_10_16_lay_anh_goc_dataurl === 'function'
        ? window.ham_26_10_16_lay_anh_goc_dataurl(curItem)
        : '';
    if (!origUrl) {
        alert('Chưa có ảnh gốc của phiếu đang hiển thị để lưu!');
        return;
    }

    const origName = typeof window.ham_26_10_15_tao_ten_file_anh_goc === 'function'
        ? window.ham_26_10_15_tao_ten_file_anh_goc(curItem)
        : `_Goc_${curItem?.fileName || window.OMR_CurrentImageName || 'phieu_omr'}.jpg`;

    const a = document.createElement('a');
    a.href = origUrl;
    a.download = origName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    const status = document.getElementById('omr_camera_status');
    if (status) {
        status.innerText = `💾 Đã lưu ảnh gốc: ${origName}`;
        status.style.background = '#198754';
    }
};

window.ham_26_10_10b_luu_1_phieu_cham = function () {
    const gradedUrl = typeof window.ham_26_10_3_xuat_anh_da_cham_dataurl === 'function'
        ? window.ham_26_10_3_xuat_anh_da_cham_dataurl()
        : '';
    if (!gradedUrl) {
        alert('Chưa có ảnh phiếu đã chấm để lưu!');
        return;
    }

    const curItem = window.OMR_BatchItems?.[window.OMR_BatchIndex] || null;
    const gradedName = typeof window.ham_26_10_2_tao_ten_file_phieu === 'function'
        ? window.ham_26_10_2_tao_ten_file_phieu(curItem)
        : `${curItem?.baseName || window.OMR_CurrentImageName || 'phieu_omr'}_cham.jpg`;

    const a = document.createElement('a');
    a.href = gradedUrl;
    a.download = gradedName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    const status = document.getElementById('omr_camera_status');
    if (status) {
        status.innerText = `💾 Đã lưu phiếu chấm: ${gradedName}`;
        status.style.background = '#198754';
    }
};
// 👇 ĐẶT ĐẾN ĐÂY


window.ham_26_10_11_tai_tat_ca_anh_da_cham = async function (btnEl = null) {
    const status = document.getElementById('omr_camera_status');
    const panel = document.getElementById('omr_sbd_made_check_panel');
    const btn = btnEl || document.getElementById('btn_luu_ket_qua') || document.querySelector('button[onclick*="ham_26_10_11_tai_tat_ca_anh_da_cham"]');
    const oldBtnText = btn ? btn.innerText : '';
    const oldBtnDisabled = btn ? btn.disabled : false;
    const oldBtnOpacity = btn ? btn.style.opacity : '';

    const setBtnProgress = (text) => {
        if (!btn) return;
        btn.disabled = true;
        btn.style.opacity = '0.85';
        btn.innerText = text;
    };

    const filesToSave = [];
    const usedFileNames = new Set();
    const keys = Array.isArray(window.OMR_CurrentKeys) ? window.OMR_CurrentKeys : [];
    const keySet = new Set(keys.map(k => String(k.ma_de || '').trim()).filter(Boolean));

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

    const taoDongThongKe = (it, idx) => {
        const isCurrent = (idx === window.OMR_BatchIndex);
        const sbd = String((isCurrent ? document.getElementById('kq_sbd')?.value : null) ?? it.sbd ?? '').trim();
        const maDe = String((isCurrent ? document.getElementById('kq_made')?.value : null) ?? it.maDe ?? '').trim();

        const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
            ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
            : { hoTen: '', lop: '', matched: false };

        const hoTen = String(infoHs.hoTen || it.hoTen || '').trim();
        const lop = String(infoHs.lop || it.lop || '').trim();
        const matched = Boolean(infoHs.matched && hoTen);

        const diemRaw = isCurrent ? (document.getElementById('kq_tong_diem')?.innerText || '').trim() : '';
        const diemNum = (it.graded && Number.isFinite(Number(it.tongDiem)))
            ? Number(it.tongDiem)
            : (diemRaw && diemRaw !== '-.-' ? parseFloat(diemRaw.replace(',', '.')) : NaN);

        it.sbd = sbd;
        it.maDe = maDe;
        it.hoTen = hoTen;
        it.lop = lop;
        if (Number.isFinite(diemNum)) it.tongDiem = diemNum;

        const loi = [];
        if (!sbd || /[?!]/.test(sbd)) loi.push('Lỗi SBD');
        else if (!matched) loi.push('Chưa khớp HS');
        if (!maDe || /[?!]/.test(maDe)) loi.push('Lỗi Mã đề');
        else if (keySet.size > 0 && !keySet.has(maDe)) loi.push('Sai key');
        if (!Number.isFinite(diemNum)) loi.push('Chưa có điểm');

        return {
            index: idx,
            stt: idx + 1,
            sbd,
            hoTen,
            lop,
            maDe,
            diem: Number.isFinite(diemNum)
                ? (Math.round(diemNum * 100) / 100).toString().replace('.', ',')
                : '-.-',
            hasError: loi.length > 0,
            lyDo: loi.join(', ')
        };
    };

    const choVeXongVaXuatAnh = async (item) => {
        // 👇 ĐẶT NGAY TẠI ĐÂY
        if (cheDoCham === 'reuse' && item?.graded && item?.gradedImageDataUrl) {
            return item.gradedImageDataUrl;
        }
        // 👇 ĐẶT ĐẾN ĐÂY

        if (typeof window.ham_26_6_cham_diem === 'function') {
            window.ham_26_6_cham_diem({ silentNoKey: true });
        }

        // 👇 ĐẶT NGAY TẠI ĐÂY
        const waitFrameOrTimer = (ms = 50) => new Promise((resolve) => {
            if (document.hidden) {
                setTimeout(resolve, ms);
            } else {
                requestAnimationFrame(() => resolve());
            }
        });
        for (let t = 0; t < 20; t++) {
            await waitFrameOrTimer(60);
            const detailBox = document.getElementById('kq_chi_tiet_cham');
            if (detailBox && detailBox.innerText.trim()) break;
            await new Promise(r => setTimeout(r, 50));
        }

        await waitFrameOrTimer(60);
        // 👇 ĐẶT ĐẾN ĐÂY

        // for (let t = 0; t < 20; t++) {
        //     await new Promise(r => requestAnimationFrame(r));
        //     const detailBox = document.getElementById('kq_chi_tiet_cham');
        //     if (detailBox && detailBox.innerText.trim()) break;
        //     await new Promise(r => setTimeout(r, 50));
        // }

        // await new Promise(r => requestAnimationFrame(r));

        const detailBox = document.getElementById('kq_chi_tiet_cham');
        if (item && detailBox && detailBox.innerText.trim()) {
            item.chiTietText = detailBox.innerText.trim();
        }

        const freshUrl = typeof window.ham_26_10_3_xuat_anh_da_cham_dataurl === 'function'
            ? window.ham_26_10_3_xuat_anh_da_cham_dataurl()
            : '';
        if (freshUrl && item) {
            item.gradedImageDataUrl = freshUrl;
        }
        return freshUrl || item?.gradedImageDataUrl || '';
    };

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

    const savedIdx = window.OMR_BatchIndex;
    const auditRows = [];

    try {
        if (window.OMR_BatchItems && window.OMR_BatchItems.length > 0) {
            const totalItems = window.OMR_BatchItems.length;
            for (let i = 0; i < totalItems; i++) {
                const it = window.OMR_BatchItems[i];
                const progText = `⏳ Đang chấm & xuất ${i + 1}/${totalItems}...`;
                setBtnProgress(progText);
                if (status) {
                    status.innerText = progText;
                }

                if (window.OMR_BatchIndex !== i && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                    await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
                }

                const gradedUrl = await choVeXongVaXuatAnh(it);
                if (gradedUrl) {
                    pushUniqueFile(window.ham_26_10_2_tao_ten_file_phieu(it, usedFileNames), gradedUrl);
                }

                const origUrl = window.ham_26_10_16_lay_anh_goc_dataurl(it);
                if (origUrl) {
                    pushUniqueFile(window.ham_26_10_15_tao_ten_file_anh_goc(it, usedFileNames), origUrl);
                }

                auditRows.push(taoDongThongKe(it, i));
            }

            if (savedIdx >= 0 && savedIdx !== window.OMR_BatchIndex && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                await window.ham_26_10_7_hien_thi_va_cham_phieu(savedIdx);
            }
        } else {
            const curItem = window.OMR_BatchItems?.[window.OMR_BatchIndex] || null;
            setBtnProgress('⏳ Đang chấm & xuất 1/1...');
            const gradedUrl = await choVeXongVaXuatAnh(curItem);
            if (!gradedUrl) {
                alert('Chưa có ảnh phiếu đã chấm để lưu!');
                return;
            }
            pushUniqueFile(window.ham_26_10_2_tao_ten_file_phieu(curItem, usedFileNames), gradedUrl);
            const origUrl = window.ham_26_10_16_lay_anh_goc_dataurl(curItem);
            if (origUrl) {
                pushUniqueFile(window.ham_26_10_15_tao_ten_file_anh_goc(curItem, usedFileNames), origUrl);
            }
            auditRows.push(taoDongThongKe(curItem || {}, 0));
        }

        window.OMR_BatchAuditRows = auditRows;
        if (panel) panel.style.display = 'block';
        if (typeof window.ham_26_10_18_render_bang_kiem_tra_sbd_made === 'function') {
            window.ham_26_10_18_render_bang_kiem_tra_sbd_made();
        }

        if (filesToSave.length === 0) {
            alert('Không có ảnh nào để lưu!');
            return;
        }

        const totalFiles = filesToSave.length;
        let chonThuMuc = false;
        const hoTroChonThuMuc = typeof window.showDirectoryPicker === 'function';

        if (hoTroChonThuMuc) {
            if (typeof Swal !== 'undefined') {
                const ask = await Swal.fire({
                    title: '📁 Chọn vị trí lưu ảnh chấm',
                    html: `Đã chuẩn bị <b>${totalFiles}</b> file (ảnh chấm + ảnh gốc). Bạn muốn lưu ở đâu?`,
                    icon: 'question',
                    showCancelButton: true,
                    showDenyButton: true,
                    confirmButtonText: '📂 Chọn thư mục lưu',
                    denyButtonText: '⬇️ Tải về Downloads',
                    cancelButtonText: 'Hủy',
                    confirmButtonColor: '#198754',
                    denyButtonColor: '#0284c7'
                });
                if (ask.isDismissed) return;
                chonThuMuc = ask.isConfirmed;
            } else {
                chonThuMuc = confirm(`Lưu ${totalFiles} file vào thư mục tự chọn?\nOK = Chọn thư mục | Cancel = Tải về Downloads`);
            }
        }

        if (chonThuMuc && hoTroChonThuMuc) {
            try {
                const targetDirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });

                for (let i = 0; i < totalFiles; i++) {
                    const { fileName, dataUrl } = filesToSave[i];
                    const msg = `⏳ Đang tải file ${i + 1}/${totalFiles} lên drive...`;
                    setBtnProgress(msg);
                    if (status) status.innerText = msg;

                    const fileHandle = await targetDirHandle.getFileHandle(fileName, { create: true });
                    const writable = await fileHandle.createWritable();
                    await writable.write(dataUrlToBlob(dataUrl));
                    await writable.close();
                }

                if (status) {
                    status.innerText = `✅ Đã lưu ${totalFiles} file vào "${targetDirHandle.name}"`;
                    status.style.background = '#198754';
                }
                alert(`Đã lưu ${totalFiles} file vào thư mục "${targetDirHandle.name}".`);
                return;
            } catch (err) {
                if (err && err.name === 'AbortError') return;
            }
        }

        for (let i = 0; i < totalFiles; i++) {
            const { fileName, dataUrl } = filesToSave[i];
            const msg = `⏳ Đang tải file ${i + 1}/${totalFiles} lên drive...`;
            setBtnProgress(msg);
            if (status) status.innerText = msg;

            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            await new Promise(r => setTimeout(r, 200));
        }

        if (status) {
            status.innerText = `💾 Đã tải ${totalFiles} file xuống máy`;
            status.style.background = '#198754';
        }
    } finally {
        if (btn) {
            btn.disabled = oldBtnDisabled;
            btn.style.opacity = oldBtnOpacity || '1';
            btn.innerText = oldBtnText || '🗂️ Tải tất cả ảnh chấm';
        }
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



window.ham_26_10_15_tao_ten_file_anh_goc = function (item, usedNames = null) {
    const cleanPart = (str, fallback = '') => {
        const val = String(str ?? '')
            .trim()
            .replace(/[\\/:*?"<>|]+/g, '')
            .replace(/\s+/g, ' ');
        return val || fallback;
    };

    const sbdRaw = String(item?.sbd ?? document.getElementById('kq_sbd')?.value ?? '').trim();
    const sbd = cleanPart(sbdRaw, 'Không SBD');

    const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
        ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbdRaw)
        : { hoTen: '', lop: '', matched: false };

    const hoTenRaw = String(item?.hoTen ?? infoHs.hoTen ?? '').trim();
    const matchedHs = Boolean(sbdRaw && !/[?!]/.test(sbdRaw) && hoTenRaw && (infoHs.matched || item?.hoTen));
    const hoTen = cleanPart(hoTenRaw, 'Không Tên');
    const lop = cleanPart(item?.lop ?? infoHs.lop ?? '', 'Không Lớp');
    const maDe = cleanPart(item?.maDe ?? document.getElementById('kq_made')?.value ?? '', 'Không Mã Đề');

    const rawFileGoc = String(
        item?.baseName ||
        item?.fileName ||
        window.OMR_CurrentImageName ||
        'phieu_omr'
    ).trim().replace(/\.[^/.]+$/, '');
    const tenFileGoc = cleanPart(rawFileGoc, 'phieu_omr');
    const timelineCham = window.ham_26_10_tao_timeline_cham_omr(item);

    const baseName = matchedHs
        ? `_Goc-${sbd}-${hoTen}-${lop}-${maDe}-${timelineCham}`
        : `_Goc-${tenFileGoc}-${sbd}-Không Tên-${maDe}`;

    const ext = '.jpg';
    window.OMR_UsedOrigFileNames = window.OMR_UsedOrigFileNames || new Set();
    const registry = usedNames instanceof Set ? usedNames : window.OMR_UsedOrigFileNames;

    let candidate = `${baseName}${ext}`;
    if (!registry.has(candidate.toLowerCase())) {
        registry.add(candidate.toLowerCase());
        return candidate;
    }

    let counter = 2;
    while (true) {
        const nextName = `${baseName}_${String(counter).padStart(2, '0')}${ext}`;
        if (!registry.has(nextName.toLowerCase())) {
            registry.add(nextName.toLowerCase());
            return nextName;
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

window.ham_26_10_set_tien_trinh_nut = function (btn, text, disabled = true) {
    const el = typeof btn === 'string' ? document.getElementById(btn) : btn;
    if (!el) return;
    if (el.dataset.origText == null) {
        el.dataset.origText = el.innerText;
    }
    el.disabled = Boolean(disabled);
    el.style.opacity = disabled ? '0.8' : '1';
    el.innerText = text;
};

window.ham_26_10_reset_nut = function (btn, fallbackText = '') {
    const el = typeof btn === 'string' ? document.getElementById(btn) : btn;
    if (!el) return;
    el.disabled = false;
    el.style.opacity = '1';
    el.innerText = fallbackText || el.dataset.origText || el.innerText;
    delete el.dataset.origText;
};

window.OMR_SbdMadeAuditRows = [];

window.ham_26_10_17_kiem_tra_sbd_made_tat_ca = async function (btnEl = null, forceRescan = false) {
    const panel = document.getElementById('omr_sbd_made_check_panel');
    const body = document.getElementById('omr_sbd_made_check_body');
    const summary = document.getElementById('omr_sbd_made_check_summary');
    if (panel) panel.style.display = 'block';

    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const keys = Array.isArray(window.OMR_CurrentKeys) ? window.OMR_CurrentKeys : [];
    const keySet = new Set(keys.map(k => String(k.ma_de || '').trim()).filter(Boolean));

    const danhGiaDong = (sbd, maDe, hoTen, matched) => {
        const sbdClean = String(sbd || '').trim();
        const madeClean = String(maDe || '').trim();
        const loi = [];

        if (!sbdClean || /[?!]/.test(sbdClean)) loi.push('Lỗi SBD');
        else if (!matched || !hoTen) loi.push('Chưa khớp HS');

        if (!madeClean || /[?!]/.test(madeClean)) loi.push('Lỗi Mã đề');
        else if (keySet.size > 0 && !keySet.has(madeClean)) loi.push('Sai key');

        return {
            hasError: loi.length > 0,
            lyDo: loi.join(', ')
        };
    };

    // Trường hợp chỉ có 1 phiếu lẻ đang mở (chưa dùng Chọn nhiều ảnh)
    if (items.length === 0) {
        const imgEl = document.getElementById('omr_static_image');
        if (!imgEl || !imgEl.naturalWidth) {
            if (body) body.innerHTML = `<div style="padding:14px; color:#dc3545; font-weight:700;">Chưa có phiếu nào để kiểm tra.</div>`;
            return;
        }
        const sbd = (document.getElementById('kq_sbd')?.value || '').trim();
        const maDe = (document.getElementById('kq_made')?.value || '').trim();
        const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
            ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
            : { hoTen: '', matched: false };
        const check = danhGiaDong(sbd, maDe, infoHs.hoTen, infoHs.matched);

        window.OMR_SbdMadeAuditRows = [{
            index: -1,
            fileName: window.OMR_CurrentImageName || 'phieu_le.jpg',
            sbd,
            hoTen: infoHs.hoTen || '',
            maDe,
            ...check
        }];
        window.ham_26_10_18_render_bang_kiem_tra_sbd_made();
        return;
    }

    const oldText = btnEl ? btnEl.innerText : '';
    const savedIndex = window.OMR_BatchIndex;

    if (btnEl) {
        btnEl.disabled = true;
        btnEl.innerText = '⏳ Đang quét SBD/Mã đề...';
    }

    try {
        const rows = [];
        for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (summary) {
                summary.innerText = `⏳ Đang kiểm tra phiếu ${i + 1} / ${items.length}...`;
            }

            const canReuse = !forceRescan && it.graded && (it.sbd || it.maDe);
            if (!canReuse && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
                await new Promise(r => setTimeout(r, 140));
            }

            const sbd = String(
                (i === window.OMR_BatchIndex ? document.getElementById('kq_sbd')?.value : null)
                ?? it.sbd
                ?? ''
            ).trim();
            const maDe = String(
                (i === window.OMR_BatchIndex ? document.getElementById('kq_made')?.value : null)
                ?? it.maDe
                ?? ''
            ).trim();

            const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
                ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
                : { hoTen: '', matched: false };

            const hoTen = infoHs.hoTen || it.hoTen || '';
            const matched = Boolean(infoHs.matched && hoTen);

            it.sbd = sbd;
            it.maDe = maDe;
            it.hoTen = hoTen;

            const check = danhGiaDong(sbd, maDe, hoTen, matched);
            rows.push({
                index: i,
                fileName: it.fileName || `Phieu_${i + 1}`,
                sbd,
                hoTen,
                maDe,
                ...check
            });
        }

        window.OMR_SbdMadeAuditRows = rows;
        window.ham_26_10_18_render_bang_kiem_tra_sbd_made();

        if (savedIndex >= 0 && savedIndex !== window.OMR_BatchIndex && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
            await window.ham_26_10_7_hien_thi_va_cham_phieu(savedIndex);
        }
    } finally {
        if (btnEl) {
            btnEl.disabled = false;
            btnEl.innerText = oldText || '🔎 Kiểm tra SBD & Mã đề';
        }
    }
};


window.OMR_BatchAuditSort = window.OMR_BatchAuditSort || { key: 'stt', dir: 'asc' };

window.ham_26_10_18b_sap_xep_bang_kiem_tra = function (key) {
    const cur = window.OMR_BatchAuditSort || { key: 'stt', dir: 'asc' };
    const nextDir = (cur.key === key && cur.dir === 'asc') ? 'desc' : 'asc';
    window.OMR_BatchAuditSort = { key, dir: nextDir };
    window.ham_26_10_18_render_bang_kiem_tra_sbd_made();
};

// 👇 ĐẶT NGAY TẠI ĐÂY
window.OMR_BatchAuditClassFilter = window.OMR_BatchAuditClassFilter || 'ALL';

window.ham_26_10_18c_chon_loc_lop_audit = function (lopKey) {
    window.OMR_BatchAuditClassFilter = lopKey || 'ALL';
    if (typeof window.ham_26_10_18_render_bang_kiem_tra_sbd_made === 'function') {
        window.ham_26_10_18_render_bang_kiem_tra_sbd_made();
    }
};
// 👇 ĐẶT ĐẾN ĐÂY


// 👇 ĐẶT NGAY TẠI ĐÂY
window.OMR_ClassMissingWarnings = [];

window.ham_26_10_18a_ra_soat_loi_va_lop = function (rows = [], items = [], keySet = null) {
    const listRows = Array.isArray(rows) ? rows : [];
    const task = window.OMR_CurrentTask || {};
    const validKeys = keySet instanceof Set
        ? keySet
        : new Set((window.OMR_CurrentKeys || []).map(k => String(k.ma_de || '').trim()).filter(Boolean));

    const normSbd = (s) => String(s || '').trim().replace(/^0+/, '');

    // Đếm tần suất SBD hợp lệ (không rỗng, không chứa ?/!) để bắt trùng
    const sbdCountMap = new Map();
    const daNopNormSet = new Set();

    listRows.forEach((r) => {
        const sbd = String(r.sbd || '').trim();
        if (!sbd || /[?!]/.test(sbd)) return;
        const k = normSbd(sbd) || sbd;
        sbdCountMap.set(k, (sbdCountMap.get(k) || 0) + 1);
        daNopNormSet.add(k);
    });


    // 👇 ĐẶT NGAY TẠI ĐÂY: thống kê số phiếu trùng SBD theo từng lớp (chuẩn hóa tên lớp)
    const dupCountByClass = new Map();
    let dupUnknownCount = 0;
    // 👇 ĐẶT ĐẾN ĐÂY



    // Rà soát từng phiếu đã quét: Mã đề không có thực, SBD không có thực, SBD trùng
    listRows.forEach((r) => {
        const sbd = String(r.sbd || '').trim();
        const maDe = String(r.maDe || '').trim();
        const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
            ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
            : { matched: false, hoTen: '', lop: '' };

        const loi = [];
        const sbdHopLe = Boolean(sbd && !/[?!]/.test(sbd));
        const maDeHopLe = Boolean(maDe && !/[?!]/.test(maDe));



        // 👇 ĐẶT NGAY TẠI ĐÂY
        let isDupSbd = false;
        // 👇 ĐẶT ĐẾN ĐÂY

        if (!sbdHopLe) {
            loi.push('SBD không có thực');
        } else if (!infoHs.matched) {
            loi.push(`SBD không có thực (${sbd})`);
        }

        if (!maDeHopLe) {
            loi.push('Mã đề không có thực');
        } else if (validKeys.size > 0 && !validKeys.has(maDe)) {
            loi.push(`Mã đề không có thực (${maDe})`);
        }

        if (sbdHopLe) {
            const k = normSbd(sbd) || sbd;
            if ((sbdCountMap.get(k) || 0) > 1) {


                // 👇 ĐẶT NGAY TẠI ĐÂY
                isDupSbd = true;
                const lopKey = String(r.lop || infoHs.lop || '').trim();
                if (lopKey) dupCountByClass.set(lopKey, (dupCountByClass.get(lopKey) || 0) + 1);
                else dupUnknownCount++;
                // 👇 ĐẶT ĐẾN ĐÂY


                loi.push(`SBD bị trùng (${sbd})`);
            }
        }

        r.canhBao = loi;
        r.lyDo = loi.join(', ');
        r.hasError = loi.length > 0;
        r.hasWarning = loi.length > 0;
        r.hasQ = /[?!]/.test(sbd) || /[?!]/.test(maDe);

        // 👇 ĐẶT NGAY TẠI ĐÂY
        r.isDupSbd = isDupSbd;
        r.trangThai = isDupSbd ? 'Trùng SBD' : 'Có bài';
        // 👇 ĐẶT ĐẾN ĐÂY

        r.isMissing = false;
    });

    // Thống kê từng lớp theo danh_sach_lop giao bài & thêm dòng HS chưa nộp vào bảng
    const dsLopGiao = Array.isArray(task.danh_sach_lop)
        ? task.danh_sach_lop.filter(m => m && m !== 'VANG_LAI')
        : [];

    const mapTenLop = new Map();
    if (Array.isArray(window.tempDsLop)) {
        window.tempDsLop.forEach((l) => {
            const ma = String(l.ma_lop || l.ma || l.id || '').trim();
            if (ma) mapTenLop.set(ma, String(l.ten_lop || l.ten || ma).trim());
        });
    }

    const dsHsNguon = Array.isArray(task.danh_sach_hoc_sinh) && task.danh_sach_hoc_sinh.length > 0
        ? task.danh_sach_hoc_sinh
        : (Array.isArray(window.OMR_StudentList) ? window.OMR_StudentList : []);

    // 👇 ĐẶT NGAY TẠI ĐÂY: fallback lấy lớp từ danh sách HS nếu nhiệm vụ thiếu danh_sach_lop
    const dsLopHieuLuc = dsLopGiao.length > 0
        ? dsLopGiao
        : [...new Set(dsHsNguon.map(hs => String(hs?.ma_lop || hs?.lop || '').trim()).filter(Boolean))];
    // 👇 ĐẶT ĐẾN ĐÂY


    const classWarnings = [];
    const seenMissingNorm = new Set();
    let nextStt = listRows.length + 1;

    dsLopGiao.forEach((maLop) => {
        const tenLop = mapTenLop.get(maLop) || maLop;
        const hsLop = dsHsNguon.filter((hs) => {
            const maHsLop = String(hs?.ma_lop || '').trim();
            const tenHsLop = String(hs?.lop || '').trim();
            return maHsLop === maLop || tenHsLop === tenLop || tenHsLop === maLop;
        });

        const chuaNopHs = hsLop.filter((hs) => {
            const maSbd = String(hs?.sbd || '').trim();
            if (!maSbd) return false;
            const k = normSbd(maSbd) || maSbd;
            return !daNopNormSet.has(k);
        });

        const tongHs = hsLop.length;
        const soChuaNop = chuaNopHs.length;
        const soCoBai = Math.max(0, tongHs - soChuaNop);

        classWarnings.push({
            maLop,
            tenLop,
            tongHs,
            soCoBai,
            soChuaNop,
            // 👇 ĐẶT NGAY TẠI ĐÂY
            soTrungSbd: dupCountByClass.get(tenLop) || 0
            // 👇 ĐẶT ĐẾN ĐÂY
        });

        chuaNopHs.forEach((hs) => {
            const sbd = String(hs?.sbd || '').trim();
            const k = normSbd(sbd) || sbd;
            if (seenMissingNorm.has(k)) return;
            seenMissingNorm.add(k);

            listRows.push({
                index: -1,
                _batchUid: '',
                fileName: '',
                stt: nextStt++,
                sbd,
                hoTen: String(hs?.ho_ten || hs?.ten || '').trim(),
                lop: tenLop,
                maDe: '---',
                diem: '-.-',
                trangThai: 'Không có bài',
                isMissing: true,
                hasError: false,
                hasWarning: false,
                hasQ: false,
                canhBao: [],
                lyDo: ''
            });
        });
    });

    window.OMR_ClassMissingWarnings = classWarnings;
    window.OMR_BatchAuditRows = listRows;
    return { rows: listRows, classWarnings };
};
// 👇 ĐẶT ĐẾN ĐÂY


// window.ham_26_10_18_render_bang_kiem_tra_sbd_made = function () {
//     const summary = document.getElementById('omr_sbd_made_check_summary');
//     const body = document.getElementById('omr_sbd_made_check_body');
//     if (!body) return;

//     const escapeHtml = (str) => String(str ?? '')
//         .replace(/&/g, '&amp;')
//         .replace(/</g, '&lt;')
//         .replace(/>/g, '&gt;')
//         .replace(/"/g, '&quot;');

//     const rawRows = Array.isArray(window.OMR_BatchAuditRows) ? window.OMR_BatchAuditRows : [];
//     const scannedRows = rawRows.filter(r => !r.isMissing);
//     const classWarnings = Array.isArray(window.OMR_ClassMissingWarnings) ? window.OMR_ClassMissingWarnings : [];

//     // Gom danh sách phiếu trùng SBD & hỗ trợ chip lọc nhanh theo lớp
//     const dupRows = scannedRows.filter(r => Boolean(r.isDupSbd || /trùng sbd/i.test(String(r.lyDo || ''))));
//     const filterBar = document.getElementById('omr_sbd_made_class_filter_bar');
//     const normLop = (s) => String(s || '').trim();
//     const knownClasses = new Set(classWarnings.map(cw => normLop(cw.tenLop)).filter(Boolean));
//     const unknownClassRows = scannedRows.filter(r => !normLop(r.lop) || (knownClasses.size > 0 && !knownClasses.has(normLop(r.lop))));

//     let activeFilter = window.OMR_BatchAuditClassFilter || 'ALL';
//     if (
//         activeFilter !== 'ALL' &&
//         activeFilter !== '__UNKNOWN__' &&
//         activeFilter !== '__DUP_SBD__' &&
//         !knownClasses.has(activeFilter)
//     ) {
//         activeFilter = 'ALL';
//         window.OMR_BatchAuditClassFilter = 'ALL';
//     }

//     if (filterBar) {
//         const chips = [
//             { key: 'ALL', label: `Tất cả (${scannedRows.length})` },
//             ...classWarnings.map(cw => ({
//                 key: normLop(cw.tenLop),
//                 label: `🏫 ${normLop(cw.tenLop)} (${cw.soCoBai}/${cw.tongHs})`
//             }))
//         ];
//         if (dupRows.length > 0) {
//             chips.push({ key: '__DUP_SBD__', label: `🔁 Trùng SBD (${dupRows.length})` });
//         }
//         if (unknownClassRows.length > 0) {
//             chips.push({ key: '__UNKNOWN__', label: `⚠️ Chưa rõ lớp (${unknownClassRows.length})` });
//         }

//         if (chips.length > 1) {
//             filterBar.style.display = 'flex';
//             filterBar.innerHTML = chips.map((ch) => {
//                 const isActive = ch.key === activeFilter;
//                 const encodedKey = encodeURIComponent(ch.key);
//                 return `
//                     <button type="button"
//                         onclick="window.ham_26_10_18c_chon_loc_lop_audit(decodeURIComponent('${encodedKey}'))"
//                         style="padding:3px 9px; border-radius:999px; font-size:11px; font-weight:800; cursor:pointer; border:1px solid ${isActive ? '#0f766e' : '#94a3b8'}; background:${isActive ? '#0f766e' : '#ffffff'}; color:${isActive ? '#ffffff' : '#0f172a'};">
//                         ${escapeHtml(ch.label)}
//                     </button>
//                 `;
//             }).join('');
//         } else {
//             filterBar.style.display = 'none';
//             filterBar.innerHTML = '';
//         }
//     }

//     const filteredClassWarnings = activeFilter === 'ALL'
//         ? classWarnings
//         : ((activeFilter === '__UNKNOWN__' || activeFilter === '__DUP_SBD__')
//             ? []
//             : classWarnings.filter(cw => normLop(cw.tenLop) === activeFilter));

//     const scopedRawRows = activeFilter === 'ALL'
//         ? rawRows
//         : (activeFilter === '__DUP_SBD__'
//             ? dupRows
//             : (activeFilter === '__UNKNOWN__'
//                 ? unknownClassRows
//                 : rawRows.filter(r => normLop(r.lop) === activeFilter)));

//     const getWarningText = (r) => {
//         if (Array.isArray(r.canhBao) && r.canhBao.length > 0) {
//             return r.canhBao.join(' | ');
//         }
//         return String(r.lyDo || '').trim();
//     };

//     const scopedScannedRows = scopedRawRows.filter(r => !r.isMissing);
//     const errRows = scopedScannedRows.filter(r => r.hasError || r.hasWarning || Boolean(getWarningText(r)));
//     const qCount = errRows.filter(r => r.hasQ || /\?/.test(getWarningText(r))).length;
//     const sbdErrCount = errRows.filter(r => /sbd/i.test(getWarningText(r))).length;
//     const maDeErrCount = errRows.filter(r => /(mã đề|ma de|sai key)/i.test(getWarningText(r))).length;

//     if (summary) {
//         const parts = [`📊 Kết quả chấm 1 lượt: ${scopedScannedRows.length} phiếu`, `Cần rà: ${errRows.length}`];
//         if (qCount > 0) parts.push(`❓ Có ?: ${qCount}`);
//         if (sbdErrCount > 0) parts.push(`🆔 SBD: ${sbdErrCount}`);
//         if (dupRows.length > 0) parts.push(`🔁 Trùng SBD: ${dupRows.length}`);
//         if (maDeErrCount > 0) parts.push(`🔑 Mã đề: ${maDeErrCount}`);
//         summary.innerHTML = parts.join(' &nbsp;|&nbsp; ');
//     }

//     const classStatsRowHtml = filteredClassWarnings.length > 0
//         ? `
//             <tr style="background:#fffbeb; border-bottom:2px solid #fde68a;">
//                 <td colspan="9" style="padding:7px 10px; font-size:12px; line-height:1.55;">
//                     ${filteredClassWarnings.map((cw) => {
//             const dupNote = (cw.soTrungSbd || 0) > 0
//                 ? ` · <span style="color:#b91c1c; font-weight:800;">Trùng SBD: ${cw.soTrungSbd} phiếu</span>`
//                 : '';
//             return `<div>Lớp 🏫 <b>${escapeHtml(cw.tenLop)}</b> : Có bài ${cw.soCoBai}/${cw.tongHs}; Không có bài: ${cw.soChuaNop}/${cw.tongHs}${dupNote}</div>`;
//         }).join('')}
//                 </td>
//             </tr>
//         `
//         : '';

//     if (scopedRawRows.length === 0) {
//         body.innerHTML = `
//             <table style="width:100%; border-collapse:collapse; font-size:13px;">
//                 <tbody>${classStatsRowHtml}<tr><td style="padding:12px; color:#64748b;">Chưa có dữ liệu.</td></tr></tbody>
//             </table>
//         `;
//         return;
//     }

//     const sortCfg = window.OMR_BatchAuditSort || { key: 'stt', dir: 'asc' };
//     const dirMul = sortCfg.dir === 'desc' ? -1 : 1;

//     const parseNum = (v) => {
//         const s = String(v ?? '').trim().replace(',', '.');
//         if (!s || s === '-.-' || /[?!]/.test(s)) return null;
//         const n = Number(s);
//         return Number.isFinite(n) ? n : null;
//     };

//     const rows = [...scopedRawRows].sort((a, b) => {
//         let cmp = 0;
//         switch (sortCfg.key) {
//             case 'stt':
//                 cmp = (Number(a.stt) || 0) - (Number(b.stt) || 0);
//                 break;
//             case 'diem': {
//                 const na = parseNum(a.diem);
//                 const nb = parseNum(b.diem);
//                 if (na === null && nb === null) cmp = 0;
//                 else if (na === null) return 1;
//                 else if (nb === null) return -1;
//                 else cmp = na - nb;
//                 break;
//             }
//             case 'trangThai': {
//                 const sa = String(a.trangThai || (a.isMissing ? 'Không có bài' : (a.isDupSbd ? 'Trùng SBD' : 'Có bài'))).trim();
//                 const sb = String(b.trangThai || (b.isMissing ? 'Không có bài' : (b.isDupSbd ? 'Trùng SBD' : 'Có bài'))).trim();
//                 cmp = sa.localeCompare(sb, 'vi', { sensitivity: 'base' });
//                 break;
//             }
//             case 'canhBao': {
//                 const wa = getWarningText(a);
//                 const wb = getWarningText(b);
//                 if (!wa && !wb) cmp = 0;
//                 else if (!wa) return 1;
//                 else if (!wb) return -1;
//                 else cmp = wa.localeCompare(wb, 'vi', { sensitivity: 'base' });
//                 break;
//             }
//             case 'sbd':
//             case 'maDe': {
//                 const sa = String(a[sortCfg.key] ?? '').trim();
//                 const sb = String(b[sortCfg.key] ?? '').trim();
//                 const errA = !sa || /[?!]/.test(sa);
//                 const errB = !sb || /[?!]/.test(sb);
//                 if (errA && errB) cmp = 0;
//                 else if (errA) return 1;
//                 else if (errB) return -1;
//                 else cmp = sa.localeCompare(sb, 'vi', { numeric: true, sensitivity: 'base' });
//                 break;
//             }
//             case 'hoTen':
//             case 'lop': {
//                 const sa = String(a[sortCfg.key] ?? '').trim();
//                 const sb = String(b[sortCfg.key] ?? '').trim();
//                 if (!sa && !sb) cmp = 0;
//                 else if (!sa) return 1;
//                 else if (!sb) return -1;
//                 else cmp = sa.localeCompare(sb, 'vi', { sensitivity: 'base' });
//                 break;
//             }
//             default:
//                 cmp = (Number(a.stt) || 0) - (Number(b.stt) || 0);
//         }

//         if (cmp === 0) cmp = (Number(a.stt) || 0) - (Number(b.stt) || 0);
//         return cmp * dirMul;
//     });

//     const renderSortTh = (key, label, width, align = 'center') => {
//         const active = sortCfg.key === key;
//         const icon = active ? (sortCfg.dir === 'asc' ? '▲' : '▼') : '⇅';
//         const color = active ? '#0f766e' : '#334155';
//         const justify = align === 'left' ? 'flex-start' : 'center';
//         return `
//             <th style="padding:4px; ${width ? `width:${width};` : ''} text-align:${align};">
//                 <button type="button" onclick="window.ham_26_10_18b_sap_xep_bang_kiem_tra('${key}')"
//                     title="Sắp xếp theo ${label}"
//                     style="width:100%; display:flex; align-items:center; justify-content:${justify}; gap:4px; padding:4px 6px; background:${active ? '#ccfbf1' : 'transparent'}; color:${color}; border:none; border-radius:4px; font-weight:800; font-size:12px; cursor:pointer;">
//                     <span>${label}</span>
//                     <span style="font-size:10px; opacity:${active ? '1' : '0.55'};">${icon}</span>
//                 </button>
//             </th>
//         `;
//     };

//     const trHtml = rows.map((r) => {
//         if (r.isMissing) {
//             return `
//                 <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0; border-left:4px solid #94a3b8;">
//                     <td style="padding:7px 8px; text-align:center; font-weight:800; color:#64748b;">${r.stt}</td>
//                     <td style="padding:7px 8px; text-align:center; font-weight:700; color:#334155;">${escapeHtml(r.sbd || '---')}</td>
//                     <td style="padding:7px 8px; color:#334155;">${escapeHtml(r.hoTen || 'Chưa rõ tên')}</td>
//                     <td style="padding:7px 8px; text-align:center;">${escapeHtml(r.lop || '---')}</td>
//                     <td style="padding:7px 8px; text-align:center; color:#94a3b8;">---</td>
//                     <td style="padding:7px 8px; text-align:center; color:#94a3b8;">-.-</td>
//                     <td style="padding:7px 8px; text-align:center;"><span style="padding:2px 7px; border-radius:4px; background:#e2e8f0; color:#475569; font-size:11px; font-weight:800;">Không có bài</span></td>
//                     <td style="padding:7px 8px; color:#64748b; font-size:11px;">Chưa nộp</td>
//                     <td style="padding:7px 8px; text-align:center; color:#94a3b8;">—</td>
//                 </tr>
//             `;
//         }

//         const warnText = getWarningText(r);
//         const hasErr = Boolean(r.hasError || r.hasWarning || warnText);

//         const sbdErr = !r.sbd || /[?!]/.test(r.sbd) || /sbd/i.test(warnText);
//         const maDeErr = !r.maDe || /[?!]/.test(r.maDe) || /(mã đề|ma de|sai key)/i.test(warnText);
//         const hasQuestionMark = Boolean(r.hasQ || /\?/.test(warnText));

//         const bg = hasErr ? (hasQuestionMark ? '#fffbeb' : '#fef2f2') : '#ffffff';
//         const borderLeft = hasErr ? (hasQuestionMark ? '4px solid #f59e0b' : '4px solid #dc3545') : '4px solid #16a34a';

//         const sbdStyle = sbdErr ? 'color:#dc3545;font-weight:900;' : 'color:#0f172a;font-weight:700;';
//         const madeStyle = maDeErr ? 'color:#dc3545;font-weight:900;' : 'color:#0056b3;font-weight:700;';

//         const tags = warnText
//             ? warnText.split(/\s*\|\s*|,/).map(s => s.trim()).filter(Boolean)
//             : [];

//         const canhBaoHtml = tags.length > 0
//             ? `<div style="display:flex; flex-wrap:wrap; gap:3px;">${tags.map(t => {
//                 const isQ = /\?/.test(t);
//                 const tagBg = isQ ? '#fef08a' : '#fee2e2';
//                 const tagFg = isQ ? '#92400e' : '#b91c1c';
//                 const tagBd = isQ ? '#f59e0b' : '#fca5a5';
//                 return `<span style="padding:1px 6px; border-radius:4px; background:${tagBg}; color:${tagFg}; border:1px solid ${tagBd}; font-size:10px; font-weight:800;">⚠️ ${escapeHtml(t)}</span>`;
//             }).join('')}</div>`
//             : `<span style="color:#16a34a; font-size:11px; font-weight:700;">✅ Hợp lệ</span>`;

//         const trangThaiHtml = r.isDupSbd
//             ? '<span style="padding:2px 7px; border-radius:4px; background:#fee2e2; color:#991b1b; font-size:11px; font-weight:800;">Trùng SBD</span>'
//             : '<span style="padding:2px 7px; border-radius:4px; background:#dcfce7; color:#166534; font-size:11px; font-weight:800;">Có bài</span>';

//         return `
//             <tr style="background:${bg}; border-bottom:1px solid #e2e8f0; border-left:${borderLeft};">
//                 <td style="padding:7px 8px; text-align:center; font-weight:800;">${r.stt}</td>
//                 <td style="padding:7px 8px; text-align:center; ${sbdStyle}">${escapeHtml(r.sbd || '---')}</td>
//                 <td style="padding:7px 8px;">${r.hoTen ? escapeHtml(r.hoTen) : '<span style="color:#dc3545;font-weight:700;">Chưa rõ tên</span>'}</td>
//                 <td style="padding:7px 8px; text-align:center;">${escapeHtml(r.lop || '---')}</td>
//                 <td style="padding:7px 8px; text-align:center; ${madeStyle}">${escapeHtml(r.maDe || '---')}</td>
//                 <td style="padding:7px 8px; text-align:center; font-weight:900; color:#15803d;">${escapeHtml(r.diem)}</td>
//                 <td style="padding:7px 8px; text-align:center;">${trangThaiHtml}</td>
//                 <td style="padding:7px 8px;">${canhBaoHtml}</td>
//                 <td style="padding:7px 8px; text-align:center;">
//                     <button type="button"
//                         data-idx="${r.index}"
//                         data-uid="${escapeHtml(r._batchUid || '')}"
//                         data-file="${escapeHtml(r.fileName || '')}"
//                         data-sbd="${escapeHtml(r.sbd || '')}"
//                         onclick="window.ham_26_12_mo_dung_phieu_audit(this)"
//                         style="padding:4px 10px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-weight:700; font-size:12px; cursor:pointer;">
//                         👁️ Xem
//                     </button>
//                 </td>
//             </tr>
//         `;
//     }).join('');

//     body.innerHTML = `
//         <table style="width:100%; border-collapse:collapse; font-size:13px;">
//             <thead style="position:sticky; top:0; background:#f1f5f9; border-bottom:2px solid #cbd5e1; z-index:1;">
//                 ${classStatsRowHtml}
//                 <tr>
//                     ${renderSortTh('stt', 'STT', '64px', 'center')}
//                     ${renderSortTh('sbd', 'SBD', '104px', 'center')}
//                     ${renderSortTh('hoTen', 'Họ tên', '170px', 'left')}
//                     ${renderSortTh('lop', 'Lớp', '88px', 'center')}
//                     ${renderSortTh('maDe', 'Mã đề', '92px', 'center')}
//                     ${renderSortTh('diem', 'Điểm', '78px', 'center')}
//                     ${renderSortTh('trangThai', 'Trạng thái', '114px', 'center')}
//                     ${renderSortTh('canhBao', 'Cảnh báo', '', 'left')}
//                     <th style="padding:8px; width:82px; text-align:center;">Thao tác</th>
//                 </tr>
//             </thead>
//             <tbody>${trHtml}</tbody>
//         </table>
//     `;
// };


window.ham_26_10_18_render_bang_kiem_tra_sbd_made = function () {
    const summary = document.getElementById('omr_sbd_made_check_summary');
    const body = document.getElementById('omr_sbd_made_check_body');
    if (!body) return;

    const escapeHtml = (str) => String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const rawRows = Array.isArray(window.OMR_BatchAuditRows) ? window.OMR_BatchAuditRows : [];
    const scannedRows = rawRows.filter(r => !r.isMissing);
    const missingRows = rawRows.filter(r => Boolean(r?.isMissing));
    const classWarnings = Array.isArray(window.OMR_ClassMissingWarnings) ? window.OMR_ClassMissingWarnings : [];

    // Gom danh sách phiếu trùng SBD & hỗ trợ chip lọc nhanh theo lớp
    const dupRows = scannedRows.filter(r => Boolean(r.isDupSbd || /trùng sbd/i.test(String(r.lyDo || ''))));
    const filterBar = document.getElementById('omr_sbd_made_class_filter_bar');
    const normLop = (s) => String(s || '').trim();
    const knownClasses = new Set(classWarnings.map(cw => normLop(cw.tenLop)).filter(Boolean));
    const unknownClassRows = scannedRows.filter(r => !normLop(r.lop) || (knownClasses.size > 0 && !knownClasses.has(normLop(r.lop))));

    let activeFilter = window.OMR_BatchAuditClassFilter || 'ALL';
    if (
        activeFilter !== 'ALL' &&
        activeFilter !== '__UNKNOWN__' &&
        activeFilter !== '__DUP_SBD__' &&
        activeFilter !== '__MISSING__' &&
        !knownClasses.has(activeFilter)
    ) {
        activeFilter = 'ALL';
        window.OMR_BatchAuditClassFilter = 'ALL';
    }

    if (filterBar) {
        const chips = [
            { key: 'ALL', label: `Tất cả (${scannedRows.length})` },
            ...classWarnings.map(cw => ({
                key: normLop(cw.tenLop),
                label: `🏫 ${normLop(cw.tenLop)} (${cw.soCoBai}/${cw.tongHs})`
            }))
        ];
        if (missingRows.length > 0) {
            chips.push({ key: '__MISSING__', label: `📭 Chưa nộp (${missingRows.length})` });
        }
        if (dupRows.length > 0) {
            chips.push({ key: '__DUP_SBD__', label: `🔁 Trùng SBD (${dupRows.length})` });
        }
        if (unknownClassRows.length > 0) {
            chips.push({ key: '__UNKNOWN__', label: `⚠️ Chưa rõ lớp (${unknownClassRows.length})` });
        }

        if (chips.length > 1) {
            filterBar.style.display = 'flex';
            filterBar.innerHTML = chips.map((ch) => {
                const isActive = ch.key === activeFilter;
                const encodedKey = encodeURIComponent(ch.key);
                return `
                    <button type="button"
                        onclick="window.ham_26_10_18c_chon_loc_lop_audit(decodeURIComponent('${encodedKey}'))"
                        style="padding:3px 9px; border-radius:999px; font-size:11px; font-weight:800; cursor:pointer; border:1px solid ${isActive ? '#0f766e' : '#94a3b8'}; background:${isActive ? '#0f766e' : '#ffffff'}; color:${isActive ? '#ffffff' : '#0f172a'};">
                        ${escapeHtml(ch.label)}
                    </button>
                `;
            }).join('');
        } else {
            filterBar.style.display = 'none';
            filterBar.innerHTML = '';
        }
    }

    const filteredClassWarnings = activeFilter === 'ALL'
        ? classWarnings
        : ((activeFilter === '__UNKNOWN__' || activeFilter === '__DUP_SBD__' || activeFilter === '__MISSING__')
            ? []
            : classWarnings.filter(cw => normLop(cw.tenLop) === activeFilter));

    const scopedRawRows = activeFilter === 'ALL'
        ? rawRows
        : (activeFilter === '__MISSING__'
            ? missingRows
            : (activeFilter === '__DUP_SBD__'
                ? dupRows
                : (activeFilter === '__UNKNOWN__'
                    ? unknownClassRows
                    : rawRows.filter(r => normLop(r.lop) === activeFilter))));

    const getWarningText = (r) => {
        if (Array.isArray(r.canhBao) && r.canhBao.length > 0) {
            return r.canhBao.join(' | ');
        }
        return String(r.lyDo || '').trim();
    };

    const scopedScannedRows = scopedRawRows.filter(r => !r.isMissing);
    const errRows = scopedScannedRows.filter(r => r.hasError || r.hasWarning || Boolean(getWarningText(r)));
    const qCount = errRows.filter(r => r.hasQ || /\?/.test(getWarningText(r))).length;
    const sbdErrCount = errRows.filter(r => /sbd/i.test(getWarningText(r))).length;
    const maDeErrCount = errRows.filter(r => /(mã đề|ma de|sai key)/i.test(getWarningText(r))).length;

    if (summary) {
        const parts = [`📊 Kết quả chấm 1 lượt: ${scopedScannedRows.length} phiếu`, `Cần rà: ${errRows.length}`];
        if (missingRows.length > 0) parts.push(`📭 Chưa nộp: ${missingRows.length}`);
        if (qCount > 0) parts.push(`❓ Có ?: ${qCount}`);
        if (sbdErrCount > 0) parts.push(`🆔 SBD: ${sbdErrCount}`);
        if (dupRows.length > 0) parts.push(`🔁 Trùng SBD: ${dupRows.length}`);
        if (maDeErrCount > 0) parts.push(`🔑 Mã đề: ${maDeErrCount}`);
        summary.innerHTML = parts.join(' &nbsp;|&nbsp; ');
    }

    const classStatsRowHtml = filteredClassWarnings.length > 0
        ? `
            <tr style="background:#fffbeb; border-bottom:2px solid #fde68a;">
                <td colspan="9" style="padding:7px 10px; font-size:12px; line-height:1.55;">
                    ${filteredClassWarnings.map((cw) => {
            const dupNote = (cw.soTrungSbd || 0) > 0
                ? ` · <span style="color:#b91c1c; font-weight:800;">Trùng SBD: ${cw.soTrungSbd} phiếu</span>`
                : '';
            return `<div>Lớp 🏫 <b>${escapeHtml(cw.tenLop)}</b> : Có bài ${cw.soCoBai}/${cw.tongHs}; Không có bài: ${cw.soChuaNop}/${cw.tongHs}${dupNote}</div>`;
        }).join('')}
                </td>
            </tr>
        `
        : '';

    if (scopedRawRows.length === 0) {
        body.innerHTML = `
            <table style="width:100%; border-collapse:collapse; font-size:13px;">
                <tbody>${classStatsRowHtml}<tr><td style="padding:12px; color:#64748b;">Chưa có dữ liệu.</td></tr></tbody>
            </table>
        `;
        return;
    }

    const sortCfg = window.OMR_BatchAuditSort || { key: 'stt', dir: 'asc' };
    const dirMul = sortCfg.dir === 'desc' ? -1 : 1;

    const parseNum = (v) => {
        const s = String(v ?? '').trim().replace(',', '.');
        if (!s || s === '-.-' || /[?!]/.test(s)) return null;
        const n = Number(s);
        return Number.isFinite(n) ? n : null;
    };

    const rows = [...scopedRawRows].sort((a, b) => {
        let cmp = 0;
        switch (sortCfg.key) {
            case 'stt':
                cmp = (Number(a.stt) || 0) - (Number(b.stt) || 0);
                break;
            case 'diem': {
                const na = parseNum(a.diem);
                const nb = parseNum(b.diem);
                if (na === null && nb === null) cmp = 0;
                else if (na === null) return 1;
                else if (nb === null) return -1;
                else cmp = na - nb;
                break;
            }
            case 'trangThai': {
                const sa = String(a.trangThai || (a.isMissing ? 'Không có bài' : (a.isDupSbd ? 'Trùng SBD' : 'Có bài'))).trim();
                const sb = String(b.trangThai || (b.isMissing ? 'Không có bài' : (b.isDupSbd ? 'Trùng SBD' : 'Có bài'))).trim();
                cmp = sa.localeCompare(sb, 'vi', { sensitivity: 'base' });
                break;
            }
            case 'canhBao': {
                const wa = getWarningText(a);
                const wb = getWarningText(b);
                if (!wa && !wb) cmp = 0;
                else if (!wa) return 1;
                else if (!wb) return -1;
                else cmp = wa.localeCompare(wb, 'vi', { sensitivity: 'base' });
                break;
            }
            case 'sbd':
            case 'maDe': {
                const sa = String(a[sortCfg.key] ?? '').trim();
                const sb = String(b[sortCfg.key] ?? '').trim();
                const errA = !sa || /[?!]/.test(sa);
                const errB = !sb || /[?!]/.test(sb);
                if (errA && errB) cmp = 0;
                else if (errA) return 1;
                else if (errB) return -1;
                else cmp = sa.localeCompare(sb, 'vi', { numeric: true, sensitivity: 'base' });
                break;
            }
            case 'hoTen':
            case 'lop': {
                const sa = String(a[sortCfg.key] ?? '').trim();
                const sb = String(b[sortCfg.key] ?? '').trim();
                if (!sa && !sb) cmp = 0;
                else if (!sa) return 1;
                else if (!sb) return -1;
                else cmp = sa.localeCompare(sb, 'vi', { sensitivity: 'base' });
                break;
            }
            default:
                cmp = (Number(a.stt) || 0) - (Number(b.stt) || 0);
        }

        if (cmp === 0) cmp = (Number(a.stt) || 0) - (Number(b.stt) || 0);
        return cmp * dirMul;
    });

    const renderSortTh = (key, label, width, align = 'center') => {
        const active = sortCfg.key === key;
        const icon = active ? (sortCfg.dir === 'asc' ? '▲' : '▼') : '⇅';
        const color = active ? '#0f766e' : '#334155';
        const justify = align === 'left' ? 'flex-start' : 'center';
        return `
            <th style="padding:4px; ${width ? `width:${width};` : ''} text-align:${align};">
                <button type="button" onclick="window.ham_26_10_18b_sap_xep_bang_kiem_tra('${key}')"
                    title="Sắp xếp theo ${label}"
                    style="width:100%; display:flex; align-items:center; justify-content:${justify}; gap:4px; padding:4px 6px; background:${active ? '#ccfbf1' : 'transparent'}; color:${color}; border:none; border-radius:4px; font-weight:800; font-size:12px; cursor:pointer;">
                    <span>${label}</span>
                    <span style="font-size:10px; opacity:${active ? '1' : '0.55'};">${icon}</span>
                </button>
            </th>
        `;
    };

    const trHtml = rows.map((r) => {
        if (r.isMissing) {
            return `
                <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0; border-left:4px solid #94a3b8;">
                    <td style="padding:7px 8px; text-align:center; font-weight:800; color:#64748b;">${r.stt}</td>
                    <td style="padding:7px 8px; text-align:center; font-weight:700; color:#334155;">${escapeHtml(r.sbd || '---')}</td>
                    <td style="padding:7px 8px; color:#334155;">${escapeHtml(r.hoTen || 'Chưa rõ tên')}</td>
                    <td style="padding:7px 8px; text-align:center;">${escapeHtml(r.lop || '---')}</td>
                    <td style="padding:7px 8px; text-align:center; color:#94a3b8;">---</td>
                    <td style="padding:7px 8px; text-align:center; color:#94a3b8;">-.-</td>
                    <td style="padding:7px 8px; text-align:center;"><span style="padding:2px 7px; border-radius:4px; background:#e2e8f0; color:#475569; font-size:11px; font-weight:800;">Không có bài</span></td>
                    <td style="padding:7px 8px; color:#64748b; font-size:11px;">Chưa nộp</td>
                    <td style="padding:7px 8px; text-align:center; color:#94a3b8;">—</td>
                </tr>
            `;
        }

        const warnText = getWarningText(r);
        const hasErr = Boolean(r.hasError || r.hasWarning || warnText);

        const sbdErr = !r.sbd || /[?!]/.test(r.sbd) || /sbd/i.test(warnText);
        const maDeErr = !r.maDe || /[?!]/.test(r.maDe) || /(mã đề|ma de|sai key)/i.test(warnText);
        const hasQuestionMark = Boolean(r.hasQ || /\?/.test(warnText));

        const bg = hasErr ? (hasQuestionMark ? '#fffbeb' : '#fef2f2') : '#ffffff';
        const borderLeft = hasErr ? (hasQuestionMark ? '4px solid #f59e0b' : '4px solid #dc3545') : '4px solid #16a34a';

        const sbdStyle = sbdErr ? 'color:#dc3545;font-weight:900;' : 'color:#0f172a;font-weight:700;';
        const madeStyle = maDeErr ? 'color:#dc3545;font-weight:900;' : 'color:#0056b3;font-weight:700;';

        const tags = warnText
            ? warnText.split(/\s*\|\s*|,/).map(s => s.trim()).filter(Boolean)
            : [];

        const canhBaoHtml = tags.length > 0
            ? `<div style="display:flex; flex-wrap:wrap; gap:3px;">${tags.map(t => {
                const isQ = /\?/.test(t);
                const tagBg = isQ ? '#fef08a' : '#fee2e2';
                const tagFg = isQ ? '#92400e' : '#b91c1c';
                const tagBd = isQ ? '#f59e0b' : '#fca5a5';
                return `<span style="padding:1px 6px; border-radius:4px; background:${tagBg}; color:${tagFg}; border:1px solid ${tagBd}; font-size:10px; font-weight:800;">⚠️ ${escapeHtml(t)}</span>`;
            }).join('')}</div>`
            : `<span style="color:#16a34a; font-size:11px; font-weight:700;">✅ Hợp lệ</span>`;

        const trangThaiHtml = r.isDupSbd
            ? '<span style="padding:2px 7px; border-radius:4px; background:#fee2e2; color:#991b1b; font-size:11px; font-weight:800;">Trùng SBD</span>'
            : '<span style="padding:2px 7px; border-radius:4px; background:#dcfce7; color:#166534; font-size:11px; font-weight:800;">Có bài</span>';

        return `
            <tr style="background:${bg}; border-bottom:1px solid #e2e8f0; border-left:${borderLeft};">
                <td style="padding:7px 8px; text-align:center; font-weight:800;">${r.stt}</td>
                <td style="padding:7px 8px; text-align:center; ${sbdStyle}">${escapeHtml(r.sbd || '---')}</td>
                <td style="padding:7px 8px;">${r.hoTen ? escapeHtml(r.hoTen) : '<span style="color:#dc3545;font-weight:700;">Chưa rõ tên</span>'}</td>
                <td style="padding:7px 8px; text-align:center;">${escapeHtml(r.lop || '---')}</td>
                <td style="padding:7px 8px; text-align:center; ${madeStyle}">${escapeHtml(r.maDe || '---')}</td>
                <td style="padding:7px 8px; text-align:center; font-weight:900; color:#15803d;">${escapeHtml(r.diem)}</td>
                <td style="padding:7px 8px; text-align:center;">${trangThaiHtml}</td>
                <td style="padding:7px 8px;">${canhBaoHtml}</td>
                <td style="padding:7px 8px; text-align:center;">
                    <button type="button"
                        data-idx="${r.index}"
                        data-uid="${escapeHtml(r._batchUid || '')}"
                        data-file="${escapeHtml(r.fileName || '')}"
                        data-sbd="${escapeHtml(r.sbd || '')}"
                        onclick="window.ham_26_12_mo_dung_phieu_audit(this)"
                        style="padding:4px 10px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-weight:700; font-size:12px; cursor:pointer;">
                        👁️ Xem
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    body.innerHTML = `
        <table style="width:100%; border-collapse:collapse; font-size:13px;">
            <thead style="position:sticky; top:0; background:#f1f5f9; border-bottom:2px solid #cbd5e1; z-index:1;">
                ${classStatsRowHtml}
                <tr>
                    ${renderSortTh('stt', 'STT', '64px', 'center')}
                    ${renderSortTh('sbd', 'SBD', '104px', 'center')}
                    ${renderSortTh('hoTen', 'Họ tên', '170px', 'left')}
                    ${renderSortTh('lop', 'Lớp', '88px', 'center')}
                    ${renderSortTh('maDe', 'Mã đề', '92px', 'center')}
                    ${renderSortTh('diem', 'Điểm', '78px', 'center')}
                    ${renderSortTh('trangThai', 'Trạng thái', '114px', 'center')}
                    ${renderSortTh('canhBao', 'Cảnh báo', '', 'left')}
                    <th style="padding:8px; width:82px; text-align:center;">Thao tác</th>
                </tr>
            </thead>
            <tbody>${trHtml}</tbody>
        </table>
    `;
};






window.ham_26_10_19_xem_va_sua_phieu_sbd_made = async function (batchIndex) {
    // 👇 ĐẶT NGAY TẠI ĐÂY
    if (typeof window.ham_26_12_ghi_log_luu_csdl === 'function') {
        window.ham_26_12_ghi_log_luu_csdl(`🔎 [XEM & SỬA] Mở phiếu batchIndex=${batchIndex}`, '#facc15');
    }
    // 👇 ĐẶT ĐẾN ĐÂY

    if (batchIndex >= 0 && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
        await window.ham_26_10_7_hien_thi_va_cham_phieu(batchIndex);
    }
    const sbdInput = document.getElementById('kq_sbd');
    if (sbdInput) {
        sbdInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        sbdInput.focus();
        sbdInput.select();
    }
};

// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_26_10_20_xuat_phieu_loi = async function (btnEl = null) {
    const status = document.getElementById('omr_camera_status');
    const btn = btnEl || document.getElementById('btn_xuat_phieu_loi');
    const oldBtnText = btn ? btn.innerText : '';
    const oldBtnDisabled = btn ? btn.disabled : false;

    const auditRows = Array.isArray(window.OMR_BatchAuditRows) ? window.OMR_BatchAuditRows : [];
    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];

    const getWarningText = (r) => {
        if (Array.isArray(r?.canhBao) && r.canhBao.length > 0) return r.canhBao.join(' | ');
        return String(r?.lyDo || '').trim();
    };

    const errRows = auditRows.filter(r => r && (r.hasError || r.hasWarning || r.hasQ || Boolean(getWarningText(r))));
    if (errRows.length === 0) {
        const msg = '✅ Không có phiếu lỗi / cần rà nào để xuất!';
        if (typeof Swal !== 'undefined') Swal.fire('Thông báo', msg, 'info');
        else alert(msg);
        return;
    }

    const chuanHoaTenFileGoc = (rawName, dataUrl = '') => {
        const mimeMatch = String(dataUrl || '').match(/^data:image\/([a-zA-Z0-9+]+);/);
        const extDefault = (mimeMatch?.[1] || 'jpeg').toLowerCase() === 'png' ? '.png' : '.jpg';
        const cleaned = String(rawName || '').trim().replace(/[\\/:*?"<>|]+/g, '_');
        if (!cleaned) return `phieu_loi${extDefault}`;
        return /\.[a-zA-Z0-9]{2,5}$/.test(cleaned) ? cleaned : `${cleaned}${extDefault}`;
    };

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

    const findItemForRow = (row) => {
        let idx = -1;
        if (row?._batchUid) idx = items.findIndex(it => it && it._batchUid === row._batchUid);
        if (idx < 0 && row?.fileName) idx = items.findIndex(it => it && it.fileName === row.fileName);
        if (idx < 0 && Number.isInteger(row?.index) && row.index >= 0 && row.index < items.length) idx = row.index;
        return { idx, item: idx >= 0 ? items[idx] : null };
    };

    const setBtnProg = (txt) => {
        if (!btn) return;
        btn.disabled = true;
        btn.style.opacity = '0.85';
        btn.innerText = txt;
    };

    const filesToSave = [];
    const seenNames = new Set();

    try {
        for (let i = 0; i < errRows.length; i++) {
            const r = errRows[i];
            const { item } = findItemForRow(r);
            const progTxt = `⏳ Gom phiếu gốc lỗi ${i + 1}/${errRows.length}...`;
            setBtnProg(progTxt);
            if (status) status.innerText = progTxt;

            const origUrl = (typeof window.ham_26_10_16_lay_anh_goc_dataurl === 'function' && item)
                ? window.ham_26_10_16_lay_anh_goc_dataurl(item)
                : (item?.srcDataUrl || '');
            if (!origUrl) continue;

            const rawName = item?.fileName || r.fileName || item?.baseName || `phieu_loi_${i + 1}.jpg`;
            const fileName = chuanHoaTenFileGoc(rawName, origUrl);

            // Tránh ghi đè nhầm nếu trong lô có 2 file trùng tên thật sự
            if (seenNames.has(fileName.toLowerCase())) continue;
            seenNames.add(fileName.toLowerCase());
            filesToSave.push({ fileName, dataUrl: origUrl });
        }

        if (filesToSave.length === 0) {
            alert('Không lấy được ảnh gốc của các phiếu lỗi để xuất!');
            return;
        }

        const totalFiles = filesToSave.length;
        let chonThuMuc = false;
        const hoTroChonThuMuc = typeof window.showDirectoryPicker === 'function';

        if (hoTroChonThuMuc) {
            if (typeof Swal !== 'undefined') {
                const ask = await Swal.fire({
                    title: '⚠️ Xuất phiếu gốc lỗi',
                    html: `Đã gom <b>${totalFiles}</b> ảnh gốc lỗi (giữ nguyên tên file gốc). Chọn vị trí lưu:`,
                    icon: 'warning',
                    showCancelButton: true,
                    showDenyButton: true,
                    confirmButtonText: '📂 Chọn thư mục lưu',
                    denyButtonText: '⬇️ Tải về Downloads',
                    cancelButtonText: 'Hủy',
                    confirmButtonColor: '#198754',
                    denyButtonColor: '#0284c7'
                });
                if (ask.isDismissed) return;
                chonThuMuc = ask.isConfirmed;
            } else {
                chonThuMuc = confirm(`Xuất ${totalFiles} ảnh gốc lỗi (giữ tên gốc)?\nOK = Chọn thư mục | Cancel = Tải về Downloads`);
            }
        }

        if (chonThuMuc && hoTroChonThuMuc) {
            try {
                const dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
                for (let i = 0; i < totalFiles; i++) {
                    const { fileName, dataUrl } = filesToSave[i];
                    const msg = `⏳ Đang xuất gốc lỗi ${i + 1}/${totalFiles}...`;
                    setBtnProg(msg);
                    if (status) status.innerText = msg;

                    const fh = await dirHandle.getFileHandle(fileName, { create: true });
                    const wr = await fh.createWritable();
                    await wr.write(dataUrlToBlob(dataUrl));
                    await wr.close();
                }
                const doneMsg = `✅ Đã xuất ${totalFiles} phiếu gốc lỗi vào "${dirHandle.name}"`;
                if (status) { status.innerText = doneMsg; status.style.background = '#198754'; }
                if (typeof Swal !== 'undefined') Swal.fire('Thành công', doneMsg, 'success');
                else alert(doneMsg);
                return;
            } catch (err) {
                if (err && err.name === 'AbortError') return;
            }
        }

        for (let i = 0; i < totalFiles; i++) {
            const { fileName, dataUrl } = filesToSave[i];
            const msg = `⏳ Đang tải gốc lỗi ${i + 1}/${totalFiles}...`;
            setBtnProg(msg);
            if (status) status.innerText = msg;

            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            await new Promise(res => setTimeout(res, 200));
        }

        const dlMsg = `💾 Đã tải ${totalFiles} phiếu gốc lỗi (giữ tên gốc)`;
        if (status) { status.innerText = dlMsg; status.style.background = '#198754'; }
    } finally {
        if (btn) {
            btn.disabled = oldBtnDisabled;
            btn.style.opacity = '1';
            btn.innerText = oldBtnText || '⚠️ Xuất phiếu lỗi';
        }
    }
};
// 👇 ĐẶT ĐẾN ĐÂY
// 👇 ĐẶT NGAY TẠI ĐÂY
window.ham_26_10_11_xuat_lo_anh_theo_loai = async function (mode = 'graded', btnEl = null) {
    const isOrig = mode === 'orig';
    const status = document.getElementById('omr_camera_status');
    const panel = document.getElementById('omr_sbd_made_check_panel');
    const btn = btnEl || null;
    const oldBtnText = btn ? btn.innerText : '';
    const oldBtnDisabled = btn ? btn.disabled : false;
    const oldBtnOpacity = btn ? btn.style.opacity : '';

    const setBtnProgress = (text) => {
        if (!btn) return;
        btn.disabled = true;
        btn.style.opacity = '0.85';
        btn.innerText = text;
    };

    const filesToSave = [];
    const usedFileNames = new Set();
    const keys = Array.isArray(window.OMR_CurrentKeys) ? window.OMR_CurrentKeys : [];
    const keySet = new Set(keys.map(k => String(k.ma_de || '').trim()).filter(Boolean));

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

    const taoDongThongKe = (it, idx) => {
        const isCurrent = (idx === window.OMR_BatchIndex);
        const sbd = String((isCurrent ? document.getElementById('kq_sbd')?.value : null) ?? it?.sbd ?? '').trim();
        const maDe = String((isCurrent ? document.getElementById('kq_made')?.value : null) ?? it?.maDe ?? '').trim();

        const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
            ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
            : { hoTen: '', lop: '', matched: false };

        const hoTen = String(infoHs.hoTen || it?.hoTen || '').trim();
        const lop = String(infoHs.lop || it?.lop || '').trim();
        const matched = Boolean(infoHs.matched && hoTen);

        const diemRaw = isCurrent ? (document.getElementById('kq_tong_diem')?.innerText || '').trim() : '';
        const diemNum = (it?.graded && Number.isFinite(Number(it.tongDiem)))
            ? Number(it.tongDiem)
            : (diemRaw && diemRaw !== '-.-' ? parseFloat(diemRaw.replace(',', '.')) : NaN);

        if (it) {
            it.sbd = sbd;
            it.maDe = maDe;
            it.hoTen = hoTen;
            it.lop = lop;
            if (Number.isFinite(diemNum)) it.tongDiem = diemNum;
        }

        const loi = [];
        if (!sbd || /[?!]/.test(sbd)) loi.push('Lỗi SBD');
        else if (!matched) loi.push('Chưa khớp HS');
        if (!maDe || /[?!]/.test(maDe)) loi.push('Lỗi Mã đề');
        else if (keySet.size > 0 && !keySet.has(maDe)) loi.push('Sai key');
        if (!Number.isFinite(diemNum)) loi.push('Chưa có điểm');

        return {
            index: idx,
            _batchUid: it?._batchUid || '',
            fileName: it?.fileName || '',
            stt: idx + 1,
            sbd,
            hoTen,
            lop,
            maDe,
            diem: Number.isFinite(diemNum)
                ? (Math.round(diemNum * 100) / 100).toString().replace('.', ',')
                : '-.-',
            hasError: loi.length > 0,
            lyDo: loi.join(', ')
        };
    };

    const choVeXongVaXuatAnh = async (item) => {
        if (typeof window.ham_26_6_cham_diem === 'function') {
            window.ham_26_6_cham_diem({ silentNoKey: true });
        }

        const waitFrameOrTimer = (ms = 50) => new Promise((resolve) => {
            if (document.hidden) setTimeout(resolve, ms);
            else requestAnimationFrame(() => resolve());
        });

        for (let t = 0; t < 20; t++) {
            await waitFrameOrTimer(60);
            const detailBox = document.getElementById('kq_chi_tiet_cham');
            if (detailBox && detailBox.innerText.trim()) break;
            await new Promise(r => setTimeout(r, 50));
        }
        await waitFrameOrTimer(60);

        const detailBox = document.getElementById('kq_chi_tiet_cham');
        if (item && detailBox && detailBox.innerText.trim()) {
            item.chiTietText = detailBox.innerText.trim();
        }

        const freshUrl = typeof window.ham_26_10_3_xuat_anh_da_cham_dataurl === 'function'
            ? window.ham_26_10_3_xuat_anh_da_cham_dataurl()
            : '';
        if (freshUrl && item) item.gradedImageDataUrl = freshUrl;
        return freshUrl || item?.gradedImageDataUrl || '';
    };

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

    const batchItems = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const savedIdx = window.OMR_BatchIndex;
    const auditRows = [];

    // 👇 ĐẶT NGAY TẠI ĐÂY: xác nhận chấm lại hay dùng kết quả vừa chấm trước khi tải
    let cheDoCham = 'reuse';
    if (batchItems.length > 0) {
        cheDoCham = await window.ham_26_12_hoi_che_do_cham_truoc_tac_vu('Tải');
        if (cheDoCham === 'cancel') return;
        if (cheDoCham === 'rescan' && typeof window.ham_26_10_9_cham_tat_ca_phieu === 'function') {
            setBtnProgress('⏳ Đang chấm lại 1 lượt...');
            await window.ham_26_10_9_cham_tat_ca_phieu(null, true);
        }
    }
    // 👇 ĐẶT ĐẾN ĐÂY

    try {
        if (batchItems.length > 0) {
            const totalItems = batchItems.length;
            for (let i = 0; i < totalItems; i++) {
                const it = batchItems[i];
                const progText = `⏳ Đang chuẩn bị ${i + 1}/${totalItems}...`;
                setBtnProgress(progText);
                if (status) status.innerText = progText;

                // 👇 ĐẶT NGAY TẠI ĐÂY: chỉ mở/chấm lại phiếu chưa có graded hoặc khi chọn rescan
                const canReuseItem = (cheDoCham === 'reuse') && Boolean(it?.graded);
                if (!isOrig && !canReuseItem && window.OMR_BatchIndex !== i && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                    await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
                }
                // 👇 ĐẶT ĐẾN ĐÂY


                // if (!isOrig && window.OMR_BatchIndex !== i && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                //     await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
                // }

                if (isOrig) {
                    const origUrl = typeof window.ham_26_10_16_lay_anh_goc_dataurl === 'function'
                        ? window.ham_26_10_16_lay_anh_goc_dataurl(it)
                        : (it?.srcDataUrl || '');
                    const origName = typeof window.ham_26_10_15_tao_ten_file_anh_goc === 'function'
                        ? window.ham_26_10_15_tao_ten_file_anh_goc(it, usedFileNames)
                        : `_Goc_${i + 1}_${it?.fileName || 'phieu.jpg'}`;
                    if (origUrl) pushUniqueFile(origName, origUrl);
                } else {
                    const gradedUrl = await choVeXongVaXuatAnh(it);
                    const gradedName = typeof window.ham_26_10_2_tao_ten_file_phieu === 'function'
                        ? window.ham_26_10_2_tao_ten_file_phieu(it, usedFileNames)
                        : `Cham_${i + 1}_${it?.fileName || 'phieu.jpg'}`;
                    if (gradedUrl) pushUniqueFile(gradedName, gradedUrl);
                }

                auditRows.push(taoDongThongKe(it, i));
            }

            if (!isOrig && savedIdx >= 0 && savedIdx !== window.OMR_BatchIndex && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                await window.ham_26_10_7_hien_thi_va_cham_phieu(savedIdx);
            }
        } else {
            const curItem = batchItems[window.OMR_BatchIndex] || null;
            setBtnProgress('⏳ Đang chuẩn bị 1/1...');
            if (isOrig) {
                const origUrl = typeof window.ham_26_10_16_lay_anh_goc_dataurl === 'function'
                    ? window.ham_26_10_16_lay_anh_goc_dataurl(curItem)
                    : '';
                const origName = typeof window.ham_26_10_15_tao_ten_file_anh_goc === 'function'
                    ? window.ham_26_10_15_tao_ten_file_anh_goc(curItem, usedFileNames)
                    : '_Goc_phieu.jpg';
                if (origUrl) pushUniqueFile(origName, origUrl);
            } else {
                const gradedUrl = await choVeXongVaXuatAnh(curItem);
                const gradedName = typeof window.ham_26_10_2_tao_ten_file_phieu === 'function'
                    ? window.ham_26_10_2_tao_ten_file_phieu(curItem, usedFileNames)
                    : 'Cham_phieu.jpg';
                if (gradedUrl) pushUniqueFile(gradedName, gradedUrl);
            }
            auditRows.push(taoDongThongKe(curItem || {}, 0));
        }

        window.OMR_BatchAuditRows = auditRows;
        if (panel) panel.style.display = 'block';
        if (typeof window.ham_26_10_18_render_bang_kiem_tra_sbd_made === 'function') {
            window.ham_26_10_18_render_bang_kiem_tra_sbd_made();
        }

        if (filesToSave.length === 0) {
            alert(isOrig ? 'Không có ảnh gốc để tải!' : 'Chưa có ảnh phiếu đã chấm để tải!');
            return;
        }

        const totalFiles = filesToSave.length;
        let chonThuMuc = false;
        const hoTroChonThuMuc = typeof window.showDirectoryPicker === 'function';
        const titleTxt = isOrig ? '📁 Chọn thư mục lưu ảnh gốc có tên' : '📁 Chọn thư mục lưu ảnh chấm';
        const labelTxt = isOrig ? 'ảnh gốc có tên' : 'ảnh chấm';

        if (hoTroChonThuMuc) {
            if (typeof Swal !== 'undefined') {
                const ask = await Swal.fire({
                    title: titleTxt,
                    html: `Đã chuẩn bị <b>${totalFiles}</b> ${labelTxt}. Chọn thư mục lưu:`,
                    icon: 'question',
                    showCancelButton: true,
                    showDenyButton: true,
                    confirmButtonText: '📂 Chọn thư mục lưu',
                    denyButtonText: '⬇️ Tải về Downloads',
                    cancelButtonText: 'Hủy',
                    confirmButtonColor: '#198754',
                    denyButtonColor: '#0284c7'
                });
                if (ask.isDismissed) return;
                chonThuMuc = ask.isConfirmed;
            } else {
                chonThuMuc = confirm(`Lưu ${totalFiles} ${labelTxt} vào thư mục tự chọn?\nOK = Chọn thư mục | Cancel = Downloads`);
            }
        }

        if (chonThuMuc && hoTroChonThuMuc) {
            try {
                const targetDirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
                for (let i = 0; i < totalFiles; i++) {
                    const { fileName, dataUrl } = filesToSave[i];
                    const msg = `⏳ Đang lưu ${labelTxt} ${i + 1}/${totalFiles}...`;
                    setBtnProgress(msg);
                    if (status) status.innerText = msg;

                    const fileHandle = await targetDirHandle.getFileHandle(fileName, { create: true });
                    const writable = await fileHandle.createWritable();
                    await writable.write(dataUrlToBlob(dataUrl));
                    await writable.close();
                }

                const doneMsg = `✅ Đã lưu ${totalFiles} ${labelTxt} vào "${targetDirHandle.name}"`;
                if (status) { status.innerText = doneMsg; status.style.background = '#198754'; }
                alert(doneMsg);
                return;
            } catch (err) {
                if (err && err.name === 'AbortError') return;
            }
        }

        for (let i = 0; i < totalFiles; i++) {
            const { fileName, dataUrl } = filesToSave[i];
            const msg = `⏳ Đang tải ${labelTxt} ${i + 1}/${totalFiles}...`;
            setBtnProgress(msg);
            if (status) status.innerText = msg;

            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            await new Promise(r => setTimeout(r, 200));
        }

        if (status) {
            status.innerText = `💾 Đã tải ${totalFiles} ${labelTxt} xuống máy`;
            status.style.background = '#198754';
        }
    } finally {
        if (btn) {
            btn.disabled = oldBtnDisabled;
            btn.style.opacity = oldBtnOpacity || '1';
            btn.innerText = oldBtnText || (isOrig ? '📥 Tải ảnh gốc có tên' : '🗂️ Tải ảnh chấm');
        }
    }
};

window.ham_26_10_11a_tai_tat_ca_anh_goc_co_ten = function (btnEl = null) {
    return window.ham_26_10_11_xuat_lo_anh_theo_loai('orig', btnEl);
};

window.ham_26_10_11b_tai_tat_ca_anh_cham = function (btnEl = null) {
    return window.ham_26_10_11_xuat_lo_anh_theo_loai('graded', btnEl);
};
// 👇 ĐẶT ĐẾN ĐÂY