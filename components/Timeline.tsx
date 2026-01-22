
import React from 'react';
import { Plus, Play, Pause, Copy, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { Frame } from '../types';

interface TimelineProps {
  frames: Frame[];
  currentIndex: number;
  setCurrentIndex: (index: number) => void;
  onAddFrame: () => void;
  onDeleteFrame: (index: number) => void;
  onDuplicateFrame: (index: number) => void;
  onMoveFrame: (index: number, direction: 'left' | 'right') => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

const Timeline: React.FC<TimelineProps> = ({
  frames, currentIndex, setCurrentIndex, onAddFrame, onDeleteFrame, onDuplicateFrame, onMoveFrame, isPlaying, onTogglePlay
}) => {
  return (
    <div className="h-28 bg-zinc-950 border-t border-white/5 flex items-center px-8 gap-8 w-full z-50">
      
      {/* Playback Controls */}
      <div className="flex items-center">
        <button 
          onClick={onTogglePlay}
          className={`w-14 h-14 rounded-2xl transition-all duration-300 flex items-center justify-center active:scale-95 ${isPlaying ? 'bg-zinc-900 text-indigo-400 border border-white/5 shadow-inner' : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20'}`}
        >
          {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
        </button>
      </div>

      {/* Frame Strip */}
      <div className="h-full py-2 flex-1 overflow-x-auto overflow-y-hidden flex items-center gap-4 custom-scrollbar">
        {frames.map((frame, index) => (
          <div key={frame.id} className="relative flex-shrink-0 group flex flex-col items-center py-2">
            <div
              onClick={() => setCurrentIndex(index)}
              className={`w-28 h-16 rounded-xl border-2 transition-all duration-300 cursor-pointer overflow-hidden bg-white relative ${index === currentIndex ? 'border-indigo-500 scale-105 shadow-2xl z-10 ring-4 ring-indigo-500/10' : 'border-white/10 hover:border-white/20'}`}
            >
              <div className="absolute top-1.5 left-2 px-1.5 py-0.5 bg-black/40 backdrop-blur-md rounded text-[8px] font-black text-white/90 z-10 pointer-events-none uppercase tracking-tighter">
                #{index + 1}
              </div>
              {Object.values(frame.layers).some(l => l) ? (
                <img src={Object.values(frame.layers).find(l => l)} className="w-full h-full object-contain" alt={`Frame ${index + 1}`} />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-300 bg-[#f8fafc]" />
              )}
            </div>
            
            {/* Action Bar (Refined Overlay) */}
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 flex gap-0.5 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:-translate-y-4 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto bg-zinc-900/90 backdrop-blur-xl rounded-full p-1 border border-white/10 shadow-2xl z-50">
              <button onClick={() => onMoveFrame(index, 'left')} disabled={index === 0} className="p-1.5 text-zinc-500 hover:text-white disabled:opacity-20"><ArrowLeft size={10} /></button>
              <button onClick={() => onDuplicateFrame(index)} className="p-1.5 text-zinc-500 hover:text-indigo-400"><Copy size={10} /></button>
              <button onClick={() => onDeleteFrame(index)} className="p-1.5 text-zinc-500 hover:text-red-400"><Trash2 size={10} /></button>
              <button onClick={() => onMoveFrame(index, 'right')} disabled={index === frames.length - 1} className="p-1.5 text-zinc-500 hover:text-white disabled:opacity-20"><ArrowRight size={10} /></button>
            </div>
          </div>
        ))}

        <button
          onClick={onAddFrame}
          className="w-20 h-16 rounded-xl border-2 border-dashed border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all flex flex-col items-center justify-center gap-1.5 text-zinc-600 hover:text-indigo-400 flex-shrink-0"
        >
          <Plus size={18} />
          <span className="text-[9px] font-black uppercase tracking-widest">New</span>
        </button>
      </div>

      {/* Info Stats */}
      <div className="flex flex-col items-end gap-1 text-zinc-600 font-mono text-[10px] pr-2 min-w-[100px]">
         <div className="flex items-center gap-1.5">
            <span className="text-zinc-100 font-bold">{currentIndex + 1}</span>
            <span className="opacity-20">/</span>
            <span className="opacity-50">{frames.length} FRAMES</span>
         </div>
         <div className="px-2 py-0.5 bg-white/5 rounded text-[8px] font-black text-indigo-400/80">12.0 FPS</div>
      </div>
    </div>
  );
};

export default Timeline;
