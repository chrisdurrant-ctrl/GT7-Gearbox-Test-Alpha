import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Loader2, Zap, Gauge, Download, RotateCcw } from 'lucide-react';
import {
  Car,
  Track,
  TransmissionTune,
  loadCars,
  loadTracks,
  generateTransmissionTune,
} from '@/lib/tuningCalculator';

/**
 * GT7 Transmission Tuner - Main Dashboard
 * Design: High-Performance Racing Dashboard with neon accents
 * Dark theme with electric green, cyan, and amber accents
 */
export default function Home() {
  const [cars, setCars] = useState<Car[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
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
      {/* Header with Hero Background */}
      <header className="border-b border-border/30 bg-gradient-to-r from-card via-card to-secondary/20 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-6">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-8 h-8 text-primary drop-shadow-lg" />
            <h1 className="text-4xl font-bold text-primary drop-shadow-lg">GT7 Transmission Tuner</h1>
          </div>
          <p className="text-muted-foreground">Fine-tune transmission settings for optimal performance on any track</p>
        </div>
      </header>

      <main className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel: Selection */}
          <div className="lg:col-span-1 space-y-6">
            {/* Vehicle Selection */}
            <Card className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm hover:border-primary/40 transition-colors">
              <h2 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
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
                <SelectTrigger className="bg-input border-border/50 text-foreground">
                  <SelectValue placeholder="Select a vehicle" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {cars.slice(0, 100).map((car) => (
                    <SelectItem key={car.id} value={car.id.toString()}>
                      {car.shortName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedCar && (
                <div className="mt-4 p-3 bg-secondary/30 rounded-lg border border-primary/30">
                  <p className="text-xs text-muted-foreground">Selected:</p>
                  <p className="text-lg font-semibold text-primary">{selectedCar.shortName}</p>
                </div>
              )}
            </Card>

            {/* Track Selection */}
            <Card className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm hover:border-primary/40 transition-colors">
              <h2 className="text-xl font-bold text-primary mb-4">Track</h2>
              <Select
                value={selectedTrack?.id.toString() || ''}
                onValueChange={(id) => {
                  const track = tracks.find(t => t.id === parseInt(id));
                  setSelectedTrack(track || null);
                }}
              >
                <SelectTrigger className="bg-input border-border/50 text-foreground">
                  <SelectValue placeholder="Select a track" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {tracks.map((track) => (
                    <SelectItem key={track.id} value={track.id.toString()}>
                      {track.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedTrack && (
                <div className="mt-4 space-y-2 p-3 bg-secondary/30 rounded-lg border border-primary/30">
                  <div>
                    <p className="text-xs text-muted-foreground">Track:</p>
                    <p className="text-lg font-semibold text-primary">{selectedTrack.name}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Longest Straight</p>
                      <p className="text-primary font-semibold">{selectedTrack.longestStraight}m</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Corners</p>
                      <p className="text-primary font-semibold">{selectedTrack.numCorners}</p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Right Panel: Tuning Display */}
          <div className="lg:col-span-2 space-y-6">
            {tune && (
              <>
                {/* Overview Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4 border-primary/30 bg-gradient-to-br from-card to-secondary/20 backdrop-blur-sm hover:border-primary/50 transition-colors">
                    <p className="text-sm text-muted-foreground mb-1">Top Speed</p>
                    <p className="text-4xl font-bold text-primary drop-shadow-lg">{tune.topSpeed}</p>
                    <p className="text-xs text-muted-foreground mt-1">km/h</p>
                  </Card>
                  <Card className="p-4 border-primary/30 bg-gradient-to-br from-card to-secondary/20 backdrop-blur-sm hover:border-primary/50 transition-colors">
                    <p className="text-sm text-muted-foreground mb-1">Final Gear</p>
                    <p className="text-4xl font-bold text-primary drop-shadow-lg">{tune.finalGear}</p>
                    <p className="text-xs text-muted-foreground mt-1">Ratio</p>
                  </Card>
                </div>

                {/* Gear Ratios */}
                <Card className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm">
                  <h3 className="text-lg font-bold text-primary mb-4">Gear Ratios</h3>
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

                {/* Notes */}
                <Card className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm">
                  <h3 className="text-lg font-bold text-primary mb-3">Tuning Notes</h3>
                  <p className="text-foreground leading-relaxed text-sm">{tune.notes}</p>
                </Card>

                {/* Actions */}
                <div className="flex gap-3">
                  <Button
                    className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2"
                    onClick={handleExportTune}
                  >
                    <Download className="w-4 h-4" />
                    Export Tune
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 border-primary/30 text-primary hover:bg-primary/10 gap-2"
                    onClick={() => {
                      setAdjustedRatios(tune.gearRatios);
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

        {/* Footer Info */}
        <div className="mt-12 pt-8 border-t border-border/30">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <h4 className="text-primary font-bold mb-2">How It Works</h4>
              <p className="text-sm text-muted-foreground">Select a vehicle and track to generate an optimized transmission tune based on track characteristics and performance data.</p>
            </div>
            <div className="text-center">
              <h4 className="text-primary font-bold mb-2">Tuning Logic</h4>
              <p className="text-sm text-muted-foreground">Our algorithm uses the Flux89 community tuning methodology, optimizing top speed, final gear, and individual ratios for each track.</p>
            </div>
            <div className="text-center">
              <h4 className="text-primary font-bold mb-2">Data Source</h4>
              <p className="text-sm text-muted-foreground">Vehicle and track data sourced from the official GT7 database, ensuring accuracy and completeness.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
