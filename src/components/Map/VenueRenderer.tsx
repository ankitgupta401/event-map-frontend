import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SectionData, VenueData, VenueRendererProps } from "../../types";
import { Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import { Seat } from "./Seat";

const MIN_SCALE = 0.3;
const MAX_SCALE = 10;
const SCALE_STEP = 0.1;
const SEAT_DIM = 20;
const SEAT_RADIUS = 6;
const PADDING = 10;

const calculateInitialView = (data: VenueData, containerWidth: number, containerHeight: number) => {
    if (!data.sections.length || containerWidth === 0 || containerHeight === 0) {
        return { scale: 1, translate: { x: 0, y: 0 } };
    }

    const TOTAL_WIDTH = data.map.width;
    const TOTAL_HEIGHT = data.map.height;

    // Calculate scale to fit entire map in view with some padding
    const scaleX = (containerWidth * 0.9) / TOTAL_WIDTH;
    const scaleY = (containerHeight * 0.9) / TOTAL_HEIGHT;
    const fitScale = Math.min(scaleX, scaleY, MAX_SCALE);

    // Center the scaled content
    const scaledWidth = TOTAL_WIDTH * fitScale;
    const scaledHeight = TOTAL_HEIGHT * fitScale;
    const translateX = (containerWidth - scaledWidth) / 2;
    const translateY = (containerHeight - scaledHeight) / 2;

    return {
        scale: fitScale,
        translate: {
            x: translateX,
            y: translateY
        }
    };
};

export const VenueRenderer: React.FC<VenueRendererProps> = ({ data, selectedSeatIds, onToggle }) => {
    const [scale, setScale] = useState(1);
    const [translate, setTranslate] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const [startPan, setStartPan] = useState({ x: 0, y: 0 });
    const [isInitialized, setIsInitialized] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const updateSize = () => {
            if (containerRef.current) {
                const width = containerRef.current.clientWidth;
                const height = containerRef.current.clientHeight;
                setContainerSize({ width, height });

                // Detect mobile based on width
                setIsMobile(width < 768);

                // Initialize view once we have container dimensions
                if (!isInitialized && width > 0 && height > 0) {
                    const initialView = calculateInitialView(data, width, height);
                    setScale(initialView.scale);
                    setTranslate(initialView.translate);
                    setIsInitialized(true);
                }
            }
        };

        // Small delay to ensure container is rendered
        const timer = setTimeout(updateSize, 100);

        window.addEventListener('resize', updateSize);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', updateSize);
        };
    }, [data, isInitialized]);

    const TOTAL_WIDTH = data.map.width;

    const handleZoom = useCallback((delta: number, clientX?: number, clientY?: number) => {
        setScale(prev => {
            const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev + delta));

            // Zoom towards mouse position if provided
            if (clientX !== undefined && clientY !== undefined && containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                const mouseX = clientX - rect.left;
                const mouseY = clientY - rect.top;

                // Calculate the point in SVG coordinates before zoom
                const svgX = (mouseX - translate.x) / prev;
                const svgY = (mouseY - translate.y) / prev;

                // Calculate new translate to keep that point under the mouse
                setTranslate({
                    x: mouseX - svgX * newScale,
                    y: mouseY - svgY * newScale
                });
            }

            return newScale;
        });
    }, [translate]);

    const handleWheel = useCallback((e: React.WheelEvent) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -SCALE_STEP : SCALE_STEP;
        handleZoom(delta, e.clientX, e.clientY);
    }, [handleZoom]);

    const resetView = useCallback(() => {
        if (containerSize.width > 0 && containerSize.height > 0) {
            const initialView = calculateInitialView(data, containerSize.width, containerSize.height);
            setScale(initialView.scale);
            setTranslate(initialView.translate);
        }
    }, [data, containerSize]);

    // Touch handling for mobile
    const lastTouchDistance = useRef<number | null>(null);

    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            // Pinch zoom
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            const distance = Math.hypot(
                touch2.clientX - touch1.clientX,
                touch2.clientY - touch1.clientY
            );
            lastTouchDistance.current = distance;
        } else if (e.touches.length === 1) {
            // Pan
            setIsPanning(true);
            setStartPan({
                x: e.touches[0].clientX - translate.x,
                y: e.touches[0].clientY - translate.y
            });
        }
    }, [translate]);

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        if (e.touches.length === 2 && lastTouchDistance.current !== null) {
            // Pinch zoom
            e.preventDefault();
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            const distance = Math.hypot(
                touch2.clientX - touch1.clientX,
                touch2.clientY - touch1.clientY
            );

            const centerX = (touch1.clientX + touch2.clientX) / 2;
            const centerY = (touch1.clientY + touch2.clientY) / 2;

            const delta = (distance - lastTouchDistance.current) * 0.01;
            lastTouchDistance.current = distance;

            handleZoom(delta, centerX, centerY);
        } else if (e.touches.length === 1 && isPanning) {
            // Pan
            setTranslate({
                x: e.touches[0].clientX - startPan.x,
                y: e.touches[0].clientY - startPan.y,
            });
        }
    }, [isPanning, startPan, handleZoom]);

    const handleTouchEnd = useCallback(() => {
        setIsPanning(false);
        lastTouchDistance.current = null;
    }, []);

    const onMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (e.button === 0) {
            setIsPanning(true);
            setStartPan({ x: e.clientX - translate.x, y: e.clientY - translate.y });
        }
    }, [translate]);

    const onMouseUp = useCallback(() => {
        setIsPanning(false);
    }, []);

    const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!isPanning) return;
        setTranslate({
            x: e.clientX - startPan.x,
            y: e.clientY - startPan.y,
        });
    }, [isPanning, startPan]);

    const onContextMenu = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
    }, []);

    const svgElements: React.ReactNode[] = useMemo(() => {
        const elements: React.ReactNode[] = [];

        if (!isInitialized) {
            return elements;
        }

        data.sections.forEach((section: SectionData) => {
            // --- MODIFICATION HERE: Calculate Section Label Position ---
            let labelX = 0;
            let labelY = 0;

            // Find the absolute position of the first seat in the first row.
            // This position corresponds to the top-left corner of the section block.
            const firstRow = section.rows[0];
            if (firstRow && firstRow.seats[0]) {
                const firstSeat = firstRow.seats[0];

                // The seat generator sets section.transform to {x:0, y:0} and stores
                // the absolute position in seat.x and seat.y.
                // We offset the label to be just outside and above the first seat.
                labelX = firstSeat.x - SEAT_DIM;
                labelY = firstSeat.y - SEAT_DIM;
            } else {
                // Fallback for empty section (shouldn't happen with generator)
                const { x: sectionX, y: sectionY } = section.transform;
                labelX = sectionX + 10;
                labelY = sectionY - 10;
            }

            // Section Label Render
            elements.push(
                <text
                    key={`label-${section.id}`}
                    x={labelX}
                    y={labelY}
                    fontSize="18"
                    fontWeight="bold"
                    fill="#374151"
                    className="select-none pointer-events-none" // Make sure label doesn't interfere with mouse events
                    textAnchor="start"
                >
                    {section.label}
                </text>
            );

            // All Seats
            section.rows.forEach(row => {
                row.seats.forEach(seat => {
                    // Since section.transform is {x:0, y:0}, finalX/Y is just seat.x/y
                    const finalX = seat.x;
                    const finalY = seat.y;

                    elements.push(
                        <Seat
                            key={seat.id}
                            id={seat.id}
                            x={finalX}
                            y={finalY}
                            col={seat.col}
                            status={seat.status}
                            price={seat.priceTier}
                            sectionLabel={section.label}
                            rowIndex={row.index}
                            isSelected={selectedSeatIds.has(seat.id)}
                            onToggle={onToggle}
                            SEAT_DIM={SEAT_DIM}
                            SEAT_RADIUS={SEAT_RADIUS}
                        />
                    );
                });
            });
        });

        return elements;
    }, [data.sections, selectedSeatIds, onToggle, isInitialized]);

    const screenWidth = TOTAL_WIDTH - PADDING * 2;
    const screenHeight = 20;
    const screenX = PADDING;
    // The screen (stage) is at the top of the tiered layout, near startY=200
    const screenY = PADDING + 50;

    return (
        <div className="relative w-full h-full bg-gray-50 flex flex-col">
            {/* Zoom Controls - Responsive positioning */}
            <div className={`absolute ${isMobile ? 'bottom-4 right-4' : 'top-4 right-4'} z-10 flex ${isMobile ? 'flex-row' : 'flex-col'} bg-white ${isMobile ? 'p-1' : 'p-2'} rounded-lg shadow-md border gap-1`}>
                <button
                    onClick={() => handleZoom(SCALE_STEP)}
                    disabled={scale >= MAX_SCALE}
                    className={`${isMobile ? 'p-1.5' : 'p-2'} text-gray-700 hover:bg-gray-100 disabled:opacity-50 rounded transition-colors`}
                    aria-label="Zoom In"
                >
                    <ZoomIn className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
                </button>

                {!isMobile && <div className="w-full h-px bg-gray-200 my-1"></div>}

                <button
                    onClick={() => handleZoom(-SCALE_STEP)}
                    disabled={scale <= MIN_SCALE}
                    className={`${isMobile ? 'p-1.5' : 'p-2'} text-gray-700 hover:bg-gray-100 disabled:opacity-50 rounded transition-colors`}
                    aria-label="Zoom Out"
                >
                    <ZoomOut className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
                </button>

                {!isMobile && <div className="w-full h-px bg-gray-200 my-1"></div>}

                <button
                    onClick={resetView}
                    className={`${isMobile ? 'p-1.5' : 'p-2'} text-gray-700 hover:bg-gray-100 rounded transition-colors`}
                    aria-label="Reset View"
                >
                    <Maximize2 className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
                </button>

                {!isMobile && (
                    <div className="mt-2 text-xs text-center text-gray-500">
                        {Math.round(scale * 100)}%
                    </div>
                )}
            </div>

            {/* Map Container - Responsive height */}
            <div
                ref={containerRef}
                className={`flex-1 overflow-hidden select-none ${isPanning ? 'cursor-grabbing' : 'cursor-grab'} ${isMobile ? 'touch-none' : ''}`}
                onMouseDown={onMouseDown}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseUp}
                onMouseMove={onMouseMove}
                onWheel={handleWheel}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onContextMenu={onContextMenu}
                role="presentation"
                style={{
                    height: isMobile ? 'calc(100vh - 200px)' : '100%',
                    minHeight: isMobile ? '400px' : '600px'
                }}
            >
                {!isInitialized ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-gray-500 animate-pulse p-8 bg-white rounded-lg shadow-lg">
                            Initializing Map View...
                        </div>
                    </div>
                ) : (
                    <svg
                        ref={svgRef}
                        className="w-full h-full"
                        style={{
                            width: containerSize.width,
                            height: containerSize.height
                        }}
                    >
                        <g
                            style={{
                                transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
                                transformOrigin: '0 0'
                            }}
                        >
                            {/* Screen / Stage */}
                            <rect
                                x={screenX}
                                y={screenY}
                                width={screenWidth}
                                height={screenHeight}
                                rx="5"
                                fill="#bfdbfe"
                                stroke="#60a5fa"
                                strokeWidth="2"
                            />
                            <text
                                x={TOTAL_WIDTH / 2}
                                y={screenY + screenHeight / 2 + 5}
                                fontSize="12"
                                textAnchor="middle"
                                fill="#4b5563"
                            >
                                Stage: All eyes this way please
                            </text>

                            {/* Seats and Section Labels */}
                            {svgElements}
                        </g>
                    </svg>
                )}
            </div>
        </div>
    );
};