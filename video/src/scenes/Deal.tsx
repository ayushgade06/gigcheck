import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop, Badge, FBOX, Hl, Kicker, Shot, Source, clamp} from '../ui';
import {C} from '../theme';
import {E, L, W} from '../timeline';
import {CLICK, ClipMedia, RESULT, bx} from '../clip';

const RC: [number, number] = [1920, 6209]; // resultC.png / resultC_fare0.png (full page)
const COL: [number, number, number, number] = [300, 0, 1320, 742];
const WIDE: [number, number, number, number] = [120, 60, 1680, 945]; // the fare clip: result cards AND the fare field

export const Deal: React.FC = () => {
	const f = useCurrentFrame();
	const click = W('dl1', 'chinese');
	const cAt = click - CLICK.checkC;
	const result = cAt + RESULT.checkC;
	const toStill = result + 30;
	const S = 1225; // page scroll at the end of the clip (verdict card 24 px from the top)
	const F0 = 2158; // page scroll of the fare clip
	const moveToFare = E('dl4') - 4;
	const fAt = Math.max(moveToFare + 24, W('dl5', 'zero') - CLICK.fare0);
	const plan = L('dl6') - 4;
	const show = (a: number, b: number) => (f >= a && f < b ? 1 : 0);
	const fadeIn = (a: number) => interpolate(f, [a, a + 10], [0, 1], clamp);

	return (
		<AbsoluteFill>
			<Backdrop />
			<Kicker n="02" style={{left: FBOX[0]}}>
				THE BAD DEAL · SAMPLE C (中文)
			</Kicker>
			<Badge at={click + 4} out={result + 20} style={{right: FBOX[0]}}>
				LIVE APP · REAL TIME
			</Badge>
			<Source at={result + 30} style={{right: FBOX[0], top: 60, opacity: f < result + 30 ? 0 : undefined}}>
				TRUE PAY RUNS IN THE BROWSER
			</Source>

			{/* clip: tap sample C -> live result */}
			<Shot
				media={<ClipMedia name="checkC" at={cAt} />}
				box={FBOX}
				keys={[
					[0, [180, 190, 1560, 878]],
					[click + 4, [180, 190, 1560, 878]],
					[click + 26, COL],
				]}
				style={{opacity: show(0, toStill)}}
			>
				<Hl at={W('dl1', 'tutoring') - 4} until={click + 2} rect={bx('home.sampleC').map((v, i) => (i === 1 ? v - 220 : v)) as [number, number, number, number]} label="SAMPLE C · TUTORING (中文)" />
			</Shot>

			{/* full result page */}
			<Shot
				src="shots/resultC.png"
				size={RC}
				box={FBOX}
				keys={[
					[toStill, [300, S, 1320, 742]],
					[L('dl3') + 6, [300, S, 1320, 742]],
					[W('dl3', 'what'), [300, 1640, 1320, 742]],
					[E('dl3') - 2, [300, 1640, 1320, 742]],
					[L('dl4'), [300, 2100, 1320, 742]],
					[moveToFare, [300, 2100, 1320, 742]],
					[moveToFare + 22, [WIDE[0], F0 + WIDE[1], WIDE[2], WIDE[3]]],
				]}
				style={{opacity: show(toStill, fAt)}}
			>
				<Hl at={L('dl2')} until={W('dl2', 'notice') - 4} rect={bx('C.verdict', -4)} color={C.low} label="NO MAJOR RED FLAGS FOUND" labelSide="bottom" />
				<Hl at={W('dl2', 'notice')} until={L('dl3') + 2} rect={bx('C.summary')} color={C.low} label="IT NEVER SAYS “SAFE”" labelSide="bottom" />
				<Hl at={W('dl3', 'prep') - 6} until={W('dl3', 'fifty-minute') - 6} rect={[935, 1848, 300, 40]} color={C.caution} label="1 HOUR UNPAID PREP" />
				<Hl at={W('dl3', 'fifty-minute') - 4} until={E('dl3')} rect={[480, 1981, 590, 40]} color={C.caution} label="THE STUDENT'S NOTE: 50 MIN, $24" />
				<Hl at={W('dl4', 'advertised') - 2} until={W('dl4', 'real') - 4} rect={bx('C.adv')} label="ADVERTISED" />
				<Hl at={W('dl4', 'real') - 2} until={W('dl4', 'sixty-two') - 4} rect={bx('C.real')} color={C.high} label="REAL, ALL COSTS COUNTED" />
				<Hl at={W('dl4', 'sixty-two') - 2} until={W('dl4', 'below') - 4} rect={[452, 2404, 240, 40]} color={C.high} />
				<Hl at={W('dl4', 'below') - 2} until={moveToFare} rect={[450, 2455, 1013, 128]} color={C.high} label="BELOW THE HK$43.1 MINIMUM-WAGE BENCHMARK" />
			</Shot>

			{/* clip: set the fare to 0 -> recalculates instantly */}
			<Shot media={<ClipMedia name="fare0" at={fAt} />} box={FBOX} keys={[[0, WIDE]]} style={{opacity: show(fAt, plan)}}>
				<Hl at={fAt + 40} until={W('dl5', 'forty-five') - 6} rect={bx('fare.transport', 2)} label="FARE: $24 → 0" />
				<Hl at={W('dl5', 'forty-five') - 4} until={plan} rect={bx('fare.cards')} color={C.low} label="RECALCULATED INSTANTLY: HK$45.0/hr" labelSide="bottom" />
			</Shot>

			{/* plan fit (after the fare change) */}
			<Shot
				src="shots/resultC_fare0.png"
				size={RC}
				box={FBOX}
				keys={[
					[plan, [WIDE[0], F0 + WIDE[1], WIDE[2], WIDE[3]]],
					[plan + 26, [300, 3300, 1320, 742]],
				]}
				style={{opacity: f >= plan ? fadeIn(plan) : 0}}
			>
				<Hl at={W('dl6', 'seventeen') - 4} rect={[805, 3709, 440, 58]} label="PLAN FIT · HK$5,000 GOAL" />
			</Shot>
		</AbsoluteFill>
	);
};
