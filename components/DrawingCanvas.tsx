
import React, { useRef, useEffect, useState } from 'react';
import { ToolType, Frame, LayerData } from '../types';

interface DrawingCanvasProps {
  width: number;
  height: number;
  currentFrame: Frame;
  layers: LayerData[];
  currentLayerId: string;
  tool: ToolType;
  color: string;
  brushSize: number;
  backgroundColor: string;
  onionSkinning: boolean;
  previousFrameData?: string;
  nextFrameData?: string;
  onSaveLayer: (dataUrl: string) => void;
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  width,
  height,
  currentFrame,
  layers,
  currentLayerId,
  tool,
  color,
  brushSize,
  backgroundColor,
  onionSkinning,
  previousFrameData,
  nextFrameData,
  onSaveLayer
}) => {
  const mainCanvasRef = useRef<HTMLCanvasElement>(null);
  const tempCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Helper to load image as a promise
  const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  };

  // Redraw entire composition when frame or layers change
  useEffect(() => {
    const renderComposition = async () => {
      const ctx = mainCanvasRef.current?.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);

      // Draw all layers in order (bottom to top)
      for (const layer of layers) {
        if (layer.visible && currentFrame.layers[layer.id]) {
          try {
            const img = await loadImage(currentFrame.layers[layer.id]);
            ctx.globalAlpha = layer.opacity / 100;
            ctx.drawImage(img, 0, 0);
          } catch (e) {
            console.error("Failed to load layer image", e);
          }
        }
      }
      ctx.globalAlpha = 1.0;
    };

    renderComposition();
  }, [currentFrame, layers, width, height]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const ctx = tempCanvasRef.current?.getContext('2d');
    if (!ctx) return;

    const rect = tempCanvasRef.current!.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const ctx = tempCanvasRef.current?.getContext('2d');
    if (!ctx) return;

    const rect = tempCanvasRef.current!.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = async () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const octx = offscreen.getContext('2d');
    if (!octx) return;

    // 1. Draw existing layer content
    if (currentFrame.layers[currentLayerId]) {
      try {
        const existingImg = await loadImage(currentFrame.layers[currentLayerId]);
        octx.drawImage(existingImg, 0, 0);
      } catch (e) {
        console.error("Failed to load existing layer", e);
      }
    }

    // 2. Apply new stroke
    if (tool === ToolType.ERASER) {
      octx.globalCompositeOperation = 'destination-out';
    } else {
      octx.globalCompositeOperation = 'source-over';
    }
    octx.drawImage(tempCanvasRef.current!, 0, 0);

    // 3. Save and Clear
    onSaveLayer(offscreen.toDataURL());
    const tempCtx = tempCanvasRef.current?.getContext('2d');
    tempCtx?.clearRect(0, 0, width, height);
  };

  return (
    <div 
      className="relative shadow-2xl rounded-lg overflow-hidden cursor-crosshair border-8 border-zinc-800"
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      {/* 0. Project Background Color Layer */}
      <div 
        className="absolute inset-0 z-0 transition-colors duration-300" 
        style={{ backgroundColor: backgroundColor }} 
      />

      {/* 1. Onion Skin - Previous (Red Tint) */}
      {onionSkinning && previousFrameData && (
        <img 
          src={previousFrameData} 
          className="absolute inset-0 z-[2] opacity-20 pointer-events-none sepia saturate-[5] hue-rotate-[-45deg]" 
          style={{ mixBlendMode: 'multiply' }}
        />
      )}

      {/* 2. Main Composite Drawing Layer (Visible layers) */}
      <canvas ref={mainCanvasRef} width={width} height={height} className="absolute inset-0 z-10 pointer-events-none" />

      {/* 3. Drawing Interaction Layer (Topmost for input) */}
      <canvas
        ref={tempCanvasRef}
        width={width}
        height={height}
        className="absolute inset-0 z-30"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />

      {/* 4. Onion Skin - Next (Green/Blue Tint) */}
      {onionSkinning && nextFrameData && (
        <img 
          src={nextFrameData} 
          className="absolute inset-0 z-[5] opacity-20 pointer-events-none sepia saturate-[5] hue-rotate-[90deg]" 
          style={{ mixBlendMode: 'multiply' }}
        />
      )}
      
      {/* Decorative Grid */}
      <div className="absolute inset-0 z-[1] opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1.5px, transparent 1.5px)', backgroundSize: '30px 30px' }} />
    </div>
  );
};

export default DrawingCanvas;
