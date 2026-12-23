import { useState, useEffect } from "react";
import { Mail, LockKeyhole, Save, CheckCircle2 } from "lucide-react";
import { saveSMTPConfig } from "../services/api";

function SMTPConfig({ configured, savedEmail, onSaved }) {
    const [email, setEmail] = useState(savedEmail || "");
    const [appPassword, setAppPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        setEmail(savedEmail || "");
    }, [savedEmail]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!email.trim() || !appPassword.trim()) {
            setError("Please enter Gmail ID and App Password.");
            return;
        }

        try {
            setLoading(true);

            const response = await saveSMTPConfig({
                email: email.trim(),
                appPassword: appPassword.trim(),
            });

            setMessage(response.message);
            setAppPassword("");

            onSaved(response.email);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save SMTP configuration."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">
                        SMTP Configuration
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Connect your Gmail account to send emails.
                    </p>
                </div>

                {configured && (
                    <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                        <CheckCircle2 size={14} />
                        Connected
                    </span>
                )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Gmail Address
                    </label>

                    <div className="relative">
                        <Mail
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="yourname@gmail.com"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Gmail App Password
                    </label>

                    <div className="relative">
                        <LockKeyhole
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="password"
                            value={appPassword}
                            onChange={(e) => setAppPassword(e.target.value)}
                            placeholder="Enter your 16-character App Password"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                            required
                        />
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                        Use your Gmail App Password, not your normal Gmail password.
                    </p>
                </div>

                {message && (
                    <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                    <Save size={17} />
                    {loading ? "Saving..." : "Save Configuration"}
                </button>
            </form>
        </section>
    );
}

export default SMTPConfig;