/**
 * Hood planner: indicative canopy sizing + live plan-view drawing.
 *
 * Rules (from Freshvent's published guidance, confirmed on site for every real project):
 *  - Wall canopy: ~150 mm overhang on the front and each open end.
 *  - Island canopy: open on four sides, so a larger overhang (300 mm used as a starting point).
 *  - Mounting height ~2,000 mm floor to lower edge.
 *  - Stainless steel baffle filters in ~500 mm modules (one bank for wall, two back-to-back for island).
 */

type Layout = 'wall' | 'island';
type Duty = 'light' | 'medium' | 'heavy';

interface State {
  layout: Layout;
  length: number; // m
  depth: number; // m
  duty: Duty;
}

const DUTY_LABEL: Record<Duty, string> = {
  light: 'Steam & boil',
  medium: 'Ranges & tawas',
  heavy: 'Tandoor, wok & fry',
};

const ADVICE: Record<Duty, string> = {
  light:
    'Mostly moisture. Sealed joints and a proper grease channel with a drain cup matter most, so nothing drips back onto the line.',
  medium:
    'Grease-heavy. Stainless steel baffle filters that lift out for washing in a sink, and a canopy that overhangs the full line.',
  heavy:
    'Intense heat and grease. A heavy-duty hood with baffle filters and a fan sized for peak load; plan to wash filters every few days.',
};

const fmt = (n: number) => n.toLocaleString('en-IN');
const roundUp = (mm: number, step = 50) => Math.ceil(mm / step) * step;

export function compute(s: State) {
  const overhang = s.layout === 'wall' ? 150 : 300;
  const lineL = Math.round(s.length * 1000);
  const lineD = Math.round(s.depth * 1000);
  const hoodL = roundUp(lineL + 2 * overhang);
  const hoodD = roundUp(s.layout === 'wall' ? lineD + overhang : lineD + 2 * overhang);
  const perBank = Math.max(1, Math.ceil((hoodL - 100) / 500));
  const banks = s.layout === 'wall' ? 1 : 2;
  return { overhang, lineL, lineD, hoodL, hoodD, perBank, banks, filters: perBank * banks };
}

const W = 640;
const H = 380;

function draw(svg: SVGSVGElement, s: State, id: string) {
  const layer = svg.querySelector<SVGGElement>('[data-layer="drawing"]');
  if (!layer) return;
  const r = compute(s);

  const padX = 78;
  const top = s.layout === 'wall' ? 64 : 44;
  const bottom = 86;
  const scale = Math.min((W - padX * 2) / r.hoodL, (H - top - bottom) / r.hoodD);

  const hw = r.hoodL * scale;
  const hd = r.hoodD * scale;
  const hx = (W - hw) / 2;
  const hy = s.layout === 'wall' ? top : top + (H - top - bottom - hd) / 2;

  const lw = r.lineL * scale;
  const ld = r.lineD * scale;
  const lx = hx + r.overhang * scale;
  const ly = s.layout === 'wall' ? hy : hy + r.overhang * scale;

  const parts: string[] = [];

  // Wall
  if (s.layout === 'wall') {
    parts.push(`<rect x="${hx - 40}" y="${hy - 20}" width="${hw + 80}" height="20" fill="url(#${id}-hatch)"/>`);
    parts.push(`<line x1="${hx - 40}" y1="${hy}" x2="${hx + hw + 40}" y2="${hy}" stroke="rgba(141,184,226,.55)" stroke-width="1.25"/>`);
    parts.push(`<text x="${hx - 40}" y="${hy - 28}">WALL</text>`);
  }

  // Hood outline
  parts.push(`<rect class="hood" x="${hx}" y="${hy}" width="${hw}" height="${hd}" rx="2"/>`);

  // Filter banks
  const bankH = Math.max(8, Math.min(18, hd * 0.16));
  const bankYs =
    s.layout === 'wall' ? [hy + 4] : [hy + hd / 2 - bankH - 2, hy + hd / 2 + 2];
  const fw = (hw - 12) / r.perBank;
  for (const by of bankYs) {
    parts.push(`<rect x="${hx + 6}" y="${by}" width="${hw - 12}" height="${bankH}" fill="url(#${id}-filter)" stroke="rgba(242,107,53,.6)" stroke-width="1"/>`);
    for (let i = 1; i < r.perBank; i++) {
      const x = hx + 6 + i * fw;
      parts.push(`<line x1="${x}" y1="${by}" x2="${x}" y2="${by + bankH}" stroke="rgba(242,107,53,.8)" stroke-width="1"/>`);
    }
  }

  // Cooking line + equipment units
  parts.push(`<rect class="cline" x="${lx}" y="${ly}" width="${lw}" height="${ld}" rx="2"/>`);
  const units = Math.max(1, Math.round(s.length / 0.9));
  const uw = lw / units;
  for (let i = 0; i < units; i++) {
    const ux = lx + i * uw;
    if (i > 0) parts.push(`<line class="unit" x1="${ux}" y1="${ly + 3}" x2="${ux}" y2="${ly + ld - 3}"/>`);
    const cx = ux + uw / 2;
    const cy = ly + ld / 2;
    if (s.duty === 'heavy') {
      const rad = Math.min(uw, ld) * 0.3;
      parts.push(`<circle class="burner" cx="${cx}" cy="${cy}" r="${rad}"/><circle class="burner" cx="${cx}" cy="${cy}" r="${rad * 0.45}"/>`);
    } else if (s.duty === 'medium') {
      const rad = Math.min(uw, ld) * 0.14;
      const dx = uw * 0.22;
      const dy = ld * 0.22;
      for (const [ox, oy] of [[-dx, -dy], [dx, -dy], [-dx, dy], [dx, dy]]) {
        parts.push(`<circle class="burner" cx="${cx + ox}" cy="${cy + oy}" r="${rad}"/>`);
      }
    } else {
      const pw = uw * 0.62;
      const ph = ld * 0.55;
      parts.push(`<rect class="burner" x="${cx - pw / 2}" y="${cy - ph / 2}" width="${pw}" height="${ph}" rx="${Math.min(pw, ph) * 0.18}"/>`);
    }
  }

  // Dimension: overall length (below)
  const dy = hy + hd + 34;
  const tick = (x: number, y: number) => `<line class="dim" x1="${x - 5}" y1="${y + 5}" x2="${x + 5}" y2="${y - 5}"/>`;
  parts.push(`<line class="dim" x1="${hx}" y1="${hy + hd + 6}" x2="${hx}" y2="${dy + 8}"/>`);
  parts.push(`<line class="dim" x1="${hx + hw}" y1="${hy + hd + 6}" x2="${hx + hw}" y2="${dy + 8}"/>`);
  parts.push(`<line class="dim" x1="${hx}" y1="${dy}" x2="${hx + hw}" y2="${dy}"/>`);
  parts.push(tick(hx, dy) + tick(hx + hw, dy));
  parts.push(`<text class="t-strong" x="${hx + hw / 2}" y="${dy - 8}" text-anchor="middle">${fmt(r.hoodL)}</text>`);

  // Dimension: depth (right)
  const dx = hx + hw + 30;
  parts.push(`<line class="dim" x1="${hx + hw + 6}" y1="${hy}" x2="${dx + 8}" y2="${hy}"/>`);
  parts.push(`<line class="dim" x1="${hx + hw + 6}" y1="${hy + hd}" x2="${dx + 8}" y2="${hy + hd}"/>`);
  parts.push(`<line class="dim" x1="${dx}" y1="${hy}" x2="${dx}" y2="${hy + hd}"/>`);
  parts.push(tick(dx, hy) + tick(dx, hy + hd));
  parts.push(`<text class="t-strong" x="${dx + 16}" y="${hy + hd / 2}" text-anchor="middle" transform="rotate(-90 ${dx + 16} ${hy + hd / 2})">${fmt(r.hoodD)}</text>`);

  // Overhang callout (left end)
  const oy = ly + ld / 2;
  parts.push(`<line class="dim-accent" x1="${hx}" y1="${oy}" x2="${lx}" y2="${oy}"/>`);
  parts.push(`<line class="dim-accent" x1="${hx}" y1="${oy - 6}" x2="${hx}" y2="${oy + 6}"/><line class="dim-accent" x1="${lx}" y1="${oy - 6}" x2="${lx}" y2="${oy + 6}"/>`);
  parts.push(`<text class="t-accent" x="${hx - 8}" y="${oy + 4}" text-anchor="end">${r.overhang}</text>`);

  // Line label
  parts.push(`<text x="${hx}" y="${H - 14}">COOKING LINE ${s.length.toFixed(1)} × ${s.depth.toFixed(2)} M · ALL DIMENSIONS IN MM</text>`);

  layer.innerHTML = parts.join('');
}

function summary(s: State) {
  const r = compute(s);
  return [
    'Hood planner estimate (freshvent.in)',
    `• Canopy type: ${s.layout === 'wall' ? 'Wall canopy' : 'Island canopy'}`,
    `• Cooking line: ${s.length.toFixed(1)} m × ${s.depth.toFixed(2)} m`,
    `• Cooking: ${DUTY_LABEL[s.duty]}`,
    `• Suggested canopy: ${fmt(r.hoodL)} × ${fmt(r.hoodD)} mm (${r.overhang} mm overhang)`,
    `• Baffle filters: approx. ${r.filters} × 500 mm`,
  ].join('\n');
}

export function initHoodPlanner(root: HTMLElement, whatsappLink: (text?: string) => string) {
  const form = root.querySelector<HTMLFormElement>('[data-hp-form]');
  const svg = root.querySelector<SVGSVGElement>('[data-hp-svg]');
  if (!form || !svg) return;
  const id = root.id || 'planner';
  const out = (k: string) => root.querySelector<HTMLElement>(`[data-out="${k}"]`);
  const val = (k: string) => root.querySelector<HTMLElement>(`[data-val="${k}"]`);
  const send = root.querySelector<HTMLAnchorElement>('[data-hp-send]');
  const wa = root.querySelector<HTMLAnchorElement>('[data-hp-wa]');

  const read = (): State => {
    const fd = new FormData(form);
    return {
      layout: (fd.get('layout') as Layout) || 'wall',
      length: Number(fd.get('length')) || 3,
      depth: Number(fd.get('depth')) || 0.9,
      duty: (fd.get('duty') as Duty) || 'medium',
    };
  };

  const paintRange = (input: HTMLInputElement) => {
    const min = Number(input.min);
    const max = Number(input.max);
    const p = ((Number(input.value) - min) / (max - min)) * 100;
    input.style.setProperty('--p', `${p}%`);
  };

  const update = () => {
    const s = read();
    const r = compute(s);
    root.dataset.layout = s.layout;
    form.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(paintRange);
    const lv = val('length');
    const dv = val('depth');
    if (lv) lv.textContent = `${s.length.toFixed(1)} m`;
    if (dv) dv.textContent = `${s.depth.toFixed(2)} m`;

    const size = out('size');
    const over = out('overhang');
    const fil = out('filters');
    const adv = out('advice');
    if (size) size.textContent = `${fmt(r.hoodL)} × ${fmt(r.hoodD)} mm`;
    if (over) over.textContent = s.layout === 'wall' ? '150 mm front & open ends' : '300 mm on all four sides';
    if (fil) fil.textContent = r.banks === 1 ? `≈ ${r.filters} × 500 mm modules` : `≈ ${r.filters} × 500 mm, two banks`;
    if (adv) adv.textContent = ADVICE[s.duty];

    draw(svg, s, id);

    const text = summary(s);
    if (send) send.href = `/contact?service=exhaust-hood-installation&brief=${encodeURIComponent(text)}#enquiry`;
    if (wa) wa.href = whatsappLink(`Hi Freshvent, I used your hood planner.\n\n${text}\n\nCould you take a look?`);
  };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  update();
}
