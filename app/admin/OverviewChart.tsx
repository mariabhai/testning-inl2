import {
  formatOverviewAmount,
  type OverviewPeriod,
  type TrendPoint,
} from "./overview-data";

const chartWidth = 720;
const chartHeight = 180;
const minAxisLabelGap = 24;
const zero = BigInt(0);

const dateFormats = {
  day: new Intl.DateTimeFormat("sv-SE", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }),
  month: new Intl.DateTimeFormat("sv-SE", { month: "short", timeZone: "UTC" }),
  year: new Intl.DateTimeFormat("sv-SE", { year: "numeric", timeZone: "UTC" }),
};

export function OverviewChart({
  points,
  bucket,
}: {
  points: TrendPoint[];
  bucket: OverviewPeriod["bucket"];
}) {
  const amounts = points.map((point) => ({
    revenue: BigInt(point.revenueOre),
    profit: BigInt(point.grossProfitOre),
  }));
  const values = amounts.flatMap(({ revenue, profit }) => [revenue, profit]);
  const max = values.reduce(
    (highest, value) => (value > highest ? value : highest),
    zero,
  );
  const min = values.reduce(
    (lowest, value) => (value < lowest ? value : lowest),
    zero,
  );
  const range = max - min || BigInt(1);
  const y = (value: bigint) =>
    Number(((max - value) * BigInt(chartHeight * 10)) / range) / 10;
  const zeroY = max === min ? chartHeight : y(zero);
  const slot = chartWidth / Math.max(amounts.length, 1);
  const barWidth = Math.min(slot * 0.62, 94);
  const chartPoints = points.map((point, index) => {
    const { revenue, profit } = amounts[index];
    const date = new Date(`${point.date}T00:00:00Z`);
    return {
      ...point,
      label: dateFormats[bucket].format(date),
      x: (index + 0.5) * slot,
      revenueY: max === min ? zeroY : y(revenue),
      profitY: max === min ? zeroY : y(profit),
    };
  });
  const labelStep = Math.ceil(chartPoints.length / 5);
  const labels = chartPoints.filter((_, index) => index % labelStep === 0);
  const levels = [...new Set([max, zero, min])];
  const labeledLevels = levels.filter(
    (level) => level === zero || Math.abs(y(level) - zeroY) >= minAxisLabelGap,
  );

  return (
    <section
      className="admin-overview-panel admin-trend"
      aria-labelledby="admin-trend-title"
    >
      <div className="admin-trend-heading">
        <h2 id="admin-trend-title">Försäljning och bruttovinst</h2>
        <ul className="admin-chart-legend">
          <li>
            <span className="admin-legend-bar" aria-hidden="true" />
            Omsättning
          </li>
          <li>
            <span className="admin-legend-line" aria-hidden="true" />
            Bruttovinst
          </li>
        </ul>
      </div>
      <div className="admin-chart" aria-hidden="true">
        <div className="admin-chart-y">
          {labeledLevels.map((level) => (
            <span
              key={String(level)}
              style={{
                top: `${(100 * (level === zero ? zeroY : y(level))) / chartHeight}%`,
              }}
            >
              {formatOverviewAmount(level)}
            </span>
          ))}
        </div>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="none"
        >
          {levels.map((level) => {
            const lineY = level === zero ? zeroY : y(level);
            return (
              <line
                key={String(level)}
                className="admin-chart-gridline"
                x1={0}
                x2={chartWidth}
                y1={lineY}
                y2={lineY}
              />
            );
          })}
          {chartPoints.map((point) => (
            <rect
              key={point.date}
              className="admin-chart-bar"
              x={point.x - barWidth / 2}
              y={point.revenueY}
              width={barWidth}
              height={zeroY - point.revenueY}
            />
          ))}
          <polyline
            className="admin-chart-profit"
            vectorEffect="non-scaling-stroke"
            points={chartPoints
              .map((point) => `${point.x},${point.profitY}`)
              .join(" ")}
          />
          {chartPoints.map((point) => (
            <circle
              key={point.date}
              className="admin-chart-point"
              cx={point.x}
              cy={point.profitY}
              r={4}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        <div className="admin-chart-x">
          {labels.map((point) => (
            <span
              key={point.date}
              style={{ left: `${(100 * point.x) / chartWidth}%` }}
            >
              {point.label}
            </span>
          ))}
        </div>
      </div>
      <details className="admin-chart-details">
        <summary>Visa diagramdata</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">
                {bucket === "day"
                  ? "Datum"
                  : bucket === "month"
                    ? "Månad"
                    : "År"}
              </th>
              <th scope="col">Omsättning</th>
              <th scope="col">Bruttovinst</th>
            </tr>
          </thead>
          <tbody>
            {chartPoints.map((point) => (
              <tr key={point.date}>
                <th scope="row">
                  <time dateTime={point.date}>{point.label}</time>
                </th>
                <td>{formatOverviewAmount(point.revenueOre)}</td>
                <td>{formatOverviewAmount(point.grossProfitOre)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
