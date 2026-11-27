import {Easing, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';

export const BRAND = {
	name: 'GigCheck',
	zh: '兼職驗身',
	url: 'gigcheck-delta.vercel.app',
	tagline: ['Before you say yes:', 'is it real, and is it worth it?'],
	taglineZh: '答應之前，驗一驗。',
};

// The app's own fonts (OFL): Inter + IBM Plex Mono. CJK falls back to the system font, as in the app.
loadFont({family: 'Inter', url: staticFile('fonts/Inter.woff2'), weight: '100 900'});
loadFont({family: 'Plex Mono', url: staticFile('fonts/PlexMono-400.woff2'), weight: '400'});
loadFont({family: 'Plex Mono', url: staticFile('fonts/PlexMono-500.woff2'), weight: '500'});
loadFont({family: 'Plex Mono', url: staticFile('fonts/PlexMono-600.woff2'), weight: '600'});

// Tokens from src/app/globals.css of the app.
export const C = {
	paper: '#F7F5F0',
	paper2: '#EFEBE3',
	sheet: '#FFFDF9',
	ink: '#14213D',
	ink2: '#36425A',
	ink3: '#5C6477',
	line: '#DDD6C8',
	line2: '#E9E4DA',
	teal: '#2A6F97',
	tealInk: '#1D5576',
	tealSoft: '#E3EEF4',
	tealLight: '#8CC3E3', // teal lifted for use on the ink background
	high: '#B42318',
	highBg: '#FEE4E2',
	caution: '#B54708',
	low: '#067647',
	lowBg: '#DCFAE6',
	night: '#0F1A31', // a shade under ink for the dark scenes
	onInk: '#F7F5F0',
	onInkMuted: '#A9B1C3',
};

const CJK = '"Microsoft JhengHei", "PingFang HK", "Noto Sans CJK TC", sans-serif';
export const F = {
	text: `Inter, ${CJK}`,
	mono: `"Plex Mono", ui-monospace, ${CJK}`,
};

export const ease = Easing.bezier(0.16, 1, 0.3, 1); // entrances
export const glide = Easing.bezier(0.65, 0, 0.35, 1); // camera moves
