// Map each work to a deterministic temporal node on the light cone.
// Completed works occupy the past cone by year; ongoing and planned works
// occupy progressively farther regions of the future cone.
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export const place = (projects, link) => {
  const done = projects
    .filter((w) => (w.data.status ?? 'done') === 'done')
    .sort((a, b) => a.data.year - b.data.year || a.id.localeCompare(b.id));
  const ongoing = projects
    .filter((w) => w.data.status === 'ongoing')
    .sort((a, b) => a.data.year - b.data.year || a.id.localeCompare(b.id));
  const planned = projects
    .filter((w) => w.data.status === 'planned')
    .sort((a, b) => a.data.year - b.data.year || a.id.localeCompare(b.id));

  const minYear = Math.min(...done.map((w) => w.data.year), 0);
  const maxYear = Math.max(...done.map((w) => w.data.year), 0);
  const range = Math.max(1, maxYear - minYear);

  const makeNode = (w, t, index, status) => {
    // Stable per-work angle: golden-angle spacing avoids clusters while keeping
    // the arrangement reproducible between builds and page visits.
    let hash = 0;
    for (const ch of w.id) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
    const angle = index * GOLDEN_ANGLE + ((hash >>> 0) % 1000) / 1000 * 0.16;
    return {
      id: w.id,
      href: link(w),
      title: w.data.title,
      t,
      angle,
      radial: 0.975 + ((hash >>> 8) % 1000) / 1000 * 0.05,
      year: w.data.year,
      status,
    };
  };

  // Distribute completed works along a helical path on the past cone.
  // Using year alone for `t` puts works from the same year on one horizontal
  // ring. Instead, give every work its own successive time position, while
  // keeping chronological order (and therefore the overall past-to-present
  // direction). The angle advances with the same progress to create a spiral.
  const pastTurns = 2.6;
  const past = done.map((w, i) => {
    const progress = (i + 0.5) / Math.max(1, done.length);
    const node = makeNode(w, -8.2 + progress * 6.8, i, 'done');
    node.angle = progress * Math.PI * 2 * pastTurns;
    return node;
  });

  // Ongoing work lives just beyond the present; planned work sits farther
  // into the future. Even spacing makes every project node individually legible.
  const futureOngoing = ongoing.map((w, i) =>
    makeNode(w, 0.9 + (i + 0.5) * (2.7 / Math.max(1, ongoing.length)), done.length + i, 'ongoing')
  );
  const futurePlanned = planned.map((w, i) =>
    makeNode(w, 4.7 + (i + 0.5) * (3.0 / Math.max(1, planned.length)), done.length + ongoing.length + i, 'planned')
  );

  return [...past, ...futureOngoing, ...futurePlanned];
};
