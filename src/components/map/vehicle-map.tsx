"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { MapMarker, MapRoute } from "@/lib/providers/map-provider";

interface VehicleMapProps {
  markers?: MapMarker[];
  route?: MapRoute;
  height?: number | string;
  className?: string;
  showLiveIndicator?: boolean;
  lastUpdated?: Date | string | null;
}

export function VehicleMap({
  markers = [],
  route,
  height = 300,
  className,
  showLiveIndicator,
  lastUpdated,
}: VehicleMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const defaultCenter = { latitude: 34.9167, longitude: 33.6333 };
  const allPoints = [
    ...markers.map((m) => ({ lat: m.latitude, lng: m.longitude })),
    ...(route?.points.map((p) => ({ lat: p.latitude, lng: p.longitude })) ?? []),
  ];

  const bounds = allPoints.length
    ? {
        minLat: Math.min(...allPoints.map((p) => p.lat)),
        maxLat: Math.max(...allPoints.map((p) => p.lat)),
        minLng: Math.min(...allPoints.map((p) => p.lng)),
        maxLng: Math.max(...allPoints.map((p) => p.lng)),
      }
    : {
        minLat: defaultCenter.latitude - 0.01,
        maxLat: defaultCenter.latitude + 0.01,
        minLng: defaultCenter.longitude - 0.01,
        maxLng: defaultCenter.longitude + 0.01,
      };

  const latPadding = (bounds.maxLat - bounds.minLat) * 0.2 || 0.005;
  const lngPadding = (bounds.maxLng - bounds.minLng) * 0.2 || 0.005;

  const project = (lat: number, lng: number, w: number, h: number) => {
    const x =
      ((lng - (bounds.minLng - lngPadding)) /
        (bounds.maxLng + lngPadding - (bounds.minLng - lngPadding))) *
      w;
    const y =
      (1 -
        (lat - (bounds.minLat - latPadding)) /
          (bounds.maxLat + latPadding - (bounds.minLat - latPadding))) *
      h;
    return { x, y };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => {
      const w = parent.clientWidth;
      const h = typeof height === "number" ? height : parent.clientHeight;
      canvas.width = w * 2;
      canvas.height = h * 2;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      setDimensions({ width: w, height: h });
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [height]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.width === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = "#E8F0FE";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const x = (w / 8) * i;
      const y = (h / 8) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    if (route && route.points.length > 1) {
      ctx.strokeStyle = route.color ?? "#2563EB";
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      route.points.forEach((p, i) => {
        const { x, y } = project(p.latitude, p.longitude, w, h);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    markers.forEach((marker) => {
      const { x, y } = project(marker.latitude, marker.longitude, w, h);
      const colors: Record<string, string> = {
        vehicle: "#2563EB",
        destination: "#16A34A",
        pickup: "#F59E0B",
        stop: "#64748B",
      };
      ctx.fillStyle = colors[marker.type] ?? "#2563EB";
      ctx.beginPath();
      if (marker.type === "vehicle") {
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }, [markers, route, dimensions]);

  return (
    <div
      className={cn(
        "relative rounded-[16px] overflow-hidden border border-border bg-[#E8F0FE]",
        className
      )}
      style={{ height: typeof height === "number" ? height : height }}
    >
      <canvas ref={canvasRef} className="w-full" />
      <div className="absolute inset-0 pointer-events-none">
        {markers
          .filter((m) => m.label)
          .map((m) => {
            const { x, y } = project(
              m.latitude,
              m.longitude,
              dimensions.width,
              dimensions.height
            );
            return (
              <div
                key={m.id}
                className="absolute text-[10px] font-semibold bg-white/90 px-1.5 py-0.5 rounded shadow-sm text-text-primary"
                style={{
                  left: x / 2 - 20,
                  top: y / 2 - 28,
                }}
              >
                {m.label}
              </div>
            );
          })}
      </div>
      {showLiveIndicator && (
        <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/90 px-2 py-1 rounded-full text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse-live" />
          Live
        </div>
      )}
      {lastUpdated && (
        <div className="absolute bottom-3 left-3 bg-white/90 px-2 py-1 rounded text-xs text-text-secondary">
          Last updated{" "}
          {Math.max(
            0,
            Math.round((Date.now() - new Date(lastUpdated).getTime()) / 1000)
          )}
          s ago
        </div>
      )}
    </div>
  );
}
