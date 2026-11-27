import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop, Kicker, Rise, clamp, useIn} from '../ui';
import {C, F, ease} from '../theme';
import {L, W} from '../timeline';

// CLAIM -> EVIDENCE -> VERDICT on the blind test set. Values from eval/results.md (run 2026-11-25 14:46 UTC, prompt v2).
const Card: React.FC<{at: number; k: string; w: number; tone?: string; children: React.ReactNode}> = ({at, k, w, tone = C.ink, children}) => {
	const p = useIn(at, 18);
	return (
		<div
			style={{
				width: w,
				height: 470,
				boxSizing: 'border-box',
				background: C.sheet,
				border: `2px solid ${C.line}`,
				borderTop: `6px solid ${tone}`,
				borderRadius: 14,
				padding: '28px 32px',
				opacity: p,
				translate: `0 ${(1 - p) * 30}px`,
				boxShadow: '0 24px 60px rgba(20,33,61,0.10)',
			}}
		>
			<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: '0.18em', color: C.ink3}}>{k}</div>
			<div style={{marginTop: 20}}>{children}</div>
		</div>
	);
};

const Row: React.FC<{label: string; caught: number; caughtAt: number; fa: number; faAt: number; tone: string}> = ({label, caught, caughtAt, fa, faAt, tone}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [caughtAt, caughtAt + 24], [0, 1], {...clamp, easing: ease});
	const q = useIn(faAt, 14);
	return (
		<div style={{marginTop: 26}}>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: F.text, fontSize: 28, color: C.ink, fontWeight: 600}}>
				<span>{label}</span>
				<span style={{fontFamily: F.text, fontWeight: 800, fontSize: 52, color: tone, opacity: useIn(caughtAt, 10)}}>
					{caught} / 6 <span style={{fontSize: 22, fontWeight: 600, color: C.ink3}}>scams caught</span>
				</span>
			</div>
			<div style={{position: 'relative', height: 22, marginTop: 10, background: C.paper2, borderRadius: 11}}>
				<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 11, background: tone, width: `${Math.max(caught / 6, 0.012) * 100 * p}%`}} />
			</div>
			<div style={{fontFamily: F.mono, fontSize: 20, color: C.ink2, marginTop: 10, opacity: q}}>false alarms on legit messages: {fa} / 4</div>
		</div>
	);
};

export const Proof: React.FC = () => {
	const f = useCurrentFrame();
	const v = L('pr3');
	const stamp = interpolate(f, [v, v + 9], [1.6, 1], {...clamp, easing: ease});
	const sOp = interpolate(f, [v, v + 5], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Backdrop />
			<Kicker n="05">CLAIM → EVIDENCE → VERDICT</Kicker>
			<div style={{position: 'absolute', left: 120, right: 120, top: 150, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
				<Card at={L('pr1') + 4} k="CLAIM" w={440}>
					<div style={{fontFamily: F.text, fontWeight: 700, fontSize: 50, lineHeight: 1.15, color: C.ink}}>“Rules alone are enough to catch job scams.”</div>
					<div style={{fontFamily: F.text, fontSize: 24, lineHeight: 1.4, color: C.ink2, marginTop: 26}}>So do we need the AI at all?</div>
				</Card>
				<div style={{fontSize: 52, color: C.ink3, opacity: useIn(W('pr1', 'blind') - 6, 12)}}>→</div>
				<Card at={W('pr1', 'blind') - 4} k="EVIDENCE · BLIND TEST SET" w={620} tone={C.teal}>
					<div style={{fontFamily: F.text, fontSize: 24, lineHeight: 1.35, color: C.ink2}}>10 synthetic messages, written after the final version and never tuned on. 6 scams, 4 legit.</div>
					<Row label="Rules only" caught={0} caughtAt={W('pr2', 'zero') - 2} fa={0} faAt={W('pr2', 'zero') + 12} tone={C.ink3} />
					<Row label="AI + rules" caught={6} caughtAt={W('pr2', 'six', 1) - 2} fa={1} faAt={W('pr2', 'one') - 2} tone={C.teal} />
				</Card>
				<div style={{fontSize: 52, color: C.ink3, opacity: useIn(v - 6, 12)}}>→</div>
				<Card at={v} k="VERDICT" w={460} tone={C.high}>
					<div
						style={{
							display: 'inline-block',
							marginTop: 10,
							border: `5px solid ${C.high}`,
							boxShadow: `inset 0 0 0 2px ${C.high}`,
							borderRadius: 10,
							padding: '10px 22px 12px',
							color: C.high,
							rotate: '-4deg',
							scale: String(stamp),
							opacity: sOp,
							textAlign: 'center',
						}}
					>
						<div style={{fontFamily: F.mono, fontSize: 16, letterSpacing: '0.2em', opacity: 0.8}}>RULES ALONE</div>
						<div style={{fontFamily: F.text, fontWeight: 800, fontSize: 52, letterSpacing: '0.02em'}}>NOT ENOUGH</div>
					</div>
					<Rise at={W('pr3', 'ai') - 2} style={{fontFamily: F.text, fontSize: 30, lineHeight: 1.3, color: C.ink, marginTop: 34, fontWeight: 600}}>
						The AI catches new wording.
					</Rise>
					<Rise at={W('pr3', 'rules') - 2} style={{fontFamily: F.text, fontSize: 30, lineHeight: 1.3, color: C.teal, marginTop: 12, fontWeight: 600}}>
						The rules keep every answer explainable.
					</Rise>
				</Card>
			</div>
			<Rise at={W('pr1', 'blind') + 10} style={{position: 'absolute', left: 120, top: 676, fontFamily: F.mono, fontSize: 19, color: C.ink3, letterSpacing: '0.04em', lineHeight: 1.6}}>
				SOURCE: eval/results.md · blind set, run once on 2026-11-25 · prompt v2 · 46 synthetic test messages in total
			</Rise>
		</AbsoluteFill>
	);
};
