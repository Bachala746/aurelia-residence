"use client";

import { useRef, useState } from "react";
import { Compass, Maximize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import type { BlueprintRoom, DetailedFloorPlanSpec } from "@/data/floorPlans";

interface InteractiveFloorPlanBlueprintProps {
  spec: DetailedFloorPlanSpec;
  unitNumber: string;
  selectedRoomId: string | null;
  hoveredRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
  onHoverRoom: (roomId: string | null) => void;
}

function RoomFurniture({ room }: { room: BlueprintRoom }) {
  const cx = room.x + room.width / 2;
  const cy = room.y + room.height / 2;
  const stroke = "#8E8372";

  switch (room.furniture) {
    case "sofa":
      return (
        <g stroke={stroke} strokeOpacity="0.45" fill="none" strokeWidth="1.2">
          <rect x={cx - 42} y={cy - 18} width="84" height="24" rx="2" />
          <rect x={cx - 42} y={cy - 18} width="12" height="24" rx="1" />
          <rect x={cx + 30} y={cy - 18} width="12" height="24" rx="1" />
          <rect x={cx - 24} y={cy + 14} width="48" height="16" rx="1" />
        </g>
      );
    case "dining":
      return (
        <g stroke={stroke} strokeOpacity="0.45" fill="none" strokeWidth="1.2">
          <rect x={cx - 28} y={cy - 14} width="56" height="28" rx="2" />
          {[-18, 0, 18].map((dx) => (
            <g key={dx}>
              <rect x={cx + dx - 5} y={cy - 22} width="10" height="5" rx="1" />
              <rect x={cx + dx - 5} y={cy + 17} width="10" height="5" rx="1" />
            </g>
          ))}
        </g>
      );
    case "kitchen":
      return (
        <g stroke={stroke} strokeOpacity="0.45" fill="none" strokeWidth="1.2">
          <path
            d={`M ${room.x + 10} ${room.y + 10} H ${room.x + room.width - 10} V ${room.y + 34} H ${room.x + 34} V ${room.y + room.height - 12} H ${room.x + 10} Z`}
          />
          <circle cx={room.x + 22} cy={room.y + 22} r="4" />
        </g>
      );
    case "bed-king":
      return (
        <g stroke={stroke} strokeOpacity="0.45" fill="none" strokeWidth="1.2">
          <rect x={cx - 30} y={cy - 22} width="60" height="48" rx="2" />
          <rect x={cx - 24} y={cy - 18} width="20" height="11" rx="1" />
          <rect x={cx + 4} y={cy - 18} width="20" height="11" rx="1" />
          <line x1={cx - 30} y1={cy - 2} x2={cx + 30} y2={cy - 2} />
        </g>
      );
    case "bed-queen":
      return (
        <g stroke={stroke} strokeOpacity="0.45" fill="none" strokeWidth="1.2">
          <rect x={cx - 22} y={cy - 18} width="44" height="40" rx="2" />
          <rect x={cx - 17} y={cy - 14} width="15" height="9" rx="1" />
          <rect x={cx + 2} y={cy - 14} width="15" height="9" rx="1" />
        </g>
      );
    case "bath":
      return (
        <g stroke={stroke} strokeOpacity="0.45" fill="none" strokeWidth="1.1">
          <rect x={room.x + 10} y={room.y + 10} width="28" height="14" rx="4" />
          <circle cx={room.x + room.width - 18} cy={room.y + 18} r="6" />
        </g>
      );
    case "balcony":
      return (
        <g stroke="#B8924C" strokeOpacity="0.45" fill="none" strokeWidth="0.9">
          <line
            x1={room.x + 8}
            y1={room.y + room.height / 2}
            x2={room.x + room.width - 8}
            y2={room.y + room.height / 2}
            strokeDasharray="3 3"
          />
        </g>
      );
    default:
      return null;
  }
}

export function InteractiveFloorPlanBlueprint({
  spec,
  unitNumber,
  selectedRoomId,
  hoveredRoomId,
  onSelectRoom,
  onHoverRoom,
}: InteractiveFloorPlanBlueprintProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null
  );

  const activeRoomId = hoveredRoomId ?? selectedRoomId;
  const activeRoom =
    spec.rooms.find((r) => r.id === activeRoomId) ?? spec.rooms[2] ?? spec.rooms[0];

  const handleZoomIn = () => {
    setZoom((z) => Math.min(2.2, Number((z + 0.3).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.3).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const limit = 180 * (zoom - 1);
    setPan({
      x: Math.max(-limit, Math.min(limit, dragStartRef.current.panX + dx)),
      y: Math.max(-limit, Math.min(limit, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  return (
    <div className="flex flex-col border border-[#C9A96E]/35 bg-[#111115]">
      {/* Architectural Blueprint Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D0D11] px-4 py-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
            Architectural Floor Plan · {unitNumber}
          </p>
          <p className="mt-0.5 text-xs text-[#A69E91]">
            {spec.subtitle} · Click any room to inspect dimensions
          </p>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 border border-white/15 bg-[#15151B] p-1">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 1}
            aria-label="Zoom out floor plan"
            title="Zoom Out"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#EAE4D7] transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[50px] text-center font-mono text-[11px] text-[#DFC18A]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 2.2}
            aria-label="Zoom in floor plan"
            title="Zoom In"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#EAE4D7] transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
            aria-label="Reset zoom"
            title="Reset Zoom"
            className="inline-flex h-8 cursor-pointer items-center gap-1 border-l border-white/10 px-2.5 text-[10px] uppercase tracking-[0.18em] text-[#A69E91] transition-colors hover:text-[#F6F2EA] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Ivory Parchment Blueprint Viewport */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative overflow-hidden bg-[#F6F2EA] ${
          zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"
        }`}
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "center center",
          }}
          className="transition-transform duration-150 ease-out"
        >
          <svg
            viewBox={`0 0 ${spec.viewBoxWidth} ${spec.viewBoxHeight}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label={`Detailed architectural floor plan for ${unitNumber} (${spec.type})`}
          >
            <defs>
              <pattern
                id="ivoryBlueprintGrid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="#DED5C3"
                  strokeWidth="0.6"
                />
              </pattern>
            </defs>

            {/* Warm Ivory Architectural Sheet Background */}
            <rect
              x="0"
              y="0"
              width={spec.viewBoxWidth}
              height={spec.viewBoxHeight}
              fill="#F6F2EA"
            />
            <rect
              x="0"
              y="0"
              width={spec.viewBoxWidth}
              height={spec.viewBoxHeight}
              fill="url(#ivoryBlueprintGrid)"
            />

            {/* Outer Drawing Frame */}
            <rect
              x="14"
              y="14"
              width={spec.viewBoxWidth - 28}
              height={spec.viewBoxHeight - 28}
              fill="none"
              stroke="#C9A96E"
              strokeOpacity="0.6"
              strokeWidth="1.2"
            />

            {/* Main Exterior Masonry Wall Shell */}
            <rect
              x={spec.footprint.x}
              y={spec.footprint.y}
              width={spec.footprint.width}
              height={spec.footprint.height}
              fill="#FAF7F0"
              stroke="#141418"
              strokeWidth="4"
            />

            {/* Individual Interactive Rooms */}
            {spec.rooms.map((room) => {
              const isSelected = selectedRoomId === room.id;
              const isHovered = hoveredRoomId === room.id;
              const isBalcony = room.category === "balcony";

              const fill = isSelected
                ? "rgba(201, 169, 110, 0.34)"
                : isHovered
                  ? "rgba(201, 169, 110, 0.2)"
                  : isBalcony
                    ? "#EFE9DC"
                    : "#FAF7F0";

              const stroke = isSelected
                ? "#9A7228"
                : isHovered
                  ? "#B8924C"
                  : isBalcony
                    ? "#B8924C"
                    : "#1D1D22";

              const strokeWidth = isSelected ? 2.6 : isHovered ? 2.1 : 1.3;
              const isVerticalBalcony = isBalcony && room.height > room.width;
              const cx = room.x + room.width / 2;
              const cy = room.y + room.height / 2;

              return (
                <g
                  key={room.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${room.name} ${room.dimensions}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectRoom(room.id);
                  }}
                  onMouseEnter={() => onHoverRoom(room.id)}
                  onMouseLeave={() => onHoverRoom(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectRoom(room.id);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.width}
                    height={room.height}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={isBalcony && !isSelected ? "4 3" : undefined}
                  />

                  <RoomFurniture room={room} />

                  {/* Room Label + Dimensions */}
                  {isVerticalBalcony ? (
                    <g transform={`translate(${cx}, ${cy}) rotate(-90)`}>
                      <text
                        x="0"
                        y="-3"
                        textAnchor="middle"
                        fill="#141418"
                        fontSize="8.5"
                        fontWeight="600"
                        letterSpacing="0.5"
                      >
                        {room.name.toUpperCase()}
                      </text>
                      <text
                        x="0"
                        y="9"
                        textAnchor="middle"
                        fill="#7B5B22"
                        fontSize="8"
                        fontWeight="600"
                      >
                        {room.dimensions}
                      </text>
                    </g>
                  ) : (
                    <g>
                      <text
                        x={cx}
                        y={cy - 4}
                        textAnchor="middle"
                        fill="#141418"
                        fontSize={room.width < 130 ? "8.5" : "10"}
                        fontWeight="600"
                        letterSpacing="0.5"
                      >
                        {room.name.toUpperCase()}
                      </text>
                      <text
                        x={cx}
                        y={cy + 10}
                        textAnchor="middle"
                        fill="#7B5B22"
                        fontSize={room.width < 130 ? "8" : "9.5"}
                        fontWeight="600"
                      >
                        {room.dimensions}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Compass & Scale Legend inside Ivory Blueprint */}
            <g transform={`translate(${spec.viewBoxWidth - 46}, 46)`}>
              <circle
                cx="0"
                cy="0"
                r="14"
                fill="#FAF7F0"
                stroke="#141418"
                strokeWidth="1.2"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fill="#141418"
                fontSize="10"
                fontWeight="700"
              >
                N↑
              </text>
            </g>

            <g transform={`translate(34, ${spec.viewBoxHeight - 28})`}>
              <line x1="0" y1="0" x2="100" y2="0" stroke="#141418" strokeWidth="1.5" />
              <line x1="0" y1="-4" x2="0" y2="4" stroke="#141418" strokeWidth="1.5" />
              <line x1="50" y1="-3" x2="50" y2="3" stroke="#141418" strokeWidth="1" />
              <line x1="100" y1="-4" x2="100" y2="4" stroke="#141418" strokeWidth="1.5" />
              <text
                x="112"
                y="3.5"
                fill="#5A5348"
                fontSize="8.5"
                fontWeight="600"
                letterSpacing="1.4"
              >
                {spec.scaleLabel}
              </text>
            </g>
          </svg>
        </div>

        {/* Subtle Zoom Pan Hint */}
        {zoom > 1 && (
          <div className="pointer-events-none absolute bottom-3 right-3 border border-[#141418]/20 bg-[#FAF7F0]/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[#141418] shadow-sm">
            Drag blueprint to pan
          </div>
        )}
      </div>

      {/* Live Selected / Hovered Room Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0D0D11] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center border border-[#C9A96E]/45 bg-[#C9A96E]/10 text-[#C9A96E]">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#F6F2EA]">
              {activeRoom.name}{" "}
              <span className="ml-2 font-mono text-[#DFC18A]">
                {activeRoom.dimensions}
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#A69E91]">
              {activeRoom.description}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 border border-white/10 bg-[#15151B] px-2.5 py-1 text-[11px] text-[#EAE4D7]">
          <Maximize2 className="h-3 w-3 text-[#C9A96E]" />
          ~{activeRoom.areaSqFt} sq.ft
        </span>
      </div>
    </div>
  );
}
