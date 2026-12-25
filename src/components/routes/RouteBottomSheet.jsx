import { Fragment, useEffect, useState } from "react";
import RouteCard from "./RouteCard";
import RouteDetails from "./RouteDetails";
import { HEALTH_UNKNOWN, NO_SOH_TEXT, isRouteSelectable } from "../../utils/routeFormatting";

const recommendationStates = {
  BATTERY_SAFE: { title: "GreenMile Recommended", state: "Battery Safe", reason: "Recommended because it gives the best overall balance of travel time, battery use, and battery safety.", badgeClass: "bg-emerald-700 text-white" },
  LOW_RESERVE: { title: "Best Available Route", state: "Low Battery Reserve", reason: "No route keeps the preferred battery reserve. This one keeps the most charge at arrival.", badgeClass: "bg-amber-100 text-amber-950" },
  NO_FEASIBLE_ROUTE: { title: "Not Reachable With Current Charge", state: "Not Reachable With Current Charge", reason: "This route cannot be completed with the current battery charge.", badgeClass: "bg-red-100 text-red-800" },
};
const comparisons = [
  { field: "durationSeconds", label: "Fastest" },
  { field: "estimatedEnergyWh", label: "Lowest Energy" },
  { field: "batteryStressScore", label: "Most Battery-Friendly" },
  { field: "projectedArrivalSoc", label: "Highest Charge Left", highest: true },
];
function finiteValue(value) {
  return value != null && String(value).trim() !== "" && Number.isFinite(Number(value)) ? Number(value) : null;
}

// md+ shows the routes as a vertical list, so details open under their own card.
function useWideLayout() {
  const query = "(min-width: 768px)";
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setWide(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return wide;
}

export default function RouteBottomSheet({ search, hiddenOnMobile = false }) {
  const [detailsRouteIndex, setDetailsRouteIndex] = useState(null);
  const wide = useWideLayout();
  const route = search.routes[detailsRouteIndex];
  if (!search.routes.length) return null;
  const multiple = search.routes.length > 1;
  // Without a valid SoH the backend sends no battery values and recommends no route.
  const healthUnknown = search.recommendationLevel === HEALTH_UNKNOWN;
  const allInformational = search.routes.every((item) => !isRouteSelectable(item, search.currentSoc));
  const recommendation = recommendationStates[search.recommendationLevel] || {
    title: "Best Available Option", state: "Review battery status", reason: "Evaluated using your current battery condition.", badgeClass: "bg-slate-100 text-slate-800",
  };
  // Compare returned values for presentation only; never sort or rerank routes.
  const bestValues = comparisons.map(({ field, highest }) => {
    const values = search.routes.map((item) => finiteValue(item[field])).filter((value) => value !== null);
    return values.length ? (highest ? Math.max(...values) : Math.min(...values)) : null;
  });
  const impacts = search.routes.map((item) => finiteValue(item.batteryStressScore)).filter((value) => value !== null);
  const lowestImpact = impacts.length ? Math.min(...impacts) : null;
  const highestImpact = impacts.length ? Math.max(...impacts) : null;
  return <section aria-label="Route results" className={`pointer-events-auto z-20 mt-auto ${hiddenOnMobile ? "hidden md:flex" : "flex"} max-h-[48dvh] min-h-0 shrink flex-col overflow-hidden rounded-2xl border border-white bg-white/95 shadow-2xl backdrop-blur md:mt-0 md:max-h-none`}>
    <div className="shrink-0 border-b border-slate-100 px-4 py-2.5 sm:py-3">
      <h2 className="text-sm font-bold">{multiple ? "Compare GreenMile Routes" : "GreenMile Route Evaluation"}</h2>
      <p className="mt-1 hidden text-xs leading-5 text-slate-500 sm:block">{healthUnknown ? "Compare travel time, distance, and energy. Battery advice needs an SoH estimate." : multiple ? "Compare travel time, battery use, remaining charge, and battery impact." : "GreenMile evaluated the available route using your current battery condition."}</p>
    </div>
    <div data-route-scroll className="min-h-0 overflow-y-auto overscroll-contain p-3">
      {allInformational && <div role="alert" className="mb-3 rounded-xl bg-red-100 p-3 text-xs leading-5 text-red-900"><p className="font-bold">{search.batteryEmpty ? "Battery Empty — Charge Before Driving" : "Trip Not Possible With Current Charge"}</p><p>{search.batteryEmpty ? "Your current battery charge is too low to start this trip. Please charge your EV before driving." : "None of these routes can be completed with the current charge. Charge your EV before driving."}</p><p className="mt-1 font-semibold">Routes are shown for information only.</p></div>}
      {search.routeBatteryInfo?.sohWarning && <p role="status" className="mb-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">{search.routeBatteryInfo.sohWarning}</p>}
      {search.routeBatteryInfo?.temperatureWarning && <p role="status" className="mb-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">{search.routeBatteryInfo.temperatureWarning}</p>}
      {!multiple && <p className="mb-3 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">Only one route was returned for this journey.{healthUnknown ? "" : " GreenMile evaluated it using your current battery condition."}</p>}
      {/* Phones: swipe between cards (map stays visible). md+: a vertical list in the sidebar. */}
      <div className={`flex gap-3 md:flex-col ${multiple ? "-mx-3 snap-x snap-mandatory overflow-x-auto px-3 pb-1 md:mx-0 md:snap-none md:overflow-visible md:px-0 md:pb-0" : ""}`}>{search.routes.map((item, index) => {
        const recommended = item.routeIndex === search.recommendedRouteIndex;
        const selectable = isRouteSelectable(item, search.currentSoc);
        const badges = multiple ? comparisons.filter(({ field }, metric) => bestValues[metric] !== null && finiteValue(item[field]) === bestValues[metric]).map(({ label }) => label) : [];
        const impact = finiteValue(item.batteryStressScore);
        const batteryImpact = healthUnknown ? NO_SOH_TEXT : !multiple || impact === null ? "Evaluated" : impact === lowestImpact ? "Most Battery-Friendly" : impact === highestImpact ? "Highest Battery Impact" : "Higher Battery Impact";
        const reason = !selectable ? "This route cannot be completed with the current battery charge." : recommended ? recommendation.reason : badges.includes("Lowest Energy") ? "Uses the least battery among the available routes." : badges.includes("Highest Charge Left") ? "Keeps the most charge at arrival." : badges.includes("Fastest") ? "Fastest available route." : badges.includes("Most Battery-Friendly") ? "Has the lowest estimated battery impact among the available routes." : healthUnknown ? "Shown with travel time and energy only." : "An alternative evaluated using travel time, battery use, and battery condition.";
        return <Fragment key={item.routeIndex}><RouteCard route={item} selected={search.selectedRoute === index} selectable={selectable} batteryEmpty={search.batteryEmpty} healthUnknown={healthUnknown}
        recommended={recommended} recommendation={recommendation} comparing={multiple} comparisonBadges={badges} batteryImpact={batteryImpact} reason={reason}
        onSelect={() => search.setSelectedRoute(index)} detailsOpen={detailsRouteIndex === index}
        onDetails={() => { search.setSelectedRoute(index); setDetailsRouteIndex(detailsRouteIndex === index ? null : index); }}
      />{wide && route && detailsRouteIndex === index && <RouteDetails route={route} battery={search.routeBatteryInfo} scoring={search.scoring} recommendationMessage={search.recommendationMessage} />}</Fragment>; })}</div>
      {multiple && <p className="mt-2 text-center text-[11px] text-slate-400 md:hidden">Swipe to compare {search.routes.length} routes</p>}
      <p className="mt-3 text-[11px] text-slate-500">{allInformational ? "View Details to inspect a route's battery requirements." : "Select a reachable route card or route line on the map."}</p>
      {!wide && route && <RouteDetails route={route} battery={search.routeBatteryInfo} scoring={search.scoring} recommendationMessage={search.recommendationMessage} />}
    </div>
  </section>;
}
