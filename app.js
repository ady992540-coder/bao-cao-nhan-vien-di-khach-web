/* Báo cáo nhân viên đi khách & tiền đã chuyển 30 ngày — JS thuần */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const TRANG_THAI_TONG_QUAN = [
    { value: "tat-ca", label: "Tất cả nhân viên" },
    { value: "da-chuyen", label: "🟢 Đã chuyển tiền" },
    { value: "chua-thay", label: "🟡 Chưa thấy chuyển tiền" },
    { value: "chi-online", label: "🔵 Chỉ khách trả online" },
  ];
  const TRANG_THAI_CA = [
    { value: "tat-ca", label: "Tất cả ca" },
    { value: "khach-online", label: "🔵 Khách trả online" },
    { value: "thu-tien-mat", label: "🟠 Thu tiền mặt" },
    { value: "chua-ro", label: "🟡 Chưa rõ" },
  ];
  const TRANG_THAI_TAT_CA = [{ value: "tat-ca", label: "Tất cả" }];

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
    const so = Number(n || 0);
    return so.toLocaleString("vi-VN") + " PHP";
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
      chuaTim(
        [c.code, c.username, c.ten, c.dia_diem, c.goi_dich_vu,
          c.hinh_thuc, c.trang_thai, c.ngay_vn].join(" "),
        loc
      )
    );
  }

  function locTienTheoNgayTim(loc) {
    return (duLieu.chuyen_tien || []).filter((t) =>
      trongKhoang(t.ngay, loc) &&
      chuaTim(
        [t.code, t.username, t.ten, t.hinh_thuc, t.ngay_vn, t.so_tien].join(" "),
        loc
      )
    );
  }

  function tenHienThiNhanVien(item) {
    const nv = (duLieu.nhan_vien || []).find(
      (x) => String(x.username || "").toLowerCase() === String(item.username || "").toLowerCase()
    );
    return (nv && nv.ten) || item.ten || "";
  }

  function linkChat(username) {
    const u = String(username || "").replace(/^@/, "").trim();
    return u ? "https://t.me/" + encodeURIComponent(u) : "";
  }

  function tongHopNhanVien(caList, tienList, loc) {
    const map = new Map();
    function lay(username) {
      const khoa = String(username || "").toLowerCase();
      if (!map.has(khoa)) {
        const nv = (duLieu.nhan_vien || []).find(
          (x) => String(x.username || "").toLowerCase() === khoa
        ) || {};
        map.set(khoa, {
          code: nv.code || "",
          username: nv.username || username || "",
          ten: nv.ten || "",
          link_chat: nv.link_chat || linkChat(username),
          so_ca: 0,
          so_ca_online: 0,
          so_ca_tien_mat: 0,
          so_ca_chua_ro: 0,
          ngay_di_khach_gan_nhat: "",
          ngay_di_khach_iso: "",
          tong_tien: 0,
          so_lan: 0,
          ngay_chuyen_gan_nhat: "",
          ngay_chuyen_iso: "",
        });
      }
      return map.get(khoa);
    }

    caList.forEach((c) => {
      const nv = lay(c.username);
      if (!nv.code && c.code) nv.code = c.code;
      if (!nv.ten && c.ten) nv.ten = tenHienThiNhanVien(c);
      nv.so_ca += 1;
      const ht = boDau(c.hinh_thuc || "");
      if (ht.includes("online")) nv.so_ca_online += 1;
      else if (ht.includes("thu tien mat")) nv.so_ca_tien_mat += 1;
      else nv.so_ca_chua_ro += 1;
      if (!nv.ngay_di_khach_iso || c.ngay > nv.ngay_di_khach_iso) {
        nv.ngay_di_khach_iso = c.ngay;
        nv.ngay_di_khach_gan_nhat = c.ngay_vn || dinhDangNgay(c.ngay);
      }
    });

    tienList.forEach((t) => {
      const nv = lay(t.username);
      if (!nv.code && t.code) nv.code = t.code;
      if (!nv.ten && t.ten) nv.ten = t.ten;
      nv.tong_tien += Number(t.so_tien || 0);
      nv.so_lan += 1;
      if (!nv.ngay_chuyen_iso || t.ngay > nv.ngay_chuyen_iso) {
        nv.ngay_chuyen_iso = t.ngay;
        nv.ngay_chuyen_gan_nhat = t.ngay_vn || dinhDangNgay(t.ngay);
      }
    });

    let ds = Array.from(map.values());
    ds.forEach((nv) => {
      if (nv.tong_tien > 0) {
        nv.trang_thai_ma = "da-chuyen";
        nv.trang_thai = "Đã chuyển tiền";
      } else if (nv.so_ca_tien_mat > 0 || nv.so_ca_chua_ro > 0) {
        nv.trang_thai_ma = "chua-thay";
        nv.trang_thai = "Chưa thấy chuyển tiền";
      } else {
        nv.trang_thai_ma = "chi-online";
        nv.trang_thai = "Chỉ khách trả online";
      }
      nv.ten_hien = nv.ten || nv.username;
    });

    if (loc.trangThai && loc.trangThai !== "tat-ca") {
      ds = ds.filter((nv) => nv.trang_thai_ma === loc.trangThai);
    }

    const sx = loc.sapXep;
    ds.sort((a, b) => {
      if (sx === "tien-giam") return b.tong_tien - a.tong_tien || b.so_ca - a.so_ca;
      if (sx === "ten-az") return a.ten_hien.localeCompare(b.ten_hien, "vi");
      if (sx === "ngay-cu") return (a.ngay_di_khach_iso || "").localeCompare(b.ngay_di_khach_iso || "");
      return (b.ngay_di_khach_iso || "").localeCompare(a.ngay_di_khach_iso || "") ||
        b.tong_tien - a.tong_tien;
    });
    return ds;
  }

  function sapXepDanhSach(ds, loc, kieu) {
    const sx = loc.sapXep;
    const out = ds.slice();
    out.sort((a, b) => {
      if (sx === "ten-az" && kieu === "nhan-vien") {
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

  function veKPI(caList, tienList) {
    const dsNv = tongHopNhanVien(caList, tienList, {
      trangThai: "tat-ca", sapXep: "ngay-moi",
    });
    const soNv = dsNv.length;
    const soCa = caList.length;
    const soOnline = caList.filter((c) => boDau(c.hinh_thuc).includes("online")).length;
    const soTienMat = caList.filter((c) => boDau(c.hinh_thuc).includes("thu tien mat")).length;
    const tongTien = tienList.reduce((s, t) => s + Number(t.so_tien || 0), 0);
    const soNvDaChuyen = new Set(tienList.map((t) => String(t.username || "").toLowerCase())).size;
    const soNvChuaThay = dsNv.filter((n) => n.trang_thai_ma === "chua-thay").length;
    const soNvChiOnline = dsNv.filter((n) => n.trang_thai_ma === "chi-online").length;

    const the = [
      ["🟠 Nhân viên đi khách", dinhDangSo(soNv), "nhân viên có ca trong kỳ"],
      ["🟠 Ca đi khách", dinhDangSo(soCa), `online ${dinhDangSo(soOnline)} · tiền mặt ${dinhDangSo(soTienMat)}`],
      ["🟢 Tiền đã chuyển", dinhDangTien(tongTien), `${dinhDangSo(soNvDaChuyen)} người · ${dinhDangSo(tienList.length)} lần`],
      ["🟡 Chưa thấy chuyển tiền", dinhDangSo(soNvChuaThay), "có ca thu tiền mặt / chưa rõ"],
      ["🔵 Chỉ khách trả online", dinhDangSo(soNvChiOnline), "không cần nhân viên remit"],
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
      const badge = nv.trang_thai_ma === "da-chuyen" ? "badge-xanh"
        : nv.trang_thai_ma === "chua-thay" ? "badge-vang" : "badge-xanh-duong";
      const link = nv.link_chat || linkChat(nv.username);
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
          <td class="so">${dinhDangSo(nv.so_ca_tien_mat + nv.so_ca_chua_ro)}</td>
          <td class="ten-an">${thoatHtml(nv.ngay_di_khach_gan_nhat || "—")}</td>
          <td class="so">${dinhDangSo(nv.tong_tien)}</td>
          <td class="so">${dinhDangSo(nv.so_lan)}</td>
          <td class="ten-an">${thoatHtml(nv.ngay_chuyen_gan_nhat || "—")}</td>
          <td><span class="badge ${badge}">${thoatHtml(nv.trang_thai)}</span></td>
          <td><button class="btn nho" type="button" data-xem-ca="${thoatHtml(nv.username)}">Xem ca</button></td>
        </tr>
      `;
    }).join("");
  }

  function locCaTheoTrangThai(caList, trangThai) {
    if (!trangThai || trangThai === "tat-ca") return caList;
    return caList.filter((c) => {
      const ht = boDau(c.hinh_thuc);
      if (trangThai === "khach-online") return ht.includes("online");
      if (trangThai === "thu-tien-mat") return ht.includes("thu tien mat");
      if (trangThai === "chua-ro") return !ht.includes("online") && !ht.includes("thu tien mat");
      return true;
    });
  }

  function veCa(caList, loc) {
    let ds = locCaTheoTrangThai(caList, loc.trangThai);
    ds = sapXepDanhSach(ds, loc, "ca");
    const tbody = $("bangCa").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="10" class="trong">Không có ca đi khách khớp bộ lọc.</td></tr>';
      return;
    }
    const rows = [];
    ds.forEach((c, i) => {
      const ht = boDau(c.hinh_thuc);
      const badge = ht.includes("online") ? "badge-xanh-duong"
        : ht.includes("thu tien mat") ? "badge-vang" : "badge-tim";
      const link = c.link || "";
      const bangChung = (c.bang_chung || []).map((b) => {
        const nhan = b.huong === "Tài khoản" ? "Tài khoản" : "Nhân viên";
        const lop = b.huong === "Tài khoản" ? "nhan-tk" : "nhan-nv";
        const lienKet = b.link
          ? ` <a href="${thoatHtml(b.link)}" target="_blank" rel="noopener">mở</a>` : "";
        return `<li><span class="gio">${thoatHtml(b.gio || "")}</span>
          <span class="${lop}">[${nhan}]</span> ${thoatHtml(b.noi_dung || "")}${lienKet}</li>`;
      }).join("");
      rows.push(`
        <tr>
          <td class="ten-an">${thoatHtml(c.ngay_vn || dinhDangNgay(c.ngay))}</td>
          <td class="ten-an">${thoatHtml(c.code || "—")}</td>
          <td class="ten-an">${thoatHtml(c.username || "—")}</td>
          <td>${thoatHtml(c.ten || tenHienThiNhanVien(c) || "—")}</td>
          <td><div class="mo-ta" title="${thoatHtml(c.dia_diem || "")}">${thoatHtml(c.dia_diem || "—")}</div></td>
          <td><div class="mo-ta" title="${thoatHtml(c.goi_dich_vu || "")}">${thoatHtml(c.goi_dich_vu || "—")}</div></td>
          <td><span class="badge ${badge}">${thoatHtml(c.hinh_thuc || "—")}</span></td>
          <td>${thoatHtml(c.trang_thai || "—")}</td>
          <td>${link
            ? `<a href="${thoatHtml(link)}" target="_blank" rel="noopener">Mở tin</a>`
            : "—"}</td>
          <td><button class="btn nho btn-chi-tiet" type="button" data-chi-tiet="${i}" aria-expanded="false">▸ Chi tiết</button></td>
        </tr>
        <tr class="chi-tiet" data-chi-tiet-row="${i}" hidden>
          <td colspan="10">
            ${bangChung
              ? `<ol class="ds-bang-chung">${bangChung}</ol>`
              : '<span class="ghi-chu">Không có tin nhắn bằng chứng chi tiết.</span>'}
          </td>
        </tr>
      `);
    });
    tbody.innerHTML = rows.join("");
  }

  function veTien(tienList, loc) {
    const ds = sapXepDanhSach(tienList, loc, "tien");
    const tbody = $("bangTien").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="trong">Không có lần chuyển tiền nào khớp bộ lọc.</td></tr>';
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
        <td>${t.link
          ? `<a href="${thoatHtml(t.link)}" target="_blank" rel="noopener">Mở biên lai</a>`
          : "—"}</td>
      </tr>
    `).join("");
  }

  function gomTheoNgay(caList, tienList) {
    const map = new Map();
    function lay(ngay) {
      if (!map.has(ngay)) {
        map.set(ngay, {
          ngay, ngay_vn: dinhDangNgay(ngay), so_ca: 0,
          so_online: 0, so_tien_mat: 0, so_lan: 0, so_tien: 0,
        });
      }
      return map.get(ngay);
    }
    caList.forEach((c) => {
      const d = lay(c.ngay);
      d.so_ca += 1;
      const ht = boDau(c.hinh_thuc);
      if (ht.includes("online")) d.so_online += 1;
      else if (ht.includes("thu tien mat")) d.so_tien_mat += 1;
    });
    tienList.forEach((t) => {
      const d = lay(t.ngay);
      d.so_lan += 1;
      d.so_tien += Number(t.so_tien || 0);
    });
    return Array.from(map.values());
  }

  function gomTheoThang(caList, tienList) {
    const map = new Map();
    function lay(thang) {
      if (!map.has(thang)) {
        map.set(thang, {
          thang, so_ca: 0, nhan_vien: new Set(), so_lan: 0, so_tien: 0,
        });
      }
      return map.get(thang);
    }
    caList.forEach((c) => {
      const m = lay(String(c.ngay).slice(0, 7));
      m.so_ca += 1;
      m.nhan_vien.add(String(c.username || "").toLowerCase());
    });
    tienList.forEach((t) => {
      const m = lay(String(t.ngay).slice(0, 7));
      m.so_lan += 1;
      m.so_tien += Number(t.so_tien || 0);
    });
    return Array.from(map.values()).map((m) => ({
      thang: m.thang,
      so_ca: m.so_ca,
      so_nhan_vien: m.nhan_vien.size,
      so_lan: m.so_lan,
      so_tien: m.so_tien,
    }));
  }

  function veTheoNgay(caList, tienList, loc) {
    const ds = sapXepDanhSach(gomTheoNgay(caList, tienList), loc, "ngay");
    const tbody = $("bangNgay").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="trong">Không có dữ liệu theo ngày.</td></tr>';
      return;
    }
    tbody.innerHTML = ds.map((d) => `
      <tr>
        <td class="ten-an">${thoatHtml(d.ngay_vn)}</td>
        <td class="so">${dinhDangSo(d.so_ca)}</td>
        <td class="so">${dinhDangSo(d.so_online)}</td>
        <td class="so">${dinhDangSo(d.so_tien_mat)}</td>
        <td class="so">${dinhDangSo(d.so_lan)}</td>
        <td class="so">${dinhDangSo(d.so_tien)}</td>
      </tr>
    `).join("");
  }

  function veTheoThang(caList, tienList, loc) {
    const ds = sapXepDanhSach(gomTheoThang(caList, tienList), loc, "thang");
    const tbody = $("bangThang").querySelector("tbody");
    if (!ds.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="trong">Không có dữ liệu theo tháng.</td></tr>';
      return;
    }
    tbody.innerHTML = ds.map((m) => `
      <tr>
        <td class="ten-an">${thoatHtml(dinhDangThang(m.thang))}</td>
        <td class="so">${dinhDangSo(m.so_ca)}</td>
        <td class="so">${dinhDangSo(m.so_nhan_vien)}</td>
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
    veCa(caList, loc);
    veTien(tienList, loc);
    veTheoNgay(caList, tienList, loc);
    veTheoThang(caList, tienList, loc);

    const dsNv = tongHopNhanVien(caList, tienList, { trangThai: "tat-ca" });
    const tongTien = tienList.reduce((s, t) => s + Number(t.so_tien || 0), 0);
    $("ketQua").textContent =
      `🔵 Đang hiển thị: ${dinhDangSo(caList.length)} ca · ` +
      `${dinhDangSo(dsNv.length)} nhân viên · ` +
      `${dinhDangSo(tienList.length)} lần chuyển tiền · ` +
      `${dinhDangTien(tongTien)}`;
  }

  function capNhatLuaChonTrangThai() {
    const sel = $("locTrangThai");
    const ds = tabHienTai === "tong-quan" ? TRANG_THAI_TONG_QUAN
      : tabHienTai === "ca-di-khach" ? TRANG_THAI_CA
        : TRANG_THAI_TAT_CA;
    const cu = sel.value;
    sel.innerHTML = ds.map((o) =>
      `<option value="${o.value}">${thoatHtml(o.label)}</option>`).join("");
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
        const idx = btnChiTiet.getAttribute("data-chi-tiet");
        const row = document.querySelector(`[data-chi-tiet-row="${idx}"]`);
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
    $("moTa").textContent = d.mo_ta || "Báo cáo nhân viên đi khách và tiền đã chuyển trong 30 ngày gần nhất.";
    const tu = d.tu_ngay || "";
    const den = d.den_ngay || d.ngay_bao_cao || "";
    $("kyBaoCao").textContent = `🔵 Kỳ báo cáo: ${dinhDangNgay(tu)} → ${dinhDangNgay(den)} (${d.so_ngay || 30} ngày)`;
    $("capNhat").textContent = `🟡 Cập nhật: ${d.tao_luc || "—"}`;
    const sheet = d.sheet_url || "#";
    $("linkSheet").href = sheet;
    $("linkSheet2").href = sheet;
    if (sheet === "#") {
      $("linkSheet").style.display = "none";
    }
    if (d.ngay_min) {
      $("tuNgay").min = d.ngay_min;
    }
    if (d.ngay_max) {
      $("denNgay").max = d.ngay_max;
    }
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
