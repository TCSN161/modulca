import { TRASH_DAYS, isRetentionEnabled } from "@/features/retention/purge";
import { TrashPage } from "@/features/trash/TrashPage";

/** /dashboard/trash: deleted projects, with a way to bring them back. The term is shown only while the daily cleaning is on. */
export default function Page() {
  return <TrashPage keepDays={isRetentionEnabled() ? TRASH_DAYS : null} />;
}
