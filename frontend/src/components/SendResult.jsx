import { CheckCircle2, XCircle, Activity } from "lucide-react";

function SendResult({ results }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Activity size={20} />
        </div>

        <div>
          <h2 className="font-bold text-slate-900">Sending Results</h2>
          <p className="text-xs text-slate-500">
            Recent email delivery status
          </p>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
          <Activity className="mx-auto mb-3 text-slate-300" size={30} />

          <p className="text-sm font-medium text-slate-600">
            No email activity yet
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Your sending results will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((result, index) => (
            <div
              key={`${result.email}-${index}`}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
            >
              <div className="flex min-w-0 items-start gap-3">
                {result.status === "Sent" ? (
                  <CheckCircle2
                    size={19}
                    className="mt-0.5 shrink-0 text-green-600"
                  />
                ) : (
                  <XCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-red-500"
                  />
                )}

                <div className="min-w-0">
                  <p className="break-all text-sm font-semibold text-slate-800">
                    {result.email}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {result.message}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 text-xs font-bold ${
                  result.status === "Sent"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {result.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default SendResult;