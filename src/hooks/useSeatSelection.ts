import { useState, useEffect, useCallback } from 'react';
import type { SelectedSeat, SeatData } from '../types';

const MAX_SEATS = 8;
const STORAGE_KEY = 'event-map-selection';

export const useSeatSelection = () => {
    const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error("Could not load state from localStorage", e);
            return [];
        }
    });

    // Save to localStorage on every change
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSeats));
        } catch (e) {
            console.error("Could not save state to localStorage", e);
        }
    }, [selectedSeats]);

    // Toggle seat selection
    const toggleSeat = useCallback((seat: SeatData, sectionLabel: string, rowIndex: number) => {
        if (seat.status !== 'available' && seat.status !== 'reserved') return;

        setSelectedSeats((prev) => {
            const isSelected = prev.some((s) => s.id === seat.id);

            if (isSelected) {
                return prev.filter((s) => s.id !== seat.id);
            } else {
                if (prev.length >= MAX_SEATS) {
                    console.warn(`Max seats (${MAX_SEATS}) reached.`);
                    return prev;
                }
                return [...prev, { ...seat, sectionLabel, rowIndex }];
            }
        });
    }, []);

    // ✅ Clear ALL selected seats
    const clearSelection = useCallback(() => {
        setSelectedSeats([]);
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (e) {
            console.error("Could not clear localStorage", e);
        }
    }, []);

    // Total price calculation
    const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.priceTier, 0);

    return {
        selectedSeats,
        toggleSeat,
        clearSelection,   // ✅ returned as part of hook
        totalPrice,
        maxReached: selectedSeats.length >= MAX_SEATS,
    };
};
