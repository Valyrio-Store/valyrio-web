import { useEffect, useState } from "react";
import { getStoreSettings } from "../../api/settings";
import { USE_MOCK } from "../../config/app";

// The admin switches PayPal on or off in Ajustes; the store reads it from the API, not from a build variable.
let cached = null;

/** True when customers can pay with PayPal. Demo mode always shows it. */
export function usePaypalEnabled() {
  const [enabled, setEnabled] = useState(cached ?? USE_MOCK);
  useEffect(() => {
    if (USE_MOCK) return;
    let alive = true;
    getStoreSettings()
      .then((s) => {
        cached = s.paypalEnabled === true;
        if (alive) setEnabled(cached);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return enabled;
}

/** Called after the admin changes the flag, so the next checkout reads it again. */
export const forgetPaypalEnabled = () => {
  cached = null;
};
