
import React, { useRef } from 'react';
import { 
  Pencil, 
  Eraser, 
  Square, 
  Trash2, 
  Sparkles,
  Download
} from 'lucide-react';
import { ToolType } from '../types';

interface ToolbarProps {
  tool: ToolType;
  setTool: (tool: ToolType) => void;
  color: string;
  setColor: (color: string) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onAddFrame: () => void;
  onClearFrame: () => void;
  onGeminiAssist: () => void;
  onExport: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  tool, setTool, color, setColor, brushSize, setBrushSize, 
  onClearFrame, onGeminiAssist, onExport
}) => {
  const colors = ['#000000', '#ef4444', '#22c55e', '#3b82f6', '#eab308', '#ec4899', '#06b6d4', '#ffffff'];
  const colorInputRef = useRef<HTMLInputElement>(null);

  const handleColorWheelClick = () => {
    colorInputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-6 p-4 bg-zinc-950/40 backdrop-blur-2xl border-r border-white/5 h-full w-20 items-center z-50">
      
      {/* Tool Group */}
      <div className="flex flex-col gap-1.5 p-1 bg-white/5 rounded-2xl">
        <ToolButton 
          active={tool === ToolType.BRUSH} 
          onClick={() => setTool(ToolType.BRUSH)} 
          icon={<Pencil size={18} />} 
          label="Brush" 
        />
        <ToolButton 
          active={tool === ToolType.ERASER} 
          onClick={() => setTool(ToolType.ERASER)} 
          icon={<Eraser size={18} />} 
          label="Eraser" 
        />
        <ToolButton 
          active={tool === ToolType.FILL} 
          onClick={() => setTool(ToolType.FILL)} 
          icon={<Square size={18} />} 
          label="Fill" 
        />
      </div>

      {/* Brush Size Slider (Sleek Vertical) */}
      <div className="flex flex-col gap-3 items-center flex-1 py-4">
        <div className="relative h-full w-1.5 bg-white/5 rounded-full overflow-hidden group">
          <input 
            type="range" 
            min="1" 
            max="100" 
            value={brushSize} 
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            style={{ writingMode: 'bt-lr', appearance: 'slider-vertical' } as any}
          />
          <div 
            className="absolute bottom-0 left-0 w-full bg-indigo-500 transition-all duration-100"
            style={{ height: `${brushSize}%` }}
          />
        </div>
        <span className="text-[10px] font-mono text-zinc-600 font-bold">{brushSize}</span>
      </div>

      {/* Color Palette & Color Wheel */}
      <div className="flex flex-col items-center gap-3">
        <div className="grid grid-cols-2 gap-2 p-2 bg-white/5 rounded-2xl">
          {colors.map(c => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-4 h-4 rounded-full transition-all duration-200 border-2 ${color.toLowerCase() === c.toLowerCase() ? 'border-indigo-400 scale-125 shadow-lg shadow-indigo-500/30' : 'border-transparent hover:scale-110'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        {/* Color Wheel Custom Action */}
        <div className="relative group">
          <button
            onClick={handleColorWheelClick}
            className={`w-10 h-10 rounded-full border-2 transition-all duration-300 shadow-lg flex items-center justify-center overflow-hidden
              ${!colors.includes(color) ? 'border-indigo-400 scale-110 shadow-indigo-500/20' : 'border-white/10 hover:border-white/20 hover:scale-110'}`}
            style={{ 
              background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)',
            }}
          >
            {/* Inner circle showing current custom color if not in presets */}
            {!colors.includes(color) && (
              <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: color }} />
            )}
          </button>
          
          <input 
            ref={colorInputRef}
            type="color" 
            value={color} 
            onChange={(e) => setColor(e.target.value)}
            className="sr-only"
          />
          
          <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-zinc-900 border border-white/10 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all pointer-events-none whitespace-nowrap z-[100] shadow-2xl">
            Color Wheel
          </div>
        </div>
      </div>

      {/* Actions Group */}
      <div className="flex flex-col gap-2 mt-auto border-t border-white/5 pt-6">
        <ToolButton 
          active={false}
          onClick={onGeminiAssist}
          icon={<Sparkles size={18} className="text-indigo-400" />}
          label="AI Magic"
        />
        <ToolButton 
          active={false}
          onClick={onExport}
          icon={<Download size={18} className="text-zinc-400" />}
          label="Export"
        />
        <ToolButton 
          active={false} 
          onClick={onClearFrame} 
          icon={<Trash2 size={18} className="text-zinc-600 hover:text-red-400" />} 
          label="Clear" 
        />
      </div>
    </div>
  );
};

const ToolButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button
    onClick={onClick}
    title={label}
    className={`p-3 rounded-xl transition-all duration-300 group relative flex items-center justify-center ${active ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
  >
    {icon}
    <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-zinc-900 border border-white/10 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all pointer-events-none whitespace-nowrap z-[100] shadow-2xl">
      {label}
    </div>
  </button>
);

export default Toolbar;
