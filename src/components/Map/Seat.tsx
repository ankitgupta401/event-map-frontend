import type { SvgSeatProps } from "../../types";

export const Seat = ({ id, x, y, col, status, price, sectionLabel, rowIndex, isSelected, onToggle, SEAT_DIM, SEAT_RADIUS }: SvgSeatProps) => {
    const handleClick = () => {
        // This function handles selection toggling.
        if (status === 'available') {
            onToggle({ id, col, x, y, priceTier: price, status }, sectionLabel, rowIndex);
        }
    };

    let fillColor = '#e5e7eb'; // Default Light Gray
    let textColor = '#4b5563'; // Default Gray-700
    let cursor = 'pointer';

    // Determine Status Colors
    if (status === 'sold') {
        fillColor = '#fecaca';
        textColor = '#b91c1c';
        cursor = 'not-allowed';
    } else if (status === 'reserved') {
        fillColor = isSelected ? '#059669' : '#fcd34d';
        textColor = isSelected ? '#ffffff' : '#713f12';
    } else if (status === 'available') {
        fillColor = isSelected ? '#059669' : '#e5e7eb';
        textColor = isSelected ? '#ffffff' : '#4b5563';
    }

    // Format the detailed string for display on hover/focus
    const formattedStatus = status.charAt(0).toUpperCase() + status.slice(1);

    // Combining details into a single string for the SVG <title> element
    const detailString =
        `${sectionLabel} - Row ${rowIndex}, Seat ${col} | ` +
        `Price: $${price} | Status: ${formattedStatus}`;

    return (
        <g
            transform={`translate(${x}, ${y})`}
            // REMOVED tabIndex and role="button" to prevent focusing on click, 
            // which should stop the persistent native tooltip on tap/click.
            // Keeping aria-label for screen reader compatibility.
            aria-label={`Seat ${col} in ${sectionLabel}, price $${price}, status ${status}`}
        >
            {/* Using <title> for the hover/focus effect (standard SVG tooltip) */}
            <title>{detailString}</title>

            <rect
                width={SEAT_DIM}
                height={SEAT_DIM}
                rx={SEAT_RADIUS}
                fill={fillColor}
                stroke={isSelected ? '#34d399' : 'none'}
                strokeWidth={2}
                onClick={handleClick}
                style={{ cursor }}
            />
            {/* Display Seat Column Number */}
            <text
                x={SEAT_DIM / 2}
                y={SEAT_DIM / 2 + 4}
                fontSize={10}
                fontWeight="bold"
                textAnchor="middle"
                fill={textColor}
                pointerEvents="none"
            >
                {col.toString().padStart(2, '0')}
            </text>
        </g>
    );
};