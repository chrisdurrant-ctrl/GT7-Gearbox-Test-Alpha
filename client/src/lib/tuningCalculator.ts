/**
 * Transmission Tuning Calculator for Gran Turismo 7
 * Based on Flux89 community tuning logic
 */

export interface Car {
  id: number;
  shortName: string;
  maker: number;
}

export interface Track {
  id: number;
  name: string;
  longestStraight: number;
  category: string;
  numCorners: number;
}

export interface TransmissionTune {
  topSpeed: number;
  finalGear: number;
  gearRatios: number[];
  notes: string;
}

/**
 * Calculate top speed recommendation based on longest straight
 * Longer straights = higher top speed needed
 */
export function calculateTopSpeed(longestStraight: number): number {
  // Normalize to a reasonable top speed range (200-300 km/h)
  // Longer straights require higher top speeds
  const baseSpeed = 200;
  const speedPerMeter = 0.05; // 50 km/h per 1000m of straight
  const topSpeed = Math.min(300, baseSpeed + (longestStraight * speedPerMeter));
  return Math.round(topSpeed);
}

/**
 * Calculate final gear ratio based on top speed and track characteristics
 * This is a simplified calculation; real tuning requires engine specs
 */
export function calculateFinalGear(topSpeed: number, numCorners: number): number {
  // Base calculation: higher top speed = longer final gear
  // More corners = shorter final gear for better acceleration
  const baseGear = 3.5;
  const speedFactor = (topSpeed - 200) * 0.01; // 0.01 per km/h above 200
  const cornerFactor = -numCorners * 0.05; // -0.05 per corner
  const finalGear = Math.max(2.5, Math.min(5.0, baseGear + speedFactor + cornerFactor));
  return Math.round(finalGear * 100) / 100;
}

/**
 * Generate individual gear ratios based on final gear
 * Ratios must be progressively longer (1st < 2nd < 3rd, etc.)
 */
export function generateGearRatios(finalGear: number, numGears: number = 6): number[] {
  const ratios: number[] = [];
  
  // Standard GT7 gear ratio progression
  // 1st gear is typically shortest, last gear approaches final gear
  const baseRatios = [3.5, 2.5, 1.8, 1.3, 1.0, 0.85]; // Typical ratios for 6-speed
  
  // Scale ratios based on final gear
  const scaleFactor = finalGear / baseRatios[baseRatios.length - 1];
  
  for (let i = 0; i < Math.min(numGears, baseRatios.length); i++) {
    const ratio = baseRatios[i] * scaleFactor;
    ratios.push(Math.round(ratio * 100) / 100);
  }
  
  return ratios;
}

/**
 * Generate a complete transmission tune recommendation
 */
export function generateTransmissionTune(
  track: Track,
  carId?: number
): TransmissionTune {
  const topSpeed = calculateTopSpeed(track.longestStraight);
  const finalGear = calculateFinalGear(topSpeed, track.numCorners);
  const gearRatios = generateGearRatios(finalGear);
  
  let notes = `Tuned for ${track.name}. `;
  notes += `Top Speed: ${topSpeed} km/h (based on ${track.longestStraight}m straight). `;
  notes += `Final Gear: ${finalGear} (adjusted for ${track.numCorners} corners). `;
  notes += `Ratios follow standard progression. Adjust individual ratios if car bogs down or hits rev limiter early.`;
  
  return {
    topSpeed,
    finalGear,
    gearRatios,
    notes,
  };
}

/**
 * Parse CSV data into objects
 */
export function parseCSV<T extends Record<string, any>>(
  csv: string,
  mapper: (row: Record<string, string>) => T
): T[] {
  const lines = csv.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim());
  const data: T[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const row: Record<string, string> = {};
    
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    
    try {
      data.push(mapper(row));
    } catch (e) {
      console.warn(`Failed to parse row ${i}:`, row);
    }
  }
  
  return data;
}

/**
 * Load and parse cars CSV
 */
export async function loadCars(): Promise<Car[]> {
  try {
    const response = await fetch('/cars.csv');
    const csv = await response.text();
    return parseCSV(csv, (row) => ({
      id: parseInt(row.ID, 10),
      shortName: row.ShortName,
      maker: parseInt(row.Maker, 10),
    }));
  } catch (error) {
    console.error('Failed to load cars:', error);
    return [];
  }
}

/**
 * Load and parse tracks CSV
 */
export async function loadTracks(): Promise<Track[]> {
  try {
    const response = await fetch('/courses.csv');
    const csv = await response.text();
    return parseCSV(csv, (row) => ({
      id: parseInt(row.ID, 10),
      name: row.Name,
      longestStraight: parseInt(row.LongestStraight, 10),
      category: row.Category,
      numCorners: parseInt(row.NumCorners, 10),
    }));
  } catch (error) {
    console.error('Failed to load tracks:', error);
    return [];
  }
}
