#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
