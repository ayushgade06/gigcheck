import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Backdrop, Reveal, Rise, Source, clamp, useIn, useOut} from '../ui';
import {C, F} from '../theme';
import {L, W} from '../timeline';

// 0:00 — two real sample messages (typed into the live app's input), then the problem in numbers.
const MsgCard: React.FC<{src: string; h: number; label: string; at: number; focus: number}> = ({src, h, label, at, focus}) => {
	const p = useIn(at, 22);
	return (
		<div style={{opacity: p * focus, translate: `0 ${(1 - p) * 40}px`, width: 800}}>
			<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: '0.18em', color: C.onInkMuted, marginBottom: 14}}>{label}</div>
			<div style={{borderRadius: 16, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.45)'}}>
				<Img src={staticFile(src)} style={{width: 800, height: h, display: 'block'}} />
			</div>
		</div>
	);
};

const Stat: React.FC<{at: number; big: string; color?: string; children: React.ReactNode; width?: number}> = ({at, big, color = C.onInk, children, width = 760}) => (
	<div style={{width}}>
		<div style={{fontFamily: F.text, fontWeight: 800, fontSize: 168, lineHeight: 0.95, letterSpacing: '-0.035em', color}}>
			<Reveal at={at}>{big}</Reveal>
		</div>
		<Rise at={at + 8} style={{fontFamily: F.text, fontSize: 36, lineHeight: 1.3, color: C.onInkMuted, marginTop: 18}}>
			{children}
		</Rise>
	</div>
);

export const Problem: React.FC = () => {
	const f = useCurrentFrame();
	const stats = L('pb5');
	const outMsgs = useOut(stats - 14, 16);
	const focusA = interpolate(f, [L('pb3') - 6, L('pb3') + 8, L('pb4'), L('pb4') + 10], [1, 0.32, 0.32, 1], clamp);
	const focusC = interpolate(f, [L('pb2') - 6, L('pb2') + 8, L('pb3') - 6, L('pb3') + 8], [1, 0.32, 0.32, 1], clamp);
	const outStats = useOut(L('pb7') - 10, 14);
	const big = {fontFamily: F.text, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1};
	return (
		<AbsoluteFill>
			<Backdrop dark glow="radial-gradient(ellipse 50% 50% at 50% 35%, rgba(42,111,151,0.22) 0%, rgba(0,0,0,0) 70%)" />

			{/* the two messages */}
			<AbsoluteFill style={{opacity: outMsgs}}>
				<Rise at={8} style={{position: 'absolute', left: 0, right: 0, top: 64, textAlign: 'center', fontFamily: F.mono, fontSize: 21, letterSpacing: '0.16em', color: C.tealLight}}>
					SYNTHETIC DEMO DATA · EVERY MESSAGE IN THIS FILM IS A SAMPLE FROM THE APP
				</Rise>
				<div style={{position: 'absolute', left: 120, right: 120, top: 150, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
					<MsgCard src="shots/msgA.png" h={395} label="MESSAGE 1" at={W('pb1', 'two')} focus={focusA} />
					<MsgCard src="shots/msgC.png" h={308} label="MESSAGE 2" at={W('pb1', 'messages')} focus={focusC} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 618, textAlign: 'center', ...big, fontSize: 72, color: C.onInk}}>
					<Reveal at={W('pb4', 'one') - 2}>One is a</Reveal>
					<Reveal at={W('pb4', 'crime') - 2} style={{color: '#F97066'}}>
						&nbsp;crime.
					</Reveal>
					<Reveal at={W('pb4', 'the') - 2}>&nbsp;The other is a</Reveal>
					<Reveal at={W('pb4', 'bad') - 2} style={{color: C.tealLight}}>
						&nbsp;bad deal.
					</Reveal>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', ...big, fontSize: 104, color: C.onInk}}>
					<Reveal at={W('pb4', 'which') - 2}>Which is which?</Reveal>
				</div>
			</AbsoluteFill>

			{/* the problem in numbers */}
			<AbsoluteFill style={{opacity: outStats}}>
				<div style={{position: 'absolute', left: 150, top: 58, fontFamily: F.text, fontWeight: 700, fontSize: 52, letterSpacing: '-0.02em', color: C.onInk}}>
					<Reveal at={W('pb5', 'matters') - 4}>It matters.</Reveal>
					<Reveal at={W('pb5', 'by') - 2} style={{color: C.onInkMuted, fontWeight: 500}}>
						&nbsp;Hong Kong university students, by September 2025:
					</Reveal>
				</div>
				<div style={{position: 'absolute', left: 150, top: 170, display: 'flex', gap: 120}}>
					<Stat at={W('pb5', 'seventeen') - 2} big="1,711" width={720}>
						scam cases involving university students
					</Stat>
					<Stat at={W('pb5', 'hundred', 1) - 2} big="HK$180M" color="#F97066" width={760}>
						lost
					</Stat>
				</div>
				<Source at={W('pb5', 'hundred', 1) + 10} dark style={{left: 150, top: 470}}>
					SOURCE: HK POLICE FIGURES, REPORTED BY THE STANDARD AND THE STAR
				</Source>
				<div style={{position: 'absolute', left: 150, top: 560, display: 'flex', alignItems: 'flex-end', gap: 48}}>
					<div style={{fontFamily: F.text, fontWeight: 800, fontSize: 168, lineHeight: 0.95, letterSpacing: '-0.035em', color: C.onInk}}>
						<Reveal at={W('pb6', 'eighty-two') - 2}>82%</Reveal>
					</div>
					<Rise at={W('pb6', 'eighty-two') + 6} style={{fontFamily: F.text, fontSize: 36, lineHeight: 1.3, color: C.onInkMuted, paddingBottom: 14, width: 900}}>
						of 3,189 students in a PolyU-led survey had encountered scams
					</Rise>
				</div>
				<Source at={W('pb6', 'eighty-two') + 14} dark style={{left: 150, top: 790}}>
					SOURCE: POLYU-LED STUDENT SCAM SURVEY, 2025
				</Source>
			</AbsoluteFill>

			{/* the turn */}
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 80}}>
				<div style={{...big, fontSize: 120, color: C.onInk, textAlign: 'center'}}>
					<Reveal at={W('pb7', 'the') - 2}>The scam arrives</Reveal>
				</div>
				<div style={{...big, fontSize: 132, color: '#F97066', textAlign: 'center', marginTop: 10}}>
					<Reveal at={W('pb7', 'looking') - 2}>looking like a job.</Reveal>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
