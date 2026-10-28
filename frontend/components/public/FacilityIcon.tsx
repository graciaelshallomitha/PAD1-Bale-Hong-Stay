// components/public/FacilityIcon.tsx
import MaskIcon from "@/components/ui/MaskIcon";
import { getFacilityIcon } from "@/lib/constants/facility-icons";

export default function FacilityIcon({ name, className = "h-8 w-8" }: { name: string; className?: string }) {
  return <MaskIcon src={getFacilityIcon(name)} className={className} />;
} 