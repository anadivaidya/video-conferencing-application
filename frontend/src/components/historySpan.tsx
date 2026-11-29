export interface HistorySpanProps {
  meetingCode: string;
  date?: string | Date;
}

export default function HistorySpan({ meetingCode, date }: HistorySpanProps) {
  const normalized = meetingCode.trim().toLowerCase();
  const formattedDate = date
    ? new Date(date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D5DACF] bg-white px-4 py-3 text-sm text-[#222722]">
      <span className="min-w-0 flex-1 truncate font-inter font-medium">
        {normalized}
      </span>
      {formattedDate && (
        <span className="shrink-0 text-xs text-[#555E56] tabular-nums">
          {formattedDate}
        </span>
      )}
    </div>
  );
}