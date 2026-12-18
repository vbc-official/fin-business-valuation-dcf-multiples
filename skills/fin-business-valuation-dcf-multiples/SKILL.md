---
name: fin-business-valuation-dcf-multiples
description: >-
  Kích hoạt khi: Doanh nghiệp chuẩn bị gọi vốn cổ phần (Private Equity / Strategic Investor), mua bán sáp nhập (M&A) hoặc thoái vốn cổ đông. Thực hiện định giá doanh nghiệp toàn diện kết hợp phương pháp Chiết khấu dòng tiền tự do (DCF - Discounted Cash Flow) và So sánh hệ số thị trường (Trading & Transaction Multiples: EV/EBITDA, P/E, EV/Sales) phục vụ M&A, gọi vốn hoặc chuyển nhượng cổ phần. Đầu ra: Mô hình định giá DCF chi tiết (FCFF, WACC, Terminal Value, Sensitivity Matrix).
---

# Định giá doanh nghiệp bằng phương pháp DCF và hệ số so sánh (Multiples)

> **Nhóm chuyên môn:** Tài chính Doanh nghiệp, Dòng tiền & Gọi vốn | **Repository:** `vbc-official/fin-business-valuation-dcf-multiples`

## 1. Khi nào kích hoạt
- Doanh nghiệp chuẩn bị gọi vốn cổ phần (Private Equity / Strategic Investor), mua bán sáp nhập (M&A) hoặc thoái vốn cổ đông.
- Hội đồng quản trị cần xác định dải giá trị hợp lý (Valuation Range) làm cơ sở đàm phán trên bàn thương lượng.
- Cần định giá lại doanh nghiệp để phát hành cổ phần nội bộ hoặc tái cấu trúc sở hữu.

## 2. Căn cứ pháp lý & Chuẩn nghiệp vụ
- Hệ thống Tiêu chuẩn Thẩm định giá Việt Nam (Thông tư 30/2024/TT-BTC, Thông tư 36/2024/TT-BTC về thẩm định giá doanh nghiệp).
- Chuẩn mực Định giá Quốc tế (IVS - International Valuation Standards) về 3 cách tiếp cận: Thu nhập (DCF), Thị trường (Multiples) và Tài sản.
- Mô hình định giá tài sản vốn (CAPM) tính chi phí vốn chủ sở hữu và WACC cho thị trường cận biên/mới nổi (Việt Nam).

## 3. Dữ liệu đầu vào cần thu thập
| Thông tin cần có | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Mô hình tài chính 5 năm** | Dự phóng doanh thu, EBIT, khấu hao, thuế suất, CapEx và biến động vốn lưu động (NWC) trong 5 năm tới. |
| **Cơ cấu Nợ & Tiền mặt tại ngày định giá** | Tổng nợ vay chịu lãi (Total Debt), tiền và tương đương tiền (Cash), lợi ích cổ đông thiểu số để quy đổi từ EV sang Equity Value. |
| **Tham số WACC & Thị trường** | Lãi suất trái phiếu Chính phủ VN 10 năm (Risk-free Rate), Beta ngành, Phần bù rủi ro thị trường (ERP) và chi phí nợ vay sau thuế. |
| **Danh sách công ty/thương vụ so sánh** | Các công ty niêm yết cùng ngành tại Việt Nam/ASEAN hoặc các thương vụ M&A tương đồng về quy mô và biên lợi nhuận. |

## 4. Quy trình thực hiện từng bước
### Bước 1: Chuẩn hóa lợi nhuận lịch sử và loại trừ yếu tố bất thường
  - Điều chỉnh các khoản thu nhập/chi phí một lần, giao dịch bên liên kết không theo giá thị trường hoặc lương chủ doanh nghiệp bất hợp lý để ra EBITDA chuẩn hóa.
  - Kiểm tra tính nhất quán của dòng tiền tự do doanh nghiệp (FCFF) trong mô hình dự phóng 5 năm.

### Bước 2: Tính Chi phí sử dụng vốn bình quân gia quyền (WACC)
  - Tính Chi phí vốn chủ sở hữu (Ke) theo mô hình CAPM, có cân nhắc phần bù rủi ro quy mô nhỏ (Size Premium) hoặc rủi ro thanh khoản cho công ty chưa niêm yết.
  - Tính WACC theo tỷ trọng vốn mục tiêu giữa Nợ vay (sau lá chắn thuế) và Vốn chủ sở hữu.

### Bước 3: Xác định Giá trị cuối kỳ (Terminal Value) và Giá trị doanh nghiệp DCF
  - Tính Terminal Value bằng cả 2 phương pháp: Tăng trưởng vĩnh viễn (Gordon Growth, g <= tăng trưởng GDP dài hạn) và Hệ số thoát (Exit EV/EBITDA Multiple).
  - Chiết khấu toàn bộ FCFF 5 năm và Terminal Value về hiện tại theo WACC để ra Enterprise Value (EV).

### Bước 4: Định giá theo phương pháp Hệ số so sánh (Comparable Multiples)
  - Thu thập hệ số EV/EBITDA, EV/Sales, P/E của nhóm công ty niêm yết tương đồng và áp dụng mức chiết khấu thiếu thanh khoản (DLOM 15-30%) nếu là công ty tư nhân.
  - Áp dụng hệ số trung vị (Median) lên chỉ tiêu tài chính của doanh nghiệp để ra dải EV tham chiếu.

### Bước 5: Quy đổi Giá trị Vốn chủ sở hữu (Equity Bridge) và lập Biểu đồ Football Field
  - Tính Equity Value = Enterprise Value - Tổng Nợ vay chịu lãi + Tiền mặt tự do.
  - Tổng hợp dải định giá từ các phương pháp (DCF, EV/EBITDA, P/E) vào biểu đồ Football Field kèm phân tích độ nhạy WACC vs Terminal Growth.

## 5. Công thức & Quy tắc kiểm soát
- WACC = (E / (D + E)) x Ke + (D / (D + E)) x Kd x (1 - Tax Rate).
- Ke (CAPM) = Rf + Beta x ERP + Alpha (Size / Specific Risk Premium).
- Terminal Value (Gordon Growth) = [FCFF(n) x (1 + g)] / (WACC - g).
- Equity Value = Enterprise Value (EV) - Total Debt + Cash & Cash Equivalents - Minority Interest.

## 6. Lỗi thường gặp & Checklist nghiệm thu
### Lỗi thực tế cần tránh
- [!] Để tốc độ tăng trưởng vĩnh viễn (g) cao hơn tăng trưởng GDP dài hạn (ví dụ 8-10%/năm), dẫn đến Terminal Value chiếm tới 90% tổng định giá và phi thực tế.
- [!] Lấy trực tiếp hệ số P/E của công ty niêm yết đầu ngành quy mô tỷ đô áp thẳng cho doanh nghiệp SME chưa niêm yết mà không chiết khấu thanh khoản và quy mô.
- [!] Nhầm lẫn giữa Enterprise Value (EV) và Equity Value khi đàm phán giá bán cổ phần (quên trừ nợ vay hoặc quên cộng tiền mặt).

### Checklist đầu ra bắt buộc
- [ ] Mô hình định giá DCF chi tiết (FCFF, WACC, Terminal Value, Sensitivity Matrix).
- [ ] Bảng so sánh hệ số thị trường (Trading Comps & Precedent Transactions).
- [ ] Bảng cầu nối giá trị (EV-to-Equity Value Bridge) và Biểu đồ Football Field Valuation.
- [ ] Báo cáo tóm tắt dải định giá khuyến nghị phục vụ đàm phán M&A hoặc gọi vốn.
