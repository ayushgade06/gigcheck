import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop, Reveal, useIn} from '../ui';
import {BRAND, C, F} from '../theme';
import {E, L, W} from '../timeline';
import {LogoMark} from './Scam';

// End card: name, promise (EN + 中文), where to try it. Holds on the card; no fade to black.
export const Close: React.FC = () => {
	const a = L('cl1');
	const url = useIn(E('cl1') + 6, 20);
	const glow = useIn(a, 60);
	const logo = useIn(a - 6, 20);
	return (
		<AbsoluteFill>
			<Backdrop dark glow={`radial-gradient(ellipse 45% 40% at 50% 42%, rgba(42,111,151,${0.28 * glow}) 0%, rgba(0,0,0,0) 70%)`} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 110}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 30, opacity: logo, scale: String(0.95 + 0.05 * logo)}}>
					<div style={{boxShadow: '0 0 0 2px rgba(255,255,255,0.25)', borderRadius: 30}}>
						<LogoMark size={116} />
					</div>
					<div style={{fontFamily: F.text, fontWeight: 700, fontSize: 120, letterSpacing: '-0.03em', color: C.onInk}}>
						GigCheck <span style={{fontWeight: 500, color: C.onInkMuted}}>{BRAND.zh}</span>
					</div>
				</div>
				<div style={{fontFamily: F.text, fontWeight: 700, fontSize: 66, lineHeight: 1.15, marginTop: 46, textAlign: 'center', letterSpacing: '-0.02em'}}>
					<Reveal at={W('cl1', 'before') - 2} style={{color: C.onInk}}>
						{BRAND.tagline[0]}
					</Reveal>{' '}
					<Reveal at={W('cl1', 'is') - 2} style={{color: C.tealLight}}>
						{BRAND.tagline[1]}
					</Reveal>
				</div>
				<div style={{fontFamily: F.text, fontWeight: 600, fontSize: 52, marginTop: 22, color: C.onInkMuted}}>
					<Reveal at={E('cl1') - 6}>{BRAND.taglineZh}</Reveal>
				</div>
				<div style={{marginTop: 54, opacity: url, translate: `0 ${(1 - url) * 14}px`, textAlign: 'center'}}>
					<div style={{fontFamily: F.mono, fontWeight: 500, fontSize: 42, color: C.onInk, padding: '12px 28px', borderRadius: 999, boxShadow: '0 0 0 2px rgba(140,195,227,0.5)'}}>
						{BRAND.url}
					</div>
					<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: '0.16em', color: C.onInkMuted, marginTop: 22}}>LIVE · NO ACCOUNT · FREE · DEMO DATA IS SYNTHETIC</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
