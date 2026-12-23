
import { useEffect, useRef, useState } from "react";
import {
  KeyRound,
  Plus,
  Copy,
  Eye,
  EyeOff,
  Trash2,
  Check,
  Loader2,
  Clock,
} from "lucide-react";

import {
  generateAPIKey,
  getAllAPIKeys,
  deleteAPIKey,
} from "../services/api";

function APIKeyManager() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    appPassword: "",
  });

  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [visibleKeys, setVisibleKeys] = useState(() => new Set());
  const [copiedKeys, setCopiedKeys] = useState(() => new Set());
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const copyTimeouts = useRef(new Map());

  // Fetch API Keys
  const fetchAPIKeys = async () => {
    try {
      const response = await getAllAPIKeys();
      setApiKeys(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch API Keys"
      );
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadAPIKeys = async () => {
      try {
        const response = await getAllAPIKeys();
        if (!cancelled) {
          setApiKeys(response.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to fetch API Keys"
          );
        }
      } finally {
        if (!cancelled) {
          setFetching(false);
        }
      }
    };

    loadAPIKeys();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () => () => {
      copyTimeouts.current.forEach((timeout) => window.clearTimeout(timeout));
    },
    []
  );

  // Handle Input Changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Generate API Key
  const handleGenerate = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await generateAPIKey(formData);

      setSuccess("API Key generated successfully!");

      setFormData({
        name: "",
        email: "",
        appPassword: "",
      });

      setFetching(true);
      await fetchAPIKeys();
    } catch (err) {
      setError(
        err.response?.data?.message || "API Key generation failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleVisibility = (id) => {
    setVisibleKeys((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Copy API Key
  const handleCopy = async (item) => {
    try {
      await navigator.clipboard.writeText(item.apiKey);

      setCopiedKeys((current) => new Set(current).add(item._id));
      window.clearTimeout(copyTimeouts.current.get(item._id));
      const timeout = window.setTimeout(() => {
        setCopiedKeys((current) => {
          const next = new Set(current);
          next.delete(item._id);
          return next;
        });
        copyTimeouts.current.delete(item._id);
      }, 2000);
      copyTimeouts.current.set(item._id, timeout);
    } catch {
      setError("Unable to copy API Key");
    }
  };

  // Delete API Key
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this API Key?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteAPIKey(id);
      setSuccess("API Key deleted successfully!");
      setFetching(true);
      await fetchAPIKeys();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete API Key"
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <KeyRound size={24} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              API Key Management
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Generate and manage your email sending API keys.
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Generate API Key */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <Plus className="text-blue-600" size={22} />

          <div>
            <h3 className="font-semibold text-slate-800">
              Generate New API Key
            </h3>
            <p className="text-sm text-slate-500">
              Connect your Gmail account and create a new key.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              API Key Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. My Website"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Gmail Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="yourname@gmail.com"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Gmail App Password
            </label>

            <input
              type="password"
              name="appPassword"
              value={formData.appPassword}
              onChange={handleChange}
              placeholder="Enter your Gmail App Password"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-2 text-xs text-slate-500">
              Use your Gmail App Password, not your regular Gmail password.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Plus size={18} />
                Generate API Key
              </>
            )}
          </button>
        </form>
      </section>

      {/* API Keys List */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-800">
              Your API Keys
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Manage your generated API keys.
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-600">
            {apiKeys.length} Keys
          </span>
        </div>

        {fetching ? (
          <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-blue-600" size={28} />
          </div>
        ) : apiKeys.length === 0 ? (
          <div className="py-10 text-center">
            <KeyRound
              size={36}
              className="mx-auto mb-3 text-slate-300"
            />
            <p className="font-medium text-slate-700">
              No API Keys Found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Generate your first API Key to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {apiKeys.map((item) => (
              <div
                key={item._id}
                className="flex min-w-0 flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-3">
                    <h4 className="font-semibold text-slate-800">
                      {item.name}
                    </h4>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                      Active
                    </span>
                  </div>

                  <p className="text-sm text-slate-500">
                    Gmail: {item.smtpConfig?.email || "Not available"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                    <span>
                      Created:{" "}
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock size={13} />
                      Last used:{" "}
                      {item.lastUsedAt
                        ? new Date(item.lastUsedAt).toLocaleDateString()
                        : "Never"}
                    </span>
                  </div>

                  <div className="mt-4 flex min-w-0 items-center gap-2">
                    <code className="min-w-0 flex-1 break-all rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                      {visibleKeys.has(item._id)
                        ? item.apiKey
                        : "••••••••••••••••••••••••"}
                    </code>
                    <button
                      type="button"
                      onClick={() => toggleVisibility(item._id)}
                      aria-label={
                        visibleKeys.has(item._id)
                          ? `Hide ${item.name} API key`
                          : `Show ${item.name} API key`
                      }
                      title={
                        visibleKeys.has(item._id)
                          ? "Hide API key"
                          : "Show API key"
                      }
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50"
                    >
                      {visibleKeys.has(item._id) ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    {copiedKeys.has(item._id) ? (
                      <Check size={16} />
                    ) : (
                      <Copy size={16} />
                    )}
                    {copiedKeys.has(item._id) ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default APIKeyManager;
