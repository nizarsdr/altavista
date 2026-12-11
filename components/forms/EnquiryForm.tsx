"use client";

import { useId, useState } from "react";
import { company } from "@/content/site";

export type FormLabels = {
  name: string;
  email: string;
  phone: string;
  country: string;
  interest: string;
  interests: string[];
  budget: string;
  budgets: string[];
  message: string;
  consent: string;
  privacyLink: string;
  submit: string;
  sending: string;
  sent: string;
  sentText: string;
  error: string;
  notConfigured: string;
  required: string;
  optional: string;
  reference: string;
  discretion: string;
};

/**
 * Private enquiry form (Formspree). Hairline fields whose focus line wipes in.
 * GDPR: explicit consent checkbox linking to the privacy notice; a hidden
 * honeypot field filters bots without tracking. No data is stored client-side.
 */
export function EnquiryForm({ labels, reference, defaultMessage = "", compact = false }: { labels: FormLabels; reference?: string; defaultMessage?: string; compact?: boolean }) {
  const id = useId();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "unconfigured">("idle");
  const endpoint = company.formspreeEndpoint;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get("_gotcha")) return; // honeypot
    if (endpoint.includes("PLACEHOLDER")) {
      setState("unconfigured");
      return;
    }
    setState("sending");
    try {
      const res = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      setState(res.ok ? "sent" : "error");
      if (res.ok) form.reset();
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="rule-t py-10">
        <p className="t-heading">{labels.sent}</p>
        <p className="t-body mute mt-4 max-w-[46ch]">{labels.sentText}</p>
      </div>
    );
  }

  const f = (name: string) => `${id}-${name}`;
  return (
    <form onSubmit={onSubmit} noValidate={false} className="grid grid-cols-2 gap-x-[var(--gutter)] gap-y-8">
      {reference && <input type="hidden" name="reference" value={reference} />}
      <input type="hidden" name="_subject" value={reference ? `Enquiry ${reference}` : "Private enquiry"} />
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <Field id={f("name")} label={labels.name} className="col-span-2 md:col-span-1">
        <input id={f("name")} name="name" required autoComplete="name" className="av-input" />
      </Field>
      <Field id={f("email")} label={labels.email} className="col-span-2 md:col-span-1">
        <input id={f("email")} name="email" type="email" required autoComplete="email" className="av-input" />
      </Field>
      {!compact && (
        <Field id={f("phone")} label={`${labels.phone} (${labels.optional})`} className="col-span-2 md:col-span-1">
          <input id={f("phone")} name="phone" type="tel" autoComplete="tel" className="av-input" />
        </Field>
      )}
      <Field id={f("country")} label={labels.country} className={`col-span-2 ${compact ? "" : "md:col-span-1"}`}>
        <input id={f("country")} name="country" required autoComplete="country-name" className="av-input" />
      </Field>
      {!compact && (
        <>
          <Field id={f("interest")} label={labels.interest} className="col-span-2 md:col-span-1">
            <select id={f("interest")} name="interest" required defaultValue="" className="av-input appearance-none">
              <option value="" disabled>—</option>
              {labels.interests.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field id={f("budget")} label={labels.budget} className="col-span-2 md:col-span-1">
            <select id={f("budget")} name="budget" defaultValue="" className="av-input appearance-none">
              <option value="" disabled>—</option>
              {labels.budgets.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
        </>
      )}
      <Field id={f("message")} label={labels.message} className="col-span-2">
        <textarea id={f("message")} name="message" rows={compact ? 4 : 5} defaultValue={defaultMessage} className="av-input resize-y" />
      </Field>

      <label className="col-span-2 flex items-start gap-3">
        <input type="checkbox" name="consent" required className="av-check mt-1" />
        <span className="t-small mute">
          {labels.consent}{" "}
          <a href="#privacy" className="u-wipe text-[var(--fg)]">{labels.privacyLink}</a>.
        </span>
      </label>

      <div className="col-span-2 flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
        <button type="submit" className="btn" disabled={state === "sending"}>
          {state === "sending" ? labels.sending : labels.submit} <span className="btn-arrow" aria-hidden="true" />
        </button>
        <p className="t-mono mute max-w-[38ch]">{labels.discretion}</p>
      </div>
      <div aria-live="polite" className="col-span-2">
        {state === "error" && <p className="t-small">{labels.error} {company.email}</p>}
        {state === "unconfigured" && <p className="t-small">{labels.notConfigured}</p>}
      </div>
    </form>
  );
}

function Field({ id, label, className = "", children }: { id: string; label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`av-field ${className}`}>
      <label htmlFor={id} className="t-label mute block">
        {label}
      </label>
      {children}
    </div>
  );
}
