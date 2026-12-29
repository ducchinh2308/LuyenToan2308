// ==============================================================================
// KHỐI 0: CHỈ KIỂM TRA TRẠNG THÁI OPENCV (KHÔNG TẢI LẠI ĐỂ TRÁNH LỖI INTVECTOR TWICE)
// ==============================================================================
(function kiemTraThuVienOpenCV() {
    console.log("Đang kiểm tra thư viện OpenCV từ HTML...");

    // Nếu chưa có, lập trình vòng lặp chờ 0.5s kiểm tra 1 lần
    let boDem = setInterval(function () {
        // Kiểm tra cv có tồn tại và đã khởi tạo xong Mat chưa
        if (typeof cv !== 'undefined' && typeof cv.Mat !== 'undefined') {
            clearInterval(boDem);
            console.log("✅ OpenCV đã sẵn sàng!");

            // Hiện thông báo góc phải
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    toast: true, position: 'top-end', icon: 'success',
                    title: '✅ OpenCV nội bộ đã sẵn sàng!', showConfirmButton: false, timer: 3000
                });
            }

            // Đổi màu status trên camera (nếu đang mở)
            let status = document.getElementById('omr_camera_status');
            if (status) {
                status.innerText = "🟢 OpenCV sẵn sàng! Hãy tải ảnh lên.";
                status.style.background = "#28a745";
            }
        }
    }, 500);
})();

// KHỐI 24.1: GIAO DIỆN TẠO NHIỆM VỤ CHẤM OMR & BAREM ĐIỂM
// ==============================================================================

// ==============================================================================
// KHỐI 24.1: GIAO DIỆN TẠO NHIỆM VỤ CHẤM OMR & BAREM ĐIỂM (CÓ TÙY CHỌN MỞ BÀI CŨ)
// ==============================================================================
window.ham_24_1_mo_giao_dien_tao_nhiem_vu_omr = async function () {
    const vungLamViec = document.getElementById('vung-lam-viec-chi-tiet');
    if (!vungLamViec) return;

    vungLamViec.innerHTML = '<div style="padding:40px; text-align:center; font-weight:bold; color:#17a2b8; font-size:16px;">⏳ Đang tải dữ liệu...</div>';
    window.OMR_DangSuaNhiemVuId = null;

    try {
        const { data: dsLop, error: errLop } = await _supabase.from('lop_hoc').select('*');
        if (errLop) throw errLop;

        const { data: dsNhiemVu, error: errNV } = await _supabase.from('omr_nhiem_vu')
            .select('ma_nhiem_vu, ten_nhiem_vu, created_at')
            .order('created_at', { ascending: false });
        if (errNV) throw errNV;

        let htmlNhiemVuCu = '<option value="">-- Chọn một bài thi từ dữ liệu đã lưu --</option>';
        if (dsNhiemVu && dsNhiemVu.length > 0) {
            dsNhiemVu.forEach(nv => {
                let dateStr = new Date(nv.created_at).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                htmlNhiemVuCu += `<option value="${nv.ma_nhiem_vu}">[${dateStr}] ${nv.ten_nhiem_vu}</option>`;
            });
        }

        let htmlLop = `
            <label style="display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 6px; cursor: pointer; transition: 0.2s; background: #e8f5e9; border: 1px solid #c8e6c9; margin-bottom: 5px;">
                <input type="checkbox" class="omr-chk-lop" value="VANG_LAI" checked style="width: 18px; height: 18px; cursor: pointer; accent-color: #28a745;">
                <span style="font-weight: bold; color: #155724; font-size: 14px;">🌟 Khách / Chấm Vãng Lai (Tự do)</span>
            </label>
        `;
        if (dsLop) {
            dsLop.forEach(l => {
                htmlLop += `
                    <label style="display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 6px; cursor: pointer; transition: 0.2s; border: 1px solid transparent;">
                        <input type="checkbox" class="omr-chk-lop" value="${l.ma_lop || l.id}" style="width: 16px; height: 16px; cursor: pointer; accent-color: #0056b3;">
                        <span style="color: #495057; font-weight: bold; font-size: 13px;">Lớp: ${l.ten_lop || l.ten}</span>
                    </label>
                `;
            });
        }

        vungLamViec.innerHTML = `
            <div style="padding: 10px; animation: fadeIn 0.3s ease-in-out;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #17a2b8; padding-bottom: 12px; margin-bottom: 20px;">
                    <h3 style="color: #0056b3; margin: 0; text-transform: uppercase; font-size: 20px;">
                        📝 QUẢN LÝ BÀI THI OMR
                    </h3>
                    <button onclick="ham_3_1_ve_dashboard_admin()" style="padding: 8px 18px; background: #6c757d; color: white; border: none; border-radius: 6px; font-weight: bold;">⬅️ Quay lại</button>
                </div>

                <!-- MENU LỰA CHỌN BAN ĐẦU (CĂN GIỮA MÀN HÌNH) -->
                <div id="omr_menu_ban_dau" style="max-width: 600px; margin: 0 auto 30px auto; background: #fff; padding: 25px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); border: 1px solid #dee2e6;">
                    
                    <div style="background: #e2e3e5; padding: 20px; border-radius: 8px; border: 1px solid #d6d8db; margin-bottom: 20px;">
                        <!-- ĐƯA NÚT XÓA LÊN ĐÂY (NGANG HÀNG VỚI TIÊU ĐỀ) -->
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <h4 style="margin: 0; color: #343a40; font-size: 16px;">📂 MỞ BÀI THI ĐÃ LƯU:</h4>
                            <button id="omr_btn_xoa_cu" class="btn btn-danger" style="display: none; background-color: #dc3545; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 12px; padding: 6px 12px; box-shadow: 0 2px 4px rgba(220,53,69,0.3);" onclick="window.ham_xoa_bai_thi(document.getElementById('omr_chon_nhiem_vu_cu').value)">
                                🗑️ Xóa bài thi
                            </button>
                        </div>

                        <select id="omr_chon_nhiem_vu_cu" onchange="window.ham_24_1h_hien_thi_nut_chuc_nang(this.value)" style="width: 100%; padding: 12px; border-radius: 6px; border: 1px solid #adb5bd; font-weight: bold; color: #495057; outline: none; font-size: 14px; box-sizing: border-box;">
                            ${htmlNhiemVuCu}
                        </select>
                        
                        <!-- CỤM 3 NÚT CHÍNH (Đã bỏ nút xóa) -->
                        <div id="omr_hanh_dong_bai_cu" style="display: none; margin-top: 15px; gap: 10px; flex-wrap: wrap; border-top: 1px dashed #adb5bd; padding-top: 15px;">
                            <button onclick="window.ham_24_1g_load_nhiem_vu_len_form()" style="padding: 10px; background: #007bff; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; flex: 1; font-size: 13px;">📝 Sửa B.1 (Cấu hình)</button>
                            <button onclick="window.ham_24_1f_mo_nhiem_vu_cu('b2')" style="padding: 10px; background: #6f42c1; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; flex: 1; font-size: 13px;">🔑 Sửa B.2 (Đáp án)</button>
                            <button onclick="window.ham_24_1f_mo_nhiem_vu_cu('b3')" style="padding: 10px; background: #fd7e14; color: white; border: none; border-radius: 6px; font-weight: 900; cursor: pointer; flex: 1; font-size: 13px;">📸 Tới B.3 (Chấm)</button>
                        </div>
                    </div>

                    <div style="text-align: center; margin-bottom: 20px; position: relative;">
                        <hr style="border: 0; border-top: 2px dashed #adb5bd;">
                        <span style="position: absolute; top: -10px; left: 50%; transform: translateX(-50%); background: #fff; padding: 0 15px; color: #6c757d; font-weight: 900; font-size: 13px;">HOẶC</span>
                    </div>

                    <button onclick="window.ham_24_1i_hien_form_tao_moi()" style="width: 100%; padding: 15px; background: #28a745; color: white; border: none; border-radius: 8px; font-weight: 900; font-size: 16px; cursor: pointer; box-shadow: 0 4px 6px rgba(40,167,69,0.2);">
                        ➕ TẠO MỚI BÀI THI
                    </button>
                </div>

                <!-- KHU VỰC FORM BƯỚC 1 (MẶC ĐỊNH BỊ ẨN, CHỈ HIỆN KHI BẤM NÚT) -->
                <div id="khu_vuc_form_b1_container" style="display: none; flex-direction: column; gap: 20px;">
                    <div style="text-align: center; position: relative; margin-bottom: 10px;">
                        <hr style="border: 0; border-top: 2px dashed #adb5bd;">
                        <span id="txt_trang_thai_form" style="position: absolute; top: -10px; left: 50%; transform: translateX(-50%); background: #f6f5f9; padding: 0 15px; color: #28a745; font-weight: 900; font-size: 13px;">ĐANG TẠO MỚI BÀI THI (BƯỚC 1)</span>
                    </div>

                    <div style="display: flex; gap: 25px; flex-wrap: wrap;">
                        <!-- CỘT 1: THÔNG TIN CƠ BẢN -->
                        <div style="flex: 1; min-width: 350px; background: #f8fbff; padding: 25px; border-radius: 12px; border: 1px solid #b8daff; box-shadow: 0 4px 10px rgba(0,86,179,0.05);">
                            <h4 style="margin: 0 0 20px 0; color: #0056b3; font-size: 18px; border-bottom: 1px dashed #b8daff; padding-bottom: 10px;">📋 1. Thông tin chung</h4>
                            
                            <label style="font-weight: bold; font-size: 13px; color: #004085; display: block; margin-bottom: 6px;">Tên bài thi:</label>
                            <input type="text" id="omr_ten_nhiem_vu" placeholder="VD: Thi thử THPT QG Lần 1" style="width: 100%; padding: 12px; border: 1px solid #80bdff; border-radius: 6px; box-sizing: border-box; margin-bottom: 20px; font-weight: bold; color: #0056b3; outline: none; background: #fff;">

                            <label style="font-weight: bold; font-size: 13px; color: #004085; display: block; margin-bottom: 6px;">Lớp áp dụng (Tích chọn một hoặc nhiều):</label>
                            <div style="width: 100%; height: 180px; overflow-y: auto; padding: 10px; border: 1px solid #80bdff; border-radius: 6px; box-sizing: border-box; margin-bottom: 20px; background: #fff;">
                                ${htmlLop}
                            </div>

                            <div id="omr_student_list_panel" style="margin-top: 12px; padding: 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc;">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px;">
        <div style="font-weight: 800; color: #0f172a; font-size: 14px;">
            📋 Danh sách học sinh (SBD sẽ tô — Họ tên — Lớp)
        </div>

        <!-- Chọn Danh sách 1 / DS2 / DS3 -->
        <div id="omr_ds_selector_group" style="display: inline-flex; gap: 6px; align-items: center;">
            <span style="font-size: 12px; font-weight: 700; color: #475569;">Chọn danh sách:</span>
            <button type="button" data-ds-slot="ds1" onclick="window.ham_26_ds_chon_danh_sach('ds1')"
                style="padding: 5px 10px; border: 1px solid #0d6efd; border-radius: 5px; background: #0d6efd; color: #fff; font-weight: 700; font-size: 12px; cursor: pointer;">
                Danh sách 1
            </button>
            <button type="button" data-ds-slot="ds2" onclick="window.ham_26_ds_chon_danh_sach('ds2')"
                style="padding: 5px 10px; border: 1px solid #0d6efd; border-radius: 5px; background: #fff; color: #0d6efd; font-weight: 700; font-size: 12px; cursor: pointer;">
                DS2
            </button>
            <button type="button" data-ds-slot="ds3" onclick="window.ham_26_ds_chon_danh_sach('ds3')"
                style="padding: 5px 10px; border: 1px solid #0d6efd; border-radius: 5px; background: #fff; color: #0d6efd; font-weight: 700; font-size: 12px; cursor: pointer;">
                DS3
            </button>
        </div>
    </div>

    <!-- Nút tải file mẫu + Nút nạp file Excel -->
    <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 10px;">
        <button type="button" onclick="window.ham_26_ds_tai_file_mau()"
            style="padding: 6px 12px; background: #0284c7; color: #fff; border: none; border-radius: 5px; font-weight: 700; font-size: 12px; cursor: pointer;">
            📥 Tải file mẫu Excel
        </button>

        <label style="padding: 6px 12px; background: #198754; color: #fff; border: none; border-radius: 5px; font-weight: 700; font-size: 12px; cursor: pointer; margin: 0;">
            📂 Nạp file Excel DS
            <input type="file" id="omr_input_excel_ds" accept=".xlsx,.xls,.csv" style="display: none;"
                onchange="window.ham_26_ds_nap_file_excel(this)">
        </label>

        <button type="button" onclick="window.ham_26_ds_xoa_danh_sach_hien_tai()"
            style="padding: 6px 10px; background: #ef4444; color: #fff; border: none; border-radius: 5px; font-weight: 700; font-size: 12px; cursor: pointer;">
            🗑️ Xóa DS đang chọn
        </button>

        <span id="omr_ds_status_text" style="font-size: 12px; font-weight: 700; color: #0f766e; margin-left: auto;">
            Đang xem: Danh sách 1 (0 học sinh)
        </span>
    </div>

    <!-- Bảng hiển thị danh sách lên form -->
    <div style="max-height: 260px; overflow-y: auto; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff;">
        <table style="width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 12px;">
            <thead style="position: sticky; top: 0; background: #e2e8f0; color: #0f172a; z-index: 1;">
                <tr>
                    <th style="padding: 6px 4px; border-bottom: 1px solid #cbd5e1; width: 38px; text-align: center;">STT</th>
                    <th style="padding: 6px 6px; border-bottom: 1px solid #cbd5e1; width: 90px; text-align: left;">SBD</th>
                    <th style="padding: 6px 6px; border-bottom: 1px solid #cbd5e1; text-align: left;">Họ tên</th>
                    <th style="padding: 6px 6px; border-bottom: 1px solid #cbd5e1; width: 102px; text-align: left;">Lớp</th>
                    <th style="padding: 6px 4px; border-bottom: 1px solid #cbd5e1; width: 42px; text-align: center;">Xóa</th>
                </tr>
            </thead>
            <tbody id="omr_ds_tbody">
                <tr>
                    <td colspan="5" style="padding: 12px; text-align: center; color: #64748b;">
                        Chưa có dữ liệu. Hãy tải file mẫu hoặc chọn file Excel để nạp lên form.
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</div>

                            <div style="background: #e0f2f1; padding: 18px; border-radius: 8px; border: 1px solid #80cbc4; margin-bottom: 20px;">
                                <label style="font-weight: bold; font-size: 13px; color: #00695c; display: block; margin-bottom: 8px;">📄 Mẫu phiếu OMR (Quy định lưới quét):</label>
                                <select id="omr_mau_phieu" style="width: 100%; padding: 12px; border: 1px solid #4db6ac; border-radius: 6px; font-weight: bold; color: #00796b; outline: none; background: #fff;" onchange="window.ham_24_1a_update_mau_phieu(this.value)">
                                    <option value="bgd2025" data-img="/assets/phieu-chinh.png" data-pdf="/assets/phieu-chinh.pdf">✅ Mẫu chuẩn BGD 2025 (40-8-6)</option>
                                    <option value="tnmaker40" data-img="/assets/tnmaker-40.png" data-pdf="/assets/tnmaker-40.pdf">✅ Mẫu ngang TNMaker (40 câu)</option>
                                    <option value="phutho" data-img="/assets/phu-tho.jpg" data-pdf="/assets/phu-tho.pdf">✅ Mẫu thi HSG Phú Thọ (50-10-12)</option>
                                </select>
                            </div>

                            <label style="font-weight: bold; font-size: 13px; color: #004085; display: block; margin-bottom: 6px;">Danh sách Mã đề (Cách nhau bởi dấu phẩy):</label>
                            <input type="text" id="omr_ma_de" value="101, 102, 103, 104" placeholder="VD: 101, 102, 103, 104" style="width: 100%; padding: 12px; border: 1px solid #80bdff; border-radius: 6px; box-sizing: border-box; font-weight: bold; color: #d35400; outline: none; background: #fff;">
                        </div>

                        <!-- CỘT 2: CẤU TRÚC ĐIỂM -->
                        <div style="flex: 1; min-width: 350px; background: #fffdf5; padding: 25px; border-radius: 12px; border: 1px solid #ffeeba; box-shadow: 0 4px 10px rgba(133,100,4,0.05);">
                            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #ffeeba; padding-bottom: 10px; margin-bottom: 20px;">
                                <h4 style="margin: 0; color: #d35400; font-size: 18px;">🎯 2. Cấu trúc & Barem điểm</h4>
                                <button type="button" onclick="window.ham_24_1b_tu_dong_chia_diem()" style="padding: 6px 12px; background: #ffc107; color: #856404; border: 1px solid #ffeeba; border-radius: 6px; font-weight: bold; font-size: 12px; cursor: pointer;">
                                    ⚖️ Tự động chia hệ 10
                                </button>
                            </div>
                            
                            <fieldset style="border: 2px solid #c3e6cb; border-radius: 8px; padding: 18px; margin-bottom: 18px; background: #f1fbf4;">
                                <legend style="font-weight: bold; color: #155724; padding: 0 10px; background: #c3e6cb; border-radius: 4px; font-size: 13px;">Phần I (Trắc nghiệm 4 lựa chọn)</legend>
                                <div style="display: flex; gap: 15px;">
                                    <div style="flex: 1;"><label style="font-size: 12px; color: #155724; font-weight: bold;">Số câu:</label><input type="number" id="omr_p1_so_cau" value="12" style="width: 100%; padding: 10px; border: 1px solid #28a745; border-radius: 6px; outline: none;" oninput="window.ham_24_1b_tu_dong_chia_diem()"></div>
                                    <div style="flex: 1;"><label style="font-size: 12px; color: #155724; font-weight: bold;">Điểm/câu:</label><input type="number" id="omr_p1_diem" value="0.25" step="0.01" style="width: 100%; padding: 10px; border: 1px solid #28a745; border-radius: 6px; outline: none;"></div>
                                </div>
                            </fieldset>

                            <fieldset id="fs_p2" style="border: 2px solid #d8b6ff; border-radius: 8px; padding: 18px; margin-bottom: 18px; background: #faf5ff;">
                                <legend style="font-weight: bold; color: #4a148c; padding: 0 10px; background: #e1c4ff; border-radius: 4px; font-size: 13px;">Phần II (Câu hỏi Đúng / Sai)</legend>
                                <div style="margin-bottom: 15px;"><label style="font-size: 12px; color: #4a148c; font-weight: bold;">Số câu (Mỗi câu có 4 ý a,b,c,d):</label><input type="number" id="omr_p2_so_cau" value="4" style="width: 100%; padding: 10px; border: 1px solid #9c27b0; border-radius: 6px; outline: none;" oninput="window.ham_24_1b_tu_dong_chia_diem()"></div>
                                <div style="display: flex; gap: 8px;">
                                    <div style="flex: 1; text-align: center;"><label style="font-size: 11px; font-weight: bold;">1 ý</label><input type="number" id="omr_p2_d1" value="0.1" step="0.01" style="width: 100%; padding: 8px; border: 1px solid #ce93d8; border-radius: 4px; outline: none; text-align:center;"></div>
                                    <div style="flex: 1; text-align: center;"><label style="font-size: 11px; font-weight: bold;">2 ý</label><input type="number" id="omr_p2_d2" value="0.25" step="0.01" style="width: 100%; padding: 8px; border: 1px solid #ce93d8; border-radius: 4px; outline: none; text-align:center;"></div>
                                    <div style="flex: 1; text-align: center;"><label style="font-size: 11px; font-weight: bold;">3 ý</label><input type="number" id="omr_p2_d3" value="0.5" step="0.01" style="width: 100%; padding: 8px; border: 1px solid #ce93d8; border-radius: 4px; outline: none; text-align:center;"></div>
                                    <div style="flex: 1; text-align: center;"><label style="font-size: 11px; font-weight: bold;">4 ý (Max)</label><input type="number" id="omr_p2_d4" value="1.0" step="0.01" style="width: 100%; padding: 8px; border: 1px solid #9c27b0; border-radius: 4px; outline: none; text-align:center; background:#f3e5f5;"></div>
                                </div>
                            </fieldset>

                            <fieldset id="fs_p3" style="border: 2px solid #ffb3ba; border-radius: 8px; padding: 18px; margin-bottom: 10px; background: #fff0f1;">
                                <legend style="font-weight: bold; color: #b30000; padding: 0 10px; background: #ffb3ba; border-radius: 4px; font-size: 13px;">Phần III (Trả lời ngắn / Điền khuyết)</legend>
                                <div style="display: flex; gap: 15px;">
                                    <div style="flex: 1;"><label style="font-size: 12px; color: #b30000; font-weight: bold;">Số câu:</label><input type="number" id="omr_p3_so_cau" value="6" style="width: 100%; padding: 10px; border: 1px solid #dc3545; border-radius: 6px; outline: none;" oninput="window.ham_24_1b_tu_dong_chia_diem()"></div>
                                    <div style="flex: 1;"><label style="font-size: 12px; color: #b30000; font-weight: bold;">Điểm/câu:</label><input type="number" id="omr_p3_diem" value="0.5" step="0.01" style="width: 100%; padding: 10px; border: 1px solid #dc3545; border-radius: 6px; outline: none;"></div>
                                </div>
                            </fieldset>
                        </div>
                    </div>

                    <div style="text-align: right; margin-top: 15px; border-top: 2px solid #e9ecef; padding-top: 20px;">
                        <button id="btn_luu_nhiem_vu_omr" type="button" onclick="window.ham_24_2_luu_nhiem_vu_omr(this)" style="padding: 16px 40px; background: linear-gradient(135deg, #28a745, #218838); color: white; border: none; border-radius: 8px; font-weight: 900; font-size: 16px; cursor: pointer; box-shadow: 0 6px 12px rgba(40,167,69,0.25);">
                            🚀 TẠO BÀI THI & TIẾP TỤC ĐẾN BƯỚC 2 ➡️
                        </button>
                    </div>
                </div>
            </div>
        `;

        setTimeout(() => { window.ham_24_1a_update_mau_phieu(document.getElementById('omr_mau_phieu').value); }, 100);
    } catch (err) {
        vungLamViec.innerHTML = `<div style="color:red; text-align:center; padding:20px;">Lỗi: ${err.message}</div>`;
    }
};





// Ẩn hiện cấu trúc theo mẫu phiếu và đổi mặc định 12-4-6
window.ham_24_1a_update_mau_phieu = function (mau) {
    let p2 = document.getElementById('fs_p2');
    let p3 = document.getElementById('fs_p3');

    if (mau === 'tnmaker40') {
        p2.style.display = 'none'; document.getElementById('omr_p2_so_cau').value = 0;
        p3.style.display = 'none'; document.getElementById('omr_p3_so_cau').value = 0;
        document.getElementById('omr_p1_so_cau').value = 40;
    } else if (mau === 'phutho') {
        p2.style.display = 'block'; document.getElementById('omr_p2_so_cau').value = 10;
        p3.style.display = 'block'; document.getElementById('omr_p3_so_cau').value = 12;
        document.getElementById('omr_p1_so_cau').value = 50;
    } else {
        // Mặc định BGD2025 (Chuẩn 12 TN, 4 ĐS, 6 TLN)
        p2.style.display = 'block'; document.getElementById('omr_p2_so_cau').value = 4;
        p3.style.display = 'block'; document.getElementById('omr_p3_so_cau').value = 6;
        document.getElementById('omr_p1_so_cau').value = 12;
    }

    // Gọi tính lại ngay khi đổi mẫu phiếu
    window.ham_24_1b_tu_dong_chia_diem();
};

// Hàm tự động tính điểm theo trọng số chuẩn về hệ 10
window.ham_24_1b_tu_dong_chia_diem = function () {
    let n1 = parseInt(document.getElementById('omr_p1_so_cau').value) || 0;
    let n2 = document.getElementById('fs_p2').style.display !== 'none' ? parseInt(document.getElementById('omr_p2_so_cau').value) || 0 : 0;
    let n3 = document.getElementById('fs_p3').style.display !== 'none' ? parseInt(document.getElementById('omr_p3_so_cau').value) || 0 : 0;

    // Trọng số chuẩn của Bộ GD cho từng loại câu (Tỉ lệ 0.25 : 1.0 : 0.5)
    const w1 = 0.25, w2 = 1.0, w3 = 0.5;

    let tongTrongSo = (n1 * w1) + (n2 * w2) + (n3 * w3);
    if (tongTrongSo === 0) return;

    // Hệ số quy đổi về thang điểm 10.0
    let heSo = 10.0 / tongTrongSo;

    // Tính điểm và làm tròn 2 chữ số thập phân
    document.getElementById('omr_p1_diem').value = +(w1 * heSo).toFixed(2);

    if (n2 > 0) {
        let max_p2 = +(w2 * heSo).toFixed(2);
        document.getElementById('omr_p2_d4').value = max_p2; // Đúng 4 ý
        document.getElementById('omr_p2_d3').value = +(max_p2 * 0.5).toFixed(2);  // Đúng 3 ý (50%)
        document.getElementById('omr_p2_d2').value = +(max_p2 * 0.25).toFixed(2); // Đúng 2 ý (25%)
        document.getElementById('omr_p2_d1').value = +(max_p2 * 0.1).toFixed(2);  // Đúng 1 ý (10%)
    }

    if (n3 > 0) {
        document.getElementById('omr_p3_diem').value = +(w3 * heSo).toFixed(2);
    }
};

// Xem mẫu phiếu
window.ham_24_1c_xem_mau_phieu = function () {
    let select = document.getElementById('omr_mau_phieu');
    let selectedOption = select.options[select.selectedIndex];
    let imgUrl = selectedOption.getAttribute('data-img');

    if (!imgUrl) {
        Swal.fire('Chưa có ảnh', 'Mẫu phiếu này chưa đính kèm ảnh phôi xem trước.', 'info');
        return;
    }

    Swal.fire({
        title: `👀 BẢN XEM TRƯỚC: ${selectedOption.text}`,
        imageUrl: imgUrl,
        imageAlt: 'Mẫu phiếu OMR',
        width: '90%',
        imageWidth: '100%',
        padding: '1em',
        confirmButtonText: 'Đóng',
        confirmButtonColor: '#6c757d'
    });
};

// Tải mẫu phiếu in
window.ham_24_1d_tai_mau_phieu = function () {
    let select = document.getElementById('omr_mau_phieu');
    let selectedOption = select.options[select.selectedIndex];
    let pdfUrl = selectedOption.getAttribute('data-pdf');

    if (!pdfUrl) {
        Swal.fire('Chưa có file PDF', 'Mẫu phiếu này chưa đính kèm tệp PDF để in. Hãy kiểm tra lại thư mục /assets/', 'warning');
        return;
    }

    window.open(pdfUrl, '_blank');
};

// Tính năng Thêm mẫu mới
window.ham_24_1e_them_mau_phieu_moi = function () {
    Swal.fire({
        title: '➕ Thêm mẫu phiếu mới',
        html: `
            <div style="font-size: 14px; text-align: justify; line-height: 1.5; color: #333;">
                Để thêm một mẫu phiếu OMR mới (định dạng lưới, toạ độ góc, vùng chứa câu hỏi) đòi hỏi việc trích xuất và quy chuẩn toạ độ <b>Markers (Mốc đen)</b> qua thuật toán Homography rất phức tạp.
                <br><br>
                Hiện tại, hệ thống hỗ trợ khai báo file JS tọa độ như <i>bgd-original-sheet.js</i> hoặc <i>tnmaker-sheet.js</i>. 
                Vui lòng liên hệ quản trị viên hoặc tích hợp thêm tệp cấu trúc lưới (Geometry Array) để tự động ánh xạ nhé!
            </div>
        `,
        icon: 'info',
        confirmButtonText: 'Đã hiểu',
        confirmButtonColor: '#00796b'
    });
};



// Hiện/Ẩn 3 nút hành động khi giáo viên chọn 1 bài thi cũ
// Hiện/Ẩn 3 nút hành động và nút Xóa khi giáo viên chọn 1 bài thi cũ
window.ham_24_1h_hien_thi_nut_chuc_nang = function (val) {
    let box = document.getElementById('omr_hanh_dong_bai_cu');
    let btnXoa = document.getElementById('omr_btn_xoa_cu');

    if (val) {
        box.style.display = 'flex';
        box.style.animation = 'fadeIn 0.3s';
        if (btnXoa) btnXoa.style.display = 'block';
    } else {
        box.style.display = 'none';
        if (btnXoa) btnXoa.style.display = 'none';
    }
};

// Đổ dữ liệu từ bài thi cũ lên Form B1 để Sửa
window.ham_24_1g_load_nhiem_vu_len_form = async function () {
    let idNhiemVu = document.getElementById('omr_chon_nhiem_vu_cu').value;
    if (!idNhiemVu) return;

    Swal.fire({ title: 'Đang tải cấu hình...', didOpen: () => Swal.showLoading() });
    try {
        const { data: nvData, error: nvErr } = await _supabase.from('omr_nhiem_vu').select('*').eq('ma_nhiem_vu', idNhiemVu).single();
        if (nvErr) throw nvErr;




        // Hiện form bị ẩn lên
        document.getElementById('khu_vuc_form_b1_container').style.display = 'flex';

        document.getElementById('omr_ten_nhiem_vu').value = nvData.ten_nhiem_vu;
        document.getElementById('omr_mau_phieu').value = nvData.ma_mau_phieu;

        let arrLop = nvData.danh_sach_lop || [];
        document.querySelectorAll('.omr-chk-lop').forEach(chk => {
            chk.checked = arrLop.includes(chk.value);
        });

        let cauTruc = nvData.cau_truc_diem;
        window.ham_24_1a_update_mau_phieu(nvData.ma_mau_phieu);

        setTimeout(async () => {
            document.getElementById('omr_p1_so_cau').value = cauTruc.p1_so_cau;
            document.getElementById('omr_p1_diem').value = cauTruc.p1_diem_moi_cau;
            if (cauTruc.p2_so_cau !== undefined) document.getElementById('omr_p2_so_cau').value = cauTruc.p2_so_cau;
            if (cauTruc.p2_diem_muc_do) {
                document.getElementById('omr_p2_d1').value = cauTruc.p2_diem_muc_do[0];
                document.getElementById('omr_p2_d2').value = cauTruc.p2_diem_muc_do[1];
                document.getElementById('omr_p2_d3').value = cauTruc.p2_diem_muc_do[2];
                document.getElementById('omr_p2_d4').value = cauTruc.p2_diem_muc_do[3];
            }
            if (cauTruc.p3_so_cau !== undefined) document.getElementById('omr_p3_so_cau').value = cauTruc.p3_so_cau;
            if (cauTruc.p3_diem_moi_cau !== undefined) document.getElementById('omr_p3_diem').value = cauTruc.p3_diem_moi_cau;

            const { data: daData } = await _supabase.from('omr_dap_an').select('ma_de').eq('ma_nhiem_vu', idNhiemVu).order('ma_de', { ascending: true });
            if (daData) { document.getElementById('omr_ma_de').value = daData.map(d => d.ma_de).join(', '); }

            window.OMR_DangSuaNhiemVuId = idNhiemVu;


            if (typeof window.ham_26_ds_nap_theo_bai_thi === 'function') {
                window.ham_26_ds_nap_theo_bai_thi(nvData);
            }

            

            // Cập nhật UI báo hiệu đang sửa
            let txtTrangThai = document.getElementById('txt_trang_thai_form');
            txtTrangThai.innerText = 'ĐANG SỬA BÀI THI CŨ (BƯỚC 1)';
            txtTrangThai.style.color = '#007bff';

            let btnLuu = document.getElementById('btn_luu_nhiem_vu_omr');
            if (btnLuu) {
                btnLuu.innerHTML = '🔄 CẬP NHẬT BÀI THI NÀY ➡️';
                btnLuu.style.background = 'linear-gradient(135deg, #007bff, #0056b3)';
            }

            Swal.close();
            document.getElementById('khu_vuc_form_b1_container').scrollIntoView({ behavior: 'smooth' });
        }, 50);

    } catch (err) { Swal.fire('Lỗi', err.message, 'error'); }
};

// Chuyển hướng nhanh sang B2 hoặc B3
window.ham_24_1f_mo_nhiem_vu_cu = async function (buoc) {
    let idNhiemVu = document.getElementById('omr_chon_nhiem_vu_cu').value;
    if (!idNhiemVu) return;

    if (buoc === 'b2') {
        window.ham_24_3_mo_giao_dien_nhap_dap_an(idNhiemVu);
    } else if (buoc === 'b3') {
        Swal.fire({ title: 'Đang tải dữ liệu chấm...', didOpen: () => Swal.showLoading() });
        try {
            // Tải ngầm Data Task & Đáp án vào RAM trước khi mở Camera
            const { data: nvData, error: nvErr } = await _supabase.from('omr_nhiem_vu').select('*').eq('ma_nhiem_vu', idNhiemVu).single();
            if (nvErr) throw nvErr;
            const { data: daData, error: daErr } = await _supabase.from('omr_dap_an').select('*').eq('ma_nhiem_vu', idNhiemVu).order('ma_de', { ascending: true });
            if (daErr) throw daErr;

            window.OMR_CurrentTask = nvData;

            if (typeof window.ham_26_10_0_nap_ds_hoc_sinh_sbd_tu_db === 'function') {
                await window.ham_26_10_0_nap_ds_hoc_sinh_sbd_tu_db(nvData);
            }

            
            window.OMR_CurrentKeys = daData;
            Swal.close();
            window.ham_26_1_mo_giao_dien_cham_camera(); // Mở thẳng màn hình chấm
        } catch (err) {
            Swal.fire('Lỗi', err.message, 'error');
        }
    }
};

window.ham_24_1i_hien_form_tao_moi = function () {
    // 1. Hiển thị form B1 lên
    document.getElementById('khu_vuc_form_b1_container').style.display = 'flex';

    // 2. Trả lại trạng thái UI cho việc Tạo mới
    let txtTrangThai = document.getElementById('txt_trang_thai_form');
    txtTrangThai.innerText = 'ĐANG TẠO MỚI BÀI THI (BƯỚC 1)';
    txtTrangThai.style.color = '#28a745';

    let btnLuu = document.getElementById('btn_luu_nhiem_vu_omr');
    if (btnLuu) {
        btnLuu.innerHTML = '🚀 TẠO BÀI THI & TIẾP TỤC ĐẾN BƯỚC 2 ➡️';
        btnLuu.style.background = 'linear-gradient(135deg, #28a745, #218838)';
    }

    // 3. Xóa rỗng các trường để tạo mới
    window.OMR_DangSuaNhiemVuId = null;
    document.getElementById('omr_chon_nhiem_vu_cu').value = "";
    window.ham_24_1h_hien_thi_nut_chuc_nang(""); // Ẩn các nút thao tác bài cũ
    document.getElementById('omr_ten_nhiem_vu').value = "";
    document.getElementById('omr_ma_de').value = "101, 102, 103, 104";

    // Cuộn xuống
    document.getElementById('khu_vuc_form_b1_container').scrollIntoView({ behavior: 'smooth' });
};


// ==============================================================================
// HÀM XÓA BÀI THI KHỎI DATABASE
// ==============================================================================
// window.ham_xoa_bai_thi = async function (idBaiThi) {
//     if (!idBaiThi) {
//         Swal.fire('Lỗi', 'Không tìm thấy mã nhiệm vụ để xóa!', 'error');
//         return;
//     }

//     let xacNhan = await Swal.fire({
//         title: 'Thầy có chắc chắn muốn xóa?',
//         text: "Bài thi này và toàn bộ đáp án của nó sẽ bị xóa vĩnh viễn khỏi hệ thống!",
//         icon: 'warning',
//         showCancelButton: true,
//         confirmButtonColor: '#dc3545',
//         cancelButtonColor: '#6c757d',
//         confirmButtonText: '🗑️ Có, xóa ngay!',
//         cancelButtonText: 'Hủy bỏ'
//     });

//     if (xacNhan.isConfirmed) {
//         try {
//             Swal.fire({
//                 title: 'Đang xóa dữ liệu...',
//                 allowOutsideClick: false,
//                 didOpen: () => { Swal.showLoading(); }
//             });

//             // Lệnh xóa từ bảng omr_nhiem_vu (Supabase Cascade sẽ tự động xóa đáp án liên quan nếu CSDL cấu hình đúng)
//             const { error } = await _supabase
//                 .from('omr_nhiem_vu')
//                 .delete()
//                 .eq('ma_nhiem_vu', idBaiThi);

//             if (error) throw error;

//             Swal.fire({
//                 toast: true,
//                 position: 'top-end',
//                 icon: 'success',
//                 title: 'Đã xóa bài thi thành công!',
//                 showConfirmButton: false,
//                 timer: 2000
//             });

//             // Tải lại giao diện tạo bài thi để cập nhật danh sách Dropdown
//             setTimeout(() => {
//                 window.ham_24_1_mo_giao_dien_tao_nhiem_vu_omr();
//             }, 1000);

//         } catch (err) {
//             Swal.fire('Lỗi xóa bài thi', err.message, 'error');
//             console.error("Lỗi Supabase khi xóa:", err);
//         }
//     }
// };


window.ham_xoa_bai_thi = async function (idBaiThi) {
    if (!idBaiThi) {
        Swal.fire('Lỗi', 'Không tìm thấy mã nhiệm vụ để xóa!', 'error');
        return;
    }

    if (typeof window.ham_26_12_xoa_lien_ket_nhiem_vu === 'function') {
        try {
            Swal.fire({
                title: 'Đang kiểm tra liên kết...',
                allowOutsideClick: false,
                didOpen: () => { Swal.showLoading(); }
            });
            const daXoa = await window.ham_26_12_xoa_lien_ket_nhiem_vu({ maOmr: idBaiThi });
            Swal.close();
            if (!daXoa) return;

            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Đã xóa bài thi OMR & nhiệm vụ TN liên kết!',
                showConfirmButton: false,
                timer: 2000
            });
            setTimeout(() => {
                window.ham_24_1_mo_giao_dien_tao_nhiem_vu_omr();
            }, 1000);
            return;
        } catch (err) {
            Swal.fire('Lỗi xóa bài thi', err.message, 'error');
            console.error("Lỗi xóa liên kết OMR/TN:", err);
            return;
        }
    }

    let xacNhan = await Swal.fire({
        title: 'Thầy có chắc chắn muốn xóa?',
        text: "Bài thi này và toàn bộ đáp án của nó sẽ bị xóa vĩnh viễn khỏi hệ thống!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#6c757d',
        confirmButtonText: '🗑️ Có, xóa ngay!',
        cancelButtonText: 'Hủy bỏ'
    });

    if (xacNhan.isConfirmed) {
        try {
            Swal.fire({
                title: 'Đang xóa dữ liệu...',
                allowOutsideClick: false,
                didOpen: () => { Swal.showLoading(); }
            });

            const { error } = await _supabase
                .from('omr_nhiem_vu')
                .delete()
                .eq('ma_nhiem_vu', idBaiThi);

            if (error) throw error;

            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Đã xóa bài thi thành công!',
                showConfirmButton: false,
                timer: 2000
            });

            setTimeout(() => {
                window.ham_24_1_mo_giao_dien_tao_nhiem_vu_omr();
            }, 1000);
        } catch (err) {
            Swal.fire('Lỗi xóa bài thi', err.message, 'error');
            console.error("Lỗi Supabase khi xóa:", err);
        }
    }
};




// ==============================================================================
// KHỐI 24.2: XỬ LÝ LƯU NHIỆM VỤ VÀ TẠO MÃ ĐỀ TRỐNG
// ==============================================================================
window.ham_24_2_luu_nhiem_vu_omr = async function (btn) {
    let ten = document.getElementById('omr_ten_nhiem_vu').value.trim();
    let ma_mau_phieu = document.getElementById('omr_mau_phieu').value;
    let p1_so = parseInt(document.getElementById('omr_p1_so_cau').value) || 0;
    let p1_diem = parseFloat(document.getElementById('omr_p1_diem').value) || 0;
    let p2_so = parseInt(document.getElementById('omr_p2_so_cau').value) || 0;
    let p3_so = parseInt(document.getElementById('omr_p3_so_cau').value) || 0;
    let p3_diem = parseFloat(document.getElementById('omr_p3_diem').value) || 0;

    let d1 = parseFloat(document.getElementById('omr_p2_d1').value) || 0;
    let d2 = parseFloat(document.getElementById('omr_p2_d2').value) || 0;
    let d3 = parseFloat(document.getElementById('omr_p2_d3').value) || 0;
    let d4 = parseFloat(document.getElementById('omr_p2_d4').value) || 0;

    let checkboxes = document.querySelectorAll('.omr-chk-lop:checked');
    let arrLop = Array.from(checkboxes).map(chk => chk.value);
    let rawMaDe = document.getElementById('omr_ma_de').value.trim();

    if (!ten) { Swal.fire('Cảnh báo', 'Vui lòng nhập tên bài thi!', 'warning'); return; }
    if (!rawMaDe) { Swal.fire('Cảnh báo', 'Vui lòng nhập ít nhất 1 mã đề!', 'warning'); return; }
    if (arrLop.length === 0) { Swal.fire('Cảnh báo', 'Vui lòng chọn ít nhất 1 lớp hoặc Vãng lai!', 'warning'); return; }

    let arrMaDe = rawMaDe.split(',').map(m => m.trim()).filter(m => m);
    let cau_truc = {
        p1_so_cau: p1_so, p1_diem_moi_cau: p1_diem,
        p2_so_cau: p2_so, p2_diem_muc_do: [d1, d2, d3, d4],
        p3_so_cau: p3_so, p3_diem_moi_cau: p3_diem
    };


    const slotDs = ['ds1', 'ds2', 'ds3'].includes(window.OMR_ActiveDsSlot)
        ? window.OMR_ActiveDsSlot
        : 'ds1';
    const storeDs = window.OMR_StudentListsStore || { ds1: [], ds2: [], ds3: [] };
    const listDsHienTai = Array.isArray(storeDs[slotDs]) ? storeDs[slotDs] : [];


    const oldText = btn.innerHTML;
    btn.innerHTML = "⏳ ĐANG LƯU BÀI THI...";
    btn.disabled = true;

    try {
        let idNhiemVu = window.OMR_DangSuaNhiemVuId;

        if (idNhiemVu) {
            // NẾU LÀ SỬA (UPDATE)
            // const { error: nvError } = await _supabase.from('omr_nhiem_vu')
            //     .update({ ten_nhiem_vu: ten, ma_mau_phieu: ma_mau_phieu, danh_sach_lop: arrLop, cau_truc_diem: cau_truc })
            //     .eq('ma_nhiem_vu', idNhiemVu);
            // if (nvError) throw nvError;

            const { error: nvError } = await _supabase.from('omr_nhiem_vu')
                .update({
                    ten_nhiem_vu: ten,
                    ma_mau_phieu: ma_mau_phieu,
                    danh_sach_lop: arrLop,
                    cau_truc_diem: cau_truc,
                    ds_hoc_sinh_slot: slotDs,
                    ds_hoc_sinh_cac_nhom: storeDs,
                    danh_sach_hoc_sinh: listDsHienTai
                })
                .eq('ma_nhiem_vu', idNhiemVu);
            if (nvError) throw nvError;

            if (typeof window.ham_26_ds_luu_theo_bai_thi === 'function') {
                window.ham_26_ds_luu_theo_bai_thi({ ma_nhiem_vu: idNhiemVu, ten_nhiem_vu: ten });
            }


            // Xử lý chèn thêm mã đề nếu Giáo viên gõ thêm mã mới
            const { data: existDa } = await _supabase.from('omr_dap_an').select('ma_de').eq('ma_nhiem_vu', idNhiemVu);
            let existMaDe = existDa ? existDa.map(d => d.ma_de) : [];
            let newMaDe = arrMaDe.filter(m => !existMaDe.includes(m));

            if (newMaDe.length > 0) {
                let arrDapAnNew = newMaDe.map(ma => ({
                    ma_nhiem_vu: idNhiemVu, ma_de: ma, dap_an_p1: '-'.repeat(p1_so), dap_an_p2: Array(p2_so).fill('----'), dap_an_p3: Array(p3_so).fill('')
                }));
                await _supabase.from('omr_dap_an').insert(arrDapAnNew);
            }

            Swal.fire('Thành công', 'Đã cập nhật xong cấu hình. Chuyển sang xem Đáp án!', 'success').then(() => {
                window.ham_24_3_mo_giao_dien_nhap_dap_an(idNhiemVu);
            });

        } else {
            // NẾU LÀ TẠO MỚI (INSERT)
            const { data: nvData, error: nvError } = await _supabase.from('omr_nhiem_vu').insert([{
                ten_nhiem_vu: ten, ma_mau_phieu: ma_mau_phieu, danh_sach_lop: arrLop, cau_truc_diem: cau_truc
            }]).select();
            if (nvError) throw nvError;

            idNhiemVu = nvData[0].ma_nhiem_vu;

            if (typeof window.ham_26_ds_luu_theo_bai_thi === 'function') {
                window.ham_26_ds_luu_theo_bai_thi({ ma_nhiem_vu: idNhiemVu, ten_nhiem_vu: ten });
            }


            let arrDapAn = arrMaDe.map(ma => ({
                ma_nhiem_vu: idNhiemVu, ma_de: ma, dap_an_p1: '-'.repeat(p1_so), dap_an_p2: Array(p2_so).fill('----'), dap_an_p3: Array(p3_so).fill('')
            }));
            const { error: daError } = await _supabase.from('omr_dap_an').insert(arrDapAn);
            if (daError) throw daError;

            Swal.fire('Khởi tạo thành công!', 'Chuyển sang Bước 2: Nhập Đáp Án.', 'success').then(() => {
                window.ham_24_3_mo_giao_dien_nhap_dap_an(idNhiemVu);
            });
        }
    } catch (error) {
        Swal.fire('Lỗi', error.message, 'error');
    } finally {
        btn.innerHTML = oldText;
        btn.disabled = false;
    }
};




window.ham_24_3_mo_giao_dien_nhap_dap_an = async function (idNhiemVu) {
    if (!document.getElementById('omr-bubble-styles')) {
        const style = document.createElement('style');
        style.id = 'omr-bubble-styles';
        style.innerHTML = `
            .omr-card { background: #fff; border: 1px solid #17a2b8; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); overflow: hidden; box-sizing: border-box; }
            .omr-card-header { background: #e0f7fa; padding: 10px 15px; border-bottom: 1px solid #b2ebf2; display: flex; justify-content: space-between; align-items: center; }
            .omr-card-body { padding: 15px; display: flex; flex-direction: column; gap: 15px; box-sizing: border-box; }
            
            .omr-p1-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 6px; }
            .omr-q-row { display: flex; align-items: center; gap: 4px; padding: 4px; border: 1px solid #f1f3f5; background: #fafbfc; border-radius: 4px; }
            .omr-q-num { font-weight: bold; color: #495057; width: 22px; font-size: 13px; text-align: right; flex-shrink: 0; }
            
            .omr-p2-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px; }
            .omr-p2-item { border: 1px solid #e9ecef; border-radius: 6px; padding: 8px; background: #fff; box-sizing: border-box; }
            .omr-p2-row { display: flex; justify-content: space-between; margin-top: 5px; flex-wrap: wrap; gap: 8px; }
            .omr-p2-col { display: flex; flex-direction: column; align-items: center; gap: 4px; }
            
            .omr-p3-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 10px; }
            
            .omr-dot-sm { width: 22px; height: 22px; border-radius: 50%; border: 1px solid #adb5bd; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: bold; color: #6c757d; cursor: pointer; user-select: none; background: #fff; flex-shrink: 0; }
            .omr-dot-sm:hover { background: #e2e6ea; }
            .omr-dot-sm.selected-p1 { background: #28a745; border-color: #28a745; color: #fff; }
            .omr-dot-sm.selected-p2 { background: #6f42c1; border-color: #6f42c1; color: #fff; }

            @media (max-width: 600px) {
                .omr-p2-grid { grid-template-columns: 1fr; }
                .omr-p2-row { flex-direction: column; gap: 6px; }
                .omr-p2-col { flex-direction: row; justify-content: flex-start; gap: 20px; width: 100%; border-bottom: 1px dotted #ccc; padding-bottom: 8px; align-items: center; }
                .omr-p2-col:last-child { border-bottom: none; padding-bottom: 0; }
                .omr-p2-col > span { width: 25px; display: inline-block; }
            }
        `;
        document.head.appendChild(style);
    }

    const vungLamViec = document.getElementById('vung-lam-viec-chi-tiet');
    if (!vungLamViec) return;
    vungLamViec.innerHTML = '<div style="padding:40px; text-align:center; color:#17a2b8;">⏳ Đang tải dữ liệu bài thi...</div>';

    try {
        const { data: nvData, error: nvErr } = await _supabase.from('omr_nhiem_vu').select('*').eq('ma_nhiem_vu', idNhiemVu).single();
        if (nvErr) throw nvErr;
        const { data: daData, error: daErr } = await _supabase.from('omr_dap_an').select('*').eq('ma_nhiem_vu', idNhiemVu).order('ma_de', { ascending: true });
        if (daErr) throw daErr;

        window.OMR_CurrentTask = nvData;
        window.OMR_CurrentKeys = daData;

        vungLamViec.innerHTML = `
            <div style="padding: 10px; animation: fadeIn 0.3s; max-width: 100%; overflow-x: hidden;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #17a2b8; padding-bottom: 12px; margin-bottom: 15px;">
                    <h3 style="color: #0056b3; margin: 0; font-size: 16px;">🔑 BƯỚC 2: CẤU HÌNH ĐÁP ÁN CHI TIẾT</h3>
                    <button onclick="ham_24_1_mo_giao_dien_tao_nhiem_vu_omr()" style="padding: 6px 10px; background: #6c757d; color: white; border: none; border-radius: 4px; font-size: 12px;">⬅️ Quay lại</button>
                </div>

                <!-- THANH CÔNG CỤ SIÊU GỌN -->
                <div style="background: #e9ecef; padding: 15px; border-radius: 8px; margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px; width: 100%; box-sizing: border-box;">
                    <div style="font-weight: bold; color: #495057; font-size: 14px;">
                        📚 ĐANG HIỂN THỊ TẤT CẢ ${daData.length} MÃ ĐỀ
                    </div>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap; width: 100%; justify-content: flex-end;">
                        <button onclick="window.ham_24_3d_tai_excel_mau()" style="padding: 8px 15px; background: #17a2b8; color: white; border: none; border-radius: 4px; font-size:12px; font-weight:bold;">📥 Tải Excel Mẫu</button>
                        <label style="padding: 8px 15px; background: #6f42c1; color: white; border: none; border-radius: 4px; font-size:12px; font-weight:bold; cursor: pointer; margin:0;">
                            📤 Nhập Excel
                            <input type="file" accept=".xlsx, .xls" style="display:none;" onchange="window.ham_24_3e_doc_excel_dap_an(this)">
                        </label>
                        <button onclick="window.ham_24_5b_luu_tat_ca_dap_an()" style="padding: 8px 15px; background: #dc3545; color: white; border: none; border-radius: 4px; font-size:12px; font-weight:bold;">💾 LƯU TẤT CẢ</button>
                        <button type="button" onclick="window.ham_26_12_cap_nhat_phieu_cham_theo_key_moi(window.OMR_CurrentTask?.ma_nhiem_vu, this)" style="padding: 8px 15px; background: #0d6efd; color: white; border: none; border-radius: 4px; font-size:12px; font-weight:bold; cursor:pointer;">🔄 Cập nhật phiếu chấm</button>
                    </div>
                </div>

                <!-- VÙNG CHỨA CARD MÃ ĐỀ (Xếp dọc liên tục) -->
                <div id="omr_vung_chua_ma_de" style="min-height: 200px; width: 100%;"></div>
                
                <!-- BỔ SUNG CÁC NÚT DƯỚI CÙNG (LƯU VÀ CHẤM) ĐỂ TIỆN THAO TÁC -->
                <div style="display: flex; flex-direction: column; gap: 15px; text-align: center; margin-top: 25px; padding-top: 20px; border-top: 2px dashed #ccc;">
                    <button onclick="window.ham_24_5b_luu_tat_ca_dap_an()" style="width: 100%; padding: 15px 10px; background: #dc3545; color: white; border: none; border-radius: 8px; font-weight: 900; font-size: 15px; cursor: pointer; box-shadow: 0 4px 6px rgba(220,53,69,0.3); text-transform: uppercase;">
                        💾 LƯU ĐÁP ÁN TẤT CẢ CÁC MÃ ĐỀ
                    </button>
                    
                    <button onclick="window.ham_26_1_mo_giao_dien_cham_camera()" style="width: 100%; padding: 15px 10px; background: #fd7e14; color: white; border: none; border-radius: 8px; font-weight: 900; font-size: 15px; cursor: pointer; box-shadow: 0 4px 6px rgba(253,126,20,0.3); text-transform: uppercase;">
                        📸 VÀO MÀN HÌNH CHẤM
                    </button>
                </div>
            </div>
        `;
        window.ham_24_3h_render_toan_bo_ui();

    } catch (err) {
        vungLamViec.innerHTML = `<div style="color:red; text-align:center; padding:20px;">Lỗi: ${err.message}</div>`;
    }
};


window.ham_24_3a_render_khung_bubble = function (p1_so, p2_so, p3_so) {
    let htmlP1 = '';
    for (let i = 1; i <= p1_so; i++) {
        htmlP1 += `
            <div class="omr-q-row" id="p1_row_${i}">
                <div class="omr-q-num">${i}.</div>
                <div class="omr-dot p1-dot" data-q="${i}" data-val="A">A</div>
                <div class="omr-dot p1-dot" data-q="${i}" data-val="B">B</div>
                <div class="omr-dot p1-dot" data-q="${i}" data-val="C">C</div>
                <div class="omr-dot p1-dot" data-q="${i}" data-val="D">D</div>
            </div>
        `;
    }
    document.getElementById('omr_da_vung_p1').innerHTML = htmlP1;

    let htmlP2 = '';
    for (let i = 1; i <= p2_so; i++) {
        htmlP2 += `
            <div style="background: #fff; padding: 10px; border-radius: 6px; border: 1px solid #d8b6ff;">
                <div style="font-weight: bold; color: #4a148c; border-bottom: 1px solid #f3e5f5; padding-bottom: 5px; margin-bottom: 5px;">Câu ${i}</div>
                ${['a', 'b', 'c', 'd'].map((char, index) => `
                    <div class="omr-p2-group">
                        <b style="color: #6c757d; font-size: 13px; width:20px;">${char})</b>
                        <div style="display:flex; gap:10px;">
                            <div class="omr-dot p2-dot" data-q="${i}" data-sub="${index}" data-val="Đ">Đ</div>
                            <div class="omr-dot p2-dot" data-q="${i}" data-sub="${index}" data-val="S">S</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    document.getElementById('omr_da_vung_p2').innerHTML = htmlP2;

    let htmlP3 = '';
    for (let i = 1; i <= p3_so; i++) {
        htmlP3 += `
            <label style="display:flex; flex-direction:column; gap:4px; font-weight:bold; font-size:12px; color:#b30000;">
                Câu ${i}:
                <input type="text" id="p3_input_${i}" placeholder="VD: -1,2" style="padding:8px; border:1px solid #ffb3ba; border-radius:4px; outline:none; text-align:center; font-weight:bold; color:#dc3545;">
            </label>
        `;
    }
    document.getElementById('omr_da_vung_p3').innerHTML = htmlP3;

    document.querySelectorAll('.p1-dot').forEach(dot => {
        dot.addEventListener('click', function () {
            let q = this.getAttribute('data-q');
            document.querySelectorAll(`.p1-dot[data-q="${q}"]`).forEach(d => d.classList.remove('selected-p1'));
            this.classList.add('selected-p1');
            window.ham_24_3c_dong_bo_nguoc_tu_bubble_ve_input();
        });
    });

    document.querySelectorAll('.p2-dot').forEach(dot => {
        dot.addEventListener('click', function () {
            let q = this.getAttribute('data-q');
            let sub = this.getAttribute('data-sub');
            document.querySelectorAll(`.p2-dot[data-q="${q}"][data-sub="${sub}"]`).forEach(d => d.classList.remove('selected-p2'));
            this.classList.add('selected-p2');
        });
    });
};

window.ham_24_3b_xu_ly_nhap_nhanh_p1 = function (chuoi, tongSoCau) {
    let cleanStr = chuoi.toUpperCase().replace(/[^ABCD]/g, '');
    for (let i = 1; i <= tongSoCau; i++) {
        let char = cleanStr[i - 1];
        document.querySelectorAll(`.p1-dot[data-q="${i}"]`).forEach(d => d.classList.remove('selected-p1'));
        if (char) {
            let targetDot = document.querySelector(`.p1-dot[data-q="${i}"][data-val="${char}"]`);
            if (targetDot) targetDot.classList.add('selected-p1');
        }
    }
};

window.ham_24_3c_dong_bo_nguoc_tu_bubble_ve_input = function () {
    let tongSoCau = window.OMR_CurrentTask.cau_truc_diem.p1_so_cau;
    let str = "";
    for (let i = 1; i <= tongSoCau; i++) {
        let selected = document.querySelector(`.p1-dot[data-q="${i}"].selected-p1`);
        str += selected ? selected.getAttribute('data-val') : "-";
    }
    document.getElementById('omr_da_nhap_nhanh').value = str.replace(/-+$/, '');
};

// ==============================================================================
// KHỐI 24.4: XỬ LÝ LOAD / LƯU DATA ĐÁP ÁN
// ==============================================================================

window.ham_24_4_load_dap_an_len_ui = function (maDe) {
    let daData = window.OMR_CurrentKeys.find(k => k.ma_de === maDe);
    if (!daData) return;

    let cauTruc = window.OMR_CurrentTask.cau_truc_diem;

    document.getElementById('omr_da_nhap_nhanh').value = daData.dap_an_p1.replace(/-/g, '');
    window.ham_24_3b_xu_ly_nhap_nhanh_p1(daData.dap_an_p1, cauTruc.p1_so_cau);

    document.querySelectorAll('.p2-dot').forEach(d => d.classList.remove('selected-p2'));
    let arrP2 = daData.dap_an_p2 || [];
    for (let i = 1; i <= cauTruc.p2_so_cau; i++) {
        let chuoi4Y = arrP2[i - 1] || "----";
        for (let sub = 0; sub < 4; sub++) {
            let char = chuoi4Y[sub];
            if (char === 'Đ' || char === 'S') {
                document.querySelector(`.p2-dot[data-q="${i}"][data-sub="${sub}"][data-val="${char}"]`)?.classList.add('selected-p2');
            }
        }
    }

    let arrP3 = daData.dap_an_p3 || [];
    for (let i = 1; i <= cauTruc.p3_so_cau; i++) {
        let input = document.getElementById(`p3_input_${i}`);
        if (input) input.value = arrP3[i - 1] || '';
    }
};

window.ham_24_5_luu_dap_an_vao_db = async function () {
    let maDe = document.getElementById('omr_da_chon_ma_de').value;
    let cauTruc = window.OMR_CurrentTask.cau_truc_diem;

    let strP1 = "";
    for (let i = 1; i <= cauTruc.p1_so_cau; i++) {
        let sel = document.querySelector(`.p1-dot[data-q="${i}"].selected-p1`);
        strP1 += sel ? sel.getAttribute('data-val') : "-";
    }

    let arrP2 = [];
    for (let i = 1; i <= cauTruc.p2_so_cau; i++) {
        let chuoi4Y = "";
        for (let sub = 0; sub < 4; sub++) {
            let sel = document.querySelector(`.p2-dot[data-q="${i}"][data-sub="${sub}"].selected-p2`);
            chuoi4Y += sel ? sel.getAttribute('data-val') : "-";
        }
        arrP2.push(chuoi4Y);
    }

    let arrP3 = [];
    for (let i = 1; i <= cauTruc.p3_so_cau; i++) {
        let val = document.getElementById(`p3_input_${i}`).value.trim();
        arrP3.push(val);
    }

    try {
        Swal.fire({ title: 'Đang lưu...', didOpen: () => Swal.showLoading() });
        const { error } = await _supabase.from('omr_dap_an')
            .update({ dap_an_p1: strP1, dap_an_p2: arrP2, dap_an_p3: arrP3 })
            .eq('ma_nhiem_vu', window.OMR_CurrentTask.ma_nhiem_vu)
            .eq('ma_de', maDe);

        if (error) throw error;

        let idx = window.OMR_CurrentKeys.findIndex(k => k.ma_de === maDe);
        if (idx !== -1) {
            window.OMR_CurrentKeys[idx].dap_an_p1 = strP1;
            window.OMR_CurrentKeys[idx].dap_an_p2 = arrP2;
            window.OMR_CurrentKeys[idx].dap_an_p3 = arrP3;
        }

        Swal.fire('Thành công!', `Đã lưu đáp án cho Mã đề ${maDe}`, 'success');
    } catch (err) {
        Swal.fire('Lỗi', err.message, 'error');
    }
};


// ==============================================================================
// KHỐI EXCEL: TẢI TEMPLATE, NHẬP ĐÁP ÁN TỰ ĐỘNG VÀ BULK SAVE
// Tải file mẫu dựa trên cấu trúc vừa tạo (Đã tích hợp Style Màu sắc & Khung viền)
window.ham_24_3d_tai_excel_mau = function () {
    if (typeof XLSX === 'undefined') {
        Swal.fire('Lỗi thư viện', 'Vui lòng chèn thẻ script của xlsx-js-style vào file HTML.', 'error');
        return;
    }

    let cauTruc = window.OMR_CurrentTask.cau_truc_diem;
    let maDeList = window.OMR_CurrentKeys.map(k => k.ma_de);

    // Cấu hình Style giống hệt file DAP-AN-NEW.xlsx của Thầy
    const border = {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
    };

    const headerStyle = { font: { bold: true }, alignment: { horizontal: "center", vertical: "center" }, border: border };
    const redBoldStyle = { font: { bold: true, color: { rgb: "FF0000" } }, alignment: { horizontal: "center", vertical: "center" }, border: border };
    const normalStyle = { font: { bold: false, color: { rgb: "000000" } }, alignment: { horizontal: "center", vertical: "center" }, border: border };

    let data = [];

    // Tạo Hàng Tiêu Đề
    data.push([
        { v: "Mã đề", s: headerStyle },
        { v: "Câu hỏi", s: headerStyle },
        { v: "Đáp án", s: headerStyle },
        { v: "Điểm", s: headerStyle }
    ]);

    maDeList.forEach(maDe => {
        // Gen Phần 1 (A/B/C/D)
        for (let i = 1; i <= cauTruc.p1_so_cau; i++) {
            data.push([
                { v: maDe, s: redBoldStyle },
                { v: i, t: 'n', s: redBoldStyle },
                { v: "A", s: redBoldStyle },
                { v: cauTruc.p1_diem_moi_cau, t: 'n', s: normalStyle }
            ]);
        }
        // Gen Phần 2 (Đúng/Sai)
        for (let i = 1; i <= cauTruc.p2_so_cau; i++) {
            data.push([
                { v: maDe, s: redBoldStyle },
                { v: i, t: 'n', s: redBoldStyle },
                { v: "ĐSĐS", s: redBoldStyle },
                { v: cauTruc.p2_diem_muc_do.join(" "), s: normalStyle }
            ]);
        }
        // Gen Phần 3 (Trả lời ngắn)
        for (let i = 1; i <= cauTruc.p3_so_cau; i++) {
            data.push([
                { v: maDe, s: redBoldStyle },
                { v: i, t: 'n', s: redBoldStyle },
                { v: "1,5", s: redBoldStyle },
                { v: cauTruc.p3_diem_moi_cau, t: 'n', s: normalStyle }
            ]);
        }
    });

    const ws = XLSX.utils.aoa_to_sheet(data);

    // Căn chỉnh độ rộng cột giống y hệt file Excel Thầy gửi
    ws['!cols'] = [{ wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 18 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DapAn");

    // Lưu file tên chuẩn
    XLSX.writeFile(wb, `DAP-AN-MAU-${window.OMR_CurrentTask.ma_nhiem_vu.substring(0, 6).toUpperCase()}.xlsx`);
};




window.ham_24_3e_doc_excel_dap_an = function (input) {
    let file = input.files[0];
    if (!file) return;

    if (typeof XLSX === 'undefined') {
        Swal.fire({ title: 'Lỗi thư viện', text: 'Vui lòng cài đặt thư viện xlsx-js-style.', icon: 'error', width: '90%' });
        return;
    }

    let reader = new FileReader();
    reader.onload = function (e) {
        try {
            let data = new Uint8Array(e.target.result);
            let wb = XLSX.read(data, { type: 'array' });
            let ws = wb.Sheets[wb.SheetNames[0]];
            let jsonData = XLSX.utils.sheet_to_json(ws);

            let cauTruc = window.OMR_CurrentTask.cau_truc_diem;
            let keysByMaDe = {};

            let currentMaDe = null;
            let p1Idx = 0, p2Idx = 0, p3Idx = 0;

            jsonData.forEach(row => {
                let maDe = String(row['Mã đề']).trim();
                let dapAn = String(row['Đáp án']).trim().toUpperCase();

                if (maDe !== currentMaDe) {
                    currentMaDe = maDe;
                    p1Idx = 0; p2Idx = 0; p3Idx = 0;
                    if (!keysByMaDe[maDe]) keysByMaDe[maDe] = { p1: "", p2: [], p3: [] };
                }

                if (p1Idx < cauTruc.p1_so_cau) {
                    keysByMaDe[maDe].p1 += (dapAn.charAt(0) || "-");
                    p1Idx++;
                } else if (p2Idx < cauTruc.p2_so_cau) {
                    let d = dapAn.replace(/D/g, 'Đ').replace(/[^ĐS]/g, '');
                    d = (d + "----").substring(0, 4);
                    keysByMaDe[maDe].p2.push(d);
                    p2Idx++;
                } else if (p3Idx < cauTruc.p3_so_cau) {
                    keysByMaDe[maDe].p3.push(dapAn);
                    p3Idx++;
                }
            });

            let numUpdated = 0;
            for (let maDe in keysByMaDe) {
                let idx = window.OMR_CurrentKeys.findIndex(k => k.ma_de === maDe);
                if (idx !== -1) {
                    window.OMR_CurrentKeys[idx].dap_an_p1 = keysByMaDe[maDe].p1;
                    window.OMR_CurrentKeys[idx].dap_an_p2 = keysByMaDe[maDe].p2;
                    window.OMR_CurrentKeys[idx].dap_an_p3 = keysByMaDe[maDe].p3;
                    numUpdated++;
                }
            }

            // XÓA PHẦN ĐỔI CHẾ ĐỘ Ở ĐÂY VÌ MẶC ĐỊNH LUÔN LÀ "TẤT CẢ" RỒI
            window.ham_24_3h_render_toan_bo_ui();

            Swal.fire({
                title: '<span style="font-size: 18px;">Tải đáp án thành công!</span>',
                html: `<div style="font-size: 13px; line-height: 1.5;">Đã nạp đáp án cho <b>${numUpdated} mã đề</b>.<br><br><span style="color:#dc3545; font-weight:bold;">Hãy bấm "LƯU TẤT CẢ" (Nút màu đỏ) để lưu chính thức!</span></div>`,
                icon: 'success',
                width: '90%',
                padding: '1em'
            });

        } catch (error) {
            Swal.fire({ title: 'Lỗi định dạng', text: 'Không thể đọc file: ' + error.message, icon: 'error', width: '90%' });
        }

        input.value = "";
    };
    reader.readAsArrayBuffer(file);
};





window.ham_24_3h_render_toan_bo_ui = function () {
    let container = document.getElementById('omr_vung_chua_ma_de');
    let cauTruc = window.OMR_CurrentTask.cau_truc_diem;
    let keysToRender = window.OMR_CurrentKeys;

    if (keysToRender.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding: 40px; background:#f8f9fa; border-radius:8px; color:#6c757d; font-style:italic;">Chưa có mã đề nào. Hãy nhập tên mã đề ở phía trên để bắt đầu!</div>';
        return;
    }

    let htmlAll = '';
    keysToRender.forEach(kData => {
        let maDe = kData.ma_de;

        // --- PHẦN I (BÊN TRÁI) ---
        let htmlP1 = '';
        if (cauTruc.p1_so_cau > 0) {
            let p1Dots = "";
            for (let i = 1; i <= cauTruc.p1_so_cau; i++) {
                let char = (kData.dap_an_p1 || "").charAt(i - 1) || "-";
                p1Dots += `
                    <div class="omr-q-row">
                        <div class="omr-q-num">${i}.</div>
                        <div class="omr-dot-sm p1-dot-${maDe} ${char === 'A' ? 'selected-p1' : ''}" data-made="${maDe}" data-q="${i}" data-val="A">A</div>
                        <div class="omr-dot-sm p1-dot-${maDe} ${char === 'B' ? 'selected-p1' : ''}" data-made="${maDe}" data-q="${i}" data-val="B">B</div>
                        <div class="omr-dot-sm p1-dot-${maDe} ${char === 'C' ? 'selected-p1' : ''}" data-made="${maDe}" data-q="${i}" data-val="C">C</div>
                        <div class="omr-dot-sm p1-dot-${maDe} ${char === 'D' ? 'selected-p1' : ''}" data-made="${maDe}" data-q="${i}" data-val="D">D</div>
                    </div>`;
            }
            htmlP1 = `
                <div style="flex: 1.5; min-width: 300px; background: #f8fbff; padding: 20px; border-radius: 8px; border: 1px solid #b8daff;">
                    <h4 style="margin: 0 0 15px 0; color: #0056b3;">Phần I (${cauTruc.p1_so_cau} câu) - A/B/C/D</h4>
                    <div style="margin-bottom: 15px;">
                        <label style="font-size: 12px; font-weight: bold; color: #dc3545;">⚡ Nhập nhanh (Paste chuỗi ABCD):</label>
                        <input type="text" id="omr_nhap_nhanh_${maDe}" value="${(kData.dap_an_p1 || '').replace(/-/g, '')}" placeholder="Nhập nhanh ABCD..." style="width: 100%; padding: 10px; border: 1px dashed #dc3545; border-radius: 6px; font-weight: bold; text-transform: uppercase; outline: none; box-sizing: border-box;" oninput="window.ham_24_3b_xu_ly_nhap_nhanh_p1('${maDe}', this.value, ${cauTruc.p1_so_cau})">
                    </div>
                    <div class="omr-p1-grid">${p1Dots}</div>
                </div>`;
        }

        // --- PHẦN II & III (BÊN PHẢI) ---
        let htmlP2 = '';
        if (cauTruc.p2_so_cau > 0) {
            let p2Items = "";
            for (let i = 1; i <= cauTruc.p2_so_cau; i++) {
                let chuoi4Y = (kData.dap_an_p2 || [])[i - 1] || "----";
                let p2Rows = ['a', 'b', 'c', 'd'].map((c, idx) => {
                    let val = chuoi4Y.charAt(idx) || "-";
                    return `
                        <div class="omr-p2-col">
                            <span style="font-size:11px; font-weight:bold; color:#6c757d;">${c})</span>
                            <div style="display:flex; gap:2px;">
                                <div class="omr-dot-sm p2-dot-${maDe} ${val === 'Đ' ? 'selected-p2' : ''}" data-made="${maDe}" data-q="${i}" data-sub="${idx}" data-val="Đ">Đ</div>
                                <div class="omr-dot-sm p2-dot-${maDe} ${val === 'S' ? 'selected-p2' : ''}" data-made="${maDe}" data-q="${i}" data-sub="${idx}" data-val="S">S</div>
                            </div>
                        </div>`;
                }).join('');
                p2Items += `<div class="omr-p2-item"><div style="font-weight:bold; font-size:12px; color:#6f42c1; border-bottom:1px solid #f3e5f5; padding-bottom:4px;">Câu ${i}</div><div class="omr-p2-row">${p2Rows}</div></div>`;
            }
            htmlP2 = `
                <div style="background: #faf5ff; padding: 20px; border-radius: 8px; border: 1px solid #d8b6ff;">
                    <h4 style="margin: 0 0 15px 0; color: #6f42c1;">Phần II (${cauTruc.p2_so_cau} câu) - Đúng/Sai</h4>
                    <div class="omr-p2-grid">${p2Items}</div>
                </div>`;
        }

        let htmlP3 = '';
        if (cauTruc.p3_so_cau > 0) {
            let p3Items = "";
            for (let i = 1; i <= cauTruc.p3_so_cau; i++) {
                let val = (kData.dap_an_p3 || [])[i - 1] || "";
                p3Items += `
                    <label style="display:flex; flex-direction:column; gap:4px; font-weight:bold; font-size:12px; color:#b30000;">Câu ${i}:
                        <input type="text" id="p3_input_${maDe}_${i}" value="${val}" maxlength="4" oninput="window.ham_24_3k_kiem_tra_nhap_tln(this)" placeholder="VD: -1,2" style="padding:8px; border:1px solid #ffb3ba; border-radius:4px; outline:none; text-align:center; font-weight:bold; color:#dc3545; box-sizing: border-box;">
                    </label>`;
            }
            htmlP3 = `
                <div style="background: #fff0f1; padding: 20px; border-radius: 8px; border: 1px solid #ffb3ba;">
                    <h4 style="margin: 0 0 5px 0; color: #dc3545;">Phần III (${cauTruc.p3_so_cau} câu) - Điền khuyết</h4>
                    <div style="font-size:11px; font-style:italic; color:#c82333; margin-bottom: 15px;">* Dùng phẩy (,) cho thập phân.</div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 10px;">${p3Items}</div>
                </div>`;
        }

        // BỔ SUNG NÚT XÓA Ở HEADER CỦA MỖI MÃ ĐỀ
        htmlAll += `
            <div class="omr-card-made" id="card_made_${maDe}">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px dashed #17a2b8; padding-bottom: 10px; margin-bottom: 20px;">
                    <h3 style="color: #d35400; margin: 0; font-size: 20px;">🔑 MÃ ĐỀ: ${maDe}</h3>
                    <button onclick="window.ham_24_3l_xoa_ma_de('${maDe}')" style="background: #fff; color: #dc3545; border: 1px solid #dc3545; padding: 6px 12px; border-radius: 4px; font-weight: bold; font-size: 12px; cursor: pointer; transition: 0.2s;" onmouseover="this.style.background='#dc3545'; this.style.color='#fff';" onmouseout="this.style.background='#fff'; this.style.color='#dc3545';">
                        🗑️ XÓA MÃ NÀY
                    </button>
                </div>
                <div class="omr-layout-2col" style="display: flex; gap: 25px; flex-wrap: wrap;">
                    ${htmlP1}
                    <div style="flex: 1; min-width: 300px; display: flex; flex-direction: column; gap: 20px;">
                        ${htmlP2}
                        ${htmlP3}
                    </div>
                </div>
            </div>`;
    });

    container.innerHTML = htmlAll;

    keysToRender.forEach(k => {
        let maDe = k.ma_de;
        document.querySelectorAll(`.p1-dot-${maDe}`).forEach(dot => {
            dot.addEventListener('click', function () {
                let q = this.getAttribute('data-q');
                document.querySelectorAll(`.p1-dot-${maDe}[data-q="${q}"]`).forEach(d => d.classList.remove('selected-p1'));
                this.classList.add('selected-p1');
                window.ham_24_3c_dong_bo_nguoc_tu_bubble_ve_input(maDe);
            });
        });
        document.querySelectorAll(`.p2-dot-${maDe}`).forEach(dot => {
            dot.addEventListener('click', function () {
                let q = this.getAttribute('data-q');
                let sub = this.getAttribute('data-sub');
                document.querySelectorAll(`.p2-dot-${maDe}[data-q="${q}"][data-sub="${sub}"]`).forEach(d => d.classList.remove('selected-p2'));
                this.classList.add('selected-p2');
            });
        });
    });
};



window.ham_24_3i_thu_thap_data_tu_ui_vao_ram = function () {
    let cauTruc = window.OMR_CurrentTask.cau_truc_diem;
    let keysToCollect = window.OMR_CurrentKeys.map(k => k.ma_de); // Luôn quét qua mọi mã đề

    keysToCollect.forEach(maDe => {
        let idx = window.OMR_CurrentKeys.findIndex(k => k.ma_de === maDe);
        if (idx === -1) return;

        let strP1 = "";
        for (let i = 1; i <= cauTruc.p1_so_cau; i++) {
            let sel = document.querySelector(`.p1-dot-${maDe}[data-q="${i}"].selected-p1`);
            strP1 += sel ? sel.getAttribute('data-val') : "-";
        }

        let arrP2 = [];
        for (let i = 1; i <= cauTruc.p2_so_cau; i++) {
            let chuoi4Y = "";
            for (let sub = 0; sub < 4; sub++) {
                let sel = document.querySelector(`.p2-dot-${maDe}[data-q="${i}"][data-sub="${sub}"].selected-p2`);
                chuoi4Y += sel ? sel.getAttribute('data-val') : "-";
            }
            arrP2.push(chuoi4Y);
        }

        let arrP3 = [];
        for (let i = 1; i <= cauTruc.p3_so_cau; i++) {
            let inp = document.getElementById(`p3_input_${maDe}_${i}`);
            arrP3.push(inp ? inp.value.trim() : "");
        }

        window.OMR_CurrentKeys[idx].dap_an_p1 = strP1;
        window.OMR_CurrentKeys[idx].dap_an_p2 = arrP2;
        window.OMR_CurrentKeys[idx].dap_an_p3 = arrP3;
    });
};


// ==============================================================================
// KHỐI XỬ LÝ RÀNG BUỘC NHẬP LIỆU
// ==============================================================================

// Hàm kiểm tra nhập liệu Phần 3 Thời gian thực
window.ham_24_3k_kiem_tra_nhap_tln = function (inputElement) {
    let originalValue = inputElement.value;

    // 1. Tiện ích: Tự động chuyển dấu chấm (.) thành dấu phẩy (,)
    let formattedValue = originalValue.replace(/\./g, ',');

    // 2. Chỉ giữ lại số, dấu phẩy và dấu trừ
    let cleanedValue = formattedValue.replace(/[^0-9,\-]/g, '');

    // 3. Cảnh báo nếu có ký tự lạ (Chữ cái, ký hiệu đặc biệt)
    if (originalValue !== cleanedValue && originalValue.replace(/\./g, ',') !== cleanedValue) {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'warning',
            title: 'Chỉ được nhập số, dấu trừ (-) và phẩy (,)',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true
        });
    }

    // 4. Ràng buộc logic OMR: 
    // - Dấu trừ (-) chỉ được đứng ở vị trí ĐẦU TIÊN
    if (cleanedValue.lastIndexOf('-') > 0) {
        cleanedValue = cleanedValue.replace(/-/g, function (match, offset) {
            return offset === 0 ? '-' : ''; // Nếu không phải vị trí 0 thì xóa luôn
        });
    }

    // - Dấu phẩy (,) chỉ được xuất hiện TỐI ĐA 1 LẦN
    let firstCommaIdx = cleanedValue.indexOf(',');
    if (firstCommaIdx !== -1) {
        let beforeComma = cleanedValue.substring(0, firstCommaIdx + 1);
        let afterComma = cleanedValue.substring(firstCommaIdx + 1).replace(/,/g, ''); // Xóa hết dấu phẩy ở phần đuôi
        cleanedValue = beforeComma + afterComma;
    }

    // Gán lại kết quả siêu sạch cho ô Input
    inputElement.value = cleanedValue;
};

// ==============================================================================
// HÀM XÓA MÃ ĐỀ (XÓA KHỎI UI & XÓA KHỎI DB NẾU ĐÃ LƯU)
// ==============================================================================
window.ham_24_3l_xoa_ma_de = function (maDe) {
    Swal.fire({
        title: `Xóa mã đề ${maDe}?`,
        text: "Mã này sẽ bị xóa khỏi màn hình. (Nếu đã lưu, hệ thống cũng sẽ xóa nó khỏi Cơ sở dữ liệu!)",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#6c757d',
        confirmButtonText: '🗑️ Có, xóa luôn!',
        cancelButtonText: 'Hủy'
    }).then(async (result) => {
        if (result.isConfirmed) {
            // 1. Lưu nháp các mã đề khác trước khi render lại (tránh mất dữ liệu đang gõ dở)
            if (typeof window.ham_24_3i_thu_thap_data_tu_ui_vao_ram === 'function') {
                window.ham_24_3i_thu_thap_data_tu_ui_vao_ram();
            }

            let idx = window.OMR_CurrentKeys.findIndex(k => String(k.ma_de) === String(maDe));
            if (idx !== -1) {
                Swal.fire({ title: 'Đang xử lý...', didOpen: () => Swal.showLoading() });

                try {
                    // 2. Xóa khỏi DB (Lệnh này sẽ âm thầm hủy bản ghi nếu nó đã tồn tại trong DB)
                    await _supabase.from('omr_dap_an')
                        .delete()
                        .eq('ma_nhiem_vu', window.OMR_CurrentTask.ma_nhiem_vu)
                        .eq('ma_de', maDe);

                    // 3. Xóa khỏi bộ nhớ RAM
                    window.OMR_CurrentKeys.splice(idx, 1);

                    // 4. Vẽ lại giao diện
                    window.ham_24_3h_render_toan_bo_ui();

                    // Cập nhật lại số đếm ở thanh công cụ
                    let demEl = document.getElementById('txt_dem_ma_de');
                    if (demEl) demEl.innerText = window.OMR_CurrentKeys.length;

                    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: `Đã xóa mã đề ${maDe}`, showConfirmButton: false, timer: 2000 });
                } catch (err) {
                    Swal.fire('Lỗi xóa CSDL', err.message, 'error');
                }
            }
        }
    });
};





// Hàm lưu thẳng 1 cục (Bulk Update) toàn bộ mảng OMR_CurrentKeys xuống DB
window.ham_24_5b_luu_tat_ca_dap_an = async function () {
    try {
        Swal.fire({ title: 'Đang lưu đồng loạt...', didOpen: () => Swal.showLoading() });

        // 👇 ĐẶT NGAY TẠI ĐÂY
        if (typeof window.ham_24_3i_thu_thap_data_tu_ui_vao_ram === 'function') {
            window.ham_24_3i_thu_thap_data_tu_ui_vao_ram();
        }
        // 👇 ĐẶT ĐẾN ĐÂY
        
        // Chuẩn bị mảng data để Upsert (Bắt buộc phải có cột 'id' để Supabase biết đang Update)
        let dataToSave = window.OMR_CurrentKeys.map(k => ({
            id: k.id,
            ma_nhiem_vu: k.ma_nhiem_vu,
            ma_de: k.ma_de,
            dap_an_p1: k.dap_an_p1,
            dap_an_p2: k.dap_an_p2,
            dap_an_p3: k.dap_an_p3
        }));

        // Dùng lệnh Upsert của Supabase để Bulk Update
        const { error } = await _supabase.from('omr_dap_an').upsert(dataToSave);

        if (error) throw error;

        Swal.fire('Hoàn tất!', `Đã lưu toàn bộ đáp án của bài thi vào hệ thống thành công.`, 'success');
    } catch (err) {
        Swal.fire('Lỗi lưu Database', err.message, 'error');
    }
};



window.OMR_ActiveDsSlot = window.OMR_ActiveDsSlot || 'ds1';
window.OMR_StudentListsStore = window.OMR_StudentListsStore || {
    ds1: [],
    ds2: [],
    ds3: []
};

window.ham_26_ds_dam_bao_xlsx = function () {
    return new Promise((resolve, reject) => {
        if (window.XLSX) return resolve(window.XLSX);
        if (typeof window.ham_26_10_12_dam_bao_thu_vien_xlsx === 'function') {
            return window.ham_26_10_12_dam_bao_thu_vien_xlsx().then(resolve).catch(reject);
        }
        const s = document.createElement('script');
        s.src = 'https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js';
        s.onload = () => resolve(window.XLSX);
        s.onerror = () => reject(new Error('Không tải được thư viện đọc/ghi Excel (SheetJS).'));
        document.head.appendChild(s);
    });
};

window.ham_26_ds_dong_bo_du_lieu_cham = function () {
    const slot = window.OMR_ActiveDsSlot || 'ds1';
    const list = Array.isArray(window.OMR_StudentListsStore[slot])
        ? window.OMR_StudentListsStore[slot]
        : [];

    window.OMR_StudentList = list;
    window.DS_HOC_SINH = list;

    if (window.OMR_CurrentTask && typeof window.OMR_CurrentTask === 'object') {
        window.OMR_CurrentTask.danh_sach_hoc_sinh = list;
        window.OMR_CurrentTask.ds_hoc_sinh_slot = slot;
        window.OMR_CurrentTask.ds_hoc_sinh_cac_nhom = window.OMR_StudentListsStore;
    }
};

window.ham_26_ds_cap_nhat_nut_slot = function () {
    const slot = window.OMR_ActiveDsSlot || 'ds1';
    const btns = document.querySelectorAll('#omr_ds_selector_group [data-ds-slot]');
    btns.forEach((btn) => {
        const isCur = btn.getAttribute('data-ds-slot') === slot;
        btn.style.background = isCur ? '#0d6efd' : '#fff';
        btn.style.color = isCur ? '#fff' : '#0d6efd';
    });
};

window.ham_26_ds_auto_fit_textarea = function (el) {
    if (!el) return;
    el.style.height = 'auto';
    const maxTwoLines = 44; // Tối đa ~2 dòng chữ
    el.style.height = Math.min(maxTwoLines, Math.max(26, el.scrollHeight)) + 'px';
};

window.ham_26_ds_render_len_form = function () {
    const slot = window.OMR_ActiveDsSlot || 'ds1';
    const slotLabelMap = { ds1: 'Danh sách 1', ds2: 'DS2', ds3: 'DS3' };
    const list = Array.isArray(window.OMR_StudentListsStore[slot])
        ? window.OMR_StudentListsStore[slot]
        : [];

    window.ham_26_ds_cap_nhat_nut_slot();
    window.ham_26_ds_dong_bo_du_lieu_cham();

    const statusEl = document.getElementById('omr_ds_status_text');
    if (statusEl) {
        statusEl.innerText = `Đang xem: ${slotLabelMap[slot] || slot} (${list.length} học sinh)`;
    }

    const tbody = document.getElementById('omr_ds_tbody');
    if (!tbody) return;

    if (list.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="padding: 12px; text-align: center; color: #64748b;">
                    ${slotLabelMap[slot] || slot} chưa có dữ liệu. Hãy chọn file Excel để nạp lên form.
                </td>
            </tr>`;
        return;
    }

    const escapeHtml = (str) => String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    tbody.innerHTML = list.map((hs, idx) => {
        const sbdEsc = escapeHtml(hs.sbd);
        const tenEsc = escapeHtml(hs.ho_ten);
        const lopEsc = escapeHtml(hs.lop);
        return `
            <tr style="border-bottom: 1px solid #e2e8f0; vertical-align: middle;">
                <td style="padding: 4px; text-align: center; font-weight: 700; color: #475569;">${idx + 1}</td>
                <td style="padding: 4px;">
                    <input type="text" value="${sbdEsc}"
                        onchange="window.ham_26_ds_sua_dong(${idx}, 'sbd', this.value)"
                        style="width: 100%; padding: 4px 5px; border: 1px solid #cbd5e1; border-radius: 4px; font-weight: 700; font-size: 12px; box-sizing: border-box;">
                </td>
                <td style="padding: 4px;">
                    <textarea rows="1"
                        oninput="window.ham_26_ds_auto_fit_textarea(this)"
                        onchange="window.ham_26_ds_sua_dong(${idx}, 'ho_ten', this.value)"
                        style="width: 100%; padding: 4px 6px; border: 1px solid #cbd5e1; border-radius: 4px; font-family: inherit; font-size: 12px; line-height: 1.3; resize: none; overflow-y: auto; white-space: normal; word-break: break-word; display: block; box-sizing: border-box;">${tenEsc}</textarea>
                </td>
                <td style="padding: 4px;">
                    <input type="text" value="${lopEsc}"
                        onchange="window.ham_26_ds_sua_dong(${idx}, 'lop', this.value)"
                        style="width: 100%; padding: 4px 5px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 12px; box-sizing: border-box;">
                </td>
                <td style="padding: 4px; text-align: center;">
                    <button type="button" onclick="window.ham_26_ds_xoa_dong(${idx})"
                        title="Xóa dòng này"
                        style="padding: 3px 6px; background: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; border-radius: 4px; font-weight: 700; cursor: pointer;">
                        ✕
                    </button>
                </td>
            </tr>`;
    }).join('');

    // Tự động điều chỉnh chiều cao (1 hoặc 2 dòng) cho các ô Họ tên sau khi render
    tbody.querySelectorAll('textarea').forEach((ta) => window.ham_26_ds_auto_fit_textarea(ta));
};

window.ham_26_ds_chon_danh_sach = function (slot) {
    if (!['ds1', 'ds2', 'ds3'].includes(slot)) return;
    window.OMR_ActiveDsSlot = slot;
    window.ham_26_ds_render_len_form();
};

window.ham_26_ds_sua_dong = function (idx, field, val) {
    const slot = window.OMR_ActiveDsSlot || 'ds1';
    const list = window.OMR_StudentListsStore[slot] || [];
    if (!list[idx]) return;
    list[idx][field] = String(val ?? '').trim();
    window.ham_26_ds_dong_bo_du_lieu_cham();
};

window.ham_26_ds_xoa_dong = function (idx) {
    const slot = window.OMR_ActiveDsSlot || 'ds1';
    const list = window.OMR_StudentListsStore[slot] || [];
    list.splice(idx, 1);
    window.ham_26_ds_render_len_form();
};

window.ham_26_ds_xoa_danh_sach_hien_tai = function () {
    const slot = window.OMR_ActiveDsSlot || 'ds1';
    window.OMR_StudentListsStore[slot] = [];
    window.ham_26_ds_render_len_form();
};

window.ham_26_ds_tai_file_mau = async function () {
    try {
        const XLSX = await window.ham_26_ds_dam_bao_xlsx();
        const sampleRows = [
            ['Số báo danh', 'Họ tên', 'Lớp'],
            ['001001', 'Nguyễn Văn An', '10TN6-2627'],
            ['001002', 'Trần Thị Bình', '10TN9-2627']
        ];
        const ws = XLSX.utils.aoa_to_sheet(sampleRows);
        ws['!cols'] = [{ wch: 16 }, { wch: 28 }, { wch: 22 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Danh_Sach_HS');
        XLSX.writeFile(wb, 'Mau_Danh_Sach_Hoc_Sinh.xlsx');
    } catch (err) {
        alert(`Không thể tải file mẫu: ${err.message}`);
    }
};

window.ham_26_ds_nap_file_excel = async function (input) {
    if (!input || !input.files || input.files.length === 0) return;
    const file = input.files[0];
    input.value = '';

    try {
        const XLSX = await window.ham_26_ds_dam_bao_xlsx();
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const firstSheetName = wb.SheetNames[0];
        if (!firstSheetName) {
            alert('File Excel không có sheet dữ liệu.');
            return;
        }

        const ws = wb.Sheets[firstSheetName];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });

        const normalizeKey = (k) => String(k || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]/g, '');

        const parsed = [];
        for (const r of rows) {
            let sbd = '';
            let hoTen = '';
            let lop = '';

            for (const [rawKey, rawVal] of Object.entries(r)) {
                const nk = normalizeKey(rawKey);
                const valStr = String(rawVal ?? '').trim();
                if (!valStr) continue;

                if (['sobaodanh', 'sbd', 'ma', 'mahs', 'maso'].includes(nk)) {
                    sbd = valStr;
                } else if (['hoten', 'hovaten', 'tenhocsinh', 'ten', 'fullname'].includes(nk)) {
                    hoTen = valStr;
                } else if (['lop', 'tenlop', 'class', 'nhom'].includes(nk)) {
                    lop = valStr;
                }
            }

            if (sbd || hoTen || lop) {
                parsed.push({ sbd, ho_ten: hoTen, lop });
            }
        }

        const slot = window.OMR_ActiveDsSlot || 'ds1';
        window.OMR_StudentListsStore[slot] = parsed;
        window.ham_26_ds_render_len_form();

        const statusEl = document.getElementById('omr_ds_status_text');
        if (statusEl) {
            const slotLabelMap = { ds1: 'Danh sách 1', ds2: 'DS2', ds3: 'DS3' };
            statusEl.innerText = `Đang xem: ${slotLabelMap[slot]} (${parsed.length} học sinh từ "${file.name}")`;
        }
    } catch (err) {
        alert(`Lỗi đọc file Excel: ${err.message}`);
    }
};


window.OMR_SavedExamStudentLists = window.OMR_SavedExamStudentLists || {};

window.ham_26_ds_lay_khoa_bai_thi = function (taskObj = null) {
    const t = taskObj || window.OMR_CurrentTask || {};
    const rawId = String(t.ma_nhiem_vu || t.id || t.ten_bai_thi || t.ten_nhiem_vu || 'default').trim();
    return rawId.replace(/[^a-zA-Z0-9_-]/g, '_') || 'default';
};

window.ham_26_ds_luu_theo_bai_thi = function (taskObj = null) {
    const t = taskObj || window.OMR_CurrentTask || {};
    const key = window.ham_26_ds_lay_khoa_bai_thi(t);
    const activeSlot = ['ds1', 'ds2', 'ds3'].includes(window.OMR_ActiveDsSlot)
        ? window.OMR_ActiveDsSlot
        : 'ds1';

    const rawStore = window.OMR_StudentListsStore || { ds1: [], ds2: [], ds3: [] };
    const cleanList = (arr) => Array.isArray(arr)
        ? arr.map(item => ({
            sbd: String(item?.sbd ?? '').trim(),
            ho_ten: String(item?.ho_ten ?? item?.hoTen ?? '').trim(),
            lop: String(item?.lop ?? '').trim()
        })).filter(x => x.sbd || x.ho_ten || x.lop)
        : [];

    const payload = {
        activeSlot,
        lists: {
            ds1: cleanList(rawStore.ds1),
            ds2: cleanList(rawStore.ds2),
            ds3: cleanList(rawStore.ds3)
        }
    };

    const currentList = payload.lists[activeSlot] || [];
    window.OMR_SavedExamStudentLists[key] = payload;

    if (t && typeof t === 'object') {
        t.ds_hoc_sinh_slot = activeSlot;
        t.ds_hoc_sinh_cac_nhom = payload.lists;
        t.danh_sach_hoc_sinh = currentList;
    }
    window.OMR_StudentList = currentList;
    window.DS_HOC_SINH = currentList;

    try {
        localStorage.setItem(`omr_exam_ds_${key}`, JSON.stringify(payload));
    } catch (_) { }

    return payload;
};

window.ham_26_ds_nap_theo_bai_thi = function (taskObj = null) {
    const t = taskObj || window.OMR_CurrentTask || {};
    const key = window.ham_26_ds_lay_khoa_bai_thi(t);

    let saved = window.OMR_SavedExamStudentLists?.[key] || null;
    if (!saved) {
        try {
            const rawLs = localStorage.getItem(`omr_exam_ds_${key}`);
            if (rawLs) saved = JSON.parse(rawLs);
        } catch (_) { }
    }

    const emptyLists = { ds1: [], ds2: [], ds3: [] };
    let slot = 'ds1';
    let lists = emptyLists;

    if (saved && saved.lists) {
        slot = ['ds1', 'ds2', 'ds3'].includes(saved.activeSlot) ? saved.activeSlot : 'ds1';
        lists = {
            ds1: Array.isArray(saved.lists.ds1) ? saved.lists.ds1 : [],
            ds2: Array.isArray(saved.lists.ds2) ? saved.lists.ds2 : [],
            ds3: Array.isArray(saved.lists.ds3) ? saved.lists.ds3 : []
        };
    } else if (t && typeof t === 'object') {
        slot = ['ds1', 'ds2', 'ds3'].includes(t.ds_hoc_sinh_slot) ? t.ds_hoc_sinh_slot : 'ds1';
        if (t.ds_hoc_sinh_cac_nhom && typeof t.ds_hoc_sinh_cac_nhom === 'object') {
            lists = {
                ds1: Array.isArray(t.ds_hoc_sinh_cac_nhom.ds1) ? t.ds_hoc_sinh_cac_nhom.ds1 : [],
                ds2: Array.isArray(t.ds_hoc_sinh_cac_nhom.ds2) ? t.ds_hoc_sinh_cac_nhom.ds2 : [],
                ds3: Array.isArray(t.ds_hoc_sinh_cac_nhom.ds3) ? t.ds_hoc_sinh_cac_nhom.ds3 : []
            };
        } else if (Array.isArray(t.danh_sach_hoc_sinh) && t.danh_sach_hoc_sinh.length > 0) {
            lists[slot] = t.danh_sach_hoc_sinh.map(item => ({
                sbd: String(item?.sbd ?? '').trim(),
                ho_ten: String(item?.ho_ten ?? item?.hoTen ?? '').trim(),
                lop: String(item?.lop ?? '').trim()
            }));
        }
    }

    window.OMR_ActiveDsSlot = slot;
    window.OMR_StudentListsStore = lists;

    if (typeof window.ham_26_ds_render_len_form === 'function') {
        window.ham_26_ds_render_len_form();
    } else if (typeof window.ham_26_ds_dong_bo_du_lieu_cham === 'function') {
        window.ham_26_ds_dong_bo_du_lieu_cham();
    }

    return { activeSlot: slot, lists };
};


