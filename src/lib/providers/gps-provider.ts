export interface GpsPosition {
  latitude: number;
  longitude: number;
  speed: number;
  heading?: number;
  timestamp: Date;
}

export interface GpsStatus {
  online: boolean;
  lastUpdate: Date | null;
}

export interface GpsProvider {
  getLatestPosition(vehicleId: string): Promise<GpsPosition | null>;
  getVehicleHistory(
    vehicleId: string,
    start: Date,
    end: Date
  ): Promise<GpsPosition[]>;
  isOnline(vehicleId: string): Promise<boolean>;
  getCurrentStatus(vehicleId: string): Promise<GpsStatus>;
}
