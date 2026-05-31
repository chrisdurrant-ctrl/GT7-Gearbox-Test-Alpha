import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Loader2, Zap, Gauge, Download, RotateCcw, Wand2, Cpu } from 'lucide-react';
import {
  Car,
  Track,
  TransmissionTune,
  loadCars,
  loadTracks,
  generateTransmissionTune,
  groupTracksByBase,
} from '@/lib/tuningCalculator';

/**
 * GT7 Transmission Tuner - Professional Dashboard
 * Design: Racing telemetry dashboard with neon accents
 * Features: Vehicle specs, track variants, auto-tune, gear visualization
 */
export default function Home() {
  const [cars, setCars] = useState<Car[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [groupedTracks, setGroupedTracks] = useState<Record<string, Track[]>>({});
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [tune, setTune] = useState<TransmissionTune | null>(null);
  const [loading, setLoading] = useState(true);
  const [adjustedRatios, setAdjustedRatios] = useState<number[]>([]);

  // Load data on mount
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [loadedCars, loadedTracks] = await Promise.all([loadCars(), loadTracks()]);
      setCars(loadedCars);
      setTracks(loadedTracks);
      
      const grouped = groupTracksByBase(loadedTracks);
      setGroupedTracks(grouped);
      
      // Set defaults
      if (loadedCars.length > 0) setSelectedCar(loadedCars[0]);
      if (loadedTracks.length > 0) {
        const defaultTrack = loadedTracks.find(t => t.name === 'Suzuka Circuit') || loadedTracks[0];
        setSelectedTrack(defaultTrack);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  // Generate tune when car or track changes
  useEffect(() => {
    if (selectedTrack) {
      const newTune = generateTransmissionTune(selectedTrack, selectedCar?.id);
      setTune(newTune);
      setAdjustedRatios(newTune.gearRatios);
    }
  }, [selectedCar, selectedTrack]);

  const handleExportTune = () => {
    if (!tune || !selectedCar || !selectedTrack) return;
    
    const tuneData = {
      car: selectedCar.shortName,
      make: selectedCar.make || 'Unknown',
      model: selectedCar.model || 'Unknown',
      track: selectedTrack.name,
      topSpeed: tune.topSpeed,
      finalGear: tune.finalGear,
      gearRatios: adjustedRatios,
      timestamp: new Date().toISOString(),
    };
    
    const json = JSON.stringify(tuneData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gt7-tune-${selectedCar.shortName.replace(/\s+/g, '-')}-${selectedTrack.name.replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAutoTune = () => {
    if (tune) {
      setAdjustedRatios(tune.gearRatios);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-foreground text-lg">Loading GT7 vehicle and track data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border/30 bg-gradient-to-r from-card via-card to-secondary/20 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-6">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-8 h-8 text-primary drop-shadow-lg" />
            <h1 className="text-4xl font-bold text-primary drop-shadow-lg">GT7 Transmission Tuner</h1>
          </div>
          <p className="text-muted-foreground">Professional transmission optimization for Gran Turismo 7</p>
        </div>
      </header>

      <main className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Panel: Selection & Vehicle Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Vehicle Selection */}
            <Card className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm hover:border-primary/40 transition-colors">
              <h2 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
                <Gauge className="w-5 h-5" />
                Vehicle
              </h2>
              <Select
                value={selectedCar?.id.toString() || ''}
                onValueChange={(id) => {
                  const car = cars.find(c => c.id === parseInt(id));
                  setSelectedCar(car || null);
                }}
              >
                <SelectTrigger className="bg-input border-border/50 text-foreground mb-4">
                  <SelectValue placeholder="Select a vehicle" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border max-h-60">
                  {cars.slice(0, 150).map((car) => (
                    <SelectItem key={car.id} value={car.id.toString()}>
                      {car.make && car.model ? `${car.make} ${car.model}` : car.shortName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedCar && (
                <div className="space-y-3 p-4 bg-secondary/30 rounded-lg border border-primary/30">
                  <div>
                    <p className="text-xs text-muted-foreground">Make & Model</p>
                    <p className="text-sm font-semibold text-primary">
                      {selectedCar.make && selectedCar.model
                        ? `${selectedCar.make} ${selectedCar.model}`
                        : selectedCar.shortName}
                    </p>
                  </div>
                  {selectedCar.weight && (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-muted-foreground">Weight</p>
                        <p className="font-semibold text-primary">{selectedCar.weight} kg</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">BHP</p>
                        <p className="font-semibold text-primary">{selectedCar.bhp} hp</p>
                      </div>
                    </div>
                  )}
                  {selectedCar.driveType && (
                    <div>
                      <p className="text-xs text-muted-foreground">Drive Type</p>
                      <div className="flex gap-2 mt-1">
                        <span className="px-2 py-1 bg-primary/20 text-primary text-xs font-bold rounded">
                          {selectedCar.driveType}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* Track Selection */}
            <Card className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm hover:border-primary/40 transition-colors">
              <h2 className="text-lg font-bold text-primary mb-4">Track</h2>
              <Select
                value={selectedTrack?.id.toString() || ''}
                onValueChange={(id) => {
                  const track = tracks.find(t => t.id === parseInt(id));
                  setSelectedTrack(track || null);
                }}
              >
                <SelectTrigger className="bg-input border-border/50 text-foreground mb-4">
                  <SelectValue placeholder="Select a track" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border max-h-60">
                  {Object.entries(groupedTracks).map(([baseName, baseTracks]) => (
                    <div key={baseName}>
                      <div className="px-2 py-1.5 text-xs font-bold text-primary bg-secondary/30 sticky top-0">
                        {baseName}
                      </div>
                      {baseTracks.map((track) => (
                        <SelectItem key={track.id} value={track.id.toString()}>
                          {track.variant ? `${track.variant}${track.isReverse ? ' (R)' : ''}` : track.name}
                        </SelectItem>
                      ))}
                    </div>
                  ))}
                </SelectContent>
              </Select>

              {selectedTrack && (
                <div className="space-y-2 p-4 bg-secondary/30 rounded-lg border border-primary/30">
                  <div>
                    <p className="text-xs text-muted-foreground">Track</p>
                    <p className="text-sm font-semibold text-primary">{selectedTrack.name}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Longest Straight</p>
                      <p className="font-semibold text-primary">{selectedTrack.longestStraight}m</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Corners</p>
                      <p className="font-semibold text-primary">{selectedTrack.numCorners}</p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Right Panel: Tuning Display */}
          <div className="lg:col-span-3 space-y-6">
            {tune && (
              <>
                {/* Overview Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="p-4 border-primary/30 bg-gradient-to-br from-card to-secondary/20 backdrop-blur-sm hover:border-primary/50 transition-colors">
                    <p className="text-xs text-muted-foreground mb-1">Top Speed</p>
                    <p className="text-3xl font-bold text-primary drop-shadow-lg">{tune.topSpeed}</p>
                    <p className="text-xs text-muted-foreground mt-1">km/h</p>
                  </Card>
                  <Card className="p-4 border-primary/30 bg-gradient-to-br from-card to-secondary/20 backdrop-blur-sm hover:border-primary/50 transition-colors">
                    <p className="text-xs text-muted-foreground mb-1">Final Gear</p>
                    <p className="text-3xl font-bold text-primary drop-shadow-lg">{tune.finalGear}</p>
                    <p className="text-xs text-muted-foreground mt-1">Ratio</p>
                  </Card>
                  {selectedCar?.bhp && (
                    <Card className="p-4 border-primary/30 bg-gradient-to-br from-card to-secondary/20 backdrop-blur-sm hover:border-primary/50 transition-colors">
                      <p className="text-xs text-muted-foreground mb-1">Power</p>
                      <p className="text-3xl font-bold text-primary drop-shadow-lg">{selectedCar.bhp}</p>
                      <p className="text-xs text-muted-foreground mt-1">BHP</p>
                    </Card>
                  )}
                  {selectedCar?.weight && (
                    <Card className="p-4 border-primary/30 bg-gradient-to-br from-card to-secondary/20 backdrop-blur-sm hover:border-primary/50 transition-colors">
                      <p className="text-xs text-muted-foreground mb-1">Weight</p>
                      <p className="text-3xl font-bold text-primary drop-shadow-lg">{selectedCar.weight}</p>
                      <p className="text-xs text-muted-foreground mt-1">kg</p>
                    </Card>
                  )}
                </div>

                {/* Gear Ratios */}
                <Card className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm">
                  <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
                    <Cpu className="w-5 h-5" />
                    Gear Ratios
                  </h3>
                  <div className="space-y-5">
                    {adjustedRatios.map((ratio, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-semibold text-foreground">
                            Gear {index + 1}
                          </label>
                          <span className="text-lg font-bold text-primary">{ratio.toFixed(2)}</span>
                        </div>
                        <Slider
                          value={[ratio]}
                          onValueChange={(value) => {
                            const newRatios = [...adjustedRatios];
                            newRatios[index] = value[0];
                            setAdjustedRatios(newRatios);
                          }}
                          min={1}
                          max={5}
                          step={0.05}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>1.0</span>
                          <span>5.0</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Tuning Notes */}
                <Card className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm">
                  <h3 className="text-lg font-bold text-primary mb-3">Tuning Notes</h3>
                  <p className="text-foreground leading-relaxed text-sm">{tune.notes}</p>
                </Card>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Button
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 col-span-2 md:col-span-1"
                    onClick={handleAutoTune}
                  >
                    <Wand2 className="w-4 h-4" />
                    Auto-Tune
                  </Button>
                  <Button
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 col-span-2 md:col-span-1"
                    onClick={handleExportTune}
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </Button>
                  <Button
                    variant="outline"
                    className="border-primary/30 text-primary hover:bg-primary/10 gap-2 col-span-2 md:col-span-2"
                    onClick={() => {
                      setAdjustedRatios(tune.gearRatios);
                    }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset to Defaults
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 pt-8 border-t border-border/30">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <h4 className="text-primary font-bold mb-2">How It Works</h4>
              <p className="text-sm text-muted-foreground">Select a vehicle and track to generate an optimized transmission tune based on track characteristics and vehicle specifications.</p>
            </div>
            <div className="text-center">
              <h4 className="text-primary font-bold mb-2">Auto-Tune Algorithm</h4>
              <p className="text-sm text-muted-foreground">Our algorithm uses the Flux89 community tuning methodology, optimizing top speed, final gear, and individual ratios for each track.</p>
            </div>
            <div className="text-center">
              <h4 className="text-primary font-bold mb-2">Data Source</h4>
              <p className="text-sm text-muted-foreground">Vehicle and track data sourced from the official GT7 database with comprehensive specifications and track variants.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
