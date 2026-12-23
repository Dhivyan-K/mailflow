
import {
  Users,
  CheckCircle2,
  XCircle,
  Mail,
} from "lucide-react";

function EmailStats({ total, sent, failed }) {
  const stats = [
    {
      label: "Total Recipients",
      value: total,
      icon: Users,
      style: "bg-blue-50 text-blue-600",
    },
    {
      label: "Emails Sent",
      value: sent,
      icon: CheckCircle2,
      style: "bg-green-50 text-green-600",
    },
    {
      label: "Failed Emails",
      value: failed,
      icon: XCircle,
      style: "bg-red-50 text-red-600",
    },
    {
      label: "Remaining",
      value: total - sent - failed,
      icon: Mail,
      style: "bg-violet-50 text-violet-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div
              className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${stat.style}`}
            >
              <Icon size={20} />
            </div>

            <p className="text-sm text-slate-500">
              {stat.label}
            </p>

            <h3 className="mt-1 text-2xl font-bold text-slate-900">
              {stat.value}
            </h3>
          </div>
        );
      })}
    </div>
  );
}

export default EmailStats;
