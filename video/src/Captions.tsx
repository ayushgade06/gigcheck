import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {TL} from './timeline';
import {BRAND, C, F} from './theme';

const phrases = TL.lines.flatMap((l) =>
	l.phrases.map((p) => ({text: p.text, from: l.from + Math.round(p.start * TL.fps), to: l.from + Math.round(p.end * TL.fps) + 4})),
);
const ACCENT = new RegExp(`\\b(${BRAND.name})\\b`, 'g');
const fade = (f: number, a: number, b: number) => interpolate(f, [a, a + 4, b - 3, b], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const pill: React.CSSProperties = {
	padding: '10px 26px 12px',
	borderRadius: 10,
	background: 'rgba(15,26,49,0.88)',
	boxShadow: '0 0 0 1px rgba(255,255,255,0.08)',
	fontFamily: F.text,
	color: C.onInk,
	textAlign: 'center',
};

/** Burned-in captions from the voice engine's own word timings; on-screen Chinese UI text gets a second, Chinese line. */
export const Captions: React.FC = () => {
	const f = useCurrentFrame();
	const cur = phrases.find((p) => f >= p.from && f < p.to);
	const zh = TL.zh.find((z) => f >= z.from && f < z.to);
	return (
		<>
			{cur ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 944, display: 'flex', justifyContent: 'center', opacity: fade(f, cur.from, cur.to)}}>
					<div style={{...pill, maxWidth: 1500, fontWeight: 600, fontSize: 40, lineHeight: 1.2}}>
						{cur.text.split(ACCENT).map((p, i) => (i % 2 ? <span key={i} style={{color: C.tealLight}}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>))}
					</div>
				</div>
			) : null}
			{zh ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 1018, display: 'flex', justifyContent: 'center', opacity: fade(f, zh.from, zh.to)}}>
					<div style={{...pill, padding: '5px 20px 7px', fontWeight: 600, fontSize: 30, lineHeight: 1.2, color: C.tealLight}}>{zh.text}</div>
				</div>
			) : null}
		</>
	);
};
