import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop, FBOX, Hl, Kicker, Shot, Source, clamp} from '../ui';
import {W, L} from '../timeline';
import {CLICK, ClipMedia, bx} from '../clip';

const RZ: [number, number] = [1920, 5919]; // resultC_zh.png
const TOP: [number, number, number, number] = [180, 0, 1560, 878];

export const Zh: React.FC = () => {
	const f = useCurrentFrame();
	const tap = W('zh2', 'tap');
	const at = tap - CLICK.toggleZh;
	const toPage = L('zh3') - 6;
	const ver = bx('Z.verdict');
	const cards = bx('Z.cards');
	return (
		<AbsoluteFill>
			<Backdrop />
			<Kicker n="03" style={{left: FBOX[0]}}>
				BILINGUAL · EN / 繁中
			</Kicker>
			<Source at={tap} style={{right: FBOX[0], top: 60}}>
				ONE TAP · NO RELOAD
			</Source>
			<Shot media={<ClipMedia name="toggleZh" at={at} />} box={FBOX} keys={[[0, TOP], [300, TOP]]} style={{opacity: f < toPage ? 1 : 0}}>
				<Hl at={W('zh1', 'messages') - 4} until={W('zh2', 'language') - 8} rect={[420, 565, 1080, 412]} label="ENGLISH, 中文 OR MIXED" labelSide="bottom" />
				<Hl at={W('zh2', 'language') - 4} until={tap + 10} rect={[1412, 34, 84, 56]} label="繁中" labelSide="bottom" />
			</Shot>
			<Shot
				src="shots/resultC_zh.png"
				size={RZ}
				box={FBOX}
				keys={[
					[toPage, TOP],
					[toPage + 30, [300, ver[1] - 30, 1320, 742]],
					[W('zh3', 'true') + 4, [300, ver[1] - 30, 1320, 742]],
					[W('zh3', 'true') + 34, [300, cards[1] - 140, 1320, 742]],
				]}
				style={{opacity: f >= toPage ? interpolate(f, [toPage, toPage + 8], [0, 1], clamp) : 0}}
			>
				<Hl at={W('zh3', 'verdict')} until={W('zh3', 'true') + 2} rect={bx('Z.verdict', -4)} label="未發現主要警號 · NO MAJOR RED FLAGS" labelSide="bottom" />
				<Hl at={W('zh3', 'true') + 36} rect={cards} label="真實時薪 · TRUE PAY" />
			</Shot>
		</AbsoluteFill>
	);
};
