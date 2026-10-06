import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";

type LogoutDialogProps = {
  open: boolean;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

// Thin wrapper: only the wording is specific to logout.
export default function LogoutDialog(props: LogoutDialogProps) {
  return (
    <ConfirmDialog
      {...props}
      title="Logout"
      description="Apakah Anda yakin ingin keluar dari halaman admin?"
      confirmLabel="Log Out"
    />
  );
} 