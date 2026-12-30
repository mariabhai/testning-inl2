import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/current-admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { AdminAccessDenied, AdminPage } from "./AdminPage";
import { OverviewChart } from "./OverviewChart";
import {
  allTimeOverviewPeriod,
  formatOverviewAmount,
  getOverviewData,
  overviewPeriods,
  type RankedFlavour,
} from "./overview-data";
import "./overview.css";

function Metric({
  label,
  value,
  description,
  className = "",
}: {
  label: string;
  value: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={`admin-metric ${className}`.trim()}>
      <dt>{label}</dt>
      <dd>
        <span className="admin-metric-value">{value}</span>
        {description && <p>{description}</p>}
      </dd>
    </div>
  );
}

function FlavourRanking({
  title,
  flavours,
  measure,
}: {
  title: string;
  flavours: RankedFlavour[];
  measure: "bags" | "grossProfitOre";
}) {
  return (
    <section className="admin-overview-panel">
      <h2>{title}</h2>
      {flavours.length === 0 ? (
        <p>Inga sålda påsar under perioden.</p>
      ) : (
        <ol className="admin-overview-list">
          {flavours.map((flavour) => (
            <li key={flavour.key}>
              <span>{flavour.name}</span>
              <strong>
                {measure === "bags"
                  ? `${BigInt(flavour.bags).toLocaleString("sv-SE")} st`
                  : formatOverviewAmount(flavour.grossProfitOre)}
              </strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string | string[] }>;
}) {
  if (!(await getCurrentAdmin())) {
    if (!(await getCurrentUser())) redirect("/konto");
    return <AdminAccessDenied />;
  }

  const { period: requestedPeriod } = await searchParams;
  const period =
    overviewPeriods.find(({ id }) => id === requestedPeriod) ??
    allTimeOverviewPeriod;
  const { overview, lowStock, lowStockLimit } = await getOverviewData(period);

  return (
    <AdminPage currentPage="/admin">
      <div className="admin-overview-toolbar">
        <nav className="admin-period-filter" aria-label="Välj period">
          {overviewPeriods.map(({ id, label }) => (
            <Link
              key={id}
              href={`/admin?period=${id}`}
              aria-current={id === period.id ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <p>Betalda ordrar efter orderdatum</p>
      </div>

      <dl className="admin-metrics">
        <Metric
          label="Omsättning"
          value={formatOverviewAmount(overview.revenueOre)}
          description="Varor och frakt"
          className="admin-metric-revenue"
        />
        <Metric
          label="Betalda ordrar"
          value={BigInt(overview.paidCount).toLocaleString("sv-SE")}
        />
        <Metric
          label="Bruttovinst"
          value={formatOverviewAmount(overview.grossProfitOre)}
          description="Exklusive frakt"
          className="admin-metric-profit"
        />
        <Metric
          label="Bruttomarginal"
          value={
            overview.margin === null
              ? "–"
              : `${overview.margin.replace("-", "−").replace(".", ",")} %`
          }
          description="Av varuförsäljningen"
        />
        <Metric
          label="Snittordervärde"
          value={
            overview.averageOre === null
              ? "–"
              : formatOverviewAmount(overview.averageOre)
          }
          description="Inklusive frakt"
        />
      </dl>

      <OverviewChart points={overview.trend} bucket={period.bucket} />

      <div className="admin-overview-lists">
        <FlavourRanking
          title="Mest sålda smaker"
          flavours={overview.bestSellers}
          measure="bags"
        />
        <FlavourRanking
          title="Mest lönsamma smaker"
          flavours={overview.mostProfitable}
          measure="grossProfitOre"
        />
        <section className="admin-overview-panel">
          <h2>Lågt lager just nu</h2>
          {lowStock.length === 0 ? (
            <p>Alla smaker har fler än {lowStockLimit} tillgängliga påsar.</p>
          ) : (
            <ul className="admin-overview-list">
              {lowStock.map(({ id, name, available }) => (
                <li key={id}>
                  <span>{name}</span>
                  <strong>
                    {available === 0 ? "Slut" : `${available} kvar`}
                  </strong>
                </li>
              ))}
            </ul>
          )}
          <Link className="admin-overview-stock-link" href="/admin/lager">
            Se hela lagret <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </AdminPage>
  );
}
