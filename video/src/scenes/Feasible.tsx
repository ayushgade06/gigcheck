import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop, Crop, Kicker, Reveal, Rise} from '../ui';
import {C, F} from '../theme';
import {L, W} from '../timeline';

const Tile: React.FC<{at: number; x: number; y: number; big: string; tone?: string; label: string; children: React.ReactNode}> = ({at, x, y, big, tone = C.onInk, label, children}) => (
	<Rise at={at - 6} style={{position: 'absolute', left: x, top: y, width: 810, height: 330, boxSizing: 'border-box', padding: '28px 34px', borderRadius: 16, background: 'rgba(255,255,255,0.04)', boxShadow: '0 0 0 1px rgba(255,255,255,0.10)'}}>
		<div style={{fontFamily: F.mono, fontSize: 19, letterSpacing: '0.18em', color: C.onInkMuted}}>{label}</div>
		<div style={{fontFamily: F.text, fontWeight: 800, fontSize: 104, letterSpacing: '-0.035em', color: tone, lineHeight: 1, marginTop: 14}}>
			<Reveal at={at}>{big}</Reveal>
		</div>
		<div style={{fontFamily: F.text, fontSize: 28, lineHeight: 1.35, color: C.onInk, marginTop: 16}}>{children}</div>
	</Rise>
);

export const Feasible: React.FC = () => (
	<AbsoluteFill>
		<Backdrop dark glow="radial-gradient(ellipse 50% 45% at 50% 40%, rgba(42,111,151,0.18) 0%, rgba(0,0,0,0) 70%)" />
		<Kicker n="06" dark>
			COST, PRIVACY, REACH
		</Kicker>
		<Tile at={W('fs1', 'five') - 2} x={120} y={130} big="HK$0.056" tone={C.tealLight} label="AI COST PER CHECK · MEASURED">
			<span style={{color: C.onInkMuted}}>Hosting:</span> HK$0.
			<Rise at={W('fs1', 'measured')} style={{marginTop: 14}}>
				<Crop src="shots/resultA.png" size={[1920, 6889]} rect={[420, 5875, 516, 67]} width={430} radius={8} />
			</Rise>
		</Tile>
		<Tile at={W('fs2', 'three') - 2} x={990} y={130} big="≈ 3 s" label="TYPICAL ANSWER (p50 3.0 s)">
			<Rise at={W('fs2', 'accounts') - 2}>No accounts. Nothing stored.</Rise>
			<Rise at={W('fs2', 'logs') - 8}>No message text in the logs.</Rise>
			<Rise at={W('fs2', 'logs')} style={{marginTop: 12}}>
				<Crop src="shots/resultA.png" size={[1920, 6889]} rect={[416, 1266, 700, 44]} width={700} radius={8} />
			</Rise>
		</Tile>
		<Tile at={W('fs3', 'forty-seven') - 2} x={120} y={500} big="47 + 7" label="TESTS · ALL PASSING">
			unit and integration tests, plus end-to-end browser tests
		</Tile>
		<Tile at={W('fs4', 'free') - 2} x={990} y={500} big="Free" tone={C.tealLight} label="THE PLAN">
			for students, shared through university careers and student-affairs offices
		</Tile>
		<Rise at={L('fs1') + 30} style={{position: 'absolute', left: 120, top: 856, fontFamily: F.mono, fontSize: 18, letterSpacing: '0.05em', color: C.onInkMuted}}>
			SOURCES: README · eval/results.md (36 real API calls, prompt caching on) · npm test · e2e browser tests
		</Rise>
	</AbsoluteFill>
);
