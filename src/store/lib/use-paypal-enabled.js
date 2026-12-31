import { useEffect, useState } from "react";
import { getStoreSettings } from "../../api/settings";
import { USE_MOCK } from "../../config/app";

// The admin switches PayPal on or off in Ajustes; the store reads it from the API, not from a build variable.
let cached = null;

/** The public store settings, or null until they load. */
function useStoreSettingsOnce() {
  const [settings, setSettings] = useState(cached);
  useEffect(() => {
    let alive = true;
    getStoreSettings()
      .then((s) => {
        cached = s;
        if (alive) setSettings(s);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return settings;
}

/** True when customers can pay with PayPal. Demo mode always shows it. */
export function usePaypalEnabled() {
  const settings = useStoreSettingsOnce();
  return USE_MOCK || settings?.paypalEnabled === true;
}

/** Córdobas per US$ the admin set in Ajustes, or null until it loads. */
export function useExchangeRate() {
  return useStoreSettingsOnce()?.exchangeRateNio ?? null;
}

/** Called after the admin changes the flag, so the next checkout reads it again. */
export const forgetPaypalEnabled = () => {
  cached = null;
};
