# Báo cáo nhân viên đi khách & remit/commission từ 01/2025

Website tĩnh (HTML/CSS/JS thuần) hiển thị:

- Nhân viên có ca đi khách từ tháng 01/2025 đến tháng hiện tại.
- Khách trả online → công ty trả commission cho nhân viên.
- Không trả online → nhân viên gửi remit về công ty.
- Remit đã xác minh bằng biên lai ảnh / tin hệ thống.
- Bộ lọc theo khoảng ngày, tìm kiếm theo mã nhân viên / username / tên / địa điểm.
- Tổng hợp theo ngày và theo tháng.
- Nút **📗 Mở Google Sheet** để xem báo cáo gốc.

## Dữ liệu

- `data.json` được sinh tự động bởi `trien_khai_bao_cao_nhan_vien_di_khach.py`.
- Nguồn: tin nhắn nhân viên từ 01/2025 đến nay của 2 tài khoản CSKH
  (`_tin_nhan_vien_2025_nay.json`), đối chiếu biên lai remit đã kiểm tra ảnh
  và tin hệ thống (`bao_cao_nhan_vien_gui_tien_30n.py`).
- Không chứa mật khẩu, token hay API key.

## Chạy thử local

```bash
python -m http.server 8080 --directory deploy_bao_cao_nhan_vien_di_khach
# Mở http://127.0.0.1:8080/
```

## Triển khai

```bash
python -X utf8 trien_khai_bao_cao_nhan_vien_di_khach.py
```

Script sẽ tạo/cập nhật repo GitHub public và Static Site miễn phí trên Render
(tài khoản chưa có service đang chạy: `church.massintentions@gmail.com`).
