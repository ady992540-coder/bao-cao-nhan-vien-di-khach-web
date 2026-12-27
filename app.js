/* Báo cáo nhân viên đi khách & remit/commission từ 01/2025 — JS thuần */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const DS_TRANG_THAI_TONG_QUAN = [
    { value: "tat-ca", label: "Tất cả nhân viên" },
    { value: "cong-ty-can-tra-commission", label: "🟣 Công ty cần trả commission" },
    { value: "nhan-vien-chua-thay-remit", label: "🟡 Nhân viên chưa thấy remit" },
    { value: "co-dau-hieu-da-tra-commission", label: "🟢 Có dấu hiệu đã trả commission" },
    { value: "co-dau-hieu-da-gui-remit", label: "🔵 Có dấu hiệu đã gửi remit" },
  ];
  const DS_TRANG_THAI_CA = [
    { value: "tat-ca", label: "Tất cả ca" },
    { value: "Cần trả commission", label: "🟣 Cần trả commission" },
    { value: "Có dấu hiệu đã trả commission", label: "🟢 Có dấu hiệu đã trả commission" },
    { value: "Chưa thấy dấu hiệu remit", label: "🟡 Chưa thấy dấu hiệu remit" },
    { value: "Có dấu hiệu đã gửi remit", label: "🔵 Có dấu hiệu đã gửi remit" },
    { value: "Đã gửi remit (xác minh)", label: "🟢 Đã gửi remit (xác minh)" },
  ];
  const DS_TRANG_THAI_COMMISSION = [
    { value: "tat-ca", label: "Tất cả ca online" },
    { value: "Cần trả commission", label: "🟣 Cần trả commission" },
    { value: "Có dấu hiệu đã trả commission", label: "🟢 Có dấu hiệu đã trả commission" },
  ];
  const DS_TRANG_THAI_REMIT = [
    { value: "tat-ca", label: "Tất cả ca không online" },
    { value: "Chưa thấy dấu hiệu remit", label: "🟡 Chưa thấy dấu hiệu remit" },
    { value: "Có dấu hiệu đã gửi remit", label: "🔵 Có dấu hiệu đã gửi remit" },
    { value: "Đã gửi remit (xác minh)", label: "🟢 Đã gửi remit (xác minh)" },
  ];
  const DS_TAT_CA = [{ value: "tat-ca", label: "Tất cả" }];

  let duLieu = null;
  let tabHienTai = "tong-quan";

  function boDau(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  function thoatHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function dinhDangTien(n) {
    return Number(n || 0).toLocaleString("vi-VN") + " PHP";
  }

  function dinhDangSo(n) {
    return Number(n || 0).toLocaleString("vi-VN");
  }

  function dinhDangNgay(iso) {
    if (!iso) return "—";
    const p = String(iso).slice(0, 10).split("-");
    if (p.length !== 3) return String(iso);
    return p[2] + "/" + p[1] + "/" + p[0];
  }

  function dinhDangThang(ym) {
    if (!ym) return "—";
    const p = String(ym).slice(0, 7).split("-");
    if (p.length !== 2) return String(ym);
    return "Tháng " + p[1] + "/" + p[0];
  }

  function docBoLoc() {
    return {
      tu: ($("tuNgay").value || "").trim(),
      den: ($("denNgay").value || "").trim(),
      tim: boDau($("timKiem").value || "").trim(),
      trangThai: $("locTrangThai").value || "tat-ca",
      sapXep: $("sapXep").value || "ngay-moi",
    };
  }

  function trongKhoang(ngay, loc) {
    const n = String(ngay || "").slice(0, 10);
    if (!n) return false;
    if (loc.tu && n < loc.tu) return false;
    if (loc.den && n > loc.den) return false;
    return true;
  }

  function chuaTim(thay, loc) {
    if (!loc.tim) return true;
    return boDau(thay).includes(loc.tim);
  }

  function locCaTheoNgayTim(loc) {
    return (duLieu.ca_di_khach || []).filter((c) =>
      trongKhoang(c.ngay, loc) &&
      chuaTim([
        c.code, c.username, c.ten, c.dia_diem, c.goi_dich_vu,
        c.hinh_thuc, c.nghia_vu, c.trang_thai, c.ngay_vn,
      ].join(" "), loc)
    );
  }

  function locTienTheoNgayTim(loc) {
    return (duLieu.chuyen_tien || []).filter((t) =>
      trongKhoang(t.ngay, loc) &&
      chuaTim([t.code, t.username, t.ten, t.hinh_thuc, t.nguon,
        t.ngay_vn, t.so_tien].join(" "), loc)
    );
  }

  function linkChat(username) {
    const u = String(username || "").replace(/^@/, "").trim();
    if (!u || String(username).startsWith("ID:")) return "";
    return "https://t.me/" + encodeURIComponent(u);
  }

  function tenHienThi(c) {
    const nv = (duLieu.nhan_vien || []).find(
      (x) => String(x.username || "").toLowerCase() === String(c.username || "").toLowerCase()
    );
    return (nv && nv.ten) || c.ten || "";
  }

  function badgeHinhThuc(ht) {
    const s = boDau(ht);
    if (s.includes("online")) return "badge-xanh-duong";
    if (s.includes("tien mat")) return "badge-vang";
    return "badge-tim";
  }

  function badgeNghiaVu(nv) {
    return boDau(nv).includes("commission") ? "badge-tim" : "badge-vang";
  }

  function badgeTrangThai(tt) {
    if (tt === "Cần trả commission") return "badge-vang";
    if (tt === "Có dấu hiệu đã trả commission") return "badge-xanh";
    if (tt === "Chưa thấy dấu hiệu remit") return "badge-vang";
    if (tt === "Có dấu hiệu đã gửi remit") return "badge-xanh-duong";
    if (tt === "Đã gửi remit (xác minh)") return "badge-xanh";
    return "badge-xanh-duong";
  }

  function sapXepDanhSach(ds, loc, kieu) {
    const sx = loc.sapXep;
    const out = ds.slice();
    out.sort((a, b) => {
      if (sx === "ten-az") {
        return String(a.ten || "").localeCompare(String(b.ten || ""), "vi");
      }
      if (sx === "tien-giam" && typeof a.so_tien === "number") {
        return b.so_tien - a.so_tien;
      }
      if (sx === "ngay-cu") {
        return String(a.ngay || a.thang || "").localeCompare(String(b.ngay || b.thang || ""));
      }
      return String(b.ngay || b.thang || "").localeCompare(String(a.ngay || a.thang || ""));
    });
    return out;
  }

  function tongHopNhanVien(caList, tienList, loc) {
    const map = new Map();
    (caList || []).forEach((c) => {
      const khoa = String(c.username || "").toLowerCase();
      if (!map.has(khoa)) {
        const nv = (duLieu.nhan_vien || []).find(
          (x) => String(x.username || "").toLowerCase() === khoa
        ) || {};
        map.set(khoa, {
          code: nv.code || c.code || "",
          username: nv.username || c.username || "",
          ten: nv.ten || c.ten || "",
          link_chat: nv.link_chat || linkChat(c.username),
          so_ca: 0, so_ca_online: 0, so_ca_remit: 0,
          so_commission_can_tra: 0, so_commission_da_tra: 0,
          so_remit_chua: 0, so_remit_dau_hieu: 0, so_remit_xac_minh: 0,
          ngay_di_iso: "", ngay_di: "",
          tong_tien: 0, so_lan: 0,
          ngay_chuyen_iso: "", ngay_chuyen: "",
        });
      }
      const nv = map.get(khoa);
      if (!nv.code && c.code) nv.code = c.code;
      if (!nv.ten) nv.ten = tenHienThi(c);
      nv.so_ca += 1;
      if (c.online) {
        nv.so_ca_online += 1;
        if (c.trang_thai === "Cần trả commission") nv.so_commission_can_tra += 1;
        else if (c.trang_thai === "Có dấu hiệu đã trả commission") nv.so_commission_da_tra += 1;
      } else {
        nv.so_ca_remit += 1;
        if (c.trang_thai === "Chưa thấy dấu hiệu remit") nv.so_remit_chua += 1;
        else if (c.trang_thai === "Có dấu hiệu đã gửi remit") nv.so_remit_dau_hieu += 1;
        else if (c.trang_thai === "Đã gửi remit (xác minh)") nv.so_remit_xac_minh += 1;
      }
      if (!nv.ngay_di_iso || c.ngay > nv.ngay_di_iso) {
        nv.ngay_di_iso = c.ngay;
        nv.ngay_di = c.ngay_vn || dinhDangNgay(c.ngay);
      }
    });

    (tienList || []).forEach((t) => {
      const khoa = String(t.username || "").toLowerCase();
      if (!map.has(khoa)) {
        const nv = (duLieu.nhan_vien || []).find(
          (x) => String(x.username || "").toLowerCase() === khoa
        ) || {};
        map.set(khoa, {
          code: nv.code || t.code || "",
          username: nv.username || t.username || "",
          ten: nv.ten || t.ten || "",
          link_chat: nv.link_chat || linkChat(t.username),
          so_ca: 0, so_ca_online: 0, so_ca_remit: 0,
          so_commission_can_tra: 0, so_commission_da_tra: 0,
          so_remit_chua: 0, so_remit_dau_hieu: 0, so_remit_xac_minh: 0,
          ngay_di_iso: "", ngay_di: "",
          tong_tien: 0, so_lan: 0,
          ngay_chuyen_iso: "", ngay_chuyen: "",
        });
      }
      const nv = map.get(khoa);
      if (!nv.code && t.code) nv.code = t.code;
      if (!nv.ten && t.ten) nv.ten = t.ten;
      nv.tong_tien += Number(t.so_tien || 0);
      nv.so_lan += 1;
      if (!nv.ngay_chuyen_iso || t.ngay > nv.ngay_chuyen_iso) {
        nv.ngay_chuyen_iso = t.ngay;
        nv.ngay_chuyen = t.ngay_vn || dinhDangNgay(t.ngay);
      }
    });

    let ds = Array.from(map.values());
    ds.forEach((nv) => {
      const can = [];
      if (nv.so_commission_can_tra) can.push("Công ty cần trả commission");
      if (nv.so_remit_chua) can.push("Nhân viên chưa thấy remit");
      if (!can.length) {
        if (nv.so_commission_da_tra) can.push("Có dấu hiệu đã trả commission");
        if (nv.so_remit_dau_hieu || nv.so_remit_xac_minh) can.push("Có dấu hiệu đã gửi remit");
      }
      nv.trang_thai_tien = can.length ? can.join(" · ") : "Không có việc cần làm";
      nv.ten_hien = nv.ten || nv.username;
      nv.dang_can_commission = nv.so_commission_can_tra > 0;
      nv.dang_can_remit = nv.so_remit_chua > 0;
      nv.co_dau_hieu_commission = nv.so_commission_da_tra > 0;
      nv.co_dau_hieu_remit = nv.so_remit_dau_hieu > 0 || nv.so_remit_xac_minh > 0;
    });

    const tt = loc.trangThai;
    if (tt && tt !== "tat-ca") {
      ds = ds.filter((nv) => {
        if (tt === "cong-ty-can-tra-commission") return nv.dang_can_commission;
        if (tt === "nhan-vien-chua-thay-remit") return nv.dang_can_remit;
        if (tt === "co-dau-hieu-da-tra-commission") return nv.co_dau_hieu_commission;
        if (tt === "co-dau-hieu-da-gui-remit") return nv.co_dau_hieu_remit;
        return true;
      });
    }

    const sx = loc.sapXep;
    ds.sort((a, b) => {
      if (sx === "tien-giam") return b.tong_tien - a.tong_tien || b.so_ca - a.so_ca;
      if (sx === "ten-az") return a.ten_hien.localeCompare(b.ten_hien, "vi");
      if (sx === "ngay-cu") return (a.ngay_di_iso || "").localeCompare(b.ngay_di_iso || "");
      return (b.ngay_di_iso || "").localeCompare(a.ngay_di_iso || "") ||
        b.so_ca - a.so_ca;
    });
    return ds;
  }

  function veKPI(caList, tienList) {
    const dsNv = tongHopNhanVien(caList, tienList, {
      trangThai: "tat-ca", sapXep: "ngay-moi",
    });
    const online = caList.filter((c) => c.online).length;
    const remit = caList.length - online;
    const commCan = caList.filter((c) => c.trang_thai === "Cần trả commission").length;
    const commDa = caList.filter((c) => c.trang_thai === "Có dấu hiệu đã trả commission").length;
    const remitChua = caList.filter((c) => c.trang_thai === "Chưa thấy dấu hiệu remit").length;
    const remitDau = caList.filter((c) => c.trang_thai === "Có dấu hiệu đã gửi remit").length;
    const remitXac = caList.filter((c) => c.trang_thai === "Đã gửi remit (xác minh)").length;
    const tongTien = tienList.reduce((s, t) => s + Number(t.so_tien || 0), 0);
    const soNvDaChuyen = new Set(tienList.map((t) => String(t.username || "").toLowerCase())).size;

    const the = [
      ["🟠 Nhân viên đi khách", dinhDangSo(dsNv.length), "nhân viên có ca trong kỳ"],
      ["🟠 Ca đi khách", dinhDangSo(caList.length), `online ${dinhDangSo(online)} · không online ${dinhDangSo(remit)}`],
      ["🟣 Khách trả online → Công ty trả commission", dinhDangSo(online), `cần trả ${dinhDangSo(commCan)} · có dấu hiệu đã trả ${dinhDangSo(commDa)}`],
      ["🟡 Không online → Nhân viên gửi remit", dinhDangSo(remit), `chưa thấy dấu hiệu ${dinhDangSo(remitChua)} · có dấu hiệu ${dinhDangSo(remitDau)} · xác minh ${dinhDangSo(remitXac)}`],
      ["🟢 Remit đã xác minh", dinhDangTien(tongTien), `${dinhDangSo(tienList.length)} lần · ${dinhDangSo(soNvDaChuyen)} nhân viên`],
    ];
    $("kpi").innerHTML = the.map(([nhan, giaTri, phu]) => `
      <div class="stat">
        <span class="label">${thoatHtml(nhan)}</span>
        <span class="value">${thoatHtml(giaTri)}</span>
        <span class="phu">${thoatHtml(phu)}</span>
      </div>
    `).join("");
  }

  function veTongQuan(caList, tienList, loc) {
    const ds = tongHopNhanVien(caList, tienList, loc);
    const tbody = $("bangTongQuan").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="13" class="trong">Không có nhân viên khớp bộ lọc.</td></tr>';
      return;
    }
    tbody.innerHTML = ds.map((nv, i) => {
      const link = nv.link_chat || linkChat(nv.username);
      let badge = "badge-xanh";
      if (nv.dang_can_commission || nv.dang_can_remit) badge = "badge-vang";
      else if (nv.co_dau_hieu_commission || nv.co_dau_hieu_remit) badge = "badge-xanh-duong";
      return `
        <tr>
          <td class="so">${i + 1}</td>
          <td class="ten-an">${thoatHtml(nv.code || "—")}</td>
          <td class="ten-an">${link
            ? `<a href="${thoatHtml(link)}" target="_blank" rel="noopener">${thoatHtml(nv.username)}</a>`
            : thoatHtml(nv.username || "—")}</td>
          <td>${thoatHtml(nv.ten || "—")}</td>
          <td class="so">${dinhDangSo(nv.so_ca)}</td>
          <td class="so">${dinhDangSo(nv.so_ca_online)}</td>
          <td class="so">${dinhDangSo(nv.so_ca_remit)}</td>
          <td class="so">${dinhDangSo(nv.so_commission_can_tra)}</td>
          <td class="so">${dinhDangSo(nv.so_remit_chua)}</td>
          <td class="so">${dinhDangSo(nv.tong_tien)}</td>
          <td class="ten-an">${thoatHtml(nv.ngay_di || "—")}</td>
          <td><span class="badge ${badge}">${thoatHtml(nv.trang_thai_tien)}</span></td>
          <td><button class="btn nho" type="button" data-xem-ca="${thoatHtml(nv.username)}">Xem ca</button></td>
        </tr>
      `;
    }).join("");
  }

  function locTheoTrangThaiCa(ds, trangThai) {
    if (!trangThai || trangThai === "tat-ca") return ds;
    return ds.filter((c) => c.trang_thai === trangThai);
  }

  function chiTietHtml(c) {
    const bangChung = (c.bang_chung || []).map((b) => {
      const nhan = b.huong === "Tài khoản" ? "Tài khoản" : "Nhân viên";
      const lop = b.huong === "Tài khoản" ? "nhan-tk" : "nhan-nv";
      const lienKet = b.link
        ? ` <a href="${thoatHtml(b.link)}" target="_blank" rel="noopener">mở</a>` : "";
      return `<li><span class="gio">${thoatHtml(b.gio || "")}</span>
        <span class="${lop}">[${nhan}]</span> ${thoatHtml(b.noi_dung || "")}${lienKet}</li>`;
    }).join("");
    return bangChung
      ? `<ol class="ds-bang-chung">${bangChung}</ol>`
      : '<span class="ghi-chu">Không có tin nhắn bằng chứng chi tiết.</span>';
  }

  function veBangCa(tbodyId, ds, loc, cotNghiaVu) {
    ds = locTheoTrangThaiCa(ds, loc.trangThai);
    ds = sapXepDanhSach(ds, loc, "ca");
    const tbody = $(tbodyId).querySelector("tbody");
    const colspan = cotNghiaVu ? 11 : 9;
    if (!ds.length) {
      tbody.innerHTML = `<tr><td colspan="${colspan}" class="trong">Không có ca khớp bộ lọc.</td></tr>`;
      return;
    }
    const rows = [];
    ds.forEach((c, i) => {
      const link = c.link || "";
      const cot = [];
      cot.push(`<td class="ten-an">${thoatHtml(c.ngay_vn || dinhDangNgay(c.ngay))}</td>`);
      cot.push(`<td class="ten-an">${thoatHtml(c.code || "—")}</td>`);
      cot.push(`<td class="ten-an">${thoatHtml(c.username || "—")}</td>`);
      cot.push(`<td>${thoatHtml(c.ten || tenHienThi(c) || "—")}</td>`);
      cot.push(`<td><div class="mo-ta" title="${thoatHtml(c.dia_diem || "")}">${thoatHtml(c.dia_diem || "—")}</div></td>`);
      cot.push(`<td><div class="mo-ta" title="${thoatHtml(c.goi_dich_vu || "")}">${thoatHtml(c.goi_dich_vu || "—")}</div></td>`);
      if (cotNghiaVu) {
        cot.push(`<td><span class="badge ${badgeHinhThuc(c.hinh_thuc)}">${thoatHtml(c.hinh_thuc || "—")}</span></td>`);
        cot.push(`<td><span class="badge ${badgeNghiaVu(c.nghia_vu)}">${thoatHtml(c.nghia_vu || "—")}</span></td>`);
      }
      cot.push(`<td><span class="badge ${badgeTrangThai(c.trang_thai)}">${thoatHtml(c.trang_thai || "—")}</span></td>`);
      cot.push(`<td>${link
        ? `<a href="${thoatHtml(link)}" target="_blank" rel="noopener">Mở tin</a>` : "—"}</td>`);
      cot.push(`<td><button class="btn nho btn-chi-tiet" type="button" data-bang="${tbodyId}" data-chi-tiet="${i}" aria-expanded="false">▸ Chi tiết</button></td>`);
      rows.push(`<tr>${cot.join("")}</tr>`);
      rows.push(`<tr class="chi-tiet" data-chi-tiet-row="${tbodyId}-${i}" hidden><td colspan="${colspan}">${chiTietHtml(c)}</td></tr>`);
    });
    tbody.innerHTML = rows.join("");
  }

  function veTien(tienList, loc) {
    const ds = sapXepDanhSach(tienList, loc, "tien");
    const tbody = $("bangTien").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="trong">Không có remit xác minh nào khớp bộ lọc.</td></tr>';
      return;
    }
    tbody.innerHTML = ds.map((t) => `
      <tr>
        <td class="ten-an">${thoatHtml(t.ngay_vn || dinhDangNgay(t.ngay))}</td>
        <td class="ten-an">${thoatHtml(t.code || "—")}</td>
        <td class="ten-an">${thoatHtml(t.username || "—")}</td>
        <td>${thoatHtml(t.ten || "—")}</td>
        <td class="so">${dinhDangSo(t.so_tien)}</td>
        <td>${thoatHtml(t.hinh_thuc || "—")}</td>
        <td>${thoatHtml(t.nguon || "—")}</td>
        <td>${t.link
          ? `<a href="${thoatHtml(t.link)}" target="_blank" rel="noopener">Mở biên lai</a>` : "—"}</td>
      </tr>
    `).join("");
  }

  function gomTheoNgay(caList, tienList) {
    const map = new Map();
    function lay(ngay) {
      if (!map.has(ngay)) {
        map.set(ngay, {
          ngay, ngay_vn: dinhDangNgay(ngay), so_ca: 0, so_online: 0,
          so_remit: 0, comm_can: 0, remit_chua: 0, remit_xac: 0, so_tien: 0,
        });
      }
      return map.get(ngay);
    }
    caList.forEach((c) => {
      const d = lay(c.ngay);
      d.so_ca += 1;
      if (c.online) d.so_online += 1; else d.so_remit += 1;
      if (c.trang_thai === "Cần trả commission") d.comm_can += 1;
      if (c.trang_thai === "Chưa thấy dấu hiệu remit") d.remit_chua += 1;
      if (c.trang_thai === "Đã gửi remit (xác minh)") d.remit_xac += 1;
    });
    tienList.forEach((t) => {
      const d = lay(t.ngay);
      d.so_tien += Number(t.so_tien || 0);
    });
    return Array.from(map.values());
  }

  function gomTheoThang(caList, tienList) {
    const map = new Map();
    function lay(thang) {
      if (!map.has(thang)) {
        map.set(thang, {
          thang, so_ca: 0, so_online: 0, so_remit: 0, comm_can: 0,
          remit_chua: 0, remit_xac: 0, so_lan: 0, so_tien: 0,
        });
      }
      return map.get(thang);
    }
    caList.forEach((c) => {
      const m = lay(String(c.ngay).slice(0, 7));
      m.so_ca += 1;
      if (c.online) m.so_online += 1; else m.so_remit += 1;
      if (c.trang_thai === "Cần trả commission") m.comm_can += 1;
      if (c.trang_thai === "Chưa thấy dấu hiệu remit") m.remit_chua += 1;
      if (c.trang_thai === "Đã gửi remit (xác minh)") m.remit_xac += 1;
    });
    tienList.forEach((t) => {
      const m = lay(String(t.ngay).slice(0, 7));
      m.so_lan += 1;
      m.so_tien += Number(t.so_tien || 0);
    });
    return Array.from(map.values());
  }

  function veTheoNgay(caList, tienList, loc) {
    const ds = sapXepDanhSach(gomTheoNgay(caList, tienList), loc, "ngay");
    const tbody = $("bangNgay").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="trong">Không có dữ liệu theo ngày.</td></tr>';
      return;
    }
    tbody.innerHTML = ds.map((d) => `
      <tr>
        <td class="ten-an">${thoatHtml(d.ngay_vn)}</td>
        <td class="so">${dinhDangSo(d.so_ca)}</td>
        <td class="so">${dinhDangSo(d.so_online)}</td>
        <td class="so">${dinhDangSo(d.so_remit)}</td>
        <td class="so">${dinhDangSo(d.comm_can)}</td>
        <td class="so">${dinhDangSo(d.remit_chua)}</td>
        <td class="so">${dinhDangSo(d.remit_xac)}</td>
        <td class="so">${dinhDangSo(d.so_tien)}</td>
      </tr>
    `).join("");
  }

  function veTheoThang(caList, tienList, loc) {
    const ds = sapXepDanhSach(gomTheoThang(caList, tienList), loc, "thang");
    const tbody = $("bangThang").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="trong">Không có dữ liệu theo tháng.</td></tr>';
      return;
    }
    tbody.innerHTML = ds.map((m) => `
      <tr>
        <td class="ten-an">${thoatHtml(dinhDangThang(m.thang))}</td>
        <td class="so">${dinhDangSo(m.so_ca)}</td>
        <td class="so">${dinhDangSo(m.so_online)}</td>
        <td class="so">${dinhDangSo(m.so_remit)}</td>
        <td class="so">${dinhDangSo(m.comm_can)}</td>
        <td class="so">${dinhDangSo(m.remit_chua)}</td>
        <td class="so">${dinhDangSo(m.remit_xac)}</td>
        <td class="so">${dinhDangSo(m.so_lan)}</td>
        <td class="so">${dinhDangSo(m.so_tien)}</td>
      </tr>
    `).join("");
  }

  function capNhatTatCa() {
    if (!duLieu) return;
    const loc = docBoLoc();
    const caList = locCaTheoNgayTim(loc);
    const tienList = locTienTheoNgayTim(loc);

    veKPI(caList, tienList);
    veTongQuan(caList, tienList, loc);
    veBangCa("bangCa", caList, loc, true);
    veBangCa("bangCommission", caList.filter((c) => c.online), loc, false);
    veBangCa("bangRemit", caList.filter((c) => !c.online), loc, false);
    veTien(tienList, loc);
    veTheoNgay(caList, tienList, loc);
    veTheoThang(caList, tienList, loc);

    const dsNv = tongHopNhanVien(caList, tienList, { trangThai: "tat-ca" });
    const online = caList.filter((c) => c.online).length;
    const remit = caList.length - online;
    const tongTien = tienList.reduce((s, t) => s + Number(t.so_tien || 0), 0);
    $("ketQua").textContent =
      `🔵 Đang hiển thị: ${dinhDangSo(caList.length)} ca · ` +
      `${dinhDangSo(dsNv.length)} nhân viên · ` +
      `online → công ty trả commission ${dinhDangSo(online)} ca · ` +
      `không online → nhân viên gửi remit ${dinhDangSo(remit)} ca · ` +
      `remit xác minh ${dinhDangTien(tongTien)}`;
  }

  function capNhatLuaChonTrangThai() {
    const sel = $("locTrangThai");
    let ds = DS_TAT_CA;
    if (tabHienTai === "tong-quan") ds = DS_TRANG_THAI_TONG_QUAN;
    else if (tabHienTai === "ca-di-khach") ds = DS_TRANG_THAI_CA;
    else if (tabHienTai === "cong-ty-commission") ds = DS_TRANG_THAI_COMMISSION;
    else if (tabHienTai === "nhan-vien-remit") ds = DS_TRANG_THAI_REMIT;
    const cu = sel.value;
    sel.innerHTML = ds.map((o) =>
      `<option value="${thoatHtml(o.value)}">${thoatHtml(o.label)}</option>`).join("");
    sel.value = ds.some((o) => o.value === cu) ? cu : "tat-ca";
    sel.disabled = ds.length === 1;
  }

  function chonTab(tab) {
    tabHienTai = tab;
    document.querySelectorAll(".tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tab);
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === "tab-" + tab);
    });
    capNhatLuaChonTrangThai();
    capNhatTatCa();
  }

  function ganSuKien() {
    ["tuNgay", "denNgay", "timKiem", "locTrangThai", "sapXep"].forEach((id) => {
      $(id).addEventListener("input", capNhatTatCa);
      $(id).addEventListener("change", capNhatTatCa);
    });

    $("btnXoaLoc").addEventListener("click", () => {
      $("tuNgay").value = "";
      $("denNgay").value = "";
      $("timKiem").value = "";
      $("sapXep").value = "ngay-moi";
      $("locTrangThai").value = "tat-ca";
      capNhatTatCa();
    });

    $("btnIn").addEventListener("click", () => window.print());

    document.querySelectorAll(".tab").forEach((b) => {
      b.addEventListener("click", () => chonTab(b.dataset.tab));
    });

    document.addEventListener("click", (ev) => {
      const btnCa = ev.target.closest("[data-xem-ca]");
      if (btnCa) {
        const u = btnCa.getAttribute("data-xem-ca") || "";
        $("timKiem").value = u;
        $("locTrangThai").value = "tat-ca";
        chonTab("ca-di-khach");
        document.querySelector(".tabs").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const btnChiTiet = ev.target.closest("[data-chi-tiet]");
      if (btnChiTiet) {
        const bang = btnChiTiet.getAttribute("data-bang");
        const idx = btnChiTiet.getAttribute("data-chi-tiet");
        const row = document.querySelector(`[data-chi-tiet-row="${bang}-${idx}"]`);
        if (row) {
          const mo = row.hidden;
          row.hidden = !mo;
          btnChiTiet.setAttribute("aria-expanded", String(mo));
          btnChiTiet.textContent = mo ? "▾ Ẩn" : "▸ Chi tiết";
        }
      }
    });
  }

  function dienThongTinDauTrang() {
    const d = duLieu;
    $("moTa").textContent = d.mo_ta || "Báo cáo nhân viên đi khách và remit/commission.";
    $("kyBaoCao").textContent =
      `🔵 Kỳ báo cáo: ${dinhDangNgay(d.tu_ngay)} → ${dinhDangNgay(d.den_ngay)}` +
      (d.so_thang ? ` (${d.so_thang} tháng)` : "");
    $("capNhat").textContent = `🟡 Cập nhật: ${d.tao_luc || "—"}`;
    const sheet = d.sheet_url || "#";
    $("linkSheet").href = sheet;
    $("linkSheet2").href = sheet;
    if (sheet === "#") $("linkSheet").style.display = "none";
    if (d.ngay_min) $("tuNgay").min = d.ngay_min;
    if (d.ngay_max) $("denNgay").max = d.ngay_max;
  }

  async function khoiDong() {
    try {
      const resp = await fetch("data.json", { cache: "no-store" });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      duLieu = await resp.json();
    } catch (loi) {
      $("moTa").textContent = "🔴 Không tải được data.json: " + loi.message;
      $("ketQua").textContent = "🔴 Không tải được dữ liệu. Hãy tải lại trang.";
      return;
    }
    dienThongTinDauTrang();
    ganSuKien();
    capNhatLuaChonTrangThai();
    capNhatTatCa();
  }

  document.addEventListener("DOMContentLoaded", khoiDong);
})();
