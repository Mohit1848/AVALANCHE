import { describe, expect, it } from 'vitest';
import { parseCSV, SAMPLE_TEMPLATES } from '../services/api';

describe('CSV parsing', () => {
  it('keeps apostrophes in location names and reads their coordinates', () => {
    const result = parseCSV(SAMPLE_TEMPLATES.global_mountains_csv);
    const cortina = result.data.find((point) => point.location_id?.includes("d'Ampezzo"));
    expect(result.errors).toEqual([]);
    expect(cortina).toMatchObject({ latitude: 46.541, longitude: 12.051 });
  });

  it('handles quoted commas and escaped double quotes', () => {
    const result = parseCSV('location_id,latitude,longitude\n"A ""quoted"" peak, north",46.5,12.0');
    expect(result.errors).toEqual([]);
    expect(result.data[0]).toMatchObject({ location_id: 'A "quoted" peak, north', latitude: 46.5, longitude: 12 });
  });
});
