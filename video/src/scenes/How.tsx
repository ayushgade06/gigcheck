import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop, Crop, Kicker, Reveal, Rise, Source, clamp, useIn} from '../ui';
import {C, F} from '../theme';
import {W} from '../timeline';
import {bx} from '../clip';

// Redrawn pipeline (src/lib: extract.ts -> ground.ts -> rules.ts + score.ts), revealed on the narration.
const Node: React.FC<{at: number; k: string; title: string; sub: string; tone?: string; x: number; w?: number}> = ({at, k, title, sub, tone = C.ink, x, w = 300}) => {
	const p = useIn(at, 18);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: 300,
				width: w,
				height: 210,
				boxSizing: 'border-box',
				background: C.sheet,
				border: `2px solid ${C.line}`,
				borderTop: `6px solid ${tone}`,
				borderRadius: 14,
				padding: '20px 22px',
				opacity: p,
				translate: `0 ${(1 - p) * 26}px`,
				boxShadow: '0 18px 40px rgba(20,33,61,0.08)',
			}}
		>
			<div style={{fontFamily: F.mono, fontSize: 17, letterSpacing: '0.16em', color: C.ink3}}>{k}</div>
			<div style={{fontFamily: F.text, fontWeight: 700, fontSize: 31, lineHeight: 1.12, color: tone, marginTop: 10}}>{title}</div>
			<div style={{fontFamily: F.text, fontSize: 22, lineHeight: 1.3, color: C.ink2, marginTop: 10}}>{sub}</div>
		</div>
	);
};

const Arrow: React.FC<{at: number; x: number}> = ({at, x}) => {
	const p = useIn(at, 14);
	return <div style={{position: 'absolute', left: x, top: 388, fontSize: 40, color: C.ink3, opacity: p, fontFamily: F.text}}>→</div>;
};

export const How: React.FC = () => {
	const f = useCurrentFrame();
	const claude = W('hw2', 'claude');
	const ground = W('hw3', 'every');
	const rules = W('hw4', 'rulebook');
	const score = W('hw4', 'score');
	const down = W('hw5', 'down');
	const xs = [120, 470, 820, 1170, 1520];
	const drop = useIn(W('hw3', 'thrown') - 4, 14);
	const by = useIn(down - 6, 22);
	const never = useIn(W('hw4', 'never') - 2, 14);
	return (
		<AbsoluteFill>
			<Backdrop />
			<Kicker n="04">HOW IT DECIDES</Kicker>
			<div style={{position: 'absolute', left: 120, top: 120, fontFamily: F.text, fontWeight: 800, fontSize: 104, letterSpacing: '-0.035em', color: C.ink, lineHeight: 1}}>
				<Reveal at={W('hw1', 'ai') - 2}>AI reads,</Reveal>
				<Reveal at={W('hw1', 'rules') - 2} style={{color: C.teal}}>
					&nbsp;rules decide.
				</Reveal>
			</div>

			<Node at={claude - 10} x={xs[0]} w={290} k="INPUT" title="Your message" sub="Any mix of English and 中文" />
			<Arrow at={claude} x={xs[0] + 300} />
			<Node at={claude} x={xs[1]} w={300} k="CLAUDE READS" title="Facts + exact quotes" sub="Pay, hours, costs, employer" tone={C.teal} />
			<Arrow at={ground} x={xs[1] + 310} />
			<Node at={ground} x={xs[2]} w={300} k="GROUNDING" title="Is the quote really there?" sub="Searched for in your message" tone={C.teal} />
			<Arrow at={rules} x={xs[2] + 310} />
			<Node at={rules} x={xs[3]} w={300} k="12 CITED RULES" title="Set the score" sub="Hong Kong red flags, each with a source" />
			<Arrow at={score} x={xs[3] + 310} />
			<Node at={score} x={xs[4]} w={290} k="VERDICT" title="High · Caution · No major flags" sub="Never “safe”" />

			{/* grounding demo: a real quote from sample A is kept; one that isn't in the message is dropped */}
			<div style={{position: 'absolute', left: xs[2], top: 530, width: 300, fontFamily: F.mono, fontSize: 19, lineHeight: 1.35}}>
				<Rise at={W('hw3', 'original') - 4} style={{color: C.low}}>
					✓ “lend us your bank account” — found
				</Rise>
				<div style={{marginTop: 10, color: C.high, opacity: drop, textDecoration: drop > 0.5 ? 'line-through' : 'none'}}>✕ a quote not in the message — dropped</div>
			</div>
			<div style={{position: 'absolute', left: xs[1], top: 530, width: 300, fontFamily: F.mono, fontSize: 19, color: C.high, opacity: never}}>✕ never sets the score</div>

			{/* rules-only fallback */}
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: by}}>
				<path
					d={`M ${xs[0] + 145} 512 L ${xs[0] + 145} 660 L ${xs[3] + 150} 660 L ${xs[3] + 150} 512`}
					fill="none"
					stroke={C.ink}
					strokeWidth={3}
					strokeDasharray="12 10"
					strokeDashoffset={interpolate(f, [down - 6, down + 40], [800, 0], clamp)}
				/>
			</svg>
			<div style={{position: 'absolute', left: xs[0] + 175, top: 676, fontFamily: F.mono, fontSize: 21, letterSpacing: '0.06em', color: C.ink, opacity: by}}>
				AI DOWN, TIMED OUT OR REFUSED? THE RULES STILL ANSWER, WITH A VISIBLE NOTICE.
			</div>

			{/* evidence: the live app's own promise */}
			<Rise at={W('hw4', 'never') + 4} style={{position: 'absolute', left: 1180, top: 742, width: 620}}>
				<div style={{fontFamily: F.mono, fontSize: 16, letterSpacing: '0.14em', color: C.ink3, marginBottom: 8}}>FROM THE LIVE APP</div>
				<Crop src="shots/resultA.png" size={[1920, 6889]} rect={bx('A.trust', 0)} width={620} style={{boxShadow: `0 0 0 1px ${C.line}`}} />
			</Rise>
			<Source at={claude} style={{left: 120, top: 742, width: 980, lineHeight: 1.5}}>
				DIAGRAM OF THE PIPELINE IN THE REPO: extract.ts → ground.ts → rules.ts + score.ts
			</Source>
		</AbsoluteFill>
	);
};
