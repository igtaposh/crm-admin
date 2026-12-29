import Popup from "./Popup";
import Button from "./Button";
import ErrorMessage from "./Error";
export default function Confirm({
  title,
  children,
  busy,
  error,
  close,
  confirm,
}: {
  title: string;
  children: React.ReactNode;
  busy: boolean;
  error: string;
  close: () => void;
  confirm: () => void;
}) {
  return (
    <Popup
      title={title}
      close={() => {
        if (!busy) close();
      }}
    >
      <div className="space-y-5">
        <div className="text-muted">{children}</div>
        <ErrorMessage text={error} />
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={(e) => e.currentTarget.closest("dialog")?.requestClose()}
          >
            Cancel
          </Button>
          <Button type="button" loading={busy} onClick={confirm}>
            Confirm
          </Button>
        </div>
      </div>
    </Popup>
  );
}
