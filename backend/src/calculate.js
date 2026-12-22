import { providers, storageTypes } from "./pricing.js";

const round = n => Number(n.toFixed(2));
const has = (obj, key) => Object.hasOwn(obj, key);
const amount = (value, fallback, max) => {
  const n = Number(value ?? fallback);
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : fallback;
};

export function calculate(input = {}) {
  const provider = has(providers, input.provider) ? input.provider : "aws";
  const rates = providers[provider];
  const instance = has(rates.compute, input.instance) ? input.instance : Object.keys(rates.compute)[0];
  const storageType = has(storageTypes, input.storageType) ? input.storageType : "ssd";
  const hours = amount(input.hours, 730, 744);
  const storage = amount(input.storage, 20, 100000);
  const transfer = amount(input.transfer, 0, 100000);
  const compute = rates.compute[instance] * hours;
  const storageCost = rates.storage[storageType] * storage;
  const transferCost = rates.transfer * transfer;
  return {
    provider, providerName: rates.label, instance, hours, storage, storageType, transfer,
    breakdown: { compute: round(compute), storage: round(storageCost), transfer: round(transferCost) },
    monthlyCost: round(compute + storageCost + transferCost),
    currency: "USD",
    disclaimer: "Illustrative estimate using demo rates; not an official provider quote."
  };
}

// Instances with matching memory size. An instance not listed has no equivalent.
const sameSize = [
  { aws: "t3.micro", azure: "B1s", gcp: "e2-micro" },
  { aws: "t3.small", gcp: "e2-small" },
  { aws: "t3.medium", azure: "B2s", gcp: "e2-medium" },
  { aws: "t3.large", azure: "D2s_v5", gcp: "e2-standard-2" }
];

export function summarise(estimates) {
  const items = estimates.map(calculate);
  const byProvider = Object.keys(providers).map(id => ({
    provider: id,
    monthlyCost: round(items.filter(i => i.provider === id).reduce((s, i) => s + i.monthlyCost, 0))
  }));
  // Monthly saving if each workload moved to the cheapest provider for the same size.
  const potentialSavings = items.reduce((sum, item) => {
    const group = sameSize.find(g => g[item.provider] === item.instance) || {};
    const costs = Object.entries(group).map(([provider, instance]) => calculate({ ...item, provider, instance }).monthlyCost);
    return sum + item.monthlyCost - Math.min(item.monthlyCost, ...costs);
  }, 0);
  return { count: items.length, total: round(byProvider.reduce((s, p) => s + p.monthlyCost, 0)), byProvider, potentialSavings: round(potentialSavings) };
}
