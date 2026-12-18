#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="239"
SKILL_SLUG="fin-business-valuation-dcf-multiples"
REPO_URL="https://github.com/vbc-official/fin-business-valuation-dcf-multiples.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Mô hình tài chính 5 năm" "Dự phóng doanh thu, EBIT, khấu hao, thuế suất, CapEx và biến động vốn lưu động (NWC) trong 5 năm tới."
  printf '  - %s: %s\n' "Cơ cấu Nợ & Tiền mặt tại ngày định giá" "Tổng nợ vay chịu lãi (Total Debt), tiền và tương đương tiền (Cash), lợi ích cổ đông thiểu số để quy đổi từ EV sang Equity Value."
  printf '  - %s: %s\n' "Tham số WACC & Thị trường" "Lãi suất trái phiếu Chính phủ VN 10 năm (Risk-free Rate), Beta ngành, Phần bù rủi ro thị trường (ERP) và chi phí nợ vay sau thuế."
  printf '  - %s: %s\n' "Danh sách công ty/thương vụ so sánh" "Các công ty niêm yết cùng ngành tại Việt Nam/ASEAN hoặc các thương vụ M&A tương đồng về quy mô và biên lợi nhuận."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Mô hình định giá DCF chi tiết (FCFF, WACC, Terminal Value, Sensitivity Matrix)."
  printf '%s\n' "2. [ ] Bảng so sánh hệ số thị trường (Trading Comps & Precedent Transactions)."
  printf '%s\n' "3. [ ] Bảng cầu nối giá trị (EV-to-Equity Value Bridge) và Biểu đồ Football Field Valuation."
  printf '%s\n' "4. [ ] Báo cáo tóm tắt dải định giá khuyến nghị phục vụ đàm phán M&A hoặc gọi vốn."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --playbook)
    printf 'Workflow Playbook for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. Chuẩn hóa lợi nhuận lịch sử và loại trừ yếu tố bất thường"
  printf '   - %s\n' "Điều chỉnh các khoản thu nhập/chi phí một lần, giao dịch bên liên kết không theo giá thị trường hoặc lương chủ doanh nghiệp bất hợp lý để ra EBITDA chuẩn hóa."
  printf '   - %s\n' "Kiểm tra tính nhất quán của dòng tiền tự do doanh nghiệp (FCFF) trong mô hình dự phóng 5 năm."
  printf '%s\n' "2. Tính Chi phí sử dụng vốn bình quân gia quyền (WACC)"
  printf '   - %s\n' "Tính Chi phí vốn chủ sở hữu (Ke) theo mô hình CAPM, có cân nhắc phần bù rủi ro quy mô nhỏ (Size Premium) hoặc rủi ro thanh khoản cho công ty chưa niêm yết."
  printf '   - %s\n' "Tính WACC theo tỷ trọng vốn mục tiêu giữa Nợ vay (sau lá chắn thuế) và Vốn chủ sở hữu."
  printf '%s\n' "3. Xác định Giá trị cuối kỳ (Terminal Value) và Giá trị doanh nghiệp DCF"
  printf '   - %s\n' "Tính Terminal Value bằng cả 2 phương pháp: Tăng trưởng vĩnh viễn (Gordon Growth, g <= tăng trưởng GDP dài hạn) và Hệ số thoát (Exit EV/EBITDA Multiple)."
  printf '   - %s\n' "Chiết khấu toàn bộ FCFF 5 năm và Terminal Value về hiện tại theo WACC để ra Enterprise Value (EV)."
  printf '%s\n' "4. Định giá theo phương pháp Hệ số so sánh (Comparable Multiples)"
  printf '   - %s\n' "Thu thập hệ số EV/EBITDA, EV/Sales, P/E của nhóm công ty niêm yết tương đồng và áp dụng mức chiết khấu thiếu thanh khoản (DLOM 15-30%) nếu là công ty tư nhân."
  printf '   - %s\n' "Áp dụng hệ số trung vị (Median) lên chỉ tiêu tài chính của doanh nghiệp để ra dải EV tham chiếu."
  printf '%s\n' "5. Quy đổi Giá trị Vốn chủ sở hữu (Equity Bridge) và lập Biểu đồ Football Field"
  printf '   - %s\n' "Tính Equity Value = Enterprise Value - Tổng Nợ vay chịu lãi + Tiền mặt tự do."
  printf '   - %s\n' "Tổng hợp dải định giá từ các phương pháp (DCF, EV/EBITDA, P/E) vào biểu đồ Football Field kèm phân tích độ nhạy WACC vs Terminal Growth."
    printf '\nRules & Guardrails:\n'
  printf '  * %s\n' "WACC = (E / (D + E)) x Ke + (D / (D + E)) x Kd x (1 - Tax Rate)."
  printf '  * %s\n' "Ke (CAPM) = Rf + Beta x ERP + Alpha (Size / Specific Risk Premium)."
  printf '  * %s\n' "Terminal Value (Gordon Growth) = [FCFF(n) x (1 + g)] / (WACC - g)."
  printf '  * %s\n' "Equity Value = Enterprise Value (EV) - Total Debt + Cash & Cash Equivalents - Minority Interest."
    ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
