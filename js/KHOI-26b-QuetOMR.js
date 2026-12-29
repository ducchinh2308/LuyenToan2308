
// ==============================================================================
// CẤU HÌNH LỀ DƯ TRÊN / DƯỚI KHI CẮT & RÁP ẢNH PHẲNG (MẶC ĐỊNH 1CM TRÊN / 1CM DƯỚI)
// ==============================================================================
window.OMR_MarginConfig = window.OMR_MarginConfig || {
    topCm: 1.5,
    botCm: 1.5,
    sheetHeightCm: 26.5 // Chiều cao khổ dọc chuẩn tương ứng refHeight để quy đổi cm -> ref
};




// ==============================================================================
// LOGGER TRUNG TÂM DÙNG CHUNG CHO TOÀN BỘ 5 VÙNG × 4 BƯỚC
// ==============================================================================
window.OMR_DebugVerbose = true; // Bật/tắt log chi tiết từng câu/ô

window.ham_26_0_log = function (tag, msg, color = "#e2e8f0", inLog = null) {
    const prefix = tag ? `[${tag}] ` : '';
    const fullMsg = `${prefix}${msg}`;

    if (typeof inLog === 'function') {
        inLog(fullMsg, color);
        return;
    }

    const logBox = document.getElementById('omr_scan_logs');
    if (logBox) {
        logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${fullMsg}</div>`);
        logBox.scrollTop = logBox.scrollHeight;
    }
};


// ==============================================================================
// DEBUG CÔ LẬP CHỈ PHẦN TIÊU ĐỀ (TD): CẮT -> NẮN PHẲNG -> NẠP LẠI LÊN KHUNG ẢNH
// ==============================================================================
window.OMR_DebugOnlyTd = true;

window.ham_26_0_log_trang_thai_td = function (imgEl, inLog = null, tag = '26.5_td') {
    const logFn = (msg, color) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log(tag, msg, color, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[${tag}] ${msg}`, color);
        }
    };

    const w = imgEl?.naturalWidth || 0;
    const h = imgEl?.naturalHeight || 0;
    const mode = imgEl?.dataset?.omrTdRectified || '';
    const isTdRectified = mode === '1';

    logFn(
        isTdRectified
            ? `🟢 TRẠNG THÁI: ĐÃ NẮN PHẲNG RIÊNG PHẦN TD | Kích thước ảnh đang hiển thị: ${w}x${h} px | omrTdRectified=${mode}`
            : `🟠 TRẠNG THÁI: CHƯA NẮN PHẲNG PHẦN TD (ẢNH GỐC) | Kích thước ảnh đang hiển thị: ${w}x${h} px | omrTdRectified=${mode || '0'}`,
        isTdRectified ? '#00ff00' : '#ff9800'
    );
    return isTdRectified;
};

// ==============================================================================
// DEBUG CÔ LẬP: NẮN PHẲNG & GHÉP PHẦN TD + P1 + P2 -> NẠP LẠI LÊN KHUNG ẢNH
// ==============================================================================
window.OMR_DebugStitchTdP1P2 = true;

window.ham_26_0_log_trang_thai_ghep_td_p1_p2 = function (imgEl, inLog = null, tag = '26.5_ghep') {
    const logFn = (msg, color) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log(tag, msg, color, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[${tag}] ${msg}`, color);
        }
    };

    const w = imgEl?.naturalWidth || 0;
    const h = imgEl?.naturalHeight || 0;
    const isStitched = imgEl?.dataset?.omrStitchTdP1P2 === '1';

    logFn(
        isStitched
            ? `🟢 TRẠNG THÁI: ĐÃ NẮN PHẲNG & GHÉP (TD + P1 + P2) | Ảnh đang hiển thị: ${w}x${h} px`
            : `🟠 TRẠNG THÁI: CHƯA NẮN PHẲNG & GHÉP (TD + P1 + P2) | Ảnh đang hiển thị: ${w}x${h} px`,
        isStitched ? '#00ff00' : '#ff9800'
    );
    return isStitched;
};


window.ham_26_0_log_trang_thai_ghep_td_p1_p2_p3 = function (imgEl, inLog = null, tag = '26.5_ghep_all') {
    const logFn = (msg, color) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log(tag, msg, color, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[${tag}] ${msg}`, color);
        }
    };

    const w = imgEl?.naturalWidth || 0;
    const h = imgEl?.naturalHeight || 0;
    const isStitched = imgEl?.dataset?.omrStitchAllParts === '1';

    logFn(
        isStitched
            ? `🟢 TRẠNG THÁI: ĐÃ NẮN PHẲNG & GHÉP ĐỦ (TD + P1 + P2 + P3) | Ảnh đang hiển thị: ${w}x${h} px`
            : `🟠 TRẠNG THÁI: CHƯA NẮN PHẲNG & GHÉP ĐỦ (TD + P1 + P2 + P3) | Ảnh đang hiển thị: ${w}x${h} px`,
        isStitched ? '#00ff00' : '#ff9800'
    );
    return isStitched;
};

window.ham_26_0_log_toa_do_khung_sbd = function (template, {
    roughMapRefToImg = null,
    mapPointOnStitched = null,
    inLog = null
} = {}) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('SBD_BOX', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[SBD_BOX] ${m}`, c);
        }
    };

    if (!template) return;

    const getQuadRef = (subKey) => {
        const custom = window.OMR_CustomHeaderQuads?.[subKey];
        if (Array.isArray(custom) && custom.length === 4) {
            return [custom[0], custom[1], custom[2], custom[3]];
        }
        const cfg = template.sbd?.[subKey];
        if (Array.isArray(cfg?.quad) && cfg.quad.length === 4) {
            return cfg.quad;
        }
        if (Array.isArray(cfg?.box) && cfg.box.length === 4) {
            const [x0, y0, x1, y1] = cfg.box;
            return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
        }
        return null;
    };

    const fmtPts = (pts) => pts.map(p => `(${Math.round(p.x)},${Math.round(p.y)})`).join(' → ');

    ['GhiSBD', 'ToSBD'].forEach((subKey) => {
        const quadRef = getQuadRef(subKey);
        if (!quadRef) return;

        if (typeof roughMapRefToImg === 'function') {
            const gocPts = quadRef.map(([rx, ry]) => roughMapRefToImg(Number(rx), Number(ry)));
            log(`📄 Khung ${subKey} [PHIẾU GỐC]: ${fmtPts(gocPts)}`, '#ffd600');
        }

        if (typeof mapPointOnStitched === 'function') {
            const ghepPts = quadRef.map(([rx, ry]) => mapPointOnStitched(Number(rx), Number(ry)));
            log(`🧩 Khung ${subKey} [PHIẾU GHÉP]: ${fmtPts(ghepPts)}`, '#00e5ff');
        }
    });
};



// ==============================================================================
// HÀM PHỤ: VẼ KHUNG 5 VÙNG (TỔNG, TD, PHẦN 1, PHẦN 2, PHẦN 3) LÊN ẢNH GHÉP
// ==============================================================================
window.ham_26_0_ve_khung_5_vung_anh_ghep = function (debugCtx, mapPoint, template, tongCorners = null, lineW = 2, inLog = null) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('DRAW_5_ZONES', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[DRAW_5_ZONES] ${m}`, c);
        }
    };

    if (!debugCtx || typeof mapPoint !== 'function' || !template) return;

    const cw = debugCtx.canvas?.width || 1552;
    const ch = debugCtx.canvas?.height || 2254;
    const lw = Math.max(2, lineW || 2);
    const fontSize = Math.max(13, Math.min(26, Math.round(cw / 88)));

    const veTuGiacDiem = (pts, color, label, dash = []) => {
        if (!Array.isArray(pts) || pts.length < 4 || pts.some(p => !p || typeof p.x !== 'number' || typeof p.y !== 'number')) {
            return;
        }
        const [tl, tr, bl, br] = pts;
        debugCtx.save();
        debugCtx.strokeStyle = color;
        debugCtx.lineWidth = lw;
        debugCtx.setLineDash(dash);
        debugCtx.beginPath();
        debugCtx.moveTo(tl.x, tl.y);
        debugCtx.lineTo(tr.x, tr.y);
        debugCtx.lineTo(br.x, br.y);
        debugCtx.lineTo(bl.x, bl.y);
        debugCtx.closePath();
        debugCtx.stroke();
        debugCtx.setLineDash([]);

        [tl, tr, br, bl].forEach((pt) => {
            debugCtx.fillStyle = '#ff0000';
            debugCtx.beginPath();
            debugCtx.arc(pt.x, pt.y, Math.max(4, lw * 1.7), 0, Math.PI * 2);
            debugCtx.fill();
        });

        if (label) {
            const lx = Math.max(4, Math.min(tl.x, cw - 220));
            const ly = Math.max(fontSize + 8, tl.y - 6);
            debugCtx.font = `bold ${fontSize}px monospace`;
            const tw = debugCtx.measureText(label).width;
            debugCtx.fillStyle = color;
            debugCtx.fillRect(lx - 2, ly - fontSize, tw + 8, fontSize + 6);
            debugCtx.fillStyle = '#0f172a';
            debugCtx.fillText(label, lx + 2, ly);
        }
        debugCtx.restore();

        log(`🖼️ Khung "${label}": TL(${Math.round(tl.x)},${Math.round(tl.y)}) → BR(${Math.round(br.x)},${Math.round(br.y)})`, color);
    };

    const veBoxRef = (box, color, label, fixedTopPair = null, fixedBotPair = null) => {
        if (!Array.isArray(box) || box.length < 4) return;
        const [x0, y0, x1, y1] = box;
        const tl = fixedTopPair?.[0] || mapPoint(x0, y0);
        const tr = fixedTopPair?.[1] || mapPoint(x1, y0);
        const bl = fixedBotPair?.[0] || mapPoint(x0, y1);
        const br = fixedBotPair?.[1] || mapPoint(x1, y1);
        veTuGiacDiem([tl, tr, bl, br], color, label, [lw * 3, lw * 2]);
    };

    // 1. Khung Tổng
    const anchors = template.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];
    const tongPts = (Array.isArray(tongCorners) && tongCorners.length === 4 && tongCorners.every(Boolean))
        ? tongCorners
        : anchors.map(([ax, ay]) => mapPoint(ax, ay));
    veTuGiacDiem(tongPts, '#00e5ff', 'TỔNG', []);

    // 2. Khung Tiêu đề (TD): 2 neo trên khớp TỔNG, 2 neo dưới dùng chung làm 2 neo trên của PHẦN 1
    const tdBox = template.header?.box || [96.7, 96.9, 1454.4, 739.2];
    const tdBotPair = [mapPoint(tdBox[0], tdBox[3]), mapPoint(tdBox[2], tdBox[3])];
    veBoxRef(tdBox, '#f59e0b', 'TD', [tongPts[0], tongPts[1]], tdBotPair);

    // 3. Khung Phần 1: 2 neo trên khớp 2 neo dưới của TD
    const p1Box = template.part1?.box || [95.4, 759.3, 1454.5, 1229.8];
    veBoxRef(p1Box, '#22c55e', 'PHẦN 1', tdBotPair, null);

    // 4. Khung Phần 2
    const p2Box = template.part2?.box || [95.4, 1230.3, 1454.5, 1532.4];
    veBoxRef(p2Box, '#c084fc', 'PHẦN 2');

    // 5. Khung Phần 3: 2 neo dưới khớp TỔNG
    const p3Box = template.part3?.box || [92.7, 1532.1, 1455.0, 2154.3];
    veBoxRef(p3Box, '#06b6d4', 'PHẦN 3', null, [tongPts[2], tongPts[3]]);

    // 6. Vẽ khung SBD & Mã đề (GhiSBD, ToSBD, GhiMaDe, ToMaDe)
    if (typeof window.ham_26_5f_ve_khung_vung_quet === 'function') {
        const sbdVal = (document.getElementById('kq_sbd')?.value || '').trim();
        const codeVal = (document.getElementById('kq_made')?.value || '').trim();
        window.ham_26_5f_ve_khung_vung_quet(debugCtx, mapPoint, template.sbd?.GhiSBD, 'GhiSBD', '#03a9f4', lw, inLog);
        window.ham_26_5f_ve_khung_vung_quet(debugCtx, mapPoint, template.sbd?.ToSBD, `ToSBD: ${sbdVal}`, '#ff9800', lw, inLog);
        window.ham_26_5f_ve_khung_vung_quet(debugCtx, mapPoint, template.maDe?.GhiMaDe, 'GhiMaDe', '#ab47bc', lw, inLog);
        window.ham_26_5f_ve_khung_vung_quet(debugCtx, mapPoint, template.maDe?.ToMaDe, `ToMaDe: ${codeVal}`, '#e91e63', lw, inLog);
    }
};




window.ham_26_0_tinh_bu_lech_tieu_de = function (template, inLog = null) {
    const zones = window.OMR_RectifiedMeta?.zones;
    const tongCorners = zones?.tong?.corners;
    const tdCorners = zones?.td?.corners;
    const anchors = template?.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];
    const headerBox = template?.header?.box || [96.7, 96.9, 1454.4, 739.2];

    if (!Array.isArray(tongCorners) || tongCorners.length < 4 || !tongCorners[0] || !tongCorners[1]) {
        return { dxTop: 0, dyTop: 0, sxTop: 1, syHeader: 1 };
    }

    const topW = Math.max(1, Math.hypot(tongCorners[1].x - tongCorners[0].x, tongCorners[1].y - tongCorners[0].y));
    const refTopW = Math.max(1, anchors[1][0] - anchors[0][0]);
    const sxTop = Math.max(0.75, Math.min(1.25, (topW / refTopW) / Math.max(0.25, window.OMR_RectifiedMeta?.srcScale || 1)));

    let syHeader = 1;
    let dyHeader = 0;

    if (Array.isArray(tdCorners) && tdCorners.length >= 4 && tdCorners[2] && tdCorners[3]) {
        const refHeaderH = Math.max(1, headerBox[3] - anchors[0][1]);
        const hLeft = Math.max(1, Math.hypot(tdCorners[2].x - tongCorners[0].x, tdCorners[2].y - tongCorners[0].y));
        const hRight = Math.max(1, Math.hypot(tdCorners[3].x - tongCorners[1].x, tdCorners[3].y - tongCorners[1].y));
        const srcScale = Math.max(0.25, window.OMR_RectifiedMeta?.srcScale || 1);
        const actHeaderH = ((hLeft + hRight) / 2) / srcScale;

        syHeader = Math.max(0.7, Math.min(1.35, actHeaderH / refHeaderH));
        dyHeader = (actHeaderH - refHeaderH) * 0.25;
    }

    if (typeof inLog === 'function') {
        inLog(
            `🛠️ [DEBUG SBD/MÃ ĐỀ] sxTop=${sxTop.toFixed(3)} | syHeader=${syHeader.toFixed(3)} | dyHeader=${dyHeader.toFixed(1)} ref`,
            '#ffd600'
        );
    }

    return { dxTop: 0, dyTop: dyHeader, sxTop, syHeader };
};





window.ham_26_0_lay_tu_giac_header_hieu_chinh = function (keyName, template, inLog = null) {
    if (window.OMR_CustomHeaderQuads && Array.isArray(window.OMR_CustomHeaderQuads[keyName]) && window.OMR_CustomHeaderQuads[keyName].length === 4) {
        return window.OMR_CustomHeaderQuads[keyName];
    }

    const baseQuad = template?.sbd?.[keyName]?.quad
        || template?.maDe?.[keyName]?.quad
        || window.OMR_HeaderQuads?.[keyName];
    if (!Array.isArray(baseQuad) || baseQuad.length < 4) return null;

    const shift = typeof window.ham_26_0_tinh_bu_lech_tieu_de === 'function'
        ? window.ham_26_0_tinh_bu_lech_tieu_de(template, inLog)
        : { dxTop: 0, dyTop: 0, sxTop: 1, syHeader: 1 };

    const anchorRefY = (template?.anchors?.[0]?.[1] ?? 96.9);
    const pivotX = 1250;

    const adjQuad = baseQuad.map(([qx, qy]) => {
        const xAdj = pivotX + (Number(qx) - pivotX) * shift.sxTop + shift.dxTop;
        const yAdj = anchorRefY + (Number(qy) - anchorRefY) * shift.syHeader + shift.dyTop;
        return [Number(xAdj.toFixed(2)), Number(yAdj.toFixed(2))];
    });

    if (typeof inLog === 'function') {
        inLog(
            `📐 [QUAD ${keyName}] TL(${adjQuad[0][0]}, ${adjQuad[0][1]}) → BR(${adjQuad[2][0]}, ${adjQuad[2][1]})`,
            '#38bdf8'
        );
    }

    return adjQuad;
};

window.ham_26_0_noi_suy_luoi_tu_giac = function (quadTLTRBRBL, numCols, numRows, padXNorm = 0.065, padYNorm = 0.04) {
    if (!Array.isArray(quadTLTRBRBL) || quadTLTRBRBL.length < 4) return null;
    const [tl, tr, br, bl] = quadTLTRBRBL.map(p => [Number(p[0]), Number(p[1])]);

    const mapUnitToQuad = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(
            [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1]
            ],
            [tl, tr, br, bl]
        )
        : (u, v) => ({
            x: (1 - u) * (1 - v) * tl[0] + u * (1 - v) * tr[0] + u * v * br[0] + (1 - u) * v * bl[0],
            y: (1 - u) * (1 - v) * tl[1] + u * (1 - v) * tr[1] + u * v * br[1] + (1 - u) * v * bl[1]
        });

    const grid = [];
    for (let r = 0; r < numRows; r++) {
        const v = numRows > 1
            ? padYNorm + (r / (numRows - 1)) * (1 - 2 * padYNorm)
            : 0.5;
        const rowPts = [];
        for (let c = 0; c < numCols; c++) {
            const u = numCols > 1
                ? padXNorm + (c / (numCols - 1)) * (1 - 2 * padXNorm)
                : 0.5;
            rowPts.push(mapUnitToQuad(u, v));
        }
        grid.push(rowPts);
    }

    return { quad: [tl, tr, br, bl], grid, lerpPt: mapUnitToQuad };
};




window.ham_26_0_tim_cap_moc_ranh_gioi = function (integralData, width, height, roughMapRefToImg, leftAnchorX, rightAnchorX, yRef, scale = 1, padRef = 48, inLog = null, label = '') {
    const leftEst = roughMapRefToImg(leftAnchorX, yRef);
    const rightEst = roughMapRefToImg(rightAnchorX, yRef);

    if (typeof window.ham_26_5p_tim_4_goc_vung === 'function' && integralData?.integral && integralData?.stride) {
        const pts = window.ham_26_5p_tim_4_goc_vung(
            integralData,
            width,
            height,
            roughMapRefToImg,
            [leftAnchorX, yRef, rightAnchorX, yRef + 1],
            scale,
            padRef
        );
        const leftImg = pts?.[0] || leftEst;
        const rightImg = pts?.[1] || rightEst;

        if (typeof inLog === 'function' && label) {
            inLog(
                `   ↳ [${label}] Ranh giới Y=${yRef}: Trái(${Math.round(leftImg.x)}, ${Math.round(leftImg.y)}) | Phải(${Math.round(rightImg.x)}, ${Math.round(rightImg.y)})`,
                "#00e5ff"
            );
        }
        return { leftImg, rightImg };
    }

    return { leftImg: leftEst, rightImg: rightEst };
};



// ==============================================================================
// HÀM PHỤ DÙNG CHUNG: VẼ 1 Ô ĐỐI CHIẾU (ĐÁP ÁN / ĐÚNG / SAI) TRÊN DEBUG CANVAS
// ==============================================================================
window.ham_26_0_ve_o_doi_chieu = function (ctx, mapPoint, x, y, r, lw, type) {
    if (!ctx || typeof mapPoint !== 'function') return;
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


// ==============================================================================
// HÀM PHỤ DEBUG: VẼ KHUNG & 2 MỐC ĐÁY CỦA TỪNG VÙNG (P1, P2, P3) LÊN DEBUG CANVAS
// ==============================================================================
window.ham_26_0_ve_khung_vung_debug = function (debugCtx, lineW, mocInfo, label, color, inLog = null) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log(label, m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[${label}] ${m}`, c);
        }
    };

    if (!debugCtx || !mocInfo?.topPair || !mocInfo?.botPair) return;

    const { topPair, botPair, y0Ref, y1Ref } = mocInfo;
    const tl = topPair.leftImg;
    const tr = topPair.rightImg;
    const bl = botPair.leftImg;
    const br = botPair.rightImg;

    debugCtx.save();
    debugCtx.strokeStyle = color;
    debugCtx.lineWidth = Math.max(2, lineW * 1.2);
    debugCtx.beginPath();
    debugCtx.moveTo(tl.x, tl.y);
    debugCtx.lineTo(tr.x, tr.y);
    debugCtx.lineTo(br.x, br.y);
    debugCtx.lineTo(bl.x, bl.y);
    debugCtx.closePath();
    debugCtx.stroke();

    const fs = Math.max(12, Math.round(lineW * 6.5));
    debugCtx.font = `bold ${fs}px sans-serif`;

    // Đánh dấu mốc đáy trái/phải của vùng
    [
        { pt: bl, tag: `BL_${label}` },
        { pt: br, tag: `BR_${label}` }
    ].forEach(({ pt, tag }) => {
        debugCtx.fillStyle = color;
        debugCtx.beginPath();
        debugCtx.arc(pt.x, pt.y, Math.max(4, lineW * 2), 0, Math.PI * 2);
        debugCtx.fill();
        debugCtx.fillText(`${tag}(${Math.round(pt.x)},${Math.round(pt.y)})`, pt.x + 6, pt.y - 6);
    });

    // Nhãn vùng ở góc trên bên trái của dải
    debugCtx.fillStyle = color;
    debugCtx.fillText(
        `${label} [Y:${y0Ref}→${y1Ref}]`,
        Math.min(tl.x, bl.x) + 8,
        tl.y + fs + 6
    );
    debugCtx.restore();

    log(
        `Khung ${label} [Y_ref ${y0Ref}→${y1Ref}]: TL(${Math.round(tl.x)},${Math.round(tl.y)}) TR(${Math.round(tr.x)},${Math.round(tr.y)}) BL(${Math.round(bl.x)},${Math.round(bl.y)}) BR(${Math.round(br.x)},${Math.round(br.y)})`,
        color
    );
};



window.ham_26_0_do_vao_dai = function (srcData, sampleW, sampleH, tongCtx, y0Ref, y1Ref, topPair, botPair, isFirst = false, isLast = false, inLog = null, label = '') {
    if (!srcData || !tongCtx) return;

    const { leftAnchorX, rightAnchorX, pxPerRef, padTopRef = 0, dstW, dstH, dstData } = tongCtx;
    const pxPerRefX = tongCtx.pxPerRefX || pxPerRef;
    const pxPerRefY = tongCtx.pxPerRefY || pxPerRef;

    const stripRefAnchors = [
        [leftAnchorX, y0Ref],
        [rightAnchorX, y0Ref],
        [leftAnchorX, y1Ref],
        [rightAnchorX, y1Ref]
    ];
    const stripImgAnchors = [
        topPair.leftImg,
        topPair.rightImg,
        botPair.leftImg,
        botPair.rightImg
    ];

    const mapStripRefToImg = window.ham_26_5c_tao_ham_anh_xa_homography(stripRefAnchors, stripImgAnchors);
    const yStart = isFirst ? 0 : Math.max(0, Math.min(dstH, Math.round((y0Ref + padTopRef) * pxPerRefY)));
    const yEnd = isLast ? dstH : Math.max(0, Math.min(dstH, Math.round((y1Ref + padTopRef) * pxPerRefY)));

    for (let y = yStart; y < yEnd; y++) {
        const ry = (y / pxPerRefY) - padTopRef;
        for (let x = 0; x < dstW; x++) {
            const rx = x / pxPerRefX;
            const pt = mapStripRefToImg(rx, ry);
            const sx = pt.x;
            const sy = pt.y;
            const dIdx = (y * dstW + x) * 4;

            if (sx < 0 || sx >= sampleW - 1 || sy < 0 || sy >= sampleH - 1) {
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

            const p00 = (y0 * sampleW + x0) * 4;
            const p10 = (y0 * sampleW + x1) * 4;
            const p01 = (y1 * sampleW + x0) * 4;
            const p11 = (y1 * sampleW + x1) * 4;

            for (let cCh = 0; cCh < 3; cCh++) {
                const top = srcData[p00 + cCh] * (1 - wx) + srcData[p10 + cCh] * wx;
                const bot = srcData[p01 + cCh] * (1 - wx) + srcData[p11 + cCh] * wx;
                dstData[dIdx + cCh] = Math.round(top * (1 - wy) + bot * wy);
            }
            dstData[dIdx + 3] = 255;
        }
    }

    if (typeof inLog === 'function' && label) {
        inLog(`   ↳ Ráp ${label}: Y_ref [${y0Ref} → ${y1Ref}] | Y_px [${yStart} → ${yEnd}]`, "#00e5ff");
    }
};



window.OMR_TdStandardRatio = {
    // 4 góc chuẩn vùng TD trên hệ 1552x2254 [TL, TR, BR, BL]
    tdQuadRef: [
        [97.6, -74.4],
        [1454.4, -77.1],
        [1455.2, 739.0],
        [97.9, 738.1]
    ],
    // 4 góc chuẩn ToSBD trên hệ 1552x2254 [TL, TR, BR, BL]
    toSbdQuadRef: [
        [1043.4, 150.2],
        [1270.8, 151.7],
        [1271.5, 677.8],
        [1049.0, 677.8]
    ],
    // Tỷ lệ (u, v) tương ứng của 4 góc ToSBD trong khung TD chuẩn
    toSbdUV: [
        [0.6970, 0.2775], // TL
        [0.8647, 0.2797], // TR
        [0.8647, 0.9248], // BR
        [0.7008, 0.9258]  // BL
    ],
    // Tỷ lệ (u, v) của GhiSBD, GhiMaDe, ToMaDe suy đồng bộ theo cùng hệ TD chuẩn
    ghiSbdUV: [
        [0.6970, 0.1715],
        [0.8647, 0.1730],
        [0.8647, 0.2775],
        [0.6970, 0.2775]
    ],
    ghiMaDeUV: [
        [0.8845, 0.1720],
        [0.9665, 0.1735],
        [0.9665, 0.2785],
        [0.8845, 0.2785]
    ],
    toMaDeUV: [
        [0.8835, 0.2785],
        [0.9665, 0.2800],
        [0.9695, 0.9255],
        [0.8848, 0.9255]
    ]
};

window.ham_26_td_0_xac_dinh_khung_tu_anh_ghep = function (template, tongCornersOnStitched, mapPointOnStitched, inLog = null, integralData = null, imgW = 0, imgH = 0, pxPerRef = 1) {
    const log = (m, c) => window.ham_26_0_log('td_ratio', m, c, inLog);

    const std = window.OMR_TdStandardRatio;
    const anchors = template?.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];

    // 1. Xác định 2 mốc góc trên tại Y_anchor = 96.9 trên phiếu ghép
    const ancTL = tongCornersOnStitched?.[0] || mapPointOnStitched(anchors[0][0], anchors[0][1]);
    const ancTR = tongCornersOnStitched?.[1] || mapPointOnStitched(anchors[1][0], anchors[1][1]);

    // 2. Dò 2 mốc đáy vùng TD (Y_ref ≈ 738.55) trực tiếp trên phiếu ghép
    let botLeftTd = mapPointOnStitched(std.tdQuadRef[3][0], std.tdQuadRef[3][1]);
    let botRightTd = mapPointOnStitched(std.tdQuadRef[2][0], std.tdQuadRef[2][1]);

    if (integralData && imgW > 0 && imgH > 0 && typeof window.ham_26_td_1_tim_4_moc === 'function') {
        const tdDet = window.ham_26_td_1_tim_4_moc(
            integralData,
            imgW,
            imgH,
            mapPointOnStitched,
            {
                ...template,
                header: {
                    ...(template?.header || {}),
                    box: [97.6, -74.4, 1455.2, 738.55],
                    corners: std.tdQuadRef
                }
            },
            [ancTL, ancTR, null, null],
            pxPerRef,
            45,
            inLog
        );
        if (tdDet?.[2]) botLeftTd = tdDet[2];
        if (tdDet?.[3]) botRightTd = tdDet[3];
    }

    // 3. Nội suy 2 đỉnh trên của vùng TD (Y_ref = -74.4 và -77.1) dọc theo 2 cạnh trái/phải của TD trên phiếu ghép
    const refTopOffsetL = (96.9 - (-74.4)) / (738.1 - 96.9); // 171.3 / 641.2
    const refTopOffsetR = (96.9 - (-77.1)) / (739.0 - 96.9); // 174.0 / 642.1

    const tdTL = {
        x: ancTL.x - (botLeftTd.x - ancTL.x) * refTopOffsetL,
        y: ancTL.y - (botLeftTd.y - ancTL.y) * refTopOffsetL
    };
    const tdTR = {
        x: ancTR.x - (botRightTd.x - ancTR.x) * refTopOffsetR,
        y: ancTR.y - (botRightTd.y - ancTR.y) * refTopOffsetR
    };
    const tdBR = { x: botRightTd.x, y: botRightTd.y };
    const tdBL = { x: botLeftTd.x, y: botLeftTd.y };

    // 4. Ánh xạ Homography từ tỷ lệ (u, v) của vùng TD chuẩn sang 4 góc TD thực tế trên phiếu ghép
    const mapUvToStitchedPx = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(
            [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1]
            ],
            [tdTL, tdTR, tdBR, tdBL]
        )
        : (u, v) => ({
            x: (1 - u) * (1 - v) * tdTL.x + u * (1 - v) * tdTR.x + u * v * tdBR.x + (1 - u) * v * tdBL.x,
            y: (1 - u) * (1 - v) * tdTL.y + u * (1 - v) * tdTR.y + u * v * tdBR.y + (1 - u) * v * tdBL.y
        });

    const projectUvQuad = (uvList) => uvList.map(([u, v]) => mapUvToStitchedPx(u, v));

    const quadsPx = {
        TD: [tdTL, tdTR, tdBR, tdBL],
        GhiSBD: projectUvQuad(std.ghiSbdUV),
        ToSBD: projectUvQuad(std.toSbdUV),
        GhiMaDe: projectUvQuad(std.ghiMaDeUV),
        ToMaDe: projectUvQuad(std.toMaDeUV)
    };

    log(
        `📏 [TD PHIẾU GHÉP] TL(${Math.round(tdTL.x)},${Math.round(tdTL.y)}) TR(${Math.round(tdTR.x)},${Math.round(tdTR.y)}) BR(${Math.round(tdBR.x)},${Math.round(tdBR.y)}) BL(${Math.round(tdBL.x)},${Math.round(tdBL.y)})`,
        '#00e5ff'
    );
    log(
        `🎯 [ToSBD PHIẾU GHÉP] TL(${Math.round(quadsPx.ToSBD[0].x)},${Math.round(quadsPx.ToSBD[0].y)}) TR(${Math.round(quadsPx.ToSBD[1].x)},${Math.round(quadsPx.ToSBD[1].y)}) BR(${Math.round(quadsPx.ToSBD[2].x)},${Math.round(quadsPx.ToSBD[2].y)}) BL(${Math.round(quadsPx.ToSBD[3].x)},${Math.round(quadsPx.ToSBD[3].y)})`,
        '#00ff00'
    );

    return {
        tdTopLeftPx: tdTL,
        tdTopRightPx: tdTR,
        tdBotRightPx: tdBR,
        tdBotLeftPx: tdBL,
        tdRatioToStitchedPx: mapUvToStitchedPx,
        quadsPx
    };
};


// ==============================================================================
// TỨ GIÁC 4 GÓC [TL, TR, BR, BL] CHO GHI/TÔ SBD & GHI/TÔ MÃ ĐỀ (HỆ 1552x2254)
// ==============================================================================
window.OMR_HeaderQuads = window.OMR_HeaderQuads || {
    GhiSBD: [
        [1046.4, 65.1],
        [1268.2, 65.9],
        [1269.8, 120.2],
        [1045.7, 119.4]
    ],
    ToSBD: [
        [1046.6, 148.9],
        [1270.4, 150.7],
        [1270.4, 676.4],
        [1046.6, 676.4]
    ],
    GhiMaDe: [
        [1297.9, 65.1],
        [1408.4, 66.6],
        [1409.1, 119.2],
        [1297.9, 119.2]
    ],
    ToMaDe: [
        [1295.9, 150.7],
        [1408.6, 151.7],
        [1413.4, 676.9],
        [1297.9, 676.9]
    ]
};



// ==============================================================================
// VÙNG TỔNG (tong) - BƯỚC 1: TÌM 4 Ô ĐỊNH VỊ GÓC TỜ PHIẾU
// ==============================================================================
// window.ham_26_tong_1_tim_4_moc = function (integralData, width, height, template, debugCtx = null, lineW = 2, inLog = null) {
//     const logTong = (msg, color = "#00e5ff") => {
//         if (typeof inLog === 'function') inLog(msg, color);
//     };

//     if (!integralData?.integral || !integralData?.stride || !template) {
//         return [null, null, null, null];
//     }

//     const { integral, stride } = integralData;
//     const refW = template.refWidth || 1552;
//     const refH = template.refHeight || 2254;
//     const sx = width / refW;
//     const sy = height / refH;
//     const scale = Math.max(0.3, Math.min(3, (sx + sy) / 2));

//     const rectSum = (x0, y0, x1, y1) => {
//         x0 = Math.max(0, Math.min(width, Math.round(x0)));
//         y0 = Math.max(0, Math.min(height, Math.round(y0)));
//         x1 = Math.max(0, Math.min(width, Math.round(x1)));
//         y1 = Math.max(0, Math.min(height, Math.round(y1)));
//         const area = Math.max(1, (x1 - x0) * (y1 - y0));
//         const sum = integral[y1 * stride + x1] - integral[y0 * stride + x1] - integral[y1 * stride + x0] + integral[y0 * stride + x0];
//         return { sum, area };
//     };

//     const sizes = [22, 28, 36, 46, 54].map(v => Math.max(10, Math.round(v * scale)));
//     const step = Math.max(2, Math.round(2.5 * scale));
//     const defaultZones = [
//         { name: "TL", zone: [0.01, 0.24, 0.01, 0.18] },
//         { name: "TR", zone: [0.76, 0.99, 0.01, 0.18] },
//         { name: "BL", zone: [0.01, 0.24, 0.82, 0.99] },
//         { name: "BR", zone: [0.76, 0.99, 0.82, 0.99] }
//     ];
//     const zones = Array.isArray(template.searchZones) && template.searchZones.length >= 4
//         ? template.searchZones
//         : defaultZones;

//     const corners = zones.map(({ name, zone }) => {
//         const [xMinF, xMaxF, yMinF, yMaxF] = zone;
//         const xMin = Math.round(width * xMinF);
//         const xMax = Math.round(width * xMaxF);
//         const yMin = Math.round(height * yMinF);
//         const yMax = Math.round(height * yMaxF);

//         logTong(`[tong_1] Mốc ${name}: vùng X[${xMin}..${xMax}], Y[${yMin}..${yMax}]`, "#ffd600");

//         if (debugCtx) {
//             debugCtx.save();
//             debugCtx.strokeStyle = 'rgba(255, 193, 7, 0.9)';
//             debugCtx.lineWidth = lineW;
//             debugCtx.setLineDash([lineW * 3, lineW * 2]);
//             debugCtx.strokeRect(xMin, yMin, xMax - xMin, yMax - yMin);
//             debugCtx.restore();
//         }

//         const upperName = String(name || '').toUpperCase();
//         const scanLeftToRight = upperName.includes('L') || (!upperName.includes('R') && upperName !== 'BR' && upperName !== 'TR');
//         const scanTopToBottom = upperName.includes('T') || (!upperName.includes('B') && upperName !== 'BL' && upperName !== 'BR');
//         const outerX = scanLeftToRight ? xMin : xMax;
//         const outerY = scanTopToBottom ? yMin : yMax;

//         let best = { score: 0, x: (xMin + xMax) / 2, y: (yMin + yMax) / 2, size: sizes[0], distFromOuter: Infinity };

//         for (const size of sizes) {
//             const half = size / 2;
//             const outerHalf = size * 1.1;
//             const yStart = yMin + half;
//             const yEnd = yMax - half;
//             const xStart = xMin + half;
//             const xEnd = xMax - half;
//             if (yEnd < yStart || xEnd < xStart) continue;

//             const ys = [];
//             if (scanTopToBottom) {
//                 for (let y = yStart; y <= yEnd; y += step) ys.push(y);
//             } else {
//                 for (let y = yEnd; y >= yStart; y -= step) ys.push(y);
//             }

//             const xs = [];
//             if (scanLeftToRight) {
//                 for (let x = xStart; x <= xEnd; x += step) xs.push(x);
//             } else {
//                 for (let x = xEnd; x >= xStart; x -= step) xs.push(x);
//             }

//             for (const y of ys) {
//                 for (const x of xs) {
//                     const nearEdge = (x - half < 2) || (x + half > width - 2) || (y - half < 2) || (y + half > height - 2);
//                     if (nearEdge) continue;

//                     const inner = rectSum(x - half, y - half, x + half, y + half);
//                     const outer = rectSum(x - outerHalf, y - outerHalf, x + outerHalf, y + outerHalf);
//                     const innerMean = inner.sum / inner.area;
//                     const ringMean = (outer.sum - inner.sum) / Math.max(1, outer.area - inner.area);
//                     const contrast = innerMean - ringMean;

//                     if (innerMean > 70 && contrast > 45) {
//                         const distFromOuter = Math.hypot(x - outerX, y - outerY);
//                         const isOuterAnchor = best.score <= 45 || (distFromOuter + 10 * scale < best.distFromOuter && contrast >= best.score * 0.85);
//                         const isStronger = contrast > best.score * 1.25;
//                         if (isOuterAnchor || isStronger) {
//                             best = { score: contrast, x, y, size, distFromOuter };
//                         }
//                     }
//                 }
//             }
//         }

//         if (best.score > 45) {
//             logTong(
//                 `📍 [tong_1] Mốc ${name}: (${Math.round(best.x)}, ${Math.round(best.y)}) | tương phản=${Math.round(best.score)}`,
//                 "#00ff00"
//             );
//             if (debugCtx) {
//                 debugCtx.save();
//                 debugCtx.strokeStyle = '#ff0000';
//                 debugCtx.lineWidth = lineW * 2;
//                 debugCtx.strokeRect(best.x - best.size / 2, best.y - best.size / 2, best.size, best.size);
//                 debugCtx.fillStyle = '#00ff00';
//                 debugCtx.beginPath();
//                 debugCtx.arc(best.x, best.y, lineW * 2, 0, Math.PI * 2);
//                 debugCtx.fill();
//                 debugCtx.restore();
//             }
//             return { x: best.x, y: best.y };
//         }

//         logTong(`❌ [tong_1] Không thấy mốc ${name} (Cao nhất: ${Math.round(best.score)})`, "#ff4444");
//         return null;
//     });

//     return corners;
// };


window.ham_26_tong_1_tim_4_moc = function (integralData, width, height, template, debugCtx = null, lineW = 2, inLog = null) {
    const logTong = (msg, color = "#00e5ff") => {
        if (typeof inLog === 'function') inLog(msg, color);
    };

    if (!integralData?.integral || !integralData?.stride || !template) {
        return [null, null, null, null];
    }

    const { integral, stride } = integralData;
    const refW = template.refWidth || 1552;
    const refH = template.refHeight || 2254;
    const sx = width / refW;
    const sy = height / refH;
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

    const sizes = [22, 28, 36, 46, 54].map(v => Math.max(10, Math.round(v * scale)));
    const step = Math.max(2, Math.round(2.5 * scale));
    const defaultZones = [
        { name: "TL", zone: [0.01, 0.24, 0.01, 0.18] },
        { name: "TR", zone: [0.76, 0.99, 0.01, 0.18] },
        { name: "BL", zone: [0.01, 0.24, 0.82, 0.99] },
        { name: "BR", zone: [0.76, 0.99, 0.82, 0.99] }
    ];
    const zones = Array.isArray(template.searchZones) && template.searchZones.length >= 4
        ? template.searchZones
        : defaultZones;

    const veKhungCam = (xMin, xMax, yMin, yMax) => {
        if (!debugCtx) return;
        debugCtx.save();
        debugCtx.strokeStyle = 'rgba(255, 140, 0, 0.95)';
        debugCtx.lineWidth = lineW;
        debugCtx.setLineDash([lineW * 3, lineW * 2]);
        debugCtx.strokeRect(xMin, yMin, xMax - xMin, yMax - yMin);
        debugCtx.restore();
    };

    const timMocTrongKhung = (name, xMin, xMax, yMin, yMax) => {
        const upperName = String(name || '').toUpperCase();
        const scanLeftToRight = upperName.includes('L') || (!upperName.includes('R') && upperName !== 'BR' && upperName !== 'TR');
        const scanTopToBottom = upperName.includes('T') || (!upperName.includes('B') && upperName !== 'BL' && upperName !== 'BR');
        const outerX = scanLeftToRight ? xMin : xMax;
        const outerY = scanTopToBottom ? yMin : yMax;

        let best = { score: 0, x: (xMin + xMax) / 2, y: (yMin + yMax) / 2, size: sizes[0], distFromOuter: Infinity };

        for (const size of sizes) {
            const half = size / 2;
            const outerHalf = size * 1.1;
            const yStart = yMin + half;
            const yEnd = yMax - half;
            const xStart = xMin + half;
            const xEnd = xMax - half;
            if (yEnd < yStart || xEnd < xStart) continue;

            const ys = [];
            if (scanTopToBottom) {
                for (let y = yStart; y <= yEnd; y += step) ys.push(y);
            } else {
                for (let y = yEnd; y >= yStart; y -= step) ys.push(y);
            }

            const xs = [];
            if (scanLeftToRight) {
                for (let x = xStart; x <= xEnd; x += step) xs.push(x);
            } else {
                for (let x = xEnd; x >= xStart; x -= step) xs.push(x);
            }

            for (const y of ys) {
                for (const x of xs) {
                    const nearEdge = (x - half < 2) || (x + half > width - 2) || (y - half < 2) || (y + half > height - 2);
                    if (nearEdge) continue;

                    const inner = rectSum(x - half, y - half, x + half, y + half);
                    const outer = rectSum(x - outerHalf, y - outerHalf, x + outerHalf, y + outerHalf);
                    const innerMean = inner.sum / inner.area;
                    const ringMean = (outer.sum - inner.sum) / Math.max(1, outer.area - inner.area);
                    const contrast = innerMean - ringMean;

                    if (innerMean > 70 && contrast > 45) {
                        const distFromOuter = Math.hypot(x - outerX, y - outerY);
                        const isOuterAnchor = best.score <= 45 || (distFromOuter + 10 * scale < best.distFromOuter && contrast >= best.score * 0.85);
                        const isStronger = contrast > best.score * 1.25;
                        if (isOuterAnchor || isStronger) {
                            best = { score: contrast, x, y, size, distFromOuter };
                        }
                    }
                }
            }
        }

        if (best.score > 45) {
            logTong(
                `📍 [tong_1] Mốc ${name}: (${Math.round(best.x)}, ${Math.round(best.y)}) | tương phản=${Math.round(best.score)}`,
                "#00ff00"
            );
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

        return null;
    };

    const maxExpandH = Math.max(20, Math.round(height * 0.33)); // Chiều cao tối đa 1/4 chiều cao ảnh
    const expandRatios = [0.06, 0.12, 0.18, 0.25];

    const boxStates = zones.map(({ name, zone }) => {
        const [xMinF, xMaxF, yMinF, yMaxF] = zone;
        const xMin = Math.round(width * xMinF);
        const xMax = Math.round(width * xMaxF);
        const yMin = Math.round(height * yMinF);
        const yMax = Math.round(height * yMaxF);
        const upperName = String(name || '').toUpperCase();
        const isTop = upperName.includes('T') || (!upperName.includes('B') && upperName !== 'BL' && upperName !== 'BR');
        return {
            name,
            xMin,
            xMax,
            curYMin: yMin,
            curYMax: yMax,
            isTop,
            corner: null
        };
    });

    // Vòng 1: dò trong khung cam ban đầu
    for (const st of boxStates) {
        logTong(`[tong_1] Mốc ${st.name}: vùng X[${st.xMin}..${st.xMax}], Y[${st.curYMin}..${st.curYMax}]`, "#ffd600");
        st.corner = timMocTrongKhung(st.name, st.xMin, st.xMax, st.curYMin, st.curYMax);
    }

    // Vòng 2: nếu còn mốc trên thiếu, tăng chiều cao (dài xuống, giữ nguyên chiều rộng) tối đa 1/4 chiều cao ảnh
    for (const ratio of expandRatios) {
        const targetH = Math.min(maxExpandH, Math.round(height * ratio));
        let needMoreTop = false;
        for (const st of boxStates) {
            if (!st.isTop || st.corner) continue;
            needMoreTop = true;
            const nextYMax = Math.min(height, Math.max(st.curYMax, st.curYMin + targetH));
            if (nextYMax > st.curYMax) st.curYMax = nextYMax;
            st.corner = timMocTrongKhung(st.name, st.xMin, st.xMax, st.curYMin, st.curYMax);
        }
        if (!needMoreTop || targetH >= maxExpandH) break;
    }

    // Vòng 3: nếu còn mốc dưới thiếu, tăng chiều cao (dài lên, giữ nguyên chiều rộng) tối đa 1/4 chiều cao ảnh
    for (const ratio of expandRatios) {
        const targetH = Math.min(maxExpandH, Math.round(height * ratio));
        let needMoreBot = false;
        for (const st of boxStates) {
            if (st.isTop || st.corner) continue;
            needMoreBot = true;
            const nextYMin = Math.max(0, Math.min(st.curYMin, st.curYMax - targetH));
            if (nextYMin < st.curYMin) st.curYMin = nextYMin;
            st.corner = timMocTrongKhung(st.name, st.xMin, st.xMax, st.curYMin, st.curYMax);
        }
        if (!needMoreBot || targetH >= maxExpandH) break;
    }

    // Luôn vẽ giữ nguyên các khung cam (bao gồm khung đã tăng chiều cao khi chưa dò được mốc)
    for (const st of boxStates) {
        veKhungCam(st.xMin, st.xMax, st.curYMin, st.curYMax);
        if (!st.corner) {
            logTong(`❌ [tong_1] Không thấy mốc ${st.name} (Y[${st.curYMin}..${st.curYMax}], cao ${st.curYMax - st.curYMin}px)`, "#ff4444");
        }
    }

    return boxStates.map(st => st.corner);
};

window.ham_26_tong_2_trai_phang = function (sampleW, sampleH, rawCorners, template, inLog = null, padTopCm = null, padBotCm = null, targetHeightPx = 2500) {
    const log = (m, c) => window.ham_26_0_log('tong_2', m, c, inLog);

    if (!sampleW || !sampleH || !Array.isArray(rawCorners) || rawCorners.length < 4 || !template) {
        log('❌ Dữ liệu đầu vào không hợp lệ để khởi tạo trải phẳng tổng.', '#ff4444');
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

    const topDistPx = Math.hypot(rawCorners[1].x - rawCorners[0].x, rawCorners[1].y - rawCorners[0].y);
    const botDistPx = Math.hypot(rawCorners[3].x - rawCorners[2].x, rawCorners[3].y - rawCorners[2].y);
    const leftDistPx = Math.hypot(rawCorners[2].x - rawCorners[0].x, rawCorners[2].y - rawCorners[0].y);
    const rightDistPx = Math.hypot(rawCorners[3].x - rawCorners[1].x, rawCorners[3].y - rawCorners[1].y);

    const anchorTopRef = Math.max(1, Math.hypot(anchors[1][0] - anchors[0][0], anchors[1][1] - anchors[0][1]));
    const anchorBotRef = Math.max(1, Math.hypot(anchors[3][0] - anchors[2][0], anchors[3][1] - anchors[2][1]));
    const anchorLeftRef = Math.max(1, Math.hypot(anchors[2][0] - anchors[0][0], anchors[2][1] - anchors[0][1]));
    const anchorRightRef = Math.max(1, Math.hypot(anchors[3][0] - anchors[1][0], anchors[3][1] - anchors[1][1]));

    const srcPxPerRefX = ((topDistPx / anchorTopRef) + (botDistPx / anchorBotRef)) / 2;
    const srcPxPerRefY = ((leftDistPx / anchorLeftRef) + (rightDistPx / anchorRightRef)) / 2;
    const srcScale = Math.max(0.25, (srcPxPerRefX + srcPxPerRefY) / 2);

    const mCfg = window.OMR_MarginConfig || {};
    const topCm = Number(padTopCm ?? mCfg.topCm ?? 1.5) || 0;
    const botCm = Number(padBotCm ?? mCfg.botCm ?? 1.5) || 0;
    const sheetCm = Number(mCfg.sheetHeightCm) || 26.5;

    const padTopRef = Math.round(topCm * (refH / sheetCm));
    const padBotRef = Math.round(botCm * (refH / sheetCm));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    // Chiều cao ảnh ghép cố định 2500px, chiều rộng tính theo đúng tỷ lệ phiếu mẫu (refW / totalRefH)
    const dstH = Math.max(1, Math.round(Number(targetHeightPx) || 2500));
    const dstW = Math.max(1, Math.round(dstH * (refW / totalRefH)));
    const pxPerRefX = dstW / refW;
    const pxPerRefY = dstH / totalRefH;
    const pxPerRef = (pxPerRefX + pxPerRefY) / 2;

    log(
        `📐 Ảnh ghép chuẩn chiều cao ${dstH}px | Kích thước ${dstW}x${dstH} px (pxPerRefX=${pxPerRefX.toFixed(4)}, pxPerRefY=${pxPerRefY.toFixed(4)}) | Lề trên=${topCm}cm (${padTopRef} ref), dưới=${botCm}cm (${padBotRef} ref)`,
        '#00e5ff'
    );

    const dstCanvas = document.createElement('canvas');
    dstCanvas.width = dstW;
    dstCanvas.height = dstH;
    const dstCtx = dstCanvas.getContext('2d', { willReadFrequently: true });
    const dstImg = dstCtx.createImageData(dstW, dstH);
    dstImg.data.fill(255);

    const roughMapRefToImg = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(anchors, rawCorners)
        : (rx, ry) => ({ x: rx * srcScale, y: ry * srcScale });

    return {
        refW,
        refH,
        anchors,
        srcScale,
        pxPerRef,
        pxPerRefX,
        pxPerRefY,
        padTopRef,
        padBotRef,
        dstW,
        dstH,
        dstCanvas,
        dstCtx,
        dstImg,
        dstData: dstImg.data,
        roughMapRefToImg,
        mapPoint: (refX, refY) => ({
            x: refX * pxPerRefX,
            y: (refY + padTopRef) * pxPerRefY
        })
    };
};













// ==============================================================================
// VÙNG TIÊU ĐỀ (td) - BƯỚC 1: TÌM 4 Ô ĐỊNH VỊ VÙNG TIÊU ĐỀ (CÓ LOG ĐẦY ĐỦ)
// ==============================================================================
// ==============================================================================
// VÙNG TIÊU ĐỀ (td) - BƯỚC 1: TÌM 4 Ô ĐỊNH VỊ VÙNG TIÊU ĐỀ + VẼ DEBUG

window.ham_26_td_0_xac_dinh_khung_tu_anh_ghep = function (template, tongCornersOnStitched, mapPointOnStitched, inLog = null) {
    const log = (m, c) => window.ham_26_0_log('td_ratio', m, c, inLog);

    const anchors = template?.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];
    const headerBox = template?.header?.box || [96.7, 96.9, 1454.4, 739.2];

    const tlPx = tongCornersOnStitched?.[0] || mapPointOnStitched(anchors[0][0], anchors[0][1]);
    const trPx = tongCornersOnStitched?.[1] || mapPointOnStitched(anchors[1][0], anchors[1][1]);
    const tdBotLeftPx = mapPointOnStitched(headerBox[0], headerBox[3]);
    const tdBotRightPx = mapPointOnStitched(headerBox[2], headerBox[3]);

    const tdTopLeftPx = { x: tlPx.x, y: tlPx.y };
    const tdTopRightPx = { x: trPx.x, y: trPx.y };
    const tdWidthPx = Math.max(1, ((trPx.x - tlPx.x) + (tdBotRightPx.x - tdBotLeftPx.x)) / 2);
    const tdHeightPx = Math.max(1, (((tdBotLeftPx.y - tdTopLeftPx.y) + (tdBotRightPx.y - tdTopRightPx.y)) / 2));

    const refTdW = Math.max(1, anchors[1][0] - anchors[0][0]);
    const refTdH = Math.max(1, headerBox[3] - anchors[0][1]);
    const refTopX = anchors[0][0];
    const refTopY = anchors[0][1];

    // Quy đổi điểm pixel trên ảnh ghép về tỷ lệ chuẩn của vùng TD trên ảnh ghép
    const pxToTdRatio = (pxX, pxY) => {
        const u = (pxX - ((tdTopLeftPx.x + tdBotLeftPx.x) / 2)) / tdWidthPx;
        const v = (pxY - ((tdTopLeftPx.y + tdTopRightPx.y) / 2)) / tdHeightPx;
        return { u, v };
    };

    // Quy đổi tỷ lệ (u, v) trong vùng TD thành tọa độ pixel trực tiếp trên ảnh ghép
    const tdRatioToStitchedPx = (u, v) => {
        const topX = tdTopLeftPx.x + u * (tdTopRightPx.x - tdTopLeftPx.x);
        const botX = tdBotLeftPx.x + u * (tdBotRightPx.x - tdBotLeftPx.x);
        const leftY = tdTopLeftPx.y + v * (tdBotLeftPx.y - tdTopLeftPx.y);
        const rightY = tdTopRightPx.y + v * (tdBotRightPx.y - tdTopRightPx.y);
        return {
            x: (1 - v) * topX + v * botX,
            y: (1 - u) * leftY + u * rightY
        };
    };

    const layQuadPxTuRefBox = (boxRef, quadRef) => {
        const ptsRef = (Array.isArray(quadRef) && quadRef.length === 4)
            ? quadRef
            : [
                [boxRef[0], boxRef[1]],
                [boxRef[2], boxRef[1]],
                [boxRef[2], boxRef[3]],
                [boxRef[0], boxRef[3]]
            ];

        return ptsRef.map(([rx, ry]) => {
            const u = (Number(rx) - refTopX) / refTdW;
            const v = (Number(ry) - refTopY) / refTdH;
            return tdRatioToStitchedPx(u, v);
        });
    };

    const ghiSbdPx = layQuadPxTuRefBox(template?.sbd?.GhiSBD?.box || [1046.1, 209.9, 1268.4, 280.7], window.OMR_HeaderQuads?.GhiSBD);
    const toSbdPx = layQuadPxTuRefBox(template?.sbd?.ToSBD?.box || [1046.1, 280.7, 1268.4, 708.2], window.OMR_HeaderQuads?.ToSBD);
    const ghiMaDePx = layQuadPxTuRefBox(template?.maDe?.GhiMaDe?.box || [1297.5, 211.7, 1412.7, 280.7], window.OMR_HeaderQuads?.GhiMaDe);
    const toMaDePx = layQuadPxTuRefBox(template?.maDe?.ToMaDe?.box || [1297.5, 280.7, 1412.7, 707.3], window.OMR_HeaderQuads?.ToMaDe);

    log(
        `📏 [TD] Kích thước vùng TD trên ảnh ghép: ${Math.round(tdWidthPx)}x${Math.round(tdHeightPx)} px | ToSBD TL(${Math.round(toSbdPx[0].x)},${Math.round(toSbdPx[0].y)}) → BR(${Math.round(toSbdPx[2].x)},${Math.round(toSbdPx[2].y)})`,
        '#00e5ff'
    );

    return {
        tdTopLeftPx,
        tdTopRightPx,
        tdBotLeftPx,
        tdBotRightPx,
        tdWidthPx,
        tdHeightPx,
        pxToTdRatio,
        tdRatioToStitchedPx,
        quadsPx: {
            GhiSBD: ghiSbdPx,
            ToSBD: toSbdPx,
            GhiMaDe: ghiMaDePx,
            ToMaDe: toMaDePx
        }
    };
};



// ==============================================================================
window.ham_26_td_1_tim_4_moc = function (integralData, width, height, roughMapRefToImg, template, tongCorners = null, scale = 1, searchRadiusRef = 55, inLog = null, debugCtx = null, lineW = 2) {
    const log = (m, c) => window.ham_26_0_log('td_1', m, c, inLog);
    const anchors = template?.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];
    const headerBox = template?.header?.box || [96.7, 96.9, 1454.4, 739.2];
    const ySplit1 = Math.round(headerBox[3]);

    const topLeft = tongCorners?.[0] || roughMapRefToImg(anchors[0][0], anchors[0][1]);
    const topRight = tongCorners?.[1] || roughMapRefToImg(anchors[1][0], anchors[1][1]);

    const blEstRef = template?.header?.corners?.[2] || [headerBox[0], ySplit1];
    const brEstRef = template?.header?.corners?.[3] || [headerBox[2], ySplit1];
    const blEst = roughMapRefToImg(blEstRef[0], blEstRef[1]);
    const brEst = roughMapRefToImg(brEstRef[0], brEstRef[1]);

    log(`Dò 4 mốc Tiêu đề (ySplit1=${ySplit1}, r=${searchRadiusRef} ref) | Ước tính BL(${Math.round(blEst.x)},${Math.round(blEst.y)}), BR(${Math.round(brEst.x)},${Math.round(brEst.y)})`, '#ffd600');

    if (!integralData?.integral || !integralData?.stride) {
        log('⚠️ Thiếu integralData, dùng tọa độ ước tính cho Tiêu đề.', '#ff9800');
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

    const timMocPhu = (estPt, name) => {
        const xMin = Math.max(0, Math.round(estPt.x - radiusPx));
        const xMax = Math.min(width, Math.round(estPt.x + radiusPx));
        const yMin = Math.max(0, Math.round(estPt.y - radiusPx));
        const yMax = Math.min(height, Math.round(estPt.y + radiusPx));

        if (debugCtx) {
            debugCtx.save();
            debugCtx.strokeStyle = 'rgba(0, 229, 255, 0.75)';
            debugCtx.lineWidth = Math.max(1.5, lineW * 0.8);
            debugCtx.setLineDash([lineW * 2, lineW * 2]);
            debugCtx.strokeRect(xMin, yMin, Math.max(1, xMax - xMin), Math.max(1, yMax - yMin));
            debugCtx.restore();
        }

        let best = { score: 0, x: estPt.x, y: estPt.y, size: sizes[0] };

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
                        const bestDist = Math.hypot(best.x - estPt.x, best.y - estPt.y);
                        if (best.score <= 45 || contrast > best.score * 1.08 || (Math.abs(contrast - best.score) <= 6 && distToEst < bestDist)) {
                            best = { score: contrast, x, y, size };
                        }
                    }
                }
            }
        }

        if (best.score > 45) {
            const dx = Math.round(best.x - estPt.x);
            const dy = Math.round(best.y - estPt.y);
            log(`📍 ${name}: (${Math.round(best.x)}, ${Math.round(best.y)}) | lệch ước tính=(${dx}, ${dy})px | tương phản=${Math.round(best.score)}`, '#00ff00');
            return { x: best.x, y: best.y, found: true };
        }

        log(`⚠️ ${name}: không thấy mốc phụ rõ, dùng ước tính (${Math.round(estPt.x)}, ${Math.round(estPt.y)})`, '#ff9800');
        return { x: estPt.x, y: estPt.y, found: false };
    };

    const bl = timMocPhu(blEst, 'BL_TieuDe');
    const br = timMocPhu(brEst, 'BR_TieuDe');
    const tdCorners = [topLeft, topRight, { x: bl.x, y: bl.y }, { x: br.x, y: br.y }];

    if (debugCtx) {
        const [tl, tr, blPt, brPt] = tdCorners;
        debugCtx.save();
        debugCtx.strokeStyle = '#38bdf8';
        debugCtx.lineWidth = Math.max(2, lineW * 1.2);
        debugCtx.beginPath();
        debugCtx.moveTo(tl.x, tl.y);
        debugCtx.lineTo(tr.x, tr.y);
        debugCtx.lineTo(brPt.x, brPt.y);
        debugCtx.lineTo(blPt.x, blPt.y);
        debugCtx.closePath();
        debugCtx.stroke();

        const fs = Math.max(12, Math.round(lineW * 6.5));
        debugCtx.font = `bold ${fs}px sans-serif`;
        ['BL_TD', 'BR_TD'].forEach((lbl, idx) => {
            const pt = idx === 0 ? blPt : brPt;
            debugCtx.fillStyle = '#38bdf8';
            debugCtx.beginPath();
            debugCtx.arc(pt.x, pt.y, Math.max(4, lineW * 2), 0, Math.PI * 2);
            debugCtx.fill();
            debugCtx.fillStyle = '#7dd3fc';
            debugCtx.fillText(`${lbl}(${Math.round(pt.x)},${Math.round(pt.y)})`, pt.x + 6, pt.y - 6);
        });
        debugCtx.restore();
    }

    return tdCorners;
};



// ==============================================================================
// VÙNG TIÊU ĐỀ (td) - BƯỚC 2: CẮT DƯ LÊN TRÊN ~1CM & NẮN PHẲNG DẢI TD
// ==============================================================================
// window.ham_26_td_2_trai_phang = function (srcData, sampleW, sampleH, tongCtx, tdCorners, template, inLog = null) {
//     if (!tongCtx || !Array.isArray(tdCorners) || tdCorners.length < 4) return null;

//     const padTopRef = tongCtx.padTopRef || 0;
//     const y0Ref = -padTopRef;
//     const headerBox = template?.header?.box || [96.7, 96.9, 1454.4, 739.2];
//     const ySplit1 = Math.round(headerBox[3]);
//     const leftAnchorX = tongCtx.anchors[0][0];
//     const rightAnchorX = tongCtx.anchors[1][0];

//     const dyL = tdCorners[2].y - tdCorners[0].y;
//     const dxL = tdCorners[2].x - tdCorners[0].x;
//     const lenL = Math.max(1, Math.hypot(dxL, dyL));
//     const extPxL = padTopRef * tongCtx.pxPerRef;

//     const dyR = tdCorners[3].y - tdCorners[1].y;
//     const dxR = tdCorners[3].x - tdCorners[1].x;
//     const lenR = Math.max(1, Math.hypot(dxR, dyR));
//     const extPxR = padTopRef * tongCtx.pxPerRef;

//     const topLeftExt = {
//         x: tdCorners[0].x - (dxL / lenL) * extPxL,
//         y: Math.max(0, tdCorners[0].y - (dyL / lenL) * extPxL)
//     };
//     const topRightExt = {
//         x: tdCorners[1].x - (dxR / lenR) * extPxR,
//         y: Math.max(0, tdCorners[1].y - (dyR / lenR) * extPxR)
//     };

//     window.ham_26_0_do_vao_dai(
//         srcData,
//         sampleW,
//         sampleH,
//         { ...tongCtx, leftAnchorX, rightAnchorX },
//         y0Ref,
//         ySplit1,
//         { leftImg: topLeftExt, rightImg: topRightExt },
//         { leftImg: tdCorners[2], rightImg: tdCorners[3] },
//         true,
//         false,
//         inLog,
//         'Dải 1 (Tiêu đề + lề trên ~1cm)'
//     );

//     return {
//         y0Ref,
//         y1Ref: ySplit1,
//         corners: [topLeftExt, topRightExt, tdCorners[2], tdCorners[3]],
//         splitPair: { leftImg: tdCorners[2], rightImg: tdCorners[3] }
//     };
// };



window.ham_26_td_2_trai_phang = function (srcData, sampleW, sampleH, tongCtx, tdCorners, template, inLog = null) {
    if (!tongCtx || !Array.isArray(tdCorners) || tdCorners.length < 4) return null;

    const padTopRef = tongCtx.padTopRef || 0;
    const y0Ref = -padTopRef;
    const headerBox = template?.header?.box || [96.7, 96.9, 1454.4, 739.2];
    const ySplit1 = Math.round(headerBox[3]);
    const leftAnchorX = tongCtx.anchors[0][0];
    const rightAnchorX = tongCtx.anchors[1][0];
    const srcScale = tongCtx.srcScale || tongCtx.pxPerRef || 1;

    const dyL = tdCorners[2].y - tdCorners[0].y;
    const dxL = tdCorners[2].x - tdCorners[0].x;
    const lenL = Math.max(1, Math.hypot(dxL, dyL));
    const extPxL = padTopRef * srcScale;

    const dyR = tdCorners[3].y - tdCorners[1].y;
    const dxR = tdCorners[3].x - tdCorners[1].x;
    const lenR = Math.max(1, Math.hypot(dxR, dyR));
    const extPxR = padTopRef * srcScale;

    const topLeftExt = {
        x: tdCorners[0].x - (dxL / lenL) * extPxL,
        y: Math.max(0, tdCorners[0].y - (dyL / lenL) * extPxL)
    };
    const topRightExt = {
        x: tdCorners[1].x - (dxR / lenR) * extPxR,
        y: Math.max(0, tdCorners[1].y - (dyR / lenR) * extPxR)
    };

    window.ham_26_0_do_vao_dai(
        srcData,
        sampleW,
        sampleH,
        { ...tongCtx, leftAnchorX, rightAnchorX },
        y0Ref,
        ySplit1,
        { leftImg: topLeftExt, rightImg: topRightExt },
        { leftImg: tdCorners[2], rightImg: tdCorners[3] },
        true,
        false,
        inLog,
        'Dải 1 (Tiêu đề + lề trên)'
    );

    return {
        y0Ref,
        y1Ref: ySplit1,
        corners: [topLeftExt, topRightExt, tdCorners[2], tdCorners[3]],
        splitPair: { leftImg: tdCorners[2], rightImg: tdCorners[3] }
    };
};



window.ham_26_td_3_quet_doc = function (template, scoreBubble, rectified = null, inLog = null) {
    const log = (m, c) => window.ham_26_0_log('td_3', m, c, inLog);
    log('🔎 Quét vùng TD trên phiếu ghép để đọc SBD, Mã đề & cắt Họ tên...', '#00e5ff');

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const areaThresh = Number(penCfg.areaRatioThresh) || 0.31;
    const darkThresh = Number(penCfg.darknessThresh) || 0.13;

    const tdInfo = window.OMR_StitchedTdInfo;

    const docTuLuoiTyLeTd = (quadKey, numCols, numRows, labelLog, zoneType) => {
        const quadPx = tdInfo?.quadsPx?.[quadKey];
        if (!Array.isArray(quadPx) || quadPx.length < 4) return '';

        const mesh = typeof window.ham_26_0_noi_suy_luoi_tu_giac === 'function'
            ? window.ham_26_0_noi_suy_luoi_tu_giac(
                quadPx.map(p => [p.x, p.y]),
                numCols,
                numRows
            )
            : null;
        if (!mesh) return '';

        const cols = [];
        for (let colIdx = 0; colIdx < numCols; colIdx++) {
            const scores = [];
            for (let digitIdx = 0; digitIdx < numRows; digitIdx++) {
                const pt = mesh.grid[digitIdx][colIdx];
                // pt.x, pt.y đã là tọa độ pixel trực tiếp trên phiếu ghép -> dùng hàm chấm theo tọa độ px trực tiếp
                const raw = typeof window.ham_26_5d_cham_px_truc_tiep === 'function'
                    ? window.ham_26_5d_cham_px_truc_tiep(pt.x, pt.y, zoneType)
                    : scoreBubble(pt.x, pt.y, zoneType);
                const val = typeof raw === 'object' && raw !== null
                    ? (Number(raw.areaRatio ?? raw.score ?? 0) || 0)
                    : (Number(raw) || 0);
                const marked = typeof raw === 'object' && raw !== null
                    ? Boolean(raw.isMarked || ((raw.areaRatio || 0) >= areaThresh && (raw.avgDarkness || 0) >= darkThresh * 0.85))
                    : val >= areaThresh;
                scores.push({ digit: String(digitIdx), val, marked });
            }

            const sorted = [...scores].sort((a, b) => b.val - a.val);
            const best = sorted[0];
            const second = sorted[1];
            const median = sorted[Math.floor(sorted.length / 2)];
            const daTo = best.marked && ((best.val - second.val) >= 0.04 || !second.marked);
            const chon = daTo ? best.digit : '?';

            log(
                `   • ${labelLog} Cột ${colIdx + 1}: [${chon}] (Nhất: ${best.digit}=${best.val.toFixed(2)} | Nhì: ${second.digit}=${second.val.toFixed(2)} | Nền: ${median.val.toFixed(2)})`,
                daTo ? '#00ff00' : '#ff9800'
            );
            cols.push(chon);
        }
        return cols.join('');
    };

    const sbdCols = template?.sbd?.ToSBD?.xs?.length || 8;
    const sbdRows = template?.sbd?.ToSBD?.ys?.length || 10;
    const student_no = docTuLuoiTyLeTd('ToSBD', sbdCols, sbdRows, 'SBD', 'sbd');

    const mdCols = Math.min(4, template?.maDe?.ToMaDe?.xs?.length || 4);
    const mdRows = template?.maDe?.ToMaDe?.ys?.length || 10;
    const code = docTuLuoiTyLeTd('ToMaDe', mdCols, mdRows, 'Mã đề', 'made');

    let nameImageUrl = '';
    if (rectified && typeof window.ham_26_5m_cat_anh_ten_hoc_sinh === 'function') {
        try {
            nameImageUrl = window.ham_26_5m_cat_anh_ten_hoc_sinh(rectified, student_no) || '';
            log(nameImageUrl ? '✂️ Đã cắt ảnh vùng họ tên học sinh.' : '⚠️ Không tạo được ảnh cắt vùng họ tên.', nameImageUrl ? '#00ff00' : '#ff9800');
        } catch (err) {
            log(`❌ Lỗi cắt ảnh vùng họ tên: ${err.message}`, '#ff4444');
        }
    }

    log(`✅ Kết quả Tiêu đề (trên phiếu ghép): SBD=[${student_no}] | Mã đề=[${code}]`, '#00ffcc');
    return { student_no, code, nameImageUrl };
};








window.ham_26_td_4_cham_diem = function (sbd, maDe, keys = [], options = {}, inLog = null) {
    const log = (m, c) => window.ham_26_0_log('td_4', m, c, inLog);
    const cleanSbd = String(sbd || '').trim();
    const cleanMaDe = String(maDe || '').trim();

    const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
        ? window.ham_26_10_1_tra_cuu_hoc_sinh(cleanSbd)
        : { hoTen: '', lop: '' };

    const dGoc = Array.isArray(keys)
        ? keys.find(k => String(k.ma_de).trim() === cleanMaDe)
        : null;

    if (!dGoc) {
        log(`❌ Không tìm thấy đáp án cho mã đề [${cleanMaDe}] (Tổng số mã đề hiện có: ${Array.isArray(keys) ? keys.length : 0}).`, '#ff4444');
        if (!options?.silentNoKey) {
            alert(`Cảnh báo: Mã đề [${cleanMaDe}] chưa có đáp án trong hệ thống! Vui lòng sửa lại mã đề.`);
        }
    } else {
        log(`✅ Khớp SBD=[${cleanSbd}] (${infoHs.hoTen || 'Chưa có tên'}) | Mã đề=[${cleanMaDe}]`, '#00ff00');
    }

    return {
        sbd: cleanSbd,
        maDe: cleanMaDe,
        hoTen: infoHs.hoTen || '',
        lop: infoHs.lop || '',
        dGoc
    };
};

// ==============================================================================
// HÀM PHỤ DÙNG CHUNG: DÒ CẶP Ô VUÔNG ĐEN PHỤ HAI BIÊN TRÁI/PHẢI TẠI ĐƯỜNG RANH GIỚI Y
// ==============================================================================

// ==============================================================================
// VÙNG PHẦN I (p1) - BƯỚC 1: TÌM 4 Ô ĐỊNH VỊ KHUNG PHẦN I (ySplit1 -> ySplit2)
// ==============================================================================
window.ham_26_p1_1_tim_4_moc = function (integralData, width, height, roughMapRefToImg, template, topPairFromTd = null, scale = 1, inLog = null) {
    const anchors = template?.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];
    const headerBox = template?.header?.box || [96.7, 96.9, 1454.4, 739.2];
    const p1Box = template?.part1?.box || [95.4, 759.3, 1454.5, 1229.8];
    const p2Box = template?.part2?.box || [95.4, 1230.3, 1454.5, 1532.4];

    const ySplit1 = Math.round(headerBox[3]);
    const ySplit2 = Math.round((p1Box[3] + p2Box[1]) / 2);
    const leftAnchorX = anchors[0][0];
    const rightAnchorX = anchors[1][0];

    const topPair = (topPairFromTd?.leftImg && topPairFromTd?.rightImg)
        ? topPairFromTd
        : window.ham_26_0_tim_cap_moc_ranh_gioi(integralData, width, height, roughMapRefToImg, leftAnchorX, rightAnchorX, ySplit1, scale, 45, inLog, 'p1_1_top');

    const botPair = window.ham_26_0_tim_cap_moc_ranh_gioi(
        integralData,
        width,
        height,
        roughMapRefToImg,
        leftAnchorX,
        rightAnchorX,
        ySplit2,
        scale,
        45,
        inLog,
        'p1_1_bot'
    );

    return {
        y0Ref: ySplit1,
        y1Ref: ySplit2,
        topPair,
        botPair,
        corners: [topPair.leftImg, topPair.rightImg, botPair.leftImg, botPair.rightImg]
    };
};

// ==============================================================================
// VÙNG PHẦN I (p1) - BƯỚC 2: TRẢI PHẲNG RIÊNG DẢI PHẦN I VÀO KHUNG TỔNG
// ==============================================================================
window.ham_26_p1_2_trai_phang = function (srcData, sampleW, sampleH, tongCtx, p1MocInfo, inLog = null) {
    if (!tongCtx || !p1MocInfo) return null;

    const leftAnchorX = tongCtx.anchors[0][0];
    const rightAnchorX = tongCtx.anchors[1][0];

    window.ham_26_0_do_vao_dai(
        srcData,
        sampleW,
        sampleH,
        { ...tongCtx, leftAnchorX, rightAnchorX },
        p1MocInfo.y0Ref,
        p1MocInfo.y1Ref,
        p1MocInfo.topPair,
        p1MocInfo.botPair,
        false,
        false,
        inLog,
        'Dải 2 (Phần I)'
    );

    return {
        y0Ref: p1MocInfo.y0Ref,
        y1Ref: p1MocInfo.y1Ref,
        corners: p1MocInfo.corners,
        splitPair: p1MocInfo.botPair
    };
};

// ==============================================================================
// VÙNG PHẦN I (p1) - BƯỚC 3: QUÉT ĐỌC ĐÁP ÁN PHẦN I (40 CÂU ABCD)
// ==============================================================================
window.ham_26_p1_3_quet_doc = function (p1Cfg, scoreBubble, soCauCanDoc, inLog = null) {
    if (!p1Cfg || !p1Cfg.colXs?.length || !p1Cfg.blockOffsets?.length) return '';

    const tongCau = soCauCanDoc
        ? Math.min(soCauCanDoc, p1Cfg.maxQuestions || 40)
        : (p1Cfg.maxQuestions || 40);
    const perBlock = p1Cfg.perBlock || 10;
    const labels = p1Cfg.labels || ['A', 'B', 'C', 'D'];
    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const areaThresh = Number(penCfg.areaRatioThresh) || 0.31;
    const darkThresh = Number(penCfg.darknessThresh) || 0.13;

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

        const sorted = [...choices].sort((a, b) => (b.areaRatio - a.areaRatio) || (b.score - a.score));
        const best = sorted[0];
        const second = sorted[1];

        const chon = best.isMarked ? best.label : '_';
        ketQua += (q === 0 ? '' : '  ') + `${q + 1}.${chon}`;

        if (typeof inLog === 'function' && (chon === '_' || Math.abs(best.areaRatio - second.areaRatio) < 0.06)) {
            const mau = chon === '_' ? '#ff9800' : '#ffc107';
            inLog(`   • [p1_3] Câu ${q + 1}: [${chon}] (S_đậm nhất: ${best.label}=${(best.areaRatio * 100).toFixed(0)}% | Nhì: ${second.label}=${(second.areaRatio * 100).toFixed(0)}%)`, mau);
        }
    }

    return ketQua;
};


// ==============================================================================
// VÙNG PHẦN I (p1) - BƯỚC 4: CHẤM ĐIỂM & VẼ ĐỐI CHIẾU PHẦN I (40 CÂU ABCD)
// ==============================================================================
window.ham_26_p1_4_cham_diem = function (bl_p1, dGoc, cauTruc, ctx = null, mapPoint = null, r = 16, lw = 3, fmtDiem = null) {
    const fmt = typeof fmtDiem === 'function'
        ? fmtDiem
        : (val) => (Math.round(val * 100) / 100).toString().replace('.', ',');
    const grid2ColStyle = 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 10px;';

    const soCau = cauTruc?.p1_so_cau || 0;
    if (soCau <= 0) {
        return {
            arr_p1: [],
            diemP1: 0,
            soDungP1: 0,
            htmlChiTiet: '',
            groupData: null
        };
    }

    const da_p1 = dGoc?.dap_an_p1 || '';
    const diemMoiCau1 = cauTruc?.p1_diem_moi_cau || 0;
    const arr_p1 = String(bl_p1 || '')
        .split(/\s{2,}/)
        .map(item => (item.split('.')[1] || '_').trim());

    let diemP1 = 0;
    let soDungP1 = 0;
    let htmlChiTiet = `<div style="font-weight: 800; color: #212529; margin-bottom: 3px;">Phần 1:</div><div style="${grid2ColStyle}">`;
    const itemsP1 = [];

    for (let i = 0; i < soCau; i++) {
        const chon = arr_p1[i] || '_';
        const dung = da_p1.charAt(i) || '_';
        const isRight = (chon.length === 1 && chon !== '_' && chon === dung);

        if (isRight) {
            diemP1 += diemMoiCau1;
            soDungP1++;
            const dongTxt = `${i + 1}.${chon} (Đúng: ${fmt(diemMoiCau1)}đ)`;
            htmlChiTiet += `<div style="color: #0d6efd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${dongTxt}</div>`;
            itemsP1.push({ text: dongTxt, color: '#0d6efd' });
        } else {
            const dongTxt = `${i + 1}.${chon} (ĐA: ${i + 1}.${dung} --> Sai)`;
            htmlChiTiet += `<div style="color: #e05353; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${i + 1}.${chon} (ĐA: ${i + 1}.${dung} --&gt; Sai)</div>`;
            itemsP1.push({ text: dongTxt, color: '#e05353' });
        }
    }
    htmlChiTiet += `</div>`;

    diemP1 = Math.round(diemP1 * 100) / 100;
    const head1 = `Phần 1: ${fmt(diemP1)} (đúng ${soDungP1}/${soCau})`;
    const subRows1 = [];
    for (let row = 0; row < 4; row++) {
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

    // Vẽ đối chiếu Phần I lên debugCanvas nếu có
    const p1Cfg = window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']?.part1
        || window.OMR_TEMPLATES?.bgd2025?.part1;
    if (ctx && typeof mapPoint === 'function' && p1Cfg) {
        const labels = p1Cfg.labels || ['A', 'B', 'C', 'D'];
        const perBlock = p1Cfg.perBlock || 10;
        const isBlocked = (key) => window.OMR_BubbleStates?.[key] === 'blocked';

        for (let q = 0; q < soCau; q++) {
            const offsetX = p1Cfg.blockOffsets[Math.floor(q / perBlock)] ?? 0;
            const y = p1Cfg.startY + (q % perBlock) * p1Cfg.stepY;
            const chonRaw = String(arr_p1[q] || '_').trim().toUpperCase();
            const dung = String(da_p1.charAt(q) || '').trim().toUpperCase();

            let ch = [...chonRaw].find(c => labels.includes(c)) || '';
            if (ch && isBlocked(`p1:${q}:${ch}`)) ch = '';

            const hasMarked = Boolean(ch);
            const isRight = hasMarked && ch === dung;
            const needShowAlertKey = Boolean(dung) && !isRight;

            const idxDung = labels.indexOf(dung);
            if (idxDung >= 0 && typeof window.ham_26_0_ve_o_doi_chieu === 'function') {
                window.ham_26_0_ve_o_doi_chieu(ctx, mapPoint, p1Cfg.colXs[idxDung] + offsetX, y, r, lw, needShowAlertKey ? 'wrong_key' : 'correct_key');
            }
            if (hasMarked) {
                const idxChon = labels.indexOf(ch);
                if (idxChon >= 0 && typeof window.ham_26_0_ve_o_doi_chieu === 'function') {
                    window.ham_26_0_ve_o_doi_chieu(ctx, mapPoint, p1Cfg.colXs[idxChon] + offsetX, y, r, lw, isRight ? 'right' : 'wrong');
                }
            }
        }
    }

    return {
        arr_p1,
        diemP1,
        soDungP1,
        htmlChiTiet,
        groupData: { headerText: head1, subRows: subRows1, isFinal: false }
    };
};

// ==============================================================================
// VÙNG PHẦN II (p2) - BƯỚC 1: TÌM 4 Ô ĐỊNH VỊ KHUNG PHẦN II (ySplit2 -> ySplit3)
// ==============================================================================
window.ham_26_p2_1_tim_4_moc = function (integralData, width, height, roughMapRefToImg, template, topPairFromP1 = null, scale = 1, inLog = null) {
    const anchors = template?.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];
    const p1Box = template?.part1?.box || [95.4, 759.3, 1454.5, 1229.8];
    const p2Box = template?.part2?.box || [95.4, 1230.3, 1454.5, 1532.4];
    const p3Box = template?.part3?.box || [92.7, 1532.1, 1455.0, 2154.3];

    const ySplit2 = Math.round((p1Box[3] + p2Box[1]) / 2);
    const ySplit3 = Math.round((p2Box[3] + p3Box[1]) / 2);
    const leftAnchorX = anchors[0][0];
    const rightAnchorX = anchors[1][0];

    const topPair = (topPairFromP1?.leftImg && topPairFromP1?.rightImg)
        ? topPairFromP1
        : window.ham_26_0_tim_cap_moc_ranh_gioi(integralData, width, height, roughMapRefToImg, leftAnchorX, rightAnchorX, ySplit2, scale, 45, inLog, 'p2_1_top');

    const botPair = window.ham_26_0_tim_cap_moc_ranh_gioi(
        integralData,
        width,
        height,
        roughMapRefToImg,
        leftAnchorX,
        rightAnchorX,
        ySplit3,
        scale,
        45,
        inLog,
        'p2_1_bot'
    );

    return {
        y0Ref: ySplit2,
        y1Ref: ySplit3,
        topPair,
        botPair,
        corners: [topPair.leftImg, topPair.rightImg, botPair.leftImg, botPair.rightImg]
    };
};

// ==============================================================================
// VÙNG PHẦN II (p2) - BƯỚC 2: TRẢI PHẲNG RIÊNG DẢI PHẦN II VÀO KHUNG TỔNG
// ==============================================================================
window.ham_26_p2_2_trai_phang = function (srcData, sampleW, sampleH, tongCtx, p2MocInfo, inLog = null) {
    if (!tongCtx || !p2MocInfo) return null;

    const leftAnchorX = tongCtx.anchors[0][0];
    const rightAnchorX = tongCtx.anchors[1][0];

    window.ham_26_0_do_vao_dai(
        srcData,
        sampleW,
        sampleH,
        { ...tongCtx, leftAnchorX, rightAnchorX },
        p2MocInfo.y0Ref,
        p2MocInfo.y1Ref,
        p2MocInfo.topPair,
        p2MocInfo.botPair,
        false,
        false,
        inLog,
        'Dải 3 (Phần II)'
    );

    return {
        y0Ref: p2MocInfo.y0Ref,
        y1Ref: p2MocInfo.y1Ref,
        corners: p2MocInfo.corners,
        splitPair: p2MocInfo.botPair
    };
};



// ==============================================================================
// VÙNG PHẦN II (p2) - BƯỚC 3: QUÉT ĐỌC ĐÁP ÁN PHẦN II (8 CÂU ĐÚNG/SAI)
// ==============================================================================
window.ham_26_p2_3_quet_doc = function (p2Cfg, scoreBubble, soCauCanDoc, inLog = null) {
    if (!p2Cfg || !p2Cfg.questionXs?.length) return '';

    const tongCau = soCauCanDoc
        ? Math.min(soCauCanDoc, p2Cfg.questionXs.length)
        : p2Cfg.questionXs.length;
    const labels = p2Cfg.labels || ['Đ', 'S'];
    const subLabels = ['a', 'b', 'c', 'd'];
    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const areaThresh = Number(penCfg.areaRatioThresh) || 0.31;
    const darkThresh = Number(penCfg.darknessThresh) || 0.13;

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
        inLog(`   • [p2_3] Bỏ trống (${canChuY.length} ý): ${canChuY.join(', ')}`, "#ff9800");
    }

    return ketQua.join('     ');
};

// ==============================================================================
// VÙNG PHẦN II (p2) - BƯỚC 4: CHẤM ĐIỂM & VẼ ĐỐI CHIẾU PHẦN II (8 CÂU ĐÚNG/SAI)
// ==============================================================================
window.ham_26_p2_4_cham_diem = function (bl_p2, dGoc, cauTruc, ctx = null, mapPoint = null, r = 16, lw = 3, fmtDiem = null) {
    const fmt = typeof fmtDiem === 'function'
        ? fmtDiem
        : (val) => (Math.round(val * 100) / 100).toString().replace('.', ',');
    const grid2ColStyle = 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 10px;';

    const soCau = cauTruc?.p2_so_cau || 0;
    if (soCau <= 0) {
        return {
            arr_p2: [],
            diemP2: 0,
            htmlChiTiet: '',
            groupData: null
        };
    }

    const da_p2 = dGoc?.dap_an_p2 || [];
    const baremP2 = cauTruc?.p2_diem_muc_do || [0.1, 0.25, 0.5, 1.0];
    const arr_p2 = String(bl_p2 || '')
        .split(/\s{2,}|\|/)
        .map(item => {
            let cleaned = item.trim().replace(/^[①②③④⑤⑥⑦⑧❶❷❸❹❺❻❼❽]\s*/, '');
            if (/^\d+\./.test(cleaned)) {
                cleaned = cleaned.slice(cleaned.indexOf('.') + 1);
            }
            return cleaned.trim() || '____';
        })
        .filter(Boolean);

    let diemP2 = 0;
    let htmlChiTiet = `<div style="font-weight: 800; color: #212529; margin-top: 6px; margin-bottom: 3px;">Phần 2:</div><div style="${grid2ColStyle}">`;
    const itemsP2 = [];

    for (let i = 0; i < soCau; i++) {
        const chon4Y = arr_p2[i] || '____';
        const dung4Y = da_p2[i] || '____';
        let soYRight = 0;

        for (let sub = 0; sub < 4; sub++) {
            const c = chon4Y.charAt(sub);
            const d = dung4Y.charAt(sub);
            if (c && d && c !== '_' && c === d) soYRight++;
        }

        const diemCau2 = (soYRight > 0 && soYRight <= 4) ? (baremP2[soYRight - 1] || 0) : 0;
        diemP2 += diemCau2;

        const mauDong = soYRight === 4 ? '#0d6efd' : '#e05353';
        const dongTxt = `${i + 1}>${chon4Y} (ĐA: ${dung4Y} --> đúng ${soYRight}/4 ý: ${fmt(diemCau2)}đ)`;
        htmlChiTiet += `<div style="color: ${mauDong}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${i + 1}&gt;${chon4Y} (ĐA: ${dung4Y} --&gt; ${soYRight}/4 ý: ${fmt(diemCau2)}đ)</div>`;
        itemsP2.push({ text: dongTxt, color: mauDong });
    }
    htmlChiTiet += `</div>`;

    diemP2 = Math.round(diemP2 * 100) / 100;
    const head2 = `Phần 2:  ${fmt(diemP2)}`;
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

    // Vẽ đối chiếu Phần II lên debugCanvas nếu có
    const p2Cfg = window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']?.part2
        || window.OMR_TEMPLATES?.bgd2025?.part2;
    if (ctx && typeof mapPoint === 'function' && p2Cfg) {
        const labels = p2Cfg.labels || ['Đ', 'S'];
        const isBlocked = (key) => window.OMR_BubbleStates?.[key] === 'blocked';

        for (let q = 0; q < soCau; q++) {
            const xs = p2Cfg.questionXs?.[q];
            if (!xs) continue;
            const [xDung, xSai] = xs;
            const chon4Y = arr_p2[q] || '____';
            const dung4Y = da_p2[q] || '____';

            for (let sub = 0; sub < 4; sub++) {
                const y = p2Cfg.startY + sub * p2Cfg.stepY;
                let c = chon4Y.charAt(sub);
                const d = dung4Y.charAt(sub);

                if (c === labels[0] && isBlocked(`p2:${q}:${sub}:${labels[0]}`)) c = '_';
                if (c === labels[1] && isBlocked(`p2:${q}:${sub}:${labels[1]}`)) c = '_';

                const hasMarked = (c === 'Đ' || c === 'S');
                const isRight = hasMarked && (d === 'Đ' || d === 'S') && c === d;
                const needShowAlertKey = (d === 'Đ' || d === 'S') && !isRight;

                if ((d === 'Đ' || d === 'S') && typeof window.ham_26_0_ve_o_doi_chieu === 'function') {
                    window.ham_26_0_ve_o_doi_chieu(ctx, mapPoint, d === 'Đ' ? xDung : xSai, y, r, lw, needShowAlertKey ? 'wrong_key' : 'correct_key');
                }
                if (hasMarked && typeof window.ham_26_0_ve_o_doi_chieu === 'function') {
                    const isSubRight = (c === 'Đ' && d === 'Đ') || (c === 'S' && d === 'S');
                    window.ham_26_0_ve_o_doi_chieu(ctx, mapPoint, c === 'Đ' ? xDung : xSai, y, r, lw, isSubRight ? 'right' : 'wrong');
                }
            }
        }
    }

    return {
        arr_p2,
        diemP2,
        htmlChiTiet,
        groupData: { headerText: head2, subRows: subRows2, isFinal: false }
    };
};


// ==============================================================================
// VÙNG PHẦN III (p3) - BƯỚC 1: TÌM MỐC & CẮT DƯ XUỐNG DƯỚI ~1CM
// ==============================================================================
window.ham_26_p3_1_tim_4_moc = function (integralData, width, height, roughMapRefToImg, template, topPairFromP2 = null, bottomPairFromTong = null, scale = 1, inLog = null, padBotRef = 0) {
    const anchors = template?.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];
    const p2Box = template?.part2?.box || [95.4, 1230.3, 1454.5, 1532.4];
    const p3Box = template?.part3?.box || [92.7, 1532.1, 1455.0, 2154.3];

    const ySplit3 = Math.round((p2Box[3] + p3Box[1]) / 2);
    const botAnchorY = Math.round(
        (((anchors[2]?.[1] ?? 2157.1) + (anchors[3]?.[1] ?? 2157.1)) / 2)
    );
    const leftAnchorX = anchors[0][0];
    const rightAnchorX = anchors[1][0];

    const topPair = (topPairFromP2?.leftImg && topPairFromP2?.rightImg)
        ? topPairFromP2
        : window.ham_26_0_tim_cap_moc_ranh_gioi(integralData, width, height, roughMapRefToImg, leftAnchorX, rightAnchorX, ySplit3, scale, 45, inLog, 'p3_1_top');

    const botPair = {
        leftImg: bottomPairFromTong?.leftImg || roughMapRefToImg(leftAnchorX, anchors[2]?.[1] ?? 2157.1),
        rightImg: bottomPairFromTong?.rightImg || roughMapRefToImg(rightAnchorX, anchors[3]?.[1] ?? 2157.1)
    };

    return {
        y0Ref: ySplit3,
        y1Ref: botAnchorY,
        topPair,
        botPair,
        corners: [topPair.leftImg, topPair.rightImg, botPair.leftImg, botPair.rightImg]
    };
};





// ==============================================================================
// HÀM ĐIỀU PHỐI 26.5: CẮT, NẮN PHẲNG TD / P1 / P2 / P3, RÁP ẢNH & HIỂN THỊ
// ==============================================================================
window.OMR_DebugOnlyTong = false;



window.ham_26_p3_2_trai_phang = function (srcData, sampleW, sampleH, tongCtx, p3MocInfo, inLog = null) {
    if (!tongCtx || !p3MocInfo) return null;

    const leftAnchorX = tongCtx.anchors[0][0];
    const rightAnchorX = tongCtx.anchors[1][0];

    window.ham_26_0_do_vao_dai(
        srcData,
        sampleW,
        sampleH,
        { ...tongCtx, leftAnchorX, rightAnchorX },
        p3MocInfo.y0Ref,
        p3MocInfo.y1Ref,
        p3MocInfo.topPair,
        p3MocInfo.botPair,
        false,
        true,
        inLog,
        'Dải 4 (Phần III & Chân phiếu)'
    );

    return {
        y0Ref: p3MocInfo.y0Ref,
        y1Ref: p3MocInfo.y1Ref,
        corners: p3MocInfo.corners,
        splitPair: p3MocInfo.botPair
    };
};

// ==============================================================================
// VÙNG PHẦN III (p3) - BƯỚC 3: QUÉT ĐỌC ĐÁP ÁN PHẦN III (6 CÂU TRẢ LỜI NGẮN)
// ==============================================================================
window.ham_26_p3_3_quet_doc = function (p3Cfg, scoreBubble, soCauCanDoc, inLog = null) {
    if (!p3Cfg || !p3Cfg.baseXs?.length || !p3Cfg.colOffsets?.length) return '';

    const tongCau = soCauCanDoc
        ? Math.min(soCauCanDoc, p3Cfg.baseXs.length)
        : p3Cfg.baseXs.length;
    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const areaThresh = Number(penCfg.areaRatioThresh) || 0.31;
    const darkThresh = Number(penCfg.darknessThresh) || 0.13;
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
                        `❌ [p3_3] LỖI Câu ${qIdx + 1} Cột ${colIdx + 1}: Tô 2 ô cùng cột ngang nhau [${c1.digit} & ${c2.digit}] -> Sai!`,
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

        const activeColsSet = new Set(activeDigitCols.map(d => d.col));
        if (commaCol >= 0) activeColsSet.add(commaCol);

        const sortedActiveCols = [...activeColsSet].sort((a, b) => a - b);
        let hasSkippedCol = false;
        if (sortedActiveCols.length >= 2) {
            const firstCol = sortedActiveCols[0];
            const lastCol = sortedActiveCols[sortedActiveCols.length - 1];
            for (let c = firstCol; c <= lastCol; c++) {
                if (!activeColsSet.has(c)) {
                    hasSkippedCol = true;
                    break;
                }
            }
        }

        let wrongCol = hasSkippedCol;
        if (!wrongCol && commaCol >= 0) {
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
            const moTaCot = [...activeColsSet]
                .sort((a, b) => a - b)
                .map(c => c === commaCol ? `Cột ${c + 1}(,)` : `Cột ${c + 1}(${colResults[c]?.digit || ''})`)
                .join(' -> ');
            if (typeof inLog === 'function') {
                inLog(
                    `❌ [p3_3] LỖI Câu ${q + 1}: Tô sai/nhảy cột [${moTaCot}] -> Tính Sai!`,
                    "#ff4444"
                );
            }
        } else {
            const parts = [];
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
            inLog(`   • [p3_3] Câu ${q + 1}: [_] (Chưa đạt ngưỡng diện tích đậm)`, "#ff9800");
        }
    }

    return ketQua.join('     ');
};





// ==============================================================================
// VÙNG PHẦN III (p3) - BƯỚC 4: CHẤM ĐIỂM & VẼ ĐỐI CHIẾU PHẦN III (6 CÂU TLN)
// ==============================================================================
window.ham_26_p3_4_cham_diem = function (bl_p3, dGoc, cauTruc, ctx = null, mapPoint = null, r = 16, lw = 3, fmtDiem = null) {
    const fmt = typeof fmtDiem === 'function'
        ? fmtDiem
        : (val) => (Math.round(val * 100) / 100).toString().replace('.', ',');
    const grid2ColStyle = 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 10px;';

    const soCau = cauTruc?.p3_so_cau || 0;
    if (soCau <= 0) {
        return {
            arr_p3: [],
            diemP3: 0,
            soDungP3: 0,
            htmlChiTiet: '',
            groupData: null
        };
    }

    const da_p3 = dGoc?.dap_an_p3 || [];
    const diemMoiCau3 = cauTruc?.p3_diem_moi_cau || 0;
    const arr_p3 = String(bl_p3 || '')
        .split(/\s{2,}|\|/)
        .map(item => {
            let cleaned = item.trim().replace(/^[①②③④⑤⑥⑦⑧❶❷❸❹❺❻❼❽]\s*/, '');
            if (/^\d+\./.test(cleaned)) {
                cleaned = cleaned.slice(cleaned.indexOf('.') + 1);
            }
            return cleaned.replace(/\s/g, '').replace(/\./g, ',');
        })
        .filter(Boolean);

    let diemP3 = 0;
    let soDungP3 = 0;
    let htmlChiTiet = `<div style="font-weight: 800; color: #212529; margin-top: 6px; margin-bottom: 3px;">Phần 3:</div><div style="${grid2ColStyle}">`;
    const itemsP3 = [];

    for (let i = 0; i < soCau; i++) {
        const chon = arr_p3[i] || '_';
        const dung = String(da_p3[i] || '').replace(/\s/g, '').replace(/\./g, ',');
        const isRight = (chon !== '' && chon !== '_' && chon !== 'ERR_2O' && chon !== 'ERR_COL' && dung !== '' && chon === dung);

        if (isRight) {
            diemP3 += diemMoiCau3;
            soDungP3++;
            const dongTxt = `${i + 1}> ${chon} (ĐA: ${dung} --> Đúng: ${fmt(diemMoiCau3)}đ)`;
            htmlChiTiet += `<div style="color: #0d6efd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${dongTxt}</div>`;
            itemsP3.push({ text: dongTxt, color: '#0d6efd' });
        } else {
            const dongTxt = `${i + 1}> ${chon} (ĐA: ${dung || '_'} --> Sai)`;
            htmlChiTiet += `<div style="color: #e05353; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${i + 1}> ${chon} (ĐA: ${dung || '_'} --&gt; Sai)</div>`;
            itemsP3.push({ text: dongTxt, color: '#e05353' });
        }
    }
    htmlChiTiet += `</div>`;

    diemP3 = Math.round(diemP3 * 100) / 100;
    const head3 = `Phần 3: ${fmt(diemP3)} (đúng ${soDungP3}/${soCau})`;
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

    // Vẽ đối chiếu Phần III lên debugCanvas nếu có
    const p3Cfg = window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']?.part3
        || window.OMR_TEMPLATES?.bgd2025?.part3;
    if (ctx && typeof mapPoint === 'function' && p3Cfg) {
        const isBlocked = (key) => window.OMR_BubbleStates?.[key] === 'blocked';

        const veChuoiPart3 = (base, rawStr, mode) => {
            if (!rawStr || rawStr === '_' || rawStr === 'ERR_2O' || rawStr === 'ERR_COL') return;
            let colIdx = 0;
            if (rawStr.startsWith('-')) {
                if (p3Cfg.minusY != null && p3Cfg.colOffsets[colIdx] != null) {
                    window.ham_26_0_ve_o_doi_chieu(ctx, mapPoint, base + p3Cfg.colOffsets[colIdx], p3Cfg.minusY, r, lw, mode);
                }
                colIdx++;
            }
            const body = rawStr.startsWith('-') ? rawStr.slice(1) : rawStr;
            for (let k = 0; k < body.length && colIdx < p3Cfg.colOffsets.length; k++) {
                const ch = body.charAt(k);
                if (ch === ',') {
                    if (p3Cfg.commaY != null && p3Cfg.colOffsets[colIdx] != null) {
                        window.ham_26_0_ve_o_doi_chieu(ctx, mapPoint, base + p3Cfg.colOffsets[colIdx], p3Cfg.commaY, r, lw, mode);
                    }
                    colIdx++;
                } else {
                    const digitVal = parseInt(ch, 10);
                    if (!Number.isNaN(digitVal) && digitVal >= 0 && digitVal <= 9) {
                        window.ham_26_0_ve_o_doi_chieu(ctx, mapPoint, base + p3Cfg.colOffsets[colIdx], p3Cfg.startY + digitVal * p3Cfg.stepY, r, lw, mode);
                    }
                    colIdx++;
                }
            }
        };

        for (let i = 0; i < soCau; i++) {
            const base = p3Cfg.baseXs?.[i];
            if (base == null) continue;

            const dungStr = String(da_p3[i] || '').replace(/\s/g, '').replace(/\./g, ',');
            const markedCells = Array.isArray(window.OMR_Part3_Cells?.[i])
                ? window.OMR_Part3_Cells[i].filter(pt => {
                    if (p3Cfg.minusY != null && Math.abs(pt.y - p3Cfg.minusY) < 6) {
                        return !isBlocked(`p3:${i}:minus`);
                    }
                    if (p3Cfg.commaY != null && Math.abs(pt.y - p3Cfg.commaY) < 6) {
                        const cIdx = p3Cfg.colOffsets.findIndex(off => Math.abs((base + off) - pt.x) < 6);
                        return !isBlocked(`p3:${i}:${cIdx}:comma`);
                    }
                    const cIdx = p3Cfg.colOffsets.findIndex(off => Math.abs((base + off) - pt.x) < 6);
                    const dVal = Math.round((pt.y - p3Cfg.startY) / p3Cfg.stepY);
                    return !isBlocked(`p3:${i}:${cIdx}:${dVal}`);
                })
                : [];

            const hasDoubleMarkError = markedCells.some(pt => pt.isConflict);
            const chonStr = String(arr_p3[i] || '').replace(/\s/g, '').replace(/\./g, ',');
            const hasMarked = markedCells.length > 0 || (Boolean(chonStr && chonStr !== '_') && (!Array.isArray(window.OMR_Part3_Cells?.[i]) || window.OMR_Part3_Cells[i].length === 0));
            const isRight = !hasDoubleMarkError && chonStr !== 'ERR_2O' && chonStr !== 'ERR_COL' && hasMarked && dungStr !== '' && chonStr === dungStr;
            const needShowAlertKey = dungStr !== '' && dungStr !== '_' && !isRight;

            if (dungStr && dungStr !== '_') {
                veChuoiPart3(base, dungStr, needShowAlertKey ? 'wrong_key' : 'correct_key');
            }
            if (hasMarked) {
                const statusType = isRight ? 'right' : 'wrong';
                if (markedCells.length > 0) {
                    markedCells.forEach(pt => window.ham_26_0_ve_o_doi_chieu(ctx, mapPoint, pt.x, pt.y, r, lw, statusType));
                } else {
                    veChuoiPart3(base, chonStr, statusType);
                }
            }
        }
    }

    return {
        arr_p3,
        diemP3,
        soDungP3,
        htmlChiTiet,
        groupData: { headerText: head3, subRows: subRows3, isFinal: false }
    };
};

// ==============================================================================
// VÙNG TỔNG (tong) - BƯỚC 3: ĐIỀU PHỐI ĐỌC DỮ LIỆU TỪ CÁC VÙNG
// ==============================================================================
window.ham_26_tong_3_quet_doc = function (template, scoreBubble, cauTruc, rectified = null, inLog = null) {
    const tdRes = typeof window.ham_26_td_3_quet_doc === 'function'
        ? window.ham_26_td_3_quet_doc(template, scoreBubble, rectified, inLog)
        : { student_no: '', code: '', nameImageUrl: '' };

    const part1 = typeof window.ham_26_p1_3_quet_doc === 'function'
        ? window.ham_26_p1_3_quet_doc(template?.part1, scoreBubble, cauTruc?.p1_so_cau, inLog)
        : '';

    const part2 = typeof window.ham_26_p2_3_quet_doc === 'function'
        ? window.ham_26_p2_3_quet_doc(template?.part2, scoreBubble, cauTruc?.p2_so_cau, inLog)
        : '';

    const part3 = typeof window.ham_26_p3_3_quet_doc === 'function'
        ? window.ham_26_p3_3_quet_doc(template?.part3, scoreBubble, cauTruc?.p3_so_cau, inLog)
        : '';

    return {
        student_no: tdRes.student_no,
        code: tdRes.code,
        nameImageUrl: tdRes.nameImageUrl,
        part1,
        part2,
        part3
    };
};

// window.OMR_AdaptiveBlendConfig = Object.assign({
//     mode: 'hybrid',   // 'auto' | 'hybrid' | 'manual'
//     alpha: 0.7,       // 7 phần cá nhân (P1+P2) : 3 phần chỉnh tay (thanh trượt)
//     minSamples: 3,
//     floorDark: 0.08,
//     ceilDark: 0.35,
//     floorArea: 0.16,
//     ceilArea: 0.52
// }, window.OMR_AdaptiveBlendConfig || {});




window.ham_26_5_tinh_ho_so_do_dam_hoc_sinh = function (p1Res = null, p2Res = null) {
    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const baseDark = Number(penCfg.darknessThresh) || 0.13;
    const baseArea = Number(penCfg.areaRatioThresh) || 0.31;

    const r1 = p1Res || window.OMR_StitchedP1Result;
    const r2 = p2Res || window.OMR_StitchedP2Result;

    const samples = [];
    const pushSample = (cell) => {
        if (!cell) return;
        const area = Number(cell.areaRatio) || 0;
        const dark = Number(cell.avgDarkness) || 0;
        if (area >= baseArea * 0.8 && dark >= baseDark * 0.8) {
            samples.push({ area, dark });
        }
    };

    if (Array.isArray(r1?.answers)) {
        r1.answers.forEach((ans) => {
            if (!ans || !ans.chosen || ans.chosen === '_' || ans.chosen === '?') return;
            const best = ans.best;
            const second = ans.second;
            if (best && (!second || (best.areaRatio - (second.areaRatio || 0)) >= 0.03)) {
                pushSample(best);
            }
        });
    }

    if (Array.isArray(r2?.answers)) {
        r2.answers.forEach((q) => {
            (q?.subs || []).forEach((s) => {
                if (!s || !s.chosen || s.chosen === '_' || s.chosen === '?') return;
                if (s.chosen === 'Đ' && s.dung?.isMarked) pushSample(s.dung);
                if (s.chosen === 'S' && s.sai?.isMarked) pushSample(s.sai);
            });
        });
    }

    const trimmedMean = (vals, trimRatio = 0.15) => {
        if (!vals.length) return 0;
        const s = [...vals].sort((a, b) => a - b);
        const cut = Math.floor(s.length * trimRatio);
        const slice = s.length - cut * 2 >= 3 ? s.slice(cut, s.length - cut) : s;
        return slice.reduce((acc, v) => acc + v, 0) / slice.length;
    };

    const count = samples.length;
    const avgArea = count >= 3 ? trimmedMean(samples.map(x => x.area), 0.15) : baseArea;
    const avgDark = count >= 3 ? trimmedMean(samples.map(x => x.dark), 0.15) : baseDark;

    const scaleCfg = window.OMR_Part3_StudentScale || {
        areaFactor: 0.72,
        darkFactor: 0.78,
        minArea: 0.18,
        minDark: 0.10
    };
    const weight = Math.min(1, count / 12);

    const p3AreaThresh = Math.max(
        scaleCfg.minArea,
        baseArea * (1 - weight) + (avgArea * scaleCfg.areaFactor) * weight
    );
    const p3DarkThresh = Math.max(
        scaleCfg.minDark,
        baseDark * (1 - weight) + (avgDark * scaleCfg.darkFactor) * weight
    );

    const profile = { sampleCount: count, avgArea, avgDark, p3AreaThresh, p3DarkThresh };
    window.OMR_StudentInkProfile = profile;
    return profile;
};

window.ham_26_5_tinh_nguong_lai_p3 = function (inkProfile = null) {
    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const manualDark = Number(penCfg.darknessThresh) || 0.13;
    const manualArea = Number(penCfg.areaRatioThresh) || 0.31;
    const cfg = window.OMR_AdaptiveBlendConfig;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

    const hasAuto = Boolean(
        cfg.mode !== 'manual' &&
        inkProfile &&
        Number(inkProfile.sampleCount) >= cfg.minSamples &&
        Number.isFinite(Number(inkProfile.p3DarkThresh)) &&
        Number.isFinite(Number(inkProfile.p3AreaThresh))
    );

    if (!hasAuto) {
        return {
            source: 'manual',
            darknessThresh: clamp(manualDark, cfg.floorDark, cfg.ceilDark),
            areaRatioThresh: clamp(manualArea, cfg.floorArea, cfg.ceilArea)
        };
    }

    const alpha = cfg.mode === 'auto' ? 1 : clamp(Number(cfg.alpha) ?? 0.7, 0, 1);
    const autoDark = Number(inkProfile.p3DarkThresh);
    const autoArea = Number(inkProfile.p3AreaThresh);

    return {
        source: cfg.mode,
        darknessThresh: clamp(autoDark * alpha + manualDark * (1 - alpha), cfg.floorDark, cfg.ceilDark),
        areaRatioThresh: clamp(autoArea * alpha + manualArea * (1 - alpha), cfg.floorArea, cfg.ceilArea)
    };
};



window.ham_26_gan_su_kien_luu_omr = function (btnLuu, phieuHienTai) {
    if (!btnLuu) return;
    btnLuu.disabled = false;
    btnLuu.style.opacity = '1';
    btnLuu.onclick = async function () {
        const curItem = (Array.isArray(window.OMR_BatchItems) && window.OMR_BatchIndex >= 0)
            ? window.OMR_BatchItems[window.OMR_BatchIndex]
            : null;

        const payload = {
            ...(phieuHienTai || {}),
            nguon_cham: window.OMR_SavedManualEdits ? 'sua_o_to' : 'quet_omr',
            file_goc_ten: curItem?.fileName || window.OMR_CurrentImageName || '',
            anh_goc_base64: typeof window.ham_26_10_16_lay_anh_goc_dataurl === 'function'
                ? window.ham_26_10_16_lay_anh_goc_dataurl(curItem)
                : '',
            anh_cham_base64: typeof window.ham_26_10_3_xuat_anh_da_cham_dataurl === 'function'
                ? window.ham_26_10_3_xuat_anh_da_cham_dataurl()
                : ''
        };

        if (typeof window.ham_26_11_5_luu_phieu_omr_vao_csdl === 'function') {
            await window.ham_26_11_5_luu_phieu_omr_vao_csdl(this, payload);
        } else {
            alert(`Đã chấm xong SBD ${payload.sbd || ''} (${payload.tong_diem ?? 0} điểm).`);
        }
    };
};



//==============================================================================
//VÙNG TỔNG (tong) - BƯỚC 4: TỔNG HỢP ĐIỂM CÁC VÙNG & CẬP NHẬT GIAO DIỆN
//==============================================================================
window.ham_26_tong_4_cham_diem = function (options = {}) {
    const silentNoKey = Boolean(options && options.silentNoKey);
    const logBox = document.getElementById('omr_scan_logs');
    const logCham = (msg, color = "#00e5ff") => {
        if (!logBox) return;
        logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
        logBox.scrollTop = logBox.scrollHeight;
    };

    const fmtDiem = (val) => (Math.round(val * 100) / 100).toString().replace('.', ',');

    try {
        const task = window.OMR_CurrentTask;
        const keys = window.OMR_CurrentKeys;
        if (!task || !keys) {
            if (!silentNoKey) alert("Không tìm thấy cấu hình đáp án trong bộ nhớ.");
            return;
        }

        const rawSbd = document.getElementById('kq_sbd')?.value || '';
        const rawMaDe = document.getElementById('kq_made')?.value || '';
        const cauTruc = task.cau_truc_diem || {};

        const tdInfo = typeof window.ham_26_td_4_cham_diem === 'function'
            ? window.ham_26_td_4_cham_diem(rawSbd, rawMaDe, keys, { silentNoKey }, logCham)
            : { sbd: rawSbd.trim(), maDe: rawMaDe.trim(), hoTen: '', lop: '', dGoc: keys.find(k => String(k.ma_de) === String(rawMaDe.trim())) };

        if (!tdInfo.dGoc) return;

        const bl_p1 = (document.getElementById('kq_tho_p1')?.value || '').trim();
        const bl_p2 = (document.getElementById('kq_tho_p2')?.value || '').trim();
        const bl_p3 = (document.getElementById('kq_tho_p3')?.value || '').trim();

        const canvas = document.getElementById('omr_canvas_debug');
        const mapPoint = window.OMR_MapPoint;
        const hasCanvas = Boolean(canvas && canvas.width && typeof mapPoint === 'function');
        const ctx = hasCanvas ? canvas.getContext('2d') : null;
        const r = hasCanvas ? (window.OMR_BubbleRadius || Math.max(8, Math.round(canvas.width / 150))) : 16;
        const lw = Math.max(2.5, Math.round(r * 0.28));

        if (hasCanvas && typeof window.ham_26_6a_ve_doi_chieu_zipgrade === 'function') {
            window.ham_26_6a_ve_doi_chieu_zipgrade(tdInfo.dGoc, cauTruc, [], [], []);
        }

        const r1 = typeof window.ham_26_p1_4_cham_diem === 'function'
            ? window.ham_26_p1_4_cham_diem(bl_p1, tdInfo.dGoc, cauTruc, ctx, mapPoint, r, lw, fmtDiem)
            : { arr_p1: [], diemP1: 0, soDungP1: 0, htmlChiTiet: '', groupData: null };

        const r2 = typeof window.ham_26_p2_4_cham_diem === 'function'
            ? window.ham_26_p2_4_cham_diem(bl_p2, tdInfo.dGoc, cauTruc, ctx, mapPoint, r, lw, fmtDiem)
            : { arr_p2: [], diemP2: 0, htmlChiTiet: '', groupData: null };

        const r3 = typeof window.ham_26_p3_4_cham_diem === 'function'
            ? window.ham_26_p3_4_cham_diem(bl_p3, tdInfo.dGoc, cauTruc, ctx, mapPoint, r, lw, fmtDiem)
            : { arr_p3: [], diemP3: 0, soDungP3: 0, htmlChiTiet: '', groupData: null };

        const diemP1 = Math.round((r1.diemP1 || 0) * 100) / 100;
        const diemP2 = Math.round((r2.diemP2 || 0) * 100) / 100;
        const diemP3 = Math.round((r3.diemP3 || 0) * 100) / 100;
        const tongDiem = Math.round((diemP1 + diemP2 + diemP3) * 100) / 100;
        const tongStr = `Điểm: ${fmtDiem(tongDiem)}`;

        const groupsData = [];
        if (r1.groupData) groupsData.push(r1.groupData);
        if (r2.groupData) groupsData.push(r2.groupData);
        if (r3.groupData) groupsData.push(r3.groupData);
        groupsData.push({ headerText: tongStr, subRows: [], isFinal: true });

        let htmlChiTiet = `${r1.htmlChiTiet || ''}${r2.htmlChiTiet || ''}${r3.htmlChiTiet || ''}`;
        htmlChiTiet += `<div style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed #adb5bd; font-size: 14px; font-weight: 800; color: #111; display: flex; flex-wrap: wrap; gap: 4px 14px; align-items: center;">`;
        if (cauTruc.p1_so_cau > 0) htmlChiTiet += `<span>Phần 1: ${fmtDiem(diemP1)} (${r1.soDungP1}/${cauTruc.p1_so_cau})</span>`;
        if (cauTruc.p2_so_cau > 0) htmlChiTiet += `<span>Phần 2: ${fmtDiem(diemP2)}</span>`;
        if (cauTruc.p3_so_cau > 0) htmlChiTiet += `<span>Phần 3: ${fmtDiem(diemP3)} (${r3.soDungP3}/${cauTruc.p3_so_cau})</span>`;
        htmlChiTiet += `<span style="font-size: 16px; color: #198754;">${tongStr}</span></div>`;

        const chiTietEl = document.getElementById('kq_chi_tiet_cham');
        if (chiTietEl) {
            chiTietEl.innerHTML = htmlChiTiet;
            chiTietEl.style.display = 'block';
        }

        if (typeof window.ham_26_6b_ve_chi_tiet_len_anh === 'function') {
            window.ham_26_6b_ve_chi_tiet_len_anh(groupsData);
        }

        const diemEl = document.getElementById('kq_tong_diem');
        if (diemEl) {
            diemEl.innerText = fmtDiem(tongDiem);
            diemEl.style.transform = 'scale(1.15)';
            setTimeout(() => { diemEl.style.transform = 'scale(1)'; }, 200);
        }

        if (typeof window.ham_26_10_4_cap_nhat_ket_qua_phieu_hien_tai === 'function') {
            window.ham_26_10_4_cap_nhat_ket_qua_phieu_hien_tai({
                sbd: tdInfo.sbd,
                maDe: tdInfo.maDe,
                arr_p1: r1.arr_p1,
                arr_p2: r2.arr_p2,
                arr_p3: r3.arr_p3,
                diemP1,
                diemP2,
                diemP3,
                tongDiem,
                soDungP1: r1.soDungP1,
                soDungP3: r3.soDungP3,
                chiTietText: chiTietEl?.innerText || ''
            });
        }

        const btnLuu = document.getElementById('btn_luu_ket_qua');
        if (btnLuu) {
            btnLuu.disabled = false;
            btnLuu.style.opacity = '1';
            // btnLuu.onclick = function () {
            //     if (typeof window.ham_26_11_5_luu_phieu_omr_vao_csdl(this, phieuHienTai) === 'function') {
            //         window.ham_26_11_5_luu_phieu_omr_vao_csdl(this, phieuHienTai);
            //     } else {
            //         alert(`Đã lưu thành công SBD ${tdInfo.sbd} với ${fmtDiem(tongDiem)} điểm!`);
            //     }
            // };

            // 👇 ĐẶT NGAY TẠI ĐÂY
            btnLuu.onclick = async function (e) {
                const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
                const idx = Number.isInteger(window.OMR_BatchIndex) ? window.OMR_BatchIndex : -1;
                const phieuHienTai = (idx >= 0 && items[idx]) ? items[idx] : (window.OMR_CurrentSheet || null);

                if (typeof window.ham_26_12_xu_ly_btn_luu_ket_qua === 'function') {
                    return await window.ham_26_12_xu_ly_btn_luu_ket_qua(e);
                }
                if (typeof window.ham_26_11_5_luu_phieu_omr_vao_csdl === 'function') {
                    return await window.ham_26_11_5_luu_phieu_omr_vao_csdl(this, phieuHienTai);
                }
                alert(`Đã lưu thành công SBD ${tdInfo.sbd} với ${fmtDiem(tongDiem)} điểm!`);
            };
            // 👇 ĐẶT ĐẾN ĐÂY


        }
    } catch (err) {
        logCham(`❌ LỖI TÍNH ĐIỂM: ${err.message}`, "#ff4444");
    }
};





// ==============================================================================
// CHẾ ĐỘ DEBUG CÔ LẬP: CHỈ DÒ, LOG VÀ VẼ KHUNG TỔNG (TẮT NẮN / ĐỌC / CHẤM)
// ==============================================================================
window.OMR_DebugOnlyTong = true;

window.ham_26_5_loi_nhan_dien_homography = function (imgElement) {
    const t0 = performance.now();
    window.OMR_ScanRunCount = (window.OMR_ScanRunCount || 0) + 1;
    const runId = window.OMR_ScanRunCount;

    const status = document.getElementById('omr_camera_status');
    const logBox = document.getElementById('omr_scan_logs');
    const targetImg = imgElement || document.getElementById('omr_static_image');

    const isStitchedImage = targetImg?.dataset?.omrStitchAllParts === '1';
    if (logBox && !isStitchedImage) logBox.innerHTML = "";

    const inLog = (msg, color = "#e2e8f0") => {
        if (!logBox) return;
        logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
        logBox.scrollTop = logBox.scrollHeight;
    };
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log(`26.5#${runId}`, m, c, inLog);
        } else {
            inLog(`[26.5#${runId}] ${m}`, c);
        }
    };

    const debugCanvas = document.getElementById('omr_canvas_debug');
    let debugCtx = null;
    let workCanvas = null;

    try {

        // 1 nhánh duy nhất khi đã có phiếu ghép: chuyển thẳng sang hàm chính xử lý phiếu ghép
        if (isStitchedImage) {
            return window.ham_26_5_chinh_xu_ly_phieu_ghep(targetImg);
        }




        log(
            `🧪 [DBG] 26.5 vào | runId=${runId} | isStitchedImage=${isStitchedImage} | imgSize=${targetImg?.naturalWidth || 0}x${targetImg?.naturalHeight || 0} | fnGhep2=${typeof window.ham_26_5_ghep_2_dieu_phoi_anh_ghep}`,
            '#00ffcc'
        );

        if (isStitchedImage && typeof window.ham_26_5_ghep_2_dieu_phoi_anh_ghep === 'function') {
            return window.ham_26_5_ghep_2_dieu_phoi_anh_ghep(targetImg, runId, t0);
        }

        const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
        const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
        if (!template) throw new Error(`Không tìm thấy template [${maMau}].`);

        const origW = targetImg?.naturalWidth || 0;
        const origH = targetImg?.naturalHeight || 0;
        if (!origW || !origH) throw new Error('Ảnh chưa tải xong hoặc không có kích thước hợp lệ.');

        const refW = template.refWidth || 1552;
        const refH = template.refHeight || 2254;
        const anchors = template.anchors || [
            [96.7, 96.9],
            [1454.4, 96.9],
            [96.7, 2157.1],
            [1454.4, 2157.1]
        ];

        if (status) {
            status.innerText = "⚙️ Đang trải phẳng & ghép ảnh cao 2500px...";
            status.style.background = "#0284c7";
        }

        workCanvas = document.createElement('canvas');
        workCanvas.width = origW;
        workCanvas.height = origH;
        const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
        workCtx.drawImage(targetImg, 0, 0, origW, origH);
        const workPx = workCtx.getImageData(0, 0, origW, origH).data;

        if (debugCanvas) {
            debugCanvas.width = origW;
            debugCanvas.height = origH;
            debugCtx = debugCanvas.getContext('2d');
            debugCtx.clearRect(0, 0, origW, origH);
        }
        const lineW = Math.max(2, Math.round(Math.min(origW, origH) / 300));

        const integralData = typeof window.ham_26_5a_tinh_integral_image === 'function'
            ? window.ham_26_5a_tinh_integral_image(workPx, origW, origH)
            : null;
        if (!integralData) throw new Error('Thiếu hàm ham_26_5a_tinh_integral_image.');

        let tongCorners = typeof window.ham_26_tong_1_tim_4_moc === 'function'
            ? window.ham_26_tong_1_tim_4_moc(integralData, origW, origH, template, debugCtx, lineW, inLog)
            : [null, null, null, null];



        if (tongCorners.some(pt => !pt)) {
            const imgEl = debugCtx?.canvas
                || document.getElementById('omr_static_image')
                || document.getElementById('omr_source_image');

            if (typeof window.ham_26_5_mo_khung_crop_cho_san === 'function') {
                const cropRes = window.ham_26_5_mo_khung_crop_cho_san(tongCorners, imgEl, inLog, {
                    origW,
                    origH,
                    template
                });
                return {
                    status: 'pending_crop',
                    reason: 'Không xác định đủ 4 ô định vị góc khung tổng.',
                    corners: tongCorners,
                    crop: cropRes
                };
            }
            throw new Error('Không xác định đủ 4 ô định vị góc khung tổng.');
        }

        const tongCtx = typeof window.ham_26_tong_2_trai_phang === 'function'
            ? window.ham_26_tong_2_trai_phang(origW, origH, tongCorners, template, inLog, null, null, 2500)
            : null;
        if (!tongCtx) throw new Error('Không khởi tạo được không gian trải phẳng tổng.');
        tongCtx.dstImg.data.fill(255);

        const sScale = tongCtx.srcScale || tongCtx.pxPerRef || (origW / refW);

        const tdCorners = typeof window.ham_26_td_1_tim_4_moc === 'function'
            ? window.ham_26_td_1_tim_4_moc(integralData, origW, origH, tongCtx.roughMapRefToImg, template, tongCorners, sScale, 55, inLog)
            : [tongCorners[0], tongCorners[1], tongCtx.roughMapRefToImg(anchors[0][0], 739.2), tongCtx.roughMapRefToImg(anchors[1][0], 739.2)];
        const tdFlatInfo = typeof window.ham_26_td_2_trai_phang === 'function'
            ? window.ham_26_td_2_trai_phang(workPx, origW, origH, tongCtx, tdCorners, template, inLog)
            : null;

        const p1MocInfo = typeof window.ham_26_p1_1_tim_4_moc === 'function'
            ? window.ham_26_p1_1_tim_4_moc(integralData, origW, origH, tongCtx.roughMapRefToImg, template, tdFlatInfo?.splitPair, sScale, inLog)
            : null;
        const p1FlatInfo = typeof window.ham_26_p1_2_trai_phang === 'function'
            ? window.ham_26_p1_2_trai_phang(workPx, origW, origH, tongCtx, p1MocInfo, inLog)
            : null;

        const p2MocInfo = typeof window.ham_26_p2_1_tim_4_moc === 'function'
            ? window.ham_26_p2_1_tim_4_moc(integralData, origW, origH, tongCtx.roughMapRefToImg, template, p1FlatInfo?.splitPair, sScale, inLog)
            : null;
        const p2FlatInfo = typeof window.ham_26_p2_2_trai_phang === 'function'
            ? window.ham_26_p2_2_trai_phang(workPx, origW, origH, tongCtx, p2MocInfo, inLog)
            : null;

        const bottomPairTong = { leftImg: tongCorners[2], rightImg: tongCorners[3] };
        const p3MocInfo = typeof window.ham_26_p3_1_tim_4_moc === 'function'
            ? window.ham_26_p3_1_tim_4_moc(integralData, origW, origH, tongCtx.roughMapRefToImg, template, p2FlatInfo?.splitPair, bottomPairTong, sScale, inLog, tongCtx.padBotRef || 0)
            : null;
        const p3FlatInfo = typeof window.ham_26_p3_2_trai_phang === 'function'
            ? window.ham_26_p3_2_trai_phang(workPx, origW, origH, tongCtx, p3MocInfo, inLog)
            : null;

        tongCtx.dstCtx.putImageData(tongCtx.dstImg, 0, 0);

        const finalH = 2500;
        const finalW = Math.max(1, Math.round(finalH * (tongCtx.dstW / Math.max(1, tongCtx.dstH))));
        const outCanvas = document.createElement('canvas');
        outCanvas.width = finalW;
        outCanvas.height = finalH;
        const outCtx = outCanvas.getContext('2d');
        outCtx.imageSmoothingEnabled = true;
        outCtx.imageSmoothingQuality = 'high';
        outCtx.drawImage(tongCtx.dstCanvas, 0, 0, tongCtx.dstW, tongCtx.dstH, 0, 0, finalW, finalH);

        const stitchedUrl = outCanvas.toDataURL('image/jpeg', 0.98);
        outCanvas.width = 0;
        outCanvas.height = 0;

        window.OMR_RectifiedMeta = {
            width: finalW,
            height: finalH,
            srcScale: tongCtx.srcScale,
            pxPerRef: tongCtx.pxPerRef,
            pxPerRefX: tongCtx.pxPerRefX,
            pxPerRefY: tongCtx.pxPerRefY,
            padTopRef: tongCtx.padTopRef || 0,
            padBotRef: tongCtx.padBotRef || 0,
            mapPoint: tongCtx.mapPoint,
            zones: { tong: { corners: tongCorners }, td: tdFlatInfo, p1: p1FlatInfo, p2: p2FlatInfo, p3: p3FlatInfo }
        };

        log(`🧩 Ghép xong ảnh (${finalW}x${finalH} px | ${(performance.now() - t0).toFixed(1)} ms) -> Gán src & chờ onload để vẽ khung...`, '#00ff00');

        if (targetImg) {
            targetImg.style.display = 'block';
            targetImg.dataset.omrStitchAllParts = '1';
            targetImg.onload = () => {
                targetImg.onload = null;
                requestAnimationFrame(() => {
                    window.ham_26_5_chinh_xu_ly_phieu_ghep(targetImg);
                });
            };
            targetImg.src = stitchedUrl;
        }




    } catch (err) {
        log(`❌ LỖI: ${err && err.message ? err.message : err}`, '#ff4444');
        if (status) {
            status.innerText = "🔴 Lỗi: " + (err && err.message ? err.message : err);
            status.style.background = "#dc3545";
        }
    } finally {
        if (workCanvas) { workCanvas.width = 0; workCanvas.height = 0; }
    }
};







window.ham_26_6a_ve_doi_chieu_zipgrade = function (dGoc, cauTruc) {
    const canvas = document.getElementById('omr_canvas_debug');
    const mapPoint = window.OMR_MapPoint;
    if (!canvas || !canvas.width || typeof mapPoint !== 'function') return;

    const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
    const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
    if (!template) return;

    const ctx = canvas.getContext('2d');
    const rCfg = window.OMR_RadiusConfig || {};
    const rHeader = window.OMR_HeaderBubbleRadius || Math.max(4, Math.round((Number(rCfg.headerBubbleRef) || 10.5) * (canvas.width / (template.refWidth || 1552))));
    const rAnswer = window.OMR_AnswerBubbleRadius || window.OMR_BubbleRadius || Math.max(6, Math.round((Number(rCfg.answerBubbleRef) || 16.0) * (canvas.width / (template.refWidth || 1552))));
    const workLineW = Math.max(2, Math.round(Math.min(canvas.width, canvas.height) / 300));
    const scale = Math.max(0.45, Math.min(2.5, rAnswer / 13));

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const anchors = template.anchors || [[96.7, 96.9], [1454.4, 96.9], [96.7, 2157.1], [1454.4, 2157.1]];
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

    const tdInfo = window.OMR_StitchedTdInfo;
    const veQuadPx = (quadPx, label, color) => {
        if (!Array.isArray(quadPx) || quadPx.length < 4) return;
        const [tl, tr, br, bl] = quadPx;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(2, Math.round(workLineW * 0.8));
        ctx.setLineDash([Math.max(6, workLineW * 3), Math.max(4, workLineW * 2)]);
        ctx.beginPath();
        ctx.moveTo(tl.x, tl.y);
        ctx.lineTo(tr.x, tr.y);
        ctx.lineTo(br.x, br.y);
        ctx.lineTo(bl.x, bl.y);
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);

        const fontSize = Math.max(14, Math.min(28, Math.round(canvas.width / 85)));
        ctx.font = `bold ${fontSize}px monospace`;
        const textW = ctx.measureText(label).width;
        const boxX = Math.max(4, Math.min(tl.x, canvas.width - textW - 12));
        const boxY = Math.max(fontSize + 8, tl.y - 6);
        ctx.fillStyle = color;
        ctx.fillRect(boxX - 2, boxY - fontSize, textW + 8, fontSize + 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, boxX + 2, boxY);
        ctx.restore();
    };

    const sbdVal = (document.getElementById('kq_sbd')?.value || '').trim();
    const codeVal = (document.getElementById('kq_made')?.value || '').trim();
    const soCauP1 = Math.min(cauTruc?.p1_so_cau || template.part1?.maxQuestions || 40, template.part1?.maxQuestions || 40);

    if (tdInfo?.quadsPx) {
        veQuadPx(tdInfo.quadsPx.GhiSBD, 'GhiSBD', '#03a9f4');
        veQuadPx(tdInfo.quadsPx.ToSBD, `ToSBD: ${sbdVal}`, '#ff9800');
        veQuadPx(tdInfo.quadsPx.GhiMaDe, 'GhiMaDe', '#ab47bc');
        veQuadPx(tdInfo.quadsPx.ToMaDe, `ToMaDe: ${codeVal}`, '#e91e63');
    } else if (typeof window.ham_26_5f_ve_khung_vung_quet === 'function') {
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.sbd?.GhiSBD, 'GhiSBD', '#03a9f4', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.sbd?.ToSBD, `ToSBD: ${sbdVal}`, '#ff9800', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.maDe?.GhiMaDe, 'GhiMaDe', '#ab47bc', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.maDe?.ToMaDe, `ToMaDe: ${codeVal}`, '#e91e63', workLineW);
    }

    if (typeof window.ham_26_5f_ve_khung_vung_quet === 'function') {
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.part1, `Phần I (${soCauP1} câu)`, '#28a745', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.part2, `Phần II (${cauTruc?.p2_so_cau || template.part2?.questionXs?.length || 8} câu)`, '#9c27b0', workLineW);
        window.ham_26_5f_ve_khung_vung_quet(ctx, mapPoint, template.part3, `Phần III (${cauTruc?.p3_so_cau || template.part3?.baseXs?.length || 6} câu)`, '#00bcd4', workLineW);
    }

    const veVongXanhPx = (pxX, pxY, rad) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(pxX, pxY, rad, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 180, 255, 0.72)';
        ctx.lineWidth = Math.max(1.2, 1.1 * scale);
        ctx.stroke();
        ctx.restore();
    };

    const veVongXanhDuong = (refX, refY, rad) => {
        const p = mapPoint(refX, refY);
        veVongXanhPx(p.x, p.y, rad);
    };

    if (tdInfo?.quadsPx?.ToSBD && typeof window.ham_26_0_noi_suy_luoi_tu_giac === 'function') {
        const sbdMesh = window.ham_26_0_noi_suy_luoi_tu_giac(
            tdInfo.quadsPx.ToSBD.map(p => [p.x, p.y]),
            template.sbd?.ToSBD?.xs?.length || 8,
            template.sbd?.ToSBD?.ys?.length || 10
        );
        sbdMesh?.grid.forEach(row => row.forEach(pt => veVongXanhPx(pt.x, pt.y, rHeader)));
    } else if (template.sbd?.ToSBD) {
        template.sbd.ToSBD.xs.forEach(x => template.sbd.ToSBD.ys.forEach(y => veVongXanhDuong(x, y, rHeader)));
    }

    if (tdInfo?.quadsPx?.ToMaDe && typeof window.ham_26_0_noi_suy_luoi_tu_giac === 'function') {
        const mdMesh = window.ham_26_0_noi_suy_luoi_tu_giac(
            tdInfo.quadsPx.ToMaDe.map(p => [p.x, p.y]),
            Math.min(4, template.maDe?.ToMaDe?.xs?.length || 4),
            template.maDe?.ToMaDe?.ys?.length || 10
        );
        mdMesh?.grid.forEach(row => row.forEach(pt => veVongXanhPx(pt.x, pt.y, rHeader)));
    } else if (template.maDe?.ToMaDe) {
        template.maDe.ToMaDe.xs.slice(0, 4).forEach(x => template.maDe.ToMaDe.ys.forEach(y => veVongXanhDuong(x, y, rHeader)));
    }

    if (template.part1 && cauTruc?.p1_so_cau > 0) {
        const p1 = template.part1;
        const perBlock = p1.perBlock || 10;
        for (let q = 0; q < cauTruc.p1_so_cau; q++) {
            const offsetX = p1.blockOffsets[Math.floor(q / perBlock)] ?? 0;
            const y = p1.startY + (q % perBlock) * p1.stepY;
            p1.colXs.forEach(bx => veVongXanhDuong(bx + offsetX, y, rAnswer));
        }
    }
    if (template.part2 && cauTruc?.p2_so_cau > 0) {
        const p2 = template.part2;
        for (let q = 0; q < cauTruc.p2_so_cau; q++) {
            const xs = p2.questionXs?.[q];
            if (!xs) continue;
            for (let sub = 0; sub < 4; sub++) {
                const y = p2.startY + sub * p2.stepY;
                veVongXanhDuong(xs[0], y, rAnswer);
                veVongXanhDuong(xs[1], y, rAnswer);
            }
        }
    }
    if (template.part3 && cauTruc?.p3_so_cau > 0) {
        const p3 = template.part3;
        for (let i = 0; i < cauTruc.p3_so_cau; i++) {
            const base = p3.baseXs?.[i];
            if (base == null) continue;
            p3.colOffsets.forEach((off, idx) => {
                if (p3.minusY != null && idx === 0) veVongXanhDuong(base + off, p3.minusY, rAnswer);
                if (p3.commaY != null && Array.isArray(p3.commaCols) && p3.commaCols.includes(idx)) veVongXanhDuong(base + off, p3.commaY, rAnswer);
                for (let d = 0; d < 10; d++) veVongXanhDuong(base + off, p3.startY + d * p3.stepY, rAnswer);
            });
        }
    }
};




window.ham_26_6_cham_diem = function (options = {}) {
    if (typeof window.ham_26_tong_4_cham_diem === 'function') {
        return window.ham_26_tong_4_cham_diem(options);
    }
};


window.ham_26_5_mo_khung_crop_cho_san = function (
    corners = null,
    imgEl = null,
    inLog = null,
    options = {}
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('AUTO_CROP', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[AUTO_CROP] ${m}`, c);
        }
    };

    const validCorners = Array.isArray(corners)
        ? corners.filter(pt => Array.isArray(pt) && pt.length >= 2 && Number.isFinite(Number(pt[0])) && Number.isFinite(Number(pt[1])))
        : [];

    // Nếu đã có đủ 4 góc hợp lệ thì không cần mở khung crop tự động
    if (validCorners.length >= 4) {
        return { opened: false, cornerCount: validCorners.length };
    }

    const targetImg = imgEl
        || document.getElementById('omr_static_image')
        || document.getElementById('omr_source_image')
        || document.querySelector('img[id*="omr"]');

    const w = targetImg?.naturalWidth || targetImg?.width || window.OMR_SourceMeta?.width || 1552;
    const h = targetImg?.naturalHeight || targetImg?.height || window.OMR_SourceMeta?.height || 2254;

    // Khung crop chờ sẵn mặc định (chừa lề nhẹ để dễ kéo chỉnh 4 góc)
    const padX = Math.round(w * 0.04);
    const padY = Math.round(h * 0.03);
    const defaultCropQuad = [
        [padX, padY],
        [Math.max(padX + 10, w - padX), padY],
        [Math.max(padX + 10, w - padX), Math.max(padY + 10, h - padY)],
        [padX, Math.max(padY + 10, h - padY)]
    ];

    // Nếu đã có 1–3 góc dò được thì điền sẵn vào vị trí tương ứng, còn lại lấy theo khung chờ
    const seedQuad = defaultCropQuad.map((defPt, idx) => validCorners[idx] || defPt);

    window.OMR_AutoCropPending = true;
    window.OMR_CropReadyQuad = seedQuad;

    // Kích hoạt các hàm mở / bật chế độ crop khung phiếu nếu có trong hệ thống
    const openFnNames = [
        'ham_26_5_bat_khung_crop_phieu',
        'ham_26_5_mo_khung_crop',
        'ham_26_0_bat_khung_crop',
        'ham_26_4_mo_crop_thu_cong'
    ];

    let triggeredFn = null;
    for (let i = 0; i < openFnNames.length; i++) {
        const fnName = openFnNames[i];
        if (typeof window[fnName] === 'function') {
            window[fnName](seedQuad, targetImg, inLog, options);
            triggeredFn = fnName;
            break;
        }
    }

    // Hiện vùng / nút / panel crop nếu có sẵn trên DOM
    const cropSelectors = [
        '#omr_crop_overlay',
        '#omr_crop_box',
        '#omr_crop_panel',
        '[data-omr-crop="true"]'
    ];
    for (let i = 0; i < cropSelectors.length; i++) {
        const el = document.querySelector(cropSelectors[i]);
        if (el) {
            el.classList.remove('hidden', 'd-none');
            if (el.style.display === 'none') el.style.display = '';
        }
    }

    const triggerBtnSelectors = [
        '#btn_mo_khung_crop',
        '#btn_crop_phieu',
        '[data-action="open-crop"]'
    ];
    if (!triggeredFn) {
        for (let i = 0; i < triggerBtnSelectors.length; i++) {
            const btn = document.querySelector(triggerBtnSelectors[i]);
            if (btn && typeof btn.click === 'function') {
                btn.click();
                triggeredFn = triggerBtnSelectors[i];
                break;
            }
        }
    }

    log(
        `⚠️ Chỉ tìm thấy ${validCorners.length}/4 góc file gốc → Tự động mở khung crop chờ sẵn${triggeredFn ? ` (${triggeredFn})` : ''}.`,
        '#ff9800'
    );

    return {
        opened: true,
        cornerCount: validCorners.length,
        cropQuad: seedQuad,
        triggeredFn
    };
};


window.ham_26_5_ghep_1_bat_goc_va_ve_khung = function (integralData, stitchedW, stitchedH, template, debugCtx = null, lineW = 2, inLog = null, partAnchorsInput = null) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_PHAN', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_PHAN] ${m}`, c);
        }
    };

    if (!template) return null;

    const refW = template.refWidth || 1552;
    const refH = template.refHeight || 2254;
    const anchors = template.anchors || [
        [96.7, 96.9],
        [1454.4, 96.9],
        [96.7, 2157.1],
        [1454.4, 2157.1]
    ];

    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (stitchedW / refW);
    const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (stitchedH / totalRefH);
    const stitchedScale = (pxPerRefX + pxPerRefY) / 2;

    const mapRefToStitched = (rx, ry) => ({
        x: rx * pxPerRefX,
        y: (ry + padTopRef) * pxPerRefY
    });

    // Dò 2 mốc góc trên thực tế trên ảnh ghép (bao phủ cả lề trên padTopRef)
    let topLeftPt = mapRefToStitched(anchors[0][0], anchors[0][1]);
    let topRightPt = mapRefToStitched(anchors[1][0], anchors[1][1]);

    if (integralData?.integral && integralData?.stride) {
        const { integral, stride } = integralData;
        const rectSum = (x0, y0, x1, y1) => {
            x0 = Math.max(0, Math.min(stitchedW, Math.round(x0)));
            y0 = Math.max(0, Math.min(stitchedH, Math.round(y0)));
            x1 = Math.max(0, Math.min(stitchedW, Math.round(x1)));
            y1 = Math.max(0, Math.min(stitchedH, Math.round(y1)));
            const area = Math.max(1, (x1 - x0) * (y1 - y0));
            const sum = integral[y1 * stride + x1] - integral[y0 * stride + x1] - integral[y1 * stride + x0] + integral[y0 * stride + x0];
            return { sum, area };
        };

        const searchRad = Math.max(24, Math.round((padTopRef + 35) * pxPerRefY));
        const sizes = [18, 24, 32, 40].map(v => Math.max(8, Math.round(v * stitchedScale)));
        const step = Math.max(2, Math.round(2 * stitchedScale));

        const timMocTren = (estPt, name, isLeft) => {
            const xMin = Math.max(0, Math.round(estPt.x - Math.round(45 * pxPerRefX)));
            const xMax = Math.min(stitchedW, Math.round(estPt.x + Math.round(45 * pxPerRefX)));
            const yMin = Math.max(0, Math.round(estPt.y - searchRad));
            const yMax = Math.min(stitchedH, Math.round(estPt.y + Math.round(25 * pxPerRefY)));

            let best = null;
            for (const size of sizes) {
                const half = size / 2;
                const outerHalf = size * 1.15;
                for (let y = yMin + half; y <= yMax - half; y += step) {
                    for (let x = xMin + half; x <= xMax - half; x += step) {
                        const inner = rectSum(x - half, y - half, x + half, y + half);
                        const outer = rectSum(x - outerHalf, y - outerHalf, x + outerHalf, y + outerHalf);
                        const innerMean = inner.sum / inner.area;
                        const ringMean = (outer.sum - inner.sum) / Math.max(1, outer.area - inner.area);
                        const contrast = innerMean - ringMean;

                        if (innerMean > 85 && contrast > 50) {
                            const dxEst = Math.abs(x - estPt.x);
                            const dyEst = Math.abs(y - estPt.y);
                            const edgeBias = isLeft ? (x - xMin) * 0.15 : (xMax - x) * 0.15;
                            const rankScore = contrast - dyEst * 1.4 - dxEst * 1.1 - edgeBias;
                            if (!best || rankScore > best.rankScore) {
                                best = { rankScore, score: contrast, x, y };
                            }
                        }
                    }
                }
            }

            if (best) {
                log(`📍 [GHEP_PHAN] ${name}: (${Math.round(best.x)}, ${Math.round(best.y)}) [tương phản=${Math.round(best.score)}]`, '#00ff00');
                return { x: best.x, y: best.y };
            }
            return estPt;
        };

        topLeftPt = timMocTren(topLeftPt, 'TOP_LEFT', true);
        topRightPt = timMocTren(topRightPt, 'TOP_RIGHT', false);
    }

    const tongCorners = [
        topLeftPt,
        topRightPt,
        mapRefToStitched(anchors[2][0], anchors[2][1]),
        mapRefToStitched(anchors[3][0], anchors[3][1])
    ];

    const headerBox = template.header?.box || [96.7, 96.9, 1454.4, 739.2];
    const p1Box = template.part1?.box || [95.4, 759.3, 1454.5, 1229.8];
    const p2Box = template.part2?.box || [95.4, 1230.3, 1454.5, 1532.4];
    const p3Box = template.part3?.box || [92.7, 1532.1, 1455.0, 2154.3];

    const leftX = anchors[0][0];
    const rightX = anchors[1][0];
    const ySplit1 = Math.round(headerBox[3]);
    const ySplit2 = Math.round((p1Box[3] + p2Box[1]) / 2);
    const ySplit3 = Math.round((p2Box[3] + p3Box[1]) / 2);
    const yBot = anchors[2][1];

    const tdCorners = [
        topLeftPt,
        topRightPt,
        mapRefToStitched(leftX, ySplit1),
        mapRefToStitched(rightX, ySplit1)
    ];

    const p1Corners = [
        tdCorners[2],
        tdCorners[3],
        mapRefToStitched(leftX, ySplit2),
        mapRefToStitched(rightX, ySplit2)
    ];

    const p2Corners = [
        p1Corners[2],
        p1Corners[3],
        mapRefToStitched(leftX, ySplit3),
        mapRefToStitched(rightX, ySplit3)
    ];

    const p3Corners = [
        p2Corners[2],
        p2Corners[3],
        tongCorners[2],
        tongCorners[3]
    ];

    const partAnchors = {
        ...(partAnchorsInput || {}),
        tong: tongCorners,
        td: tdCorners,
        p1: p1Corners,
        p2: p2Corners,
        p3: p3Corners
    };
    window.OMR_StitchedPartAnchors = partAnchors;

    if (debugCtx) {
        const lw = Math.max(2, lineW || 2);
        const fontSize = Math.max(13, Math.min(26, Math.round(stitchedW / 88)));

        const veKhung4Diem = (pts, color, label, dash = []) => {
            if (!Array.isArray(pts) || pts.length < 4) return;
            const [tl, tr, bl, br] = pts;
            debugCtx.save();
            debugCtx.strokeStyle = color;
            debugCtx.lineWidth = lw;
            debugCtx.setLineDash(dash);
            debugCtx.beginPath();
            debugCtx.moveTo(tl.x, tl.y);
            debugCtx.lineTo(tr.x, tr.y);
            debugCtx.lineTo(br.x, br.y);
            debugCtx.lineTo(bl.x, bl.y);
            debugCtx.closePath();
            debugCtx.stroke();
            debugCtx.setLineDash([]);

            [tl, tr, br, bl].forEach((pt) => {
                debugCtx.fillStyle = '#ff0000';
                debugCtx.beginPath();
                debugCtx.arc(pt.x, pt.y, Math.max(4, lw * 1.7), 0, Math.PI * 2);
                debugCtx.fill();
            });

            if (label) {
                const lx = Math.max(4, Math.min(tl.x, stitchedW - 200));
                const ly = Math.max(fontSize + 8, tl.y - 6);
                debugCtx.font = `bold ${fontSize}px monospace`;
                const tw = debugCtx.measureText(label).width;
                debugCtx.fillStyle = color;
                debugCtx.fillRect(lx - 2, ly - fontSize, tw + 8, fontSize + 6);
                debugCtx.fillStyle = '#0f172a';
                debugCtx.fillText(label, lx + 2, ly);
            }
            debugCtx.restore();

            log(
                `🖼️ Khung "${label}": TL(${Math.round(tl.x)},${Math.round(tl.y)}) TR(${Math.round(tr.x)},${Math.round(tr.y)}) BR(${Math.round(br.x)},${Math.round(br.y)}) BL(${Math.round(bl.x)},${Math.round(bl.y)})`,
                color
            );
        };

        veKhung4Diem(tongCorners, '#00e5ff', 'TỔNG', []);
        veKhung4Diem(tdCorners, '#f59e0b', 'TD', [lw * 3, lw * 2]);
        veKhung4Diem(p1Corners, '#22c55e', 'PHẦN 1', [lw * 3, lw * 2]);
        veKhung4Diem(p2Corners, '#c084fc', 'PHẦN 2', [lw * 3, lw * 2]);
        veKhung4Diem(p3Corners, '#06b6d4', 'PHẦN 3', [lw * 3, lw * 2]);
    }

    log(
        `✅ [GHEP_PHAN] Đã cập nhật 2 mốc trên & vẽ các khung trên ảnh ghép (${stitchedW}x${stitchedH}px).`,
        '#00ff00'
    );

    return {
        tongCorners,
        partAnchors,
        stitchedScale
    };
};


window.ham_26_5_ghep_2_dieu_phoi_anh_ghep = function (imgElement, runId = 1, t0 = performance.now(), partAnchorsInput = null) {
    const status = document.getElementById('omr_camera_status');
    const logBox = document.getElementById('omr_scan_logs');
    const targetImg = imgElement || document.getElementById('omr_static_image');

    const inLog = (msg, color = "#e2e8f0") => {
        if (!logBox) return;
        logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
        logBox.scrollTop = logBox.scrollHeight;
    };
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log(`GHEP_26.5#${runId}`, m, c, inLog);
        } else {
            inLog(`[GHEP_26.5#${runId}] ${m}`, c);
        }
    };

    const debugCanvas = document.getElementById('omr_canvas_debug');
    let debugCtx = null;
    let workCanvas = null;

    try {
        const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
        const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
        if (!template) throw new Error(`Không tìm thấy template [${maMau}].`);

        const origW = targetImg?.naturalWidth || 0;
        const origH = targetImg?.naturalHeight || 0;
        if (!origW || !origH) throw new Error('Ảnh ghép chưa tải xong hoặc không có kích thước hợp lệ.');

        if (targetImg) targetImg.style.display = 'block';
        if (status) {
            status.innerText = "🔎 Đang vẽ khung tổng & các khung thành phần trên ảnh ghép...";
            status.style.background = "#0284c7";
        }

        workCanvas = document.createElement('canvas');
        workCanvas.width = origW;
        workCanvas.height = origH;
        const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
        workCtx.drawImage(targetImg, 0, 0, origW, origH);
        const workPx = workCtx.getImageData(0, 0, origW, origH).data;

        if (debugCanvas) {
            debugCanvas.width = origW;
            debugCanvas.height = origH;
            debugCanvas.style.display = 'block';
            debugCtx = debugCanvas.getContext('2d');
            debugCtx.clearRect(0, 0, origW, origH);
        }
        const lineW = Math.max(3, Math.round(Math.min(origW, origH) / 260));

        const integralData = typeof window.ham_26_5a_tinh_integral_image === 'function'
            ? window.ham_26_5a_tinh_integral_image(workPx, origW, origH)
            : null;

        const mergedInput = {
            ...(window.OMR_StitchedPartAnchors || {}),
            ...(partAnchorsInput || {})
        };

        const res = typeof window.ham_26_5_ghep_1_bat_goc_va_ve_khung === 'function'
            ? window.ham_26_5_ghep_1_bat_goc_va_ve_khung(integralData, origW, origH, template, debugCtx, lineW, inLog, mergedInput)
            : null;
        if (!res) throw new Error('Không thể bắt góc & vẽ khung trên ảnh ghép.');

        const mergedPartAnchors = {
            ...mergedInput,
            ...(res.partAnchors || {})
        };
        window.OMR_StitchedPartAnchors = mergedPartAnchors;




        log(`✅ Đã vẽ khung tổng & các khung thành phần trên ảnh ghép (${origW}x${origH} px | ${(performance.now() - t0).toFixed(1)} ms).`, '#00ff00');
        if (status) {
            status.innerText = `✅ Ảnh ghép (${origW}x${origH}px) — đã vẽ khung tổng & thành phần`;
            status.style.background = "#198754";
        }
        return { ...res, partAnchors: mergedPartAnchors };
    } catch (err) {
        log(`❌ LỖI ẢNH GHÉP: ${err && err.message ? err.message : err}`, '#ff4444');
        if (status) {
            status.innerText = "🔴 Lỗi ảnh ghép: " + (err && err.message ? err.message : err);
            status.style.background = "#dc3545";
        }
        return null;
    } finally {
        if (workCanvas) { workCanvas.width = 0; workCanvas.height = 0; }
    }
};


window.ham_26_5_ghep_ve_khung_sbd = function (debugCtx = null, template = null, tdCorners = null, stitchedW = 0, stitchedH = 0, lineW = 2, inLog = null) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_SBD', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_SBD] ${m}`, c);
        }
    };

    const tpl = template
        || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    const ctx = debugCtx || document.getElementById('omr_canvas_debug')?.getContext('2d');
    if (!ctx || !tpl) return null;

    const cw = stitchedW || ctx.canvas?.width || window.OMR_RectifiedMeta?.width || 1552;
    const ch = stitchedH || ctx.canvas?.height || window.OMR_RectifiedMeta?.height || 2500;
    const refW = tpl.refWidth || 1552;
    const refH = tpl.refHeight || 2254;

    // Dịch cả khung sang trái (âm = sang trái, dương = sang phải) trên hệ 1552x2254
    const shiftXRef = -6.0;
    const tdMeasTL = [94.3, 135.7];
    const tdMeasBR = [1446.9, 778.8];
    const sbdMeasTL = [1045.5 + shiftXRef, 316.4];
    const sbdMeasBR = [1269.3 + shiftXRef, 732.1];

    const tdRefW = Math.max(1, tdMeasBR[0] - tdMeasTL[0]);
    const tdRefH = Math.max(1, tdMeasBR[1] - tdMeasTL[1]);

    const u0 = (sbdMeasTL[0] - tdMeasTL[0]) / tdRefW;
    const u1 = (sbdMeasBR[0] - tdMeasTL[0]) / tdRefW;
    const v0 = (sbdMeasTL[1] - tdMeasTL[1]) / tdRefH;
    const v1 = (sbdMeasBR[1] - tdMeasTL[1]) / tdRefH;

    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (cw / refW);
    const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (ch / totalRefH);

    const mapRefToStitched = (rx, ry) => ({
        x: rx * pxPerRefX,
        y: (ry + padTopRef) * pxPerRefY
    });

    const tdPts = tdCorners || window.OMR_StitchedPartAnchors?.td;
    const tdQuadPx = (Array.isArray(tdPts) && tdPts.length === 4)
        ? [tdPts[0], tdPts[1], tdPts[3], tdPts[2]]
        : [
            mapRefToStitched(tdMeasTL[0], tdMeasTL[1]),
            mapRefToStitched(tdMeasBR[0], tdMeasTL[1]),
            mapRefToStitched(tdMeasBR[0], tdMeasBR[1]),
            mapRefToStitched(tdMeasTL[0], tdMeasBR[1])
        ];

    const mapUvToTdPx = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(
            [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1]
            ],
            tdQuadPx.map(p => [p.x, p.y])
        )
        : (u, v) => ({
            x: (1 - u) * (1 - v) * tdQuadPx[0].x + u * (1 - v) * tdQuadPx[1].x + u * v * tdQuadPx[2].x + (1 - u) * v * tdQuadPx[3].x,
            y: (1 - u) * (1 - v) * tdQuadPx[0].y + u * (1 - v) * tdQuadPx[1].y + u * v * tdQuadPx[2].y + (1 - u) * v * tdQuadPx[3].y
        });

    const sbdQuadPx = [
        mapUvToTdPx(u0, v0),
        mapUvToTdPx(u1, v0),
        mapUvToTdPx(u1, v1),
        mapUvToTdPx(u0, v1)
    ];

    const lw = Math.max(2, lineW || 2);
    const fontSize = Math.max(13, Math.min(24, Math.round(cw / 90)));
    const sbdVal = (document.getElementById('kq_sbd')?.value || '').trim();
    const label = sbdVal ? `SBD: ${sbdVal}` : 'KHUNG SBD';

    const [tl, tr, br, bl] = sbdQuadPx;
    ctx.save();
    ctx.strokeStyle = '#ff9800';
    ctx.lineWidth = lw;
    ctx.setLineDash([lw * 3, lw * 2]);
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    [tl, tr, br, bl].forEach((pt) => {
        ctx.fillStyle = '#ff9800';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(3.5, lw * 1.4), 0, Math.PI * 2);
        ctx.fill();
    });

    const lx = Math.max(4, Math.min(tl.x, cw - 170));
    const ly = Math.max(fontSize + 8, tl.y - 6);
    ctx.font = `bold ${fontSize}px monospace`;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = '#ff9800';
    ctx.fillRect(lx - 2, ly - fontSize, tw + 8, fontSize + 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillText(label, lx + 2, ly);
    ctx.restore();

    log(
        `🖼️ Khung SBD [PHIẾU GHÉP] (shiftX=${shiftXRef}): TL(${Math.round(tl.x)},${Math.round(tl.y)}) → BR(${Math.round(br.x)},${Math.round(br.y)})`,
        '#ff9800'
    );

    const result = { SBD: sbdQuadPx };
    window.OMR_StitchedSbdFrames = result;
    return result;
};

window.ham_26_5_ghep_ve_o_tron_sbd = function (
    debugCtx = null,
    template = null,
    tdCorners = null,
    stitchedW = 0,
    stitchedH = 0,
    inLog = null
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_O_SBD', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_O_SBD] ${m}`, c);
        }
    };

    const tpl = template
        || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    const ctx = debugCtx || document.getElementById('omr_canvas_debug')?.getContext('2d');
    if (!ctx || !tpl) return null;

    const cw = stitchedW || ctx.canvas?.width || window.OMR_RectifiedMeta?.width || 1552;
    const ch = stitchedH || ctx.canvas?.height || window.OMR_RectifiedMeta?.height || 2500;
    const refW = tpl.refWidth || 1552;
    const refH = tpl.refHeight || 2254;

    const c00Ref = [1055.2, 341.1];
    const c97Ref = [1251.2, 711.3];
    const boxTlRef = [1040.4, 318.7];
    const boxBrRef = [1267.5, 731.9];

    const tdMeasTL = [94.3, 135.7];
    const tdMeasBR = [1446.9, 778.8];
    const tdRefW = Math.max(1, tdMeasBR[0] - tdMeasTL[0]);
    const tdRefH = Math.max(1, tdMeasBR[1] - tdMeasTL[1]);

    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (cw / refW);
    const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (ch / totalRefH);

    const mapRefToStitched = (rx, ry) => ({
        x: rx * pxPerRefX,
        y: (ry + padTopRef) * pxPerRefY
    });

    const tdPts = tdCorners || window.OMR_StitchedPartAnchors?.td;
    const tdQuadPx = (Array.isArray(tdPts) && tdPts.length === 4)
        ? [tdPts[0], tdPts[1], tdPts[3], tdPts[2]]
        : [
            mapRefToStitched(tdMeasTL[0], tdMeasTL[1]),
            mapRefToStitched(tdMeasBR[0], tdMeasTL[1]),
            mapRefToStitched(tdMeasBR[0], tdMeasBR[1]),
            mapRefToStitched(tdMeasTL[0], tdMeasBR[1])
        ];

    const mapUvToTdPx = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(
            [[0, 0], [1, 0], [1, 1], [0, 1]],
            tdQuadPx.map(p => [p.x, p.y])
        )
        : (u, v) => ({
            x: (1 - u) * (1 - v) * tdQuadPx[0].x + u * (1 - v) * tdQuadPx[1].x + u * v * tdQuadPx[2].x + (1 - u) * v * tdQuadPx[3].x,
            y: (1 - u) * (1 - v) * tdQuadPx[0].y + u * (1 - v) * tdQuadPx[1].y + u * v * tdQuadPx[2].y + (1 - u) * v * tdQuadPx[3].y
        });

    const refToStitchedPx = (rx, ry) => mapUvToTdPx(
        (rx - tdMeasTL[0]) / tdRefW,
        (ry - tdMeasTL[1]) / tdRefH
    );

    const numCols = 8;
    const numRows = 10;

    const gridPts = [];
    for (let r = 0; r < numRows; r++) {
        const vCell = numRows > 1 ? r / (numRows - 1) : 0;
        const ry = c00Ref[1] + vCell * (c97Ref[1] - c00Ref[1]);
        const rowPts = [];
        for (let c = 0; c < numCols; c++) {
            const uCell = numCols > 1 ? c / (numCols - 1) : 0;
            const rx = c00Ref[0] + uCell * (c97Ref[0] - c00Ref[0]);
            rowPts.push({
                col: c,
                digit: r,
                refX: rx,
                refY: ry,
                ...refToStitchedPx(rx, ry)
            });
        }
        gridPts.push(rowPts);
    }

    const p00 = gridPts[0][0];
    const p01 = gridPts[0][1];
    const stepColPx = numCols > 1 ? Math.hypot(p01.x - p00.x, p01.y - p00.y) : 16;

    // Bán kính bằng nửa khoảng cách giữa 2 cột kề nhau để các ô cùng hàng tiếp xúc nhau
    const radiusPx = Math.max(4, stepColPx * 0.5);

    ctx.save();
    ctx.strokeStyle = 'rgba(0, 180, 255, 0.85)';
    ctx.lineWidth = Math.max(1.4, Math.min(3, radiusPx * 0.14));
    for (let r = 0; r < numRows; r++) {
        for (let c = 0; c < numCols; c++) {
            const pt = gridPts[r][c];
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, radiusPx, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    ctx.restore();

    log(
        `⭕ Đã vẽ ${numCols}x${numRows} ô tròn xanh SBD tiếp xúc ngang (r=${radiusPx.toFixed(1)}px, bước cột=${stepColPx.toFixed(1)}px)`,
        '#00e5ff'
    );

    const sbdGridInfo = {
        gridPts,
        radiusPx,
        boxRef: [boxTlRef, boxBrRef],
        centerRef: [c00Ref, c97Ref]
    };
    window.OMR_StitchedSbdGrid = sbdGridInfo;
    return sbdGridInfo;
};

window.ham_26_5_ghep_doc_sbd = function (
    workPx = null,
    stitchedW = 0,
    stitchedH = 0,
    gridInfo = null,
    inLog = null,
    updateInput = true,
    soCotSbd = null
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_DOC_SBD', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_DOC_SBD] ${m}`, c);
        }
    };

    const imgEl = document.getElementById('omr_static_image');
    const w = stitchedW || window.OMR_RectifiedMeta?.width || imgEl?.naturalWidth || 0;
    const h = stitchedH || window.OMR_RectifiedMeta?.height || imgEl?.naturalHeight || 0;
    if (!w || !h) {
        log('⚠️ Không có kích thước ảnh ghép hợp lệ để đọc SBD.', '#ff9800');
        return { sbd: '', rawText: '', cols: [] };
    }

    let px = workPx;
    let tempCanvas = null;
    if (!px && imgEl && imgEl.naturalWidth && imgEl.naturalHeight) {
        tempCanvas = document.createElement('canvas');
        tempCanvas.width = imgEl.naturalWidth;
        tempCanvas.height = imgEl.naturalHeight;
        const tCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
        tCtx.drawImage(imgEl, 0, 0);
        px = tCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height).data;
    }

    if (!px) {
        log('⚠️ Không lấy được dữ liệu pixel của phiếu ghép để đọc SBD.', '#ff9800');
        return { sbd: '', rawText: '', cols: [] };
    }

    const activeGridInfo = gridInfo
        || window.OMR_StitchedSbdGrid
        || window.OMR_StitchedSBDGrid
        || (typeof window.ham_26_5_ghep_ve_o_tron_sbd === 'function'
            ? window.ham_26_5_ghep_ve_o_tron_sbd(null, null, null, w, h, inLog)
            : null);

    const gridPts = activeGridInfo?.gridPts;
    if (!Array.isArray(gridPts) || gridPts.length === 0) {
        log('⚠️ Chưa có lưới ô tròn SBD trên phiếu ghép.', '#ff9800');
        if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }
        return { sbd: '', rawText: '', cols: [] };
    }

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const darknessThresh = Number(penCfg.darknessThresh) || 0.13;
    const areaRatioThresh = Number(penCfg.areaRatioThresh) || 0.31;
    const scanR = Math.max(4, Math.round((activeGridInfo.radiusPx || 12) * 0.88));
    const ringR = Math.max(scanR + 3, Math.round((activeGridInfo.radiusPx || 12) * 1.35));

    const lumAt = (lx, ly) => {
        const cx = Math.max(0, Math.min(w - 1, Math.round(lx)));
        const cy = Math.max(0, Math.min(h - 1, Math.round(ly)));
        const idx = (cy * w + cx) * 4;
        return (px[idx] + px[idx + 1] + px[idx + 2]) / 3;
    };

    const doMucDoTo = (cx, cy) => {
        let sumRing = 0;
        let cntRing = 0;
        const innerLums = [];

        for (let dy = -ringR; dy <= ringR; dy += 2) {
            for (let dx = -ringR; dx <= ringR; dx += 2) {
                const d2 = dx * dx + dy * dy;
                if (d2 <= scanR * scanR) {
                    innerLums.push(lumAt(cx + dx, cy + dy));
                } else if (d2 <= ringR * ringR) {
                    sumRing += lumAt(cx + dx, cy + dy);
                    cntRing++;
                }
            }
        }

        const meanPaper = cntRing > 0 ? (sumRing / cntRing) : 240;
        const safePaper = Math.max(1, meanPaper);
        let darkCnt = 0;
        let sumDark = 0;

        for (let i = 0; i < innerLums.length; i++) {
            const v = innerLums[i];
            const d = meanPaper > v ? (meanPaper - v) / safePaper : 0;
            if (d >= darknessThresh) {
                darkCnt++;
                sumDark += d;
            }
        }

        const total = Math.max(1, innerLums.length);
        const areaRatio = darkCnt / total;
        const avgDarkness = darkCnt > 0 ? (sumDark / darkCnt) : 0;
        const isMarked = (areaRatio >= areaRatioThresh) && (avgDarkness >= darknessThresh * 0.85);

        return { areaRatio, avgDarkness, isMarked };
    };

    const numRows = gridPts.length;
    const rawCols = gridPts[0]?.length || 0;
    const numCols = soCotSbd && Number(soCotSbd) > 0 ? Math.min(rawCols, Number(soCotSbd)) : rawCols;
    const cols = [];
    const digits = [];

    for (let c = 0; c < numCols; c++) {
        const cellScores = [];
        for (let r = 0; r < numRows; r++) {
            const pt = gridPts[r][c];
            if (!pt) continue;
            const st = doMucDoTo(pt.x, pt.y);
            cellScores.push({
                digit: String(pt.digit ?? r),
                x: pt.x,
                y: pt.y,
                ...st
            });
        }

        const sorted = [...cellScores].sort((a, b) =>
            (b.areaRatio - a.areaRatio) || (b.avgDarkness - a.avgDarkness)
        );
        const best = sorted[0];
        const second = sorted[1] || { areaRatio: 0, avgDarkness: 0, digit: '-' };
        const daTo = Boolean(best && best.isMarked && ((best.areaRatio - second.areaRatio) >= 0.04 || !second.isMarked));
        const chon = daTo ? best.digit : '?';

        digits.push(chon);
        cols.push({
            colIndex: c,
            chosen: chon,
            isMarked: daTo,
            best,
            second,
            cells: cellScores
        });

        log(
            `   • SBD Cột ${c + 1}: [${chon}] (Nhất: ${best.digit}=${(best.areaRatio * 100).toFixed(0)}% | Nhì: ${second.digit}=${(second.areaRatio * 100).toFixed(0)}%)`,
            daTo ? '#00ff00' : '#ff9800'
        );
    }

    if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }

    const sbd = digits.join('');
    if (updateInput) {
        const sbdInput = document.getElementById('kq_sbd') || document.getElementById('sbd_tho');
        if (sbdInput) sbdInput.value = sbd;

        const displayIds = ['omr_sbd_display', 'kq_sbd_hien_thi', 'sbd_hien_thi', 'hien_thi_sbd'];
        for (const id of displayIds) {
            const el = document.getElementById(id);
            if (!el) continue;
            if ('value' in el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) {
                el.value = sbd || '---';
            } else {
                el.textContent = sbd || '---';
            }
        }
    }

    log(`✅ Đọc xong SBD trên phiếu ghép: [${sbd}]`, '#00ffcc');

    const res = { sbd, rawText: sbd, cols };
    window.OMR_StitchedSBDResult = res;
    return res;
};

window.ham_26_hien_thi_hs_theo_sbd = function (sbd, inLog = null) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('TRA_CUU_SBD', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[TRA_CUU_SBD] ${m}`, c);
        }
    };

    const cleanSbd = String(sbd ?? '').trim();
    const normSbd = cleanSbd.replace(/^0+/, '');

    // Thu thập nguồn danh sách học sinh của bài thi hiện tại
    const task = window.OMR_CurrentTask || {};
    const activeSlot = task.ds_hoc_sinh_slot || window.OMR_ActiveDsSlot || 'ds1';
    const slotList = task.ds_hoc_sinh_cac_nhom?.[activeSlot]
        || window.OMR_StudentListsStore?.[activeSlot]
        || null;

    const candidateLists = [
        Array.isArray(slotList) ? slotList : null,
        Array.isArray(task.danh_sach_hoc_sinh) ? task.danh_sach_hoc_sinh : null,
        Array.isArray(window.OMR_StudentList) ? window.OMR_StudentList : null,
        Array.isArray(window.DS_HOC_SINH) ? window.DS_HOC_SINH : null
    ].filter(Boolean);

    let matched = null;
    if (cleanSbd && !/[?!]/.test(cleanSbd)) {
        for (const ds of candidateLists) {
            matched = ds.find((hs) => {
                const ma = String(hs?.sbd ?? hs?.so_bao_danh ?? hs?.ma_hs ?? '').trim();
                if (!ma) return false;
                return ma === cleanSbd || (normSbd && ma.replace(/^0+/, '') === normSbd);
            });
            if (matched) break;
        }
    }

    const hoTen = String(matched?.ho_ten ?? matched?.hoTen ?? matched?.ten ?? '').trim();
    const lop = String(matched?.lop ?? matched?.ten_lop ?? matched?.class ?? '').trim();

    // Cập nhật ô Họ tên trên giao diện chấm
    const tenEl = document.getElementById('kq_ten_hs_sbd');
    if (tenEl) {
        if (hoTen) {
            tenEl.innerText = hoTen;
            tenEl.style.color = '#15803d';
        } else if (cleanSbd && !/[?!]/.test(cleanSbd)) {
            tenEl.innerText = `Chưa có trong DS (SBD: ${cleanSbd})`;
            tenEl.style.color = '#d97706';
        } else {
            tenEl.innerText = '---';
            tenEl.style.color = '#64748b';
        }
    }

    // Cập nhật ô/nhãn Lớp nếu có trên DOM (hoặc tự tạo cạnh Họ tên nếu chưa có)
    let lopEl = document.getElementById('kq_lop_hs_sbd') || document.getElementById('kq_ten_hs_lop');
    if (!lopEl && tenEl && tenEl.parentElement) {
        lopEl = document.createElement('span');
        lopEl.id = 'kq_lop_hs_sbd';
        lopEl.style.marginLeft = '8px';
        lopEl.style.fontSize = '12px';
        lopEl.style.fontWeight = '700';
        tenEl.parentElement.appendChild(lopEl);
    }
    if (lopEl) {
        if (lop) {
            lopEl.innerText = `(Lớp: ${lop})`;
            lopEl.style.color = '#0056b3';
        } else {
            lopEl.innerText = cleanSbd && !/[?!]/.test(cleanSbd) ? '(Lớp: ---)' : '';
            lopEl.style.color = '#64748b';
        }
    }

    if (cleanSbd && !/[?!]/.test(cleanSbd)) {
        if (matched) {
            log(`👤 Khớp SBD [${cleanSbd}] → Họ tên: ${hoTen || '---'} | Lớp: ${lop || '---'}`, '#00ff00');
        } else {
            log(`⚠️ Không tìm thấy SBD [${cleanSbd}] trong danh sách học sinh của bài thi.`, '#ff9800');
        }
    }

    return { sbd: cleanSbd, hoTen, lop, found: Boolean(matched) };
};


window.ham_26_5_ghep_ve_khung_made = function (
    debugCtx = null,
    template = null,
    tdCorners = null,
    stitchedW = 0,
    stitchedH = 0,
    lineW = 2,
    inLog = null
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_MADE', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_MADE] ${m}`, c);
        }
    };

    const tpl = template
        || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    const ctx = debugCtx || document.getElementById('omr_canvas_debug')?.getContext('2d');
    if (!ctx || !tpl) return null;

    const cw = stitchedW || ctx.canvas?.width || window.OMR_RectifiedMeta?.width || 1552;
    const ch = stitchedH || ctx.canvas?.height || window.OMR_RectifiedMeta?.height || 2500;
    const refW = tpl.refWidth || 1552;
    const refH = tpl.refHeight || 2254;

    // 1: TL khung TĐ (95.4, 131.5) | 2: BR khung TĐ (1451.8, 777.4)
    // 3: TL khung Mã đề (1292.4, 318.7) | 4: BR khung Mã đề (1407.0, 730.8)
    const tdMeasTL = [95.4, 131.5];
    const tdMeasBR = [1451.8, 777.4];
    const madeMeasTL = [1292.4, 318.7];
    const madeMeasBR = [1407.0, 730.8];

    const tdRefW = Math.max(1, tdMeasBR[0] - tdMeasTL[0]);
    const tdRefH = Math.max(1, tdMeasBR[1] - tdMeasTL[1]);

    const u0 = (madeMeasTL[0] - tdMeasTL[0]) / tdRefW;
    const u1 = (madeMeasBR[0] - tdMeasTL[0]) / tdRefW;
    const v0 = (madeMeasTL[1] - tdMeasTL[1]) / tdRefH;
    const v1 = (madeMeasBR[1] - tdMeasTL[1]) / tdRefH;

    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (cw / refW);
    const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (ch / totalRefH);

    const mapRefToStitched = (rx, ry) => ({
        x: rx * pxPerRefX,
        y: (ry + padTopRef) * pxPerRefY
    });

    const tdPts = tdCorners || window.OMR_StitchedPartAnchors?.td;
    const tdQuadPx = (Array.isArray(tdPts) && tdPts.length === 4)
        ? [tdPts[0], tdPts[1], tdPts[3], tdPts[2]]
        : [
            mapRefToStitched(tdMeasTL[0], tdMeasTL[1]),
            mapRefToStitched(tdMeasBR[0], tdMeasTL[1]),
            mapRefToStitched(tdMeasBR[0], tdMeasBR[1]),
            mapRefToStitched(tdMeasTL[0], tdMeasBR[1])
        ];

    const mapUvToTdPx = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(
            [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1]
            ],
            tdQuadPx.map(p => [p.x, p.y])
        )
        : (u, v) => ({
            x: (1 - u) * (1 - v) * tdQuadPx[0].x + u * (1 - v) * tdQuadPx[1].x + u * v * tdQuadPx[2].x + (1 - u) * v * tdQuadPx[3].x,
            y: (1 - u) * (1 - v) * tdQuadPx[0].y + u * (1 - v) * tdQuadPx[1].y + u * v * tdQuadPx[2].y + (1 - u) * v * tdQuadPx[3].y
        });

    const madeQuadPx = [
        mapUvToTdPx(u0, v0), // TL
        mapUvToTdPx(u1, v0), // TR
        mapUvToTdPx(u1, v1), // BR
        mapUvToTdPx(u0, v1)  // BL
    ];

    const lw = Math.max(2, lineW || 2);
    const fontSize = Math.max(13, Math.min(24, Math.round(cw / 90)));
    const madeVal = (document.getElementById('kq_made')?.value || '').trim();
    const label = madeVal ? `MÃ ĐỀ: ${madeVal}` : 'KHUNG MÃ ĐỀ';

    const [tl, tr, br, bl] = madeQuadPx;
    ctx.save();
    ctx.strokeStyle = '#e91e63';
    ctx.lineWidth = lw;
    ctx.setLineDash([lw * 3, lw * 2]);
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    [tl, tr, br, bl].forEach((pt) => {
        ctx.fillStyle = '#e91e63';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(3.5, lw * 1.4), 0, Math.PI * 2);
        ctx.fill();
    });

    const lx = Math.max(4, Math.min(tl.x, cw - 170));
    const ly = Math.max(fontSize + 8, tl.y - 6);
    ctx.font = `bold ${fontSize}px monospace`;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = '#e91e63';
    ctx.fillRect(lx - 2, ly - fontSize, tw + 8, fontSize + 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, lx + 2, ly);
    ctx.restore();

    log(
        `🖼️ Khung Mã đề [PHIẾU GHÉP]: TL(${Math.round(tl.x)},${Math.round(tl.y)}) → BR(${Math.round(br.x)},${Math.round(br.y)})`,
        '#e91e63'
    );

    const result = { MaDe: madeQuadPx };
    window.OMR_StitchedMaDeFrames = result;
    return result;
};



window.ham_26_5_ghep_ve_o_tron_made = function (
    debugCtx = null,
    template = null,
    tdCorners = null,
    stitchedW = 0,
    stitchedH = 0,
    inLog = null
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_O_MADE', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_O_MADE] ${m}`, c);
        }
    };

    const tpl = template
        || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    const ctx = debugCtx || document.getElementById('omr_canvas_debug')?.getContext('2d');
    if (!ctx || !tpl) return null;

    const cw = stitchedW || ctx.canvas?.width || window.OMR_RectifiedMeta?.width || 1552;
    const ch = stitchedH || ctx.canvas?.height || window.OMR_RectifiedMeta?.height || 2500;
    const refW = tpl.refWidth || 1552;
    const refH = tpl.refHeight || 2254;

    // 2 mốc tâm ô trên hệ chuẩn 1552x2254:
    // Góc 1: tâm ô 0 cột 1 (1309.1, 337.4) | Góc 2: tâm ô 9 cột 4 (1391.5, 709.5)
    const c00Ref = [1309.1, 337.4];
    const c93Ref = [1391.5, 709.5];

    const tdMeasTL = [95.4, 131.5];
    const tdMeasBR = [1451.8, 777.4];
    const tdRefW = Math.max(1, tdMeasBR[0] - tdMeasTL[0]);
    const tdRefH = Math.max(1, tdMeasBR[1] - tdMeasTL[1]);

    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (cw / refW);
    const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (ch / totalRefH);

    const mapRefToStitched = (rx, ry) => ({
        x: rx * pxPerRefX,
        y: (ry + padTopRef) * pxPerRefY
    });

    const tdPts = tdCorners || window.OMR_StitchedPartAnchors?.td;
    const tdQuadPx = (Array.isArray(tdPts) && tdPts.length === 4)
        ? [tdPts[0], tdPts[1], tdPts[3], tdPts[2]]
        : [
            mapRefToStitched(tdMeasTL[0], tdMeasTL[1]),
            mapRefToStitched(tdMeasBR[0], tdMeasTL[1]),
            mapRefToStitched(tdMeasBR[0], tdMeasBR[1]),
            mapRefToStitched(tdMeasTL[0], tdMeasBR[1])
        ];

    const mapUvToTdPx = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(
            [[0, 0], [1, 0], [1, 1], [0, 1]],
            tdQuadPx.map(p => [p.x, p.y])
        )
        : (u, v) => ({
            x: (1 - u) * (1 - v) * tdQuadPx[0].x + u * (1 - v) * tdQuadPx[1].x + u * v * tdQuadPx[2].x + (1 - u) * v * tdQuadPx[3].x,
            y: (1 - u) * (1 - v) * tdQuadPx[0].y + u * (1 - v) * tdQuadPx[1].y + u * v * tdQuadPx[2].y + (1 - u) * v * tdQuadPx[3].y
        });

    const refToStitchedPx = (rx, ry) => mapUvToTdPx(
        (rx - tdMeasTL[0]) / tdRefW,
        (ry - tdMeasTL[1]) / tdRefH
    );

    const numCols = 4;
    const numRows = 10;

    // 4 cột sát nhau từ c00Ref[0] -> c93Ref[0], 10 dòng giãn đều từ c00Ref[1] -> c93Ref[1]
    const gridPts = [];
    for (let r = 0; r < numRows; r++) {
        const vCell = numRows > 1 ? r / (numRows - 1) : 0;
        const ry = c00Ref[1] + vCell * (c93Ref[1] - c00Ref[1]);
        const rowPts = [];
        for (let c = 0; c < numCols; c++) {
            const uCell = numCols > 1 ? c / (numCols - 1) : 0;
            const rx = c00Ref[0] + uCell * (c93Ref[0] - c00Ref[0]);
            rowPts.push({
                col: c,
                digit: r,
                refX: rx,
                refY: ry,
                ...refToStitchedPx(rx, ry)
            });
        }
        gridPts.push(rowPts);
    }

    const p00 = gridPts[0][0];
    const p01 = gridPts[0][1];
    const stepColPx = numCols > 1 ? Math.hypot(p01.x - p00.x, p01.y - p00.y) : 16;

    // Bán kính bằng nửa bước cột để các ô cùng hàng tiếp xúc nhau
    const radiusPx = Math.max(4, stepColPx * 0.5);

    ctx.save();
    ctx.strokeStyle = 'rgba(0, 180, 255, 0.85)';
    ctx.lineWidth = Math.max(1.4, Math.min(3, radiusPx * 0.14));
    for (let r = 0; r < numRows; r++) {
        for (let c = 0; c < numCols; c++) {
            const pt = gridPts[r][c];
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, radiusPx, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    ctx.restore();

    log(
        `⭕ Đã vẽ ${numCols}x${numRows} ô tròn Mã đề tiếp xúc ngang (r=${radiusPx.toFixed(1)}px, bước cột=${stepColPx.toFixed(1)}px)`,
        '#00e5ff'
    );

    const madeGridInfo = {
        gridPts,
        radiusPx,
        centerRef: [c00Ref, c93Ref]
    };
    window.OMR_StitchedMaDeGrid = madeGridInfo;
    return madeGridInfo;
};


window.ham_26_5_ghep_doc_ma_de = function (
    workPx = null,
    stitchedW = 0,
    stitchedH = 0,
    gridInfo = null,
    inLog = null,
    updateInput = true
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_DOC_MADE', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_DOC_MADE] ${m}`, c);
        }
    };

    const imgEl = document.getElementById('omr_static_image');
    const w = stitchedW || window.OMR_RectifiedMeta?.width || imgEl?.naturalWidth || 0;
    const h = stitchedH || window.OMR_RectifiedMeta?.height || imgEl?.naturalHeight || 0;
    if (!w || !h) {
        log('⚠️ Không có kích thước ảnh ghép hợp lệ để đọc Mã đề.', '#ff9800');
        return { code: '', columns: [] };
    }

    let px = workPx;
    let tempCanvas = null;
    if (!px && imgEl && imgEl.naturalWidth && imgEl.naturalHeight) {
        tempCanvas = document.createElement('canvas');
        tempCanvas.width = imgEl.naturalWidth;
        tempCanvas.height = imgEl.naturalHeight;
        const tCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
        tCtx.drawImage(imgEl, 0, 0);
        px = tCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height).data;
    }

    if (!px) {
        log('⚠️ Không lấy được dữ liệu pixel của phiếu ghép để đọc Mã đề.', '#ff9800');
        return { code: '', columns: [] };
    }

    const activeGridInfo = gridInfo
        || window.OMR_StitchedMaDeGrid
        || (typeof window.ham_26_5_ghep_ve_o_tron_made === 'function'
            ? window.ham_26_5_ghep_ve_o_tron_made(null, null, null, w, h, inLog)
            : null);

    const gridPts = activeGridInfo?.gridPts;
    if (!Array.isArray(gridPts) || gridPts.length === 0) {
        log('⚠️ Chưa có lưới ô tròn Mã đề trên phiếu ghép.', '#ff9800');
        if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }
        return { code: '', columns: [] };
    }

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const darknessThresh = Number(penCfg.darknessThresh) || 0.13;
    const areaRatioThresh = Number(penCfg.areaRatioThresh) || 0.31;
    const scanR = Math.max(4, Math.round((activeGridInfo.radiusPx || 12) * 0.88));
    const ringR = Math.max(scanR + 3, Math.round((activeGridInfo.radiusPx || 12) * 1.35));

    const lumAt = (lx, ly) => {
        const cx = Math.max(0, Math.min(w - 1, Math.round(lx)));
        const cy = Math.max(0, Math.min(h - 1, Math.round(ly)));
        const idx = (cy * w + cx) * 4;
        return (px[idx] + px[idx + 1] + px[idx + 2]) / 3;
    };

    const doMucDoTo = (cx, cy) => {
        let sumRing = 0;
        let cntRing = 0;
        const innerLums = [];

        for (let dy = -ringR; dy <= ringR; dy += 2) {
            for (let dx = -ringR; dx <= ringR; dx += 2) {
                const d2 = dx * dx + dy * dy;
                if (d2 <= scanR * scanR) {
                    innerLums.push(lumAt(cx + dx, cy + dy));
                } else if (d2 <= ringR * ringR) {
                    sumRing += lumAt(cx + dx, cy + dy);
                    cntRing++;
                }
            }
        }

        const meanPaper = cntRing > 0 ? (sumRing / cntRing) : 240;
        const safePaper = Math.max(1, meanPaper);
        let darkCnt = 0;
        let sumDark = 0;

        for (let i = 0; i < innerLums.length; i++) {
            const v = innerLums[i];
            const d = meanPaper > v ? (meanPaper - v) / safePaper : 0;
            if (d >= darknessThresh) {
                darkCnt++;
                sumDark += d;
            }
        }

        const total = Math.max(1, innerLums.length);
        const areaRatio = darkCnt / total;
        const avgDarkness = darkCnt > 0 ? (sumDark / darkCnt) : 0;
        const isMarked = (areaRatio >= areaRatioThresh) && (avgDarkness >= darknessThresh * 0.85);

        return { areaRatio, avgDarkness, isMarked };
    };

    const numRows = gridPts.length;
    const numCols = gridPts[0]?.length || 0;
    const columns = [];
    const digits = [];

    for (let c = 0; c < numCols; c++) {
        const cellScores = [];
        for (let r = 0; r < numRows; r++) {
            const pt = gridPts[r][c];
            const st = doMucDoTo(pt.x, pt.y);
            cellScores.push({
                digit: String(pt.digit ?? r),
                x: pt.x,
                y: pt.y,
                ...st
            });
        }

        const sorted = [...cellScores].sort((a, b) =>
            (b.areaRatio - a.areaRatio) || (b.avgDarkness - a.avgDarkness)
        );
        const best = sorted[0];
        const second = sorted[1] || { areaRatio: 0, avgDarkness: 0, digit: '-' };
        const daTo = Boolean(best && best.isMarked && ((best.areaRatio - second.areaRatio) >= 0.04 || !second.isMarked));
        const chon = daTo ? best.digit : '?';

        digits.push(chon);
        columns.push({
            colIndex: c,
            chosen: chon,
            isMarked: daTo,
            best,
            second,
            cells: cellScores
        });

        log(
            `   • Mã đề Cột ${c + 1}: [${chon}] (Nhất: ${best.digit}=${(best.areaRatio * 100).toFixed(0)}% | Nhì: ${second.digit}=${(second.areaRatio * 100).toFixed(0)}%)`,
            daTo ? '#00ff00' : '#ff9800'
        );
    }

    if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }

    const code = digits.join('');
    if (updateInput) {
        const madeInput = document.getElementById('kq_made');
        if (madeInput) madeInput.value = code;
    }

    log(`✅ Đọc xong Mã đề trên phiếu ghép: [${code}]`, '#00ffcc');

    const res = { code, columns };
    window.OMR_StitchedMaDeResult = res;
    return res;
};


window.ham_26_5_ghep_ve_o_tron_p1 = function (
    debugCtx = null,
    template = null,
    p1Corners = null,
    stitchedW = 0,
    stitchedH = 0,
    inLog = null,
    soCauCanVe = 40
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_O_P1', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_O_P1] ${m}`, c);
        }
    };

    const tpl = template
        || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    const ctx = debugCtx || document.getElementById('omr_canvas_debug')?.getContext('2d');
    if (!ctx || !tpl) return null;

    const cw = stitchedW || ctx.canvas?.width || window.OMR_RectifiedMeta?.width || 1552;
    const ch = stitchedH || ctx.canvas?.height || window.OMR_RectifiedMeta?.height || 2500;
    const refW = tpl.refWidth || 1552;
    const refH = tpl.refHeight || 2254;

    const reg1TL = [95.0, 778.5];
    const reg1BR = [1451.2, 1220.7];
    const reg1RefW = Math.max(1, reg1BR[0] - reg1TL[0]);
    const reg1RefH = Math.max(1, reg1BR[1] - reg1TL[1]);

    // 4 cụm (mỗi cụm 10 câu): [tâm ô A câu đầu, tâm ô D câu cuối] trên hệ chuẩn
    const measuredBlocks = [
        { startA: [206.4, 865.8], endD: [380.6, 1171.6] }, // Câu 1 -> 10
        { startA: [531.8, 868.6], endD: [704.1, 1172.8] }, // Câu 11 -> 20
        { startA: [854.8, 867.6], endD: [1024.5, 1171.5] }, // Câu 21 -> 30
        { startA: [1179.7, 867.2], endD: [1352.5, 1173.0] }  // Câu 31 -> 40
    ];

    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (cw / refW);
    const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (ch / totalRefH);

    const mapRefToStitched = (rx, ry) => ({
        x: rx * pxPerRefX,
        y: (ry + padTopRef) * pxPerRefY
    });

    const p1Pts = p1Corners || window.OMR_StitchedPartAnchors?.p1;
    const p1QuadPx = (Array.isArray(p1Pts) && p1Pts.length === 4)
        ? [p1Pts[0], p1Pts[1], p1Pts[3], p1Pts[2]]
        : [
            mapRefToStitched(reg1TL[0], reg1TL[1]),
            mapRefToStitched(reg1BR[0], reg1TL[1]),
            mapRefToStitched(reg1BR[0], reg1BR[1]),
            mapRefToStitched(reg1TL[0], reg1BR[1])
        ];

    const mapUvToP1Px = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(
            [[0, 0], [1, 0], [1, 1], [0, 1]],
            p1QuadPx.map(p => [p.x, p.y])
        )
        : (u, v) => ({
            x: (1 - u) * (1 - v) * p1QuadPx[0].x + u * (1 - v) * p1QuadPx[1].x + u * v * p1QuadPx[2].x + (1 - u) * v * p1QuadPx[3].x,
            y: (1 - u) * (1 - v) * p1QuadPx[0].y + u * (1 - v) * p1QuadPx[1].y + u * v * p1QuadPx[2].y + (1 - u) * v * p1QuadPx[3].y
        });

    const refToP1Px = (rx, ry) => mapUvToP1Px(
        (rx - reg1TL[0]) / reg1RefW,
        (ry - reg1TL[1]) / reg1RefH
    );

    const perBlock = tpl.part1?.perBlock || 10;
    const numChoices = 4;
    const labels = tpl.part1?.labels || ['A', 'B', 'C', 'D'];
    const totalQuestions = Math.max(
        1,
        Math.min(40, Number(soCauCanVe) || window.OMR_CurrentTask?.cau_truc_diem?.p1_so_cau || 40)
    );

    const cells = [];
    let sampleRow0 = null;
    let sampleRow1 = null;

    for (let q = 0; q < totalQuestions; q++) {
        const bIdx = Math.min(measuredBlocks.length - 1, Math.floor(q / perBlock));
        const rIdx = q % perBlock;
        const vRow = perBlock > 1 ? rIdx / (perBlock - 1) : 0;

        const [ax, ay] = measuredBlocks[bIdx].startA;
        const [dx, dy] = measuredBlocks[bIdx].endD;
        const ry = ay + vRow * (dy - ay);

        for (let c = 0; c < numChoices; c++) {
            const uCol = numChoices > 1 ? c / (numChoices - 1) : 0;
            const rx = ax + uCol * (dx - ax);
            const ptPx = refToP1Px(rx, ry);

            const cell = {
                q,
                choice: labels[c],
                choiceIdx: c,
                refX: rx,
                refY: ry,
                x: ptPx.x,
                y: ptPx.y
            };
            cells.push(cell);

            if (bIdx === 0 && c === 0 && rIdx === 0) sampleRow0 = cell;
            if (bIdx === 0 && c === 0 && rIdx === 1) sampleRow1 = cell;
        }
    }

    const stepRowPx = (sampleRow0 && sampleRow1)
        ? Math.hypot(sampleRow1.x - sampleRow0.x, sampleRow1.y - sampleRow0.y)
        : 18;

    // Bán kính bằng nửa bước hàng dọc để các ô tròn hàng dọc tiếp xúc nhau
    const radiusPx = Math.max(5, stepRowPx * 0.5);

    ctx.save();
    ctx.strokeStyle = 'rgba(0, 180, 255, 0.85)';
    ctx.lineWidth = Math.max(1.4, Math.min(3, radiusPx * 0.14));
    for (let i = 0; i < cells.length; i++) {
        const pt = cells[i];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radiusPx, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();

    log(
        `⭕ Đã vẽ ${cells.length} ô xanh Phần 1 đều lưới 10x4 (r=${radiusPx.toFixed(1)}px, bước dọc=${stepRowPx.toFixed(1)}px)`,
        '#00e5ff'
    );

    const p1GridInfo = {
        cells,
        radiusPx,
        stepRowPx,
        reg1Ref: [reg1TL, reg1BR],
        measuredBlocks
    };
    window.OMR_StitchedP1Grid = p1GridInfo;
    return p1GridInfo;
};




window.ham_26_5_ghep_doc_p1 = function (
    workPx = null,
    stitchedW = 0,
    stitchedH = 0,
    gridInfo = null,
    inLog = null,
    updateInput = true,
    soCauCanDoc = null
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_DOC_P1', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_DOC_P1] ${m}`, c);
        }
    };

    const imgEl = document.getElementById('omr_static_image');
    const w = stitchedW || window.OMR_RectifiedMeta?.width || imgEl?.naturalWidth || 0;
    const h = stitchedH || window.OMR_RectifiedMeta?.height || imgEl?.naturalHeight || 0;
    if (!w || !h) {
        log('⚠️ Không có kích thước ảnh ghép hợp lệ để đọc Phần 1.', '#ff9800');
        return { rawText: '', answers: [] };
    }

    let px = workPx;
    let tempCanvas = null;
    if (!px && imgEl && imgEl.naturalWidth && imgEl.naturalHeight) {
        tempCanvas = document.createElement('canvas');
        tempCanvas.width = imgEl.naturalWidth;
        tempCanvas.height = imgEl.naturalHeight;
        const tCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
        tCtx.drawImage(imgEl, 0, 0);
        px = tCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height).data;
    }

    if (!px) {
        log('⚠️ Không lấy được dữ liệu pixel của phiếu ghép để đọc Phần 1.', '#ff9800');
        return { rawText: '', answers: [] };
    }

    const activeGridInfo = gridInfo
        || window.OMR_StitchedP1Grid
        || (typeof window.ham_26_5_ghep_ve_o_tron_p1 === 'function'
            ? window.ham_26_5_ghep_ve_o_tron_p1(null, null, null, w, h, inLog, soCauCanDoc || 40)
            : null);

    const cells = activeGridInfo?.cells;
    if (!Array.isArray(cells) || cells.length === 0) {
        log('⚠️ Chưa có lưới ô tròn Phần 1 trên phiếu ghép.', '#ff9800');
        if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }
        return { rawText: '', answers: [] };
    }

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const darknessThresh = Number(penCfg.darknessThresh) || 0.13;
    const areaRatioThresh = Number(penCfg.areaRatioThresh) || 0.31;
    const scanR = Math.max(4, Math.round((activeGridInfo.radiusPx || 12) * 0.85));
    const ringR = Math.max(scanR + 3, Math.round((activeGridInfo.radiusPx || 12) * 1.35));

    const lumAt = (lx, ly) => {
        const cx = Math.max(0, Math.min(w - 1, Math.round(lx)));
        const cy = Math.max(0, Math.min(h - 1, Math.round(ly)));
        const idx = (cy * w + cx) * 4;
        return (px[idx] + px[idx + 1] + px[idx + 2]) / 3;
    };

    const doMucDoTo = (cx, cy) => {
        let sumRing = 0;
        let cntRing = 0;
        const innerLums = [];

        for (let dy = -ringR; dy <= ringR; dy += 2) {
            for (let dx = -ringR; dx <= ringR; dx += 2) {
                const d2 = dx * dx + dy * dy;
                if (d2 <= scanR * scanR) {
                    innerLums.push(lumAt(cx + dx, cy + dy));
                } else if (d2 <= ringR * ringR) {
                    sumRing += lumAt(cx + dx, cy + dy);
                    cntRing++;
                }
            }
        }

        const meanPaper = cntRing > 0 ? (sumRing / cntRing) : 240;
        const safePaper = Math.max(1, meanPaper);
        let darkCnt = 0;
        let sumDark = 0;

        for (let i = 0; i < innerLums.length; i++) {
            const v = innerLums[i];
            const d = meanPaper > v ? (meanPaper - v) / safePaper : 0;
            if (d >= darknessThresh) {
                darkCnt++;
                sumDark += d;
            }
        }

        const total = Math.max(1, innerLums.length);
        const areaRatio = darkCnt / total;
        const avgDarkness = darkCnt > 0 ? (sumDark / darkCnt) : 0;
        const isMarked = (areaRatio >= areaRatioThresh) && (avgDarkness >= darknessThresh * 0.85);

        return { areaRatio, avgDarkness, isMarked };
    };

    const byQuestion = new Map();
    for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        if (!byQuestion.has(c.q)) byQuestion.set(c.q, new Map());
        const qMap = byQuestion.get(c.q);
        const subKey = c.sub ?? 0;
        if (!qMap.has(subKey)) qMap.set(subKey, []);
        qMap.get(subKey).push(c);
    }

    const maxQ = soCauCanDoc
        ? Math.min(Number(soCauCanDoc), byQuestion.size)
        : byQuestion.size;

    const circledNums = [
        '❶', '❷', '❸', '❹', '❺', '❻', '❼', '❽', '❾', '❿',
        '⓫', '⓬', '⓭', '⓮', '⓯', '⓰', '⓱', '⓲', '⓳', '⓴',
        '㉑', '㉒', '㉓', '㉔', '㉕', '㉖', '㉗', '㉘', '㉙', '㉚',
        '㉛', '㉜', '㉝', '㉞', '㉟', '㊱', '㊲', '㊳', '㊴', '㊵'
    ];

    const answers = [];
    const tokens = [];

    for (let q = 0; q < maxQ; q++) {
        const qMap = byQuestion.get(q);
        const qCells = qMap ? [...qMap.values()].flat() : [];
        const scored = qCells.map((cell) => ({
            ...cell,
            ...doMucDoTo(cell.x, cell.y)
        }));

        const sorted = [...scored].sort((a, b) =>
            (b.areaRatio - a.areaRatio) || (b.avgDarkness - a.avgDarkness)
        );
        const best = sorted[0];
        const second = sorted[1] || { areaRatio: 0, avgDarkness: 0, choice: '-' };

        const chon = (best && best.isMarked) ? best.choice : '_';
        const prefix = circledNums[q] || `(${q + 1})`;
        answers.push({ q, chosen: chon, best, second, cells: scored });
        tokens.push(`${prefix}.${chon}`);

        if (chon === '_' || (best && second && Math.abs(best.areaRatio - second.areaRatio) < 0.06)) {
            log(
                `   • Câu ${q + 1}: [${chon}] (Nhất: ${best?.choice || '-'}=${((best?.areaRatio || 0) * 100).toFixed(0)}% | Nhì: ${second?.choice || '-'}=${((second?.areaRatio || 0) * 100).toFixed(0)}%)`,
                chon === '_' ? '#ff9800' : '#ffd600'
            );
        }
    }

    if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }

    const rawText = tokens.join('  ');
    if (updateInput) {
        const p1Input = document.getElementById('kq_tho_p1');
        if (p1Input) p1Input.value = rawText;
    }

    log(`✅ Đọc xong Phần 1 (${maxQ} câu): ${rawText}`, '#00ffcc');

    const result = { rawText, answers };
    window.OMR_StitchedP1Result = result;
    return result;
};

window.ham_26_5_ghep_ve_o_tron_p2 = function (
    debugCtx = null,
    template = null,
    p2Corners = null,
    stitchedW = 0,
    stitchedH = 0,
    inLog = null,
    soCauCanVe = 8
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_O_P2', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_O_P2] ${m}`, c);
        }
    };

    const tpl = template
        || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    const ctx = debugCtx || document.getElementById('omr_canvas_debug')?.getContext('2d');
    if (!ctx || !tpl) return null;

    const cw = stitchedW || ctx.canvas?.width || window.OMR_RectifiedMeta?.width || 1552;
    const ch = stitchedH || ctx.canvas?.height || window.OMR_RectifiedMeta?.height || 2500;
    const refW = tpl.refWidth || 1552;
    const refH = tpl.refHeight || 2254;

    const reg2TL = [96.1, 1222.7];
    const reg2BR = [1449.0, 1489.9];
    const reg2RefW = Math.max(1, reg2BR[0] - reg2TL[0]);
    const reg2RefH = Math.max(1, reg2BR[1] - reg2TL[1]);

    const measuredQuestions = [
        { dungA: [207.4, 1338.2], saiD: [265.9, 1436.5] },   // Câu 1
        { dungA: [322.8, 1338.2], saiD: [382.7, 1434.5] },   // Câu 2
        { dungA: [531.8, 1338.2], saiD: [590.0, 1434.5] },   // Câu 3
        { dungA: [646.4, 1336.6], saiD: [704.1, 1432.3] },   // Câu 4
        { dungA: [853.3, 1337.5], saiD: [911.8, 1433.2] },   // Câu 5
        { dungA: [969.5, 1336.8], saiD: [1024.9, 1431.8] },  // Câu 6
        { dungA: [1176.6, 1336.2], saiD: [1232.3, 1433.3] }, // Câu 7
        { dungA: [1291.9, 1337.6], saiD: [1350.7, 1434.0] }  // Câu 8
    ];

    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (cw / refW);
    const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (ch / totalRefH);

    const mapRefToStitched = (rx, ry) => ({
        x: rx * pxPerRefX,
        y: (ry + padTopRef) * pxPerRefY
    });

    const p2Pts = p2Corners || window.OMR_StitchedPartAnchors?.p2;
    const p2QuadPx = (Array.isArray(p2Pts) && p2Pts.length === 4)
        ? [p2Pts[0], p2Pts[1], p2Pts[3], p2Pts[2]]
        : [
            mapRefToStitched(reg2TL[0], reg2TL[1]),
            mapRefToStitched(reg2BR[0], reg2TL[1]),
            mapRefToStitched(reg2BR[0], reg2BR[1]),
            mapRefToStitched(reg2TL[0], reg2BR[1])
        ];

    const mapUvToP2Px = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(
            [[0, 0], [1, 0], [1, 1], [0, 1]],
            p2QuadPx.map(p => [p.x, p.y])
        )
        : (u, v) => ({
            x: (1 - u) * (1 - v) * p2QuadPx[0].x + u * (1 - v) * p2QuadPx[1].x + u * v * p2QuadPx[2].x + (1 - u) * v * p2QuadPx[3].x,
            y: (1 - u) * (1 - v) * p2QuadPx[0].y + u * (1 - v) * p2QuadPx[1].y + u * v * p2QuadPx[2].y + (1 - u) * v * p2QuadPx[3].y
        });

    const refToP2Px = (rx, ry) => mapUvToP2Px(
        (rx - reg2TL[0]) / reg2RefW,
        (ry - reg2TL[1]) / reg2RefH
    );

    const numSubs = 4;
    const labels = tpl.part2?.labels || ['Đ', 'S'];
    const subLabels = ['a', 'b', 'c', 'd'];
    const totalQuestions = measuredQuestions.length;

    const cells = [];
    let sample0 = null;
    let sample1 = null;

    for (let q = 0; q < totalQuestions; q++) {
        const mq = measuredQuestions[q];
        const [xDungRef, yARef] = mq.dungA;
        const [xSaiRef, yDRef] = mq.saiD;

        for (let sub = 0; sub < numSubs; sub++) {
            const vSub = numSubs > 1 ? sub / (numSubs - 1) : 0;
            const ry = yARef + vSub * (yDRef - yARef);

            const ptDung = refToP2Px(xDungRef, ry);
            const ptSai = refToP2Px(xSaiRef, ry);

            const cellDung = {
                q,
                sub,
                subLabel: subLabels[sub],
                choice: labels[0],
                colIdx: 0,
                refX: xDungRef,
                refY: ry,
                x: ptDung.x,
                y: ptDung.y
            };
            const cellSai = {
                q,
                sub,
                subLabel: subLabels[sub],
                choice: labels[1],
                colIdx: 1,
                refX: xSaiRef,
                refY: ry,
                x: ptSai.x,
                y: ptSai.y
            };

            cells.push(cellDung, cellSai);
            if (q === 0 && sub === 0) sample0 = cellDung;
            if (q === 0 && sub === 1) sample1 = cellDung;
        }
    }

    const stepSubPx = (sample0 && sample1)
        ? Math.hypot(sample1.x - sample0.x, sample1.y - sample0.y)
        : 18;

    // Giảm bán kính lại cho gọn bên trong ô
    const radiusPx = Math.max(5, stepSubPx * 0.45);

    ctx.save();
    ctx.strokeStyle = 'rgba(0, 180, 255, 0.85)';
    ctx.lineWidth = Math.max(1.4, Math.min(3, radiusPx * 0.14));
    for (let i = 0; i < cells.length; i++) {
        const pt = cells[i];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radiusPx, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();

    log(
        `⭕ Đã vẽ ${cells.length} ô xanh Phần 2 (${totalQuestions} câu × 4 ý × 2 cột, r=${radiusPx.toFixed(1)}px)`,
        '#00e5ff'
    );

    const p2GridInfo = {
        cells,
        radiusPx,
        stepSubPx,
        reg2Ref: [reg2TL, reg2BR],
        measuredQuestions
    };
    window.OMR_StitchedP2Grid = p2GridInfo;
    return p2GridInfo;
};

window.ham_26_5_ghep_doc_p2 = function (
    workPx = null,
    stitchedW = 0,
    stitchedH = 0,
    gridInfo = null,
    inLog = null,
    updateInput = true,
    soCauCanDoc = null
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_DOC_P2', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_DOC_P2] ${m}`, c);
        }
    };

    const imgEl = document.getElementById('omr_static_image');
    const w = stitchedW || window.OMR_RectifiedMeta?.width || imgEl?.naturalWidth || 0;
    const h = stitchedH || window.OMR_RectifiedMeta?.height || imgEl?.naturalHeight || 0;
    if (!w || !h) {
        log('⚠️ Không có kích thước ảnh ghép hợp lệ để đọc Phần 2.', '#ff9800');
        return { rawText: '', answers: [] };
    }

    let px = workPx;
    let tempCanvas = null;
    if (!px && imgEl && imgEl.naturalWidth && imgEl.naturalHeight) {
        tempCanvas = document.createElement('canvas');
        tempCanvas.width = imgEl.naturalWidth;
        tempCanvas.height = imgEl.naturalHeight;
        const tCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
        tCtx.drawImage(imgEl, 0, 0);
        px = tCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height).data;
    }

    if (!px) {
        log('⚠️ Không lấy được dữ liệu pixel của phiếu ghép để đọc Phần 2.', '#ff9800');
        return { rawText: '', answers: [] };
    }

    const activeGridInfo = gridInfo
        || window.OMR_StitchedP2Grid
        || (typeof window.ham_26_5_ghep_ve_o_tron_p2 === 'function'
            ? window.ham_26_5_ghep_ve_o_tron_p2(null, null, null, w, h, inLog, soCauCanDoc || 8)
            : null);

    const cells = activeGridInfo?.cells;
    if (!Array.isArray(cells) || cells.length === 0) {
        log('⚠️ Chưa có lưới ô tròn Phần 2 trên phiếu ghép.', '#ff9800');
        if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }
        return { rawText: '', answers: [] };
    }

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const darknessThresh = Number(penCfg.darknessThresh) || 0.13;
    const areaRatioThresh = Number(penCfg.areaRatioThresh) || 0.31;
    const scanR = Math.max(4, Math.round((activeGridInfo.radiusPx || 12) * 0.85));
    const ringR = Math.max(scanR + 3, Math.round((activeGridInfo.radiusPx || 12) * 1.35));

    const lumAt = (lx, ly) => {
        const cx = Math.max(0, Math.min(w - 1, Math.round(lx)));
        const cy = Math.max(0, Math.min(h - 1, Math.round(ly)));
        const idx = (cy * w + cx) * 4;
        return (px[idx] + px[idx + 1] + px[idx + 2]) / 3;
    };

    const doMucDoTo = (cx, cy) => {
        let sumRing = 0;
        let cntRing = 0;
        const innerLums = [];

        for (let dy = -ringR; dy <= ringR; dy += 2) {
            for (let dx = -ringR; dx <= ringR; dx += 2) {
                const d2 = dx * dx + dy * dy;
                if (d2 <= scanR * scanR) {
                    innerLums.push(lumAt(cx + dx, cy + dy));
                } else if (d2 <= ringR * ringR) {
                    sumRing += lumAt(cx + dx, cy + dy);
                    cntRing++;
                }
            }
        }

        const meanPaper = cntRing > 0 ? (sumRing / cntRing) : 240;
        const safePaper = Math.max(1, meanPaper);
        let darkCnt = 0;
        let sumDark = 0;

        for (let i = 0; i < innerLums.length; i++) {
            const v = innerLums[i];
            const d = meanPaper > v ? (meanPaper - v) / safePaper : 0;
            if (d >= darknessThresh) {
                darkCnt++;
                sumDark += d;
            }
        }

        const total = Math.max(1, innerLums.length);
        const areaRatio = darkCnt / total;
        const avgDarkness = darkCnt > 0 ? (sumDark / darkCnt) : 0;
        const isMarked = (areaRatio >= areaRatioThresh) && (avgDarkness >= darknessThresh * 0.85);

        return { areaRatio, avgDarkness, isMarked };
    };

    const byQuestion = new Map();
    for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        if (!byQuestion.has(c.q)) byQuestion.set(c.q, new Map());
        const qMap = byQuestion.get(c.q);
        if (!qMap.has(c.sub)) qMap.set(c.sub, []);
        qMap.get(c.sub).push(c);
    }

    const maxQ = soCauCanDoc
        ? Math.min(Number(soCauCanDoc), byQuestion.size)
        : byQuestion.size;

    const circledNums = ['❶', '❷', '❸', '❹', '❺', '❻', '❼', '❽'];
    const answers = [];
    const ketQua = [];

    for (let q = 0; q < maxQ; q++) {
        const qMap = byQuestion.get(q) || new Map();
        const subKeys = [...qMap.keys()].sort((a, b) => a - b);
        const subsOut = [];
        let cauStr = '';

        for (let s = 0; s < 4; s++) {
            const subIdx = subKeys[s] ?? s;
            const pair = qMap.get(subIdx) || [];
            const scoredPair = pair.map((cell) => ({
                ...cell,
                ...doMucDoTo(cell.x, cell.y)
            }));

            const dungCell = scoredPair.find(x => x.colIdx === 0) || scoredPair[0];
            const saiCell = scoredPair.find(x => x.colIdx === 1) || scoredPair[1];

            let status = '_';
            if (dungCell?.isMarked && saiCell?.isMarked) {
                status = Math.abs(dungCell.areaRatio - saiCell.areaRatio) < 0.05
                    ? '?'
                    : (dungCell.areaRatio > saiCell.areaRatio ? (dungCell.choice || 'Đ') : (saiCell.choice || 'S'));
            } else if (dungCell?.isMarked) {
                status = dungCell.choice || 'Đ';
            } else if (saiCell?.isMarked) {
                status = saiCell.choice || 'S';
            }

            cauStr += status;
            subsOut.push({
                sub: subIdx,
                subLabel: dungCell?.subLabel || String.fromCharCode(97 + s),
                chosen: status,
                dung: dungCell,
                sai: saiCell
            });
        }

        const prefix = circledNums[q] || `(${q + 1})`;
        const qText = `${prefix}${cauStr}`;
        answers.push({ q, code: cauStr, subs: subsOut, text: qText });
        ketQua.push(qText);
    }

    if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }

    const rawText = ketQua.join('     ');
    if (updateInput) {
        const p2Input = document.getElementById('kq_tho_p2');
        if (p2Input) p2Input.value = rawText;
    }

    log(`✅ Đọc xong Phần 2 (${maxQ} câu): ${rawText}`, '#00ffcc');

    const result = { rawText, answers };
    window.OMR_StitchedP2Result = result;
    return result;
};

window.ham_26_5_ghep_ve_o_tron_p3 = function (
    debugCtx = null,
    template = null,
    p3Corners = null,
    stitchedW = 0,
    stitchedH = 0,
    inLog = null,
    soCauCanVe = 6
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_O_P3', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_O_P3] ${m}`, c);
        }
    };

    const tpl = template
        || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    const ctx = debugCtx || document.getElementById('omr_canvas_debug')?.getContext('2d');
    if (!ctx || !tpl) return null;

    const cw = stitchedW || ctx.canvas?.width || window.OMR_RectifiedMeta?.width || 1552;
    const ch = stitchedH || ctx.canvas?.height || window.OMR_RectifiedMeta?.height || 2500;
    const refW = tpl.refWidth || 1552;
    const refH = tpl.refHeight || 2254;

    const reg3TL = [98.3, 1489.8];
    const reg3BR = [1454.7, 2050.9];
    const reg3RefW = Math.max(1, reg3BR[0] - reg3TL[0]);
    const reg3RefH = Math.max(1, reg3BR[1] - reg3TL[1]);

    // Mốc Câu 1 đã đúng: ký tự '-', cột đầu -> ký tự '9', cột cuối
    const q1FirstRef = [204.2, 1584.3];
    const q1LastRef = [306.7, 1983.6];

    // Giảm bước ngang giữa các câu từ 221.0 xuống 208.5 để không bị trôi dần sang phải
    const stepQRefX = 207.5;

    const questionBoxesRef = [
        [q1FirstRef, q1LastRef], // Câu 1
        null, // Câu 2
        null, // Câu 3
        null, // Câu 4
        null, // Câu 5
        null  // Câu 6
    ];

    const meta = window.OMR_RectifiedMeta || {};
    const marginCfg = window.OMR_MarginConfig || { topCm: 1.5, botCm: 1.5, sheetHeightCm: 26.5 };
    const padTopRef = typeof meta.padTopRef === 'number'
        ? meta.padTopRef
        : Math.round((Number(marginCfg.topCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const padBotRef = typeof meta.padBotRef === 'number'
        ? meta.padBotRef
        : Math.round((Number(marginCfg.botCm) || 0) * (refH / (Number(marginCfg.sheetHeightCm) || 26.5)));
    const totalRefH = Math.max(1, refH + padTopRef + padBotRef);

    const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (cw / refW);
    const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (ch / totalRefH);

    const mapRefToStitched = (rx, ry) => ({
        x: rx * pxPerRefX,
        y: (ry + padTopRef) * pxPerRefY
    });

    const p3Pts = p3Corners || window.OMR_StitchedPartAnchors?.p3;
    const p3QuadPx = (Array.isArray(p3Pts) && p3Pts.length === 4)
        ? [p3Pts[0], p3Pts[1], p3Pts[3], p3Pts[2]]
        : [
            mapRefToStitched(reg3TL[0], reg3TL[1]),
            mapRefToStitched(reg3BR[0], reg3TL[1]),
            mapRefToStitched(reg3BR[0], reg3BR[1]),
            mapRefToStitched(reg3TL[0], reg3BR[1])
        ];

    const mapUvToP3Px = typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function'
        ? window.ham_26_5c_tao_ham_anh_xa_homography(
            [[0, 0], [1, 0], [1, 1], [0, 1]],
            p3QuadPx.map(p => [p.x, p.y])
        )
        : (u, v) => ({
            x: (1 - u) * (1 - v) * p3QuadPx[0].x + u * (1 - v) * p3QuadPx[1].x + u * v * p3QuadPx[2].x + (1 - u) * v * p3QuadPx[3].x,
            y: (1 - u) * (1 - v) * p3QuadPx[0].y + u * (1 - v) * p3QuadPx[1].y + u * v * p3QuadPx[2].y + (1 - u) * v * p3QuadPx[3].y
        });

    const refToP3Px = (rx, ry) => mapUvToP3Px(
        (rx - reg3TL[0]) / reg3RefW,
        (ry - reg3TL[1]) / reg3RefH
    );

    const rowChars = tpl.part3?.chars || ['-', ',', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const numRows = rowChars.length;
    const numCols = tpl.part3?.cols || 4;
    const requestedCount = Number(soCauCanVe) || Number(window.OMR_CurrentTask?.cau_truc_diem?.p3_so_cau) || 6;
    const totalQuestions = Math.max(1, Math.min(questionBoxesRef.length, requestedCount));

    const cells = [];
    let sample0 = null;
    let sample1 = null;

    for (let q = 0; q < totalQuestions; q++) {
        const customBox = questionBoxesRef[q];
        const offsetX = q * stepQRefX;
        const firstRef = Array.isArray(customBox) && customBox[0]
            ? customBox[0]
            : [q1FirstRef[0] + offsetX, q1FirstRef[1]];
        const lastRef = Array.isArray(customBox) && customBox[1]
            ? customBox[1]
            : [q1LastRef[0] + offsetX, q1LastRef[1]];

        const [xStart, yStart] = firstRef;
        const [xEnd, yEnd] = lastRef;

        for (let r = 0; r < numRows; r++) {
            const vRow = numRows > 1 ? r / (numRows - 1) : 0;
            const ry = yStart + vRow * (yEnd - yStart);

            for (let c = 0; c < numCols; c++) {
                const uCol = numCols > 1 ? c / (numCols - 1) : 0;
                const rx = xStart + uCol * (xEnd - xStart);
                const ptPx = refToP3Px(rx, ry);

                const cell = {
                    q,
                    col: c,
                    row: r,
                    char: rowChars[r],
                    refX: rx,
                    refY: ry,
                    x: ptPx.x,
                    y: ptPx.y
                };
                cells.push(cell);

                if (q === 0 && c === 0 && r === 0) sample0 = cell;
                if (q === 0 && c === 0 && r === 1) sample1 = cell;
            }
        }
    }

    const stepRowPx = (sample0 && sample1)
        ? Math.hypot(sample1.x - sample0.x, sample1.y - sample0.y)
        : 16;

    // Giảm bán kính lại 1 chút cho vừa vặn bên trong ô
    const radiusPx = Math.max(4.5, stepRowPx * 0.41);

    ctx.save();
    ctx.strokeStyle = 'rgba(0, 180, 255, 0.85)';
    ctx.lineWidth = Math.max(1.4, Math.min(3, radiusPx * 0.14));
    for (let i = 0; i < cells.length; i++) {
        const pt = cells[i];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radiusPx, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();

    log(
        `⭕ Đã vẽ ${cells.length} ô xanh Phần 3 (${totalQuestions} câu, stepQ=${stepQRefX}px, r=${radiusPx.toFixed(1)}px)`,
        '#00e5ff'
    );

    const p3GridInfo = {
        cells,
        radiusPx,
        stepRowPx,
        stepQRefX,
        reg3Ref: [reg3TL, reg3BR],
        q1Ref: [q1FirstRef, q1LastRef]
    };
    window.OMR_StitchedP3Grid = p3GridInfo;
    return p3GridInfo;
};




window.ham_26_5_ghep_doc_p3 = function (
    workPx = null,
    stitchedW = 0,
    stitchedH = 0,
    template = null,
    p3Corners = null,
    debugCtx = null,
    inLog = null,
    soCauCanDoc = 6,
    updateInput = true
) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_DOC_P3', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_DOC_P3] ${m}`, c);
        }
    };

    const imgEl = document.getElementById('omr_static_image');
    const ctx = debugCtx || document.getElementById('omr_canvas_debug')?.getContext('2d');
    const w = Number(stitchedW) || window.OMR_RectifiedMeta?.width || ctx?.canvas?.width || imgEl?.naturalWidth || 0;
    const h = Number(stitchedH) || window.OMR_RectifiedMeta?.height || ctx?.canvas?.height || imgEl?.naturalHeight || 0;
    if (!w || !h) {
        log('⚠️ Không có kích thước ảnh ghép hợp lệ để đọc Phần 3.', '#ff9800');
        return { rawText: '', answers: [] };
    }

    let px = workPx;
    let tempCanvas = null;
    if (!px && imgEl && imgEl.naturalWidth && imgEl.naturalHeight) {
        tempCanvas = document.createElement('canvas');
        tempCanvas.width = imgEl.naturalWidth;
        tempCanvas.height = imgEl.naturalHeight;
        const tCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
        tCtx.drawImage(imgEl, 0, 0);
        px = tCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height).data;
    } else if (!px && ctx && ctx.canvas) {
        px = ctx.getImageData(0, 0, Math.min(w, ctx.canvas.width), Math.min(h, ctx.canvas.height)).data;
    }

    if (!px) {
        log('⚠️ Không lấy được dữ liệu pixel của phiếu ghép để đọc Phần 3.', '#ff9800');
        return { rawText: '', answers: [] };
    }

    const tpl = template
        || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
        || window.OMR_TEMPLATES?.bgd2025;
    const maxCau = Number(soCauCanDoc) || Number(window.OMR_CurrentTask?.cau_truc_diem?.p3_so_cau) || 6;

    const activeGridInfo = window.OMR_StitchedP3Grid
        || (typeof window.ham_26_5_ghep_ve_o_tron_p3 === 'function'
            ? window.ham_26_5_ghep_ve_o_tron_p3(ctx, tpl, p3Corners, w, h, inLog, maxCau)
            : null);

    const cells = activeGridInfo?.cells;
    if (!Array.isArray(cells) || cells.length === 0) {
        log('⚠️ Chưa có lưới ô tròn Phần 3 trên phiếu ghép.', '#ff9800');
        if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }
        return { rawText: '', answers: [] };
    }

    const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
    const baseDarkThresh = Number(penCfg.darknessThresh) || 0.13;

    const inkProfile = (typeof window.ham_26_5_tinh_ho_so_do_dam_hoc_sinh === 'function')
        ? window.ham_26_5_tinh_ho_so_do_dam_hoc_sinh()
        : (window.OMR_StudentInkProfile || null);

    const blend = (typeof window.ham_26_5_tinh_nguong_lai_p3 === 'function')
        ? window.ham_26_5_tinh_nguong_lai_p3(inkProfile)
        : null;

    const areaRatioThresh = blend ? blend.areaRatioThresh : (Number(penCfg.areaRatioThresh) || 0.31);
    const darknessThresh = blend ? blend.darknessThresh : baseDarkThresh;

    log(
        `🎯 [P3 LAI 7/3] nguồn=${blend?.source || 'manual'} | mẫu P1+P2=${inkProfile?.sampleCount || 0} → area>=${(areaRatioThresh * 100).toFixed(0)}%, dark>=${darknessThresh.toFixed(2)}`,
        '#38bdf8'
    );

    const radiusBase = activeGridInfo.radiusPx || 12;
    const scanR = Math.max(4, Math.round(radiusBase * 0.85));
    const ringR = Math.max(scanR + 3, Math.round(radiusBase * 1.35));

    const lumAt = (lx, ly) => {
        const cx = Math.max(0, Math.min(w - 1, Math.round(lx)));
        const cy = Math.max(0, Math.min(h - 1, Math.round(ly)));
        const idx = (cy * w + cx) * 4;
        return (px[idx] + px[idx + 1] + px[idx + 2]) / 3;
    };

    const doMucDoTo = (cx, cy) => {
        let sumRing = 0;
        let cntRing = 0;
        const innerLums = [];

        for (let dy = -ringR; dy <= ringR; dy += 2) {
            for (let dx = -ringR; dx <= ringR; dx += 2) {
                const d2 = dx * dx + dy * dy;
                if (d2 <= scanR * scanR) {
                    innerLums.push(lumAt(cx + dx, cy + dy));
                } else if (d2 <= ringR * ringR) {
                    sumRing += lumAt(cx + dx, cy + dy);
                    cntRing++;
                }
            }
        }

        const meanPaper = cntRing > 0 ? (sumRing / cntRing) : 240;
        const safePaper = Math.max(1, meanPaper);
        let darkCnt = 0;
        let sumDark = 0;

        for (let i = 0; i < innerLums.length; i++) {
            const v = innerLums[i];
            const d = meanPaper > v ? (meanPaper - v) / safePaper : 0;
            if (d >= baseDarkThresh) {
                darkCnt++;
                sumDark += d;
            }
        }

        const total = Math.max(1, innerLums.length);
        const areaRatio = darkCnt / total;
        const avgDarkness = darkCnt > 0 ? (sumDark / darkCnt) : 0;
        const isMarked = (areaRatio >= areaRatioThresh) && (avgDarkness >= darknessThresh);

        return { areaRatio, avgDarkness, isMarked };
    };

    const byQuestion = new Map();
    for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        if (!byQuestion.has(c.q)) byQuestion.set(c.q, new Map());
        const qMap = byQuestion.get(c.q);
        if (!qMap.has(c.col)) qMap.set(c.col, []);
        qMap.get(c.col).push(c);
    }

    const qKeys = [...byQuestion.keys()].sort((a, b) => a - b);
    const totalQ = Math.min(maxCau, qKeys.length);
    const circledNums = ['❶', '❷', '❸', '❹', '❺', '❻', '❼', '❽'];
    const answers = [];
    const ketQua = [];

    for (let idxQ = 0; idxQ < totalQ; idxQ++) {
        const qKey = qKeys[idxQ];
        const qMap = byQuestion.get(qKey) || new Map();
        const colKeys = [...qMap.keys()].sort((a, b) => a - b).slice(0, 4);
        const colsOut = [];
        let cauStr = '';

        for (let cPos = 0; cPos < colKeys.length; cPos++) {
            const colIdx = colKeys[cPos];
            const colCells = [...(qMap.get(colIdx) || [])].sort((a, b) => a.row - b.row);

            const marked = colCells
                .map((cell) => ({ ...cell, ...doMucDoTo(cell.x, cell.y) }))
                .filter((item) => item.isMarked)
                .sort((a, b) => (b.areaRatio - a.areaRatio) || (b.avgDarkness - a.avgDarkness));

            let chosenChar = '';
            if (marked.length >= 2 && Math.abs(marked[0].areaRatio - marked[1].areaRatio) < 0.05) {
                chosenChar = '?';
            } else if (marked.length >= 1) {
                chosenChar = marked[0].char || '';
            }

            cauStr += chosenChar;
            colsOut.push({ col: colIdx, colOrder: cPos + 1, chosen: chosenChar, markedCells: marked });
        }

        const finalCode = cauStr || '_';
        const prefix = circledNums[idxQ] || `(${idxQ + 1})`;
        const qText = `${prefix}${finalCode}`;
        answers.push({ q: qKey, code: finalCode, cols: colsOut, text: qText });
        ketQua.push(qText);
    }

    if (tempCanvas) { tempCanvas.width = 0; tempCanvas.height = 0; }

    const rawText = ketQua.join('     ');
    if (updateInput) {
        const p3Input = document.getElementById('kq_tho_p3');
        if (p3Input) p3Input.value = rawText;
    }

    log(`✅ Đọc xong Phần 3 (${totalQ} câu): ${rawText}`, '#00ffcc');

    const result = { rawText, answers, profile: inkProfile || null, blend: blend || null };
    window.OMR_StitchedP3Result = result;
    return result;
};






window.ham_26_5_ghep_cham_p1 = function (dGoc, cauTruc, debugCtx, lineW, fmtDiem) {
    const fmt = typeof fmtDiem === 'function'
        ? fmtDiem
        : (val) => (Math.round(val * 100) / 100).toString().replace('.', ',');
    const grid2ColStyle = 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 10px;';

    const soCau = Number(cauTruc?.p1_so_cau) || 0;
    if (!dGoc || soCau <= 0) {
        return { arrP1: [], diemP1: 0, soDungP1: 0, htmlP1: '' };
    }

    const daP1 = String(dGoc.dap_an_p1 || '').trim().toUpperCase();
    const diemMoiCau1 = Number(cauTruc?.p1_diem_moi_cau) || 0;
    const blP1 = (
        document.getElementById('kq_tho_p1')?.value ||
        window.OMR_StitchedP1Result?.rawText ||
        ''
    ).trim();

    const arrP1 = blP1
        ? blP1.split(/\s{2,}/).map(item => (item.split('.')[1] || '_').trim().toUpperCase())
        : [];

    const p1Cells = window.OMR_StitchedP1Grid?.cells || [];
    const rP1 = Math.max(6, Math.round((window.OMR_StitchedP1Grid?.radiusPx || 14) * 0.92));
    const lwP1 = Math.max(2, Math.round((lineW || 3) * 0.85));
    const mapPxDirect = (px, py) => ({ x: px, y: py });

    let diemP1 = 0;
    let soDungP1 = 0;
    let htmlP1 = `<div style="font-weight: 800; color: #212529; margin-bottom: 3px;">Phần 1:</div><div style="${grid2ColStyle}">`;

    for (let i = 0; i < soCau; i++) {
        const chon = arrP1[i] || '_';
        const dung = daP1.charAt(i) || '_';
        const hasMarked = chon.length === 1 && chon !== '_' && chon !== '?';
        const isRight = hasMarked && dung !== '_' && chon === dung;

        if (isRight) {
            diemP1 += diemMoiCau1;
            soDungP1++;
            htmlP1 += `<div style="color: #0d6efd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${i + 1}.${chon} (Đúng: ${fmt(diemMoiCau1)}đ)</div>`;
        } else {
            htmlP1 += `<div style="color: #e05353; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${i + 1}.${chon} (ĐA: ${i + 1}.${dung} --&gt; Sai)</div>`;
        }

        if (debugCtx && p1Cells.length > 0 && typeof window.ham_26_0_ve_o_doi_chieu === 'function') {
            const qCells = p1Cells.filter(c => c.q === i);
            if (hasMarked) {
                const chosenCell = qCells.find(c => String(c.choice || '').toUpperCase() === chon);
                if (chosenCell) {
                    window.ham_26_0_ve_o_doi_chieu(debugCtx, mapPxDirect, chosenCell.x, chosenCell.y, rP1, lwP1, isRight ? 'right' : 'wrong');
                }
            }
            if (!isRight && dung !== '_') {
                const keyCell = qCells.find(c => String(c.choice || '').toUpperCase() === dung);
                if (keyCell) {
                    window.ham_26_0_ve_o_doi_chieu(debugCtx, mapPxDirect, keyCell.x, keyCell.y, rP1, lwP1, 'wrong_key');
                }
            }
        }
    }

    htmlP1 += `</div>`;
    diemP1 = Math.round(diemP1 * 100) / 100;

    return { arrP1, diemP1, soDungP1, htmlP1 };
};



window.ham_26_5_ghep_cham_p2 = function (dGoc, cauTruc, debugCtx, lineW, fmtDiem) {
    const fmt = typeof fmtDiem === 'function'
        ? fmtDiem
        : (val) => (Math.round(val * 100) / 100).toString().replace('.', ',');
    const grid2ColStyle = 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 10px;';

    const soCau = Number(cauTruc?.p2_so_cau) || 0;
    if (!dGoc || soCau <= 0) {
        return { arrP2: [], diemP2: 0, htmlP2: '' };
    }

    const daP2 = Array.isArray(dGoc.dap_an_p2) ? dGoc.dap_an_p2 : [];
    const baremP2 = cauTruc?.p2_diem_muc_do || [0.1, 0.25, 0.5, 1.0];
    const blP2 = (
        document.getElementById('kq_tho_p2')?.value ||
        window.OMR_StitchedP2Result?.rawText ||
        ''
    ).trim();

    const arrP2 = blP2
        ? blP2.split(/\s{2,}|\|/).map(item => {
            let cleaned = item.trim().replace(/^[①②③④⑤⑥⑦⑧❶❷❸❹❺❻❼❽]\s*/, '');
            if (/^\d+\./.test(cleaned)) cleaned = cleaned.slice(cleaned.indexOf('.') + 1);
            return cleaned.trim() || '____';
        }).filter(Boolean)
        : [];

    const p2Cells = window.OMR_StitchedP2Grid?.cells || [];
    const rP2 = Math.max(6, Math.round((window.OMR_StitchedP2Grid?.radiusPx || 14) * 0.92));
    const lwP2 = Math.max(2, Math.round((lineW || 3) * 0.85));
    const mapPxDirect = (px, py) => ({ x: px, y: py });

    let diemP2 = 0;
    let htmlP2 = `<div style="font-weight: 800; color: #212529; margin-top: 6px; margin-bottom: 3px;">Phần 2:</div><div style="${grid2ColStyle}">`;

    for (let i = 0; i < soCau; i++) {
        const chon4Y = arrP2[i] || '____';
        const dung4Y = String(daP2[i] || '____');
        let soYRight = 0;

        for (let sub = 0; sub < 4; sub++) {
            const c = chon4Y.charAt(sub);
            const d = dung4Y.charAt(sub);
            const hasMarked = c === 'Đ' || c === 'S';
            const isSubRight = hasMarked && (d === 'Đ' || d === 'S') && c === d;
            if (isSubRight) soYRight++;

            if (debugCtx && p2Cells.length > 0 && typeof window.ham_26_0_ve_o_doi_chieu === 'function') {
                const subCells = p2Cells.filter(cell => cell.q === i && cell.sub === sub);
                if (hasMarked) {
                    const chosenCell = subCells.find(cell => cell.choice === c);
                    if (chosenCell) {
                        window.ham_26_0_ve_o_doi_chieu(debugCtx, mapPxDirect, chosenCell.x, chosenCell.y, rP2, lwP2, isSubRight ? 'right' : 'wrong');
                    }
                }
                if (!isSubRight && (d === 'Đ' || d === 'S')) {
                    const keyCell = subCells.find(cell => cell.choice === d);
                    if (keyCell) {
                        window.ham_26_0_ve_o_doi_chieu(debugCtx, mapPxDirect, keyCell.x, keyCell.y, rP2, lwP2, 'wrong_key');
                    }
                }
            }
        }

        const diemCau2 = (soYRight > 0 && soYRight <= 4) ? (baremP2[soYRight - 1] || 0) : 0;
        diemP2 += diemCau2;

        const mauDong = soYRight === 4 ? '#0d6efd' : '#e05353';
        htmlP2 += `<div style="color: ${mauDong}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${i + 1}&gt;${chon4Y} (ĐA: ${dung4Y} --&gt; ${soYRight}/4 ý: ${fmt(diemCau2)}đ)</div>`;
    }

    htmlP2 += `</div>`;
    diemP2 = Math.round(diemP2 * 100) / 100;

    return { arrP2, diemP2, htmlP2 };
};



window.ham_26_5_ghep_cham_p3 = function (dGoc, cauTruc, debugCtx, lineW, fmtDiem) {
    const fmt = typeof fmtDiem === 'function'
        ? fmtDiem
        : (val) => (Math.round(val * 100) / 100).toString().replace('.', ',');
    const grid2ColStyle = 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 10px;';

    const soCau = Number(cauTruc?.p3_so_cau) || 0;
    if (!dGoc || soCau <= 0) {
        return { arrP3: [], diemP3: 0, soDungP3: 0, htmlP3: '' };
    }

    const daP3 = Array.isArray(dGoc.dap_an_p3) ? dGoc.dap_an_p3 : [];
    const diemMoiCau3 = Number(cauTruc?.p3_diem_moi_cau) || 0;
    const blP3 = (
        document.getElementById('kq_tho_p3')?.value ||
        window.OMR_StitchedP3Result?.rawText ||
        ''
    ).trim();

    const arrP3 = blP3
        ? blP3.split(/\s{2,}|\|/).map(item => {
            let cleaned = item.trim().replace(/^[①②③④⑤⑥⑦⑧❶❷❸❹❺❻❼❽]\s*/, '');
            if (/^\d+\./.test(cleaned)) cleaned = cleaned.slice(cleaned.indexOf('.') + 1);
            return cleaned.replace(/\s/g, '').replace(/\./g, ',');
        }).filter(Boolean)
        : [];

    const p3Cells = window.OMR_StitchedP3Grid?.cells || [];
    const rP3 = Math.max(5, Math.round((window.OMR_StitchedP3Grid?.radiusPx || 12) * 0.92));
    const lwP3 = Math.max(2, Math.round((lineW || 3) * 0.85));
    const mapPxDirect = (px, py) => ({ x: px, y: py });

    const tachKyTuP3 = (str) => {
        if (!str || str === '_' || str === '?' || str.startsWith('ERR_')) return [];
        const tokens = [];
        for (let k = 0; k < str.length; k++) {
            const ch = str.charAt(k);
            if (ch === '-' || ch === ',' || /^[0-9]$/.test(ch)) {
                tokens.push({ col: tokens.length, char: ch });
            }
        }
        return tokens;
    };

    let diemP3 = 0;
    let soDungP3 = 0;
    let htmlP3 = `<div style="font-weight: 800; color: #212529; margin-top: 6px; margin-bottom: 3px;">Phần 3:</div><div style="${grid2ColStyle}">`;

    for (let i = 0; i < soCau; i++) {
        const chon = arrP3[i] || '_';
        const dung = String(daP3[i] || '').replace(/\s/g, '').replace(/\./g, ',');
        const hasMarked = chon !== '' && chon !== '_' && chon !== '?' && !chon.startsWith('ERR_');
        const isRight = hasMarked && dung !== '' && dung !== '_' && chon === dung;

        if (isRight) {
            diemP3 += diemMoiCau3;
            soDungP3++;
            htmlP3 += `<div style="color: #0d6efd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${i + 1}&gt; ${chon} (ĐA: ${dung} --> Đúng: ${fmt(diemMoiCau3)}đ)</div>`;
        } else {
            htmlP3 += `<div style="color: #e05353; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${i + 1}&gt; ${chon} (ĐA: ${dung || '_'} --&gt; Sai)</div>`;
        }

        if (debugCtx && p3Cells.length > 0 && typeof window.ham_26_0_ve_o_doi_chieu === 'function') {
            const qCells = p3Cells.filter(c => c.q === i);
            const chonTokens = tachKyTuP3(chon);
            const dungTokens = tachKyTuP3(dung);

            chonTokens.forEach((tk) => {
                const cell = qCells.find(c => c.col === tk.col && c.char === tk.char);
                const matchKey = dungTokens.some(dk => dk.col === tk.col && dk.char === tk.char);
                if (cell) {
                    window.ham_26_0_ve_o_doi_chieu(debugCtx, mapPxDirect, cell.x, cell.y, rP3, lwP3, matchKey ? 'right' : 'wrong');
                }
            });

            if (!isRight && dungTokens.length > 0) {
                dungTokens.forEach((dk) => {
                    const alreadyMarkedSame = chonTokens.some(tk => tk.col === dk.col && tk.char === dk.char);
                    if (!alreadyMarkedSame) {
                        const cell = qCells.find(c => c.col === dk.col && c.char === dk.char);
                        if (cell) {
                            window.ham_26_0_ve_o_doi_chieu(debugCtx, mapPxDirect, cell.x, cell.y, rP3, lwP3, 'wrong_key');
                        }
                    }
                });
            }
        }
    }

    htmlP3 += `</div>`;
    diemP3 = Math.round(diemP3 * 100) / 100;

    return { arrP3, diemP3, soDungP3, htmlP3 };
};


window.ham_26_5_ghep_tong_hop_cham = function (dGoc, cauTruc, kqP1, kqP2, kqP3, fmtDiem, inLog = null) {
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_CHAM_B4', m, c, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_CHAM_B4] ${m}`, c);
        }
    };

    const fmt2 = (val) => {
        const n = Math.round((Number(val) || 0) * 100) / 100;
        return Math.abs(n - 10) < 1e-9 ? '10' : n.toFixed(2).replace('.', ',');
    };
    const fmt = typeof fmtDiem === 'function' ? fmtDiem : fmt2;

    const r1 = kqP1 || { arrP1: [], diemP1: 0, soDungP1: 0, htmlP1: '' };
    const r2 = kqP2 || { arrP2: [], diemP2: 0, htmlP2: '' };
    const r3 = kqP3 || { arrP3: [], diemP3: 0, soDungP3: 0, htmlP3: '' };

    const soCauP1 = Number(cauTruc?.p1_so_cau) || 0;
    const soCauP2 = Number(cauTruc?.p2_so_cau) || 0;
    const soCauP3 = Number(cauTruc?.p3_so_cau) || 0;

    const diemP1 = Math.round((Number(r1.diemP1) || 0) * 100) / 100;
    const diemP2 = Math.round((Number(r2.diemP2) || 0) * 100) / 100;
    const diemP3 = Math.round((Number(r3.diemP3) || 0) * 100) / 100;
    const tongDiem = Math.round((diemP1 + diemP2 + diemP3) * 100) / 100;

    const strP1 = fmt2(diemP1);
    const strP2 = fmt2(diemP2);
    const strP3 = fmt2(diemP3);
    const strTong = fmt2(tongDiem);
    const tongStr = `Điểm: ${strTong}`;

    let htmlTong = `<div style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed #adb5bd; font-size: 14px; font-weight: 800; color: #111; display: flex; flex-wrap: wrap; gap: 4px 14px; align-items: center;">`;
    if (soCauP1 > 0) htmlTong += `<span>Phần 1: ${strP1} (${r1.soDungP1 || 0}/${soCauP1})</span>`;
    if (soCauP2 > 0) htmlTong += `<span>Phần 2: ${strP2}</span>`;
    if (soCauP3 > 0) htmlTong += `<span>Phần 3: ${strP3} (${r3.soDungP3 || 0}/${soCauP3})</span>`;
    htmlTong += `<span style="font-size: 16px; color: #198754;">${tongStr}</span></div>`;

    const chiTietEl = document.getElementById('kq_chi_tiet_cham');
    if (chiTietEl) {
        chiTietEl.innerHTML = `${r1.htmlP1 || ''}${r2.htmlP2 || ''}${r3.htmlP3 || ''}${htmlTong}`;
        chiTietEl.style.display = 'block';
    }

    const diemEl = document.getElementById('kq_tong_diem');
    if (diemEl) {
        diemEl.innerText = strTong;
    }

    const sbd = (document.getElementById('kq_sbd')?.value || '').trim();
    const maDe = (
        document.getElementById('kq_made')?.value ||
        dGoc?.ma_de ||
        window.OMR_StitchedMaDeResult?.code ||
        ''
    ).trim();

    if (typeof window.ham_26_10_4_cap_nhat_ket_qua_phieu_hien_tai === 'function') {
        window.ham_26_10_4_cap_nhat_ket_qua_phieu_hien_tai({
            sbd,
            maDe,
            arr_p1: r1.arrP1 || [],
            arr_p2: r2.arrP2 || [],
            arr_p3: r3.arrP3 || [],
            diemP1,
            diemP2,
            diemP3,
            tongDiem,
            soDungP1: r1.soDungP1 || 0,
            soDungP3: r3.soDungP3 || 0,
            chiTietText: chiTietEl?.innerText || ''
        });
    }

    const task = window.OMR_CurrentTask || {};
    const curItem = (Array.isArray(window.OMR_BatchItems) && window.OMR_BatchIndex >= 0)
        ? window.OMR_BatchItems[window.OMR_BatchIndex]
        : null;
    const infoHs = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
        ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbd)
        : { hoTen: '', lop: '' };

    // window.ham_26_gan_su_kien_luu_omr(document.getElementById('btn_luu_ket_qua'), {
    //     ma_nhiem_vu: task?.ma_nhiem_vu || task?.id,
    //     sbd,
    //     ma_de: maDe,
    //     lop: infoHs.lop || curItem?.lop || '',
    //     ho_ten: infoHs.hoTen || curItem?.hoTen || '',
    //     stt_quet: curItem?.stt_quet || null,
    //     tong_diem: tongDiem,
    //     diem_p1: diemP1,
    //     diem_p2: diemP2,
    //     diem_p3: diemP3,
    //     so_dung_p1: r1.soDungP1 || 0,
    //     so_dung_p3: r3.soDungP3 || 0,
    //     arr_p1: r1.arrP1 || [],
    //     arr_p2: r2.arrP2 || [],
    //     arr_p3: r3.arrP3 || [],
    //     chi_tiet_cham: chiTietEl?.innerText || ''
    // });

    const kqTongHop = { diemP1, diemP2, diemP3, tongDiem, tongStr, fmt };
    window.OMR_LastGhepTongCham = kqTongHop;
    log(`✅ Đã chấm phiếu ghép: ${tongStr}`, '#00ff00');
    return kqTongHop;
};




window.ham_26_5_ghep_ghi_chi_tiet_phieu = function (dGoc, cauTruc, kqP1, kqP2, kqP3, tongCham, fmtDiem, debugCtx = null, template = null, inLog = null) {
    const logBox = document.getElementById('omr_scan_logs');
    const logB = (msg, color = "#00e5ff") => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_CHI_TIET', msg, color, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_CHI_TIET] ${msg}`, color);
        } else if (logBox) {
            logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
            logBox.scrollTop = logBox.scrollHeight;
        }
    };

    try {
        const canvas = debugCtx?.canvas || document.getElementById('omr_canvas_debug');
        const ctx = debugCtx || (canvas ? canvas.getContext('2d') : null);
        if (!dGoc || !ctx || !canvas || !canvas.width || !canvas.height) return null;

        const fmt = typeof fmtDiem === 'function'
            ? fmtDiem
            : (val) => (Math.round(val * 100) / 100).toString().replace('.', ',');

        const tpl = template
            || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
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

        const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (canvas.width / refW);
        const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (canvas.height / totalRefH);

        const tdRefX0 = 93.2, tdRefX1 = 1457.3;
        const tdRefY0 = 132.2, tdRefY1 = 780.3;
        const tdPts = window.OMR_StitchedPartAnchors?.td;
        const hasTdAnchors = Array.isArray(tdPts) && tdPts.length === 4 && tdPts.every(p => p && typeof p.x === 'number' && typeof p.y === 'number');

        const mapPointGhep = (hasTdAnchors && typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function')
            ? window.ham_26_5c_tao_ham_anh_xa_homography(
                [
                    [tdRefX0, tdRefY0],
                    [tdRefX1, tdRefY0],
                    [tdRefX1, tdRefY1],
                    [tdRefX0, tdRefY1]
                ],
                [
                    [tdPts[0].x, tdPts[0].y],
                    [tdPts[1].x, tdPts[1].y],
                    [tdPts[3].x, tdPts[3].y],
                    [tdPts[2].x, tdPts[2].y]
                ]
            )
            : (rx, ry) => ({ x: rx * pxPerRefX, y: ry * pxPerRefY });

        const soCauP1 = Number(cauTruc?.p1_so_cau) || 0;
        const soCauP2 = Number(cauTruc?.p2_so_cau) || 0;
        const soCauP3 = Number(cauTruc?.p3_so_cau) || 0;
        const diem1 = Math.round((Number(kqP1?.diemP1) || 0) * 100) / 100;
        const diem2 = Math.round((Number(kqP2?.diemP2) || 0) * 100) / 100;
        const diem3 = Math.round((Number(kqP3?.diemP3) || 0) * 100) / 100;

        const groupsGhep = [];

        if (soCauP1 > 0) {
            const daP1 = String(dGoc.dap_an_p1 || '').trim().toUpperCase();
            const diemMoiCau1 = Number(cauTruc?.p1_diem_moi_cau) || 0;
            const arr1 = kqP1?.arrP1 || [];
            const items1 = [];
            for (let i = 0; i < soCauP1; i++) {
                const chon = arr1[i] || '_';
                const dung = daP1.charAt(i) || '_';
                const isRight = chon.length === 1 && chon !== '_' && chon !== '?' && dung !== '_' && chon === dung;
                items1.push(isRight
                    ? { text: `${i + 1}.${chon} (Đúng: ${fmt(diemMoiCau1)}đ)`, color: '#0d6efd' }
                    : { text: `${i + 1}.${chon} (ĐA: ${i + 1}.${dung} --> Sai)`, color: '#e05353' });
            }
            const subRows1 = [];
            for (let row = 0; row < 4; row++) {
                const start = row * 3;
                if (start >= items1.length) break;
                const chunk = items1.slice(start, start + 3);
                const segs = [];
                chunk.forEach((it, idx) => segs.push({ text: it.text + (idx < chunk.length - 1 ? '  |  ' : ''), color: it.color }));
                subRows1.push(segs);
            }
            groupsGhep.push({ headerText: `Phần 1: ${fmt(diem1)} (đúng ${kqP1?.soDungP1 || 0}/${soCauP1})`, subRows: subRows1 });
        }

        if (soCauP2 > 0) {
            const daP2 = Array.isArray(dGoc.dap_an_p2) ? dGoc.dap_an_p2 : [];
            const baremP2 = cauTruc?.p2_diem_muc_do || [0.1, 0.25, 0.5, 1.0];
            const arr2 = kqP2?.arrP2 || [];
            const items2 = [];
            for (let i = 0; i < soCauP2; i++) {
                const chon4Y = arr2[i] || '____';
                const dung4Y = String(daP2[i] || '____');
                let soYRight = 0;
                for (let sub = 0; sub < 4; sub++) {
                    if (chon4Y.charAt(sub) && dung4Y.charAt(sub) && chon4Y.charAt(sub) !== '_' && chon4Y.charAt(sub) === dung4Y.charAt(sub)) {
                        soYRight++;
                    }
                }
                const diemCau2 = (soYRight > 0 && soYRight <= 4) ? (baremP2[soYRight - 1] || 0) : 0;
                const mau = soYRight === 4 ? '#0d6efd' : '#e05353';
                items2.push({ text: `${i + 1}>${chon4Y} (ĐA: ${dung4Y} --> đúng ${soYRight}/4 ý: ${fmt(diemCau2)}đ)`, color: mau });
            }
            const subRows2 = [];
            for (let start = 0; start < items2.length; start += 2) {
                const chunk = items2.slice(start, start + 2);
                const segs = [];
                chunk.forEach((it, idx) => segs.push({ text: it.text + (idx < chunk.length - 1 ? '   |   ' : ''), color: it.color }));
                subRows2.push(segs);
            }
            groupsGhep.push({ headerText: `Phần 2:  ${fmt(diem2)}`, subRows: subRows2 });
        }

        if (soCauP3 > 0) {
            const daP3 = Array.isArray(dGoc.dap_an_p3) ? dGoc.dap_an_p3 : [];
            const diemMoiCau3 = Number(cauTruc?.p3_diem_moi_cau) || 0;
            const arr3 = kqP3?.arrP3 || [];
            const items3 = [];
            for (let i = 0; i < soCauP3; i++) {
                const chon = arr3[i] || '_';
                const dung = String(daP3[i] || '').replace(/\s/g, '').replace(/\./g, ',');
                const isRight = chon !== '' && chon !== '_' && chon !== 'ERR_2O' && chon !== 'ERR_COL' && dung !== '' && chon === dung;
                items3.push(isRight
                    ? { text: `${i + 1}> ${chon} (ĐA: ${dung} --> Đúng: ${fmt(diemMoiCau3)}đ)`, color: '#0d6efd' }
                    : { text: `${i + 1}> ${chon} (ĐA: ${dung || '_'} --> Sai)`, color: '#e05353' });
            }
            const subRows3 = [];
            for (let start = 0; start < items3.length; start += 3) {
                const chunk = items3.slice(start, start + 3);
                const segs = [];
                chunk.forEach((it, idx) => segs.push({ text: it.text + (idx < chunk.length - 1 ? '   |   ' : ''), color: it.color }));
                subRows3.push(segs);
            }
            groupsGhep.push({ headerText: `Phần 3: ${fmt(diem3)} (đúng ${kqP3?.soDungP3 || 0}/${soCauP3})`, subRows: subRows3 });
        }

        if (groupsGhep.length === 0) return null;

        const detTl = mapPointGhep(106.7, 179.8);
        const detTr = mapPointGhep(755.0, 179.8);
        const detBl = mapPointGhep(106.7, 488.3);

        const detX = Math.max(4, Math.min(detTl.x, detBl.x));
        const detY = Math.max(4, Math.min(detTl.y, detTr.y));
        const detW = Math.max(140, Math.hypot(detTr.x - detTl.x, detTr.y - detTl.y));
        const detH = Math.max(100, Math.hypot(detBl.x - detTl.x, detBl.y - detTl.y));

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
            for (const grp of groupsGhep) {
                if (grp.headerText) list.push(...wrapRow([{ text: grp.headerText, color: '#111827' }], headFont, hLH));
                if (Array.isArray(grp.subRows)) {
                    for (const sub of grp.subRows) list.push(...wrapRow(sub, rowFont, lH));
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
            } else break;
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
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.strokeStyle = 'rgba(13, 110, 253, 0.85)';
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

        logB(`✅ Đã vẽ ${drawn}/${allLines.length} dòng chi tiết lên phiếu ghép.`, "#00ff00");
        return groupsGhep;
    } catch (err) {
        logB(`❌ Lỗi ghi chi tiết phiếu ghép: ${err.message}`, "#ff4444");
        return null;
    }
};




window.ham_26_5_ghep_ghi_thong_so_quet = function (debugCtx = null, template = null, inLog = null) {
    const logBox = document.getElementById('omr_scan_logs');
    const logS = (msg, color = "#0284c7") => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_THONG_SO', msg, color, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_THONG_SO] ${msg}`, color);
        } else if (logBox) {
            logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
            logBox.scrollTop = logBox.scrollHeight;
        }
    };

    try {
        const canvas = debugCtx?.canvas || document.getElementById('omr_canvas_debug');
        const ctx = debugCtx || (canvas ? canvas.getContext('2d') : null);
        if (!ctx || !canvas || !canvas.width || !canvas.height) return null;

        const tpl = template
            || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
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

        const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (canvas.width / refW);
        const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (canvas.height / totalRefH);

        // Đồng bộ hệ quy chiếu TD giống hàm 26.5ghep_ghi_chi_tiet_phieu
        const tdRefX0 = 93.2, tdRefX1 = 1457.3;
        const tdRefY0 = 132.2, tdRefY1 = 780.3;
        const tdPts = window.OMR_StitchedPartAnchors?.td;
        const hasTdAnchors = Array.isArray(tdPts) && tdPts.length === 4
            && tdPts.every(p => p && typeof p.x === 'number' && typeof p.y === 'number');

        const mapPointGhep = (hasTdAnchors && typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function')
            ? window.ham_26_5c_tao_ham_anh_xa_homography(
                [
                    [tdRefX0, tdRefY0],
                    [tdRefX1, tdRefY0],
                    [tdRefX1, tdRefY1],
                    [tdRefX0, tdRefY1]
                ],
                [
                    [tdPts[0].x, tdPts[0].y],
                    [tdPts[1].x, tdPts[1].y],
                    [tdPts[3].x, tdPts[3].y],
                    [tdPts[2].x, tdPts[2].y]
                ]
            )
            : (rx, ry) => ({ x: rx * pxPerRefX, y: (ry + padTopRef) * pxPerRefY });

        // // 4 góc đo trên hệ 1552x2254: [TL, BL, BR, TR]
        // const pTL = mapPointGhep(107.1, 493.0);
        // const pBL = mapPointGhep(110.0, 587.3);
        // const pBR = mapPointGhep(419.3, 576.8);
        // const pTR = mapPointGhep(417.4, 491.2);

        // const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
        // const blendCfg = window.OMR_AdaptiveBlendConfig || { alpha: 0.80 };

        // const darkVal = Number(penCfg.darknessThresh ?? 0.13).toFixed(2);
        // const areaVal = Number(penCfg.areaRatioThresh ?? 0.31).toFixed(2);
        // const alphaVal = Number(blendCfg.alpha ?? 0.80).toFixed(2);

        // const lines = [
        //     { text: 'Thông số quét:', bold: true, color: '#0f172a' },
        //     { text: `Ngưỡng đậm: ${darkVal}`, bold: false, color: '#0369a1' },
        //     { text: `Diện tích đậm: ${areaVal}`, bold: false, color: '#15803d' },
        //     { text: `Cá nhân hóa: ${alphaVal}`, bold: false, color: '#b45309' }
        // ];

        // ctx.save();
        // ctx.beginPath();
        // ctx.moveTo(pTL.x, pTL.y);
        // ctx.lineTo(pTR.x, pTR.y);
        // ctx.lineTo(pBR.x, pBR.y);
        // ctx.lineTo(pBL.x, pBL.y);
        // ctx.closePath();
        // ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
        // ctx.fill();
        // ctx.lineWidth = 2;
        // ctx.strokeStyle = '#0284c7';
        // ctx.stroke();

        // // Tính khung chữ nhật nội tiếp an toàn theo tứ giác đã ánh xạ
        // const boxX = Math.max(pTL.x, pBL.x) + 8;
        // const boxY = Math.max(pTL.y, pTR.y) + 6;
        // const boxW = Math.max(40, Math.min(pTR.x, pBR.x) - boxX - 8);
        // const boxH = Math.max(32, Math.min(pBL.y, pBR.y) - boxY - 6);

        // const lineStep = boxH / lines.length;
        // const fontSize = Math.max(11, Math.min(20, Math.floor(lineStep * 0.72)));

        // ctx.textAlign = 'left';
        // ctx.textBaseline = 'middle';
        // lines.forEach((ln, idx) => {
        //     const yCenter = boxY + lineStep * (idx + 0.5);
        //     ctx.font = `${ln.bold ? '800' : '700'} ${fontSize}px "Segoe UI", Arial, sans-serif`;
        //     ctx.fillStyle = ln.color;
        //     ctx.fillText(ln.text, boxX, yCenter, boxW);
        // });
        // ctx.restore();
        // 👇 ĐẶT NGAY TẠI ĐÂY (rộng 50%, cao tăng 50% so với hiện tại = 75% chiều cao gốc)
        const x0 = 107.1;
        const y0 = 491.2;
        const wRef = (419.3 - 107.1) * 0.5;
        const hRef = ((587.3 - 491.2) * 0.5) * 1.5;
        const rectRef = [x0, y0, x0 + wRef, y0 + hRef];

        const pTL = mapPointGhep(rectRef[0], rectRef[1]);
        const pTR = mapPointGhep(rectRef[2], rectRef[1]);
        const pBR = mapPointGhep(rectRef[2], rectRef[3]);
        const pBL = mapPointGhep(rectRef[0], rectRef[3]);

        const penCfg = window.OMR_PenConfig || { darknessThresh: 0.13, areaRatioThresh: 0.31 };
        const blendCfg = window.OMR_AdaptiveBlendConfig || { alpha: 0.80 };

        const darkVal = Number(penCfg.darknessThresh ?? 0.13).toFixed(2);
        const areaVal = Number(penCfg.areaRatioThresh ?? 0.31).toFixed(2);
        const alphaVal = Number(blendCfg.alpha ?? 0.80).toFixed(2);

        const lines = [
            { text: 'Thông số quét:', bold: true, color: '#0f172a' },
            { text: `Ngưỡng đậm: ${darkVal}`, bold: false, color: '#0369a1' },
            { text: `Diện tích đậm: ${areaVal}`, bold: false, color: '#15803d' },
            { text: `Cá nhân hóa: ${alphaVal}`, bold: false, color: '#b45309' }
        ];

        const boxX = Math.min(pTL.x, pBL.x);
        const boxY = Math.min(pTL.y, pTR.y);
        const boxW = Math.max(24, Math.max(pTR.x, pBR.x) - boxX);
        const boxH = Math.max(24, Math.max(pBL.y, pBR.y) - boxY);

        ctx.save();
        ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.6;
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        const padX = Math.max(5, Math.round(boxW * 0.04));
        const padY = Math.max(3, Math.round(boxH * 0.06));
        const innerX = boxX + padX;
        const innerY = boxY + padY;
        const innerW = Math.max(16, boxW - padX * 2);
        const innerH = Math.max(18, boxH - padY * 2);

        const lineStep = innerH / lines.length;
        const fontSize = Math.max(12, Math.min(22, Math.floor(lineStep * 0.78)));

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        lines.forEach((ln, idx) => {
            const yCenter = innerY + lineStep * (idx + 0.5);
            ctx.font = `${ln.bold ? '800' : '700'} ${fontSize}px "Segoe UI", Arial, sans-serif`;
            ctx.fillStyle = ln.color;
            ctx.fillText(ln.text, innerX, yCenter, innerW);
        });
        ctx.restore();
        // 👇 ĐẶT ĐẾN ĐÂY

        const info = { darknessThresh: darkVal, areaRatioThresh: areaVal, alpha: alphaVal };
        window.OMR_LastScanParamsOverlay = info;
        logS(`✅ Đã ghi 4 dòng thông số quét (${darkVal} / ${areaVal} / ${alphaVal}).`, '#00ff00');
        return info;
    } catch (err) {
        logS(`❌ Lỗi ghi thông số quét: ${err.message}`, '#ff4444');
        return null;
    }
};


window.ham_26_5_ghep_ghi_diem_tong_phieu = function (kqP1, kqP2, kqP3, tongCham, fmtDiem, debugCtx = null, template = null, inLog = null) {
    const logBox = document.getElementById('omr_scan_logs');
    const logB = (msg, color = "#198754") => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log('GHEP_TONG_DIEM', msg, color, inLog);
        } else if (typeof inLog === 'function') {
            inLog(`[GHEP_TONG_DIEM] ${msg}`, color);
        } else if (logBox) {
            logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
            logBox.scrollTop = logBox.scrollHeight;
        }
    };

    try {
        const canvas = debugCtx?.canvas || document.getElementById('omr_canvas_debug');
        const ctx = debugCtx || (canvas ? canvas.getContext('2d') : null);
        if (!ctx || !canvas || !canvas.width || !canvas.height) return '';

        const fmt2 = (val) => {
            const n = Math.round((Number(val) || 0) * 100) / 100;
            return Math.abs(n - 10) < 1e-9 ? '10' : n.toFixed(2).replace('.', ',');
        };

        const diem1 = Math.round((Number(kqP1?.diemP1) || 0) * 100) / 100;
        const diem2 = Math.round((Number(kqP2?.diemP2) || 0) * 100) / 100;
        const diem3 = Math.round((Number(kqP3?.diemP3) || 0) * 100) / 100;
        const tongDiem = Math.round((Number(tongCham?.tongDiem ?? (diem1 + diem2 + diem3)) || 0) * 100) / 100;
        const diemText = fmt2(tongDiem);

        const tpl = template
            || window.OMR_TEMPLATES?.[window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025']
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

        const pxPerRefX = Number(meta.pxPerRefX) > 0 ? Number(meta.pxPerRefX) : (canvas.width / refW);
        const pxPerRefY = Number(meta.pxPerRefY) > 0 ? Number(meta.pxPerRefY) : (canvas.height / totalRefH);

        const tdRefX0 = 93.2, tdRefX1 = 1457.3;
        const tdRefY0 = 132.2, tdRefY1 = 780.3;
        const tdPts = window.OMR_StitchedPartAnchors?.td;
        const hasTdAnchors = Array.isArray(tdPts) && tdPts.length === 4 && tdPts.every(p => p && typeof p.x === 'number' && typeof p.y === 'number');

        const mapPointGhep = (hasTdAnchors && typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function')
            ? window.ham_26_5c_tao_ham_anh_xa_homography(
                [
                    [tdRefX0, tdRefY0],
                    [tdRefX1, tdRefY0],
                    [tdRefX1, tdRefY1],
                    [tdRefX0, tdRefY1]
                ],
                [
                    [tdPts[0].x, tdPts[0].y],
                    [tdPts[1].x, tdPts[1].y],
                    [tdPts[3].x, tdPts[3].y],
                    [tdPts[2].x, tdPts[2].y]
                ]
            )
            : (rx, ry) => ({ x: rx * pxPerRefX, y: ry * pxPerRefY });

        const scTl = mapPointGhep(772.4, 179.8);
        const scTr = mapPointGhep(1005.8, 179.8);
        const scBl = mapPointGhep(772.4, 488.3);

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
        ctx.fillText(String(diemText), scX + scW / 2, scY + scH * 0.62);
        ctx.restore();

        logB(`✅ Đã ghi tổng điểm [${diemText}] lên phiếu ghép.`, "#00ff00");
        return diemText;
    } catch (err) {
        logB(`❌ Lỗi ghi tổng điểm phiếu ghép: ${err.message}`, "#ff4444");
        return '';
    }
};


window.ham_26_5_chinh_xu_ly_phieu_ghep = function (imgElement) {
    const t0 = performance.now();
    window.OMR_ScanRunCount = (window.OMR_ScanRunCount || 0) + 1;
    const runId = window.OMR_ScanRunCount;

    const status = document.getElementById('omr_camera_status');
    const logBox = document.getElementById('omr_scan_logs');
    const targetImg = imgElement || document.getElementById('omr_static_image');

    const inLog = (msg, color = "#e2e8f0") => {
        if (!logBox) return;
        logBox.insertAdjacentHTML('beforeend', `<div style="color:${color}">${msg}</div>`);
        logBox.scrollTop = logBox.scrollHeight;
    };
    const log = (m, c) => {
        if (typeof window.ham_26_0_log === 'function') {
            window.ham_26_0_log(`CHINH_26.5#${runId}`, m, c, inLog);
        } else {
            inLog(`[CHINH_26.5#${runId}] ${m}`, c);
        }
    };

    const debugCanvas = document.getElementById('omr_canvas_debug');
    let workCanvas = null;

    try {
        const maMau = window.OMR_CurrentTask?.ma_mau_phieu || 'bgd2025';
        const template = window.OMR_TEMPLATES?.[maMau] || window.OMR_TEMPLATES?.bgd2025;
        if (!template) throw new Error(`Không tìm thấy template [${maMau}].`);

        const w = targetImg?.naturalWidth || 0;
        const h = targetImg?.naturalHeight || 0;
        if (!w || !h) throw new Error('Ảnh ghép chưa tải xong hoặc không có kích thước hợp lệ.');

        targetImg.style.display = 'block';
        if (status) {
            status.innerText = "🔎 Đang xử lý các bước trên phiếu ghép...";
            status.style.background = "#0284c7";
        }

        workCanvas = document.createElement('canvas');
        workCanvas.width = w;
        workCanvas.height = h;
        const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
        workCtx.drawImage(targetImg, 0, 0, w, h);
        const workPx = workCtx.getImageData(0, 0, w, h).data;

        let debugCtx = null;
        if (debugCanvas) {
            debugCanvas.width = w;
            debugCanvas.height = h;
            debugCanvas.style.display = 'block';
            debugCtx = debugCanvas.getContext('2d');
            debugCtx.clearRect(0, 0, w, h);
        }

        const lineW = Math.max(3, Math.round(Math.min(w, h) / 260));
        const integralData = typeof window.ham_26_5a_tinh_integral_image === 'function'
            ? window.ham_26_5a_tinh_integral_image(workPx, w, h)
            : null;

        // Bước 1: Bắt mốc & vẽ khung Tổng + các khung thành phần 1, 2, 3 trên phiếu ghép
        const b2 = typeof window.ham_26_5_ghep_1_bat_goc_va_ve_khung === 'function'
            ? window.ham_26_5_ghep_1_bat_goc_va_ve_khung(integralData, w, h, template, debugCtx, lineW, inLog)
            : null;

        // Bước 2: Vẽ khung Số báo danh trên phiếu ghép
        const b3 = typeof window.ham_26_5_ghep_ve_khung_sbd === 'function'
            ? window.ham_26_5_ghep_ve_khung_sbd(
                debugCtx,
                template,
                b2?.partAnchors?.td || window.OMR_StitchedPartAnchors?.td,
                w,
                h,
                lineW,
                inLog
            )
            : null;

        // Vẽ ô tròn số báo danh
        if (typeof window.ham_26_5_ghep_ve_o_tron_sbd === 'function') {
            window.ham_26_5_ghep_ve_o_tron_sbd(
                debugCtx,
                template,
                b2?.partAnchors?.td || window.OMR_StitchedPartAnchors?.td,
                w,
                h,
                inLog
            );
        }

        // Đọc SBD trên phiếu ghép
        let sbdDocDuoc = '';
        if (typeof window.ham_26_5_ghep_doc_sbd === 'function') {
            const kqSbd = window.ham_26_5_ghep_doc_sbd(
                workPx,
                w,
                h,
                window.OMR_StitchedSbdGrid || window.OMR_StitchedSBDGrid || null,
                inLog,
                true
            );
            sbdDocDuoc = kqSbd?.sbd || '';
        }
        if (!sbdDocDuoc) {
            sbdDocDuoc = (document.getElementById('kq_sbd')?.value || document.getElementById('sbd_tho')?.value || '').trim();
        }

        // Hiện tên & lớp thí sinh theo SBD
        if (typeof window.ham_26_hien_thi_hs_theo_sbd === 'function') {
            window.ham_26_hien_thi_hs_theo_sbd(sbdDocDuoc, inLog);
        }

        // 👇 ĐẶT NGAY TẠI ĐÂY: cắt vùng tên HS (670.5, 489.4) -> (1036.0, 574.7) từ phiếu ghép đang xử lý
        if (typeof window.ham_26_5m_cat_anh_ten_hoc_sinh === 'function') {
            const tdPts = b2?.partAnchors?.td || window.OMR_StitchedPartAnchors?.td;
            const rectAdapter = {
                canvas: workCanvas,
                width: w,
                height: h,
                mapPoint: (Array.isArray(tdPts) && tdPts.length === 4 && typeof window.ham_26_5c_tao_ham_anh_xa_homography === 'function')
                    ? window.ham_26_5c_tao_ham_anh_xa_homography(
                        [[93.2, 132.2], [1457.3, 132.2], [1457.3, 780.3], [93.2, 780.3]],
                        [[tdPts[0].x, tdPts[0].y], [tdPts[1].x, tdPts[1].y], [tdPts[3].x, tdPts[3].y], [tdPts[2].x, tdPts[2].y]]
                    )
                    : (rx, ry) => ({
                        x: rx * (w / (template.refWidth || 1552)),
                        y: ry * (h / (template.refHeight || 2254))
                    })
            };
            window.ham_26_5m_cat_anh_ten_hoc_sinh(rectAdapter, sbdDocDuoc);
        }
// 👇 ĐẶT ĐẾN ĐÂY


        // Bước 3: Vẽ khung Mã đề trên phiếu ghép
        if (typeof window.ham_26_5_ghep_ve_khung_made === 'function') {
            window.ham_26_5_ghep_ve_khung_made(
                debugCtx,
                template,
                b2?.partAnchors?.td || window.OMR_StitchedPartAnchors?.td,
                w,
                h,
                lineW,
                inLog
            );
        }

        // Vẽ ô tròn mã đề
        if (typeof window.ham_26_5_ghep_ve_o_tron_made === 'function') {
            window.ham_26_5_ghep_ve_o_tron_made(
                debugCtx,
                template,
                b2?.partAnchors?.td || window.OMR_StitchedPartAnchors?.td,
                w,
                h,
                inLog
            );
        }

        // Bước 4: Đọc Mã đề trên phiếu ghép
        if (typeof window.ham_26_5_ghep_doc_ma_de === 'function') {
            window.ham_26_5_ghep_doc_ma_de(
                workPx,
                w,
                h,
                window.OMR_StitchedMaDeGrid || null,
                inLog,
                true
            );
        }

        // Bước 5: Vẽ ô tròn xanh trên Phần 1 trên phiếu ghép
        if (typeof window.ham_26_5_ghep_ve_o_tron_p1 === 'function') {
            window.ham_26_5_ghep_ve_o_tron_p1(
                debugCtx,
                template,
                b2?.partAnchors?.p1 || window.OMR_StitchedPartAnchors?.p1,
                w,
                h,
                inLog
            );
        }

        // Bước 6: Đọc Phần 1 trên phiếu ghép
        const p1Res = typeof window.ham_26_5_ghep_doc_p1 === 'function'
            ? window.ham_26_5_ghep_doc_p1(
                workPx,
                w,
                h,
                window.OMR_StitchedP1Grid || null,
                inLog,
                true,
                window.OMR_CurrentTask?.cau_truc_diem?.p1_so_cau || 40
            )
            : window.OMR_StitchedP1Result;

        // Bước 7: Vẽ ô tròn xanh trên Phần 2 trên phiếu ghép
        if (typeof window.ham_26_5_ghep_ve_o_tron_p2 === 'function') {
            window.ham_26_5_ghep_ve_o_tron_p2(
                debugCtx,
                template,
                b2?.partAnchors?.p2 || window.OMR_StitchedPartAnchors?.p2,
                w,
                h,
                inLog,
                window.OMR_CurrentTask?.cau_truc_diem?.p2_so_cau || 8
            );
        }

        // Bước 8: Đọc Phần 2 trên phiếu ghép
        const p2Res = typeof window.ham_26_5_ghep_doc_p2 === 'function'
            ? window.ham_26_5_ghep_doc_p2(
                workPx,
                w,
                h,
                window.OMR_StitchedP2Grid || null,
                inLog,
                true,
                window.OMR_CurrentTask?.cau_truc_diem?.p2_so_cau || 8
            )
            : window.OMR_StitchedP2Result;

        // Bước 8b: Tính hồ sơ độ đậm cá nhân từ P1 + P2 & ngưỡng lai 7/3 cho P3
        let blendP3 = null;
        if (typeof window.ham_26_5_tinh_ho_so_do_dam_hoc_sinh === 'function') {
            const prof = window.ham_26_5_tinh_ho_so_do_dam_hoc_sinh(p1Res, p2Res);
            blendP3 = typeof window.ham_26_5_tinh_nguong_lai_p3 === 'function'
                ? window.ham_26_5_tinh_nguong_lai_p3(prof)
                : null;
        }

        const soCauP3 = Number(window.OMR_CurrentTask?.cau_truc_diem?.p3_so_cau)
            || Number(template?.part3?.baseXs?.length)
            || 6;

        // Bước 9: Vẽ ô tròn xanh trên Phần 3 trên phiếu ghép
        if (typeof window.ham_26_5_ghep_ve_o_tron_p3 === 'function') {
            window.ham_26_5_ghep_ve_o_tron_p3(
                debugCtx,
                template,
                b2?.partAnchors?.p3 || window.OMR_StitchedPartAnchors?.p3,
                w,
                h,
                inLog,
                soCauP3
            );
        }

        // Bước 10: Đọc Phần 3 trên phiếu ghép
        if (typeof window.ham_26_5_ghep_doc_p3 === 'function') {
            window.ham_26_5_ghep_doc_p3(
                workPx,
                w,
                h,
                template,
                b2?.partAnchors?.p3 || window.OMR_StitchedPartAnchors?.p3,
                debugCtx,
                inLog,
                soCauP3,
                true
            );
        }

        const taskCham = window.OMR_CurrentTask || {};
        const keysCham = window.OMR_CurrentKeys || [];
        const cauTrucCham = { ...(taskCham.cau_truc_diem || {}), p3_so_cau: soCauP3 };
        const maDeCham = (
            document.getElementById('kq_made')?.value ||
            window.OMR_StitchedMaDeResult?.code ||
            ''
        ).trim();
        const dGocCham = Array.isArray(keysCham)
            ? (keysCham.find(k => String(k.ma_de).trim() === maDeCham) || null)
            : null;

        if (dGocCham) {
            const fmtDiemCham = (val) => (Number(val) || 0).toFixed(2).replace('.', ',');

            // Bước 11: Chấm phần 1
            const kqP1 = typeof window.ham_26_5_ghep_cham_p1 === 'function'
                ? window.ham_26_5_ghep_cham_p1(dGocCham, cauTrucCham, debugCtx, lineW, fmtDiemCham)
                : { arrP1: [], diemP1: 0, soDungP1: 0, htmlP1: '' };

            // Bước 12: Chấm phần 2
            const kqP2 = typeof window.ham_26_5_ghep_cham_p2 === 'function'
                ? window.ham_26_5_ghep_cham_p2(dGocCham, cauTrucCham, debugCtx, lineW, fmtDiemCham)
                : { arrP2: [], diemP2: 0, htmlP2: '' };

            // Bước 13: Chấm phần 3
            const kqP3 = typeof window.ham_26_5_ghep_cham_p3 === 'function'
                ? window.ham_26_5_ghep_cham_p3(dGocCham, cauTrucCham, debugCtx, lineW, fmtDiemCham)
                : { arrP3: [], diemP3: 0, soDungP3: 0, htmlP3: '' };

            // Bước 14: Ghép kết quả chấm
            const tongCham = typeof window.ham_26_5_ghep_tong_hop_cham === 'function'
                ? window.ham_26_5_ghep_tong_hop_cham(dGocCham, cauTrucCham, kqP1, kqP2, kqP3, fmtDiemCham, inLog)
                : null;

            // Bước 15: Ghi chi tiết chấm lên phiếu ghép
            if (typeof window.ham_26_5_ghep_ghi_chi_tiet_phieu === 'function') {
                window.ham_26_5_ghep_ghi_chi_tiet_phieu(
                    dGocCham, cauTrucCham, kqP1, kqP2, kqP3, tongCham, fmtDiemCham, debugCtx, template, inLog
                );
            }

            // 👇 ĐẶT NGAY TẠI ĐÂY (Bước 16b)
            if (typeof window.ham_26_5_ghep_ghi_thong_so_quet === 'function') {
                window.ham_26_5_ghep_ghi_thong_so_quet(debugCtx, template, inLog);
            }
            // 👇 ĐẶT ĐẾN ĐÂY

            // Bước 16: Ghi điểm tổng lên phiếu ghép
            if (typeof window.ham_26_5_ghep_ghi_diem_tong_phieu === 'function') {
                window.ham_26_5_ghep_ghi_diem_tong_phieu(
                    kqP1, kqP2, kqP3, tongCham, fmtDiemCham, debugCtx, template, inLog
                );
            }
        }

        log(`✅ Hoàn tất điều phối trên phiếu ghép (${w}x${h} px | ${(performance.now() - t0).toFixed(1)} ms).`, '#00ff00');
        if (status) {
            status.innerText = `✅ Phiếu ghép (${w}x${h}px) — xong khung tổng, các phần & SBD`;
            status.style.background = "#198754";
        }
        return { b2, b3 };
    } catch (err) {
        log(`❌ LỖI PHIẾU GHÉP: ${err && err.message ? err.message : err}`, '#ff4444');
        if (status) {
            status.innerText = "🔴 Lỗi phiếu ghép: " + (err && err.message ? err.message : err);
            status.style.background = "#dc3545";
        }
        return null;
    } finally {
        if (workCanvas) { workCanvas.width = 0; workCanvas.height = 0; }
    }
};

window.OMR_SaveState = window.OMR_SaveState || {
    sttChuaKhop: 0,
    folderCache: new Map()
};

window.ham_26_11_0_uuid_hop_le = function (val) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(val || '').trim());
};

window.ham_26_11_1_tao_ten_phieu_drive = function ({ sbd, hoTen, stt = 1, matched = false, suffix = 'Goc', version = 1 }) {
    const clean = (str) => String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd').replace(/Đ/g, 'D')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');

    const tag = suffix === 'Cham' ? 'Cham' : 'Goc';
    const ver = version > 1 ? `-v${version}` : '';
    const stt3 = String(Math.max(1, Number(stt) || 1)).padStart(3, '0');
    const sbdClean = clean(sbd);
    const tenClean = clean(hoTen);

    if (!matched || !sbdClean || !tenClean) {
        return `KoSBD-KoHoTen-STT-${stt3}-${tag}${ver}.jpg`;
    }
    return `${sbdClean}-${tenClean}-${tag}${ver}.jpg`;
};

// window.ham_26_11_2_dam_bao_thu_muc_ocr = async function (maNhiemVu, tenNhiemVu = '') {
//     const key = String(maNhiemVu || '').trim();
//     if (window.OMR_SaveState.folderCache.has(key)) {
//         return window.OMR_SaveState.folderCache.get(key);
//     }

//     const cfg = window.CFG_HE_THONG || {};
//     if (!cfg.URL_APPS_SCRIPT_API_TONG_HOP) {
//         throw new Error('Thiếu URL_APPS_SCRIPT_API_TONG_HOP trong CFG_HE_THONG.');
//     }

//     const res = await fetch(cfg.URL_APPS_SCRIPT_API_TONG_HOP, {
//         method: 'POST',
//         body: JSON.stringify({
//             action: 'omr_ensure_folder',
//             rootFolderId: cfg.OMR_DRIVE_ROOT_FOLDER_ID || '1Xys30ytrbOXXsWGKNVJ8uapYyXzWeMrP',
//             maNhiemVu: key,
//             tenNhiemVu: String(tenNhiemVu || '').trim()
//         })
//     });
//     const json = await res.json();
//     if (json.status !== 'success' || !json.folderId) {
//         throw new Error(json.message || 'Không tạo được thư mục nhiệm vụ trong KHO_OCR_CHAM.');
//     }

//     window.OMR_SaveState.folderCache.set(key, json.folderId);
//     return json.folderId;
// };


// Định vị: thay toàn bộ hàm window.ham_26_11_2_dam_bao_thu_muc_ocr hiện có[cite: 1]
window.ham_26_11_2_dam_bao_thu_muc_ocr = async function (maNhiemVu, tenNhiemVu = '') {
    const key = String(maNhiemVu || '').trim();
    if (!key) throw new Error('Thiếu mã nhiệm vụ OMR để đảm bảo thư mục Drive.');

    window.OMR_SaveState = window.OMR_SaveState || { sttChuaKhop: 0, folderCache: new Map(), folderTreeCache: new Map() };
    window.OMR_SaveState.folderTreeCache = window.OMR_SaveState.folderTreeCache || new Map();

    // Nếu đã có đủ cây thư mục con (goc, cham, hs) thì dùng lại ngay
    const cachedTree = window.OMR_SaveState.folderTreeCache.get(key);
    if (cachedTree && cachedTree.root && cachedTree.goc && cachedTree.cham && cachedTree.hs) {
        window.OMR_SaveState.folderCache.set(key, cachedTree.root);
        return cachedTree.root;
    }

    const cfg = window.CFG_HE_THONG || {};
    if (!cfg.URL_APPS_SCRIPT_API_TONG_HOP) {
        throw new Error('Thiếu URL_APPS_SCRIPT_API_TONG_HOP trong CFG_HE_THONG.');
    }

    const res = await fetch(cfg.URL_APPS_SCRIPT_API_TONG_HOP, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
            action: 'omr_ensure_folder',
            rootFolderId: cfg.OMR_DRIVE_ROOT_FOLDER_ID || '1Xys30ytrbOXXsWGKNVJ8uapYyXzWeMrP',
            maNhiemVu: key,
            tenNhiemVu: String(tenNhiemVu || '').trim()
        })
    });

    const json = await res.json();
    if (json.status !== 'success' || !json.folderId) {
        throw new Error(json.message || 'Không tạo được thư mục nhiệm vụ trong KHO_OCR_CHAM.');
    }

    const folders = (json.folders && typeof json.folders === 'object')
        ? {
            root: json.folders.root || json.folderId,
            goc: json.folders.goc || json.folderId,
            cham: json.folders.cham || json.folderId,
            hs: json.folders.hs || json.folderId
        }
        : {
            root: json.folderId,
            goc: json.folderId,
            cham: json.folderId,
            hs: json.folderId
        };

    window.OMR_SaveState.folderTreeCache.set(key, folders);
    window.OMR_SaveState.folderCache.set(key, folders.root);
    return folders.root;
};

window.ham_26_11_2b_lay_thu_muc_con_omr = async function (maNhiemVu, tenNhiemVu = '', subKey = 'root') {
    const key = String(maNhiemVu || '').trim();
    const rootId = await window.ham_26_11_2_dam_bao_thu_muc_ocr(key, tenNhiemVu);
    const tree = window.OMR_SaveState?.folderTreeCache?.get(key);
    return (tree && tree[subKey]) || rootId;
};


window.ham_26_11_3_upload_anh_phieu_drive = async function (
    folderId,
    fileName,
    base64DataUrl,
    mimeType = 'image/jpeg',
    progressCtx = null
) {
    const gasUrl = String(window.CFG_HE_THONG?.URL_APPS_SCRIPT_API_TONG_HOP || '').trim();
    if (!gasUrl) {
        throw new Error('Thiếu CFG_HE_THONG.URL_APPS_SCRIPT_API_TONG_HOP');
    }

    const rawBase64 = String(base64DataUrl || '').includes(',')
        ? String(base64DataUrl).split(',')[1]
        : String(base64DataUrl || '');

    // // Khóa chống gọi trùng cùng 1 file trong lúc đang tải (tránh bị tải 2 lần)
    // window._omrUploadInFlight = window._omrUploadInFlight || new Map();
    // const lockKey = `${folderId || ''}::${fileName}`;
    // if (window._omrUploadInFlight.has(lockKey)) {
    //     return await window._omrUploadInFlight.get(lockKey);
    // }
    // 👇 SỬA lockKey: gắn thêm role/nhãn đích (nếu có) để phân biệt thư mục OMR vs thư mục HS
    window._omrUploadInFlight = window._omrUploadInFlight || new Map();
    const uploadScope = String(progressCtx?.uploadScope || progressCtx?.fileLabel || 'default').trim();
    const lockKey = `${folderId || ''}::${uploadScope}::${fileName}`;
    if (window._omrUploadInFlight.has(lockKey)) {
        return await window._omrUploadInFlight.get(lockKey);
    }



    const btn = progressCtx?.btn || document.getElementById('btn_luu_ket_qua');
    const fileLabel = progressCtx?.fileLabel || fileName;
    const approxBytes = Math.max(1024, Math.round((rawBase64.length * 3) / 4));

    const runPromise = (async () => {
        if (btn && typeof window.ham_26_12_reset_nut_progress_bar === 'function') {
            window.ham_26_12_reset_nut_progress_bar(btn, false);
        }

        let simLoaded = approxBytes * 0.08;
        const capNhatProg = (loaded) => {
            if (!btn || typeof window.ham_26_12_cap_nhat_nut_progress_bar !== 'function') return;
            // 👇 ĐẶT NGAY TẠI ĐÂY
            const _items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
            const _hsTotal = Math.max(1, Number(progressCtx?.hsTotal) || _items.length || 1);
            const _hsIndex = Math.min(_hsTotal, Math.max(1, Number(progressCtx?.hsIndex) || ((window.OMR_BatchIndex ?? 0) + 1)));
            // 👇 ĐẶT ĐẾN ĐÂY

            window.ham_26_12_cap_nhat_nut_progress_bar(btn, {
                loadedBytes: loaded,
                totalBytes: approxBytes,
                hsIndex: progressCtx?._hsIndex ?? 1,
                hsTotal: progressCtx?._hsTotal ?? 1,
                fileIndex: progressCtx?.fileIndex ?? 1,
                fileTotal: progressCtx?.fileTotal ?? 1,
                fileLabel
            });
        };

        capNhatProg(simLoaded);
        // const simTimer = setInterval(() => {
        //     simLoaded = Math.min(approxBytes * 0.92, simLoaded + approxBytes * 0.08);
        //     capNhatProg(simLoaded);
        // }, 220);

        // 👇 ĐẶT NGAY TẠI ĐÂY
        const _uploadStartMs = Date.now();
        const simTimer = setInterval(() => {
            const elapsedSec = (Date.now() - _uploadStartMs) / 1000;
            const timeFactor = Math.min(0.92, 0.08 + elapsedSec * 0.06);
            simLoaded = Math.max(simLoaded, approxBytes * timeFactor);
            simLoaded = Math.min(approxBytes * 0.92, simLoaded + approxBytes * 0.08);
            capNhatProg(simLoaded);
        }, 220);
        // 👇 ĐẶT ĐẾN ĐÂY


        if (btn) btn._omrProgTimer = simTimer;

        // const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        // const timeoutId = controller ? setTimeout(() => controller.abort(), 90000) : null;

        // try {
        //     const res = await fetch(gasUrl, {
        //         method: 'POST',
        //         headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        //         body: JSON.stringify({
        //             action: 'omr_upload_phieu',
        //             folderId,
        //             fileName,
        //             mimeType,
        //             base64Data: rawBase64,
        //             overwrite: true
        //         }),
        //         signal: controller?.signal
        //     });

        //     const text = await res.text();
        //     capNhatProg(approxBytes);

        //     if (!res.ok) {
        //         throw new Error(`HTTP ${res.status} khi upload ${fileName}: ${text.slice(0, 140)}`);
        //     }

        //     let result;
        //     try {
        //         result = JSON.parse(text);
        //     } catch (_) {
        //         throw new Error(`Phản hồi Drive không phải JSON: ${text.slice(0, 140)}`);
        //     }

        //     if (result.status !== 'success') {
        //         throw new Error(result.message || `Upload thất bại: ${fileName}`);
        //     }

        //     return {
        //         url: result.url || '',
        //         fileName,
        //         version: 1
        //     };
        // } catch (err) {
        //     if (err?.name === 'AbortError') {
        //         throw new Error(`Timeout 90s khi upload ${fileName}`);
        //     }
        //     throw err;
        // } finally {
        //     if (timeoutId) clearTimeout(timeoutId);
        //     clearInterval(simTimer);
        //     if (btn) btn._omrProgTimer = null;
        // }
        const maxAttempts = 3;
        let lastErr = null;
        let result = null;
        let text = '';

        try {
            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
                const timeoutId = controller ? setTimeout(() => controller.abort(), 90000) : null;

                try {
                    // const res = await fetch(gasUrl, {
                    //     method: 'POST',
                    //     headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    //     body: JSON.stringify({
                    //         action: 'omr_upload_phieu',
                    //         folderId,
                    //         fileName,
                    //         mimeType,
                    //         base64Data: rawBase64,
                    //         overwrite: true
                    //     }),
                    //     signal: controller?.signal
                    // });

                    const res = await fetch(gasUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                        body: JSON.stringify({
                            action: 'omr_upload_phieu',
                            folderId,
                            fileName,
                            mimeType,
                            base64Data: rawBase64,
                            overwrite: true
                        }),
                        signal: controller?.signal
                    });



                    text = await res.text();

                    if (!res.ok) {
                        const httpErr = new Error(`HTTP ${res.status} khi upload ${fileName}: ${text.slice(0, 140)}`);
                        httpErr.retryable = res.status === 429 || res.status >= 500;
                        throw httpErr;
                    }

                    let parsed;
                    try {
                        parsed = JSON.parse(text);
                    } catch (_) {
                        const parseErr = new Error(`Phản hồi Drive không phải JSON: ${text.slice(0, 140)}`);
                        parseErr.retryable = true;
                        throw parseErr;
                    }

                    if (parsed.status !== 'success') {
                        const bizErr = new Error(parsed.message || `Upload thất bại: ${fileName}`);
                        bizErr.retryable = /timeout|quota|lock|busy|internal|service/i.test(String(parsed.message || ''));
                        throw bizErr;
                    }

                    result = parsed;
                    lastErr = null;
                    break;
                } catch (err) {
                    const isAbort = err?.name === 'AbortError';
                    const normErr = isAbort
                        ? Object.assign(new Error(`Timeout 90s khi upload ${fileName}`), { retryable: true })
                        : err;
                    if (normErr.retryable === undefined) {
                        // Lỗi mạng/CORS/Failed to fetch thường không có status HTTP
                        normErr.retryable = /fetch|network|failed to fetch|load failed/i.test(String(normErr?.message || ''));
                    }

                    lastErr = normErr;
                    if (attempt < maxAttempts && normErr.retryable) {
                        if (typeof window.ham_26_12_ghi_log_luu_csdl === 'function') {
                            window.ham_26_12_ghi_log_luu_csdl(
                                `↻ Thử lại upload ${fileName} (lần ${attempt + 1}/${maxAttempts}): ${normErr.message}`,
                                '#facc15'
                            );
                        }
                        await new Promise(r => setTimeout(r, 700 * attempt));
                        continue;
                    }
                    throw normErr;
                } finally {
                    if (timeoutId) clearTimeout(timeoutId);
                }
            }

            if (lastErr) throw lastErr;

            capNhatProg(approxBytes);
            return {
                url: result?.url || '',
                fileName,
                version: 1
            };
        } finally {
            clearInterval(simTimer);
            if (btn) btn._omrProgTimer = null;
        }

    })();

    window._omrUploadInFlight.set(lockKey, runPromise);
    try {
        return await runPromise;
    } finally {
        window._omrUploadInFlight.delete(lockKey);
    }
};






// window.ham_26_11_4_luu_bai_cham_omr = async function (record) {
//     const task = window.OMR_CurrentTask || {};
//     const maNvUuid = record.ma_nhiem_vu || task.ma_nhiem_vu || task.id;
//     if (!window.ham_26_11_0_uuid_hop_le(maNvUuid)) {
//         throw new Error('ma_nhiem_vu phải là UUID hợp lệ khớp bảng omr_nhiem_vu.');
//     }

//     const sbdClean = String(record.sbd ?? '').trim();
//     const lookup = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
//         ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbdClean)
//         : { uid: '', hoTen: '', lop: '', matched: false };

//     const hoTen = String(
//         lookup.hoTen ||
//         record.ho_ten ||
//         document.getElementById('kq_ten_hs_sbd')?.innerText ||
//         ''
//     ).trim();
//     const lop = String(lookup.lop || record.lop || '').trim();
//     const hasUuid = Boolean(lookup.uid && window.ham_26_11_0_uuid_hop_le(lookup.uid));
//     const uidHs = hasUuid ? lookup.uid : null;
//     const hasInfo = Boolean(
//         sbdClean &&
//         !/[?!]/.test(sbdClean) &&
//         hoTen &&
//         !/^Chưa có trong DS/i.test(hoTen) &&
//         hoTen !== '---'
//     );
//     const matched = hasUuid;

//     // 1. Kiểm tra & đảm bảo đúng nhiệm vụ TN tương ứng với nhiệm vụ OMR này
//     const maNvLienKet = await window.ham_26_12_kiem_tra_va_lay_nv_tn_tuong_ung(
//         { ...task, ma_nhiem_vu: maNvUuid },
//         window.OMR_CurrentKeys || []
//     );
//     task.ma_nhiem_vu_tn = maNvLienKet;

//     // 2. Upload ảnh gốc & ảnh chấm lên Drive
//     const sttQuet = record.stt_quet || (++window.OMR_SaveState.sttChuaKhop);
//     const folderId = record.drive_folder_id || await window.ham_26_11_2_dam_bao_thu_muc_ocr(maNvUuid, task.ten_nhiem_vu || '');

//     const tenGoc = window.ham_26_11_1_tao_ten_phieu_drive({
//         sbd: sbdClean, hoTen, stt: sttQuet, matched: hasInfo, suffix: 'Goc'
//     });
//     const tenCham = window.ham_26_11_1_tao_ten_phieu_drive({
//         sbd: sbdClean, hoTen, stt: sttQuet, matched: hasInfo, suffix: 'Cham'
//     });

//     const progBtn = record._progressBtn || document.getElementById('btn_luu_ket_qua');
//     const progPrefix = record._progressPrefix || '';
//     const hsMatch = progPrefix.match(/^(\d+)\s*\/\s*(\d+)$/);




//     // 👇 ĐẶT NGAY TẠI ĐÂY
//     const _batchLen = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems.length : 0;
//     const hsTotal = record._hsTotal ?? (hsMatch ? Number(hsMatch[2]) : Math.max(1, _batchLen || 1));
//     const hsIndex = record._hsIndex ?? (hsMatch ? Number(hsMatch[1]) : Math.min(hsTotal, Math.max(1, Number(record.stt_quet) || 1)));
//     // 👇 ĐẶT ĐẾN ĐÂY



//     const hasGoc = Boolean(record.anh_goc_base64);
//     const hasCham = Boolean(record.anh_cham_base64);
//     const fileTotal = (hasGoc ? 1 : 0) + (hasCham ? 1 : 0);
//     let curFileIdx = 0;

//     let upGoc = { url: record.anh_goc_path || '', fileName: tenGoc, version: 1 };
//     let upCham = { url: record.anh_cham_path || '', fileName: tenCham, version: 1 };

//     if (hasGoc) {
//         curFileIdx++;
//         upGoc = await window.ham_26_11_3_upload_anh_phieu_drive(
//             folderId, tenGoc, record.anh_goc_base64, 'image/jpeg',
//             { btn: progBtn, prefix: progPrefix, hsIndex, hsTotal, fileIndex: curFileIdx, fileTotal: Math.max(1, fileTotal), fileLabel: 'gốc' }
//         );
//     }
//     if (hasCham) {
//         curFileIdx++;
//         upCham = await window.ham_26_11_3_upload_anh_phieu_drive(
//             folderId, tenCham, record.anh_cham_base64, 'image/jpeg',
//             { btn: progBtn, prefix: progPrefix, hsIndex, hsTotal, fileIndex: curFileIdx, fileTotal: Math.max(1, fileTotal), fileLabel: 'chấm' }
//         );
//     }

//     // 3. Lưu bản ghi vào omr_bai_cham
//     const version = Math.max(upGoc.version || 1, upCham.version || 1);
//     const payload = {
//         ma_nhiem_vu: maNvUuid,
//         uid_hoc_sinh: uidHs,
//         sbd: sbdClean || null,
//         ma_de: record.ma_de || null,
//         lop: lop || null,
//         stt_quet: sttQuet,
//         tong_diem: Number(record.tong_diem ?? 0),
//         diem_p1: Number(record.diem_p1 ?? 0),
//         diem_p2: Number(record.diem_p2 ?? 0),
//         diem_p3: Number(record.diem_p3 ?? 0),
//         so_dung_p1: Number(record.so_dung_p1 ?? 0),
//         so_dung_p3: Number(record.so_dung_p3 ?? 0),
//         arr_p1: record.arr_p1 || [],
//         arr_p2: record.arr_p2 || [],
//         arr_p3: record.arr_p3 || [],
//         chi_tiet_cham: record.chi_tiet_cham || null,
//         trang_thai_khop: hasInfo ? 'da_khop' : 'chua_khop',
//         nguon_cham: record.nguon_cham || 'quet_omr',
//         version,
//         la_ban_chinh: true,
//         drive_folder_id: folderId,
//         anh_goc_path: upGoc.url,
//         anh_cham_path: upCham.url,
//         ten_file_goc: upGoc.fileName,
//         ten_file_cham: upCham.fileName,
//         file_goc_ten: record.file_goc_ten || upGoc.fileName,
//         nguoi_cham_uid: window.ham_26_11_0_uuid_hop_le(AppState?.user?.uid) ? AppState.user.uid : null
//     };


//     // vài dòng code định vị đang có của hàm
//     if (matched) {
//         // 👇 ĐẶT NGAY TẠI ĐÂY
//         const { error: errDemote } = await _supabase
//             .from('omr_bai_cham')
//             .update({ la_ban_chinh: false })
//             .eq('ma_nhiem_vu', maNvUuid)
//             .eq('uid_hoc_sinh', uidHs)
//             .eq('la_ban_chinh', true);
//         if (errDemote) throw errDemote;
//     }

//     let { data: savedRows, error: errSave } = await _supabase
//         .from('omr_bai_cham')
//         .insert([payload])
//         .select('*');

//     let saved = Array.isArray(savedRows) ? (savedRows[0] || null) : savedRows;

//     if (errSave && (errSave.code === '23505' || /uq_omr_bai_cham_ban_chinh/i.test(errSave.message || ''))) {
//         const nextVersion = Math.max(2, (Number(payload.version) || 1) + 1);
//         const { data: updatedRows, error: errUp } = await _supabase
//             .from('omr_bai_cham')
//             .update({ ...payload, version: nextVersion, la_ban_chinh: true })
//             .eq('ma_nhiem_vu', maNvUuid)
//             .eq('uid_hoc_sinh', uidHs)
//             .eq('la_ban_chinh', true)
//             .select('*');

//         if (!errUp && Array.isArray(updatedRows) && updatedRows.length > 0) {
//             saved = updatedRows[0];
//             errSave = null;
//         }
//     }
//     if (errSave) throw errSave;
//     if (!saved) {
//         const { data: fallbackRows } = await _supabase
//             .from('omr_bai_cham')
//             .select('*')
//             .eq('ma_nhiem_vu', maNvUuid)
//             .eq('uid_hoc_sinh', uidHs)
//             .order('created_at', { ascending: false })
//             .limit(1);
//         saved = fallbackRows?.[0] || { ...payload };
//     }

//     // 👇 ĐẶT ĐẾN ĐÂY
//     // đồng bộ sang ket_qua_trac_nghiem...



//     // 4. Nạp thông tin chấm vào bảng kết quả nhiệm vụ TN tương ứng
//     if (matched && maNvLienKet) {
//         const { data: existingKq, error: errFindKq } = await _supabase
//             .from('ket_qua_trac_nghiem')
//             .select('id')
//             .eq('uid_hoc_sinh', uidHs)
//             .eq('ma_nhiem_vu', maNvLienKet)
//             .maybeSingle();
//         if (errFindKq) throw errFindKq;

//         const soCauDungOmr = (payload.so_dung_p1 || 0) + (payload.so_dung_p3 || 0);
//         const kqPayload = {
//             uid_hoc_sinh: uidHs,
//             ma_nhiem_vu: maNvLienKet,
//             tong_diem: payload.tong_diem,
//             trang_thai_lam_bai: 'da_nop',
//             trang_thai_cham: 1,
//             thoi_gian_lam_bai: 'Quét OMR',
//             thoi_gian_nop: new Date().toISOString(),
//             chi_tiet_lam_bai: [
//                 {
//                     _omr_meta: true,
//                     nguon: 'omr',
//                     ma_omr: maNvUuid,
//                     ma_de: payload.ma_de || '',
//                     sbd: payload.sbd || '',
//                     so_cau_dung: soCauDungOmr,
//                     diem_p1: payload.diem_p1,
//                     diem_p2: payload.diem_p2,
//                     diem_p3: payload.diem_p3,
//                     arr_p1: payload.arr_p1,
//                     arr_p2: payload.arr_p2,
//                     arr_p3: payload.arr_p3,
//                     anh_goc_path: payload.anh_goc_path || '',
//                     anh_cham_path: payload.anh_cham_path || '',
//                     chi_tiet_text: payload.chi_tiet_cham || ''
//                 }
//             ]
//         };

//         // 👇 THAY KHỐI .maybeSingle() + if/else CŨ BẰNG ĐOẠN NÀY
//         const { data: oldRows, error: errFindKq } = await _supabase
//             .from('ket_qua_trac_nghiem')
//             .select('id')
//             .eq('uid_hoc_sinh', uidHs)
//             .eq('ma_nhiem_vu', maNvLienKet)
//             .order('thoi_gian_nop', { ascending: false });
//         if (errFindKq) throw errFindKq;

//         if (Array.isArray(oldRows) && oldRows.length > 0) {
//             const targetId = oldRows[0].id;
//             const { error: errUpKq } = await _supabase
//                 .from('ket_qua_trac_nghiem')
//                 .update(kqPayload)
//                 .eq('id', targetId);
//             if (errUpKq) throw errUpKq;

//             // Dọn bản ghi trùng dư thừa (nếu có >= 2 dòng) để lần sau không bị kẹt nữa
//             const extraIds = oldRows.slice(1).map(r => r.id).filter(Boolean);
//             if (extraIds.length > 0) {
//                 const { error: errDelDup } = await _supabase
//                     .from('ket_qua_trac_nghiem')
//                     .delete()
//                     .in('id', extraIds);
//                 if (errDelDup) throw errDelDup;
//             }
//         } else {
//             const { error: errInsKq } = await _supabase
//                 .from('ket_qua_trac_nghiem')
//                 .insert([kqPayload]);
//             if (errInsKq) throw errInsKq;
//         }
//         // 👇 ĐẾN ĐÂY

//         // Cập nhật số lượt nộp / mốc đồng bộ OMR trên nhiệm vụ TN
//         const { count: soBaiDaNop } = await _supabase
//             .from('ket_qua_trac_nghiem')
//             .select('id', { count: 'exact', head: true })
//             .eq('ma_nhiem_vu', maNvLienKet);

//         await _supabase
//             .from('nhiem_vu_trac_nghiem')
//             .update({
//                 so_luot_lam_bai: Number(soBaiDaNop) || 1,
//                 metadata: {
//                     ...(task.metadata || {}),
//                     ma_omr: maNvUuid,
//                     omr_synced_at: new Date().toISOString()
//                 }
//             })
//             .eq('ma_nhiem_vu', maNvLienKet);
//     }

//     if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
//         window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(task);
//     }

//     return saved;
// };



// window.ham_26_11_4_luu_bai_cham_omr = async function (record) {
//     const task = window.OMR_CurrentTask || {};
//     const maNvUuid = record.ma_nhiem_vu || task.ma_nhiem_vu || task.id;
//     if (!window.ham_26_11_0_uuid_hop_le(maNvUuid)) {
//         throw new Error('ma_nhiem_vu phải là UUID hợp lệ khớp bảng omr_nhiem_vu.');
//     }

//     const sbdClean = String(record.sbd ?? '').trim();
//     const lookup = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
//         ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbdClean)
//         : { uid: '', hoTen: '', lop: '', matched: false };

//     const hoTen = String(
//         lookup.hoTen ||
//         record.ho_ten ||
//         document.getElementById('kq_ten_hs_sbd')?.innerText ||
//         ''
//     ).trim();
//     const lop = String(lookup.lop || record.lop || '').trim();
//     const hasUuid = Boolean(lookup.uid && window.ham_26_11_0_uuid_hop_le(lookup.uid));
//     const uidHs = hasUuid ? lookup.uid : null;
//     const hasInfo = Boolean(
//         sbdClean &&
//         !/[?!]/.test(sbdClean) &&
//         hoTen &&
//         !/^Chưa có trong DS/i.test(hoTen) &&
//         hoTen !== '---'
//     );
//     const matched = hasUuid;

//     // 1. Kiểm tra & đảm bảo đúng nhiệm vụ TN tương ứng với nhiệm vụ OMR này
//     const maNvLienKet = await window.ham_26_12_kiem_tra_va_lay_nv_tn_tuong_ung(
//         { ...task, ma_nhiem_vu: maNvUuid },
//         window.OMR_CurrentKeys || []
//     );
//     task.ma_nhiem_vu_tn = maNvLienKet;

//     // 2. Upload ảnh gốc & ảnh chấm lên Drive
//     const sttQuet = record.stt_quet || (++window.OMR_SaveState.sttChuaKhop);
//     const folderId = record.drive_folder_id || await window.ham_26_11_2_dam_bao_thu_muc_ocr(maNvUuid, task.ten_nhiem_vu || '');

//     const tenGoc = window.ham_26_11_1_tao_ten_phieu_drive({
//         sbd: sbdClean, hoTen, stt: sttQuet, matched: hasInfo, suffix: 'Goc'
//     });
//     const tenCham = window.ham_26_11_1_tao_ten_phieu_drive({
//         sbd: sbdClean, hoTen, stt: sttQuet, matched: hasInfo, suffix: 'Cham'
//     });

//     const progBtn = record._progressBtn || document.getElementById('btn_luu_ket_qua');
//     const progPrefix = record._progressPrefix || '';
//     const hsMatch = progPrefix.match(/^(\d+)\s*\/\s*(\d+)$/);

//     const _batchLen = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems.length : 0;
//     const hsTotal = record._hsTotal ?? (hsMatch ? Number(hsMatch[2]) : Math.max(1, _batchLen || 1));
//     const hsIndex = record._hsIndex ?? (hsMatch ? Number(hsMatch[1]) : Math.min(hsTotal, Math.max(1, Number(record.stt_quet) || 1)));

//     const hasGoc = Boolean(record.anh_goc_base64);
//     const hasCham = Boolean(record.anh_cham_base64);
//     const fileTotal = (hasGoc ? 1 : 0) + (hasCham ? 1 : 0);
//     let curFileIdx = 0;

//     let upGoc = { url: record.anh_goc_path || '', fileName: tenGoc, version: 1 };
//     let upCham = { url: record.anh_cham_path || '', fileName: tenCham, version: 1 };

//     if (hasGoc) {
//         curFileIdx++;
//         upGoc = await window.ham_26_11_3_upload_anh_phieu_drive(
//             folderId, tenGoc, record.anh_goc_base64, 'image/jpeg',
//             { btn: progBtn, prefix: progPrefix, hsIndex, hsTotal, fileIndex: curFileIdx, fileTotal: Math.max(1, fileTotal), fileLabel: 'gốc' }
//         );
//     }
//     if (hasCham) {
//         curFileIdx++;
//         upCham = await window.ham_26_11_3_upload_anh_phieu_drive(
//             folderId, tenCham, record.anh_cham_base64, 'image/jpeg',
//             { btn: progBtn, prefix: progPrefix, hsIndex, hsTotal, fileIndex: curFileIdx, fileTotal: Math.max(1, fileTotal), fileLabel: 'chấm' }
//         );
//     }

//     // 3. Lưu bản ghi vào omr_bai_cham
//     const version = Math.max(upGoc.version || 1, upCham.version || 1);
//     const payload = {
//         ma_nhiem_vu: maNvUuid,
//         uid_hoc_sinh: uidHs,
//         sbd: sbdClean || null,
//         ma_de: record.ma_de || null,
//         lop: lop || null,
//         stt_quet: sttQuet,
//         tong_diem: Number(record.tong_diem ?? 0),
//         diem_p1: Number(record.diem_p1 ?? 0),
//         diem_p2: Number(record.diem_p2 ?? 0),
//         diem_p3: Number(record.diem_p3 ?? 0),
//         so_dung_p1: Number(record.so_dung_p1 ?? 0),
//         so_dung_p3: Number(record.so_dung_p3 ?? 0),
//         arr_p1: record.arr_p1 || [],
//         arr_p2: record.arr_p2 || [],
//         arr_p3: record.arr_p3 || [],
//         chi_tiet_cham: record.chi_tiet_cham || null,
//         trang_thai_khop: hasInfo ? 'da_khop' : 'chua_khop',
//         nguon_cham: record.nguon_cham || 'quet_omr',
//         version,
//         la_ban_chinh: true,
//         drive_folder_id: folderId,
//         anh_goc_path: upGoc.url,
//         anh_cham_path: upCham.url,
//         ten_file_goc: upGoc.fileName,
//         ten_file_cham: upCham.fileName,
//         file_goc_ten: record.file_goc_ten || upGoc.fileName,
//         nguoi_cham_uid: window.ham_26_11_0_uuid_hop_le(AppState?.user?.uid) ? AppState.user.uid : null
//     };

//     if (matched) {
//         const { error: errDemote } = await _supabase
//             .from('omr_bai_cham')
//             .update({ la_ban_chinh: false })
//             .eq('ma_nhiem_vu', maNvUuid)
//             .eq('uid_hoc_sinh', uidHs)
//             .eq('la_ban_chinh', true);
//         if (errDemote) throw errDemote;
//     }

//     let { data: savedRows, error: errSave } = await _supabase
//         .from('omr_bai_cham')
//         .insert([payload])
//         .select('*');

//     let saved = Array.isArray(savedRows) ? (savedRows[0] || null) : savedRows;

//     if (errSave && (errSave.code === '23505' || /uq_omr_bai_cham_ban_chinh/i.test(errSave.message || ''))) {
//         const nextVersion = Math.max(2, (Number(payload.version) || 1) + 1);
//         const { data: updatedRows, error: errUp } = await _supabase
//             .from('omr_bai_cham')
//             .update({ ...payload, version: nextVersion, la_ban_chinh: true })
//             .eq('ma_nhiem_vu', maNvUuid)
//             .eq('uid_hoc_sinh', uidHs)
//             .eq('la_ban_chinh', true)
//             .select('*');

//         if (!errUp && Array.isArray(updatedRows) && updatedRows.length > 0) {
//             saved = updatedRows[0];
//             errSave = null;
//         }
//     }
//     if (errSave) throw errSave;
//     if (!saved) {
//         const { data: fallbackRows } = await _supabase
//             .from('omr_bai_cham')
//             .select('*')
//             .eq('ma_nhiem_vu', maNvUuid)
//             .eq('uid_hoc_sinh', uidHs)
//             .order('created_at', { ascending: false })
//             .limit(1);
//         saved = fallbackRows?.[0] || { ...payload };
//     }

//     // 4. Nạp thông tin chấm vào bảng kết quả nhiệm vụ TN tương ứng (ghi đè lên bản ghi đã có)
//     if (matched && maNvLienKet) {
//         const soCauDungOmr = (payload.so_dung_p1 || 0) + (payload.so_dung_p3 || 0);
//         const kqPayload = {
//             uid_hoc_sinh: uidHs,
//             ma_nhiem_vu: maNvLienKet,
//             tong_diem: payload.tong_diem,
//             trang_thai_lam_bai: 'da_nop',
//             trang_thai_cham: 1,
//             thoi_gian_lam_bai: 'Quét OMR',
//             thoi_gian_nop: new Date().toISOString(),
//             chi_tiet_lam_bai: [
//                 {
//                     _omr_meta: true,
//                     nguon: 'omr',
//                     ma_omr: maNvUuid,
//                     ma_de: payload.ma_de || '',
//                     sbd: payload.sbd || '',
//                     so_cau_dung: soCauDungOmr,
//                     diem_p1: payload.diem_p1,
//                     diem_p2: payload.diem_p2,
//                     diem_p3: payload.diem_p3,
//                     arr_p1: payload.arr_p1,
//                     arr_p2: payload.arr_p2,
//                     arr_p3: payload.arr_p3,
//                     anh_goc_path: payload.anh_goc_path || '',
//                     anh_cham_path: payload.anh_cham_path || '',
//                     chi_tiet_text: payload.chi_tiet_cham || ''
//                 }
//             ]
//         };

//         const { data: oldRows, error: errFindKq } = await _supabase
//             .from('ket_qua_trac_nghiem')
//             .select('id')
//             .eq('uid_hoc_sinh', uidHs)
//             .eq('ma_nhiem_vu', maNvLienKet)
//             .order('thoi_gian_nop', { ascending: false });
//         if (errFindKq) throw errFindKq;

//         if (Array.isArray(oldRows) && oldRows.length > 0) {
//             const targetId = oldRows[0].id;
//             const { error: errUpKq } = await _supabase
//                 .from('ket_qua_trac_nghiem')
//                 .update(kqPayload)
//                 .eq('id', targetId);
//             if (errUpKq) throw errUpKq;

//             // Dọn bản ghi trùng dư thừa (nếu có >= 2 dòng) để lần sau không bị kẹt nữa
//             const extraIds = oldRows.slice(1).map(r => r.id).filter(Boolean);
//             if (extraIds.length > 0) {
//                 const { error: errDelDup } = await _supabase
//                     .from('ket_qua_trac_nghiem')
//                     .delete()
//                     .in('id', extraIds);
//                 if (errDelDup) throw errDelDup;
//             }
//         } else {
//             const { error: errInsKq } = await _supabase
//                 .from('ket_qua_trac_nghiem')
//                 .insert([kqPayload]);
//             if (errInsKq) throw errInsKq;
//         }

//         // Cập nhật số lượt nộp / mốc đồng bộ OMR trên nhiệm vụ TN
//         const { count: soBaiDaNop } = await _supabase
//             .from('ket_qua_trac_nghiem')
//             .select('id', { count: 'exact', head: true })
//             .eq('ma_nhiem_vu', maNvLienKet);

//         await _supabase
//             .from('nhiem_vu_trac_nghiem')
//             .update({
//                 so_luot_lam_bai: Number(soBaiDaNop) || 1,
//                 metadata: {
//                     ...(task.metadata || {}),
//                     ma_omr: maNvUuid,
//                     omr_synced_at: new Date().toISOString()
//                 }
//             })
//             .eq('ma_nhiem_vu', maNvLienKet);
//     }

//     if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
//         window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(task);
//     }

//     return saved;
// };



// Định vị: thay toàn bộ hàm window.ham_26_11_4_luu_bai_cham_omr trong KHOI-26b-QuetOMR.js
window.ham_26_11_4_luu_bai_cham_omr = async function (record) {
    const task = window.OMR_CurrentTask || {};
    const maNvUuid = record.ma_nhiem_vu || task.ma_nhiem_vu || task.id;
    if (!window.ham_26_11_0_uuid_hop_le(maNvUuid)) {
        throw new Error('ma_nhiem_vu phải là UUID hợp lệ khớp bảng omr_nhiem_vu.');
    }

    const sbdClean = String(record.sbd ?? '').trim();
    const lookup = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
        ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbdClean)
        : { uid: '', hoTen: '', lop: '', matched: false };

    const hoTen = String(
        lookup.hoTen ||
        record.ho_ten ||
        document.getElementById('kq_ten_hs_sbd')?.innerText ||
        ''
    ).trim();
    const lop = String(lookup.lop || record.lop || '').trim();
    const hasUuid = Boolean(lookup.uid && window.ham_26_11_0_uuid_hop_le(lookup.uid));
    const uidHs = hasUuid ? lookup.uid : null;
    const hasInfo = Boolean(
        sbdClean &&
        !/[?!]/.test(sbdClean) &&
        hoTen &&
        !/^Chưa có trong DS/i.test(hoTen) &&
        hoTen !== '---'
    );
    const matched = hasUuid;

    // 1. Kiểm tra & đảm bảo đúng nhiệm vụ TN tương ứng với nhiệm vụ OMR này
    const maNvLienKet = await window.ham_26_12_kiem_tra_va_lay_nv_tn_tuong_ung(
        { ...task, ma_nhiem_vu: maNvUuid },
        window.OMR_CurrentKeys || []
    );
    task.ma_nhiem_vu_tn = maNvLienKet;

    // 2. Đảm bảo cây 3 thư mục con & upload ảnh gốc / ảnh chấm lên Drive
    const sttQuet = record.stt_quet || (++window.OMR_SaveState.sttChuaKhop);
    const rootFolderId = record.drive_folder_id
        || await window.ham_26_11_2_dam_bao_thu_muc_ocr(maNvUuid, task.ten_nhiem_vu || '');
    const tree = window.OMR_SaveState?.folderTreeCache?.get(String(maNvUuid).trim()) || {};
    const folderGocId = tree.goc || rootFolderId;
    const folderChamId = tree.cham || rootFolderId;
    const folderHsId = tree.hs || rootFolderId;

    const tenGoc = window.ham_26_11_1_tao_ten_phieu_drive({
        sbd: sbdClean, hoTen, stt: sttQuet, matched: hasInfo, suffix: 'Goc'
    });
    const tenCham = window.ham_26_11_1_tao_ten_phieu_drive({
        sbd: sbdClean, hoTen, stt: sttQuet, matched: hasInfo, suffix: 'Cham'
    });

    const progBtn = record._progressBtn || document.getElementById('btn_luu_ket_qua');
    const progPrefix = record._progressPrefix || '';
    const hsMatch = progPrefix.match(/^(\d+)\s*\/\s*(\d+)$/);

    const _batchLen = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems.length : 0;
    const hsTotal = record._hsTotal ?? (hsMatch ? Number(hsMatch[2]) : Math.max(1, _batchLen || 1));
    const hsIndex = record._hsIndex ?? (hsMatch ? Number(hsMatch[1]) : Math.min(hsTotal, Math.max(1, Number(record.stt_quet) || 1)));

    const hasGoc = Boolean(record.anh_goc_base64);
    const hasCham = Boolean(record.anh_cham_base64);
    const fileTotal = (hasGoc ? 1 : 0) + (hasCham ? 1 : 0);
    let curFileIdx = 0;

    let upGoc = { url: record.anh_goc_path || '', fileName: tenGoc, version: 1 };
    let upCham = { url: record.anh_cham_path || '', fileName: tenCham, version: 1 };

    if (hasGoc) {
        curFileIdx++;
        upGoc = await window.ham_26_11_3_upload_anh_phieu_drive(
            folderGocId, tenGoc, record.anh_goc_base64, 'image/jpeg',
            {
                btn: progBtn, prefix: progPrefix, hsIndex, hsTotal,
                fileIndex: curFileIdx, fileTotal: Math.max(1, fileTotal),
                fileLabel: 'gốc', uploadScope: 'omr-goc'
            }
        );
    }
    if (hasCham) {
        curFileIdx++;
        upCham = await window.ham_26_11_3_upload_anh_phieu_drive(
            folderChamId, tenCham, record.anh_cham_base64, 'image/jpeg',
            {
                btn: progBtn, prefix: progPrefix, hsIndex, hsTotal,
                fileIndex: curFileIdx, fileTotal: Math.max(1, fileTotal),
                fileLabel: 'chấm', uploadScope: 'omr-cham'
            }
        );
    }

    // Kho xem của HS (phẳng trong LƯU CSDL-HỌC SINH): chỉ ghi đè khi GV cho phép xem
    const choPhepHsXemNgay = Boolean(record.cho_phep_hs_xem);
    let upGocHsUrl = record.anh_goc_hs_path || '';
    let upChamHsUrl = record.anh_cham_hs_path || '';

    if (matched && choPhepHsXemNgay) {
        if (hasGoc) {
            const upHsGoc = await window.ham_26_11_3_upload_anh_phieu_drive(
                folderHsId, tenGoc, record.anh_goc_base64, 'image/jpeg',
                {
                    btn: progBtn, prefix: progPrefix, hsIndex, hsTotal,
                    fileIndex: curFileIdx, fileTotal: Math.max(1, fileTotal),
                    fileLabel: 'HS-gốc', uploadScope: 'hs-goc'
                }
            );
            upGocHsUrl = upHsGoc?.url || upGocHsUrl;
        }
        if (hasCham) {
            const upHsCham = await window.ham_26_11_3_upload_anh_phieu_drive(
                folderHsId, tenCham, record.anh_cham_base64, 'image/jpeg',
                {
                    btn: progBtn, prefix: progPrefix, hsIndex, hsTotal,
                    fileIndex: curFileIdx, fileTotal: Math.max(1, fileTotal),
                    fileLabel: 'HS-chấm', uploadScope: 'hs-cham'
                }
            );
            upChamHsUrl = upHsCham?.url || upChamHsUrl;
        }
    }

    // 3. Lưu bản ghi vào omr_bai_cham (lưu link nội bộ của GV)
    const version = Math.max(upGoc.version || 1, upCham.version || 1);
    const payload = {
        ma_nhiem_vu: maNvUuid,
        uid_hoc_sinh: uidHs,
        sbd: sbdClean || null,
        ma_de: record.ma_de || null,
        lop: lop || null,
        stt_quet: sttQuet,
        tong_diem: Number(record.tong_diem ?? 0),
        diem_p1: Number(record.diem_p1 ?? 0),
        diem_p2: Number(record.diem_p2 ?? 0),
        diem_p3: Number(record.diem_p3 ?? 0),
        so_dung_p1: Number(record.so_dung_p1 ?? 0),
        so_dung_p3: Number(record.so_dung_p3 ?? 0),
        arr_p1: record.arr_p1 || [],
        arr_p2: record.arr_p2 || [],
        arr_p3: record.arr_p3 || [],
        chi_tiet_cham: record.chi_tiet_cham || null,
        trang_thai_khop: hasInfo ? 'da_khop' : 'chua_khop',
        nguon_cham: record.nguon_cham || 'quet_omr',
        version,
        la_ban_chinh: true,
        drive_folder_id: rootFolderId,
        anh_goc_path: upGoc.url,
        anh_cham_path: upCham.url,
        ten_file_goc: upGoc.fileName,
        ten_file_cham: upCham.fileName,
        file_goc_ten: record.file_goc_ten || upGoc.fileName,
        nguoi_cham_uid: window.ham_26_11_0_uuid_hop_le(AppState?.user?.uid) ? AppState.user.uid : null
    };

    if (matched) {
        const { error: errDemote } = await _supabase
            .from('omr_bai_cham')
            .update({ la_ban_chinh: false })
            .eq('ma_nhiem_vu', maNvUuid)
            .eq('uid_hoc_sinh', uidHs)
            .eq('la_ban_chinh', true);
        if (errDemote) throw errDemote;
    }

    let { data: savedRows, error: errSave } = await _supabase
        .from('omr_bai_cham')
        .insert([payload])
        .select('*');

    let saved = Array.isArray(savedRows) ? (savedRows[0] || null) : savedRows;

    if (errSave && (errSave.code === '23505' || /uq_omr_bai_cham_ban_chinh/i.test(errSave.message || ''))) {
        const nextVersion = Math.max(2, (Number(payload.version) || 1) + 1);
        const { data: updatedRows, error: errUp } = await _supabase
            .from('omr_bai_cham')
            .update({ ...payload, version: nextVersion, la_ban_chinh: true })
            .eq('ma_nhiem_vu', maNvUuid)
            .eq('uid_hoc_sinh', uidHs)
            .eq('la_ban_chinh', true)
            .select('*');

        if (!errUp && Array.isArray(updatedRows) && updatedRows.length > 0) {
            saved = updatedRows[0];
            errSave = null;
        }
    }
    if (errSave) throw errSave;
    if (!saved) {
        const { data: fallbackRows } = await _supabase
            .from('omr_bai_cham')
            .select('*')
            .eq('ma_nhiem_vu', maNvUuid)
            .eq('uid_hoc_sinh', uidHs)
            .order('created_at', { ascending: false })
            .limit(1);
        saved = fallbackRows?.[0] || { ...payload };
    }

    // 4. Đồng bộ ket_qua_trac_nghiem (ghi đè bản cũ, tách biệt link ảnh HS)
    if (matched && maNvLienKet) {
        const { data: oldRows, error: errFindKq } = await _supabase
            .from('ket_qua_trac_nghiem')
            .select('id, chi_tiet_lam_bai')
            .eq('uid_hoc_sinh', uidHs)
            .eq('ma_nhiem_vu', maNvLienKet)
            .order('thoi_gian_nop', { ascending: false });
        if (errFindKq) throw errFindKq;

        const prevMeta = (Array.isArray(oldRows) && oldRows[0]?.chi_tiet_lam_bai?.[0]) || {};
        const anhGocHsFinal = choPhepHsXemNgay
            ? (upGocHsUrl || prevMeta.anh_goc_hs_path || prevMeta.anh_goc_path || '')
            : (prevMeta.anh_goc_hs_path || prevMeta.anh_goc_path || '');
        const anhChamHsFinal = choPhepHsXemNgay
            ? (upChamHsUrl || prevMeta.anh_cham_hs_path || prevMeta.anh_cham_path || '')
            : (prevMeta.anh_cham_hs_path || prevMeta.anh_cham_path || '');

        const soCauDungOmr = (payload.so_dung_p1 || 0) + (payload.so_dung_p3 || 0);
        const kqPayload = {
            uid_hoc_sinh: uidHs,
            ma_nhiem_vu: maNvLienKet,
            tong_diem: payload.tong_diem,
            trang_thai_lam_bai: 'da_nop',
            trang_thai_cham: 1,
            thoi_gian_lam_bai: 'Quét OMR',
            thoi_gian_nop: new Date().toISOString(),
            chi_tiet_lam_bai: [
                {
                    _omr_meta: true,
                    nguon: 'omr',
                    ma_omr: maNvUuid,
                    ma_de: payload.ma_de || '',
                    sbd: payload.sbd || '',
                    so_cau_dung: soCauDungOmr,
                    diem_p1: payload.diem_p1,
                    diem_p2: payload.diem_p2,
                    diem_p3: payload.diem_p3,
                    arr_p1: payload.arr_p1,
                    arr_p2: payload.arr_p2,
                    arr_p3: payload.arr_p3,
                    anh_goc_path: anhGocHsFinal,
                    anh_cham_path: anhChamHsFinal,
                    anh_goc_hs_path: anhGocHsFinal,
                    anh_cham_hs_path: anhChamHsFinal,
                    da_duyet_anh_hs: Boolean(anhGocHsFinal || anhChamHsFinal),
                    chi_tiet_text: payload.chi_tiet_cham || ''
                }
            ]
        };

        if (Array.isArray(oldRows) && oldRows.length > 0) {
            const targetId = oldRows[0].id;
            const { error: errUpKq } = await _supabase
                .from('ket_qua_trac_nghiem')
                .update(kqPayload)
                .eq('id', targetId);
            if (errUpKq) throw errUpKq;

            const extraIds = oldRows.slice(1).map(r => r.id).filter(Boolean);
            if (extraIds.length > 0) {
                const { error: errDelDup } = await _supabase
                    .from('ket_qua_trac_nghiem')
                    .delete()
                    .in('id', extraIds);
                if (errDelDup) throw errDelDup;
            }
        } else {
            const { error: errInsKq } = await _supabase
                .from('ket_qua_trac_nghiem')
                .insert([kqPayload]);
            if (errInsKq) throw errInsKq;
        }

        // Cập nhật số lượt nộp / mốc đồng bộ OMR trên nhiệm vụ TN
        const { count: soBaiDaNop } = await _supabase
            .from('ket_qua_trac_nghiem')
            .select('id', { count: 'exact', head: true })
            .eq('ma_nhiem_vu', maNvLienKet);

        await _supabase
            .from('nhiem_vu_trac_nghiem')
            .update({
                so_luot_lam_bai: Number(soBaiDaNop) || 1,
                metadata: {
                    ...(task.metadata || {}),
                    ma_omr: maNvUuid,
                    omr_synced_at: new Date().toISOString()
                }
            })
            .eq('ma_nhiem_vu', maNvLienKet);
    }

    if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
        window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(task);
    }

    return saved;
};














window.ham_26_gan_su_kien_luu_omr = function (btnLuu, phieuHienTai) {
    const btn = btnLuu || document.getElementById('btn_luu_ket_qua');
    if (!btn) return;

    btn.disabled = false;
    btn.removeAttribute('disabled');
    btn.style.opacity = '1';
    btn.style.cursor = 'pointer';
    btn.style.pointerEvents = 'auto';

    window.OMR_CurrentSheet = phieuHienTai || window.OMR_CurrentSheet || null;

    btn.onclick = async function (e) {
        if (e && typeof e.preventDefault === 'function') e.preventDefault();

        const status = document.getElementById('omr_camera_status');
        try {
            if (typeof window.ham_26_11_5_luu_phieu_omr_vao_csdl === 'function') {
                await window.ham_26_11_5_luu_phieu_omr_vao_csdl(this, phieuHienTai || window.OMR_CurrentSheet || null);
            } else {
                const msg = 'Thiếu hàm ham_26_11_5_luu_phieu_omr_vao_csdl.';
                if (status) { status.innerText = `❌ ${msg}`; status.style.background = '#dc3545'; }
                if (typeof Swal !== 'undefined') Swal.fire('Lỗi', msg, 'error');
                else alert(msg);
            }
        } catch (err) {
            console.error('❌ Click btn_luu_ket_qua lỗi:', err);
            const msg = err?.message || String(err);
            if (status) { status.innerText = `❌ Lỗi cập nhật CSDL: ${msg}`; status.style.background = '#dc3545'; }
            if (typeof Swal !== 'undefined') Swal.fire('Lỗi cập nhật CSDL', msg, 'error');
            else alert(`Lỗi cập nhật CSDL: ${msg}`);
        }
    };
};

// Gọi 1 lần sau khi mở màn chấm / nạp lô nếu nút vẫn bị khóa
window.ham_26_12_kich_hoat_nut_luu_csdl = function () {
    const btn = document.getElementById('btn_luu_ket_qua');
    if (!btn) return;
    window.ham_26_gan_su_kien_luu_omr(btn, window.OMR_CurrentSheet || null);
    if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
        window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(window.OMR_CurrentTask);
    }
};





window.ham_26_12_ghi_log_luu_csdl = function (msg, color = '#38bdf8') {
    const timeStr = new Date().toLocaleTimeString('vi-VN');
    const line = `[${timeStr}] ${msg}`;
    try { console.log(line); } catch (_) { }

    const logBox = document.getElementById('omr_scan_logs');
    if (logBox) {
        logBox.insertAdjacentHTML(
            'beforeend',
            `<div style="color:${color}; font-family:monospace; font-size:12px;">${line}</div>`
        );
        logBox.scrollTop = logBox.scrollHeight;
    }
};


window.ham_26_12_gan_log_click_luu_csdl = function () {
    const btn = document.getElementById('btn_luu_ket_qua');
    if (!btn) return;

    btn.disabled = false;
    btn.removeAttribute('disabled');
    btn.style.pointerEvents = 'auto';
    btn.style.cursor = 'pointer';
    if (btn.style.opacity === '0.5') btn.style.opacity = '1';

    if (btn.dataset.logClickBound === '1') return;
    btn.dataset.logClickBound = '1';

    btn.addEventListener('click', function () {
        if (window._omrSavingCsdl || btn.dataset.savingLock === '1') return;
        if (typeof window.ham_26_12_ghi_log_luu_csdl === 'function') {
            window.ham_26_12_ghi_log_luu_csdl(
                `🖱️ Click #btn_luu_ket_qua | batch=${window.OMR_BatchItems?.length || 0} | idx=${window.OMR_BatchIndex}`,
                '#facc15'
            );
        }
    }, true);
};



// window.ham_26_11_5_luu_phieu_omr_vao_csdl = async function (btnEl = null, phieuOverride = null) {
//     const log = (m, c = '#38bdf8') => {
//         if (typeof window.ham_26_12_ghi_log_luu_csdl === 'function') {
//             window.ham_26_12_ghi_log_luu_csdl(m, c);
//         }
//     };

//     const btn = btnEl || document.getElementById('btn_luu_ket_qua');
//     if (window._omrSavingCsdl || btn?.dataset.savingLock === '1') {
//         return null;
//     }
//     window._omrSavingCsdl = true;
//     if (btn) btn.dataset.savingLock = '1';

//     // 👇 ĐẶT NGAY TẠI ĐÂY
//     window._omrBgSaveKeepAlive = true;
//     // 👇 ĐẶT ĐẾN ĐÂY

//     const status = document.getElementById('omr_camera_status');
//     const batchItems = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
//     const savedBatchIdx = window.OMR_BatchIndex;

//     window.OMR_SaveState = window.OMR_SaveState || { sttChuaKhop: 0, folderCache: new Map() };
//     if (btn && typeof window.ham_26_12_luu_trang_thai_nut_goc === 'function') {
//         window.ham_26_12_luu_trang_thai_nut_goc(btn);
//     }

//     const daCoNvTnTruoc = typeof window.ham_26_12_da_co_nv_tn === 'function'
//         ? window.ham_26_12_da_co_nv_tn(window.OMR_CurrentTask)
//         : Boolean(window.OMR_CurrentTask?.ma_nhiem_vu_tn || window.OMR_CurrentTask?.metadata?.ma_nhiem_vu_tn);

//     const oldHtml = btn ? btn.innerHTML : '';
//     const setTienTrinh = (msg) => {
//         if (btn) {
//             btn.disabled = true;
//             btn.style.opacity = '0.85';
//             btn.innerHTML = msg;
//         }
//         if (status) status.innerText = msg;
//         log(msg, '#93c5fd');
//     };

//     const choPhieuChamXong = async (item, maxWaitMs = 1500) => {
//         const start = Date.now();
//         while (Date.now() - start < maxWaitMs) {
//             const sbdDom = (document.getElementById('kq_sbd')?.value || '').trim();
//             const maDeDom = (document.getElementById('kq_made')?.value || '').trim();
//             if (item?.graded || (sbdDom && maDeDom)) break;
//             await new Promise(r => setTimeout(r, 80));
//         }
//         if (typeof window.ham_26_6_cham_diem === 'function') {
//             window.ham_26_6_cham_diem({ silentNoKey: true });
//             await new Promise(r => setTimeout(r, 80));
//         }
//     };

//     const buildRecordFromCurrentOrItem = (item, idx, fallbackPhieu = null) => {
//         const isCurrent = item ? (idx === window.OMR_BatchIndex) : true;
//         const sbdVal = String(
//             (isCurrent ? document.getElementById('kq_sbd')?.value : null)
//             ?? document.getElementById('omr_input_sbd')?.value
//             ?? item?.sbd
//             ?? fallbackPhieu?.sbd
//             ?? ''
//         ).trim();
//         const maDeVal = String(
//             (isCurrent ? document.getElementById('kq_made')?.value : null)
//             ?? document.getElementById('omr_input_ma_de')?.value
//             ?? item?.maDe
//             ?? fallbackPhieu?.ma_de
//             ?? ''
//         ).trim();

//         const lookup = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
//             ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbdVal)
//             : { uid: '', hoTen: '', lop: '', matched: false };

//         if (item && !item._sttQuetFixed) {
//             item._sttQuetFixed = lookup.matched
//                 ? 0
//                 : (item.stt_quet || (++window.OMR_SaveState.sttChuaKhop));
//         }

//         const anhGocItem = item && typeof window.ham_26_10_16_lay_anh_goc_dataurl === 'function'
//             ? window.ham_26_10_16_lay_anh_goc_dataurl(item)
//             : (item?.srcDataUrl || '');
//         const anhChamItem = isCurrent && typeof window.ham_26_10_3_xuat_anh_da_cham_dataurl === 'function'
//             ? window.ham_26_10_3_xuat_anh_da_cham_dataurl()
//             : (item?.gradedImageDataUrl || '');
//         const chiTietDom = isCurrent ? (document.getElementById('kq_chi_tiet_cham')?.innerText || '').trim() : '';

//         return {
//             _itemRef: item || null,
//             _progressBtn: btn,
//             _progressPrefix: idx >= 0 ? `${idx + 1}/${Math.max(1, batchItems.length)}` : '1/1',
//             ma_nhiem_vu: fallbackPhieu?.ma_nhiem_vu || window.OMR_CurrentTask?.ma_nhiem_vu || window.OMR_CurrentTask?.id,
//             sbd: sbdVal,
//             ma_de: maDeVal,
//             lop: lookup.lop || item?.lop || fallbackPhieu?.lop || '',
//             ho_ten: lookup.hoTen || item?.hoTen || fallbackPhieu?.ho_ten || '',
//             stt_quet: item?._sttQuetFixed || item?.stt_quet || fallbackPhieu?.stt_quet || null,
//             tong_diem: Number(item?.tongDiem ?? fallbackPhieu?.tong_diem ?? fallbackPhieu?.diem ?? 0),
//             diem_p1: Number(item?.diemP1 ?? fallbackPhieu?.diem_p1 ?? 0),
//             diem_p2: Number(item?.diemP2 ?? fallbackPhieu?.diem_p2 ?? 0),
//             diem_p3: Number(item?.diemP3 ?? fallbackPhieu?.diem_p3 ?? 0),
//             so_dung_p1: Number(item?.soDungP1 ?? fallbackPhieu?.so_dung_p1 ?? 0),
//             so_dung_p3: Number(item?.soDungP3 ?? fallbackPhieu?.so_dung_p3 ?? 0),
//             arr_p1: item?.arr_p1 || fallbackPhieu?.arr_p1 || [],
//             arr_p2: item?.arr_p2 || fallbackPhieu?.arr_p2 || [],
//             arr_p3: item?.arr_p3 || fallbackPhieu?.arr_p3 || [],
//             chi_tiet_cham: chiTietDom || item?.chiTietText || fallbackPhieu?.chi_tiet_cham || null,
//             nguon_cham: window.OMR_SavedManualEdits ? 'sua_o_to' : (fallbackPhieu?.nguon_cham || 'quet_omr'),
//             file_goc_ten: item?.fileName || fallbackPhieu?.file_goc_ten || fallbackPhieu?.fileName || window.OMR_CurrentImageName || '',
//             anh_goc_base64: anhGocItem || fallbackPhieu?.anh_goc_base64 || fallbackPhieu?.anhGocBase64 || '',
//             anh_cham_base64: anhChamItem || fallbackPhieu?.anh_cham_base64 || fallbackPhieu?.anhChamBase64 || '',
//             anh_goc_path: item?.anh_goc_path || fallbackPhieu?.anh_goc_path || '',
//             anh_cham_path: item?.anh_cham_path || fallbackPhieu?.anh_cham_path || '',
//             drive_folder_id: item?.drive_folder_id || fallbackPhieu?.drive_folder_id || ''
//         };
//     };

//     // 👇 ĐẶT NGAY TẠI ĐÂY: xác nhận chấm lại hay dùng kết quả vừa chấm trước khi lưu CSDL
//     let cheDoChamCsdl = 'reuse';
//     if (batchItems.length > 0) {
//         cheDoChamCsdl = await window.ham_26_12_hoi_che_do_cham_truoc_tac_vu('Lưu');
//         if (cheDoChamCsdl === 'cancel') {
//             if (btn) delete btn.dataset.savingLock;
//             window._omrSavingCsdl = false;
//             window._omrBgSaveKeepAlive = false;
//             return null;
//         }
//         if (cheDoChamCsdl === 'rescan' && typeof window.ham_26_10_9_cham_tat_ca_phieu === 'function') {
//             setTienTrinh('⏳ Đang chấm lại 1 lượt trước khi lưu CSDL...');
//             await window.ham_26_10_9_cham_tat_ca_phieu(null, true);
//         }
//     }
//     // 👇 ĐẶT ĐẾN ĐÂY

//     // 👇 ĐẶT NGAY TẠI ĐÂY: helper định dạng chi tiết phiếu lỗi (SBD / Tên / Lý do)
//     const escapeHtml = (str) => String(str ?? '')
//         .replace(/&/g, '&amp;')
//         .replace(/</g, '&lt;')
//         .replace(/>/g, '&gt;')
//         .replace(/"/g, '&quot;');

//     const layLyDoLoiSbd = (rec, lookup) => {
//         const sbd = String(rec?.sbd || '').trim();
//         if (!sbd) return 'Thiếu SBD';
//         if (/\?/.test(sbd)) return 'SBD có dấu ? (chưa rõ nét)';
//         if (!lookup?.matched) return 'SBD không có trong danh sách HS';
//         return 'Lỗi SBD';
//     };

//     const formatDanhSachLoiText = (errList) => errList.map((e) => {
//         const tenPart = e.hoTen ? ` - ${e.hoTen}` : '';
//         const filePart = e.fileName ? ` [${e.fileName}]` : '';
//         return `SBD: ${e.sbd || '(trống)'}${tenPart}${filePart} (${e.message})`;
//     }).join('; ');

//     const formatDanhSachLoiHtml = (errList) => errList.map((e) => {
//         const tenPart = e.hoTen ? ` - <b>${escapeHtml(e.hoTen)}</b>` : ' - <i>Chưa rõ tên</i>';
//         const filePart = e.fileName ? ` <span style="color:#64748b;">[${escapeHtml(e.fileName)}]</span>` : '';
//         return `<li style="margin:3px 0;"><code>${escapeHtml(e.sbd || '(trống)')}</code>${tenPart}${filePart}: <span style="color:#b91c1c; font-weight:700;">${escapeHtml(e.message)}</span></li>`;
//     }).join('');
//     // 👇 ĐẶT ĐẾN ĐÂY

//     try {
//         if (batchItems.length > 0) {
//             const total = batchItems.length;
//             const savedList = [];
//             const errors = [];

//             for (let i = 0; i < total; i++) {
//                 const it = batchItems[i];
//                 setTienTrinh(`⏳ Đang lưu CSDL ${i + 1}/${total}...`);

//                 // 👇 ĐẶT NGAY TẠI ĐÂY: nếu chọn dùng kết quả vừa chấm thì chỉ chuyển phiếu khi chưa graded
//                 const canReuseItem = (cheDoChamCsdl === 'reuse') && Boolean(it?.graded);
//                 if (!canReuseItem && window.OMR_BatchIndex !== i && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
//                     await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
//                 }
//                 if (!canReuseItem) {
//                     await choPhieuChamXong(it);
//                 }
//                 // 👇 ĐẶT ĐẾN ĐÂY

//                 // if (window.OMR_BatchIndex !== i && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
//                 //     await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
//                 // }
//                 // await choPhieuChamXong(it);

//                 const rec = buildRecordFromCurrentOrItem(it, i, phieuOverride);
//                 // 👇 ĐẶT NGAY TẠI ĐÂY: kiểm tra lỗi SBD trước khi lưu & ghi nhận đủ SBD/Tên/Lý do
//                 const lookupCheck = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
//                     ? window.ham_26_10_1_tra_cuu_hoc_sinh(rec.sbd)
//                     : { hoTen: '', matched: false };
//                 const sbdHopLe = Boolean(rec.sbd && !/\?/.test(rec.sbd) && lookupCheck.matched);
//                 if (!sbdHopLe) {
//                     const reason = layLyDoLoiSbd(rec, lookupCheck);
//                     const tenErr = rec.hoTen || lookupCheck.hoTen || '';
//                     errors.push({
//                         index: i,
//                         sbd: rec.sbd || `#${i + 1}`,
//                         hoTen: tenErr,
//                         fileName: rec.fileName || it?.fileName || '',
//                         message: reason
//                     });
//                     log(`⚠️ [${i + 1}/${total}] Bỏ qua SBD=${rec.sbd || '(trống)'}${tenErr ? ` - ${tenErr}` : ''} | Lý do: ${reason}`, '#facc15');
//                     continue;
//                 }
//                 // 👇 ĐẶT ĐẾN ĐÂY

//                 log(`💾 [${i + 1}/${total}] Lưu SBD=${rec.sbd || '(trống)'} | Mã đề=${rec.ma_de || '(trống)'} | Điểm=${rec.tong_diem}`);
//                 try {
//                     const saved = await window.ham_26_11_4_luu_bai_cham_omr(rec);
//                     it.anh_goc_path = saved.anh_goc_path;
//                     it.anh_cham_path = saved.anh_cham_path;
//                     it.drive_folder_id = saved.drive_folder_id;
//                     it.omr_bai_cham_id = saved.id;
//                     savedList.push(saved);
//                     log(`✅ [${i + 1}/${total}] Xong SBD=${rec.sbd || '(trống)'}`, '#4ade80');
//                 } catch (err) {
//                     const errMsg = err?.message || String(err);
//                     errors.push({ index: i, sbd: rec.sbd || `#${i + 1}`, message: errMsg });
//                     log(`❌ [${i + 1}/${total}] Lỗi SBD=${rec.sbd || `#${i + 1}`}: ${errMsg}`, '#f87171');
//                 }
//             }

//             if (savedBatchIdx >= 0 && savedBatchIdx !== window.OMR_BatchIndex && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
//                 await window.ham_26_10_7_hien_thi_va_cham_phieu(savedBatchIdx);
//             }

//         //     const msg = errors.length === 0
//         //         ? `Đã lưu ${savedList.length}/${total} phiếu vào CSDL.`
//         //         : `Đã lưu ${savedList.length}/${total} phiếu (${errors.length} phiếu lỗi).`;

//         //     if (status) {
//         //         status.innerText = errors.length === 0 ? `✅ ${msg}` : `⚠️ ${msg}`;
//         //         status.style.background = errors.length === 0 ? '#198754' : '#d97706';
//         //     }
//         //     log(`🏁 Kết thúc lô: ${msg}`, errors.length === 0 ? '#4ade80' : '#facc15');

//         //     if (typeof Swal !== 'undefined') {
//         //         Swal.fire({
//         //             icon: errors.length === 0 ? 'success' : 'warning',
//         //             title: daCoNvTnTruoc ? 'Đã cập nhật CSDL' : 'Đã lưu vào CSDL',
//         //             text: msg,
//         //             timer: errors.length === 0 ? 2200 : 5000,
//         //             showConfirmButton: errors.length > 0
//         //         });
//         //     }
//         //     return savedList;
//         // }

//             // 👇 THAY TỪ ĐÂY (khối msg + status + log + Swal.fire cũ)
//             const msg = errors.length === 0
//                 ? `Đã lưu ${savedList.length}/${total} phiếu vào CSDL.`
//                 : `Đã lưu ${savedList.length}/${total} phiếu (${errors.length} phiếu lỗi).`;

//             if (status) {
//                 status.innerText = errors.length === 0 ? `✅ ${msg}` : `⚠️ ${msg}`;
//                 status.style.background = errors.length === 0 ? '#198754' : '#d97706';
//             }
//             log(`🏁 Kết thúc lô: ${msg}`, errors.length === 0 ? '#4ade80' : '#facc15');

//             if (typeof Swal !== 'undefined') {
//                 Swal.fire({
//                     icon: errors.length === 0 ? 'success' : 'warning',
//                     title: daCoNvTnTruoc ? 'Đã cập nhật CSDL' : 'Đã lưu vào CSDL',
//                     text: msg,
//                     timer: errors.length === 0 ? 2200 : 5000,
//                     showConfirmButton: errors.length > 0
//                 });
//             }
//             return savedList;
//         }
//             // 👇 ĐẾN ĐÂY (ngay trước nhánh xử lý 1 phiếu lẻ `const phien = ...`)



//         const phien = phieuOverride || window.OMR_CurrentSheet || window.OMR_CurrentResult || null;
//         const rec = buildRecordFromCurrentOrItem(null, -1, phien);
//         if (!phien && !rec.sbd && !rec.anh_goc_base64 && !rec.anh_cham_base64) {
//             const msg = 'Chưa có dữ liệu phiếu đã quét/chấm để lưu.';
//             log(`⚠️ ${msg}`, '#fbbf24');
//             if (typeof Swal !== 'undefined') Swal.fire('Thiếu dữ liệu', msg, 'warning');
//             else alert(msg);
//             return null;
//         }

//         setTienTrinh(daCoNvTnTruoc ? '⏳ Đang cập nhật CSDL 1/1...' : '⏳ Đang lưu CSDL 1/1...');
//         log(`💾 [1/1] Lưu SBD=${rec.sbd || '(trống)'} | Mã đề=${rec.ma_de || '(trống)'} | Điểm=${rec.tong_diem}`);
//         const saved = await window.ham_26_11_4_luu_bai_cham_omr(rec);

//         if (phien) {
//             phien.anh_goc_path = saved.anh_goc_path;
//             phien.anh_cham_path = saved.anh_cham_path;
//             phien.drive_folder_id = saved.drive_folder_id;
//             phien.omr_bai_cham_id = saved.id;
//         }

//         log(`✅ [1/1] Xong SBD=${saved.sbd || 'KoSBD-KoHoTen'}`, '#4ade80');
//         if (typeof Swal !== 'undefined') {
//             Swal.fire({
//                 icon: 'success',
//                 title: daCoNvTnTruoc ? 'Đã cập nhật CSDL' : 'Đã lưu vào CSDL',
//                 text: `Phiếu ${saved.trang_thai_khop === 'da_khop' ? (saved.sbd || '') : 'KoSBD-KoHoTen'} — ${Number(saved.tong_diem).toFixed(2)} điểm`,
//                 timer: 1800,
//                 showConfirmButton: false
//             });
//         }
//         return saved;
//     } catch (err) {
//         const errMsg = err?.message || String(err);
//         log(`❌ Lỗi lưu bài chấm OMR: ${errMsg}`, '#f87171');
//         if (typeof Swal !== 'undefined') Swal.fire('Lỗi lưu CSDL', errMsg, 'error');
//         else alert('❌ Lỗi lưu CSDL: ' + errMsg);
//         return null;
//     } finally {
//         if (btn) {
//             if (typeof window.ham_26_12_reset_nut_progress_bar === 'function') {
//                 window.ham_26_12_reset_nut_progress_bar(btn, true);
//             }
//             btn.disabled = false;
//             btn.style.opacity = '1';
//             if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
//                 window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(window.OMR_CurrentTask);
//             } else {
//                 btn.innerHTML = oldHtml || '💾 Lưu vào CSDL';
//             }
//             delete btn.dataset.savingLock;
//         }
//         window._omrSavingCsdl = false;
//         // 👇 ĐẶT NGAY TẠI ĐÂY
//         window._omrBgSaveKeepAlive = false;
//         // 👇 ĐẶT ĐẾN ĐÂY
//     }
// };



window.ham_26_11_5_luu_phieu_omr_vao_csdl = async function (btnEl = null, phieuOverride = null) {
    const log = (m, c = '#38bdf8') => {
        if (typeof window.ham_26_12_ghi_log_luu_csdl === 'function') {
            window.ham_26_12_ghi_log_luu_csdl(m, c);
        }
    };

    const btn = btnEl || document.getElementById('btn_luu_ket_qua');
    if (window._omrSavingCsdl || btn?.dataset.savingLock === '1') {
        return null;
    }
    window._omrSavingCsdl = true;
    if (btn) btn.dataset.savingLock = '1';

    window._omrBgSaveKeepAlive = true;

    const status = document.getElementById('omr_camera_status');
    const batchItems = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    const savedBatchIdx = window.OMR_BatchIndex;

    window.OMR_SaveState = window.OMR_SaveState || { sttChuaKhop: 0, folderCache: new Map() };
    if (btn && typeof window.ham_26_12_luu_trang_thai_nut_goc === 'function') {
        window.ham_26_12_luu_trang_thai_nut_goc(btn);
    }

    const daCoNvTnTruoc = typeof window.ham_26_12_da_co_nv_tn === 'function'
        ? window.ham_26_12_da_co_nv_tn(window.OMR_CurrentTask)
        : Boolean(window.OMR_CurrentTask?.ma_nhiem_vu_tn || window.OMR_CurrentTask?.metadata?.ma_nhiem_vu_tn);

    const oldHtml = btn ? btn.innerHTML : '';
    const setTienTrinh = (msg) => {
        if (btn) {
            btn.disabled = true;
            btn.style.opacity = '0.85';
            btn.innerHTML = msg;
        }
        if (status) status.innerText = msg;
        log(msg, '#93c5fd');
    };

    const choPhieuChamXong = async (item, maxWaitMs = 1500) => {
        const start = Date.now();
        while (Date.now() - start < maxWaitMs) {
            const sbdDom = (document.getElementById('kq_sbd')?.value || '').trim();
            const maDeDom = (document.getElementById('kq_made')?.value || '').trim();
            if (item?.graded || (sbdDom && maDeDom)) break;
            await new Promise(r => setTimeout(r, 80));
        }
        if (typeof window.ham_26_6_cham_diem === 'function') {
            window.ham_26_6_cham_diem({ silentNoKey: true });
            await new Promise(r => setTimeout(r, 80));
        }
    };

    const buildRecordFromCurrentOrItem = (item, idx, fallbackPhieu = null) => {
        const isCurrent = item ? (idx === window.OMR_BatchIndex) : true;
        const sbdVal = String(
            (isCurrent ? document.getElementById('kq_sbd')?.value : null)
            ?? document.getElementById('omr_input_sbd')?.value
            ?? item?.sbd
            ?? fallbackPhieu?.sbd
            ?? ''
        ).trim();

        // 👇 ĐẶT NGAY TẠI ĐÂY: chỉ giữ SBD sạch từ DOM/item, không đọc từ tên file
        const sbdCleanDom = /[?!]/.test(sbdVal) ? '' : sbdVal;
        // 👇 ĐẶT ĐẾN ĐÂY


        const maDeVal = String(
            (isCurrent ? document.getElementById('kq_made')?.value : null)
            ?? document.getElementById('omr_input_ma_de')?.value
            ?? item?.maDe
            ?? fallbackPhieu?.ma_de
            ?? ''
        ).trim();

        const lookup = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
            ? window.ham_26_10_1_tra_cuu_hoc_sinh(sbdVal)
            : { uid: '', hoTen: '', lop: '', matched: false };

        if (item && !item._sttQuetFixed) {
            item._sttQuetFixed = lookup.matched
                ? 0
                : (item.stt_quet || (++window.OMR_SaveState.sttChuaKhop));
        }

        const anhGocItem = item && typeof window.ham_26_10_16_lay_anh_goc_dataurl === 'function'
            ? window.ham_26_10_16_lay_anh_goc_dataurl(item)
            : (item?.srcDataUrl || '');
        const anhChamItem = isCurrent && typeof window.ham_26_10_3_xuat_anh_da_cham_dataurl === 'function'
            ? window.ham_26_10_3_xuat_anh_da_cham_dataurl()
            : (item?.gradedImageDataUrl || '');
        const chiTietDom = isCurrent ? (document.getElementById('kq_chi_tiet_cham')?.innerText || '').trim() : '';

        return {
            _itemRef: item || null,
            _progressBtn: btn,
            _progressPrefix: idx >= 0 ? `${idx + 1}/${Math.max(1, batchItems.length)}` : '1/1',
            ma_nhiem_vu: fallbackPhieu?.ma_nhiem_vu || window.OMR_CurrentTask?.ma_nhiem_vu || window.OMR_CurrentTask?.id,
            sbd: sbdVal,
            ma_de: maDeVal,
            lop: lookup.lop || item?.lop || fallbackPhieu?.lop || '',
            ho_ten: lookup.hoTen || item?.hoTen || fallbackPhieu?.ho_ten || '',
            stt_quet: item?._sttQuetFixed || item?.stt_quet || fallbackPhieu?.stt_quet || null,
            tong_diem: Number(item?.tongDiem ?? fallbackPhieu?.tong_diem ?? fallbackPhieu?.diem ?? 0),
            diem_p1: Number(item?.diemP1 ?? fallbackPhieu?.diem_p1 ?? 0),
            diem_p2: Number(item?.diemP2 ?? fallbackPhieu?.diem_p2 ?? 0),
            diem_p3: Number(item?.diemP3 ?? fallbackPhieu?.diem_p3 ?? 0),
            so_dung_p1: Number(item?.soDungP1 ?? fallbackPhieu?.so_dung_p1 ?? 0),
            so_dung_p3: Number(item?.soDungP3 ?? fallbackPhieu?.so_dung_p3 ?? 0),
            arr_p1: item?.arr_p1 || fallbackPhieu?.arr_p1 || [],
            arr_p2: item?.arr_p2 || fallbackPhieu?.arr_p2 || [],
            arr_p3: item?.arr_p3 || fallbackPhieu?.arr_p3 || [],
            chi_tiet_cham: chiTietDom || item?.chiTietText || fallbackPhieu?.chi_tiet_cham || null,
            nguon_cham: window.OMR_SavedManualEdits ? 'sua_o_to' : (fallbackPhieu?.nguon_cham || 'quet_omr'),
            file_goc_ten: item?.fileName || fallbackPhieu?.file_goc_ten || fallbackPhieu?.fileName || window.OMR_CurrentImageName || '',
            anh_goc_base64: anhGocItem || fallbackPhieu?.anh_goc_base64 || fallbackPhieu?.anhGocBase64 || '',
            anh_cham_base64: anhChamItem || fallbackPhieu?.anh_cham_base64 || fallbackPhieu?.anhChamBase64 || '',
            anh_goc_path: item?.anh_goc_path || fallbackPhieu?.anh_goc_path || '',
            anh_cham_path: item?.anh_cham_path || fallbackPhieu?.anh_cham_path || '',
            drive_folder_id: item?.drive_folder_id || fallbackPhieu?.drive_folder_id || ''
        };
    };

    // Xác nhận chấm lại hay dùng kết quả vừa chấm trước khi lưu CSDL
    let cheDoChamCsdl = 'reuse';
    if (batchItems.length > 0) {
        cheDoChamCsdl = await window.ham_26_12_hoi_che_do_cham_truoc_tac_vu('Lưu');
        if (cheDoChamCsdl === 'cancel') {
            if (btn) delete btn.dataset.savingLock;
            window._omrSavingCsdl = false;
            window._omrBgSaveKeepAlive = false;
            return null;
        }
        if (cheDoChamCsdl === 'rescan' && typeof window.ham_26_10_9_cham_tat_ca_phieu === 'function') {
            setTienTrinh('⏳ Đang chấm lại 1 lượt trước khi lưu CSDL...');
            await window.ham_26_10_9_cham_tat_ca_phieu(null, true);
        }
    }

    // Helper định dạng chi tiết phiếu lỗi (SBD / Tên / File / Lý do)
    const escapeHtml = (str) => String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const layLyDoLoiSbd = (rec, lookup) => {
        const sbd = String(rec?.sbd || '').trim();
        if (!sbd) return 'Thiếu SBD';
        if (/\?/.test(sbd)) return 'SBD có dấu ? (chưa rõ nét)';
        if (!lookup?.matched) return 'SBD không có trong danh sách HS';
        return 'Lỗi SBD';
    };

    const formatDanhSachLoiText = (errList) => errList.map((e) => {
        const tenPart = e.hoTen ? ` - ${e.hoTen}` : '';
        const filePart = e.fileName ? ` [${e.fileName}]` : '';
        return `SBD: ${e.sbd || '(trống)'}${tenPart}${filePart} (${e.message})`;
    }).join('; ');

    const formatDanhSachLoiHtml = (errList) => errList.map((e) => {
        const tenPart = e.hoTen ? ` - <b>${escapeHtml(e.hoTen)}</b>` : ' - <i>Chưa rõ tên</i>';
        const filePart = e.fileName ? ` <span style="color:#64748b;">[${escapeHtml(e.fileName)}]</span>` : '';
        return `<li style="margin:3px 0;"><code>${escapeHtml(e.sbd || '(trống)')}</code>${tenPart}${filePart}: <span style="color:#b91c1c; font-weight:700;">${escapeHtml(e.message)}</span></li>`;
    }).join('');

    // 👇 ĐẶT NGAY TẠI ĐÂY: thông báo thống nhất cho cả lưu lô lẫn lưu 1 phiếu lẻ
    const thongBaoHoanTatCsdl = async ({ ok, title, text, html = '', autoCloseMs = 0 }) => {
        if (status) {
            status.innerText = `${ok ? '✅' : '⚠️'} ${text}`;
            status.style.background = ok ? '#198754' : '#d97706';
        }
        log(`🏁 ${title}: ${text}`, ok ? '#4ade80' : '#facc15');

        if (typeof Swal !== 'undefined') {
            await Swal.fire({
                icon: ok ? 'success' : 'warning',
                title,
                ...(html ? { html } : { text }),
                confirmButtonText: 'OK',
                showConfirmButton: true,
                ...(autoCloseMs > 0 ? { timer: autoCloseMs, timerProgressBar: true } : {})
            });
        } else {
            alert(`${title}\n${text}`);
        }
    };
    // 👇 ĐẶT ĐẾN ĐÂY

    try {
        if (batchItems.length > 0) {
            const total = batchItems.length;
            const savedList = [];
            const errors = [];

            for (let i = 0; i < total; i++) {
                const it = batchItems[i];
                setTienTrinh(`⏳ Đang lưu CSDL ${i + 1}/${total}...`);

                // const canReuseItem = (cheDoChamCsdl === 'reuse') && Boolean(it?.graded);
                // if (!canReuseItem && window.OMR_BatchIndex !== i && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                //     await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
                // }
                // if (!canReuseItem) {
                //     await choPhieuChamXong(it);
                // }

                // const rec = buildRecordFromCurrentOrItem(it, i, phieuOverride);


                // 👇 THAY DÒNG `const canReuseItem = ...` CŨ BẰNG ĐOẠN NÀY
                const canReuseItem = (cheDoChamCsdl === 'reuse')
                    && Boolean(it?.graded)
                    && Boolean(it?.sbd && !/[?!]/.test(String(it.sbd).trim()));
                if (!canReuseItem && window.OMR_BatchIndex !== i && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                    await window.ham_26_10_7_hien_thi_va_cham_phieu(i);
                }
                if (!canReuseItem) {
                    await choPhieuChamXong(it);
                }

                const rec = buildRecordFromCurrentOrItem(it, i, phieuOverride);
                if (rec.sbd && !/[?!]/.test(String(rec.sbd).trim())) {
                    it.sbd = String(rec.sbd).trim();
                }
                // 👇 ĐẶT ĐẾN ĐÂY





                const lookupCheck = typeof window.ham_26_10_1_tra_cuu_hoc_sinh === 'function'
                    ? window.ham_26_10_1_tra_cuu_hoc_sinh(rec.sbd)
                    : { hoTen: '', matched: false };
                const sbdHopLe = Boolean(rec.sbd && !/\?/.test(rec.sbd) && lookupCheck.matched);

                if (!sbdHopLe) {
                    const reason = layLyDoLoiSbd(rec, lookupCheck);
                    const tenErr = rec.hoTen || lookupCheck.hoTen || '';
                    errors.push({
                        index: i,
                        sbd: rec.sbd || `#${i + 1}`,
                        hoTen: tenErr,
                        fileName: rec.fileName || it?.fileName || '',
                        message: reason
                    });
                    log(`⚠️ [${i + 1}/${total}] Bỏ qua SBD=${rec.sbd || '(trống)'}${tenErr ? ` - ${tenErr}` : ''} | Lý do: ${reason}`, '#facc15');
                    continue;
                }

                log(`💾 [${i + 1}/${total}] Lưu SBD=${rec.sbd || '(trống)'} | Mã đề=${rec.ma_de || '(trống)'} | Điểm=${rec.tong_diem}`);
                try {
                    const saved = await window.ham_26_11_4_luu_bai_cham_omr(rec);
                    it.anh_goc_path = saved.anh_goc_path;
                    it.anh_cham_path = saved.anh_cham_path;
                    it.drive_folder_id = saved.drive_folder_id;
                    it.omr_bai_cham_id = saved.id;
                    savedList.push(saved);
                    log(`✅ [${i + 1}/${total}] Xong SBD=${rec.sbd || '(trống)'}`, '#4ade80');
                } catch (err) {
                    const errMsg = err?.message || String(err);
                    const tenErr = rec.hoTen || lookupCheck.hoTen || '';
                    errors.push({
                        index: i,
                        sbd: rec.sbd || `#${i + 1}`,
                        hoTen: tenErr,
                        fileName: rec.fileName || it?.fileName || '',
                        message: errMsg
                    });
                    log(`❌ [${i + 1}/${total}] Lỗi SBD=${rec.sbd || `#${i + 1}`}${tenErr ? ` - ${tenErr}` : ''}: ${errMsg}`, '#f87171');
                }
            }

            if (savedBatchIdx >= 0 && savedBatchIdx !== window.OMR_BatchIndex && typeof window.ham_26_10_7_hien_thi_va_cham_phieu === 'function') {
                await window.ham_26_10_7_hien_thi_va_cham_phieu(savedBatchIdx);
            }

            const loiChiTietText = errors.length > 0 ? formatDanhSachLoiText(errors) : '';
            const msg = errors.length === 0
                ? `Đã lưu ${savedList.length}/${total} phiếu vào CSDL.`
                : `Đã lưu ${savedList.length}/${total} phiếu | Bỏ qua ${errors.length} phiếu: ${loiChiTietText}`;

            // if (status) {
            //     status.innerText = errors.length === 0 ? `✅ ${msg}` : `⚠️ ${msg}`;
            //     status.style.background = errors.length === 0 ? '#198754' : '#d97706';
            // }
            // log(`🏁 Kết thúc lô: ${msg}`, errors.length === 0 ? '#4ade80' : '#facc15');

            // if (typeof Swal !== 'undefined') {
            //     Swal.fire({
            //         icon: errors.length === 0 ? 'success' : 'warning',
            //         title: daCoNvTnTruoc ? 'Đã cập nhật CSDL' : 'Đã lưu vào CSDL',
            //         html: errors.length === 0
            //             ? `<div>Đã lưu <b>${savedList.length}/${total}</b> phiếu vào CSDL.</div>`
            //             : `
            //                 <div style="text-align:left; font-size:13px; line-height:1.5;">
            //                     <div>✅ Đã lưu CSDL <b>${savedList.length}/${total}</b> HS | ⚠️ Bỏ qua <b>${errors.length}</b> phiếu:</div>
            //                     <ul style="margin:6px 0 0 18px; padding:0;">${formatDanhSachLoiHtml(errors)}</ul>
            //                 </div>
            //             `,
            //         timer: errors.length === 0 ? 2200 : undefined,
            //         showConfirmButton: errors.length > 0
            //     });
            // }
            // return savedList;
            // 👇 ĐẶT NGAY TẠI ĐÂY

            // 👇 ĐẶT NGAY TẠI ĐÂY
            const titleLo = daCoNvTnTruoc ? 'Đã cập nhật CSDL' : 'Đã lưu vào CSDL';
            // 👇 ĐẶT ĐẾN ĐÂY
            
            await thongBaoHoanTatCsdl({
                ok: errors.length === 0,
                title: titleLo,
                text: msg,
                html: errors.length === 0
                    ? `<div>Đã lưu hoàn tất <b>${savedList.length}/${total}</b> phiếu vào CSDL.</div>`
                    : `
                        <div style="text-align:left; font-size:13px; line-height:1.5;">
                            <div>✅ Đã lưu CSDL <b>${savedList.length}/${total}</b> HS | ⚠️ Bỏ qua <b>${errors.length}</b> phiếu:</div>
                            <ul style="margin:6px 0 0 18px; padding:0;">${formatDanhSachLoiHtml(errors)}</ul>
                        </div>
                    `,
                autoCloseMs: errors.length === 0 ? 3500 : 0
            });
            return savedList;
            // 👇 ĐẶT ĐẾN ĐÂY
        }

        const phien = phieuOverride || window.OMR_CurrentSheet || window.OMR_CurrentResult || null;
        const rec = buildRecordFromCurrentOrItem(null, -1, phien);
        if (!phien && !rec.sbd && !rec.anh_goc_base64 && !rec.anh_cham_base64) {
            const msg = 'Chưa có dữ liệu phiếu đã quét/chấm để lưu.';
            log(`⚠️ ${msg}`, '#fbbf24');
            if (typeof Swal !== 'undefined') Swal.fire('Thiếu dữ liệu', msg, 'warning');
            else alert(msg);
            return null;
        }

        setTienTrinh(daCoNvTnTruoc ? '⏳ Đang cập nhật CSDL 1/1...' : '⏳ Đang lưu CSDL 1/1...');
        log(`💾 [1/1] Lưu SBD=${rec.sbd || '(trống)'} | Mã đề=${rec.ma_de || '(trống)'} | Điểm=${rec.tong_diem}`);
        const saved = await window.ham_26_11_4_luu_bai_cham_omr(rec);

        if (phien) {
            phien.anh_goc_path = saved.anh_goc_path;
            phien.anh_cham_path = saved.anh_cham_path;
            phien.drive_folder_id = saved.drive_folder_id;
            phien.omr_bai_cham_id = saved.id;
        }

        log(`✅ [1/1] Xong SBD=${saved.sbd || 'KoSBD-KoHoTen'}`, '#4ade80');
        // if (typeof Swal !== 'undefined') {
        //     Swal.fire({
        //         icon: 'success',
        //         title: daCoNvTnTruoc ? 'Đã cập nhật CSDL' : 'Đã lưu vào CSDL',
        //         text: `Phiếu ${saved.trang_thai_khop === 'da_khop' ? (saved.sbd || '') : 'KoSBD-KoHoTen'} — ${Number(saved.tong_diem).toFixed(2)} điểm`,
        //         timer: 1800,
        //         showConfirmButton: false
        //     });
        // }
        // return saved;
        // 👇 ĐẶT NGAY TẠI ĐÂY
        const labelHs = saved.trang_thai_khop === 'da_khop' ? (saved.sbd || '') : 'KoSBD-KoHoTen';
        const diemFmt = Number(saved.tong_diem || 0).toFixed(2).replace('.', ',');
        const msgLe = `Phiếu ${labelHs} — ${diemFmt} điểm`;

        await thongBaoHoanTatCsdl({
            ok: true,
            title: daCoNvTnTruoc ? 'Đã cập nhật CSDL' : 'Đã lưu vào CSDL',
            text: msgLe,
            autoCloseMs: 2500
        });
        return saved;
        // 👇 ĐẶT ĐẾN ĐÂY

    } catch (err) {
        const errMsg = err?.message || String(err);
        log(`❌ Lỗi lưu bài chấm OMR: ${errMsg}`, '#f87171');
        if (typeof Swal !== 'undefined') Swal.fire('Lỗi lưu CSDL', errMsg, 'error');
        else alert('❌ Lỗi lưu CSDL: ' + errMsg);
        return null;
    } finally {
        if (btn) {
            if (typeof window.ham_26_12_reset_nut_progress_bar === 'function') {
                window.ham_26_12_reset_nut_progress_bar(btn, true);
            }
            btn.disabled = false;
            btn.style.opacity = '1';
            if (typeof window.ham_26_12_cap_nhat_nhan_nut_luu_csdl === 'function') {
                window.ham_26_12_cap_nhat_nhan_nut_luu_csdl(window.OMR_CurrentTask);
            } else {
                btn.innerHTML = oldHtml || '💾 Lưu vào CSDL';
            }
            delete btn.dataset.savingLock;
        }
        window._omrSavingCsdl = false;
        window._omrBgSaveKeepAlive = false;
    }
};



// Gọi ngay sau khi mở giao diện chấm camera để bảo đảm bắt được mọi cú click
//window.ham_26_12_gan_log_click_luu_csdl();




// 👇 ĐẶT NGAY TẠI ĐÂY: helper hỏi xác nhận "Chấm lại" vs "Dùng kết quả vừa chấm"
window.ham_26_12_hoi_che_do_cham_truoc_tac_vu = async function (actionLabel = 'Lưu') {
    const items = Array.isArray(window.OMR_BatchItems) ? window.OMR_BatchItems : [];
    if (items.length <= 1) return 'reuse';

    const gradedCount = items.filter(it => it && it.graded).length;
    if (gradedCount === 0) return 'rescan';

    if (typeof Swal !== 'undefined') {
        const res = await Swal.fire({
            title: `⚡ Xác nhận trước khi ${actionLabel}`,
            html: `Đã có <b>${gradedCount}/${items.length}</b> phiếu có kết quả chấm.<br>Thầy muốn <b>Chấm lại 1 lượt</b> hay <b>Dùng kết quả vừa chấm</b>?`,
            icon: 'question',
            showCancelButton: true,
            showDenyButton: true,
            confirmButtonText: `🔄 Chấm lại rồi ${actionLabel}`,
            denyButtonText: `✅ Dùng kết quả vừa chấm`,
            cancelButtonText: 'Hủy',
            confirmButtonColor: '#fd7e14',
            denyButtonColor: '#198754'
        });
        if (res.isDismissed) return 'cancel';
        return res.isConfirmed ? 'rescan' : 'reuse';
    }

    const okRescan = confirm(
        `Đã có ${gradedCount}/${items.length} phiếu có kết quả chấm.\n` +
        `OK = Chấm lại rồi ${actionLabel}\n` +
        `Cancel = Dùng kết quả vừa chấm`
    );
    return okRescan ? 'rescan' : 'reuse';
};
// 👇 ĐẶT ĐẾN ĐÂY