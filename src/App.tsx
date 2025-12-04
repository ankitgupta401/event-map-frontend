import { ChevronLeft, Ticket, Trash2 } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { VenueRenderer } from "./components/Map/VenueRenderer";
import { useSeatSelection } from "./hooks/useSeatSelection";
import type { VenueData } from "./types";
import { LegendItem } from "./components/Map/Legend";
import { CheckoutDrawer } from "./components/Checkout/CheckoutDrawer";

const App = () => {
  const [venueData, setVenueData] = useState<VenueData | null>();
  const { selectedSeats, toggleSeat, totalPrice, clearSelection } = useSeatSelection();
  const MAX_SEATS = 8;

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const selectedSeatIds = useMemo(
    () => new Set(selectedSeats.map((s) => s.id)),
    [selectedSeats]
  );

  useEffect(() => {
    fetch("/venue.json")
      .then((res) => res.json())
      .then((data) => setVenueData(data));
  }, []);

  if (!venueData) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-xl font-semibold text-gray-600">
          Loading Cinema Layout...
        </div>
      </div>
    );
  }

  const numSelected = selectedSeats.length;

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">

      {/* Header */}
      <header className="border-b shadow-sm p-4 sticky top-0 bg-white z-20">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <ChevronLeft className="w-6 h-6 text-gray-600 cursor-pointer" aria-label="Go back" />
            <div className="text-sm">
              <h2 className="text-lg font-semibold text-gray-800">{venueData.name}</h2>
              <p className="text-gray-500">{venueData.name}</p>
            </div>
          </div>

          {/* Ticket Badge → Opens Drawer */}
          <div
            className="flex items-center space-x-2 border border-red-300 text-red-600 py-1 px-3 rounded-full text-sm md:text-base font-medium cursor-pointer"
            onClick={() => setIsCheckoutOpen(true)}
          >
            <Ticket
              className="w-4 h-4 md:w-5 md:h-5"
            />

            <span>
              {numSelected} Ticket{numSelected !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

      </header>

      {/* Main Area */}
      <div className="flex-1 max-w-7xl mx-auto w-full flex flex-col md:flex-row relative">
        <main className="flex-1 min-h-[600px] overflow-hidden p-8">
          <VenueRenderer
            data={venueData}
            selectedSeatIds={selectedSeatIds}
            onToggle={toggleSeat}
          />
        </main>
      </div>

      {/* Footer */}
      <footer className="w-full bg-white border-t shadow-2xl sticky bottom-0 z-30">
        <div className="max-w-7xl mx-auto p-4 flex flex-col md:flex-row justify-between items-center">

          {/* Legend */}
          <div className="flex space-x-4 text-sm mb-4 md:mb-0">
            <LegendItem color="bg-yellow-300" label="Reserved" />
            <LegendItem color="bg-gray-200" label="Available" />
            <LegendItem color="bg-emerald-600" label="Selected" />
            <LegendItem color="bg-red-200" label="Sold" />
          </div>

          {/* Checkout Section */}
          <div className="flex items-center space-x-4 w-full md:w-auto">


            {/* Tickets Count */}
            <span className="text-xs text-gray-500">{numSelected}/{MAX_SEATS} Tickets</span>

            {/* Pay Button → Opens Drawer */}
            <button
              onClick={() => setIsCheckoutOpen(true)}
              disabled={numSelected === 0}
              className="bg-red-500 text-white font-bold py-3 px-8 rounded-lg shadow-xl hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Pay ${totalPrice.toFixed(2)}
            </button>
            {/* Clear Selection Button */}
            <button
              onClick={clearSelection}
              disabled={numSelected === 0}
              className="flex items-center space-x-1 border border-gray-300 text-gray-600 py-2 px-4 rounded-lg hover:bg-gray-100 transition disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear</span>
            </button>

          </div>
        </div>
      </footer>

      {/* Checkout Drawer */}
      <CheckoutDrawer
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        selectedSeats={selectedSeats}
        totalPrice={totalPrice}
        venueName={venueData.name}
        numSelected={numSelected}
      />
    </div>
  );
};

export default App;
