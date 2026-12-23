import type { Grade } from '../lib/grades';
import { SHAPES, WIDTH, barPath, place, xAt, type Shape } from '../lib/bar';
import { t, type Lang } from '../lib/i18n';

type Data = {
  plates: { text: string; href: string; grade: Grade; topic: string; side: number; k: number }[];
  questions: { text: string; answer: boolean; plate: number }[];
};

const LOAD_MS = 1500;
const WOBBLE_MS = 1100;

export function mountBar(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const lang = root.dataset.lang as Lang;
  const s = t[lang].bar;
  const { plates, questions } = JSON.parse($('[data-ask-data]').textContent!) as Data;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bar = $('[data-bar]');
  const xs = plates.map((p) => xAt(p.side, p.k));
  const svgs = [...bar.querySelectorAll('svg')].map((svg) => ({
    svg,
    shape: SHAPES[svg.dataset.shape as keyof typeof SHAPES] as Shape,
    paths: [...svg.querySelectorAll('path')],
    groups: [...svg.querySelectorAll<SVGGElement>('g[data-i]')],
  }));
  const shown = () => svgs.find(({ svg }) => svg.getClientRects().length > 0) ?? svgs[0];

  let at = 0;
  let right = 0;
  let answered = false;
  let selected = -1;
  let frame = 0;

  // ---------- drawing ----------
  const draw = (load: number, slide?: (k: number) => number) => {
    for (const { shape, paths, groups } of slide ? [shown()] : svgs) {
      const d = barPath(shape, load);
      paths.forEach((p) => p.setAttribute('d', d));
      groups.forEach((g, i) => {
        const away = slide ? slide(plates[i].k) : 0;
        g.setAttribute('transform', place(xs[i] + plates[i].side * away * 420, shape, load));
        g.style.opacity = away > 0.98 ? '0' : '';
      });
    }
  };
  const run = (ms: number, step: (p: number) => void, end: () => void) => {
    cancelAnimationFrame(frame);
    const start = performance.now();
    const tick = (now: number) => {
      // The first frame's timestamp can be earlier than `start`.
      const p = Math.min(1, Math.max(0, (now - start) / ms));
      if (p >= 1) return end();
      step(p);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  const settle = () => draw(1);
  // The bar springs, as a loaded one does when it is set down.
  const wobble = (size: number) =>
    !still && run(WOBBLE_MS, (p) => draw(1 + size * Math.exp(-4 * p) * Math.sin(p * 22)), settle);

  if (!still) {
    const outer = Math.max(...plates.map((p) => p.k));
    // Heaviest plates go on first, and the bar bends as the load grows.
    const slide = (p: number) => (k: number) => {
      const from = (k / outer) * 0.72;
      const q = Math.min(1, Math.max(0, (p - from) / 0.28));
      return (1 - q) ** 3;
    };
    draw(0, slide(0));
    run(LOAD_MS, (p) => draw(p ** 1.4, slide(p)), () => {
      settle();
      wobble(0.22);
    });
  }

  // ---------- panel ----------
  const lift = (i: number, name: string, on: boolean) => svgs.forEach(({ groups }) => groups[i]?.firstElementChild!.classList.toggle(name, on));
  const select = (i: number) => {
    if (selected >= 0) lift(selected, 'is-out', false);
    selected = i;
    if (i < 0) return;
    lift(i, 'is-out', true);
    bar.setAttribute('aria-valuenow', String(i + 1));
    bar.setAttribute('aria-valuetext', `${s.strength[plates[i].grade]}: ${plates[i].text}`);
  };
  const source = (i: number) => {
    const p = plates[i];
    const disc = $('[data-src-plate]');
    disc.dataset.grade = p.grade;
    disc.textContent = p.grade;
    $('[data-src-label]').textContent = s.strength[p.grade];
    const a = $<HTMLAnchorElement>('[data-src-link]');
    a.href = p.href;
    a.textContent = s.readIn(p.topic);
  };
  const view = (state: 'ask' | 'answer' | 'plate' | 'end') => {
    root.dataset.state = state;
    $('[data-claim]').hidden = state !== 'answer';
    $('[data-src]').hidden = state === 'ask' || state === 'end';
    root.querySelectorAll<HTMLElement>('[data-answer]').forEach((b) => (b.hidden = state !== 'ask'));
    const next = $('[data-next]');
    next.hidden = state === 'ask';
    next.textContent = state === 'plate' ? s.back : state === 'end' ? s.again : at === questions.length - 1 ? s.finish : s.next;
  };
  const ask = () => {
    answered = false;
    select(-1);
    $('[data-q]').textContent = questions[at].text;
    view('ask');
  };
  // One slot per question: a plate for a right answer, a crossed-out ring for a wrong one.
  const score = (ok: boolean) => {
    const el = $('[data-score]');
    el.hidden = false;
    el.children[at].className = ok ? 'is-right' : 'is-wrong';
    el.setAttribute('aria-label', s.score(right, at + 1));
  };
  const showAnswer = () => {
    const q = questions[at];
    select(q.plate);
    source(q.plate);
    $('[data-claim]').textContent = plates[q.plate].text;
    view('answer');
  };
  let verdict = '';
  const answer = (said: boolean) => {
    const q = questions[at];
    const ok = said === q.answer;
    answered = true;
    if (ok) right++;
    verdict = s.verdict(ok, q.answer, 'AB'.includes(plates[q.plate].grade));
    $('[data-q]').textContent = verdict;
    showAnswer();
    score(ok);
    wobble(ok ? 0.42 : 0.08);
    $('[data-next]').focus({ preventScroll: true });
  };
  const pull = (i: number) => {
    if (i === selected && root.dataset.state === 'plate') return;
    select(i);
    source(i);
    $('[data-q]').textContent = plates[i].text;
    view('plate');
  };

  root.addEventListener('click', (e) => {
    const el = e.target as Element;
    const b = el.closest<HTMLElement>('[data-answer]');
    if (b) return answer(b.dataset.answer === '1');
    if (!el.closest('[data-next]')) return;
    if (root.dataset.state === 'plate') {
      if (!answered) return ask();
      $('[data-q]').textContent = verdict;
      return showAnswer();
    }
    if (root.dataset.state === 'answer' && at === questions.length - 1) {
      select(-1);
      $('[data-q]').textContent = s.end(right, questions.length);
      return view('end');
    }
    if (root.dataset.state === 'end') {
      at = right = 0;
      $('[data-score]').hidden = true;
      $('[data-score]').querySelectorAll('li').forEach((li) => (li.className = ''));
    } else at++;
    ask();
  });

  // ---------- pulling plates by hand ----------
  const nearest = (e: PointerEvent) => {
    const r = bar.getBoundingClientRect();
    const { pad } = shown().shape;
    const x = ((e.clientX - r.left) / r.width) * (WIDTH + 2 * pad) - pad;
    let best = 0;
    xs.forEach((v, i) => Math.abs(v - x) < Math.abs(xs[best] - x) && (best = i));
    return best;
  };
  let hover = -1;
  const setHover = (i: number) => {
    if (i === hover) return;
    if (hover >= 0) lift(hover, 'is-hover', false);
    hover = i;
    if (i >= 0) lift(i, 'is-hover', true);
  };
  let dragging = false;
  bar.addEventListener('pointerdown', (e) => {
    dragging = true;
    bar.setPointerCapture(e.pointerId);
    pull(nearest(e));
  });
  bar.addEventListener('pointermove', (e) => {
    if (dragging) pull(nearest(e));
    else if (e.pointerType === 'mouse') setHover(nearest(e));
  });
  const release = () => (dragging = false);
  bar.addEventListener('pointerup', release);
  bar.addEventListener('pointercancel', release);
  bar.addEventListener('pointerleave', () => setHover(-1));
  bar.addEventListener('keydown', (e) => {
    const now = selected >= 0 ? selected : questions[at].plate;
    const to = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: plates.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pull(Math.min(plates.length - 1, Math.max(0, to)));
  });

  root.dataset.state = 'ask';
}
