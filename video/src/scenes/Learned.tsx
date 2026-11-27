import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop, Kicker, Reveal, Rise, Source} from '../ui';
import {C, F} from '../theme';
import {L, W} from '../timeline';

const Chip: React.FC<{children: React.ReactNode; tone: string}> = ({children, tone}) => (
	<span style={{display: 'inline-block', fontFamily: F.mono, fontWeight: 600, fontSize: 30, color: '#fff', background: tone, borderRadius: 8, padding: '6px 16px', marginRight: 22, verticalAlign: '0.25em'}}>
		{children}
	</span>
);

// Facts: README "What we learned" (1, 2, 4) and eval/results.md (held-out runs, prompt v1 vs v2).
export const Learned: React.FC = () => (
	<AbsoluteFill>
		<Backdrop />
		<Kicker n="07">WHAT WE LEARNED</Kicker>
		<div style={{position: 'absolute', left: 120, top: 170, width: 1680}}>
			<div style={{fontFamily: F.text, fontWeight: 800, fontSize: 84, letterSpacing: '-0.025em', color: C.ink, lineHeight: 1.1}}>
				<Reveal at={W('ln1', 'version') - 2}>The first version's biggest problem was false alarms, not misses.</Reveal>
			</div>
			<Rise at={W('ln1', 'false') + 8} style={{fontFamily: F.text, fontSize: 40, lineHeight: 1.45, color: C.ink2, marginTop: 44}}>
				<Chip tone={C.ink3}>v1</Chip>flagged “employer can't be identified” on 8 of 12 legit messages: parents and one‑off clients don't name a company.
			</Rise>
			<Rise at={W('ln1', 'two') - 2} style={{fontFamily: F.text, fontSize: 40, lineHeight: 1.45, color: C.ink, marginTop: 22}}>
				<Chip tone={C.teal}>v2</Chip>only flags an unnamed <b>company</b>. Held-out accuracy: 83% → 100%.
			</Rise>
			<Rise at={W('ln2', 'blind') - 4} style={{marginTop: 60, padding: '30px 34px', borderRadius: 14, background: C.sheet, boxShadow: `0 0 0 2px ${C.line}`, fontFamily: F.text, fontSize: 40, lineHeight: 1.4, color: C.ink}}>
				<span style={{fontFamily: F.mono, fontSize: 24, letterSpacing: '0.16em', color: C.teal}}>KEPT HONEST&nbsp;&nbsp;</span>A third, blind set was written after v2 was frozen, and run once.
			</Rise>
		</div>
		<Source at={L('ln1') + 20} style={{left: 120, top: 860}}>
			SOURCES: README “What we learned” · eval/results.md
		</Source>
	</AbsoluteFill>
);
