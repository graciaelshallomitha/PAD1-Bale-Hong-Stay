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
  { key: "linkTraveloka", label: "Link Traveloka", numeric: false },
  { key: "linkAgoda", label: "Link Agoda", numeric: false },
  { key: "linkTiketcom", label: "Link Tiket.com", numeric: false },
];

const STATUS_OPTIONS: { value: RoomStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "unavailable", label: "Not Available" },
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

        {/* Radio group: two buttons of 184 x 35 with the same shape as the input fields (radius 6),
            the selected one is filled green.
            Real <input type="radio"> elements give us arrow-key navigation and
            the right screen-reader behaviour for free. */}
        <fieldset>
          <legend className="mb-0.5 p-0 text-[18px] leading-6 text-forest">Status</legend>

          <div className="flex flex-wrap gap-3">
            {STATUS_OPTIONS.map(({ value, label }) => {
              const isSelected = room.status === value;

              return (
                <label
                  key={value}
                  className={`relative flex h-[35px] w-[184px] cursor-pointer items-center justify-center rounded-[6px] border text-[18px] leading-none font-medium transition focus-within:ring-2 focus-within:ring-forest/30 focus-within:ring-offset-2 ${
                    isSelected
                      ? "border-[#4F7060] bg-[#4F7060] text-white"
                      : "border-forest bg-transparent text-forest hover:bg-forest/5"
                  }`}
                >
                  <input
                    type="radio"
                    name="room-status"
                    value={value}
                    checked={isSelected}
                    onChange={() => onStatusChange(value)}
                    className="sr-only"
                  />
                  {label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <FacilitiesField
          facilities={room.facilities}
          onAdd={onAddFacility}
          onRemove={onRemoveFacility}
        />
      </div>

      <div className="mt-10">
        <ImagesField images={room.images} error={errors.images} onAdd={onAddImages} onRemove={onRemoveImage} />
      </div>
    </div>
  );
} 