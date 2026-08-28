export interface MapCoordinates {
  latitude: number;
  longitude: number;
}

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  label?: string;
  type: "vehicle" | "destination" | "pickup" | "stop";
}

export interface MapRoute {
  points: MapCoordinates[];
  color?: string;
}

export interface MapProvider {
  isAvailable(): boolean;
  getDefaultCenter(): MapCoordinates;
}

export class SimulatedMapProvider implements MapProvider {
  isAvailable(): boolean {
    return true;
  }

  getDefaultCenter(): MapCoordinates {
    return { latitude: 34.9167, longitude: 33.6333 };
  }
}

export function getMapProvider(): MapProvider {
  return new SimulatedMapProvider();
}
