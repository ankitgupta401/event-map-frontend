/** Statuses: available, reserved (bestseller), sold, held */
type SeatStatus = 'available' | 'reserved' | 'sold' | 'held';

interface SeatData {
    id: string;
    col: number;
    x: number;
    y: number;
    priceTier: number;
    status: SeatStatus;
}

interface RowData {
    index: number;
    seats: SeatData[];
}

interface SectionData {
    id: string;
    label: string;
    rows: RowData[];
    transform: Transform;
}

interface Transform {
    x: number;
    y: number;
    scale: number;
}

interface VenueData {
    venueId: string;
    name: string;
    map: { width: number; height: number };
    sections: SectionData[];
}

interface SelectedSeat extends SeatData {
    sectionLabel: string;
    rowIndex: number;
}

interface SvgSeatProps {
    id: string;
    x: number; // SVG position x
    y: number; // SVG position y
    col: number;
    status: SeatStatus;
    price: number;
    sectionLabel: string;
    rowIndex: number;
    isSelected: boolean;
    onToggle: (seat: SeatData, section: string, row: number) => void;
    SEAT_DIM: number;
    SEAT_RADIUS: number;
}

interface VenueRendererProps {
    data: VenueData;
    selectedSeatIds: Set<string>;
    onToggle: (seat: SeatData, section: string, row: number) => void;
}

interface LegendItemProps {
    color: string;
    label: string;
    isTextWhite?: boolean;
}

interface CheckoutDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    selectedSeats: SelectedSeat[];
    totalPrice: number;
    venueName: string;
    numSelected: number;
}

export type { CheckoutDrawerProps, Transform, LegendItemProps, VenueRendererProps, SeatStatus, SeatData, RowData, SectionData, VenueData, SelectedSeat, SvgSeatProps };