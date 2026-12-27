/* Báo cáo remit & commission theo dấu hiệu chat CSKH — JS thuần */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const DS_TRANG_THAI_TONG_QUAN = [
    { value: "tat-ca", label: "Tất cả nhân viên" },
    { value: "cho-remit", label: "🔴 Còn remit chưa có ảnh" },
    { value: "cho-commission", label: "🔴 Còn commission chưa có ảnh" },
    { value: "can-kiem-tra", label: "🟡 Còn ảnh chưa rõ số tiền" },
    { value: "du-anh", label: "🟢 Đã đủ ảnh bằng chứng" },
  ];
  const DS_TRANG_THAI_SU_KIEN = [
    { value: "tat-ca", label: "Tất cả trạng thái" },
    { value: "Đã gửi (có ảnh tiền)", label: "🟢 Đã gửi (có ảnh tiền)" },
    { value: "Đã trả (có ảnh tiền)", label: "🟢 Đã trả (có ảnh tiền)" },
    { value: "Có ảnh – chưa rõ số tiền", label: "🟡 Có ảnh – chưa rõ số tiền" },
    { value: "Chưa gửi (chưa có ảnh)", label: "🔴 Chưa gửi (chưa có ảnh)" },
    { value: "Chưa trả (chưa có ảnh)", label: "🔴 Chưa trả (chưa có ảnh)" },
  ];
  const DS_TAT_CA = [{ value: "tat-ca", label: "Tất cả" }];

  const COT_TONG_QUAN = [
    { t: "STT", so: true }, { t: "Mã NV" }, { t: "Username" }, { t: "Tên" },
    { t: "Tổng sự kiện", so: true }, { t: "Remit", so: true },
    { t: "Remit có ảnh tiền", so: true }, { t: "Remit chưa ảnh", so: true },
    { t: "Commission", so: true }, { t: "Commission có ảnh tiền", so: true },
    { t: "Commission chưa ảnh", so: true }, { t: "Ảnh chưa rõ tiền", so: true },
    { t: "Tiền remit ảnh (PHP)", so: true },
    { t: "Tiền commission ảnh (PHP)", so: true },
    { t: "Ngày gần nhất" }, { t: "Trạng thái" }, { t: "" },
  ];
  const COT_SU_KIEN = [
    { t: "Ngày" }, { t: "Giờ" }, { t: "Loại" }, { t: "Mã NV" },
    { t: "Username" }, { t: "Tên" }, { t: "Số liên quan" },
    { t: "Trạng thái" }, { t: "Ảnh" }, { t: "Số tiền (PHP)", so: true },
    { t: "Ghi chú" }, { t: "Link mốc" }, { t: "" },
  ];
  const COT_XAC_NHAN = [
    { t: "Ngày" }, { t: "Giờ" }, { t: "Loại" }, { t: "Mã NV" },
    { t: "Username" }, { t: "Tên" }, { t: "Số tiền (PHP)", so: true },
    { t: "Phương thức" }, { t: "Trích đoạn OCR" }, { t: "Link ảnh" },
    { t: "Link mốc" },
  ];
  const COT_THANG = [
    { t: "Tháng" }, { t: "Sự kiện remit", so: true },
    { t: "Remit có ảnh tiền", so: true }, { t: "Remit chưa ảnh", so: true },
    { t: "Sự kiện commission", so: true },
    { t: "Commission có ảnh tiền", so: true },
    { t: "Commission chưa ảnh", so: true },
    { t: "Ảnh chưa rõ tiền", so: true },
    { t: "Tiền remit từ ảnh (PHP)", so: true },
    { t: "Tiền commission từ ảnh (PHP)", so: true },
    { t: "Số nhân viên", so: true },
  ];
  const TABS = [
    {
      id: "tong-quan", nhan: "🟢 Tổng quan nhân viên",
      tieuDe: "🟢 Tổng quan nhân viên",
      ghiChu: "Dấu hiệu remit: CSKH gửi số GCash công ty 093 119 00 421. Dấu hiệu commission: nhân viên gửi số điện thoại vào chat CSKH. Có ảnh bằng chứng số tiền = đã gửi; chưa có ảnh = chưa gửi.",
      bang: "bangTongQuan", cot: COT_TONG_QUAN,
    },
    {
      id: "su-kien", nhan: "🟠 Tất cả sự kiện",
      tieuDe: "🟠 Tất cả sự kiện",
      ghiChu: "Mỗi dòng là một mốc dấu hiệu. Bấm Chi tiết để xem ảnh bằng chứng, số tiền OCR và nội dung tin mốc.",
      bang: "bangSuKien", cot: COT_SU_KIEN,
    },
    {
      id: "commission", nhan: "🟣 Công ty gửi commission",
      tieuDe: "🟣 Công ty gửi commission (nhân viên gửi số điện thoại)",
      ghiChu: "Mốc là tin nhân viên gửi số điện thoại vào chat CSKH. Sau mốc có ảnh bằng chứng số tiền = đã trả; chưa có ảnh = chưa trả.",
      bang: "bangCommission", cot: COT_SU_KIEN,
    },
    {
      id: "remit", nhan: "🟡 Nhân viên gửi remit",
      tieuDe: "🟡 Nhân viên gửi remit (CSKH gửi số GCash công ty)",
      ghiChu: "Mốc là tin CSKH gửi số GCash công ty 093 119 00 421. Sau mốc có ảnh bằng chứng số tiền = đã gửi; chưa có ảnh = chưa gửi.",
      bang: "bangRemit", cot: COT_SU_KIEN,
    },
    {
      id: "chua-anh", nhan: "🔴 Chưa có ảnh",
      tieuDe: "🔴 Chưa có ảnh bằng chứng",
      ghiChu: "Các sự kiện chưa thấy ảnh của phía đối diện trong vòng 7 ngày sau mốc: nhân viên chưa gửi remit hoặc công ty chưa gửi commission.",
      bang: "bangChuaAnh", cot: COT_SU_KIEN,
    },
    {
      id: "anh-chua-ro", nhan: "🟡 Ảnh chưa rõ số tiền",
      tieuDe: "🟡 Ảnh chưa rõ số tiền",
      ghiChu: "Có ảnh sau mốc nhưng OCR chưa đọc được số tiền hoặc ảnh không phải biên lai chuyển tiền. Bấm Chi tiết để mở ảnh kiểm tra.",
      bang: "bangAnhChuaRo", cot: COT_SU_KIEN,
    },
    {
      id: "xac-nhan", nhan: "🟢 Đã xác nhận qua ảnh",
      tieuDe: "🟢 Đã xác nhận qua ảnh",
      ghiChu: "Các sự kiện có ảnh chuyển tiền và OCR đọc được số tiền. Bấm mở ảnh để đối chiếu.",
      bang: "bangXacNhan", cot: COT_XAC_NHAN,
    },
    {
      id: "theo-thang", nhan: "🟣 Theo tháng",
      tieuDe: "🟣 Theo tháng",
      ghiChu: "Tổng hợp theo tháng từ các sự kiện đang hiển thị sau bộ lọc.",
      bang: "bangThang", cot: COT_THANG,
    },
  ];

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

  function locSuKien(loc) {
    return (duLieu.su_kien || []).filter((s) =>
      trongKhoang(s.ngay, loc) &&
      chuaTim([
        s.code, s.username, s.ten, s.so_lien_quan, s.noi_dung_moc,
        s.trang_thai, s.chat_luong_anh, s.ghi_chu, s.ngu_canh, s.loai,
        s.ngay_vn, s.gio, s.so_tien,
      ].join(" "), loc)
    );
  }

  function sapXepDanhSach(ds, loc) {
    const sx = loc.sapXep;
    const out = ds.slice();
    out.sort((a, b) => {
      if (sx === "ten-az") {
        return String(a.ten || a.username || "").localeCompare(
          String(b.ten || b.username || ""), "vi");
      }
      if (sx === "tien-giam") {
        return Number(b.so_tien || 0) - Number(a.so_tien || 0);
      }
      if (sx === "ngay-cu") {
        return String(a.thoi_gian || "").localeCompare(
          String(b.thoi_gian || ""));
      }
      return String(b.thoi_gian || "").localeCompare(
        String(a.thoi_gian || ""));
    });
    return out;
  }

  function badgeLoai(loai) {
    return loai === "remit" ? "badge-vang" : "badge-tim";
  }

  function tenLoai(loai) {
    return loai === "remit" ? "Nhân viên gửi remit" : "Công ty gửi commission";
  }

  function badgeTrangThai(tt) {
    const s = String(tt || "");
    if (s.includes("Đã gửi") || s.includes("Đã trả")) return "badge-xanh";
    if (s.includes("chưa rõ")) return "badge-vang";
    if (s.includes("Chưa gửi") || s.includes("Chưa trả")) return "badge-do";
    return "badge-xanh-duong";
  }

  function badgeChatLuong(cl) {
    const s = String(cl || "");
    if (s === "Ảnh có số tiền") return "badge-xanh";
    if (s.includes("chưa rõ")) return "badge-vang";
    if (s === "Chưa có ảnh") return "badge-do";
    return "badge-xanh-duong";
  }

  function taoBang(id, cot) {
    const the = (cot || []).map((c) =>
      `<th${c.so ? ' class="so"' : ''}>${thoatHtml(c.t || c)}</th>`).join("");
    return `<table id="${thoatHtml(id)}"><thead><tr>${the}</tr></thead><tbody></tbody></table>`;
  }

  function dungGiaoDien() {
    $("thanhTab").innerHTML = TABS.map((t, i) =>
      `<button class="tab${i === 0 ? ' active' : ''}" data-tab="${thoatHtml(t.id)}" role="tab" type="button">${thoatHtml(t.nhan)}</button>`
    ).join("");
    $("khuBang").innerHTML = TABS.map((t, i) =>
      `<section id="tab-${thoatHtml(t.id)}" class="tab-panel${i === 0 ? ' active' : ''}" role="tabpanel">` +
      `<h2>${thoatHtml(t.tieuDe)}</h2>` +
      `<p class="ghi-chu">${thoatHtml(t.ghiChu)}</p>` +
      `<div class="bang-cuon">${taoBang(t.bang, t.cot)}</div>` +
      `</section>`
    ).join("");
  }

  function tongHopNhanVien(dsSuKien) {
    const map = new Map();
    (dsSuKien || []).forEach((s) => {
      const khoa = String(s.username || "").toLowerCase();
      if (!map.has(khoa)) {
        map.set(khoa, {
          code: s.code || "",
          username: s.username || "",
          ten: s.ten || "",
          link_chat: s.link_chat || "",
          so_su_kien: 0,
          so_remit: 0, so_remit_co_anh: 0, so_remit_chua_anh: 0,
          so_commission: 0, so_commission_co_anh: 0,
          so_commission_chua_anh: 0, so_anh_chua_ro: 0,
          tong_tien_anh_remit: 0, tong_tien_anh_commission: 0,
          ngay_gan_nhat: "", ngay_gan_nhat_iso: "",
        });
      }
      const nv = map.get(khoa);
      if (!nv.code && s.code) nv.code = s.code;
      if (!nv.ten && s.ten) nv.ten = s.ten;
      if (!nv.link_chat && s.link_chat) nv.link_chat = s.link_chat;
      nv.so_su_kien += 1;
      if (s.loai === "remit") {
        nv.so_remit += 1;
        if (s.co_anh_tien) {
          nv.so_remit_co_anh += 1;
          nv.tong_tien_anh_remit += Number(s.so_tien || 0);
        } else if (!s.co_anh) {
          nv.so_remit_chua_anh += 1;
        }
      } else {
        nv.so_commission += 1;
        if (s.co_anh_tien) {
          nv.so_commission_co_anh += 1;
          nv.tong_tien_anh_commission += Number(s.so_tien || 0);
        } else if (!s.co_anh) {
          nv.so_commission_chua_anh += 1;
        }
      }
      if (s.co_anh && !s.co_anh_tien) nv.so_anh_chua_ro += 1;
      if (!nv.ngay_gan_nhat_iso || s.ngay > nv.ngay_gan_nhat_iso) {
        nv.ngay_gan_nhat_iso = s.ngay;
        nv.ngay_gan_nhat = s.ngay_vn || dinhDangNgay(s.ngay);
      }
    });
    let ds = Array.from(map.values());
    ds.forEach((nv) => {
      const can = [];
      if (nv.so_remit_chua_anh) can.push("Còn remit chưa có ảnh");
      if (nv.so_commission_chua_anh) can.push("Còn commission chưa có ảnh");
      if (nv.so_anh_chua_ro) can.push("Còn ảnh chưa rõ số tiền");
      nv.trang_thai = can.length ? can.join(" · ") : "Đã đủ ảnh bằng chứng";
      nv.dang_cho_remit = nv.so_remit_chua_anh > 0;
      nv.dang_cho_commission = nv.so_commission_chua_anh > 0;
      nv.can_kiem_tra = nv.so_anh_chua_ro > 0;
      nv.da_du_anh = !nv.dang_cho_remit && !nv.dang_cho_commission &&
        !nv.can_kiem_tra;
      nv.ten_hien = nv.ten || nv.username;
    });
    return ds;
  }

  function locNhanVien(ds, loc) {
    const tt = loc.trangThai;
    if (tt && tt !== "tat-ca") {
      ds = ds.filter((nv) => {
        if (tt === "cho-remit") return nv.dang_cho_remit;
        if (tt === "cho-commission") return nv.dang_cho_commission;
        if (tt === "can-kiem-tra") return nv.can_kiem_tra;
        if (tt === "du-anh") return nv.da_du_anh;
        return true;
      });
    }
    const sx = loc.sapXep;
    ds.sort((a, b) => {
      if (sx === "tien-giam") {
        return (b.tong_tien_anh_remit + b.tong_tien_anh_commission) -
          (a.tong_tien_anh_remit + a.tong_tien_anh_commission) ||
          b.so_su_kien - a.so_su_kien;
      }
      if (sx === "ten-az") return a.ten_hien.localeCompare(b.ten_hien, "vi");
      if (sx === "ngay-cu") {
        return (a.ngay_gan_nhat_iso || "").localeCompare(
          b.ngay_gan_nhat_iso || "");
      }
      return (b.ngay_gan_nhat_iso || "").localeCompare(
        a.ngay_gan_nhat_iso || "") || b.so_su_kien - a.so_su_kien;
    });
    return ds;
  }

  function veKPI(dsSuKien) {
    const remit = dsSuKien.filter((s) => s.loai === "remit");
    const comm = dsSuKien.filter((s) => s.loai === "commission");
    const remitTien = remit.filter((s) => s.co_anh_tien);
    const commTien = comm.filter((s) => s.co_anh_tien);
    const chuaAnh = dsSuKien.filter((s) => !s.co_anh);
    const anhChuaRo = dsSuKien.filter((s) => s.co_anh && !s.co_anh_tien);
    const xacNhan = dsSuKien.filter((s) => s.co_anh_tien);
    const tienRemit = remitTien.reduce((t, s) => t + Number(s.so_tien || 0), 0);
    const tienComm = commTien.reduce((t, s) => t + Number(s.so_tien || 0), 0);
    const soAnh = dsSuKien.reduce((t, s) => t + Number(s.so_anh || 0), 0);

    const the = [
      ["🟡 Nhân viên cần gửi remit", dinhDangSo(remit.length),
        `có ảnh tiền ${dinhDangSo(remitTien.length)} · chưa ảnh ${dinhDangSo(remit.length - remitTien.length - remit.filter((s) => s.co_anh && !s.co_anh_tien).length)} · ảnh chưa rõ ${dinhDangSo(remit.filter((s) => s.co_anh && !s.co_anh_tien).length)}`],
      ["🟣 Công ty cần gửi commission", dinhDangSo(comm.length),
        `có ảnh tiền ${dinhDangSo(commTien.length)} · chưa ảnh ${dinhDangSo(comm.length - commTien.length - comm.filter((s) => s.co_anh && !s.co_anh_tien).length)} · ảnh chưa rõ ${dinhDangSo(comm.filter((s) => s.co_anh && !s.co_anh_tien).length)}`],
      ["🟢 Có ảnh xác nhận số tiền", dinhDangSo(xacNhan.length),
        `${dinhDangSo(soAnh)} ảnh bằng chứng đã tải`],
      ["🔴 Chưa có ảnh", dinhDangSo(chuaAnh.length),
        "chưa thấy ảnh sau 7 ngày"],
      ["🟡 Ảnh chưa rõ số tiền", dinhDangSo(anhChuaRo.length),
        "cần mở ảnh kiểm tra"],
      ["🔵 Tiền đọc từ ảnh", dinhDangTien(tienRemit + tienComm),
        `remit ${dinhDangSo(tienRemit)} · commission ${dinhDangSo(tienComm)}`],
    ];
    $("kpi").innerHTML = the.map(([nhan, giaTri, phu]) => `
      <div class="stat">
        <span class="label">${thoatHtml(nhan)}</span>
        <span class="value">${thoatHtml(giaTri)}</span>
        <span class="phu">${thoatHtml(phu)}</span>
      </div>
    `).join("");
  }

  function veTongQuan(dsSuKien, loc) {
    let ds = tongHopNhanVien(dsSuKien);
    ds = locNhanVien(ds, loc);
    const tbody = $("bangTongQuan").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="17" class="trong">Không có nhân viên khớp bộ lọc.</td></tr>';
      return;
    }
    tbody.innerHTML = ds.map((nv, i) => {
      const link = nv.link_chat ||
        (String(nv.username || "").startsWith("@")
          ? "https://t.me/" + encodeURIComponent(nv.username.slice(1))
          : "");
      let badge = "badge-xanh";
      if (nv.dang_cho_remit || nv.dang_cho_commission) badge = "badge-do";
      else if (nv.can_kiem_tra) badge = "badge-vang";
      return `
        <tr>
          <td class="so">${i + 1}</td>
          <td class="ten-an">${thoatHtml(nv.code || "—")}</td>
          <td class="ten-an">${link
            ? `<a href="${thoatHtml(link)}" target="_blank" rel="noopener">${thoatHtml(nv.username)}</a>`
            : thoatHtml(nv.username || "—")}</td>
          <td>${thoatHtml(nv.ten || "—")}</td>
          <td class="so">${dinhDangSo(nv.so_su_kien)}</td>
          <td class="so">${dinhDangSo(nv.so_remit)}</td>
          <td class="so">${dinhDangSo(nv.so_remit_co_anh)}</td>
          <td class="so">${dinhDangSo(nv.so_remit_chua_anh)}</td>
          <td class="so">${dinhDangSo(nv.so_commission)}</td>
          <td class="so">${dinhDangSo(nv.so_commission_co_anh)}</td>
          <td class="so">${dinhDangSo(nv.so_commission_chua_anh)}</td>
          <td class="so">${dinhDangSo(nv.so_anh_chua_ro)}</td>
          <td class="so">${dinhDangSo(nv.tong_tien_anh_remit)}</td>
          <td class="so">${dinhDangSo(nv.tong_tien_anh_commission)}</td>
          <td class="ten-an">${thoatHtml(nv.ngay_gan_nhat || "—")}</td>
          <td><span class="badge ${badge}">${thoatHtml(nv.trang_thai)}</span></td>
          <td><button class="btn nho" type="button" data-xem-nhanvien="${thoatHtml(nv.username)}">Xem sự kiện</button></td>
        </tr>
      `;
    }).join("");
  }

  function chiTietHtml(s) {
    const anh = (s.anh || []).map((a) => {
      const lop = a.loai_anh === "Ảnh chuyển tiền" ? "nhan-tk" : "nhan-nv";
      const tien = a.so_tien ? ` · <b>${dinhDangSo(a.so_tien)} PHP</b>` : "";
      const pt = a.phuong_thuc ? ` · ${thoatHtml(a.phuong_thuc)}` : "";
      const link = a.link
        ? ` <a href="${thoatHtml(a.link)}" target="_blank" rel="noopener">mở ảnh</a>` : "";
      const cap = a.caption ? ` · ${thoatHtml(a.caption)}` : "";
      return `<li><span class="gio">${thoatHtml(a.gio || a.thoi_gian || "")}</span>
        <span class="${lop}">[${thoatHtml(a.loai_anh || "Ảnh")}]</span>${tien}${pt}${cap}
        ${a.trich_doan ? `<div class="gio">OCR: ${thoatHtml(a.trich_doan)}</div>` : ""}${link}</li>`;
    }).join("");
    const moc = `<div class="gio">Nội dung mốc: ${thoatHtml(s.noi_dung_moc || "")}</div>`;
    const nguCanh = s.ngu_canh
      ? `<div class="gio">Ngữ cảnh: ${thoatHtml(s.ngu_canh)}</div>` : "";
    return `${moc}${nguCanh}${anh
      ? `<ol class="ds-bang-chung">${anh}</ol>`
      : '<span class="ghi-chu">Chưa có ảnh bằng chứng sau mốc.</span>'}`;
  }

  function veBangSuKien(tbodyId, ds, loc, locTrangThai = true) {
    ds = sapXepDanhSach(ds, loc);
    if (locTrangThai && loc.trangThai && loc.trangThai !== "tat-ca") {
      ds = ds.filter((s) => s.trang_thai === loc.trangThai);
    }
    const tbody = $(tbodyId).querySelector("tbody");
    const colspan = 13;
    if (!ds.length) {
      tbody.innerHTML = `<tr><td colspan="${colspan}" class="trong">Không có sự kiện khớp bộ lọc.</td></tr>`;
      return;
    }
    const rows = [];
    ds.forEach((s, i) => {
      const linkChat = s.link_chat ||
        (String(s.username || "").startsWith("@")
          ? "https://t.me/" + encodeURIComponent(s.username.slice(1))
          : "");
      const uHtml = linkChat
        ? `<a href="${thoatHtml(linkChat)}" target="_blank" rel="noopener">${thoatHtml(s.username || "—")}</a>`
        : thoatHtml(s.username || "—");
      const mocHtml = s.link_moc
        ? `<a href="${thoatHtml(s.link_moc)}" target="_blank" rel="noopener">Mở tin</a>` : "—";
      rows.push(`<tr>
        <td class="ten-an">${thoatHtml(s.ngay_vn || dinhDangNgay(s.ngay))}</td>
        <td class="ten-an">${thoatHtml(s.gio || "")}</td>
        <td><span class="badge ${badgeLoai(s.loai)}">${thoatHtml(tenLoai(s.loai))}</span></td>
        <td class="ten-an">${thoatHtml(s.code || "—")}</td>
        <td class="ten-an">${uHtml}</td>
        <td>${thoatHtml(s.ten || "—")}</td>
        <td class="ten-an">${thoatHtml(s.so_lien_quan || "—")}</td>
        <td><span class="badge ${badgeTrangThai(s.trang_thai)}">${thoatHtml(s.trang_thai || "—")}</span></td>
        <td><span class="badge ${badgeChatLuong(s.chat_luong_anh)}">${thoatHtml(s.chat_luong_anh || "—")}</span>
          <span class="gio"> ${dinhDangSo(s.so_anh)} ảnh</span></td>
        <td class="so">${s.so_tien ? dinhDangSo(s.so_tien) : "—"}</td>
        <td><div class="mo-ta" title="${thoatHtml(s.ghi_chu || "")}">${thoatHtml(s.ghi_chu || "—")}</div></td>
        <td>${mocHtml}</td>
        <td><button class="btn nho btn-chi-tiet" type="button" data-bang="${tbodyId}" data-chi-tiet="${i}" aria-expanded="false">▸ Chi tiết</button></td>
      </tr>`);
      rows.push(`<tr class="chi-tiet" data-chi-tiet-row="${tbodyId}-${i}" hidden><td colspan="${colspan}">${chiTietHtml(s)}</td></tr>`);
    });
    tbody.innerHTML = rows.join("");
  }

  function veXacNhan(ds, loc) {
    ds = sapXepDanhSach(ds, loc);
    const tbody = $("bangXacNhan").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="11" class="trong">Không có sự kiện đã xác nhận qua ảnh.</td></tr>';
      return;
    }
    tbody.innerHTML = ds.map((s) => {
      const a = (s.anh || []).find((x) =>
        Number(x.so_tien || 0) > 0 && x.loai_anh === "Ảnh chuyển tiền") ||
        (s.anh || [])[0] || {};
      return `
      <tr>
        <td class="ten-an">${thoatHtml(s.ngay_vn || dinhDangNgay(s.ngay))}</td>
        <td class="ten-an">${thoatHtml(s.gio || "")}</td>
        <td><span class="badge ${badgeLoai(s.loai)}">${thoatHtml(tenLoai(s.loai))}</span></td>
        <td class="ten-an">${thoatHtml(s.code || "—")}</td>
        <td class="ten-an">${thoatHtml(s.username || "—")}</td>
        <td>${thoatHtml(s.ten || "—")}</td>
        <td class="so">${dinhDangSo(s.so_tien)}</td>
        <td>${thoatHtml(a.phuong_thuc || "—")}</td>
        <td><div class="mo-ta" title="${thoatHtml(a.trich_doan || "")}">${thoatHtml(a.trich_doan || "—")}</div></td>
        <td>${s.link_anh
          ? `<a href="${thoatHtml(s.link_anh)}" target="_blank" rel="noopener">Mở ảnh</a>` : "—"}</td>
        <td>${s.link_moc
          ? `<a href="${thoatHtml(s.link_moc)}" target="_blank" rel="noopener">Mở tin</a>` : "—"}</td>
      </tr>
    `;
    }).join("");
  }

  function veTheoThang(ds, loc) {
    const map = new Map();
    function lay(thang) {
      if (!map.has(thang)) {
        map.set(thang, {
          thang, so_remit: 0, remit_tien: 0, remit_chua: 0,
          so_commission: 0, comm_tien: 0, comm_chua: 0,
          anh_chua_ro: 0, tien_remit: 0, tien_comm: 0, users: new Set(),
        });
      }
      return map.get(thang);
    }
    ds.forEach((s) => {
      const m = lay(String(s.ngay || "").slice(0, 7));
      m.users.add(String(s.username || "").toLowerCase());
      if (s.loai === "remit") {
        m.so_remit += 1;
        if (s.co_anh_tien) {
          m.remit_tien += 1;
          m.tien_remit += Number(s.so_tien || 0);
        } else if (!s.co_anh) {
          m.remit_chua += 1;
        }
      } else {
        m.so_commission += 1;
        if (s.co_anh_tien) {
          m.comm_tien += 1;
          m.tien_comm += Number(s.so_tien || 0);
        } else if (!s.co_anh) {
          m.comm_chua += 1;
        }
      }
      if (s.co_anh && !s.co_anh_tien) m.anh_chua_ro += 1;
    });
    let dsThang = Array.from(map.values());
    if (loc.sapXep === "ngay-cu") dsThang.sort((a, b) => a.thang.localeCompare(b.thang));
    else dsThang.sort((a, b) => b.thang.localeCompare(a.thang));
    const tbody = $("bangThang").querySelector("tbody");
    if (!dsThang.length) {
      tbody.innerHTML = '<tr><td colspan="11" class="trong">Không có dữ liệu theo tháng.</td></tr>';
      return;
    }
    tbody.innerHTML = dsThang.map((m) => `
      <tr>
        <td class="ten-an">${thoatHtml(dinhDangThang(m.thang))}</td>
        <td class="so">${dinhDangSo(m.so_remit)}</td>
        <td class="so">${dinhDangSo(m.remit_tien)}</td>
        <td class="so">${dinhDangSo(m.remit_chua)}</td>
        <td class="so">${dinhDangSo(m.so_commission)}</td>
        <td class="so">${dinhDangSo(m.comm_tien)}</td>
        <td class="so">${dinhDangSo(m.comm_chua)}</td>
        <td class="so">${dinhDangSo(m.anh_chua_ro)}</td>
        <td class="so">${dinhDangSo(m.tien_remit)}</td>
        <td class="so">${dinhDangSo(m.tien_comm)}</td>
        <td class="so">${dinhDangSo(m.users.size)}</td>
      </tr>
    `).join("");
  }

  function capNhatLuaChonTrangThai() {
    const sel = $("locTrangThai");
    let ds = DS_TAT_CA;
    if (tabHienTai === "tong-quan") ds = DS_TRANG_THAI_TONG_QUAN;
    else if (["su-kien", "commission", "remit", "chua-anh", "anh-chua-ro"]
      .includes(tabHienTai)) ds = DS_TRANG_THAI_SU_KIEN;
    const cu = sel.value;
    sel.innerHTML = ds.map((o) =>
      `<option value="${thoatHtml(o.value)}">${thoatHtml(o.label)}</option>`).join("");
    sel.value = ds.some((o) => o.value === cu) ? cu : "tat-ca";
    sel.disabled = ds.length === 1;
  }

  function capNhatTatCa() {
    if (!duLieu) return;
    const loc = docBoLoc();
    const ds = locSuKien(loc);

    veKPI(ds);
    veTongQuan(ds, loc);
    veBangSuKien("bangSuKien", ds, loc);
    veBangSuKien("bangCommission",
      ds.filter((s) => s.loai === "commission"), loc);
    veBangSuKien("bangRemit", ds.filter((s) => s.loai === "remit"), loc);
    veBangSuKien("bangChuaAnh", ds.filter((s) => !s.co_anh), loc);
    veBangSuKien("bangAnhChuaRo",
      ds.filter((s) => s.co_anh && !s.co_anh_tien), loc);
    veXacNhan(ds.filter((s) => s.co_anh_tien), loc);
    veTheoThang(ds, loc);

    const nv = tongHopNhanVien(ds);
    const remit = ds.filter((s) => s.loai === "remit");
    const comm = ds.filter((s) => s.loai === "commission");
    $("ketQua").textContent =
      `🔵 Đang hiển thị: ${dinhDangSo(ds.length)} sự kiện · ` +
      `${dinhDangSo(nv.length)} nhân viên · ` +
      `remit ${dinhDangSo(remit.length)} (có ảnh tiền ${dinhDangSo(remit.filter((s) => s.co_anh_tien).length)}) · ` +
      `commission ${dinhDangSo(comm.length)} (có ảnh tiền ${dinhDangSo(comm.filter((s) => s.co_anh_tien).length)}) · ` +
      `chưa ảnh ${dinhDangSo(ds.filter((s) => !s.co_anh).length)} · ` +
      `ảnh chưa rõ tiền ${dinhDangSo(ds.filter((s) => s.co_anh && !s.co_anh_tien).length)}`;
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
      const btnNv = ev.target.closest("[data-xem-nhanvien]");
      if (btnNv) {
        const u = btnNv.getAttribute("data-xem-nhanvien") || "";
        $("timKiem").value = u;
        $("locTrangThai").value = "tat-ca";
        chonTab("su-kien");
        document.querySelector(".tabs").scrollIntoView(
          { behavior: "smooth", block: "start" });
        return;
      }
      const btnChiTiet = ev.target.closest("[data-chi-tiet]");
      if (btnChiTiet) {
        const bang = btnChiTiet.getAttribute("data-bang");
        const idx = btnChiTiet.getAttribute("data-chi-tiet");
        const row = document.querySelector(
          `[data-chi-tiet-row="${bang}-${idx}"]`);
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
    $("moTa").textContent = d.mo_ta ||
      "Báo cáo remit và commission theo dấu hiệu chat CSKH.";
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
    dungGiaoDien();
    ganSuKien();
    capNhatLuaChonTrangThai();
    capNhatTatCa();
  }

  document.addEventListener("DOMContentLoaded", khoiDong);
})();
