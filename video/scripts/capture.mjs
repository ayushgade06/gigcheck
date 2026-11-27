// Capture REAL footage of the live GigCheck app (https://gigcheck-delta.vercel.app).
//   node scripts/capture.mjs            # all
//   node scripts/capture.mjs fare0 zh   # only these groups
// Viewport 1920×1080 with CSS zoom 1.5 => the 1280 px layout at native 1920×1080 (screencast ignores DPR).
// Stills: full-page PNGs (1920 wide) + page text dumps (capture/*.txt) for fact-checking.
// Clips: CDP screencast, FIXED camera (only the app itself scrolls, instantly: smooth scrolling is disabled).
// A small cursor dot is injected so viewers can see where the real mouse clicks; it follows real mouse events.
// Element boxes (in screenshot pixels) go to src/boxes.json so highlights are measured, not guessed.
import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const URL0 = 'https://gigcheck-delta.vercel.app/';
const Z = 1.5; // CSS zoom on <html>: the 1280 px layout rendered natively at 1920×1080
const root = path.resolve(import.meta.dirname, '..');
const only = process.argv.slice(2);
for (const d of ['public/shots', 'public/clips', 'capture']) fs.mkdirSync(path.join(root, d), {recursive: true});
const boxFile = path.join(root, 'src/boxes.json');
const boxes = fs.existsSync(boxFile) ? JSON.parse(fs.readFileSync(boxFile, 'utf8')) : {};

const browser = await chromium.launch();
const ctx = await browser.newContext({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 1, colorScheme: 'light', locale: 'en-US'});
await ctx.addInitScript(() => {
	try {
		if (!sessionStorage.getItem('gc.init')) {
			localStorage.clear();
			sessionStorage.setItem('gc.init', '1');
		}
	} catch {}

});
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 300)));
page.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
const cdp = await ctx.newCDPSession(page);
let rec = null;
cdp.on('Page.screencastFrame', async ({data, metadata, sessionId}) => {
	if (rec) {
		const f = path.join(rec.dir, `${String(rec.frames.length).padStart(6, '0')}.jpg`);
		fs.writeFileSync(f, Buffer.from(data, 'base64'));
		rec.frames.push({f, t: metadata.timestamp});
	}
	await cdp.send('Page.screencastFrameAck', {sessionId}).catch(() => {});
});

const cursor = (show) => page.evaluate((s) => document.getElementById('cap-cursor')?.classList.toggle('hide', !s), show);
const text = async (name) => fs.writeFileSync(path.join(root, `capture/${name}.txt`), await page.evaluate(() => document.body.innerText));
async function shot(name, fullPage = true) {
	await cursor(false);
	await page.waitForTimeout(500);
	await page.screenshot({path: path.join(root, `public/shots/${name}.png`), fullPage});
	await text(name);
	console.log('shot', name);
}
/** Box of the first match, in screenshot pixels. page=true: document coords (full-page shots); else viewport coords. */
async function box(key, loc, doc = true) {
	const b = await loc.first().evaluate((el, d) => {
		const r = el.getBoundingClientRect();
		return [r.left, r.top + (d ? scrollY : 0), r.width, r.height];
	}, doc);
	boxes[key] = b.map((v) => Math.round(v));
}
async function startRec(name) {
	const dir = path.join(root, `capture/frames_${name}`);
	fs.rmSync(dir, {recursive: true, force: true});
	fs.mkdirSync(dir, {recursive: true});
	rec = {name, dir, frames: []};
	await cdp.send('Page.startScreencast', {format: 'jpeg', quality: 95, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1});
	await page.waitForTimeout(400);
}
async function stopRec() {
	await page.waitForTimeout(300);
	await cdp.send('Page.stopScreencast');
	const lines = ['ffconcat version 1.0'];
	rec.frames.forEach((fr, i) => {
		const next = rec.frames[i + 1]?.t ?? fr.t + 0.5;
		lines.push(`file '${fr.f.replaceAll('\\', '/')}'`, `duration ${Math.max(0.001, next - fr.t).toFixed(4)}`);
	});
	lines.push(`file '${rec.frames.at(-1).f.replaceAll('\\', '/')}'`);
	const list = path.join(rec.dir, 'list.ffconcat');
	fs.writeFileSync(list, lines.join('\n'));
	const out = path.join(root, `public/clips/${rec.name}.mp4`);
	execFileSync('ffmpeg', ['-v', 'error', '-y', '-safe', '0', '-i', list, '-vf', 'scale=1920:1080:flags=lanczos,fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-g', '15', out]);
	const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim();
	console.log('clip', rec.name, rec.frames.length, 'frames', dur, 's');
	rec = null;
}
/** Human-like move: eased path in ~steps frames. */
let mouse = {x: 960, y: 540};
async function moveTo(loc, dx = 0, dy = 0, steps = 28) {
	const b = await loc.first().boundingBox();
	const tx = b.x + b.width / 2 + dx, ty = b.y + b.height / 2 + dy;
	for (let i = 1; i <= steps; i++) {
		const t = i / steps, e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
		await page.mouse.move(mouse.x + (tx - mouse.x) * e, mouse.y + (ty - mouse.y) * e);
		await page.waitForTimeout(16);
	}
	mouse = {x: tx, y: ty};
}
async function click() {
	await page.mouse.down();
	await page.waitForTimeout(90);
	await page.mouse.up();
}
// injected AFTER hydration (adding nodes before React hydrates <html> breaks the app)
const inject = () => page.evaluate((z) => {
		document.documentElement.style.zoom = String(z);
		const st = document.createElement('style');
		st.textContent = 'html{scroll-behavior:auto!important} #cap-cursor{position:fixed;z-index:2147483647;pointer-events:none;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(20,33,61,.35);border:2px solid #fff;box-shadow:0 0 0 1.5px rgba(20,33,61,.7),0 2px 8px rgba(0,0,0,.25);transition:transform .12s}#cap-cursor.down{transform:scale(.7);background:rgba(42,111,151,.65)}#cap-cursor.hide{display:none}';
		document.head.appendChild(st);
		const c = document.createElement('div');
		c.id = 'cap-cursor';
		c.className = 'hide';
		document.body.appendChild(c);
		addEventListener('mousemove', (e) => {
			c.style.left = e.clientX + 'px';
			c.style.top = e.clientY + 'px';
		}, true);
		addEventListener('mousedown', () => c.classList.add('down'), true);
		addEventListener('mouseup', () => c.classList.remove('down'), true);
}, Z);
async function fresh() {
	await page.goto(URL0, {waitUntil: 'networkidle'});
	await page.waitForTimeout(800);
	await inject();
}
async function runSample(id, clipName) {
	await fresh();
	// frame the input + sample buttons (they sit below the 720 px fold)
	await page.locator('[data-sample=mule]').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 840));
	await page.waitForTimeout(300);
	mouse = {x: 1350, y: 390};
	await page.mouse.move(mouse.x, mouse.y);
	await cursor(true);
	if (clipName) await startRec(clipName);
	await page.waitForTimeout(500);
	const t0 = Date.now();
	await moveTo(page.locator(`[data-sample=${id}]`));
	await page.waitForTimeout(250);
	await click();
	try {
		await page.locator('#verdict-title').waitFor({timeout: 30000});
	} catch (e) {
		await page.screenshot({path: path.join(root, 'capture/fail.png')});
		fs.writeFileSync(path.join(root, 'capture/fail.txt'), await page.evaluate(() => document.body.innerText));
		throw e;
	}
	const ms = Date.now() - t0;
	await page.waitForTimeout(1800);
	if (clipName) await stopRec();
	const mode = await page.locator('section[aria-labelledby=verdict-title]').innerText();
	if (!/AI-assisted/i.test(mode)) throw new Error(`sample ${id} did not run in AI mode:\n${mode}`);
	console.log(`sample ${id}: result in ~${ms} ms (incl. cursor move), AI mode`);
}
const want = (g) => !only.length || only.includes(g);

// ── home + the two messages ────────────────────────────────────────────────
if (want('home')) {
	await fresh();
	await shot('home', false);
	await box('home.samples', page.locator('[data-sample=mule]').locator('..'), false);
	await box('home.sampleA', page.locator('[data-sample=mule]'), false);
	await box('home.sampleC', page.locator('[data-sample=tutor]'), false);
	await box('home.privacy', page.getByText('Your message is checked'), false);
	await box('home.form', page.locator('form'), false);
	await box('home.hero', page.locator('h1'), false);
	// the two synthetic sample messages, typed into the real input (not submitted): the film's opening pair
	const {SAMPLES} = await import('../../src/lib/samples.ts');
	for (const [id, name] of [['mule', 'msgA'], ['tutor', 'msgC']]) {
		await page.locator('#offer').fill(SAMPLES.find((s) => s.id === id).text);
		await page.waitForTimeout(300);
		await cursor(false);
		await page.locator('form').screenshot({path: path.join(root, `public/shots/${name}.png`)});
		console.log('shot', name);
	}
}

// ── sample A: the scam ────────────────────────────────────────────────────
if (want('A')) {
	await runSample('mule', 'checkA');
	await shot('resultA');
	const P = page;
	await box('A.verdict', P.locator('section[aria-labelledby=verdict-title]'));
	await box('A.stamp', P.locator('section[aria-labelledby=verdict-title] .animate-stamp'));
	await box('A.summary', P.locator('#verdict-title'));
	await box('A.chip', P.getByText('AI-assisted reading'));
	await box('A.msg', P.locator('section[aria-labelledby=msg-title]'));
	await box('A.mark', P.locator('mark', {hasText: 'lend us your bank account'}));
	await box('A.flags', P.locator('#flags-title'));
	await box('A.card1', P.locator('#flag-ACCOUNT_LENDING'));
	await box('A.card1src', P.locator('#flag-ACCOUNT_LENDING a'));
	await box('A.card1why', P.locator('#flag-ACCOUNT_LENDING p.leading-relaxed'));
	await box('A.next', P.locator('section[aria-labelledby=next-title]'));
	await box('A.nextScameter', P.locator('section[aria-labelledby=next-title] li', {hasText: 'Scameter'}));
	await box('A.next18222', P.locator('section[aria-labelledby=next-title] li', {hasText: '18222'}));
	await box('A.how', P.locator('#how'));
	await box('A.trust', P.locator('#how').getByText('Why you can trust the verdict').locator('..'));
	await box('A.costs', P.locator('#how dl').first());

	// tap the underline -> the app jumps to the explanation card (real interaction)
	await P.locator('#msg-title').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 210));
	await P.waitForTimeout(400);
	const m = P.locator('mark', {hasText: 'lend us your bank account'});
	await box('tap.mark', m, false);
	await shot('tapBefore', false);
	mouse = {x: 1470, y: 900};
	await P.mouse.move(mouse.x, mouse.y);
	await cursor(true);
	await startRec('tapMark');
	await P.waitForTimeout(600);
	await moveTo(m, -90, -12);
	await P.waitForTimeout(300);
	await click();
	await P.waitForTimeout(2200);
	await stopRec();
	await box('tap.card', P.locator('#flag-ACCOUNT_LENDING'), false);
	await shot('tapAfter', false);
}

// ── sample C: the bad deal ────────────────────────────────────────────────
if (want('C')) {
	await runSample('tutor', 'checkC');
	await shot('resultC');
	const P = page;
	await box('C.verdict', P.locator('section[aria-labelledby=verdict-title]'));
	await box('C.stamp', P.locator('section[aria-labelledby=verdict-title] .animate-stamp'));
	await box('C.summary', P.locator('#verdict-title'));
	await box('C.msg', P.locator('section[aria-labelledby=msg-title]'));
	await box('C.tp', P.locator('section[aria-labelledby=tp-title]'));
	await box('C.tpTitle', P.locator('#tp-title'));
	await box('C.real', P.locator('[data-testid=real-hourly]').locator('..'));
	await box('C.adv', P.getByText('Advertised', {exact: true}).first().locator('..'));
	await box('C.cards', P.locator('[data-testid=real-hourly]').locator('../..'));
	await box('C.bars', P.locator('section[aria-labelledby=tp-title] [aria-hidden=true].space-y-2\\.5'));
	await box('C.transport', P.locator('#tp-transport'));
	await box('C.inputs', P.locator('section[aria-labelledby=tp-title] .md\\:grid-cols-3'));
	await box('C.plan', P.locator('#plan-goal').locator('xpath=ancestor::div[contains(@class,"border-t")][1]'));
	await box('C.next', P.locator('section[aria-labelledby=next-title]'));

	// change the fare to 0 -> recalculates instantly in the browser (real interaction)
	const realTop = await P.locator('[data-testid=real-hourly]').evaluate((el) => el.getBoundingClientRect().top + scrollY);
	const trBot = await P.locator('#tp-transport').evaluate((el) => el.getBoundingClientRect().bottom + scrollY);
	console.log('fare span css px', Math.round(trBot - realTop));
	await P.evaluate((y) => window.scrollTo(0, y), realTop - 135);
	await P.waitForTimeout(400);
	await box('fare.real', P.locator('[data-testid=real-hourly]').locator('..'), false);
	await box('fare.cards', P.locator('[data-testid=real-hourly]').locator('../..'), false);
	await box('fare.transport', P.locator('#tp-transport').locator('..'), false);
	await box('fare.drop', P.getByText(/less than it looks|than advertised/).first(), false);
	await shot('fareBefore', false);
	mouse = {x: 1350, y: 300};
	await P.mouse.move(mouse.x, mouse.y);
	await cursor(true);
	await startRec('fare0');
	await P.waitForTimeout(600);
	await moveTo(P.locator('#tp-transport'), 60, 0);
	await P.waitForTimeout(200);
	await click();
	await P.keyboard.press('Control+A');
	await P.waitForTimeout(250);
	await P.keyboard.type('0', {delay: 120});
	await P.waitForTimeout(2000);
	await stopRec();
	await shot('fareAfter', false);
	await shot('resultC_fare0');
	await box('C0.plan', P.locator('#plan-goal').locator('xpath=ancestor::div[contains(@class,"border-t")][1]'));
}

// ── bilingual: toggle 繁中 on a fresh tutoring result ────────────────────────
if (want('zh')) {
	await runSample('tutor', null);
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(400);
	await shot('enTop', false);
	mouse = {x: 1350, y: 630};
	await page.mouse.move(mouse.x, mouse.y);
	await cursor(true);
	await startRec('toggleZh');
	await page.waitForTimeout(700);
	await moveTo(page.getByRole('button', {name: '繁中'}));
	await page.waitForTimeout(250);
	await click();
	await page.waitForTimeout(2200);
	await stopRec();
	await shot('zhTop', false);
	await shot('resultC_zh');
	await box('Z.verdict', page.locator('section[aria-labelledby=verdict-title]'));
	await box('Z.msg', page.locator('section[aria-labelledby=msg-title]'));
	await box('Z.tp', page.locator('section[aria-labelledby=tp-title]'));
	await box('Z.cards', page.locator('[data-testid=real-hourly]').locator('../..'));
	await box('Z.next', page.locator('section[aria-labelledby=next-title]'));
	await box('Z.how', page.locator('#how'));
	await page.getByRole('button', {name: 'EN'}).click();
}

fs.writeFileSync(boxFile, JSON.stringify(boxes, null, 1));
await browser.close();
console.log('boxes', Object.keys(boxes).length);
