export const WEBFLOW_SITE_ID = "67225228bdbde66b696d4c58";
export const WEBFLOW_FORMS_ENDPOINT = `https://webflow.com/api/v1/form/${WEBFLOW_SITE_ID}`;
export const TURNSTILE_SITE_KEY = "0x4AAAAAAAQTptj2So4dx43e";
export const TURNSTILE_ALLOWED_HOSTS = ["autoportsfreight.com", "www.autoportsfreight.com"];
export const GOOGLE_TAG_ID = "G-MD9092QK0R";

export function shouldLoadTurnstile(hostname: string) {
  return TURNSTILE_ALLOWED_HOSTS.includes(hostname);
}

export const WEBFLOW_FORM_META = {
  contact: {
    name: "Contact Form",
    pageId: "67225228bdbde66b696d4ce4",
    elementId: "6cc0bc61-570f-089e-ae60-d6e901cf0317",
  },
  quote: {
    name: "Request Form",
    pageId: "67225228bdbde66b696d4cce",
    elementId: "4879f7ae-3f57-8d2d-be2d-217176c80692",
  },
  intake: {
    name: "Request Form",
    pageId: "67225228bdbde66b696d4cce",
    elementId: "4879f7ae-3f57-8d2d-be2d-217176c80692",
  },
} as const;

type Primitive = string | number | boolean | null | undefined;
type Payload = Record<string, Primitive | Record<string, Primitive>>;

export function flattenForWebflow(payload: Payload) {
  const params = new URLSearchParams();

  Object.entries(payload).forEach(([key, value]) => {
    if (value && typeof value === "object") {
      Object.entries(value).forEach(([nestedKey, nestedValue]) => {
        if (nestedValue !== undefined && nestedValue !== null) {
          params.append(`${key}[${nestedKey}]`, String(nestedValue));
        }
      });
      return;
    }

    if (value !== undefined && value !== null) {
      params.append(key, String(value));
    }
  });

  return params;
}
