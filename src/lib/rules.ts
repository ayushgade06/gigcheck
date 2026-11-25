import { LINKS } from "./constants.ts";
import { normalizeWithMap, toOriginal } from "./ground.ts";

export type RuleId =
  | "ADVANCE_FEE"
  | "ACCOUNT_LENDING"
  | "TASK_COMMISSION"
  | "BORROW_MONEY"
  | "IMPERSONATION"
  | "CRYPTO_GIFTCARD"
  | "PERSONAL_DATA"
  | "TOO_GOOD_PAY"
  | "VAGUE_EMPLOYER"
  | "RUSHED_HIRING"
  | "URGENCY"
  | "OFF_PLATFORM";

export type Bi = { en: string; zh: string };

export type Rule = {
  id: RuleId;
  weight: number;
  critical: boolean;
  title: Bi;
  why: Bi;
  patterns: { en: RegExp[]; zh: RegExp[] };
  source: { label: Bi; url: string };
};

export type Hit = { ruleId: RuleId; start: number; end: number; quote: string; origin: "regex" | "ai" };

// Patterns run on normalised text (NFKC, lower-case, single spaces), so they are written lower-case
// with half-width characters. Bounded gaps ([^.\n]{0,N}) only; no nested quantifiers.
export const RULES: Rule[] = [
  {
    id: "ADVANCE_FEE",
    weight: 60,
    critical: true,
    title: { en: "Asks you to pay before you work", zh: "要你未開工先俾錢" },
    why: {
      en: "Real employers don't charge you a deposit, training or admin fee to start. Police list upfront fees as a common sign of employment fraud.",
      zh: "正常僱主唔會要你交按金、培訓費或者手續費先開工。警方將「先付費」列為求職騙案常見手法。",
    },
    patterns: {
      en: [
        /\b(?:registration|admin(?:istration)?|training|joining|membership|processing|uniform|activation) fees?\b/iu,
        /\b(?:refundable|security) deposit\b/iu,
        /\b(?:pay|transfer|send|submit)\b[^.\n]{0,30}\b(?:deposit|fee)\b/iu,
        /\bstarter kit\b/iu,
      ],
      zh: [
        /按金|手續費|手续费|培訓費|培训费|報名費|报名费|入職費|入职费|保證金|保证金|行政費|行政费|會籍費|激活費/u,
        /先(?:交|付|俾|畀|繳|缴|過數|转账|轉賬)/u,
      ],
    },
    source: { label: { en: "HK Police: Employment fraud", zh: "香港警察：求職騙案" }, url: LINKS.policeEmployment },
  },
  {
    id: "ACCOUNT_LENDING",
    weight: 70,
    critical: true,
    title: { en: "Wants to use your bank account", zh: "想借用你嘅銀行戶口" },
    why: {
      en: "Letting others use your account to receive and move money makes you a money mule. Money laundering carries up to 14 years' jail and a HK$5M fine.",
      zh: "俾人用你個戶口收錢再轉走，你就係「傀儡戶口」。洗黑錢最高可判監14年及罰款500萬港元。",
    },
    patterns: {
      en: [
        /\b(?:rent|lend|borrow|sell|use|hand over|provide|open)\b[^.\n]{0,25}\b(?:bank account|bank card|atm card|fps|payme|online banking)/iu,
        /\breceive (?:and|&|then) (?:transfer|forward|send) (?:the |that )?(?:money|funds|payments?|it|them)\b/iu,
        /\b(?:transfer|forward|send|pass) (?:the |that )?(?:money|funds|payments?) (?:on |onward |out )?to (?:our|the company|my|another|designated)\b/iu,
        /\b(?:transfer|forward) (?:it|them) (?:on )?to (?:our|the company|another|designated)\b/iu,
        /\b(?:receive|collect)\b[^.\n]{0,30}\b(?:into|in|to) your (?:bank )?account\b/iu,
        /\bonline banking (?:login|password|details)\b/iu,
      ],
      zh: [
        /(?:借|租|賣|卖|出租|出借|提供|用)[^。\n]{0,8}(?:戶口|户口|帳戶|账户|銀行卡|银行卡|提款卡)/u,
        /(?:收款|收錢|收钱|收數)[^。\n]{0,6}(?:再|後|后|之後)[^。\n]{0,3}(?:轉|转)/u,
        /(?:借|租|用)[^。\n]{0,6}(?:轉數快|转数快|fps)/u,
      ],
    },
    source: { label: { en: "Labour Dept: Guide for students", zh: "勞工處：學生暑期工指南" }, url: LINKS.labourStudents },
  },
  {
    id: "TASK_COMMISSION",
    weight: 60,
    critical: true,
    title: { en: "\"Task\" or \"boost sales\" commission scheme", zh: "刷單／做任務賺佣金" },
    why: {
      en: "Task jobs pay small commissions first, then ask you to prepay bigger orders you never get back. Police warn this is the latest trend in job scams.",
      zh: "「做任務」先俾少少佣金你，之後要你墊付更大筆訂單，錢就拎唔返。警方指呢類係最新求職騙案手法。",
    },
    patterns: {
      en: [
        /\bboost(?:ing)? (?:sales|orders|ratings|traffic)\b/iu,
        /\bclick[- ]?farm/iu,
        /\b(?:prepay|pre-pay|advance payment|top[- ]?up)\b[^.\n]{0,30}\b(?:orders?|tasks?|commission)/iu,
        /\b(?:tasks?|orders?)\b[^.\n]{0,30}\bcommission\b/iu,
        /\b(?:like|rate|review|follow)s? (?:products|videos|posts|items|shops)\b/iu,
      ],
      zh: [/刷單|刷单|刷好評|刷好评|刷流量/u, /做任務|做任务|墊付|垫付/u, /(?:任務|任务|訂單|订单)[^。\n]{0,10}佣金/u],
    },
    source: { label: { en: "HK Police: Latest employment fraud trend", zh: "香港警察：求職騙案新趨勢" }, url: LINKS.policeEmploymentTrend },
  },
  {
    id: "BORROW_MONEY",
    weight: 70,
    critical: true,
    title: { en: "Asks you to borrow money", zh: "要你借錢" },
    why: {
      en: "A job should never need you to take a loan or credit in your name. The Anti-Deception Centre has warned about job scams with a lending trap.",
      zh: "正當工作唔會要你用自己名義借貸。反詐騙協調中心已警告「求職連借貸陷阱」騙案。",
    },
    patterns: {
      en: [
        /\b(?:take|apply for|get|sign up for)\b[^.\n]{0,15}\b(?:loan|credit card|cash advance)/iu,
        /\bin your (?:own )?name\b[^.\n]{0,30}\b(?:loan|borrow|credit)/iu,
        /\bborrow money\b/iu,
        /\bloan (?:app|platform|company)\b/iu,
      ],
      zh: [/借貸|借贷|貸款|贷款|借錢|借钱|網貸|网贷|財務公司借/u, /以你(?:的|嘅)?(?:名義|名义)/u],
    },
    source: { label: { en: "ADCC: Job scam with lending trap", zh: "反詐騙協調中心：求職借貸陷阱" }, url: LINKS.adccLendingAlert },
  },
  {
    id: "IMPERSONATION",
    weight: 40,
    critical: false,
    title: { en: "Claims to be police or an official", zh: "自稱警察或官員" },
    why: {
      en: "Officials never investigate you through a job chat or ask you to move money. Hang up and call 18222 to check.",
      zh: "執法人員唔會喺求職對話入面查案，更唔會叫你轉錢。即刻收線，打18222核實。",
    },
    patterns: {
      en: [
        /\b(?:police|cid|customs|immigration|anti-?deception|adcc|public security|interpol)\b[^.\n]{0,40}\b(?:officer|bureau|investigation|case|warrant|arrest)/iu,
        /\byou are (?:involved|suspected)\b/iu,
        /\b(?:officer|inspector)\b[^.\n]{0,20}\b(?:case|investigation)\b/iu,
      ],
      zh: [
        /(?:公安|警察|警方|海關|海关|入境處|入境处|反詐騙|反诈骗|國安|国安)[^。\n]{0,15}(?:調查|调查|案件|通緝|通缉|拘捕|涉嫌)/u,
        /(?:涉嫌|涉及)[^。\n]{0,10}(?:洗錢|洗钱|案件)/u,
        /(?:內地|内地)公安/u,
      ],
    },
    source: { label: { en: "ADCC: Scam alerts", zh: "反詐騙協調中心：騙案警示" }, url: LINKS.adcc },
  },
  {
    id: "CRYPTO_GIFTCARD",
    weight: 35,
    critical: false,
    title: { en: "Crypto or gift-card payments", zh: "用加密貨幣／禮品卡交易" },
    why: {
      en: "Normal employers pay wages into a bank account. Crypto and gift cards are hard to trace, so scammers prefer them.",
      zh: "正常僱主會出糧入銀行戶口。加密貨幣同禮品卡難以追查，騙徒特別鍾意用。",
    },
    patterns: {
      en: [/\b(?:usdt|bitcoin|btc|crypto(?:currency)?|ethereum|tether|binance)\b/iu, /\b(?:gift ?cards?|itunes cards?|steam cards?|google play cards?)\b/iu],
      zh: [/虛擬貨幣|虚拟货币|加密貨幣|加密货币|比特幣|比特币|泰達幣|泰达币|u幣/u, /禮品卡|礼品卡|點卡|点卡|充值卡/u],
    },
    source: { label: { en: "HK Police: Employment fraud", zh: "香港警察：求職騙案" }, url: LINKS.policeEmployment },
  },
  {
    id: "PERSONAL_DATA",
    weight: 30,
    critical: false,
    title: { en: "Asks for ID or bank details too early", zh: "太早索取身份證／銀行資料" },
    why: {
      en: "Don't send ID copies, bank card photos, passwords or SMS codes before you have verified the employer. These can be used to open accounts in your name.",
      zh: "未核實僱主之前，唔好交身份證副本、銀行卡相、密碼或者短訊驗證碼。騙徒可以用嚟以你名義開戶。",
    },
    patterns: {
      en: [
        /\b(?:hkid|id card|identity card|passport)\b[^.\n]{0,20}\b(?:copy|photo|scan|picture)/iu,
        /\b(?:copy|photo|scan|picture) of (?:your )?(?:hkid|id card|identity card|passport|bank card|atm card)/iu,
        /\b(?:otp|one-time password|verification code|sms code)\b/iu,
      ],
      zh: [
        /(?:身份證|身份证|身分證|證件|证件)[^。\n]{0,6}(?:副本|影印|相片|照片|拍照|正反面)/u,
        /驗證碼|验证码|網上銀行密碼|网银密码|提款卡密碼/u,
        /(?:銀行卡|银行卡|提款卡)[^。\n]{0,4}(?:相片|照片|影印|拍照)/u,
      ],
    },
    source: { label: { en: "HK Police: Employment fraud", zh: "香港警察：求職騙案" }, url: LINKS.policeEmployment },
  },
  {
    id: "TOO_GOOD_PAY",
    weight: 25,
    critical: false,
    title: { en: "Pay looks too good for the work", zh: "人工高得唔合理" },
    why: {
      en: "Very high pay for no skills and little work is a classic hook. Police list \"high pay, few requirements\" as a warning sign.",
      zh: "唔使經驗、工作簡單但人工極高，係典型誘餌。警方將「高薪低要求」列為警號。",
    },
    patterns: {
      en: [
        /\beasy (?:money|cash|income)\b/iu,
        /\b(?:guaranteed|passive) income\b/iu,
        /\b(?:just|only) (?:\d+|a few|few) (?:minutes|mins|hours?)\b[^.\n]{0,20}\b(?:a|per) day\b/iu,
        /\bno experience\b[^.\n]{0,40}(?:hk)?\$ ?\d{3,}[^.\n]{0,12}\b(?:day|daily)\b/iu,
      ],
      zh: [/日賺|日赚|日入/u, /(?:輕鬆|轻松|易)(?:賺|赚|搵)|搵快錢|快錢|快钱/u, /(?:高薪|高收入)[^。\n]{0,10}(?:無需|无需|毋須|不需|唔使)(?:經驗|经验)/u],
    },
    source: { label: { en: "HK Police: Employment fraud", zh: "香港警察：求職騙案" }, url: LINKS.policeEmployment },
  },
  {
    id: "VAGUE_EMPLOYER",
    weight: 15,
    critical: false,
    title: { en: "Employer can't be identified", zh: "公司資料不明" },
    why: {
      en: "You should be able to find the company's name and registration. Check it on the Companies Registry before you go further.",
      zh: "你應該查得到公司名同商業登記。繼續之前，先喺公司註冊處網上查冊。",
    },
    patterns: {
      en: [
        /\b(?:can(?:'|no)?t|cannot|unable to|won'?t|will not|not able to) (?:disclose|reveal|share|tell you) (?:the |our )?(?:company|employer|client|boss)/iu,
        /\b(?:company|employer|client) (?:name )?(?:is )?(?:confidential|private|secret)\b/iu,
      ],
      zh: [/(?:不便|唔方便|不能|唔可以|暫時唔)(?:透露|公開|公开|講)[^。\n]{0,4}(?:公司|老闆|老板|僱主|雇主)/u, /(?:公司|僱主|雇主)[^。\n]{0,4}(?:保密|唔方便講)/u],
    },
    source: { label: { en: "Labour Dept: Beware of employment traps", zh: "勞工處：小心求職陷阱" }, url: LINKS.labourTraps },
  },
  {
    id: "RUSHED_HIRING",
    weight: 15,
    critical: false,
    title: { en: "No interview, start right away", zh: "毋須面試，即日開工" },
    why: {
      en: "Real employers usually interview you and agree terms first. Skipping that step is a pressure tactic.",
      zh: "正常僱主一般會先面試、講清楚條件。跳過呢步係催谷你嘅手段。",
    },
    patterns: {
      en: [/\bno (?:interview|cv|resume)s? (?:needed|required)\b|\bno interview\b/iu, /\b(?:start|begin|work|hired) (?:today|immediately|right away|tonight|instantly)\b/iu],
      zh: [/(?:免|毋須|无需|無需|不用|唔使|唔需要)面試|免面试/u, /即日(?:上班|開工|开工|返工|入職)|即時(?:上班|開工)|即时开工|今日(?:開工|返工)/u],
    },
    source: { label: { en: "HK Police: Employment fraud", zh: "香港警察：求職騙案" }, url: LINKS.policeEmployment },
  },
  {
    id: "URGENCY",
    weight: 10,
    critical: false,
    title: { en: "Pressure to decide now", zh: "催你即刻決定" },
    why: {
      en: "Scammers rush you so you don't stop to check. A real offer can wait a day while you verify it.",
      zh: "騙徒催你決定，等你冇時間查證。真嘅工作機會，等你查清楚一日都唔會走。",
    },
    patterns: {
      en: [
        /\b(?:limited|only \d+) (?:slots|places|spots|vacancies|positions|quota)\b/iu,
        /\b(?:today only|act (?:fast|now)|reply (?:now|asap|immediately)|first come,? first served|don'?t miss (?:out|this))\b/iu,
      ],
      zh: [/名額有限|名额有限|額滿即止|额满即止|先到先得/u, /(?:盡快|尽快|立即|馬上|马上|快啲)(?:回覆|回复|決定|决定|報名|报名|加入|覆)/u],
    },
    source: { label: { en: "ADCC: Scam alerts", zh: "反詐騙協調中心：騙案警示" }, url: LINKS.adcc },
  },
  {
    id: "OFF_PLATFORM",
    weight: 10,
    critical: false,
    title: { en: "Moves you to a private chat app", zh: "叫你轉去私人通訊軟件" },
    why: {
      en: "Moving you off LinkedIn or a job site to Telegram or WhatsApp removes the platform's protection. The ADCC flagged this in March 2026.",
      zh: "由求職網站或LinkedIn轉去Telegram／WhatsApp，就冇咗平台保障。反詐騙協調中心2026年3月已發警示。",
    },
    patterns: {
      en: [
        /\b(?:add|message|contact|dm|text|chat with|pm) (?:me|us|our (?:hr|agent|manager|assistant))\b[^.\n]{0,25}\b(?:telegram|whatsapp|wechat|line|signal|tg)\b/iu,
        /\b(?:telegram|tg) ?(?:@|id\b|:)/iu,
      ],
      zh: [/加(?:我|我哋|我們|我们)?[^。\n]{0,4}(?:tg|telegram|whatsapp|wechat|微信|line)/u, /私聊|私訊|私信|私讯/u],
    },
    source: { label: { en: "ADCC: Fake job ads move to messaging apps", zh: "反詐騙協調中心：假招聘轉私人通訊" }, url: LINKS.adccLinkedInAlert },
  },
];

export const RULE_BY_ID: Record<RuleId, Rule> = Object.fromEntries(RULES.map((r) => [r.id, r])) as Record<RuleId, Rule>;
export const RULE_IDS = RULES.map((r) => r.id) as RuleId[];

/** Run every regex pattern on the normalised text; return hits with original offsets. */
export function runRegexRules(text: string): Hit[] {
  const n = normalizeWithMap(text);
  const hits: Hit[] = [];
  for (const rule of RULES) {
    for (const re of [...rule.patterns.en, ...rule.patterns.zh]) {
      const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
      for (const m of n.text.matchAll(g)) {
        if (!m[0].trim()) continue;
        const s = m.index!;
        const { start, end } = toOriginal(n, s, s + m[0].trimEnd().length);
        hits.push({ ruleId: rule.id, start, end, quote: text.slice(start, end), origin: "regex" });
      }
    }
  }
  return hits;
}
