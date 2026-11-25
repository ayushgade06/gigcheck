import { LINKS } from "@/lib/constants.ts";
import { fmt, type Lang, type TKey } from "@/lib/i18n.ts";
import measured from "@/lib/measured.json";
import { Icon, type IconName } from "./Icon";

type T = (k: TKey) => string;

const SOURCES: { label: { en: string; zh: string }; url: string }[] = [
  { label: { en: "HK Police: Employment and modelling fraud", zh: "香港警察：求職及模特兒騙案" }, url: LINKS.policeEmployment },
  { label: { en: "HK Police: Latest trend of employment fraud", zh: "香港警察：求職騙案新趨勢" }, url: LINKS.policeEmploymentTrend },
  { label: { en: "Labour Department: Beware of employment traps", zh: "勞工處：小心求職陷阱" }, url: LINKS.labourTraps },
  { label: { en: "Labour Department: Guide for students seeking summer jobs", zh: "勞工處：學生暑期工指南" }, url: LINKS.labourStudents },
  { label: { en: "Anti-Deception Coordination Centre alerts", zh: "反詐騙協調中心警示" }, url: LINKS.adcc },
  { label: { en: "Labour Department: Minimum wage HK$43.1 from 1 May 2026", zh: "勞工處：2026年5月1日起最低工資 HK$43.1" }, url: LINKS.smwGuide },
];

export function HowItWorks({ t, lang }: { t: T; lang: Lang }) {
  const steps: { icon: IconName; title: TKey; body: TKey }[] = [
    { icon: "clipboard", title: "how1t", body: "how1d" },
    { icon: "book", title: "how2t", body: "how2d" },
    { icon: "checkCircle", title: "how3t", body: "how3d" },
  ];
  const usd = (v: number) => (v < 0.01 ? `US$${v.toFixed(4)}` : `US$${v.toFixed(3)}`);
  return (
    <section id="how" aria-labelledby="how-title" className="mt-20 border-t border-line pt-12">
      <h2 id="how-title" className="text-2xl font-semibold tracking-tight">
        {t("howTitle")}
      </h2>
      <ol className="mt-6 grid gap-6 sm:grid-cols-3 sm:gap-5">
        {steps.map((s, i) => (
          <li key={s.title} className="relative">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-lg border border-line bg-sheet text-accent">
                <Icon name={s.icon} size={18} />
              </span>
              <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3">STEP {i + 1}</span>
            </div>
            <h3 className="mt-3 font-semibold">{t(s.title)}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-2">{t(s.body)}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 rounded-[var(--radius-sheet)] border border-line bg-sheet p-5 sm:p-6">
        <h3 className="font-semibold">{t("whyTrust")}</h3>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-2">
          {(["trust1", "trust2", "trust3"] as const).map((k) => (
            <li key={k} className="flex gap-2.5">
              <Icon name="check" size={16} className="mt-0.5 text-low" />
              {t(k)}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <div>
          <h3 className="font-semibold">{t("costsTitle")}</h3>
          <dl className="mt-3 divide-y divide-line-2 rounded-xl border border-line bg-sheet text-sm">
            <div className="flex items-baseline justify-between gap-4 px-4 py-3">
              <dt className="text-ink-2">{t("costPerCheck")}</dt>
              <dd className="tabular text-right font-semibold">
                HK${measured.hkdPerCheck.toFixed(3)} <span className="font-normal text-ink-3">({usd(measured.usdPerCheck)})</span>
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 px-4 py-3">
              <dt className="text-ink-2">{t("costPer10k")}</dt>
              <dd className="tabular text-right font-semibold">≈ HK${Math.round(measured.hkdPerCheck * 10000).toLocaleString()}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 px-4 py-3">
              <dt className="text-ink-2">{t("costHosting")}</dt>
              <dd className="font-semibold">HK$0 (Vercel Hobby)</dd>
            </div>
          </dl>
          <p className="mt-2 text-[12px] leading-relaxed text-ink-3">{fmt(t("costNote"), { model: measured.model, n: measured.checks })}</p>
        </div>
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold">{t("privacyTitle")}</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-ink-2">
              {(["priv1", "priv2", "priv3"] as const).map((k) => (
                <li key={k} className="flex gap-2.5">
                  <Icon name="lock" size={15} className="mt-0.5 text-ink-3" />
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">{t("limitsTitle")}</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-ink-2">
              {(["lim1", "lim2", "lim3"] as const).map((k) => (
                <li key={k} className="flex gap-2.5">
                  <Icon name="info" size={15} className="mt-0.5 text-ink-3" />
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h3 className="font-semibold">{t("sourcesTitle")}</h3>
        <ul className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {SOURCES.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1 text-accent underline-offset-2 hover:underline"
              >
                {s.label[lang]}
                <Icon name="external" size={12} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
