/**
 * Shared, fully code-rendered NextSphere demo engine.
 *
 * No source-video frames or pixels are placed in the outputs. The supplied
 * recording is only a read-only reference for the exact host information and
 * guest exchange. UI, typography, motion, logo placement and posters are drawn
 * on the canvas. Run from the repository root with an optional `landscape` or
 * `portrait` argument; no-argument mode renders all four deliverables.
 */
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readdirSync, mkdirSync, writeFileSync, rmSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = process.cwd();
const require = createRequire(import.meta.url);
let canvasPath;
try {
  canvasPath = require.resolve('@napi-rs/canvas');
} catch {
  const store = join(root, 'node_modules/.pnpm');
  const pkg = readdirSync(store).find(name => name.startsWith('@napi-rs+canvas@'));
  if (!pkg) throw new Error('The existing workspace @napi-rs/canvas installation was not found.');
  canvasPath = join(store, pkg, 'node_modules/@napi-rs/canvas/index.js');
}
const { createCanvas, loadImage, GlobalFonts } = await import(pathToFileURL(canvasPath).href);

const OUTPUT = resolve('artifacts/nextsphere-site/public/media');
const TEMP = mkdtempSync(join(tmpdir(), 'nextsphere-code-render-'));
const FPS = 24;
const DURATION = 20;
const GOLD = '#DEB67D';
const GOLD_SOFT = '#C69A62';
const PAPER = '#F7F1E8';
const MUTED = '#9CA5AA';
const APP = '#10151C';
const APP_PANEL = '#171E27';
const APP_EDGE = '#2B3440';
const ACTIVE = '#C7B82C';
const HOST_TEXT_IT = 'Gli orari del check-in sono dalle 15:00 alle 20:00.';
const HOST_TEXT_EN = 'Check-in is available from 15:00 to 20:00.';
const QUESTION_IT = 'Ciao, quando posso fare il check-in?';
const ANSWER_IT = 'Ciao! Il check-in è disponibile dalle 15:00 alle 20:00. Se hai bisogno di ulteriori informazioni o assistenza, non esitare a chiedere!';
const QUESTION_EN = 'Hi, when can I check in?';
const ANSWER_EN = 'Hi! Check-in is available from 15:00 to 20:00. If you need any further information or assistance, feel free to ask!';
const copy = {
  it: {
    demo: 'DEMO ILLUSTRATIVA · INTERFACCIA RICOSTRUITA',
    openTitle: 'Una domanda quotidiana.',
    openSub: 'L’OSPITE CHIEDE',
    settings: 'Configura le informazioni della struttura.',
    settingsTag: 'LE INFORMAZIONI PARTONO DA TE',
    enter: 'Inserisci i tuoi orari di check-in.',
    field: 'ORARIO CHECK-IN',
    entered: 'INFORMAZIONE INSERITA DALL’HOST',
    question: 'LA DOMANDA DELL’OSPITE',
    answer: 'LA RISPOSTA NELLA CHAT',
    answerNote: 'La risposta riprende l’orario inserito dall’host.',
    finalA: 'Le tue informazioni.',
    finalB: 'Le sue risposte.',
    footer: 'NextSphere · Demo illustrativa',
    property: 'B&B Test',
    subtitle: 'Completa indirizzo, contenuti e stato di pubblicazione.',
    breadcrumb: 'Dashboard  /  Strutture  /  B&B Test',
    steps: ['Geolocalizzazione', 'Gestione moduli', 'Suggerimenti', 'Contatti host', 'Llama', 'Pubblicazione'],
    moduleStep: 'Gestione moduli',
    moduleDesc: 'Scegli cosa è più importante in questa sezione e dove insegnare a Llama tutte le informazioni utili per rispondere al meglio ai tuoi ospiti.',
    selected: 'Check-in / Check-out',
    leftModules: ['Struttura', 'Check-in / Check-out', 'Accesso e spazi', 'Servizi interni', 'Regole'],
    fieldLabel: 'Orario check-in',
    status: 'Modificata',
    save: 'Salva',
    saveContinue: 'Salva e continua dopo',
    today: 'Oggi',
    chatTitle: 'Prova Chat',
    chatInput: 'Fai una domanda',
    thanks: 'Grazie per la tua domanda!',
  },
  en: {
    demo: 'ILLUSTRATIVE DEMO · RECREATED INTERFACE',
    openTitle: 'An everyday question.',
    openSub: 'THE GUEST ASKS',
    settings: 'Set up your property information.',
    settingsTag: 'YOUR INFORMATION, YOURS TO SET',
    enter: 'Add your check-in hours.',
    field: 'CHECK-IN HOURS',
    entered: 'INFORMATION ADDED BY THE HOST',
    question: 'THE GUEST’S QUESTION',
    answer: 'THE CHAT’S RESPONSE',
    answerNote: 'The response uses the hours entered by the host.',
    finalA: 'Your information.',
    finalB: 'Its answers.',
    footer: 'NextSphere · Illustrative demo',
    property: 'B&B Test',
    subtitle: 'Complete address, content and publication status.',
    breadcrumb: 'Dashboard  /  Properties  /  B&B Test',
    steps: ['Location', 'Modules', 'Suggestions', 'Host contacts', 'Llama', 'Publish'],
    moduleStep: 'Module management',
    moduleDesc: 'Choose what matters in this section and which details to give Llama so it can answer your guests.',
    selected: 'Check-in / Check-out',
    leftModules: ['Property', 'Check-in / Check-out', 'Access & spaces', 'Guest services', 'House rules'],
    fieldLabel: 'Check-in hours',
    status: 'Edited',
    save: 'Save',
    saveContinue: 'Save and continue later',
    today: 'Today',
    chatTitle: 'Chat preview',
    chatInput: 'Ask a question',
    thanks: 'Thanks for your question!',
  },
};

const args = process.argv.slice(2);
const mode = args[0] || 'all';
if (!['all', 'landscape', 'portrait'].includes(mode)) {
  throw new Error('Usage: node scripts/src/render-nextsphere-demos.mjs [all|landscape|portrait]');
}
const jobs = mode === 'all'
  ? [['landscape', 'it'], ['portrait', 'it'], ['landscape', 'en'], ['portrait', 'en']]
  : mode === 'portrait'
    ? [['portrait', 'it'], ['portrait', 'en']]
    : [['landscape', 'it'], ['landscape', 'en']];

const fontDir = resolve('artifacts/nextsphere-site/public/fonts');
for (const [family, file] of [['Montserrat', 'montserrat-latin.woff2'], ['Inter', 'inter-latin.woff2']]) {
  if (!GlobalFonts.registerFromPath(join(fontDir, file), family)) throw new Error(`Unable to load ${family}.`);
}
const logo = await loadImage(resolve('attached_assets/logo_trasparenza_chiaro_1785754195220.png'));
mkdirSync(OUTPUT, { recursive: true });

const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => { const x = clamp(n); return 1 - (1 - x) ** 3; };
const smooth = n => { const x = clamp(n); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * clamp(t);

function rounded(c, x, y, w, h, r, fill, stroke, lineWidth = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = lineWidth; c.strokeStyle = stroke; c.stroke(); }
}

function setFont(c, size, weight = 500, family = 'Montserrat') {
  c.font = `${weight} ${size}px "${family}"`;
}

function drawText(c, value, x, y, size, color = PAPER, weight = 500, family = 'Montserrat', align = 'left', maxWidth) {
  c.fillStyle = color;
  setFont(c, size, weight, family);
  c.textAlign = align;
  if (maxWidth) c.fillText(value, x, y, maxWidth);
  else c.fillText(value, x, y);
  c.textAlign = 'left';
}

function wrapLines(c, value, maxWidth, size, weight = 500, family = 'Inter') {
  setFont(c, size, weight, family);
  const lines = [];
  for (const paragraph of String(value).split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && c.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = candidate;
    }
    lines.push(line);
  }
  return lines;
}

function drawWrapped(c, value, x, y, maxWidth, size, color, lineHeight, weight = 500, family = 'Inter', maxLines = 5) {
  const lines = wrapLines(c, value, maxWidth, size, weight, family).slice(0, maxLines);
  c.fillStyle = color;
  setFont(c, size, weight, family);
  c.textAlign = 'left';
  lines.forEach((line, i) => c.fillText(line, x, y + i * lineHeight, maxWidth));
  return lines.length;
}

function textWidth(c, text, size, weight = 500, family = 'Inter') {
  setFont(c, size, weight, family);
  return c.measureText(text).width;
}

function drawBase(c, t, lang, w, h, isPortrait) {
  c.clearRect(0, 0, w, h);
  c.fillStyle = '#0E1114';
  c.fillRect(0, 0, w, h);
  const glow = c.createRadialGradient(w * 0.78, h * 0.27, 0, w * 0.78, h * 0.27, isPortrait ? h * 0.65 : w * 0.56);
  glow.addColorStop(0, '#DEB67D1D');
  glow.addColorStop(0.55, '#DEB67D08');
  glow.addColorStop(1, '#DEB67D00');
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);

  const inset = isPortrait ? 62 : 78;
  const headerY = isPortrait ? 75 : 42;
  const logoW = isPortrait ? 210 : 250;
  c.globalAlpha = 0.96;
  c.drawImage(logo, inset, headerY, logoW, logoW * logo.height / logo.width);
  c.globalAlpha = 1;
  const labelSize = isPortrait ? 17 : 18;
  drawText(c, copy[lang].demo, w - inset, headerY + (isPortrait ? 27 : 24), labelSize, GOLD, 600, 'Inter', 'right', isPortrait ? w * 0.56 : w * 0.6);
  c.fillStyle = '#FFFFFF17';
  c.fillRect(inset, isPortrait ? 180 : 164, w - inset * 2, 1);
  c.fillStyle = '#DEB67D22';
  c.fillRect(inset, h - (isPortrait ? 82 : 43), w - inset * 2, 3);
  c.fillStyle = GOLD;
  c.fillRect(inset, h - (isPortrait ? 82 : 43), (w - inset * 2) * clamp(t / DURATION), 3);
  drawText(c, copy[lang].footer, inset, h - (isPortrait ? 48 : 21), isPortrait ? 15 : 14, MUTED, 500, 'Inter');
  drawText(c, lang === 'it' ? '20 s · SENZA AUDIO' : '20 s · NO AUDIO',
    w - inset, h - (isPortrait ? 48 : 21), isPortrait ? 14 : 13, '#778187', 500, 'Inter', 'right');
}

function drawAppChrome(c, box, lang, isPortrait) {
  const l = copy[lang];
  const { x, y, w, h } = box;
  rounded(c, x, y, w, h, isPortrait ? 22 : 18, APP, '#343C46', 2);
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, isPortrait ? 22 : 18);
  c.clip();
  c.fillStyle = '#11171E';
  c.fillRect(x, y, w, isPortrait ? 120 : 84);
  drawText(c, l.property, x + (isPortrait ? 28 : 34), y + (isPortrait ? 45 : 34), isPortrait ? 24 : 22, PAPER, 700);
  if (!isPortrait) {
    drawText(c, l.subtitle, x + 34, y + 56, 12, '#9DA6AE', 500, 'Inter');
    drawText(c, l.breadcrumb, x + w - 34, y + 43, 12, '#8D979F', 500, 'Inter', 'right', w * 0.46);
  }
  c.restore();
}

function drawStepper(c, box, lang, isPortrait, progress = 1) {
  const { x, y, w } = box;
  const labels = copy[lang].steps;
  const left = x + (isPortrait ? 32 : 40);
  const right = x + w - (isPortrait ? 32 : 40);
  const lineY = y + (isPortrait ? 156 : 133);
  c.fillStyle = '#29313B';
  c.fillRect(left, lineY, right - left, 2);
  c.fillStyle = ACTIVE;
  c.fillRect(left, lineY, (right - left) * progress, 2);
  labels.forEach((name, i) => {
    const px = left + (right - left) * i / (labels.length - 1);
    c.beginPath();
    c.arc(px, lineY, isPortrait ? 12 : 10, 0, Math.PI * 2);
    c.fillStyle = i < 1 ? '#263F39' : i === 1 ? '#393720' : '#1D242D';
    c.fill();
    c.lineWidth = i === 1 ? 2 : 1;
    c.strokeStyle = i === 1 ? ACTIVE : i === 0 ? '#4B8B6B' : '#3A424D';
    c.stroke();
    drawText(c, String(i + 1), px, lineY + (isPortrait ? 4 : 3.5), isPortrait ? 10 : 9, i === 1 ? '#E6D963' : '#96A0A8', 600, 'Inter', 'center');
    if (!isPortrait) {
      const maxW = (right - left) / 5.5;
      drawText(c, name, px, lineY + 29, 10, i === 1 ? '#D9DDE0' : '#7E8992', i === 1 ? 600 : 500, 'Inter', 'center', maxW);
    }
  });
}

function drawInterface(c, t, lang, isPortrait, typeAmount = 1, mode = 'form') {
  const l = copy[lang];
  const box = isPortrait
    ? { x: 54, y: 390, w: 972, h: 940 }
    : { x: 74, y: 280, w: 1772, h: 650 };
  drawAppChrome(c, box, lang, isPortrait);
  drawStepper(c, box, lang, isPortrait, 0.22);
  const { x, y, w, h } = box;
  const contentY = y + (isPortrait ? 207 : 173);
  const sideX = x + (isPortrait ? 28 : 36);
  const sideW = isPortrait ? w - 56 : 530;
  const detailX = isPortrait ? sideX : sideX + sideW + 24;
  const detailW = isPortrait ? sideW : x + w - 34 - detailX;
  const titleSize = isPortrait ? 22 : 20;
  drawText(c, lang === 'it' ? `PASSO 2 DI 6 · ${l.moduleStep.toUpperCase()}` : `STEP 2 OF 6 · ${l.moduleStep.toUpperCase()}`,
    sideX, contentY + (isPortrait ? 4 : 2), isPortrait ? 16 : 11, '#A9B1B8', 600, 'Inter');
  drawText(c, l.moduleStep, sideX, contentY + (isPortrait ? 40 : 34), titleSize, PAPER, 700);
  if (!isPortrait) {
    drawWrapped(c, l.moduleDesc, sideX, contentY + 59, sideW - 8, 12, '#818D96', 16, 500, 'Inter', 2);
    drawModuleList(c, sideX, contentY + 108, sideW, 360, l, mode);
    drawHostField(c, detailX, contentY + 10, detailW, isPortrait ? 400 : 408, l, typeAmount, isPortrait, mode);
    drawText(c, l.saveContinue, sideX, y + h - 35, 11, '#9FA8AF', 500, 'Inter');
    rounded(c, detailX, y + h - 57, 76, 30, 7, '#303741', '#4B5661', 1);
    drawText(c, l.save, detailX + 38, y + h - 37, 12, '#DADEE1', 600, 'Inter', 'center');
    drawText(c, lang === 'it' ? 'Continua allo step successivo' : 'Continue to next step', x + w - 34, y + h - 36, 11, '#B4BBC0', 500, 'Inter', 'right');
  } else {
    drawModuleList(c, sideX, contentY + 58, sideW, 250, l, mode, true);
    drawHostField(c, detailX, contentY + 166, detailW, 500, l, typeAmount, isPortrait, mode);
    drawText(c, l.saveContinue, sideX, y + h - 40, 11, '#A1AAB2', 500, 'Inter');
    rounded(c, x + w - 102, y + h - 61, 72, 34, 7, '#303741', '#4B5661', 1);
    drawText(c, l.save, x + w - 66, y + h - 39, 12, '#DADEE1', 600, 'Inter', 'center');
  }
  return box;
}

function drawModuleList(c, x, y, w, h, l, mode, isPortrait = false) {
  const rowH = mode === 'modules' ? 48 : isPortrait ? 68 : 54;
  const names = mode === 'modules'
    ? l.leftModules.slice(0, 5)
    : isPortrait ? [l.selected] : l.leftModules.slice(0, 3);
  const gap = 7;
  names.forEach((name, i) => {
    const yy = y + i * (rowH + gap);
    const active = name === l.selected;
    rounded(c, x, yy, w, rowH, 8, active ? '#242822' : APP_PANEL, active ? '#A69B34' : APP_EDGE, active ? 1.5 : 1);
    c.fillStyle = active ? ACTIVE : '#46515C';
    c.fillRect(x + 12, yy + 12, 3, rowH - 24);
    drawText(c, name, x + 28, yy + rowH * 0.48, isPortrait ? 20 : Math.min(15, rowH * 0.29), active ? '#F2EEDC' : '#B9C0C6', active ? 600 : 500, 'Inter', 'left', w - 40);
    if (active && mode === 'modules') drawText(c, langText(l, '7 domande', '7 questions'), x + 28, yy + rowH - 8, 10, '#818B93', 500, 'Inter');
  });
}

function langText(l, it, en) {
  return l.property === 'B&B Test' && (l.field === 'ORARIO CHECK-IN') ? it : en;
}

function drawHostField(c, x, y, w, h, l, typeAmount, isPortrait, mode) {
  const fieldFont = isPortrait ? 32 : 18;
  const fieldLineHeight = isPortrait ? 43 : 27;
  const fieldTop = isPortrait ? 155 : 137;
  drawText(c, l.selected, x, y + 22, isPortrait ? 20 : 13, '#E5E8EA', 600, 'Inter');
  drawText(c, l.fieldLabel, x + 10, y + (isPortrait ? 66 : 54), isPortrait ? 22 : 14, '#D8DDE1', 600, 'Inter');
  rounded(c, x + 8, y + 83, w - 16, isPortrait ? 300 : 183, 11, '#141B22', '#3A4651', 1.5);
  rounded(c, x + 17, y + 95, isPortrait ? 112 : 86, isPortrait ? 30 : 22, 11, '#4A4520', null);
  drawText(c, l.status, x + (isPortrait ? 73 : 60), y + (isPortrait ? 116 : 110), isPortrait ? 14 : 10, '#E0D34C', 600, 'Inter', 'center');
  const sentence = l.field === 'ORARIO CHECK-IN' ? HOST_TEXT_IT : HOST_TEXT_EN;
  const rendered = sentence.slice(0, Math.max(0, Math.floor(sentence.length * typeAmount)));
  drawWrapped(c, rendered, x + 22, y + fieldTop, w - 54, fieldFont, '#E4E7E8', fieldLineHeight, 500, 'Inter', 3);
  if (typeAmount < 0.98) {
    const lines = wrapLines(c, rendered, w - 54, fieldFont, 500, 'Inter');
    const last = lines[lines.length - 1] || '';
    const cursorX = x + 22 + textWidth(c, last, fieldFont, 500, 'Inter') + 2;
    const cursorY = y + fieldTop + (lines.length - 1) * fieldLineHeight - fieldFont + 4;
    c.fillStyle = GOLD;
    c.fillRect(Math.min(cursorX, x + w - 22), cursorY, 2, isPortrait ? 30 : 21);
  }
  const lowY = y + (isPortrait ? 395 : 259);
  drawText(c, l.fieldLabel, x + 10, lowY, isPortrait ? 14 : 10, '#87939C', 500, 'Inter');
  rounded(c, x + 8, lowY + 13, isPortrait ? 112 : 79, isPortrait ? 33 : 24, 6, '#222B34', '#36434D', 1);
  drawText(c, langText(l, 'Aggiungi allegato', 'Add attachment'), x + (isPortrait ? 64 : 47), lowY + (isPortrait ? 35 : 30), isPortrait ? 12 : 9, '#A9B2B9', 500, 'Inter', 'center');
  if (mode === 'saved') {
    rounded(c, x + w - (isPortrait ? 98 : 88), lowY + 13, isPortrait ? 86 : 76, isPortrait ? 33 : 24, 6, '#242B31', '#4A555E', 1);
    drawText(c, langText(l, 'Salvato', 'Saved'), x + w - (isPortrait ? 55 : 50), lowY + (isPortrait ? 35 : 30), isPortrait ? 12 : 9, '#B2BEAD', 600, 'Inter', 'center');
  }
  void h;
}

function drawQuestionCard(c, value, x, y, w, h, isPortrait, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  rounded(c, x, y, w, h, isPortrait ? 26 : 22, '#D7B28B', '#E6C6A5', 1);
  drawWrapped(c, value, x + (isPortrait ? 26 : 30), y + h * 0.53, w - (isPortrait ? 52 : 60),
    isPortrait ? 31 : 34, '#302820', isPortrait ? 42 : 45, 600, 'Montserrat', 3);
  c.restore();
}

function drawChat(c, t, lang, isPortrait, includeAnswer) {
  const l = copy[lang];
  const q = lang === 'it' ? QUESTION_IT : QUESTION_EN;
  const a = lang === 'it' ? ANSWER_IT : ANSWER_EN;
  const box = isPortrait
    ? { x: 54, y: 365, w: 972, h: 1030 }
    : { x: 74, y: 285, w: 1772, h: 670 };
  rounded(c, box.x, box.y, box.w, box.h, isPortrait ? 22 : 18, '#EDE8DF', '#D7D0C6', 2);
  c.save();
  c.beginPath();
  c.roundRect(box.x, box.y, box.w, box.h, isPortrait ? 22 : 18);
  c.clip();
  c.fillStyle = '#121820';
  c.fillRect(box.x, box.y, box.w, isPortrait ? 114 : 80);
  c.beginPath();
  c.arc(box.x + (isPortrait ? 40 : 38), box.y + (isPortrait ? 54 : 40), isPortrait ? 18 : 15, 0, Math.PI * 2);
  c.fillStyle = '#D7D0C5';
  c.fill();
  drawText(c, 'B', box.x + (isPortrait ? 40 : 38), box.y + (isPortrait ? 60 : 45), isPortrait ? 17 : 14, '#38404A', 700, 'Montserrat', 'center');
  drawText(c, l.property, box.x + (isPortrait ? 72 : 66), box.y + (isPortrait ? 51 : 35), isPortrait ? 19 : 17, '#F1F2F2', 600);
  drawText(c, l.chatTitle, box.x + (isPortrait ? 72 : 66), box.y + (isPortrait ? 78 : 56), isPortrait ? 12 : 11, '#9FA8AF', 500, 'Inter');
  const centerX = box.x + box.w / 2;
  rounded(c, centerX - (isPortrait ? 53 : 41), box.y + (isPortrait ? 133 : 94), isPortrait ? 106 : 82, isPortrait ? 32 : 25, 15, '#FBF9F5', '#DAD4CB', 1);
  drawText(c, l.today, centerX, box.y + (isPortrait ? 154 : 111), isPortrait ? 13 : 11, '#5F666C', 500, 'Inter', 'center');
  const pad = isPortrait ? 36 : 42;
  const bubbleW = isPortrait ? box.w - 130 : 760;
  const qH = isPortrait ? 130 : 84;
  const qX = box.x + box.w - pad - bubbleW;
  const qY = box.y + (isPortrait ? 202 : 148);
  const revealQ = ease((t - 11.15) / 0.45);
  if (t > 11.05) drawQuestionCard(c, q, qX, mix(qY + 28, qY, revealQ), bubbleW, qH, isPortrait, revealQ);

  if (includeAnswer) {
    const answerW = isPortrait ? box.w - 120 : 960;
    const ax = box.x + pad;
    const ay = box.y + (isPortrait ? 350 : 290);
    const ah = isPortrait ? 300 : 158;
    const revealA = ease((t - 13.05) / 0.6);
    c.save();
    c.globalAlpha *= revealA;
    rounded(c, ax, ay, answerW, ah, isPortrait ? 25 : 20, '#171D25', '#242D36', 1);
    drawWrapped(c, a, ax + (isPortrait ? 28 : 31), ay + (isPortrait ? 49 : 45), answerW - (isPortrait ? 56 : 62),
      isPortrait ? 34 : 25, '#F2F0EC', isPortrait ? 47 : 33, 500, 'Inter', isPortrait ? 5 : 4);
    drawText(c, lang === 'it' ? '12:32' : '12:32', ax + answerW - 24, ay + ah - 16, 11, '#939CA3', 500, 'Inter', 'right');
    c.restore();
  }
  const bottom = box.y + box.h - (isPortrait ? 78 : 56);
  c.fillStyle = '#17202A';
  c.fillRect(box.x, bottom, box.w, isPortrait ? 78 : 56);
  rounded(c, box.x + pad, bottom + (isPortrait ? 17 : 10), box.w - pad * 2 - (isPortrait ? 46 : 39), isPortrait ? 45 : 36, 8, '#202832', '#3A4550', 1);
  drawText(c, l.chatInput, box.x + pad + 14, bottom + (isPortrait ? 46 : 32), isPortrait ? 14 : 13, '#9DA7AF', 500, 'Inter');
  rounded(c, box.x + box.w - pad - (isPortrait ? 39 : 32), bottom + (isPortrait ? 19 : 12), isPortrait ? 36 : 28, isPortrait ? 40 : 32, 7, '#D7B28B', null);
  c.fillStyle = '#4C3B2D';
  c.beginPath();
  c.moveTo(box.x + box.w - pad - (isPortrait ? 28 : 23), bottom + (isPortrait ? 29 : 21));
  c.lineTo(box.x + box.w - pad - (isPortrait ? 15 : 11), bottom + (isPortrait ? 39 : 27));
  c.lineTo(box.x + box.w - pad - (isPortrait ? 28 : 23), bottom + (isPortrait ? 49 : 34));
  c.closePath();
  c.fill();
  c.restore();
  return box;
}

function drawOpening(c, t, lang, isPortrait, w, h) {
  const l = copy[lang];
  const p = ease(t / 0.38);
  if (isPortrait) {
    drawText(c, l.openSub, 68, 370, 20, GOLD, 600, 'Inter');
    drawText(c, l.openTitle, 68, 487 - (1 - p) * 22, 57, PAPER, 700, 'Montserrat', 'left', w - 136);
    drawQuestionCard(c, lang === 'it' ? QUESTION_IT : QUESTION_EN, 68, 650 + (1 - p) * 34, w - 136, 224, true, p);
    drawText(c, lang === 'it' ? 'Una risposta legata alle informazioni della struttura.' : 'An answer grounded in the property information.',
      68, 1070, 25, MUTED, 500, 'Inter', 'left', w - 136);
  } else {
    drawText(c, l.openSub, 150, 344, 20, GOLD, 600, 'Inter');
    drawText(c, l.openTitle, 150, 458 - (1 - p) * 24, 70, PAPER, 700, 'Montserrat', 'left', 780);
    drawQuestionCard(c, lang === 'it' ? QUESTION_IT : QUESTION_EN, 910, 535 + (1 - p) * 35, 820, 134, false, p);
    drawText(c, lang === 'it' ? 'Una risposta legata alle informazioni della struttura.' : 'An answer grounded in the property information.',
      910, 748, 25, MUTED, 500, 'Inter', 'left', 820);
  }
}

function drawSceneCaption(c, main, note, isPortrait, w, y, yNote) {
  const margin = isPortrait ? 68 : 100;
  const size = isPortrait ? 43 : 48;
  drawText(c, main, margin, y, size, PAPER, 700, 'Montserrat', 'left', w - margin * 2);
  if (note) drawText(c, note, margin, yNote, isPortrait ? 18 : 19, MUTED, 500, 'Inter', 'left', w - margin * 2);
}

function drawOutro(c, t, lang, isPortrait, w, h) {
  const s = t - 17;
  const reveal = ease(s / 0.45);
  const sweep = smooth((s - 1.2) / 1.5);
  if (isPortrait) {
    c.globalAlpha = reveal;
    drawText(c, copy[lang].finalA, w / 2, 720 - (1 - reveal) * 24, 61, PAPER, 700, 'Montserrat', 'center', w - 100);
    drawText(c, copy[lang].finalB, w / 2, 824 - (1 - reveal) * 24, 61, GOLD, 700, 'Montserrat', 'center', w - 100);
    c.globalAlpha = 1;
    const logoW = 290;
    c.globalAlpha = ease((s - 0.35) / 0.5);
    c.drawImage(logo, (w - logoW) / 2, 1010, logoW, logoW * logo.height / logo.width);
    c.globalAlpha = 1;
    drawText(c, '15:00  —  20:00', w / 2, 1210, 25, '#C7C0B6', 500, 'Inter', 'center');
    c.fillStyle = '#DEB67D33';
    rounded(c, 100, 1332, w - 200, 2, 1, '#DEB67D33');
    c.fillStyle = GOLD;
    c.fillRect(100, 1331, (w - 200) * sweep, 3);
    drawText(c, copy[lang].footer, w / 2, 1410, 18, MUTED, 500, 'Inter', 'center');
  } else {
    c.globalAlpha = reveal;
    drawText(c, copy[lang].finalA, w / 2, 438 - (1 - reveal) * 24, 84, PAPER, 700, 'Montserrat', 'center');
    drawText(c, copy[lang].finalB, w / 2, 554 - (1 - reveal) * 24, 84, GOLD, 700, 'Montserrat', 'center');
    c.globalAlpha = 1;
    const logoW = 300;
    c.globalAlpha = ease((s - 0.35) / 0.5);
    c.drawImage(logo, (w - logoW) / 2, 664, logoW, logoW * logo.height / logo.width);
    c.globalAlpha = 1;
    drawText(c, '15:00  —  20:00', w / 2, 802, 22, '#C7C0B6', 500, 'Inter', 'center');
    c.fillStyle = '#DEB67D33';
    c.fillRect(590, 858, 740, 2);
    c.fillStyle = GOLD;
    c.fillRect(590, 857, 740 * sweep, 3);
  }
}

function makeRenderer(lang, isPortrait) {
  const w = isPortrait ? 1080 : 1920;
  const h = isPortrait ? 1920 : 1080;
  const canvas = createCanvas(w, h);
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  const baseFrame = (t) => drawBase(c, t, lang, w, h, isPortrait);

  function frame(t) {
    baseFrame(t);
    if (t < 2) {
      drawOpening(c, t, lang, isPortrait, w, h);
    } else if (t < 5) {
      const s = t - 2;
      drawSceneCaption(c, copy[lang].settings, copy[lang].settingsTag, isPortrait, w,
        isPortrait ? 298 : 225, isPortrait ? 355 : 265);
      const box = isPortrait
        ? { x: 54, y: 520, w: 972, h: 955 }
        : { x: 74, y: 285, w: 1772, h: 620 };
      drawAppChrome(c, box, lang, isPortrait);
      drawStepper(c, box, lang, isPortrait, ease(s / 1.6) * 0.22);
      const listX = box.x + (isPortrait ? 24 : 44);
      const listY = box.y + (isPortrait ? 205 : 185);
      drawText(c, copy[lang].moduleStep, listX, listY, isPortrait ? 20 : 18, PAPER, 700);
      drawText(c, lang === 'it' ? 'Scegli le informazioni utili ai tuoi ospiti.' : 'Choose the details your guests need.',
        listX, listY + (isPortrait ? 37 : 30), isPortrait ? 15 : 14, '#9AA4AC', 500, 'Inter', 'left', box.w - (isPortrait ? 48 : 88));
      const moduleNames = copy[lang].leftModules.slice(0, 5);
      const rowH = isPortrait ? 75 : 56;
      const startY = listY + (isPortrait ? 70 : 54);
      moduleNames.forEach((name, i) => {
        const incoming = ease((s - 0.22 - i * 0.1) / 0.45);
        const rowW = isPortrait ? box.w - 48 : 785;
        const xx = listX + (1 - incoming) * (isPortrait ? 22 : 34);
        const yy = startY + i * (rowH + (isPortrait ? 10 : 8));
        rounded(c, xx, yy, rowW, rowH, 10, i === 1 ? '#25271F' : APP_PANEL, i === 1 ? '#AAA13A' : APP_EDGE, i === 1 ? 1.5 : 1);
        c.fillStyle = i === 1 ? ACTIVE : '#46515C';
        c.fillRect(xx + 14, yy + 14, 3, rowH - 28);
        drawText(c, name, xx + 31, yy + rowH * 0.62, isPortrait ? 17 : 15, i === 1 ? '#F4F0DD' : '#B9C0C6', i === 1 ? 600 : 500, 'Inter');
      });
      if (!isPortrait) {
        const textX = box.x + 960;
        drawText(c, copy[lang].selected, textX, listY, 18, '#E4E7E9', 600, 'Inter');
        rounded(c, textX, listY + 24, box.x + box.w - textX - 38, 294, 12, APP_PANEL, APP_EDGE, 1);
        drawText(c, copy[lang].fieldLabel, textX + 22, listY + 62, 15, '#DCE0E2', 600, 'Inter');
        drawText(c, lang === 'it' ? 'Aggiungi le informazioni che vuoi condividere.' : 'Add the information you want to share.',
          textX + 22, listY + 96, 13, '#89949D', 500, 'Inter');
        const detailReveal = ease((s - 0.65) / 0.55);
        c.globalAlpha = detailReveal;
        rounded(c, textX + 22, listY + 124, box.x + box.w - textX - 82, 108, 10, '#131A21', '#39454F', 1);
        c.globalAlpha = 1;
      }
    } else if (t < 9) {
      const s = t - 5;
      drawSceneCaption(c, copy[lang].enter, copy[lang].settingsTag, isPortrait, w,
        isPortrait ? 300 : 225, isPortrait ? 357 : 265);
      const progress = ease((s - 0.12) / 3.1);
      drawInterface(c, t, lang, isPortrait, progress, 'form');
      if (s > 3.2) {
        const e = ease((s - 3.2) / 0.3);
        c.globalAlpha = e;
        drawText(c, copy[lang].field, isPortrait ? 68 : 100, isPortrait ? 1550 : 957, isPortrait ? 17 : 16, GOLD, 600, 'Inter');
        drawText(c, '15:00 — 20:00', isPortrait ? 68 : 100, isPortrait ? 1610 : 1000, isPortrait ? 33 : 36, PAPER, 700);
        c.globalAlpha = 1;
      }
    } else if (t < 11) {
      const e = ease((t - 9) / 0.45);
      drawSceneCaption(c, copy[lang].entered, copy[lang].settingsTag, isPortrait, w,
        isPortrait ? 300 : 225, isPortrait ? 356 : 265);
      drawInterface(c, t, lang, isPortrait, 1, 'saved');
      c.globalAlpha = e;
      if (isPortrait) {
        drawText(c, '15:00 — 20:00', 68, 1580, 36, GOLD, 700);
        drawText(c, copy[lang].field, 68, 1535, 16, MUTED, 600, 'Inter');
      } else {
        rounded(c, 120, 975, 580, 48, 12, '#161D24', '#5A4B37', 1);
        drawText(c, '15:00 — 20:00', 410, 1007, 26, GOLD, 700, 'Inter', 'center');
      }
      c.globalAlpha = 1;
    } else if (t < 13) {
      drawSceneCaption(c, copy[lang].question, copy[lang].answerNote, isPortrait, w,
        isPortrait ? 284 : 225, isPortrait ? 340 : 265);
      drawChat(c, t, lang, isPortrait, false);
    } else if (t < 17) {
      drawSceneCaption(c, copy[lang].answer, copy[lang].answerNote, isPortrait, w,
        isPortrait ? 284 : 225, isPortrait ? 340 : 265);
      drawChat(c, t, lang, isPortrait, true);
    } else {
      drawOutro(c, t, lang, isPortrait, w, h);
    }
  }
  return { frame, canvas, context: c, w, h };
}

async function renderOne(format, lang) {
  const portrait = format === 'portrait';
  const { frame, canvas, context, w, h } = makeRenderer(lang, portrait);
  const stem = portrait
    ? lang === 'it' ? 'nextsphere-demo-vertical' : 'nextsphere-demo-vertical-en'
    : lang === 'it' ? 'nextsphere-demo' : 'nextsphere-demo-en';
  const movie = join(OUTPUT, `${stem}.mp4`);
  const poster = join(OUTPUT, `${stem}-poster.jpg`);
  const crf = portrait ? '22' : '21';
  const encoder = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-threads', '2',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', String(FPS),
    '-i', 'pipe:0', '-an', '-c:v', 'libx264', '-threads', '2', '-preset', 'fast',
    '-crf', crf, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', movie,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });
  let errorLog = '';
  encoder.stderr.on('data', data => { errorLog += data.toString(); });
  const closed = once(encoder, 'close');
  encoder.stdin.on('error', () => { /* The encoder's stderr is reported below. */ });
  for (let i = 0; i < DURATION * FPS; i++) {
    frame(i / FPS);
    const pixels = context.getImageData(0, 0, w, h);
    if (!encoder.stdin.write(Buffer.from(pixels.data.buffer, pixels.data.byteOffset, pixels.data.byteLength))) {
      await Promise.race([once(encoder.stdin, 'drain'), closed.then(() => { throw new Error(errorLog || 'FFmpeg closed during render.'); })]);
    }
    if (i % (FPS * 5) === 0) console.log(`${stem}: ${i / FPS}/${DURATION}s`);
  }
  encoder.stdin.end();
  const [exitCode] = await closed;
  if (exitCode !== 0) throw new Error(errorLog || `FFmpeg failed while rendering ${stem}: ${exitCode}`);
  frame(14.4);
  writeFileSync(poster, canvas.toBuffer('image/jpeg', 88));
  console.log(`Saved ${movie} (${statSync(movie).size} bytes) and ${poster}`);
}

try {
  if (!existsSync(resolve('attached_assets/video_demo_1790850842499.mp4'))) {
    throw new Error('The read-only reference recording is missing; no source pixels are used in renders.');
  }
  for (const [format, lang] of jobs) await renderOne(format, lang);
} finally {
  rmSync(TEMP, { recursive: true, force: true });
}
