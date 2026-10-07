import EditableField from "@/components/admin/rooms/EditableField";
import FacilitiesField from "@/components/admin/rooms/FacilitiesField";
import ImagesField from "@/components/admin/rooms/ImagesField";
import type {
  Facility,
  FieldErrors,
  FieldKey,
  Room,
  RoomImage,
  RoomStatus,
} from "@/lib/admin/rooms";

const TEXT_FIELDS: { key: FieldKey; label: string; numeric: boolean }[] = [
  { key: "name", label: "Nama Rooms", numeric: false },
  { key: "bedType", label: "Jenis Kasur", numeric: false },
  { key: "capacity", label: "Kapasitas", numeric: true },
  { key: "pricePerDay", label: "Harga /hari", numeric: true },
  { key: "pricePerWeek", label: "Harga /minggu", numeric: true },
  { key: "pricePerMonth", label: "Harga /bulan", numeric: true },
];

type RoomFormProps = {
  room: Room;
  errors: FieldErrors;
  onFieldChange: (key: FieldKey, value: string) => void;
  onStatusChange: (status: RoomStatus) => void;
  onAddFacility: (label: string) => void;
  onRemoveFacility: (facility: Facility) => void;
  onAddImages: (files: File[]) => void;
  onRemoveImage: (image: RoomImage) => void;
};

export default function RoomForm({
  room,
  errors,
  onFieldChange,
  onStatusChange,
  onAddFacility,
  onRemoveFacility,
  onAddImages,
  onRemoveImage,
}: RoomFormProps) {
  return (
    <div>
      <div className="max-w-[520px] space-y-2.5">
        {TEXT_FIELDS.map(({ key, label, numeric }) => (
          <EditableField
            key={key}
            id={`room-${key}`}
            label={label}
            value={room[key]}
            numeric={numeric}
            error={errors[key]}
            onChange={(value) => onFieldChange(key, value)}
          />
        ))}

        <div>
          <label htmlFor="room-status" className="mb-0.5 block text-[18px] leading-6 text-forest">
            Status
          </label>

          <div className="relative">
            <select
              id="room-status"
              value={room.status}
              onChange={(event) => onStatusChange(event.target.value as RoomStatus)}
              className="h-[43px] w-full appearance-none rounded-[6px] border border-forest bg-transparent px-4 pr-12 text-[18px] font-medium text-forest outline-none focus:ring-2 focus:ring-forest/20"
            >
              <option value="available">Tersedia</option>
              <option value="unavailable">Tidak Tersedia</option>
            </select>

            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-forest"
            >
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <FacilitiesField
          facilities={room.facilities}
          onAdd={onAddFacility}
          onRemove={onRemoveFacility}
        />
      </div>

      <div className="mt-10">
        <ImagesField images={room.images} onAdd={onAddImages} onRemove={onRemoveImage} />
      </div>
    </div>
  );
}