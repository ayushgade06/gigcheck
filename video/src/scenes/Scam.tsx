import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop, Badge, FBOX, Hl, Kicker, Shot, Source, clamp, useIn, useOut} from '../ui';
import {C, F} from '../theme';
import {L, W} from '../timeline';
import {CLICK, CLIPS, ClipMedia, RESULT, bx} from '../clip';

const RA: [number, number] = [1920, 6889]; // resultA.png (full page)
const COL: [number, number, number, number] = [300, 0, 1320, 742]; // the app's column at 16:9

/** The product's own logo mark (from src/components/App.tsx). */
export const LogoMark: React.FC<{size: number}> = ({size}) => (
	<div style={{width: size, height: size, borderRadius: size * 0.25, background: C.ink, display: 'grid', placeItems: 'center'}}>
		<svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
			<path d="M4 12.5h3.2l2-5 3.6 10 2.2-5H20" />
		</svg>
	</div>
);

export const Scam: React.FC = () => {
	const f = useCurrentFrame();
	// clip 1: tap sample A — the click lands on "...the easy-money ONE"
	const click = W('sc1', 'one');
	const aAt = click - CLICK.checkA;
	const result = aAt + RESULT.checkA;
	const toStill = result + 34; // the clip's last frame == resultA.png at scroll 1342 (minus the cursor)
	// clip 2: tap the underline
	const tap = W('sc5', 'tap');
	const tAt = tap - CLICK.tapMark;
	const tEnd = tAt + CLIPS.tapMark;
	const next = L('sc8') - 6;

	const logo = useIn(0, 18) * useOut(W('sc1', 'paste') - 14, 12);
	const box = useIn(W('sc1', 'paste') - 12, 20);
	const S = 1342; // page scroll at the end of clip 1
	const M = 1540; // page scroll of clip 2 (tap)
	const op = (a: number, b?: number) => interpolate(f, b === undefined ? [a, a + 8] : [a, a + 8, b, b + 8], b === undefined ? [0, 1] : [0, 1, 1, 0], clamp);

	return (
		<AbsoluteFill>
			<Backdrop />
			<Kicker n="01" style={{left: FBOX[0]}} at={W('sc1', 'paste')}>
				THE SCAM · SAMPLE A
			</Kicker>
			<Badge at={click + 4} out={result + 20} style={{right: FBOX[0]}}>
				LIVE APP · REAL TIME
			</Badge>
			<Source at={W('sc1', 'paste')} style={{right: FBOX[0], top: 60, opacity: f > click ? 0 : undefined}}>
				GIGCHECK-DELTA.VERCEL.APP
			</Source>

			{/* reveal: the product's name */}
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: logo, paddingBottom: 60}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 34, scale: String(0.94 + 0.06 * logo)}}>
					<LogoMark size={128} />
					<div style={{fontFamily: F.text, fontWeight: 700, fontSize: 132, letterSpacing: '-0.03em', color: C.ink}}>
						GigCheck <span style={{fontWeight: 500, color: C.ink3}}>兼職驗身</span>
					</div>
				</div>
			</AbsoluteFill>

			<div style={{opacity: box, translate: `0 ${(1 - box) * 40}px`}}>
				{/* clip 1: home -> tap sample A -> live result */}
				<Shot
					media={<ClipMedia name="checkA" at={aAt} />}
					box={FBOX}
					keys={[
						[0, [180, 190, 1560, 878]],
						[click + 4, [180, 190, 1560, 878]],
						[click + 26, COL],
					]}
					style={{opacity: f < toStill ? 1 : 0}}
				>
					<Hl at={W('sc1', 'paste') + 6} until={W('sc1', 'sample') - 8} rect={[420, 345, 1080, 412]} label="PASTE ANY MESSAGE" />
					<Hl at={W('sc1', 'sample')} until={click + 2} rect={[420, 840, 1080, 66]} label="OR TAP A SAMPLE" />
				</Shot>

				{/* the full result page (resultA.png), same framing as the clip's last frame */}
				<Shot
					src="shots/resultA.png"
					size={RA}
					box={FBOX}
					keys={[
						[toStill, [300, S, 1320, 742]],
						[W('sc3', 'eight'), [300, S, 1320, 742]],
						[L('sc4') + 4, [300, M, 1320, 742]],
						[tAt, [300, M, 1320, 742]],
					]}
					style={{opacity: f >= toStill && f < tAt ? 1 : 0}}
				>
					<Hl at={L('sc3')} until={L('sc4') - 4} rect={bx('A.verdict', -4)} label="HIGH RISK · 8 FLAGS, 2 CRITICAL" labelSide="bottom" />
					<Hl at={W('sc4', 'underlined')} until={tAt - 2} rect={bx('A.msg', -6)} label="EVIDENCE, UNDERLINED IN YOUR MESSAGE" />
				</Shot>

				{/* clip 2: tap the underline -> the app jumps to the explanation card */}
				<Shot
					media={<ClipMedia name="tapMark" at={tAt} />}
					box={FBOX}
					keys={[
						[tAt, COL],
						[tEnd, COL],
						[L('sc6') + 6, [300, 160, 1200, 675]],
					]}
					style={{opacity: f >= tAt && f < next ? 1 : 0}}
				>
					<Hl at={W('sc5', 'just')} until={tap + 4} rect={bx('tap.mark')} color={C.high} label="CRITICAL · FLAG 1" />
					<Hl at={tap + 14} until={W('sc6', 'money', 1) - 6} rect={bx('tap.card')} color={C.high} label="TAP → THE EXPLANATION" />
					<Hl at={W('sc6', 'money', 1)} until={L('sc7') - 4} rect={[451, 523, 469, 137]} color={C.high} label="MONEY MULE · 14 YEARS · HK$5M" />
					<Hl at={W('sc7', 'source')} until={next} rect={[451, 676, 380, 52]} label="SOURCE: LABOUR DEPARTMENT" labelSide="bottom" />
				</Shot>

				{/* next steps (resultA.png) */}
				<Shot
					src="shots/resultA.png"
					size={RA}
					box={FBOX}
					keys={[
						[next, [300, 4140, 1320, 742]],
						[next + 200, [330, 4170, 1260, 709]],
					]}
					style={{opacity: op(next)}}
				>
					<Hl at={W('sc8', 'what')} until={W('sc8', 'scameter') - 6} rect={bx('A.next', -4)} label="WHAT TO DO NEXT" />
					<Hl at={W('sc8', 'scameter') - 2} until={W('sc8', 'or') + 2} rect={[455, 4488, 690, 40]} label="SCAMETER+ (HK POLICE)" labelSide="right" />
					<Hl at={W('sc8', 'anti-scam')} rect={[455, 4539, 640, 40]} color={C.high} label="ANTI-SCAM HELPLINE" labelSide="right" />
				</Shot>
			</div>
		</AbsoluteFill>
	);
};
