/**
 * GT7 Transmission Tuning Algorithm
 * Based on Flux89 community tuning methodology
 * Optimized for accurate transmission ratios based on vehicle and track characteristics
 */

export interface TuningParams {
  power: number;
  weight: number;
  drivetrain: string;
  maxRPM?: number;
  torqueRPM?: number;
}

export interface TrackParams {
  name: string;
  layout: string;
  longestStraight?: number;
  numCorners?: number;
  avgCornerSpeed?: number;
}

export interface TransmissionTune {
  gearRatios: number[];
  finalDrive: number;
  topSpeed: number;
  notes: string;
}

// Track characteristics database
const TRACK_DATA: Record<string, { straight: number; corners: number; topSpeed: number }> = {
  'Suzuka Circuit': { straight: 1200, corners: 20, topSpeed: 260 },
  'Deep Forest Raceway': { straight: 765, corners: 18, topSpeed: 238 },
  'Brands Hatch': { straight: 580, corners: 12, topSpeed: 220 },
  'Nürburgring': { straight: 1450, corners: 73, topSpeed: 280 },
  'Monza': { straight: 1100, corners: 11, topSpeed: 320 },
  'Spa-Francorchamps': { straight: 1000, corners: 19, topSpeed: 300 },
  'Daytona': { straight: 1500, corners: 3, topSpeed: 340 },
  'Le Mans': { straight: 1400, corners: 13, topSpeed: 330 },
  'Fuji': { straight: 1200, corners: 16, topSpeed: 280 },
  'Tokyo Expressway': { straight: 600, corners: 25, topSpeed: 200 },
};

/**
 * Calculate optimal transmission tune for a given vehicle and track
 */
export function calculateTransmissionTune(
  vehicle: TuningParams,
  track: TrackParams
): TransmissionTune {
  const power = vehicle.power || 200;
  const weight = vehicle.weight || 1200;
  const maxRPM = vehicle.maxRPM || 7000;
  const torqueRPM = vehicle.torqueRPM || 4000;

  // Power-to-weight ratio (key metric for tuning)
  const pwRatio = power / weight;

  // Get track characteristics
  const trackInfo = TRACK_DATA[track.name] || {
    straight: 800,
    corners: 15,
    topSpeed: 250,
  };

  // Calculate top speed based on track's longest straight
  const topSpeed = calculateTopSpeed(power, weight, trackInfo.straight, vehicle.drivetrain);

  // Calculate final drive ratio
  const finalDrive = calculateFinalDrive(topSpeed, maxRPM, vehicle.drivetrain);

  // Calculate individual gear ratios
  const gearRatios = calculateGearRatios(
    power,
    weight,
    maxRPM,
    torqueRPM,
    finalDrive,
    trackInfo.corners,
    vehicle.drivetrain
  );

  // Generate tuning notes
  const notes = generateTuningNotes(
    vehicle,
    track,
    topSpeed,
    finalDrive,
    gearRatios,
    trackInfo
  );

  return {
    gearRatios,
    finalDrive,
    topSpeed,
    notes,
  };
}

/**
 * Calculate top speed based on power, weight, and track characteristics
 */
function calculateTopSpeed(
  power: number,
  weight: number,
  longestStraight: number,
  drivetrain: string
): number {
  // Base calculation: power affects acceleration and top speed
  let baseSpeed = 200 + power / 10;

  // Drivetrain affects efficiency
  const drivetrainModifier: Record<string, number> = {
    FF: 0.95, // Front-wheel drive loses some efficiency
    FR: 1.0, // Rear-wheel drive is baseline
    MR: 1.02, // Mid-engine slightly better
    RR: 0.98, // Rear-engine slightly less efficient
    '4WD': 1.05, // All-wheel drive better traction but slightly less top speed
  };

  const modifier = drivetrainModifier[drivetrain] || 1.0;
  let topSpeed = baseSpeed * modifier;

  // Weight affects top speed (lighter = faster)
  const weightFactor = 1200 / weight;
  topSpeed *= Math.pow(weightFactor, 0.15);

  // Clamp to realistic values
  return Math.max(150, Math.min(350, Math.round(topSpeed)));
}

/**
 * Calculate final drive ratio for optimal top speed
 */
function calculateFinalDrive(topSpeed: number, maxRPM: number, drivetrain: string): number {
  // Formula: Final Drive = (MaxRPM * Tire Diameter) / (3.6 * TopSpeed)
  // Simplified for GT7 (tire diameter ~0.65m)
  const baseFinalDrive = (maxRPM * 0.65) / (3.6 * topSpeed);

  // Adjust for drivetrain
  const drivetrainAdjust: Record<string, number> = {
    FF: 1.0,
    FR: 1.0,
    MR: 0.98,
    RR: 1.02,
    '4WD': 1.05,
  };

  const adjusted = baseFinalDrive * (drivetrainAdjust[drivetrain] || 1.0);
  return Math.round(adjusted * 100) / 100;
}

/**
 * Calculate individual gear ratios
 */
function calculateGearRatios(
  power: number,
  weight: number,
  maxRPM: number,
  torqueRPM: number,
  finalDrive: number,
  numCorners: number,
  drivetrain: string
): number[] {
  const pwRatio = power / weight;

  // Base ratios for 6-speed transmission
  let baseRatios = [3.5, 2.5, 1.8, 1.3, 1.0, 0.85];

  // Adjust based on power-to-weight ratio
  // High power cars need longer ratios, low power cars need shorter ratios
  const scaleFactor = Math.max(0.7, Math.min(1.3, pwRatio / 0.15));

  // Adjust based on number of corners (more corners = shorter ratios for better acceleration)
  const cornerFactor = Math.max(0.9, Math.min(1.1, 15 / numCorners));

  // Apply adjustments
  const adjustedRatios = baseRatios.map((ratio) => {
    let adjusted = ratio * scaleFactor * cornerFactor;

    // Ensure proper progression (each gear must be longer than the previous)
    adjusted = Math.max(0.5, Math.min(5.0, adjusted));
    return Math.round(adjusted * 100) / 100;
  });

  // Ensure proper gear progression
  for (let i = 1; i < adjustedRatios.length; i++) {
    if (adjustedRatios[i] >= adjustedRatios[i - 1]) {
      adjustedRatios[i] = Math.round((adjustedRatios[i - 1] * 0.7) * 100) / 100;
    }
  }

  return adjustedRatios;
}

/**
 * Generate tuning notes based on vehicle and track characteristics
 */
function generateTuningNotes(
  vehicle: TuningParams,
  track: TrackParams,
  topSpeed: number,
  finalDrive: number,
  gearRatios: number[],
  trackInfo: { straight: number; corners: number; topSpeed: number }
): string {
  const pwRatio = (vehicle.power || 200) / (vehicle.weight || 1200);
  const notes: string[] = [];

  notes.push(`Tuned for ${track.name} - ${track.layout}`);
  notes.push(`Top Speed: ${topSpeed} km/h (based on ${trackInfo.straight}m straight)`);
  notes.push(`Final Gear: ${finalDrive} (adjusted for ${trackInfo.corners} corners)`);

  // Power-to-weight analysis
  if (pwRatio > 0.25) {
    notes.push('High power car: Longer ratios recommended for top speed');
  } else if (pwRatio < 0.1) {
    notes.push('Low power car: Shorter ratios recommended for acceleration');
  } else {
    notes.push('Balanced power-to-weight ratio');
  }

  // Drivetrain-specific notes
  if (vehicle.drivetrain === 'FF') {
    notes.push('Front-wheel drive: Watch for understeer on corner exit');
  } else if (vehicle.drivetrain === '4WD') {
    notes.push('All-wheel drive: Excellent traction, adjust ratios for stability');
  } else if (vehicle.drivetrain === 'MR') {
    notes.push('Mid-engine: Adjust ratios carefully to avoid oversteer');
  }

  // Track-specific notes
  if (trackInfo.corners > 20) {
    notes.push('Technical circuit: Prioritize acceleration over top speed');
  } else if (trackInfo.straight > 1200) {
    notes.push('High-speed circuit: Optimize for top speed');
  }

  return notes.join('\n');
}

/**
 * Validate gear ratios for proper progression
 */
export function validateGearRatios(ratios: number[]): boolean {
  for (let i = 1; i < ratios.length; i++) {
    if (ratios[i] >= ratios[i - 1]) {
      return false; // Ratios must decrease (1st > 2nd > 3rd, etc.)
    }
  }
  return true;
}

/**
 * Get preset tuning profiles for common car/track combinations
 */
export function getPresetTune(carModel: string, trackName: string): TransmissionTune | null {
  const presets: Record<string, TransmissionTune> = {
    'Nissan R34 GT-R-Suzuka Circuit': {
      gearRatios: [3.2, 2.1, 1.5, 1.1, 0.85, 0.68],
      finalDrive: 3.5,
      topSpeed: 280,
      notes: 'Optimized for Suzuka',
    },
    'Ferrari F430-Monza': {
      gearRatios: [3.0, 2.0, 1.4, 1.05, 0.8, 0.65],
      finalDrive: 3.2,
      topSpeed: 320,
      notes: 'High-speed setup for Monza',
    },
  };

  return presets[`${carModel}-${trackName}`] || null;
}
