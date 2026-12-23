
import {
  Mail,
  Trash2,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock3,
  LoaderCircle,
} from "lucide-react";

function RecipientCard({
  recipient,
  index,
  onChange,
  onRemove,
  onSend,
  sending,
  disabled,
}) {
  const statusStyles = {
    Ready: "bg-slate-100 text-slate-600",
    Sent: "bg-green-50 text-green-700",
    Failed: "bg-red-50 text-red-600",
  };

  const updateField = (field, value) => {
    onChange(recipient.id, field, value);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">

      {/* Header */}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Mail size={19} />
          </div>

          <div className="min-w-0">
            <h3 className="font-bold text-slate-900">
              Recipient {index + 1}
            </h3>

            <p className="max-w-full truncate text-xs text-slate-500">
              {recipient.email}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              statusStyles[recipient.status] || statusStyles.Ready
            }`}
          >
            {recipient.status === "Sent" ? (
              <CheckCircle2 size={13} />
            ) : recipient.status === "Failed" ? (
              <AlertCircle size={13} />
            ) : (
              <Clock3 size={13} />
            )}

            {recipient.status}
          </span>

          <button
            type="button"
            onClick={() => onRemove(recipient.id)}
            disabled={sending}
            title="Remove recipient"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      {/* Subject */}
      <div className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Subject
          </label>

          <input
            type="text"
            value={recipient.subject}
            onChange={(e) =>
              updateField("subject", e.target.value)
            }
            placeholder="Enter email subject"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </div>

        {/* Email Content */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Email Content
          </label>

          <textarea
            rows="4"
            value={recipient.content}
            onChange={(e) =>
              updateField("content", e.target.value)
            }
            placeholder="Write your message here..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </div>

        {/* Sending Message */}
        {recipient.message && (
          <p
            className={`rounded-lg p-3 text-xs ${
              recipient.status === "Failed"
                ? "bg-red-50 text-red-600"
                : "bg-green-50 text-green-700"
            }`}
          >
            {recipient.message}
          </p>
        )}

        {/* Individual Send */}
        <button
          type="button"
          onClick={() => onSend(recipient)}
          disabled={disabled || sending}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <Send size={17} />
          )}

          {sending
            ? "Sending..."
            : "Send Individual Email"}
        </button>
      </div>
    </div>
  );
}

export default RecipientCard;
