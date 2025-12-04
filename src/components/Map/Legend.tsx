import type { LegendItemProps } from "../../types";
import { cn } from "../../utils/cn";

export const LegendItem: React.FC<LegendItemProps> = ({ color, label, isTextWhite = false }) => (
    <div className="flex items-center">
        <div className={cn("w-3 h-3 rounded-full mr-2", color, isTextWhite && 'ring-1 ring-black')}></div>
        <span className={cn("text-gray-700", isTextWhite && 'text-white')}>{label}</span>
    </div>
);