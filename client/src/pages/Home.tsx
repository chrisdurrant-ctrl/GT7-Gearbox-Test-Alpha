import { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Loader2, Zap, Download, RotateCcw, Wand2 } from 'lucide-react';

interface GT7Car {
  manufacturer: string;
  model: string;
  power_bhp: number | null;
  weight_kg: number | null;
  drivetrain: string;
  pp: number;
}

interface Track {
  name: string;
  layouts: string[];
}

interface TrackCharacteristics {
  type: 'highspeed' | 'technical' | 'mixed';
  longestStraight: number;
  numCorners: number;
  topSpeed: number;
}

const TRACK_CHARACTERISTICS: Record<string, TrackCharacteristics> = {
  'Suzuka Circuit': { type: 'mixed', longestStraight: 1200, numCorners: 20, topSpeed: 260 },
  'Deep Forest Raceway': { type: 'technical', longestStraight: 765, numCorners: 18, topSpeed: 238 },
  'Brands Hatch': { type: 'technical', longestStraight: 580, numCorners: 12, topSpeed: 220 },
  'Nürburgring': { type: 'technical', longestStraight: 1450, numCorners: 73, topSpeed: 280 },
  'Autodromo Nazionale Monza': { type: 'highspeed', longestStraight: 1100, numCorners: 11, topSpeed: 320 },
  'Circuit de Spa-Francorchamps': { type: 'highspeed', longestStraight: 1000, numCorners: 19, topSpeed: 300 },
  'Daytona International Speedway': { type: 'highspeed', longestStraight: 1500, numCorners: 3, topSpeed: 340 },
  'Fuji International Speedway': { type: 'mixed', longestStraight: 1200, numCorners: 16, topSpeed: 280 },
  'Tokyo Expressway': { type: 'technical', longestStraight: 600, numCorners: 25, topSpeed: 200 },
  'Trial Mountain Circuit': { type: 'technical', longestStraight: 700, numCorners: 16, topSpeed: 230 },
  'High Speed Ring': { type: 'highspeed', longestStraight: 1100, numCorners: 8, topSpeed: 310 },
  'Sardegna': { type: 'mixed', longestStraight: 900, numCorners: 14, topSpeed: 270 },
};

export default function Home() {
  const [cars, setCars] = useState<GT7Car[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [manufacturers, setManufacturers] = useState<string[]>([]);
  const [selectedMake, setSelectedMake] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [selectedTrack, setSelectedTrack] = useState<string>('');
  const [selectedLayout, setSelectedLayout] = useState<string>('');
  const [gearRatios, setGearRatios] = useState<number[]>([3.5, 2.5, 1.8, 1.3, 1.0, 0.85]);
  const [finalDrive, setFinalDrive] = useState<number>(3.5);
  const [loading, setLoading] = useState(true);
  const [topSpeed, setTopSpeed] = useState<number>(260);
  const [firstGearSpeed, setFirstGearSpeed] = useState<number>(100);

  // Load data
  useEffect(() => {
    async function loadData() {
      try {
        const carsModule = await import('@/data/cars.ts');
        const carsList = carsModule.GT7_CARS || [];
        setCars(carsList);

        // Get unique manufacturers
        const makesSet = new Set(carsList.map(c => c.manufacturer));
        const makes = Array.from(makesSet).sort() as string[];
        setManufacturers(makes);
        if (makes.length > 0) setSelectedMake(makes[0]);

        // Load tracks
        const tracksResponse = await fetch('/src/data/tracks.json');
        const tracksData = await tracksResponse.json();
        const tracksList = tracksData.granturismo_7_tracks || [];
        setTracks(tracksList);
        if (tracksList.length > 0) {
          setSelectedTrack(tracksList[0].name);
          setSelectedLayout(tracksList[0].layouts[0]);
        }
      } catch (error) {
        console.error('Failed to load data:', error);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  // Get models for selected make
  const modelsForMake = useMemo(() => {
    return cars.filter(c => c.manufacturer === selectedMake).map(c => c.model);
  }, [selectedMake, cars]);

  // Get current car
  const currentCar = useMemo(() => {
    return cars.find(c => c.manufacturer === selectedMake && c.model === selectedModel);
  }, [selectedMake, selectedModel, cars]);

  // Get track characteristics
  const trackChar = useMemo(() => {
    return TRACK_CHARACTERISTICS[selectedTrack] || { type: 'mixed', longestStraight: 800, numCorners: 15, topSpeed: 250 };
  }, [selectedTrack]);

  // Update model when make changes
  useEffect(() => {
    if (modelsForMake.length > 0) {
      setSelectedModel(modelsForMake[0]);
    }
  }, [modelsForMake]);

  // Calculate optimal transmission tune when car or track changes
  useEffect(() => {
    if (!currentCar || !selectedTrack) return;

    const power = currentCar.power_bhp || 200;
    const weight = currentCar.weight_kg || 1200;
    const pwRatio = power / weight;

    // Base ratios
    let baseRatios = [3.5, 2.5, 1.8, 1.3, 1.0, 0.85];

    // Adjust based on track type
    let scaleFactor = 1.0;
    if (trackChar.type === 'highspeed') {
      // High-speed tracks: longer ratios for top speed
      scaleFactor = 0.9;
    } else if (trackChar.type === 'technical') {
      // Technical tracks: shorter ratios for acceleration
      scaleFactor = 1.15;
    } else {
      // Mixed: balanced
      scaleFactor = 1.0;
    }

    // Adjust based on power-to-weight
    scaleFactor *= Math.max(0.8, Math.min(1.2, pwRatio / 0.15));

    // Adjust based on number of corners
    const cornerFactor = Math.max(0.9, Math.min(1.1, 15 / trackChar.numCorners));
    scaleFactor *= cornerFactor;

    // Apply adjustments
    const adjustedRatios = baseRatios.map(r => {
      const adjusted = Math.round((r * scaleFactor) * 100) / 100;
      return Math.max(0.5, Math.min(5.0, adjusted));
    });

    // Ensure proper gear progression (each gear shorter than previous)
    for (let i = 1; i < adjustedRatios.length; i++) {
      if (adjustedRatios[i] >= adjustedRatios[i - 1]) {
        adjustedRatios[i] = Math.round((adjustedRatios[i - 1] * 0.7) * 100) / 100;
      }
    }

    // Calculate final drive
    const maxRPM = 7000;
    const wheelCirc = 1.96;
    const calculatedFinalDrive = Math.round(((maxRPM * wheelCirc * 0.06) / trackChar.topSpeed / adjustedRatios[adjustedRatios.length - 1]) * 100) / 100;

    setGearRatios(adjustedRatios);
    setFinalDrive(calculatedFinalDrive);

    // Calculate top speed
    const calcTopSpeed = Math.round((maxRPM / (adjustedRatios[adjustedRatios.length - 1] * calculatedFinalDrive)) * wheelCirc * 0.06);
    setTopSpeed(calcTopSpeed);

    // Calculate 1st gear speed
    const calc1stSpeed = Math.round((maxRPM / (adjustedRatios[0] * calculatedFinalDrive)) * wheelCirc * 0.06);
    setFirstGearSpeed(calc1stSpeed);
  }, [currentCar, selectedTrack, trackChar]);

  // Get layout options
  const layoutOptions = useMemo(() => {
    return tracks.find(t => t.name === selectedTrack)?.layouts || [];
  }, [selectedTrack, tracks]);

  const handleGearChange = (index: number, value: number) => {
    const newRatios = [...gearRatios];
    newRatios[index] = value;
    setGearRatios(newRatios);

    // Recalculate top speed
    const maxRPM = 7000;
    const wheelCirc = 1.96;
    const calcTopSpeed = Math.round((maxRPM / (newRatios[newRatios.length - 1] * finalDrive)) * wheelCirc * 0.06);
    setTopSpeed(calcTopSpeed);

    const calc1stSpeed = Math.round((maxRPM / (newRatios[0] * finalDrive)) * wheelCirc * 0.06);
    setFirstGearSpeed(calc1stSpeed);
  };

  const handleExport = () => {
    if (!currentCar) return;

    const data = {
      vehicle: `${currentCar.manufacturer} ${currentCar.model}`,
      power: currentCar.power_bhp,
      weight: currentCar.weight_kg,
      drivetrain: currentCar.drivetrain,
      track: `${selectedTrack} - ${selectedLayout}`,
      gearRatios,
      finalDrive,
      topSpeed,
      timestamp: new Date().toISOString(),
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gt7-tune-${currentCar.model.replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-green-400 animate-spin" />
          <p className="text-green-400">Loading GT7 data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-950 to-slate-800 border-b border-green-500/30 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-8 h-8 text-green-400" />
            <h1 className="text-4xl font-bold text-green-400">GT7 TRANSMISSION TUNER</h1>
          </div>
          <p className="text-green-300/70">Professional transmission optimization for Gran Turismo 7</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Panel: Selection */}
          <div className="lg:col-span-1 space-y-6">
            {/* Vehicle Selection */}
            <Card className="bg-slate-800 border-green-500/30 p-6">
              <h2 className="text-lg font-bold text-green-400 mb-4">VEHICLE</h2>

              {/* Make */}
              <div className="mb-4">
                <label className="text-sm text-green-300/70 mb-2 block">Make</label>
                <Select value={selectedMake} onValueChange={setSelectedMake}>
                  <SelectTrigger className="bg-slate-700 border-green-500/50 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-green-500/50">
                    {manufacturers.map((make) => (
                      <SelectItem key={make} value={make}>
                        {make}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Model */}
              <div className="mb-4">
                <label className="text-sm text-green-300/70 mb-2 block">Model</label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger className="bg-slate-700 border-green-500/50 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-green-500/50 max-h-60">
                    {modelsForMake.map((model) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Car Info */}
              {currentCar && (
                <div className="p-4 bg-slate-700/50 rounded border border-green-500/20 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-green-300/70">Power</span>
                    <span className="text-green-400 font-bold">{currentCar.power_bhp} BHP</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-300/70">Weight</span>
                    <span className="text-green-400 font-bold">{currentCar.weight_kg} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-300/70">Drivetrain</span>
                    <span className="text-green-400 font-bold">{currentCar.drivetrain}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-300/70">PP Rating</span>
                    <span className="text-green-400 font-bold">{currentCar.pp.toFixed(1)}</span>
                  </div>
                </div>
              )}
            </Card>

            {/* Track Selection */}
            <Card className="bg-slate-800 border-green-500/30 p-6">
              <h2 className="text-lg font-bold text-green-400 mb-4">TRACK</h2>

              <div className="mb-4">
                <label className="text-sm text-green-300/70 mb-2 block">Circuit</label>
                <Select value={selectedTrack} onValueChange={setSelectedTrack}>
                  <SelectTrigger className="bg-slate-700 border-green-500/50 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-green-500/50 max-h-60">
                    {tracks.map((track) => (
                      <SelectItem key={track.name} value={track.name}>
                        {track.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm text-green-300/70 mb-2 block">Layout</label>
                <Select value={selectedLayout} onValueChange={setSelectedLayout}>
                  <SelectTrigger className="bg-slate-700 border-green-500/50 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-green-500/50">
                    {layoutOptions.map((layout) => (
                      <SelectItem key={layout} value={layout}>
                        {layout}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Track Info */}
              <div className="mt-4 p-4 bg-slate-700/50 rounded border border-green-500/20 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-green-300/70">Type</span>
                  <span className="text-green-400 font-bold capitalize">{trackChar.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-300/70">Longest Straight</span>
                  <span className="text-green-400 font-bold">{trackChar.longestStraight}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-300/70">Corners</span>
                  <span className="text-green-400 font-bold">{trackChar.numCorners}</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Panel: Tuning Display */}
          <div className="lg:col-span-3 space-y-6">
            {currentCar && (
              <>
                {/* Overview Cards */}
                <div className="grid grid-cols-4 gap-4">
                  <Card className="bg-slate-800 border-green-500/30 p-4">
                    <p className="text-green-300/70 text-sm">Top Speed</p>
                    <p className="text-3xl font-bold text-green-400">{topSpeed}</p>
                    <p className="text-green-300/70 text-xs">km/h</p>
                  </Card>
                  <Card className="bg-slate-800 border-green-500/30 p-4">
                    <p className="text-green-300/70 text-sm">1st Gear Speed</p>
                    <p className="text-3xl font-bold text-green-400">{firstGearSpeed}</p>
                    <p className="text-green-300/70 text-xs">km/h</p>
                  </Card>
                  <Card className="bg-slate-800 border-green-500/30 p-4">
                    <p className="text-green-300/70 text-sm">Final Drive</p>
                    <p className="text-3xl font-bold text-green-400">{finalDrive.toFixed(2)}</p>
                  </Card>
                  <Card className="bg-slate-800 border-green-500/30 p-4">
                    <p className="text-green-300/70 text-sm">Track Type</p>
                    <p className="text-2xl font-bold text-green-400 capitalize">{trackChar.type}</p>
                  </Card>
                </div>

                {/* Gear Ratios */}
                <Card className="bg-slate-800 border-green-500/30 p-6">
                  <h3 className="text-lg font-bold text-green-400 mb-6">GEAR RATIOS</h3>
                  <div className="space-y-4">
                    {gearRatios.map((ratio, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-green-400 font-semibold">Gear {idx + 1}</label>
                          <span className="text-green-400 font-bold text-lg">{ratio.toFixed(2)}</span>
                        </div>
                        <Slider
                          value={[ratio]}
                          onValueChange={(value) => handleGearChange(idx, value[0])}
                          min={0.5}
                          max={5}
                          step={0.01}
                          className="w-full"
                        />
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Action Buttons */}
                <div className="grid grid-cols-3 gap-3">
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-black font-bold gap-2"
                    onClick={() => {
                      // Trigger recalculation
                      setGearRatios([...gearRatios]);
                    }}
                  >
                    <Wand2 className="w-4 h-4" />
                    Recalculate
                  </Button>
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-black font-bold gap-2"
                    onClick={handleExport}
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </Button>
                  <Button
                    variant="outline"
                    className="border-green-500 text-green-400 hover:bg-green-500/10 gap-2"
                    onClick={() => {
                      // Reset to calculated values
                      setGearRatios([3.5, 2.5, 1.8, 1.3, 1.0, 0.85]);
                    }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
