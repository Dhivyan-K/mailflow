import { useEffect, useState } from "react";
import { Send, Plus, AlertCircle, LoaderCircle } from "lucide-react";

import SMTPConfig from "../components/SMTPConfig";
import RecipientForm from "../components/RecipientForm";
import RecipientCard from "../components/RecipientCard";
import EmailStats from "../components/EmailStats";
import SendResult from "../components/SendResult";
import APIKeyManager from "../components/APIKeyManager";

import {
  getSMTPConfig,
  sendSingleEmail,
  sendAllEmails,
} from "../services/api";

function Dashboard() {
  const [configured, setConfigured] = useState(false);
  const [savedEmail, setSavedEmail] = useState("");
  const [checkingSMTP, setCheckingSMTP] = useState(true);

  const [recipients, setRecipients] = useState([]);
  const [sendingIds, setSendingIds] = useState([]);
  const [sendingAll, setSendingAll] = useState(false);

  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  // Check SMTP configuration when dashboard loads
  useEffect(() => {
    const checkSMTP = async () => {
      try {
        const response = await getSMTPConfig();

        setConfigured(response.configured);
        setSavedEmail(response.email || "");
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(
            err.response?.data?.message ||
            "Unable to connect to backend."
          );
        }
      } finally {
        setCheckingSMTP(false);
      }
    };

    checkSMTP();
  }, []);

  // Add new recipient
  const handleAddRecipient = (email) => {
    const exists = recipients.some(
      (recipient) =>
        recipient.email.toLowerCase() === email.toLowerCase()
    );

    if (exists) {
      setError("This recipient has already been added.");
      return;
    }

    setError("");

    setRecipients((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${Math.random()}`,
        email,
        subject: "",
        content: "",
        status: "Ready",
        message: "",
      },
    ]);
  };

  // Update recipient fields
  const handleChangeRecipient = (id, field, value) => {
    setRecipients((previous) =>
      previous.map((recipient) =>
        recipient.id === id
          ? {
            ...recipient,
            [field]: value,
            status: "Ready",
            message: "",
          }
          : recipient
      )
    );
  };

  // Remove recipient
  const handleRemoveRecipient = (id) => {
    setRecipients((previous) =>
      previous.filter((recipient) => recipient.id !== id)
    );
  };

  // Update one recipient status
  const updateRecipientStatus = (id, status, message) => {
    setRecipients((previous) =>
      previous.map((recipient) =>
        recipient.id === id
          ? { ...recipient, status, message }
          : recipient
      )
    );
  };

  // Add result to recent activity
  const addResult = (result) => {
    setResults((previous) => [result, ...previous]);
  };

  // Individual email sending
  const handleSendSingle = async (recipient) => {
    if (!configured) {
      setError("Please configure your Gmail SMTP account first.");
      return;
    }

    if (!recipient.subject.trim() || !recipient.content.trim()) {
      setError(
        `Enter subject and content for ${recipient.email}.`
      );
      return;
    }

    setError("");
    setSendingIds((previous) => [...previous, recipient.id]);

    try {
      const response = await sendSingleEmail({
        email: recipient.email,
        subject: recipient.subject,
        content: recipient.content,
      });

      updateRecipientStatus(
        recipient.id,
        "Sent",
        response.message
      );

      addResult({
        email: recipient.email,
        status: "Sent",
        message: response.message,
      });
    } catch (err) {
      const message =
        err.response?.data?.message || "Email sending failed.";

      updateRecipientStatus(recipient.id, "Failed", message);

      addResult({
        email: recipient.email,
        status: "Failed",
        message,
      });
    } finally {
      setSendingIds((previous) =>
        previous.filter((id) => id !== recipient.id)
      );
    }
  };

  // Send all emails separately
  const handleSendAll = async () => {
    if (!configured) {
      setError("Please configure your Gmail SMTP account first.");
      return;
    }

    if (recipients.length === 0) {
      setError("Please add at least one recipient.");
      return;
    }

    const invalidRecipient = recipients.find(
      (recipient) =>
        !recipient.subject.trim() || !recipient.content.trim()
    );

    if (invalidRecipient) {
      setError(
        `Please complete subject and content for ${invalidRecipient.email}.`
      );
      return;
    }

    setError("");
    setSendingAll(true);

    try {
      const response = await sendAllEmails(
        recipients.map((recipient) => ({
          email: recipient.email,
          subject: recipient.subject,
          content: recipient.content,
        }))
      );

      // Update each recipient using the backend result
      response.results.forEach((result) => {
        const matchedRecipient = recipients.find(
          (recipient) => recipient.email === result.email
        );

        if (matchedRecipient) {
          updateRecipientStatus(
            matchedRecipient.id,
            result.status,
            result.message
          );
        }
      });

      // Add batch results to activity
      setResults((previous) => [
        ...response.results.map((result) => ({
          email: result.email,
          status: result.status,
          message: result.message,
        })).reverse(),
        ...previous,
      ]);

      setError(
        `Processing completed: ${response.sent} sent, ${response.failed} failed.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to process all emails."
      );
    } finally {
      setSendingAll(false);
    }
  };

  const total = recipients.length;

  const sent = recipients.filter(
    (recipient) => recipient.status === "Sent"
  ).length;

  const failed = recipients.filter(
    (recipient) => recipient.status === "Failed"
  ).length;

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-5 py-8">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-blue-600">
            WORKSPACE / DASHBOARD
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Email Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage recipients and send personalized emails with ease.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
          <p className="text-xs text-slate-400">SMTP Account</p>

          <p className="mt-1 font-semibold text-slate-800">
            {checkingSMTP
              ? "Checking..."
              : configured
                ? savedEmail
                : "Not configured"}
          </p>
        </div>
      </section>

      {/* Statistics */}
      <EmailStats
        total={total}
        sent={sent}
        failed={failed}
      />

      {/* SMTP Configuration */}
      <SMTPConfig
        configured={configured}
        savedEmail={savedEmail}
        onSaved={(email) => {
          setConfigured(true);
          setSavedEmail(email);
          setError("");
        }}
      />

      {/* API Key Management */}
      <APIKeyManager />

      {/* Recipient section */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Manage Recipients
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Add email addresses and prepare personalized messages.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Plus size={19} className="text-blue-600" />

            <h3 className="font-semibold text-slate-800">
              Add New Recipient
            </h3>
          </div>

          <RecipientForm onAdd={handleAddRecipient} />
        </div>

        {/* Error / Information message */}
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Recipient list */}
        {recipients.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Plus size={27} />
            </div>

            <h3 className="font-semibold text-slate-800">
              No recipients added
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Add your first recipient to start preparing emails.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-2">
              {recipients.map((recipient, index) => (
                <RecipientCard
                  key={recipient.id}
                  recipient={recipient}
                  index={index}
                  onChange={handleChangeRecipient}
                  onRemove={handleRemoveRecipient}
                  onSend={handleSendSingle}
                  sending={sendingIds.includes(recipient.id)}
                  disabled={sendingAll || !configured}
                />
              ))}
            </div>

            {/* Send All button */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-bold text-slate-900">
                  Ready to send all emails?
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                  {total} recipients · Each recipient receives their own message.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSendAll}
                disabled={
                  sendingAll ||
                  sendingIds.length > 0 ||
                  !configured ||
                  total === 0
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sendingAll ? (
                  <LoaderCircle size={19} className="animate-spin" />
                ) : (
                  <Send size={19} />
                )}

                {sendingAll ? "Sending All..." : "Send All Emails"}
              </button>
            </div>
          </>
        )}
      </section>

      {/* Results */}
      <SendResult results={results} />

      <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        MailFlow · Bulk Email Management
      </footer>
    </main>
  );
}

export default Dashboard;