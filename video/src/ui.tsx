import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {C, F, ease, glide} from './theme';

export type Rect = [number, number, number, number];
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 eased progress starting at `at`. */
export const useIn = (at: number, dur = 18, easing = ease) => {
	const f = useCurrentFrame();
	return interpolate(f, [at, at + dur], [0, 1], {...clamp, easing});
};

/** 1→0 progress for exits. */
export const useOut = (at: number, dur = 14) => {
	const f = useCurrentFrame();
	return interpolate(f, [at, at + dur], [1, 0], {...clamp, easing: glide});
};

/** Paper (the app's ruled "health-check report" surface) or ink (dark scenes), with faint grain. */
export const Backdrop: React.FC<{dark?: boolean; glow?: string}> = ({dark, glow}) => {
	const f = useCurrentFrame();
	const gx = Math.floor(random(`gx${Math.floor(f / 2)}`) * 512);
	const gy = Math.floor(random(`gy${Math.floor(f / 2)}`) * 512);
	return (
		<AbsoluteFill style={{backgroundColor: dark ? C.night : C.paper}}>
			{dark ? null : (
				<AbsoluteFill
					style={{
						backgroundImage: 'linear-gradient(to bottom, transparent 0, transparent 47px, rgba(20,33,61,0.035) 47px, rgba(20,33,61,0.035) 48px)',
						backgroundSize: '100% 48px',
					}}
				/>
			)}
			{glow ? <AbsoluteFill style={{background: glow}} /> : null}
			<AbsoluteFill
				style={{
					backgroundImage: `url(${staticFile('noise.png')})`,
					backgroundPosition: `${gx}px ${gy}px`,
					opacity: dark ? 0.05 : 0.05,
					mixBlendMode: dark ? 'screen' : 'multiply',
				}}
			/>
			<AbsoluteFill
				style={{
					background: dark
						? 'radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.45) 100%)'
						: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(20,33,61,0.08) 100%)',
				}}
			/>
		</AbsoluteFill>
	);
};

/** Text that slides up out of a mask. */
export const Reveal: React.FC<{at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, dur = 20, children, style}) => {
	const p = useIn(at, dur);
	return (
		<span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.16em', marginBottom: '-0.1em', ...style}}>
			<span style={{display: 'inline-block', translate: `0 ${(1 - p) * 105}%`, opacity: interpolate(p, [0, 0.3], [0, 1], clamp)}}>{children}</span>
		</span>
	);
};

/** Fades + lifts a block in (and optionally out). */
export const Rise: React.FC<{at: number; out?: number; dur?: number; y?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
	at,
	out,
	dur = 18,
	y = 24,
	children,
	style,
}) => {
	const p = useIn(at, dur);
	const o = useOut(out ?? 1e9, 14);
	return <div style={{opacity: p * o, translate: `0 ${(1 - p) * y}px`, ...style}}>{children}</div>;
};

/** Small mono chapter label, e.g. "02 · THE SCAM". */
export const Kicker: React.FC<{n?: string; children: React.ReactNode; at?: number; dark?: boolean; style?: React.CSSProperties}> = ({
	n,
	children,
	at = 4,
	dark,
	style,
}) => {
	const p = useIn(at, 16);
	return (
		<div
			style={{
				position: 'absolute',
				left: 120,
				top: 52,
				fontFamily: F.mono,
				fontWeight: 500,
				fontSize: 22,
				letterSpacing: '0.2em',
				color: dark ? C.onInkMuted : C.ink3,
				opacity: p,
				translate: `${(1 - p) * -16}px 0`,
				display: 'flex',
				gap: 18,
				alignItems: 'center',
				...style,
			}}
		>
			{n ? <span style={{color: dark ? C.tealLight : C.teal}}>{n}</span> : null}
			<span style={{width: 36, height: 2, background: dark ? 'rgba(255,255,255,0.2)' : C.line}} />
			<span>{children}</span>
		</div>
	);
};

type Key = [number, Rect];
const camAt = (f: number, keys: Key[]): Rect => {
	if (f <= keys[0][0]) return keys[0][1];
	for (let i = 0; i < keys.length - 1; i++) {
		const [fa, ra] = keys[i];
		const [fb, rb] = keys[i + 1];
		if (f <= fb) {
			const t = interpolate(f, [fa, fb], [0, 1], {...clamp, easing: glide});
			return ra.map((v, j) => v + (rb[j] - v) * t) as Rect;
		}
	}
	return keys[keys.length - 1][1];
};

/**
 * Virtual camera over a source image/video of `size` (default 1920×1080; full-page stills are 1920×N).
 * `keys` are [frame, crop rect in source pixels] — each move eases between keys; hold a rect by repeating it.
 * Children are overlays in source coordinates, so highlights stay glued to the UI.
 */
export const Shot: React.FC<{
	src?: string;
	media?: React.ReactNode;
	size?: [number, number];
	keys: Key[];
	box: Rect;
	radius?: number;
	children?: React.ReactNode;
	style?: React.CSSProperties;
}> = ({src, media, size = [1920, 1080], keys, box, radius = 16, children, style}) => {
	const f = useCurrentFrame();
	const [x, y, w, h] = camAt(f, keys);
	const [bx, by, bw, bh] = box;
	const s = Math.max(bw / w, bh / h);
	return (
		<div
			style={{
				position: 'absolute',
				left: bx,
				top: by,
				width: bw,
				height: bh,
				overflow: 'hidden',
				borderRadius: radius,
				boxShadow: `0 0 0 1px ${C.line}, 0 30px 80px rgba(20,33,61,0.16), 0 6px 18px rgba(20,33,61,0.08)`,
				backgroundColor: C.paper,
				...style,
			}}
		>
			<div
				style={{
					position: 'absolute',
					width: size[0],
					height: size[1],
					transformOrigin: '0 0',
					translate: `${bw / 2 - (x + w / 2) * s}px ${bh / 2 - (y + h / 2) * s}px`,
					scale: String(s),
				}}
			>
				{media ?? <Img src={staticFile(src!)} style={{width: size[0], height: size[1], display: 'block', maxWidth: 'none'}} />}
				{children}
			</div>
		</div>
	);
};

/** Highlight in source coordinates: dims everything else, draws a frame and an optional label. */
export const Hl: React.FC<{at: number; until?: number; rect: Rect; dim?: number; color?: string; label?: string; labelSide?: 'top' | 'bottom' | 'right'; pad?: number}> = ({
	at,
	until = 1e9,
	rect,
	dim = 0.42,
	color = C.teal,
	label,
	labelSide = 'top',
	pad = 10,
}) => {
	const f = useCurrentFrame();
	const u = Math.max(until, at + 15);
	const p = interpolate(f, [at, at + 14, u, u + 12], [0, 1, 1, 0], {...clamp, easing: ease});
	if (p <= 0) return null;
	const [x, y, w, h] = rect;
	const grow = (1 - p) * 14;
	return (
		<div
			style={{
				position: 'absolute',
				left: x - pad - grow,
				top: y - pad - grow,
				width: w + pad * 2 + grow * 2,
				height: h + pad * 2 + grow * 2,
				borderRadius: 12,
				border: `4px solid ${color}`,
				opacity: p,
				boxShadow: `0 0 0 6000px rgba(15,26,49,${dim * p})`,
			}}
		>
			{label ? (
				<div
					style={{
						position: 'absolute',
						...(labelSide === 'right'
							? {left: 'calc(100% + 14px)', top: '50%', translate: '0 -50%'}
							: {left: -4, [labelSide === 'top' ? 'bottom' : 'top']: 'calc(100% + 10px)'}),
						background: color,
						color: '#fff',
						fontFamily: F.mono,
						fontWeight: 600,
						fontSize: 22,
						letterSpacing: '0.1em',
						padding: '7px 14px',
						borderRadius: 6,
						whiteSpace: 'nowrap',
					}}
				>
					{label}
				</div>
			) : null}
		</div>
	);
};

/** Small honest badge (e.g. "LIVE APP · REAL TIME"). */
export const Badge: React.FC<{children: React.ReactNode; at?: number; out?: number; color?: string; style?: React.CSSProperties}> = ({
	children,
	at = 6,
	out,
	color = C.low,
	style,
}) => {
	const p = useIn(at, 14) * useOut(out ?? 1e9, 12);
	return (
		<div
			style={{
				position: 'absolute',
				right: 120,
				top: 46,
				fontFamily: F.mono,
				fontWeight: 500,
				fontSize: 20,
				letterSpacing: '0.14em',
				color: C.ink,
				background: C.sheet,
				border: `1px solid ${C.line}`,
				padding: '8px 14px',
				borderRadius: 999,
				opacity: p,
				display: 'flex',
				alignItems: 'center',
				gap: 10,
				...style,
			}}
		>
			<span style={{width: 10, height: 10, borderRadius: 5, background: color}} />
			{children}
		</div>
	);
};

/** A crop of a real screenshot, scaled to `width`. */
export const Crop: React.FC<{src: string; rect: Rect; width: number; size?: [number, number]; radius?: number; style?: React.CSSProperties}> = ({
	src,
	rect,
	width,
	size = [1920, 1080],
	radius = 14,
	style,
}) => {
	const [x, y, w, h] = rect;
	const s = width / w;
	return (
		<div style={{width, height: h * s, overflow: 'hidden', borderRadius: radius, position: 'relative', flexShrink: 0, ...style}}>
			<Img src={staticFile(src)} style={{position: 'absolute', width: size[0] * s, height: size[1] * s, left: -x * s, top: -y * s, maxWidth: 'none'}} />
		</div>
	);
};

/** Mono caption saying where a picture or number comes from. */
export const Source: React.FC<{children: React.ReactNode; at?: number; dark?: boolean; style?: React.CSSProperties}> = ({children, at = 10, dark, style}) => {
	const p = useIn(at, 16);
	return (
		<div
			style={{
				position: 'absolute',
				fontFamily: F.mono,
				fontSize: 18,
				letterSpacing: '0.06em',
				color: dark ? C.onInkMuted : C.ink3,
				opacity: p,
				...style,
			}}
		>
			{children}
		</div>
	);
};

// Standard footage box: 16:9, centred, ends above the caption band (captions sit at y≈944).
export const FBOX: Rect = [264, 124, 1392, 783];
