// Illustrative rates for a portfolio/demo calculator. Not official provider pricing.
export const storageTypes = { ssd: "General Purpose SSD", balanced: "Balanced SSD", hdd: "Standard HDD" };
export const providers = {
  aws: {
    label: "AWS",
    compute: { "t3.micro": 0.0104, "t3.small": 0.0208, "t3.medium": 0.0416, "t3.large": 0.0832 },
    storage: { ssd: 0.08, balanced: 0.065, hdd: 0.045 },
    transfer: 0.09
  },
  azure: {
    label: "Microsoft Azure",
    compute: { "B1s": 0.012, "B2s": 0.048, "D2s_v5": 0.096, "D4s_v5": 0.192 },
    storage: { ssd: 0.075, balanced: 0.06, hdd: 0.04 },
    transfer: 0.087
  },
  gcp: {
    label: "Google Cloud",
    compute: { "e2-micro": 0.0084, "e2-small": 0.0168, "e2-medium": 0.0336, "e2-standard-2": 0.067 },
    storage: { ssd: 0.02, balanced: 0.016, hdd: 0.01 },
    transfer: 0.085
  }
};
