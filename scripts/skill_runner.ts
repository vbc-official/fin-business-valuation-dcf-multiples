import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
