'use client';

import { useState } from 'react';
import { 
  Calculator, 
  Layers, 
  Maximize2, 
  DollarSign, 
  HelpCircle, 
  Download,
  AlertTriangle,
  Building,
  HardHat,
  Anchor
} from 'lucide-react';

export default function EstimatorPage() {
  // Dimension inputs
  const [length, setLength] = useState(40); // ft
  const [width, setWidth] = useState(30);   // ft
  const [floors, setFloors] = useState(1);  // floors
  
  // Custom rate multipliers based on finishing quality
  const [quality, setQuality] = useState('Standard'); // Economy, Standard, Premium

  // Math variables
  const sqftPerFloor = length * width;
  const totalSqFt = sqftPerFloor * floors;

  // Material constant multipliers (per sq ft)
  const CEMENT_PER_SQFT = 0.4;  // bags
  const BRICKS_PER_SQFT = 12;   // bricks
  const STEEL_PER_SQFT = 3.5;   // kg
  const SAND_PER_SQFT = 1.2;     // cu ft

  // Quality multiplier rates (cost per sq ft)
  const QUALITY_RATES = {
    'Economy': 18,
    'Standard': 28,
    'Premium': 45
  };

  // Outputs
  const estimatedCement = Math.round(totalSqFt * CEMENT_PER_SQFT);
  const estimatedBricks = Math.round(totalSqFt * BRICKS_PER_SQFT);
  const estimatedSteel = Math.round(totalSqFt * STEEL_PER_SQFT);
  const estimatedSand = Math.round(totalSqFt * SAND_PER_SQFT);
  const approximateCost = totalSqFt * QUALITY_RATES[quality];

  // Helper to handle print/export mock
  const handleExport = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Material & Cost Estimator</h1>
        <p className="text-xs text-slate-555">Compute resource requirements using structural dimensions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Inputs Panel (5 spans) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-2">
            <Building className="h-4.5 w-4.5 text-amber-500" />
            Structural Dimensions
          </h3>

          {/* Length Input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-350 flex items-center gap-1.5">
                <Maximize2 className="h-4 w-4 text-slate-500 rotate-90" />
                Length (ft)
              </span>
              <input 
                type="number" 
                value={length}
                onChange={(e) => setLength(Math.max(1, Number(e.target.value)))}
                className="w-16 bg-slate-950 border border-slate-805 text-right font-bold text-white text-xs py-1 px-2 rounded focus:outline-none focus:border-amber-500"
              />
            </div>
            <input 
              type="range" 
              min="10" 
              max="200" 
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-medium">
              <span>10 ft</span>
              <span>100 ft</span>
              <span>200 ft</span>
            </div>
          </div>

          {/* Width Input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-350 flex items-center gap-1.5">
                <Maximize2 className="h-4 w-4 text-slate-500" />
                Width (ft)
              </span>
              <input 
                type="number" 
                value={width}
                onChange={(e) => setWidth(Math.max(1, Number(e.target.value)))}
                className="w-16 bg-slate-950 border border-slate-805 text-right font-bold text-white text-xs py-1 px-2 rounded focus:outline-none focus:border-amber-500"
              />
            </div>
            <input 
              type="range" 
              min="10" 
              max="200" 
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-medium">
              <span>10 ft</span>
              <span>100 ft</span>
              <span>200 ft</span>
            </div>
          </div>

          {/* Number of Floors */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-350 flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-slate-500" />
                Number of Floors
              </span>
              <input 
                type="number" 
                value={floors}
                onChange={(e) => setFloors(Math.max(1, Number(e.target.value)))}
                className="w-16 bg-slate-950 border border-slate-805 text-right font-bold text-white text-xs py-1 px-2 rounded focus:outline-none focus:border-amber-500"
              />
            </div>
            <input 
              type="range" 
              min="1" 
              max="15" 
              value={floors}
              onChange={(e) => setFloors(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-medium">
              <span>1 Floor</span>
              <span>8 Floors</span>
              <span>15 Floors</span>
            </div>
          </div>

          {/* Material Quality Selection */}
          <div className="pt-4 border-t border-slate-850 space-y-3">
            <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide flex items-center gap-1.5">
              Finishing Grade Quality
              <HelpCircle className="h-3.5 w-3.5 text-slate-650" title="Adjusts approximate cost per sqft" />
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {['Economy', 'Standard', 'Premium'].map((grade) => (
                <button
                  key={grade}
                  type="button"
                  onClick={() => setQuality(grade)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    quality === grade
                      ? 'bg-amber-500 border-amber-500 text-slate-950'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {grade}
                </button>
              ))}
            </div>
          </div>

          {/* Area overview summary */}
          <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-400">
              <span>Sq. Footage per Floor:</span>
              <span className="text-white">{sqftPerFloor.toLocaleString()} sq. ft</span>
            </div>
            <div className="flex justify-between text-xs font-semibold text-slate-400">
              <span>Total Built-up Area:</span>
              <span className="text-amber-500 font-bold">{totalSqFt.toLocaleString()} sq. ft</span>
            </div>
          </div>
        </div>

        {/* Right Outputs Panel (7 spans) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Estimated Material Output Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Estimated Materials Breakdown</h3>
                <p className="text-xs text-slate-550">Algorithmic estimation for concrete structures</p>
              </div>
              <button 
                onClick={handleExport}
                className="p-2 bg-slate-950 border border-slate-855 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
                title="Print Estimate Sheet"
              >
                <Download className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Cement */}
              <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Cement</p>
                  <p className="text-lg font-extrabold text-white">{estimatedCement.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-550">Bags (50kg each)</p>
                </div>
                <div className="h-10 w-10 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-center font-bold text-xs text-amber-500">
                  C
                </div>
              </div>

              {/* Bricks */}
              <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Clay Bricks</p>
                  <p className="text-lg font-extrabold text-white">{estimatedBricks.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-550">Standard blocks</p>
                </div>
                <div className="h-10 w-10 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-center font-bold text-xs text-amber-500">
                  B
                </div>
              </div>

              {/* Steel */}
              <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Steel reinforcement</p>
                  <p className="text-lg font-extrabold text-white">{estimatedSteel.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-550">Kilograms (rebar)</p>
                </div>
                <div className="h-10 w-10 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-center font-bold text-xs text-amber-500">
                  S
                </div>
              </div>

              {/* Sand */}
              <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Sand / Coarse Aggregate</p>
                  <p className="text-lg font-extrabold text-white">{estimatedSand.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-550">Cubic Feet (Cu Ft)</p>
                </div>
                <div className="h-10 w-10 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-center font-bold text-xs text-amber-500">
                  A
                </div>
              </div>
            </div>

            {/* Calculations disclaimer */}
            <div className="mt-6 p-3 bg-amber-950/20 border border-amber-900/30 rounded-xl flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Estimates are derived from typical residential construction constants: Cement (0.4 bags/sqft), Bricks (12/sqft), Steel (3.5kg/sqft), and Sand (1.2cuft/sqft). Actual parameters depend on soil surveys, structural calculations, and seismic requirements.
              </p>
            </div>
          </div>

          {/* Budget & Quality Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">Budget Estimation</span>
              <h3 className="text-lg font-extrabold text-white">Approximate Build Cost</h3>
              <p className="text-xs text-slate-400">
                Calculated at <strong className="text-slate-200">${QUALITY_RATES[quality]}/sq. ft</strong> for {quality} finishes
              </p>
            </div>

            <div className="p-4.5 bg-slate-950/60 border border-slate-850 rounded-2xl flex items-center gap-3">
              <div className="p-2.5 bg-emerald-950/50 text-emerald-450 border border-emerald-900/40 rounded-xl">
                <DollarSign className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Project Cost Limit</p>
                <p className="text-2xl font-black text-white">${approximateCost.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
