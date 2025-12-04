import { X } from "lucide-react";
import type { CheckoutDrawerProps } from "../../types";

export const CheckoutDrawer = ({ isOpen, onClose, selectedSeats, totalPrice, venueName, numSelected }: CheckoutDrawerProps) => {
    const handleProceedToPay = () => {
        // Replaced alert() with console.log as per instructions
        console.log(`Proceeding to Pay: $${totalPrice}`);
        // In a real app, this would trigger payment navigation or a payment modal
        onClose();
    };

    return (
        <>
            {/* Overlay Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0  bg-opacity-40 z-30 transition-opacity duration-300"
                    onClick={onClose}
                ></div>
            )}

            {/* Side Drawer */}
            <div
                className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl z-40 transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}`
                }
            >
                <div className="flex flex-col h-full p-6">
                    {/* Header */}
                    <div className="flex justify-between items-center border-b pb-4 mb-4">
                        <h2 className="text-2xl font-bold text-gray-800">Order Summary</h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-gray-100 text-gray-600 transition"
                            aria-label="Close summary drawer"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="space-y-4">
                            <p className="text-lg font-semibold text-gray-700">Event: {venueName}</p>
                            <p className="text-md text-gray-600">Total Tickets: <span className="font-bold text-gray-800">{numSelected}</span></p>
                        </div>

                        <div className="mt-6">
                            <h3 className="text-lg font-semibold border-b pb-2 mb-3">Your Seats</h3>
                            <ul className="space-y-2">
                                {selectedSeats.map((seat) => (
                                    <li key={seat.id} className="flex justify-between text-sm py-1 border-b last:border-b-0">
                                        <span className="text-gray-700">{seat.sectionLabel}-{seat.rowIndex}</span>
                                        <span className="font-medium text-gray-800">${seat.priceTier.toFixed(2)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Footer / Call to Action */}
                    <div className="pt-4 border-t">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-xl font-semibold text-gray-500">Total:</span>
                            <span className="text-3xl font-bold text-red-600">${totalPrice.toFixed(2)}</span>
                        </div>
                        <button
                            onClick={handleProceedToPay}
                            className="w-full bg-red-500 text-white font-bold py-3 rounded-lg shadow-xl hover:bg-red-600 transition disabled:opacity-50"
                            disabled={numSelected === 0}
                        >
                            Proceed to Pay
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};
