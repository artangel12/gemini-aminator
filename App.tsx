
import React, { useState, useEffect, useRef } from 'react';
import { ToolType, Frame, LayerData, AnimationProject } from './types';
import DrawingCanvas from './components/DrawingCanvas';
import Toolbar from './components/Toolbar';
import Timeline from './components/Timeline';
import { generateNextFrameSuggestion, generateImageFromDescription } from './services/geminiService';
import { 
  Sparkles, X, Wand2, Plus, Eye, EyeOff, Trash2, Palette, 
  ChevronDown, ChevronUp, Layers as LayersIcon,
  Settings2
} from 'lucide-react';

const INITIAL_PROJECT: AnimationProject = {
  id: 'proj-1',
  name: 'New Animation',
  fps: 12,
  width: 800,
  height: 450,
  backgroundColor: '#ffffff',
  frames: [{ id: 'frame-1', layers: { 'layer-1': '' } }],
  layers: [{ id: 'layer-1', name: 'Background', visible: true, locked: false, opacity: 100 }]
};

const BG_PRESETS = ['#ffffff', '#f8fafc', '#e2e8f0', '#94a3b8', '#475569', '#1e293b', '#020617', '#fff7ed', '#f0fdf4', '#eff6ff'];

const App: React.FC = () => {
  const [project, setProject] = useState<AnimationProject>(INITIAL_PROJECT);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentLayerId, setCurrentLayerId] = useState('layer-1');
  const [tool, setTool] = useState<ToolType>(ToolType.BRUSH);
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(8);
  const [isPlaying, setIsPlaying] = useState(false);
  const [onionSkinning, setOnionSkinning] = useState(true);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);

  // Panel States
  const [bgPanelExpanded, setBgPanelExpanded] = useState(true);
  const [layersPanelExpanded, setLayersPanelExpanded] = useState(true);

  const playbackTimer = useRef<number | null>(null);

  useEffect(() => {
    if (isPlaying) {
      playbackTimer.current = window.setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % project.frames.length);
      }, 1000 / project.fps);
    } else {
      if (playbackTimer.current) clearInterval(playbackTimer.current);
    }
    return () => { if (playbackTimer.current) clearInterval(playbackTimer.current); };
  }, [isPlaying, project.frames.length, project.fps]);

  const handleSaveLayer = (dataUrl: string) => {
    setProject(prev => {
      const newFrames = [...prev.frames];
      newFrames[currentIndex] = {
        ...newFrames[currentIndex],
        layers: {
          ...newFrames[currentIndex].layers,
          [currentLayerId]: dataUrl
        }
      };
      return { ...prev, frames: newFrames };
    });
  };

  const addFrame = () => {
    const newFrame: Frame = { id: `frame-${Date.now()}`, layers: {} };
    setProject(prev => ({
      ...prev,
      frames: [...prev.frames.slice(0, currentIndex + 1), newFrame, ...prev.frames.slice(currentIndex + 1)]
    }));
    setCurrentIndex(currentIndex + 1);
    setIsPlaying(false);
  };

  const deleteFrame = (index: number) => {
    if (project.frames.length <= 1) return;
    setProject(prev => ({
      ...prev,
      frames: prev.frames.filter((_, i) => i !== index)
    }));
    if (currentIndex >= index && currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const duplicateFrame = (index: number) => {
    const sourceFrame = project.frames[index];
    const newFrame: Frame = { id: `frame-copy-${Date.now()}`, layers: { ...sourceFrame.layers } };
    setProject(prev => ({
      ...prev,
      frames: [...prev.frames.slice(0, index + 1), newFrame, ...prev.frames.slice(index + 1)]
    }));
    setCurrentIndex(index + 1);
  };

  const moveFrame = (index: number, direction: 'left' | 'right') => {
    const newFrames = [...project.frames];
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newFrames.length) return;
    [newFrames[index], newFrames[targetIndex]] = [newFrames[targetIndex], newFrames[index]];
    setProject(prev => ({ ...prev, frames: newFrames }));
    setCurrentIndex(targetIndex);
  };

  const addLayer = () => {
    const id = `layer-${Date.now()}`;
    const newLayer: LayerData = { id, name: `Layer ${project.layers.length + 1}`, visible: true, locked: false, opacity: 100 };
    setProject(prev => ({ ...prev, layers: [...prev.layers, newLayer] }));
    setCurrentLayerId(id);
  };

  const toggleLayerVisibility = (id: string) => {
    setProject(prev => ({
      ...prev,
      layers: prev.layers.map(l => l.id === id ? { ...l, visible: !l.visible } : l)
    }));
  };

  const deleteLayer = (id: string) => {
    if (project.layers.length <= 1) return;
    setProject(prev => ({
      ...prev,
      layers: prev.layers.filter(l => l.id !== id),
      frames: prev.frames.map(f => {
        const newLayers = { ...f.layers };
        delete newLayers[id];
        return { ...f, layers: newLayers };
      })
    }));
    if (currentLayerId === id) setCurrentLayerId(project.layers[0].id);
  };

  const handleGeminiAssist = async () => {
    if (!aiPrompt) return;
    setIsGenerating(true);
    const currentFrameData = project.frames[currentIndex].layers[currentLayerId];
    const suggestion = await generateNextFrameSuggestion(currentFrameData || '', aiPrompt);
    setAiSuggestion(suggestion);

    const generatedImg = await generateImageFromDescription(`A 2D animation layer: ${aiPrompt}. Line art style, matching the previous frame. Transparent background if possible.`, currentFrameData);
    if (generatedImg) {
      const newFrame: Frame = { id: `frame-ai-${Date.now()}`, layers: { [currentLayerId]: generatedImg } };
      setProject(prev => ({ ...prev, frames: [...prev.frames.slice(0, currentIndex + 1), newFrame, ...prev.frames.slice(currentIndex + 1)] }));
      setCurrentIndex(currentIndex + 1);
      setShowAiModal(false);
      setAiPrompt('');
    }
    setIsGenerating(false);
  };

  return (
    <div className="flex flex-col h-screen bg-[#09090b] overflow-hidden select-none text-zinc-100 selection:bg-indigo-500/30">
      {/* Header */}
      <header className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-zinc-950/40 backdrop-blur-2xl z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles size={16} className="text-white fill-current" />
          </div>
          <h1 className="font-bold tracking-tight text-base flex items-center gap-2">
            GEMINI <span className="bg-white/5 px-2 py-0.5 rounded text-[10px] font-black text-indigo-400">ANIMATOR</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setOnionSkinning(!onionSkinning)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all border ${onionSkinning ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.15)]' : 'bg-white/5 border-white/5 text-zinc-500'}`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${onionSkinning ? 'bg-indigo-400' : 'bg-zinc-600'}`} />
            Onion Skin
          </button>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-2 text-[10px] font-mono opacity-40 uppercase tracking-[0.15em]">
            {project.fps} FPS
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        <Toolbar 
          tool={tool} setTool={setTool}
          color={color} setColor={setColor}
          brushSize={brushSize} setBrushSize={setBrushSize}
          isPlaying={isPlaying} onTogglePlay={() => setIsPlaying(!isPlaying)}
          onAddFrame={addFrame}
          onClearFrame={() => handleSaveLayer('')}
          onGeminiAssist={() => setShowAiModal(true)}
          onExport={() => {
            const link = document.createElement('a');
            link.download = `frame-${currentIndex + 1}.png`;
            link.href = project.frames[currentIndex].layers[currentLayerId] || '';
            link.click();
          }}
        />

        <div className="flex-1 flex flex-col items-center justify-center p-12 bg-zinc-950 relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 blur-[120px] pointer-events-none rounded-full" />
          
          <DrawingCanvas 
            width={project.width} height={project.height}
            currentFrame={project.frames[currentIndex]}
            layers={project.layers}
            currentLayerId={currentLayerId}
            tool={tool} color={color} brushSize={brushSize}
            backgroundColor={project.backgroundColor}
            onionSkinning={onionSkinning}
            previousFrameData={currentIndex > 0 ? project.frames[currentIndex - 1].layers[currentLayerId] : undefined}
            nextFrameData={currentIndex < project.frames.length - 1 ? project.frames[currentIndex + 1].layers[currentLayerId] : undefined}
            onSaveLayer={handleSaveLayer}
          />

          {/* Side Panels Container - Arranged horizontally next to each other */}
          <div className="absolute top-6 right-6 flex flex-row-reverse items-start gap-3 z-40">
            
            {/* Layers Panel Widget */}
            <div className="bg-zinc-900/60 backdrop-blur-3xl border border-white/10 rounded-2xl flex flex-col shadow-2xl w-64 overflow-hidden transition-all duration-300">
              <div className="flex items-center justify-between p-3.5 pb-2">
                <button 
                  onClick={() => setLayersPanelExpanded(!layersPanelExpanded)}
                  className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
                >
                  <LayersIcon size={14} className={layersPanelExpanded ? 'text-indigo-400' : ''} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Layers</span>
                  {layersPanelExpanded ? <ChevronUp size={12} className="opacity-40" /> : <ChevronDown size={12} className="opacity-40" />}
                </button>
                {layersPanelExpanded && (
                  <button 
                    onClick={addLayer} 
                    className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-indigo-400 transition-all active:scale-90"
                  >
                    <Plus size={14} />
                  </button>
                )}
              </div>
              
              {layersPanelExpanded && (
                <div className="px-3 pb-3 flex flex-col gap-1 max-h-[280px] overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2 duration-300">
                  {[...project.layers].reverse().map(layer => (
                    <div
                      key={layer.id}
                      onClick={() => setCurrentLayerId(layer.id)}
                      className={`flex items-center justify-between p-2 rounded-xl text-[11px] transition-all cursor-pointer group ${currentLayerId === layer.id ? 'bg-indigo-500/10 text-indigo-100 border border-indigo-500/20' : 'text-zinc-500 hover:bg-white/5 border border-transparent'}`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(layer.id); }}
                          className="opacity-60 hover:opacity-100 transition-opacity"
                        >
                          {layer.visible ? <Eye size={14} className="text-indigo-400" /> : <EyeOff size={14} />}
                        </button>
                        <span className={`truncate ${currentLayerId === layer.id ? 'font-bold' : 'font-medium'}`}>{layer.name}</span>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all">
                         <button 
                           onClick={(e) => { e.stopPropagation(); deleteLayer(layer.id); }} 
                           className="p-1 text-zinc-600 hover:text-red-400"
                         >
                           <Trash2 size={12} />
                         </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Canvas / Background Mini-Widget */}
            <div className="bg-zinc-900/60 backdrop-blur-3xl border border-white/10 rounded-2xl flex flex-col shadow-2xl w-48 overflow-hidden transition-all duration-300">
              <button 
                onClick={() => setBgPanelExpanded(!bgPanelExpanded)}
                className="w-full flex items-center justify-between p-3.5 transition-colors group"
              >
                <div className="flex items-center gap-2 text-zinc-400 group-hover:text-white">
                  <Palette size={14} className={bgPanelExpanded ? 'text-indigo-400' : ''} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Canvas</span>
                </div>
                {bgPanelExpanded ? <ChevronUp size={12} className="opacity-40" /> : <ChevronDown size={12} className="opacity-40" />}
              </button>
              
              {bgPanelExpanded && (
                <div className="px-4 pb-4 grid grid-cols-4 gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  {BG_PRESETS.map(bg => (
                    <button
                      key={bg}
                      onClick={() => setProject(p => ({ ...p, backgroundColor: bg }))}
                      className={`w-full aspect-square rounded-full border-2 transition-all ${project.backgroundColor === bg ? 'border-indigo-500 scale-110 shadow-lg shadow-indigo-500/20' : 'border-white/10 hover:border-white/20'}`}
                      style={{ backgroundColor: bg }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Project Settings Widget */}
            <div className="bg-zinc-900/60 backdrop-blur-3xl border border-white/10 p-2.5 rounded-2xl shadow-xl flex items-center gap-3">
               <div className="px-2 py-1 bg-white/5 rounded-lg text-[10px] font-mono text-zinc-400 uppercase tracking-tighter">
                  {project.width}x{project.height}
               </div>
               <button className="text-zinc-500 hover:text-indigo-400 transition-colors">
                  <Settings2 size={16} />
               </button>
            </div>
          </div>
        </div>
      </main>

      <Timeline 
        frames={project.frames}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
        onAddFrame={addFrame}
        onDeleteFrame={deleteFrame}
        onDuplicateFrame={duplicateFrame}
        onMoveFrame={moveFrame}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
      />

      {/* AI Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-[#0c0c0e] border border-white/10 rounded-[2rem] w-full max-w-lg shadow-[0_0_100px_rgba(79,70,229,0.1)] overflow-hidden flex flex-col scale-100 animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/10 rounded-xl"><Wand2 className="text-indigo-400" size={20} /></div>
                <div>
                  <h3 className="text-sm font-bold">Animation Wizard</h3>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">Gemini Pro Vision Enabled</p>
                </div>
              </div>
              <button onClick={() => setShowAiModal(false)} className="p-1.5 hover:bg-white/5 rounded-full transition-colors"><X size={20} className="text-zinc-500" /></button>
            </div>
            
            <div className="p-8 flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Behavior Prompt</label>
                <textarea 
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. 'A bouncing ball hitting a floor', 'Character waving hello'..."
                  className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-zinc-100 text-sm leading-relaxed resize-none h-32 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-zinc-700"
                />
              </div>

              <button 
                onClick={handleGeminiAssist}
                disabled={!aiPrompt || isGenerating}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-20 text-white text-xs font-bold py-4 rounded-xl flex items-center justify-center gap-3 shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98]"
              >
                {isGenerating ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <><Sparkles size={16} /><span>GENERATE FRAME</span></>}
              </button>

              {aiSuggestion && (
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 animate-in slide-in-from-bottom-2">
                  <span className="text-[9px] text-indigo-400 font-black uppercase tracking-widest block mb-1">AI Suggestion</span>
                  <p className="text-zinc-400 text-xs leading-tight italic line-clamp-2">"{aiSuggestion}"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
