import * as React from "react";
import { ArrowRight, CheckCircle2, Loader2, PackageCheck, Send, Ship, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { Toaster, toast } from "sonner";
import { shouldLoadTurnstile, TURNSTILE_SITE_KEY, WEBFLOW_FORM_META, WEBFLOW_FORMS_ENDPOINT } from "@/lib/webflow";

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "error-callback": () => void;
          theme?: "light" | "dark" | "auto";
        },
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

const services = ["CFS", "Breakbulk", "Project Logistics", "Warehousing", "Multimodal Transport"];
const cargoTypes = ["Containerized cargo", "Breakbulk / heavy lift", "Palletized goods", "Machinery", "Bulk commodity", "Temperature-sensitive", "Other"];
const timelines = ["Immediate", "This week", "This month", "Planning ahead"];
const modes = [
  {
    id: "contact",
    label: "Contact",
    icon: Send,
    description: "Fast question or callback request.",
  },
  {
    id: "quote",
    label: "Quote flow",
    icon: Ship,
    description: "Service, route, timeline, and cargo basics.",
  },
  {
    id: "intake",
    label: "Shipment intake",
    icon: PackageCheck,
    description: "Detailed operational intake for complex cargo.",
  },
] as const;

type Mode = (typeof modes)[number]["id"];

const schema = z.object({
  mode: z.enum(["contact", "quote", "intake"]),
  name: z.string().min(2, "Enter your name."),
  company: z.string().optional(),
  email: z.email("Enter a valid email."),
  phone: z.string().min(7, "Enter a reachable phone number."),
  service: z.string().min(1, "Select a service."),
  cargoType: z.string().optional(),
  origin: z.string().optional(),
  destination: z.string().optional(),
  timeline: z.string().optional(),
  weight: z.string().optional(),
  dimensions: z.string().optional(),
  cargoValue: z.string().optional(),
  hazardous: z.string().optional(),
  message: z.string().min(8, "Add a short message."),
  consent: z.literal(true, {
    error: "Confirm that Autoports can contact you about this request.",
  }),
  turnstileToken: z.string().optional(),
});

type FormData = z.infer<typeof schema>;
type FormState = Omit<FormData, "consent"> & { consent: boolean };
type Errors = Partial<Record<keyof FormState, string>>;

const webflowFieldNames: Partial<Record<keyof FormState, string>> = {
  name: "Name",
  company: "Company",
  email: "Email Address",
  phone: "Phone no",
  service: "Services",
  cargoType: "Cargo Type",
  origin: "Origin",
  destination: "Destination",
  timeline: "Timeline",
  weight: "Estimated Weight",
  dimensions: "Dimensions / Units",
  cargoValue: "Cargo Value / Insurance Notes",
  hazardous: "Hazardous or Special Handling",
  message: "Description",
  consent: "Consent",
  mode: "Request Mode",
};

const initialForm: FormState = {
  mode: "quote",
  name: "",
  company: "",
  email: "",
  phone: "",
  service: "CFS",
  cargoType: "",
  origin: "",
  destination: "",
  timeline: "",
  weight: "",
  dimensions: "",
  cargoValue: "",
  hazardous: "",
  message: "",
  consent: false,
  turnstileToken: "",
};

function Field({
  id,
  label,
  error,
  children,
}: {
  id: keyof FormState;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  const errorId = `${id}-error`;
  return (
    <label className="field" htmlFor={id} data-invalid={error ? "true" : undefined}>
      <span>{label}</span>
      {children}
      {error ? <small id={errorId}>{error}</small> : null}
    </label>
  );
}

function TextInput({
  id,
  value,
  type = "text",
  onChange,
  placeholder,
  error,
}: {
  id: keyof FormState;
  value: string;
  type?: string;
  placeholder?: string;
  error?: string;
  onChange: (id: keyof FormState, value: string) => void;
}) {
  return (
    <input
      id={id}
      name={id}
      type={type}
      value={value}
      placeholder={placeholder}
      aria-invalid={error ? "true" : "false"}
      aria-describedby={error ? `${id}-error` : undefined}
      onChange={(event) => onChange(id, event.target.value)}
    />
  );
}

function SelectField({
  id,
  value,
  options,
  onChange,
  error,
}: {
  id: keyof FormState;
  value?: string;
  options: string[];
  error?: string;
  onChange: (id: keyof FormState, value: string) => void;
}) {
  return (
    <select
      id={id}
      name={id}
      value={value || ""}
      aria-invalid={error ? "true" : "false"}
      aria-describedby={error ? `${id}-error` : undefined}
      onChange={(event) => onChange(id, event.target.value)}
    >
      <option value="">Select an option</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export default function LeadCaptureForm({ defaultMode = "quote" }: { defaultMode?: Mode }) {
  const [form, setForm] = React.useState<FormState>({ ...initialForm, mode: defaultMode });
  const [errors, setErrors] = React.useState<Errors>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [complete, setComplete] = React.useState(false);
  const widgetRef = React.useRef<string | null>(null);
  const turnstileRef = React.useRef<HTMLDivElement | null>(null);

  const currentMode = modes.find((mode) => mode.id === form.mode) ?? modes[1];
  const requiresQuoteFields = form.mode === "quote" || form.mode === "intake";
  const requiresIntakeFields = form.mode === "intake";

  React.useEffect(() => {
    if (!shouldLoadTurnstile(window.location.hostname)) {
      return;
    }

    const scriptId = "turnstile-api";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const interval = window.setInterval(() => {
      if (window.turnstile && turnstileRef.current && !widgetRef.current) {
        widgetRef.current = window.turnstile.render(turnstileRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "auto",
          callback: (token) => setForm((current) => ({ ...current, turnstileToken: token })),
          "error-callback": () => {
            setForm((current) => ({ ...current, turnstileToken: "" }));
          },
        });
        window.clearInterval(interval);
      }
    }, 300);

    return () => window.clearInterval(interval);
  }, []);

  function update(id: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [id]: value }));
    setErrors((current) => ({ ...current, [id]: undefined }));
  }

  function setMode(mode: Mode) {
    setForm((current) => ({ ...current, mode }));
    setErrors({});
  }

  async function submit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = schema.safeParse(form);

    if (!parsed.success) {
      const nextErrors: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormState;
        nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      toast.error("Please review the highlighted fields.");
      return;
    }

    setSubmitting(true);
    setComplete(false);

    try {
      const fields = Object.entries(parsed.data).reduce<Record<string, string>>((acc, [key, value]) => {
        if (key === "turnstileToken") return acc;
        if (value === undefined || value === null || value === "") return acc;
        acc[webflowFieldNames[key as keyof FormState] ?? key] = String(value);
        return acc;
      }, {});

      if (parsed.data.turnstileToken) {
        fields["cf-turnstile-response"] = parsed.data.turnstileToken;
        fields["g-recaptcha-response"] = parsed.data.turnstileToken;
      }

      const meta = WEBFLOW_FORM_META[parsed.data.mode];
      const body = new URLSearchParams();
      body.set("name", meta.name);
      body.set("pageId", meta.pageId);
      body.set("elementId", meta.elementId);
      body.set("source", window.location.href);
      body.set("test", "false");
      body.set("dolphin", "false");
      Object.entries(fields).forEach(([key, value]) => body.set(`fields[${key}]`, value));

      const response = await fetch(WEBFLOW_FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          Accept: "application/json",
        },
        body,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.msg || result?.message || "Webflow rejected the submission.");
      }
      setComplete(true);
      toast.success("Request received. Autoports will follow up.");
      setForm({ ...initialForm, mode: form.mode, service: form.service });
      if (widgetRef.current) window.turnstile?.reset(widgetRef.current);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="lead-shell" id="lead-form" data-testid="lead-form">
      <Toaster richColors position="top-right" />
      <div className="lead-tabs" role="group" aria-label="Lead form type">
        {modes.map((mode) => {
          const Icon = mode.icon;
          return (
            <button
              key={mode.id}
              type="button"
              aria-pressed={form.mode === mode.id}
              data-testid={`lead-mode-${mode.id}`}
              className={form.mode === mode.id ? "active" : ""}
              onClick={() => setMode(mode.id)}
            >
              <Icon size={18} />
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>

      <div className="lead-intro">
        <div>
          <p>{currentMode.description}</p>
          <h2>{currentMode.label === "Contact" ? "Talk to Autoports" : "Build a clear logistics request"}</h2>
        </div>
        <ShieldCheck size={30} />
      </div>

      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field id="name" label="Name" error={errors.name}>
            <TextInput id="name" value={form.name} error={errors.name} onChange={update} />
          </Field>
          <Field id="company" label="Company">
            <TextInput id="company" value={form.company || ""} onChange={update} />
          </Field>
          <Field id="email" label="Email address" error={errors.email}>
            <TextInput id="email" type="email" value={form.email} error={errors.email} onChange={update} />
          </Field>
          <Field id="phone" label="Phone number" error={errors.phone}>
            <TextInput id="phone" type="tel" value={form.phone} error={errors.phone} onChange={update} />
          </Field>
        </div>

        <div className="form-grid">
          <Field id="service" label="Service" error={errors.service}>
            <SelectField id="service" value={form.service} options={services} error={errors.service} onChange={update} />
          </Field>
          {requiresQuoteFields ? (
            <>
              <Field id="cargoType" label="Cargo type">
                <SelectField id="cargoType" value={form.cargoType} options={cargoTypes} onChange={update} />
              </Field>
              <Field id="timeline" label="Timeline">
                <SelectField id="timeline" value={form.timeline} options={timelines} onChange={update} />
              </Field>
              <Field id="origin" label="Origin">
                <TextInput id="origin" value={form.origin || ""} placeholder="Port, warehouse, or city" onChange={update} />
              </Field>
              <Field id="destination" label="Destination">
                <TextInput id="destination" value={form.destination || ""} placeholder="City or country" onChange={update} />
              </Field>
            </>
          ) : null}
        </div>

        {requiresIntakeFields ? (
          <div className="form-grid intake">
            <Field id="weight" label="Estimated weight">
              <TextInput id="weight" value={form.weight || ""} placeholder="e.g. 6000 MT / 12 pallets" onChange={update} />
            </Field>
            <Field id="dimensions" label="Dimensions / units">
              <TextInput id="dimensions" value={form.dimensions || ""} placeholder="L x W x H or container count" onChange={update} />
            </Field>
            <Field id="cargoValue" label="Cargo value / insurance notes">
              <TextInput id="cargoValue" value={form.cargoValue || ""} onChange={update} />
            </Field>
            <Field id="hazardous" label="Hazardous or special handling">
              <SelectField id="hazardous" value={form.hazardous} options={["No", "Yes", "Not sure"]} onChange={update} />
            </Field>
          </div>
        ) : null}

        <Field id="message" label={form.mode === "contact" ? "Message" : "Cargo notes / request details"} error={errors.message}>
          <textarea
            id="message"
            name="message"
            value={form.message}
            aria-invalid={errors.message ? "true" : "false"}
            aria-describedby={errors.message ? "message-error" : undefined}
            rows={5}
            onChange={(event) => update("message", event.target.value)}
          />
        </Field>

        <label className="consent" data-invalid={errors.consent ? "true" : undefined}>
          <input
            type="checkbox"
            checked={form.consent === true}
            aria-describedby={errors.consent ? "consent-error" : undefined}
            onChange={(event) => {
              setForm((current) => ({ ...current, consent: event.target.checked }));
              setErrors((current) => ({ ...current, consent: undefined }));
            }}
          />
          <span>Autoports can contact me about this request using the details provided.</span>
        </label>
        {errors.consent ? <small className="consent-error" id="consent-error">{errors.consent}</small> : null}

        <div className="captcha-row">
          <div ref={turnstileRef} />
          <span>Protected by anti-spam checks. Your details go directly to the Autoports team.</span>
        </div>

        <button className="submit" type="submit" disabled={submitting}>
          {submitting ? <Loader2 className="spin" size={18} /> : <ArrowRight size={18} />}
          {submitting ? "Submitting..." : "Send request"}
        </button>

        {complete ? (
          <div className="success" role="status">
            <CheckCircle2 size={20} />
            <span>Request received. The Autoports team will follow up using your contact details.</span>
          </div>
        ) : null}
      </form>
    </div>
  );
}
