import { getBatteryWarnings } from "../utils/batteryWarnings";
import { number, formatReadingAge } from "../utils/routeFormatting";
// The device sends every 30 s. After two minutes without a reading, the driver is told.
const STALE_READING_MS = 2 * 60 * 1000;
export default function BatteryDashboard({ data }) {
  const { battery, totalEnergy, soh, sohError, loading, error, updatedAt, refresh } = data;
  const readAt = battery?.timestamp ? new Date(battery.timestamp) : null;
  const readingAge = readAt && updatedAt ? updatedAt - readAt.getTime() : null;
  const warnings = getBatteryWarnings(battery ? { ...battery, soh } : null);
  const cycles = battery?.cycleInformation;
  return <section aria-label="Battery Information">
    <div className="flex items-center justify-between"><h2 className="text-lg font-bold sm:text-xl">Battery Information</h2><button disabled={loading} onClick={refresh} className="min-h-11 text-sm font-semibold text-emerald-800 disabled:opacity-50">Refresh</button></div>
    {loading && <p role="status" className="text-sm text-slate-500">Loading battery data…</p>}
    {error && <p role="alert" className="my-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {readingAge !== null && <p className="mt-2 text-xs text-slate-600">Last reading: {readAt.toLocaleString([], { dateStyle: "medium", timeStyle: "medium" })} ({formatReadingAge(readingAge)})</p>}
    {readingAge > STALE_READING_MS && <p role="status" className="mt-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">No new reading in the last 2 minutes. These are the last values received.</p>}
    <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
      <Card title="Battery Voltage" value={number(battery?.voltage, 3, " V")} />
      <Card title="Battery Current" value={number(battery?.current, 3, " A")} detail="Positive when charging, negative when discharging." />
      <Card title="Battery Temperature" value={number(battery?.temperature, 1, "°C")} />
      <Card title="State of Charge" value={number(battery?.soc, 1, "%")} detail={battery && soh == null ? "Relative to the rated capacity until SoH is available." : undefined} />
      <Card title="State of Health" value={number(soh, 1, "%")} detail={sohError || (soh == null ? "Estimated after one complete discharge cycle." : "Latest AI estimate")} />
      <Card title="Charging Status" value={battery?.chargingStatus || "—"} />
      <Card wide title="Energy Consumption" value={number(totalEnergy, 2, " Wh")} detail={`Power: ${number(battery?.power, 2, " W")} · latest interval: ${number(battery?.energyWh, 3, " Wh")}`} />
      <Card wide title="Cycle Information" value={`${number(cycles?.equivalentFullCycles ?? battery?.cycleCount, 3)} EFC`} detail={`Completed AI cycles: ${number(cycles?.completedDischargeCycles, 0)} · discharged: ${number(cycles?.totalDischargedCapacityMah, 2, " mAh")} · rated: ${number(cycles?.ratedCapacityMah, 0, " mAh")}`} />
      <div className="col-span-2 rounded-xl border border-slate-200 p-3 sm:p-4"><h3 className="text-xs font-semibold text-slate-500">Battery Warnings</h3>{warnings.length ? warnings.map((warning) => <p key={warning.title} className="mt-2 text-sm text-amber-800"><strong>{warning.title}</strong> — {warning.message}</p>) : <p className="mt-2 text-sm">{battery ? "No threshold warnings in the latest reading." : "Awaiting battery readings."}</p>}</div>
    </div>
    <p className="mt-4 text-xs text-slate-500">Readings refresh approximately every five seconds. EFC and completed discharge sessions are different measures.</p>
  </section>;
}
function Card({ title, value, detail, wide = false }) {
  return <div className={`min-w-0 rounded-xl border border-slate-200 p-3 sm:p-4 ${wide ? "col-span-2 sm:col-span-1" : ""}`}><h3 className="text-xs font-semibold text-slate-500">{title}</h3><p className="mt-1 break-words text-lg font-bold sm:mt-2 sm:text-xl">{value}</p>{detail && <p className="mt-2 text-xs leading-5 text-slate-500">{detail}</p>}</div>;
}
