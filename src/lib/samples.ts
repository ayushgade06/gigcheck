// Synthetic demo messages. Every name, number and handle is invented.
export type Sample = { id: "mule" | "task" | "tutor" | "cafe"; label: { en: string; zh: string }; text: string };

export const SAMPLES: Sample[] = [
  {
    id: "mule",
    label: { en: "\"Easy money\" DM", zh: "「快錢」私訊" },
    text: `Hi! 想搵份 easy money 兼職? We are hiring "payment assistants" for our trading company. HK$800/day, no experience needed, no interview.

Just lend us your bank account to receive customer payments, then transfer them to the company by FPS. 每日只需30分鐘.

A refundable deposit of HK$300 is needed for your work phone. Send a photo of your HKID + bank card and start today. Add me on Telegram @payjob_demo 名額有限!`,
  },
  {
    id: "task",
    label: { en: "Remote \"task\" job", zh: "網上「做任務」工" },
    text: `Remote part-time job for students! Help online shops boost sales by rating products on your phone, about 20 mins a day. Earn HK$300–1,200 daily commission.

Your first 3 tasks are free. After that you prepay orders to unlock VIP tasks with higher commission (refunded with a 30% bonus).

No experience, no interview. Message our HR on WhatsApp to begin. Limited slots today!`,
  },
  {
    id: "tutor",
    label: { en: "Tutoring offer (中文)", zh: "補習個案" },
    text: `【補習個案】中三數學，每星期兩堂，每堂1.5小時，每堂$150。
地點：大圍（學生屋企）。需要自備練習同筆記，每堂課前大約要準備1小時。
有興趣請回覆，家長想下星期開始。

（我嘅備註：由宿舍過去來回大約50分鐘，港鐵來回$24）`,
  },
  {
    id: "cafe",
    label: { en: "Café part-time", zh: "Café 兼職" },
    text: `Part-time barista wanted at Harbour Bean Café (Sai Wan Ho, demo listing). HK$60/hour, 12–16 hours a week, mostly weekend shifts.

Training is given during paid shifts. MPF and a written contract are provided, and wages are paid monthly by bank transfer.

Email your CV; shortlisted candidates will be invited to a short interview and a paid trial shift.`,
  },
];
