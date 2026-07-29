import Cookies from "js-cookie";
import { API_BASE_URL as BASE_URL } from "../config";

function authHeaders(): Record<string, string> {
  const token = Cookies.get("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export interface EsewaInitiatePayload {
  orderId: string;
  amount: number;
  taxAmount?: number;
}

export interface EsewaFormResponse {
  success: boolean;
  formUrl: string;
  payload: Record<string, string>;
}

// POST /api/v1/payments/esewa/initiate -> the backend signs the eSewa ePay v2
// form fields server-side (the merchant secret never reaches the browser).
// The response is a formUrl + payload meant to be auto-submitted as a POST
// form, which redirects the browser into eSewa's real payment gateway.
export const initiateEsewaPayment = async (payload: EsewaInitiatePayload): Promise<EsewaFormResponse> => {
  const res = await fetch(`${BASE_URL}/payments/esewa/initiate`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to start eSewa payment");
  return data as EsewaFormResponse;
};

// GET /api/v1/payments/esewa/verify?orderId=... -> confirms payment directly
// with eSewa's server-to-server status API (never trust the redirect alone).
export const verifyEsewaPayment = async (orderId: string) => {
  const token = Cookies.get("token");
  const res = await fetch(`${BASE_URL}/payments/esewa/verify?orderId=${encodeURIComponent(orderId)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to verify eSewa payment");
  return data as { success: boolean; status: string; paid: boolean };
};

// Builds and auto-submits a hidden HTML form to POST the signed payload to
// eSewa's gateway, which then redirects the browser there (full-page nav,
// no WebView workaround needed like the Flutter app required).
export const submitToEsewa = (formUrl: string, payload: Record<string, string>) => {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = formUrl;

  for (const [key, value] of Object.entries(payload)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = value;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
};
