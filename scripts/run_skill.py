#!/usr/bin/env python3
"""Python runner and input validator for fin-business-valuation-dcf-multiples."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "239",
  "slug": "fin-business-valuation-dcf-multiples",
  "title": "Định giá doanh nghiệp bằng phương pháp DCF và hệ số so sánh (Multiples)",
  "description": "Thực hiện định giá doanh nghiệp toàn diện kết hợp phương pháp Chiết khấu dòng tiền tự do (DCF - Discounted Cash Flow) và So sánh hệ số thị trường (Trading & Transaction Multiples: EV/EBITDA, P/E, EV/Sales) phục vụ M&A, gọi vốn hoặc chuyển nhượng cổ phần.",
  "category": "Tài chính Doanh nghiệp, Dòng tiền & Gọi vốn",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Mô hình tài chính 5 năm",
      "detail": "Dự phóng doanh thu, EBIT, khấu hao, thuế suất, CapEx và biến động vốn lưu động (NWC) trong 5 năm tới."
    },
    {
      "field": "Cơ cấu Nợ & Tiền mặt tại ngày định giá",
      "detail": "Tổng nợ vay chịu lãi (Total Debt), tiền và tương đương tiền (Cash), lợi ích cổ đông thiểu số để quy đổi từ EV sang Equity Value."
    },
    {
      "field": "Tham số WACC & Thị trường",
      "detail": "Lãi suất trái phiếu Chính phủ VN 10 năm (Risk-free Rate), Beta ngành, Phần bù rủi ro thị trường (ERP) và chi phí nợ vay sau thuế."
    },
    {
      "field": "Danh sách công ty/thương vụ so sánh",
      "detail": "Các công ty niêm yết cùng ngành tại Việt Nam/ASEAN hoặc các thương vụ M&A tương đồng về quy mô và biên lợi nhuận."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Chuẩn hóa lợi nhuận lịch sử và loại trừ yếu tố bất thường",
      "actions": [
        "Điều chỉnh các khoản thu nhập/chi phí một lần, giao dịch bên liên kết không theo giá thị trường hoặc lương chủ doanh nghiệp bất hợp lý để ra EBITDA chuẩn hóa.",
        "Kiểm tra tính nhất quán của dòng tiền tự do doanh nghiệp (FCFF) trong mô hình dự phóng 5 năm."
      ]
    },
    {
      "stepTitle": "Tính Chi phí sử dụng vốn bình quân gia quyền (WACC)",
      "actions": [
        "Tính Chi phí vốn chủ sở hữu (Ke) theo mô hình CAPM, có cân nhắc phần bù rủi ro quy mô nhỏ (Size Premium) hoặc rủi ro thanh khoản cho công ty chưa niêm yết.",
        "Tính WACC theo tỷ trọng vốn mục tiêu giữa Nợ vay (sau lá chắn thuế) và Vốn chủ sở hữu."
      ]
    },
    {
      "stepTitle": "Xác định Giá trị cuối kỳ (Terminal Value) và Giá trị doanh nghiệp DCF",
      "actions": [
        "Tính Terminal Value bằng cả 2 phương pháp: Tăng trưởng vĩnh viễn (Gordon Growth, g <= tăng trưởng GDP dài hạn) và Hệ số thoát (Exit EV/EBITDA Multiple).",
        "Chiết khấu toàn bộ FCFF 5 năm và Terminal Value về hiện tại theo WACC để ra Enterprise Value (EV)."
      ]
    },
    {
      "stepTitle": "Định giá theo phương pháp Hệ số so sánh (Comparable Multiples)",
      "actions": [
        "Thu thập hệ số EV/EBITDA, EV/Sales, P/E của nhóm công ty niêm yết tương đồng và áp dụng mức chiết khấu thiếu thanh khoản (DLOM 15-30%) nếu là công ty tư nhân.",
        "Áp dụng hệ số trung vị (Median) lên chỉ tiêu tài chính của doanh nghiệp để ra dải EV tham chiếu."
      ]
    },
    {
      "stepTitle": "Quy đổi Giá trị Vốn chủ sở hữu (Equity Bridge) và lập Biểu đồ Football Field",
      "actions": [
        "Tính Equity Value = Enterprise Value - Tổng Nợ vay chịu lãi + Tiền mặt tự do.",
        "Tổng hợp dải định giá từ các phương pháp (DCF, EV/EBITDA, P/E) vào biểu đồ Football Field kèm phân tích độ nhạy WACC vs Terminal Growth."
      ]
    }
  ],
  "rules": [
    "WACC = (E / (D + E)) x Ke + (D / (D + E)) x Kd x (1 - Tax Rate).",
    "Ke (CAPM) = Rf + Beta x ERP + Alpha (Size / Specific Risk Premium).",
    "Terminal Value (Gordon Growth) = [FCFF(n) x (1 + g)] / (WACC - g).",
    "Equity Value = Enterprise Value (EV) - Total Debt + Cash & Cash Equivalents - Minority Interest."
  ],
  "pitfalls": [
    "Để tốc độ tăng trưởng vĩnh viễn (g) cao hơn tăng trưởng GDP dài hạn (ví dụ 8-10%/năm), dẫn đến Terminal Value chiếm tới 90% tổng định giá và phi thực tế.",
    "Lấy trực tiếp hệ số P/E của công ty niêm yết đầu ngành quy mô tỷ đô áp thẳng cho doanh nghiệp SME chưa niêm yết mà không chiết khấu thanh khoản và quy mô.",
    "Nhầm lẫn giữa Enterprise Value (EV) và Equity Value khi đàm phán giá bán cổ phần (quên trừ nợ vay hoặc quên cộng tiền mặt)."
  ],
  "checklist": [
    "Mô hình định giá DCF chi tiết (FCFF, WACC, Terminal Value, Sensitivity Matrix).",
    "Bảng so sánh hệ số thị trường (Trading Comps & Precedent Transactions).",
    "Bảng cầu nối giá trị (EV-to-Equity Value Bridge) và Biểu đồ Football Field Valuation.",
    "Báo cáo tóm tắt dải định giá khuyến nghị phục vụ đàm phán M&A hoặc gọi vốn."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
