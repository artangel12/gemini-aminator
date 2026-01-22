
export enum ToolType {
  BRUSH = 'brush',
  ERASER = 'eraser',
  FILL = 'fill'
}

export interface LayerData {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
}

export interface Frame {
  id: string;
  layers: { [layerId: string]: string }; // layerId -> base64 dataUrl
}

export interface AnimationProject {
  id: string;
  name: string;
  fps: number;
  width: number;
  height: number;
  backgroundColor: string;
  frames: Frame[];
  layers: LayerData[];
}
