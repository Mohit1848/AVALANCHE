import type { PredictionContext } from '../types';

export function inputProvenance(context: PredictionContext) {
  const csv = context.input_provenance === 'CSV' || context.telemetry_source === 'CUSTOM CSV DATASET';
  const verified = context.input_provenance === 'VERIFIED_TELEMETRY' && !!context.telemetry_timestamp;
  return {
    csv,
    verified,
    label: verified ? 'LIVE TELEMETRY DETAILS (USDA NRCS AWDB)' : csv ? 'CSV / DEFAULT INPUTS' : 'UNVERIFIED / DEFAULT INPUTS',
    source: verified ? (context.telemetry_source || 'Verified telemetry') : csv ? 'CSV dataset; missing values may use defaults' : 'Sample, map, or default values; source not verified',
    status: verified ? context.data_quality : 'UNVERIFIED',
  };
}
