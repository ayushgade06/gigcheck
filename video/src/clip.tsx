import React from 'react';
import {Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Video} from '@remotion/media';
import BX from './boxes.json';
import type {Rect} from './ui';

/** Measured element boxes from scripts/capture.mjs (screenshot pixels). */
export const bx = (k: keyof typeof BX, pad = 0): Rect => {
	const [x, y, w, h] = BX[k];
	return [x - pad, y - pad, w + pad * 2, h + pad * 2];
};

// Real screen recordings of the live app (fixed camera), lengths in frames at 30 fps.
export const CLIPS = {checkA: 290, checkC: 217, tapMark: 108, fare0: 172, toggleZh: 116} as const;
// Frame inside each clip where the real click (or key press) happens, measured from frame differences.
export const CLICK = {checkA: 66, checkC: 76, tapMark: 73, fare0: 77, toggleZh: 80} as const;
// Frame inside each clip where the live result appears.
export const RESULT = {checkA: 247, checkC: 175} as const;

/**
 * Media for <Shot>: the clip's first frame (a still) until `at`, the recording itself, then its last frame.
 * The still stays underneath so there is never an empty frame while the video decodes.
 */
export const ClipMedia: React.FC<{name: keyof typeof CLIPS; at: number}> = ({name, at}) => {
	const f = useCurrentFrame();
	const len = CLIPS[name];
	const full = {position: 'absolute' as const, left: 0, top: 0, width: 1920, height: 1080, maxWidth: 'none'};
	return (
		<>
			<Img src={staticFile(`shots/${name}_first.png`)} style={full} />
			<Sequence from={at} durationInFrames={len} layout="none">
				<Video src={staticFile(`clips/${name}.mp4`)} muted style={full} />
			</Sequence>
			{f >= at + len - 1 ? <Img src={staticFile(`shots/${name}_last.png`)} style={full} /> : null}
		</>
	);
};
