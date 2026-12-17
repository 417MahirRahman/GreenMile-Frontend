import { request } from "./client";
export const prepareDemoVehicle = async (options) => (await request("/demo/vehicle", { ...options, method: "POST", body: {} })).vehicle;
// Wakes the hosted SoH service (it may sleep when idle) before the demo needs it.
export const wakeSoHService = (options) => request("/ai/health", options).catch(() => null);
export const simulateCycles = (cycles, options) => request("/demo/simulate-cycle", { ...options, method: "POST", body: { cycles } });
