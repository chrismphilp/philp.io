import type { ReactNode } from 'react';
import calendar2021 from '../../public/noprecache/ufc-eye-pokes/annual-2021.json';
import gloveComparison from '../../public/noprecache/ufc-eye-pokes/glove-comparison.json';
import styles from './EyePokeCharts.module.css';

function Figure({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <figure className={styles.figure}>
      <figcaption className={styles.caption}>
        <span className={styles.title}>{title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </figcaption>
      {children}
    </figure>
  );
}

// Exact counts from per_fighter_main_card: [bouts with an attributed poke, main-card bouts, fighters].
const fighterGroups = [
  [0, 1, 249],
  [1, 1, 10],
  [0, 2, 107],
  [1, 2, 8],
  [2, 2, 1],
  [0, 3, 72],
  [1, 3, 5],
  [0, 4, 58],
  [1, 4, 10],
  [0, 5, 49],
  [1, 5, 10],
  [2, 5, 3],
  [0, 6, 32],
  [1, 6, 9],
  [2, 6, 2],
  [0, 7, 24],
  [1, 7, 5],
  [2, 7, 4],
  [4, 7, 1],
  [0, 8, 18],
  [1, 8, 5],
  [2, 8, 1],
  [3, 8, 3],
  [0, 9, 11],
  [1, 9, 5],
  [2, 9, 1],
  [0, 10, 5],
  [1, 10, 1],
  [0, 11, 2],
  [1, 11, 1],
  [0, 12, 1],
  [1, 12, 1],
  [2, 14, 1],
  [0, 16, 1],
];
const minimumAppearances = 3;
const fighterRates = fighterGroups
  .filter(([, appearances]) => appearances >= minimumAppearances)
  .flatMap(([affected, appearances, fighters]) =>
    Array<number>(fighters).fill(affected / appearances),
  )
  .sort((a, b) => b - a);
const reportedRates = fighterRates.filter((rate) => rate > 0);
const ganeRate = 3 / 8;
const ganeIndex = fighterRates.indexOf(ganeRate);
const tiedWithGane = fighterRates.filter((rate) => rate === ganeRate).length - 1;
const rankTickStep = 20;
const rankAxisMax = Math.ceil((100 * fighterRates[0]) / rankTickStep) * rankTickStep;
const rankTicks = Array.from(
  { length: 1 + rankAxisMax / rankTickStep },
  (_, i) => i * rankTickStep,
);

function RankedBars({ count }: { count: number }) {
  // The full-field scale reserves a position for every eligible fighter with no reported poke.
  return (
    <svg
      className={styles.rankedBars}
      viewBox={`0 0 ${count} ${rankAxisMax}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {reportedRates.map((rate, index) => (
        <rect
          key={index}
          x={index + 0.08}
          y={rankAxisMax - 100 * rate}
          width="0.84"
          height={100 * rate}
          fill={index === ganeIndex ? 'var(--focus)' : 'var(--comparison)'}
        />
      ))}
    </svg>
  );
}

export function FighterComparisonChart() {
  return (
    <figure className={styles.figure} aria-label="Fighter comparison">
      <div className={styles.zoomLabel}>
        {`${reportedRates.length} fighters had an eye poke attributed to them`}
      </div>
      <div className={styles.subtitle}>
        {`Percentage of each fighter’s main-card bouts (fighters with a minimum of ${minimumAppearances} bouts)`}
      </div>
      <div
        className={styles.rankedPlot}
        role="img"
        aria-label={`Ciryl Gane had an eye poke attributed to him in 3 of 8 main-card bouts (37.5%). Among ${fighterRates.length} fighters with at least ${minimumAppearances} appearances, ${ganeIndex} had a higher rate and ${tiedWithGane} others tied him.`}
      >
        {rankTicks.map((percent) => (
          <div
            key={percent}
            className={styles.guide}
            style={{ top: (1 - percent / rankAxisMax) * 100 + '%' }}
          >
            <span>{percent}%</span>
          </div>
        ))}
        <RankedBars count={reportedRates.length} />
        <div
          className={styles.ganeMarker}
          style={{
            left: ((ganeIndex + 0.5) / reportedRates.length) * 100 + '%',
            bottom: ((100 * ganeRate) / rankAxisMax) * 100 + '%',
          }}
        >
          <span>
            Ciryl Gane <b>37.5%</b>
          </span>
        </div>
      </div>
      <div className={styles.fullField}>
        <div className={styles.zoomLabel}>
          Full field · {fighterRates.length} eligible fighters
        </div>
        <div className={styles.overview} aria-hidden="true">
          <RankedBars count={fighterRates.length} />
        </div>
        <span className={styles.subtitle}>
          {`The ${fighterRates.length - reportedRates.length} fighters on the flat part of the chart had no eye pokes attributed to them.`}
        </span>
      </div>
    </figure>
  );
}

export function ExpectedWinsChart() {
  const results = [
    { label: 'Expected', wins: 50.4 },
    { label: 'Actual', wins: 56 },
  ];
  return (
    <Figure title="Expected and actual wins">
      <div
        className={styles.columnPlot}
        role="img"
        aria-label="Across 93 bouts, the odds implied 50.4 wins for the fighters who committed the reported pokes. They won 56."
      >
        {[0, 15, 30, 45, 60].map((tick) => (
          <div
            key={tick}
            className={styles.guide}
            style={{ top: (1 - tick / 60) * 100 + '%' }}
          >
            <span>{tick}</span>
          </div>
        ))}
        {results.map(({ label, wins }) => (
          <div
            key={label}
            className={styles.column}
            data-highlight={label === 'Actual'}
            style={{ height: (wins / 60) * 100 + '%' }}
          >
            <b>{wins}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </Figure>
  );
}

export function DeductionChart() {
  const totalBouts = 1158;
  const reportedBouts = 105;
  const deductionBouts = 3;
  const slices = [
    {
      label: 'No reported eye pokes',
      count: totalBouts - reportedBouts,
      colour: 'var(--pie-neutral)',
    },
    {
      label: 'Reported eye pokes without documented point deductions',
      count: reportedBouts - deductionBouts,
      colour: 'var(--comparison)',
    },
    {
      label: 'Reported eye pokes with documented point deductions',
      count: deductionBouts,
      colour: 'var(--focus)',
    },
  ];
  const deductionShare = (100 * deductionBouts) / totalBouts + '%';
  const reportedShare = (100 * reportedBouts) / totalBouts + '%';

  return (
    <figure
      className={styles.figure}
      aria-label="Main-card bouts by reported eye poke and point deduction"
    >
      <div className={styles.pieLayout}>
        <div
          className={styles.pie}
          aria-hidden="true"
          style={{
            backgroundImage: `conic-gradient(var(--focus) 0 ${deductionShare}, var(--comparison) ${deductionShare} ${reportedShare}, var(--pie-neutral) ${reportedShare} 100%)`,
          }}
        />
        <dl className={styles.pieLegend}>
          {slices.map(({ label, count, colour }) => (
            <div key={label}>
              <dt>
                <span
                  aria-hidden="true"
                  className={styles.pieSwatch}
                  style={{ backgroundColor: colour }}
                />
                {label}
              </dt>
              <dd>{count.toLocaleString('en-GB')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </figure>
  );
}

const annualActions = [calendar2021.total.minimum_contacts, 20, 20, 35, 35];
const x = (i: number) => (i / (annualActions.length - 1)) * 100;
const y = (count: number) => 100 - count * 2.5;
const points = annualActions.map((value, i) => [x(i), y(value)].join(','));
// Fit a straight line to the complete calendar years, giving each year equal weight.
const middleYear = (annualActions.length - 1) / 2;
const meanContacts =
  annualActions.reduce((sum, count) => sum + count, 0) / annualActions.length;
const trendPerYear =
  annualActions.reduce((sum, count, i) => sum + (i - middleYear) * (count - meanContacts), 0) /
  annualActions.reduce((sum, _, i) => sum + (i - middleYear) ** 2, 0);

export function AnnualEyePokesChart() {
  return (
    <Figure
      title="Reported eye pokes by year"
      subtitle="Minimum documented contacts in each complete calendar year, counting repeat pokes in the same fight"
    >
      <div
        className={styles.annual}
        role="img"
        aria-label={`${annualActions.map((count, i) => `${2021 + i}: ${count} reported contacts`).join(', ')}. The dotted trend line rises by ${trendPerYear.toFixed(1)} reported contacts per year.`}
      >
        <div className={styles.canvas} aria-hidden="true">
          {[0, 10, 20, 30, 40].map((n) => (
            <div key={n} className={styles.guide} style={{ top: y(n) + '%' }}>
              <span>{n}</span>
            </div>
          ))}
          <svg className={styles.lines} viewBox="0 0 100 100" preserveAspectRatio="none">
            <polygon points={`0,100 ${points.join(' ')} 100,100`} />
            <polyline points={points.join(' ')} />
            <line
              className={styles.trendLine}
              x1={0}
              y1={y(meanContacts - trendPerYear * middleYear)}
              x2={100}
              y2={y(meanContacts + trendPerYear * middleYear)}
            />
          </svg>
          {annualActions.map((count, i) => (
            <div key={i} className={styles.year} style={{ left: x(i) + '%' }}>
              <div className={styles.point} style={{ top: y(count) + '%' }}>
                <b>{count}</b>
              </div>
              <span>{2021 + i}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.note}>
        The original study recorded 18 contacts in 2026 through 15 November.{' '}
        <a href="/noprecache/ufc-eye-pokes/annual-2021.json">2021 fight data and sources</a>
      </div>
    </Figure>
  );
}

export function GloveComparisonChart() {
  const newGlovePeriod = '2024-06-01';
  const periods = gloveComparison.periods.map(({ start, end, matched }) => ({
    year: start.slice(0, 4),
    endYear: end.slice(2, 4),
    ...matched,
    rate: (100 * matched.contacts) / matched.bouts,
    newGloves: start === newGlovePeriod,
  }));
  const otherPeriods = periods.filter((period) => !period.newGloves);
  const otherContacts = otherPeriods.reduce((total, period) => total + period.contacts, 0);
  const otherBouts = otherPeriods.reduce((total, period) => total + period.bouts, 0);
  const otherRate = (100 * otherContacts) / otherBouts;
  const scaleMax = 20;

  return (
    <Figure
      title="Reported eye pokes per 100 main-card bouts"
      subtitle="Numbered events switched back to the old gloves at UFC 309 on 16 November 2024. Fight Nights kept the new gloves until February."
    >
      <div className={styles.gloveChart}>
        <div className={styles.gloveKey}>2024–25 · New gloves</div>
        <div
          className={`${styles.columnPlot} ${styles.glovePlot}`}
          role="img"
          aria-label={periods
            .map(
              ({ year, endYear, rate, newGloves }) =>
                `${year}–${endYear}${newGloves ? ' (new gloves)' : ''}: ${rate.toFixed(1)} eye pokes per 100 bouts`,
            )
            .join('. ')}
        >
          {[0, 5, 10, 15, scaleMax].map((tick) => (
            <div
              key={tick}
              className={styles.guide}
              style={{ top: (1 - tick / scaleMax) * 100 + '%' }}
            >
              <span>{tick}</span>
            </div>
          ))}
          {periods.map(({ year, endYear, rate, newGloves }) => (
            <div
              key={year}
              className={styles.column}
              data-highlight={newGloves}
              style={{ height: (rate / scaleMax) * 100 + '%' }}
            >
              <b>{rate.toFixed(1)}</b>
              <span>
                {year}
                <small>–{endYear}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
      <details className={styles.counts}>
        <summary>See bout counts</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Period</th>
              <th scope="col">Pokes</th>
              <th scope="col">Bouts</th>
            </tr>
          </thead>
          <tbody>
            {periods.map(({ year, endYear, contacts, bouts }) => (
              <tr key={year}>
                <th scope="row">
                  {year}–{endYear}
                </th>
                <td>{contacts}</td>
                <td>{bouts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <div className={styles.note}>
        Other periods combined: {otherRate.toFixed(1)} reported pokes per 100 bouts (
        {otherContacts} in {otherBouts}).{' '}
        <a href="/noprecache/ufc-eye-pokes/glove-comparison.json">
          Event counts and calculation
        </a>
      </div>
    </Figure>
  );
}
