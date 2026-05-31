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

interface TransmissionTune {
  gearRatios: number[];
  finalDrive: number;
  topSpeed: number;
}

export default function Home() {
  const [cars, setCars] = useState<GT7Car[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedCar, setSelectedCar] = useState<GT7Car | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string>('');
  const [selectedLayout, setSelectedLayout] = useState<string>('');
  const [tune, setTune] = useState<TransmissionTune | null>(null);
  const [gearRatios, setGearRatios] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // Load data
  useEffect(() => {
    async function loadData() {
      try {
        // Load cars
        const carsModule = await import('@/data/cars.ts');
        const carsList = carsModule.GT7_CARS || [];
        setCars(carsList);
        if (carsList.length > 0) setSelectedCar(carsList[0]);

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
        // Fallback data
        setCars([]);
        setTracks([]);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  // Calculate transmission tune
  const calculateTune = (car: GT7Car | null, track: string, layout: string) => {
    if (!car || !track || !layout) return null;

    const power = car.power_bhp || 200;
    const weight = car.weight_kg || 1200;
    const powerToWeight = power / weight;

    // Base ratios for 6-speed transmission
    const baseRatios = [3.5, 2.5, 1.8, 1.3, 1.0, 0.85];
    
    // Adjust based on power-to-weight ratio
    const scaleFactor = Math.max(0.8, Math.min(1.2, powerToWeight / 0.15));
    const adjustedRatios = baseRatios.map(r => Math.round((r * scaleFactor) * 100) / 100);
    
    // Calculate final drive
    const finalDrive = Math.round((3.5 * (1 / scaleFactor)) * 100) / 100;
    
    // Estimate top speed (simplified)
    const topSpeed = Math.min(320, 200 + power / 10);

    return {
      gearRatios: adjustedRatios,
      finalDrive,
      topSpeed: Math.round(topSpeed),
    };
  };

  // Update tune when car or track changes
  useEffect(() => {
    if (selectedCar && selectedTrack && selectedLayout) {
      const newTune = calculateTune(selectedCar, selectedTrack, selectedLayout);
      if (newTune) {
        setTune(newTune);
        setGearRatios(newTune.gearRatios);
      }
    }
  }, [selectedCar, selectedTrack, selectedLayout]);

  const trackOptions = useMemo(() => {
    return tracks.find(t => t.name === selectedTrack)?.layouts || [];
  }, [selectedTrack, tracks]);

  const handleAutoTune = () => {
    if (tune) {
      setGearRatios(tune.gearRatios);
    }
  };

  const handleExport = () => {
    if (!selectedCar || !tune) return;
    
    const data = {
      vehicle: `${selectedCar.manufacturer} ${selectedCar.model}`,
      power: selectedCar.power_bhp,
      weight: selectedCar.weight_kg,
      drivetrain: selectedCar.drivetrain,
      track: `${selectedTrack} - ${selectedLayout}`,
      gearRatios,
      finalDrive: tune.finalDrive,
      topSpeed: tune.topSpeed,
      timestamp: new Date().toISOString(),
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gt7-tune-${selectedCar.model.replace(/\s+/g, '-')}.json`;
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
              <Select
                value={selectedCar ? cars.indexOf(selectedCar).toString() : ''}
                onValueChange={(idx) => setSelectedCar(cars[parseInt(idx)])}
              >
                <SelectTrigger className="bg-slate-700 border-green-500/50 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-green-500/50">
                  {cars.slice(0, 200).map((car, idx) => (
                    <SelectItem key={idx} value={idx.toString()}>
                      {car.manufacturer} {car.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedCar && (
                <div className="mt-4 p-4 bg-slate-700/50 rounded border border-green-500/20">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-green-300/70">Power</p>
                      <p className="text-green-400 font-bold">{selectedCar.power_bhp} BHP</p>
                    </div>
                    <div>
                      <p className="text-green-300/70">Weight</p>
                      <p className="text-green-400 font-bold">{selectedCar.weight_kg} kg</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-green-300/70">Drivetrain</p>
                      <p className="text-green-400 font-bold">{selectedCar.drivetrain}</p>
                    </div>
                  </div>
                </div>
              )}
            </Card>

            {/* Track Selection */}
            <Card className="bg-slate-800 border-green-500/30 p-6">
              <h2 className="text-lg font-bold text-green-400 mb-4">TRACK</h2>
              <Select value={selectedTrack} onValueChange={setSelectedTrack}>
                <SelectTrigger className="bg-slate-700 border-green-500/50 text-white mb-3">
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

              <Select value={selectedLayout} onValueChange={setSelectedLayout}>
                <SelectTrigger className="bg-slate-700 border-green-500/50 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-green-500/50">
                  {trackOptions.map((layout) => (
                    <SelectItem key={layout} value={layout}>
                      {layout}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Card>
          </div>

          {/* Right Panel: Tuning Display */}
          <div className="lg:col-span-3 space-y-6">
            {tune && (
              <>
                {/* Overview Cards */}
                <div className="grid grid-cols-3 gap-4">
                  <Card className="bg-slate-800 border-green-500/30 p-4">
                    <p className="text-green-300/70 text-sm">Top Speed</p>
                    <p className="text-3xl font-bold text-green-400">{tune.topSpeed}</p>
                    <p className="text-green-300/70 text-xs">km/h</p>
                  </Card>
                  <Card className="bg-slate-800 border-green-500/30 p-4">
                    <p className="text-green-300/70 text-sm">Final Drive</p>
                    <p className="text-3xl font-bold text-green-400">{tune.finalDrive}</p>
                  </Card>
                  <Card className="bg-slate-800 border-green-500/30 p-4">
                    <p className="text-green-300/70 text-sm">PP Rating</p>
                    <p className="text-3xl font-bold text-green-400">{selectedCar?.pp.toFixed(1)}</p>
                  </Card>
                </div>

                {/* Gear Ratios */}
                <Card className="bg-slate-800 border-green-500/30 p-6">
                  <h3 className="text-lg font-bold text-green-400 mb-6">GEAR RATIOS</h3>
                  <div className="space-y-5">
                    {gearRatios.map((ratio, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-green-400 font-semibold">Gear {idx + 1}</label>
                          <span className="text-green-400 font-bold text-lg">{ratio.toFixed(2)}</span>
                        </div>
                        <Slider
                          value={[ratio]}
                          onValueChange={(value) => {
                            const newRatios = [...gearRatios];
                            newRatios[idx] = value[0];
                            setGearRatios(newRatios);
                          }}
                          min={0.5}
                          max={5}
                          step={0.05}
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
                    onClick={handleAutoTune}
                  >
                    <Wand2 className="w-4 h-4" />
                    Auto-Tune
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
                    onClick={() => setGearRatios(tune.gearRatios)}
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
