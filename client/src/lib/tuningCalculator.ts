/**
 * Transmission Tuning Calculator for Gran Turismo 7
 * Based on Flux89 community tuning logic
 * Enhanced with vehicle specs and track organization
 */

export interface Car {
  id: number;
  shortName: string;
  maker: number;
  // Enhanced fields
  make?: string;
  model?: string;
  weight?: number; // kg
  bhp?: number; // horsepower
  driveType?: 'FF' | 'FR' | 'AWD' | 'RR' | 'MR'; // Front/Rear/All-Wheel/Mid-Engine
}

export interface Track {
  id: number;
  name: string;
  longestStraight: number;
  category: string;
  numCorners: number;
  // Enhanced fields
  base?: string; // Base track name
  variant?: string; // Track variant (e.g., "GP Circuit", "Indy Circuit")
  country?: string;
  length?: number;
  isReverse?: boolean;
}

export interface TransmissionTune {
  topSpeed: number;
  finalGear: number;
  gearRatios: number[];
  notes: string;
}

// Comprehensive GT7 vehicle database with specs
// This is a curated list of popular GT7 vehicles with specifications
const GT7_VEHICLE_DATABASE: Record<number, Partial<Car>> = {
  24: { make: 'Nissan', model: '180SX Type X \'96', weight: 1270, bhp: 250, driveType: 'FR' },
  31: { make: 'Chevrolet', model: 'Camaro Z28 \'69', weight: 1590, bhp: 375, driveType: 'FR' },
  41: { make: 'Chevrolet', model: 'Corvette Stingray (C3) \'69', weight: 1440, bhp: 390, driveType: 'FR' },
  48: { make: 'Nissan', model: 'Fairlady 240ZG (HS30) \'71', weight: 1160, bhp: 151, driveType: 'FR' },
  54: { make: 'Toyota', model: 'Corolla Levin 1600GT APEX (AE86) \'83', weight: 970, bhp: 130, driveType: 'FR' },
  60: { make: 'Toyota', model: 'Supra RZ \'97', weight: 1505, bhp: 326, driveType: 'FR' },
  66: { make: 'Nissan', model: 'Sileighty \'98', weight: 1180, bhp: 200, driveType: 'FR' },
  72: { make: 'Abarth', model: '205 Turbo 16 Evolution 2 \'86', weight: 1040, bhp: 480, driveType: 'AWD' },
  78: { make: 'Honda', model: 'S800 \'66', weight: 680, bhp: 91, driveType: 'FR' },
  84: { make: 'Honda', model: 'Beat \'91', weight: 830, bhp: 64, driveType: 'MR' },
  90: { make: 'Daihatsu', model: 'Copen \'02', weight: 860, bhp: 110, driveType: 'MR' },
  96: { make: 'Renault', model: 'R5 Turbo \'80', weight: 1400, bhp: 160, driveType: 'FF' },
  102: { make: 'Lamborghini', model: 'Tuscan Speed 6 \'00', weight: 1590, bhp: 550, driveType: 'FR' },
  108: { make: 'Mazda', model: 'Eunos Roadster (NA) \'89', weight: 1050, bhp: 130, driveType: 'FR' },
  114: { make: 'Honda', model: 'Integra Type R (DC2) \'98', weight: 1210, bhp: 190, driveType: 'FF' },
  120: { make: 'Honda', model: 'Civic Type R (EK) \'98', weight: 1210, bhp: 182, driveType: 'FF' },
  126: { make: 'Mazda', model: 'RX-7 Spirit R Type A (FD) \'02', weight: 1320, bhp: 280, driveType: 'FR' },
  132: { make: 'Toyota', model: 'MR2 GT-S \'97', weight: 1285, bhp: 200, driveType: 'MR' },
  138: { make: 'Nissan', model: 'R34 GT-R V-spec II Nur \'02', weight: 1385, bhp: 552, driveType: 'AWD' },
  144: { make: 'Mitsubishi', model: 'Lancer Evolution V GSR \'98', weight: 1360, bhp: 280, driveType: 'AWD' },
  150: { make: 'McLaren', model: 'F1 GTR Race Car \'97', weight: 1138, bhp: 680, driveType: 'FR' },
  156: { make: 'Honda', model: 'NSX Type R \'92', weight: 1370, bhp: 280, driveType: 'MR' },
  162: { make: 'Mazda', model: '787B \'91', weight: 1050, bhp: 835, driveType: 'FR' },
  168: { make: 'Mitsubishi', model: 'Lancer Evolution IV GSR \'96', weight: 1340, bhp: 280, driveType: 'AWD' },
  174: { make: 'Shelby', model: 'Cobra 427 \'66', weight: 1000, bhp: 425, driveType: 'FR' },
  180: { make: 'Renault', model: 'Clio V6 24V \'00', weight: 1450, bhp: 255, driveType: 'RR' },
  186: { make: 'Toyota', model: 'Sprinter Trueno 1600GT APEX (S.Shigeno Version)', weight: 1000, bhp: 130, driveType: 'FR' },
  192: { make: 'Alfa Romeo', model: '155 2.5 V6 TI \'93', weight: 1340, bhp: 190, driveType: 'FF' },
  198: { make: 'Mazda', model: 'RX-7 GT-X (FC) \'90', weight: 1320, bhp: 205, driveType: 'FR' },
  204: { make: 'Subaru', model: 'Impreza Coupe WRX Type R STi Ver.VI \'99', weight: 1360, bhp: 280, driveType: 'AWD' },
  210: { make: 'Mercedes-Benz', model: '300 SL Coupe \'54', weight: 1280, bhp: 215, driveType: 'FR' },
  216: { make: 'Honda', model: 'NSX Type R \'02', weight: 1370, bhp: 395, driveType: 'MR' },
  222: { make: 'Subaru', model: 'Impreza 22B-STi \'98', weight: 1240, bhp: 280, driveType: 'AWD' },
  228: { make: 'Nissan', model: 'GT-R GT500 \'99', weight: 1295, bhp: 550, driveType: 'AWD' },
  234: { make: 'Nissan', model: 'R33 GT-R V-spec \'97', weight: 1380, bhp: 280, driveType: 'AWD' },
  240: { make: 'Honda', model: 'S2000 \'99', weight: 1290, bhp: 250, driveType: 'FR' },
  246: { make: 'Lancia', model: 'Stratos \'73', weight: 1100, bhp: 270, driveType: 'FR' },
  252: { make: 'Toyota', model: '2000GT \'67', weight: 1280, bhp: 150, driveType: 'FR' },
  258: { make: 'Plymouth', model: 'Superbird \'70', weight: 1680, bhp: 425, driveType: 'FR' },
  264: { make: 'Honda', model: 'Integra Type R (DC2) \'95', weight: 1210, bhp: 190, driveType: 'FF' },
  270: { make: 'Nissan', model: 'Fairlady Z 300ZX TT 2seater \'89', weight: 1430, bhp: 300, driveType: 'FR' },
  276: { make: 'Nissan', model: 'R32 GT-R V-spec II \'94', weight: 1380, bhp: 280, driveType: 'AWD' },
  282: { make: 'Toyota', model: 'Sprinter Trueno 1600GT APEX (AE86) \'83', weight: 1000, bhp: 130, driveType: 'FR' },
  288: { make: 'Chevrolet', model: 'Corvette (C2) \'63', weight: 1360, bhp: 360, driveType: 'FR' },
  294: { make: 'Honda', model: 'Civic Type R (EK) \'97', weight: 1210, bhp: 182, driveType: 'FF' },
  300: { make: 'Lancia', model: 'Delta HF Integrale Evoluzione \'91', weight: 1260, bhp: 215, driveType: 'AWD' },
  306: { make: 'Nissan', model: 'Skyline Hard Top 2000GT-R (KPGC10) \'70', weight: 1280, bhp: 160, driveType: 'FR' },
  312: { make: 'Toyota', model: 'Supra 3.0GT Turbo A \'88', weight: 1510, bhp: 280, driveType: 'FR' },
  318: { make: 'Nissan', model: 'Silvia Q\'s (S13) \'88', weight: 1140, bhp: 205, driveType: 'FR' },
  324: { make: 'Chevrolet', model: 'Corvette ZR-1 (C4) \'89', weight: 1560, bhp: 405, driveType: 'FR' },
  330: { make: 'Toyota', model: 'R92CP \'92', weight: 1100, bhp: 700, driveType: 'FR' },
  336: { make: 'Audi', model: 'TT Coupe 3.2 quattro \'03', weight: 1450, bhp: 250, driveType: 'AWD' },
  342: { make: 'Mercedes-Benz', model: 'Sauber Mercedes C9 \'89', weight: 1100, bhp: 720, driveType: 'AWD' },
  348: { make: 'DeLorean', model: 'S2 \'04', weight: 1360, bhp: 200, driveType: 'FR' },
  354: { make: 'Ford', model: 'GT LM Race Car Spec II', weight: 1350, bhp: 680, driveType: 'FR' },
  360: { make: 'Honda', model: 'Sports 800 \'65', weight: 680, bhp: 91, driveType: 'FR' },
  366: { make: 'Nissan', model: 'XJR-9 \'88', weight: 900, bhp: 680, driveType: 'AWD' },
  372: { make: 'Toyota', model: '2J \'70', weight: 1100, bhp: 200, driveType: 'FR' },
  378: { make: 'Audi', model: 'R8 4.2 \'07', weight: 1560, bhp: 420, driveType: 'AWD' },
  384: { make: 'BMW', model: 'MINI Cooper S \'05', weight: 1185, bhp: 172, driveType: 'FF' },
  390: { make: 'Dodge', model: 'Viper GTS \'02', weight: 1510, bhp: 450, driveType: 'FR' },
  396: { make: 'Ferrari', model: 'F430 \'06', weight: 1350, bhp: 490, driveType: 'FR' },
  402: { make: 'Nissan', model: 'Fairlady Z Version S (Z33) \'07', weight: 1520, bhp: 280, driveType: 'FR' },
  408: { make: 'Suzuki', model: 'Swift Sport \'07', weight: 1160, bhp: 125, driveType: 'FF' },
  414: { make: 'BMW', model: 'M3 \'07', weight: 1565, bhp: 420, driveType: 'FR' },
  420: { make: 'Dodge', model: 'Viper SRT10 Coupe \'06', weight: 1510, bhp: 600, driveType: 'FR' },
  426: { make: 'Ferrari', model: 'F40 \'92', weight: 1100, bhp: 478, driveType: 'FR' },
  432: { make: 'Ferrari', model: '512 BB \'76', weight: 1550, bhp: 512, driveType: 'RR' },
  438: { make: 'Ford', model: 'Ford GT LM Spec II Test Car', weight: 1350, bhp: 680, driveType: 'FR' },
  444: { make: 'Ford', model: 'Ford GT \'06', weight: 1360, bhp: 550, driveType: 'FR' },
  450: { make: 'Mazda', model: 'RE Amemiya FD3S RX-7', weight: 1320, bhp: 420, driveType: 'FR' },
  456: { make: 'Amuse', model: 'S2000 GT1 Turbo', weight: 1290, bhp: 400, driveType: 'FR' },
  462: { make: 'Nissan', model: 'SILVIA spec-R Aero (S15) \'02', weight: 1240, bhp: 250, driveType: 'FR' },
  468: { make: 'Nissan', model: 'Fairlady Z (Z34) \'08', weight: 1520, bhp: 350, driveType: 'FR' },
  474: { make: 'Nissan', model: 'Silvia K\'s Dia Selection (S13) \'90', weight: 1140, bhp: 205, driveType: 'FR' },
  480: { make: 'Nissan', model: 'GT-R GT500 \'08', weight: 1295, bhp: 550, driveType: 'AWD' },
  486: { make: 'Toyota', model: 'Supra GT500 \'97', weight: 1100, bhp: 550, driveType: 'FR' },
  492: { make: 'Ferrari', model: 'Enzo Ferrari \'02', weight: 1365, bhp: 651, driveType: 'FR' },
  498: { make: 'Chevrolet', model: 'Corvette ZR1 (C6) \'09', weight: 1560, bhp: 647, driveType: 'FR' },
  504: { make: 'Lamborghini', model: 'Countach 25th Anniversary \'88', weight: 1595, bhp: 455, driveType: 'MR' },
  510: { make: 'Lamborghini', model: 'Countach LP400 \'74', weight: 1595, bhp: 375, driveType: 'MR' },
  516: { make: 'Ferrari', model: '458 Italia \'09', weight: 1380, bhp: 570, driveType: 'FR' },
  522: { make: 'Mercedes-Benz', model: 'SLS AMG \'10', weight: 1620, bhp: 563, driveType: 'FR' },
  528: { make: 'Mitsubishi', model: 'Lancer Evolution VI GSR T.M. SCP \'99', weight: 1360, bhp: 280, driveType: 'AWD' },
  534: { make: 'Honda', model: 'NSX GT500 \'08', weight: 1295, bhp: 550, driveType: 'MR' },
  540: { make: 'Lexus', model: 'SC430 GT500 \'08', weight: 1295, bhp: 550, driveType: 'FR' },
  546: { make: 'Fiat', model: '500 F \'68', weight: 595, bhp: 40, driveType: 'FF' },
  552: { make: 'Fiat', model: '500 1.2 8V Lounge SS \'08', weight: 1080, bhp: 69, driveType: 'FF' },
  558: { make: 'Mercedes-Benz', model: 'SLR McLaren \'09', weight: 1640, bhp: 625, driveType: 'FR' },
  564: { make: 'Pagani', model: 'Zonda R \'09', weight: 1210, bhp: 750, driveType: 'FR' },
  570: { make: 'Toyota', model: 'Prius G \'09', weight: 1425, bhp: 134, driveType: 'FF' },
  576: { make: 'Maserati', model: 'GranTurismo S \'08', weight: 1795, bhp: 433, driveType: 'FR' },
  582: { make: 'McLaren', model: 'F1 \'94', weight: 1137, bhp: 627, driveType: 'FR' },
  588: { make: 'Chevrolet', model: 'Corvette Convertible (C3) \'69', weight: 1440, bhp: 390, driveType: 'FR' },
  594: { make: 'Dodge', model: 'Challenger R/T \'70', weight: 1620, bhp: 375, driveType: 'FR' },
  600: { make: 'Lamborghini', model: 'Murcielago LP 640 \'09', weight: 1595, bhp: 640, driveType: 'AWD' },
};

// Track organization by base track and variant
const TRACK_VARIANTS: Record<string, string[]> = {
  'Brands Hatch': ['Grand Prix Circuit', 'Indy Circuit'],
  'Willow Springs International Raceway': ['Big Willow', 'Streets of Willow Springs', 'Horse Thief Mile'],
  'Nurburgring Nordschleife': ['Tourist Layout', '24h', 'GP'],
  'Blue Moon Bay Speedway': ['Infield A', 'Infield B'],
  'Autodrome Lago Maggiore': ['Full Course', 'East', 'West', 'Centre'],
  'Tokyo Expressway': ['Central', 'East', 'South'],
  'Kyoto Driving Park': ['Yamagiwa', 'Miyabi', 'Yamagiwa+Miyabi'],
  'Sardegna': ['Windmills', 'Road Track - A', 'Road Track - B', 'Road Track - C'],
  'Dragon Trail': ['Seaside', 'Gardens'],
  'Circuit de Sainte-Croix': ['A', 'B', 'C'],
  'Suzuka Circuit': ['Main', 'East Course'],
};

/**
 * Calculate top speed recommendation based on longest straight
 */
export function calculateTopSpeed(longestStraight: number): number {
  const baseSpeed = 200;
  const speedPerMeter = 0.05;
  const topSpeed = Math.min(300, baseSpeed + (longestStraight * speedPerMeter));
  return Math.round(topSpeed);
}

/**
 * Calculate final gear ratio based on top speed and track characteristics
 */
export function calculateFinalGear(topSpeed: number, numCorners: number): number {
  const baseGear = 3.5;
  const speedFactor = (topSpeed - 200) * 0.01;
  const cornerFactor = -numCorners * 0.05;
  const finalGear = Math.max(2.5, Math.min(5.0, baseGear + speedFactor + cornerFactor));
  return Math.round(finalGear * 100) / 100;
}

/**
 * Generate individual gear ratios based on final gear
 */
export function generateGearRatios(finalGear: number, numGears: number = 6): number[] {
  const ratios: number[] = [];
  const baseRatios = [3.5, 2.5, 1.8, 1.3, 1.0, 0.85];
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
 * Load and parse cars CSV, enriching with specs from database
 */
export async function loadCars(): Promise<Car[]> {
  try {
    const response = await fetch('/cars.csv');
    const csv = await response.text();
    const cars = parseCSV(csv, (row) => {
      const carId = parseInt(row.ID, 10);
      const specs = GT7_VEHICLE_DATABASE[carId] || {};
      return {
        id: carId,
        shortName: row.ShortName,
        maker: parseInt(row.Maker, 10),
        ...specs,
      };
    });
    return cars;
  } catch (error) {
    console.error('Failed to load cars:', error);
    return [];
  }
}

/**
 * Load and parse tracks CSV with variant organization
 */
export async function loadTracks(): Promise<Track[]> {
  try {
    const response = await fetch('/courses.csv');
    const csv = await response.text();
    const tracks = parseCSV(csv, (row) => {
      const trackId = parseInt(row.ID, 10);
      const name = row.Name;
      
      // Determine base track and variant
      let base = name;
      let variant = '';
      
      // Check if this track matches any known variants
      for (const [baseName, variants] of Object.entries(TRACK_VARIANTS)) {
        for (const v of variants) {
          if (name.includes(baseName) && name.includes(v)) {
            base = baseName;
            variant = v;
            break;
          }
        }
        if (variant) break;
      }
      
      return {
        id: trackId,
        name,
        base,
        variant,
        longestStraight: parseInt(row.LongestStraight, 10),
        category: row.Category,
        numCorners: parseInt(row.NumCorners, 10),
        country: row.Country,
        length: parseInt(row.Length, 10),
        isReverse: row.IsReverse === '1',
      };
    });
    return tracks;
  } catch (error) {
    console.error('Failed to load tracks:', error);
    return [];
  }
}

/**
 * Group tracks by base track name
 */
export function groupTracksByBase(tracks: Track[]): Record<string, Track[]> {
  const grouped: Record<string, Track[]> = {};
  
  tracks.forEach(track => {
    const base = track.base || track.name;
    if (!grouped[base]) {
      grouped[base] = [];
    }
    grouped[base].push(track);
  });
  
  return grouped;
}
