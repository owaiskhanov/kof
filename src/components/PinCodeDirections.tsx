import { useState } from "react";
import { brand } from "@/content";

const warehouseOrigin = `${brand.addressLines.join(", ")}, India`;

export function PinCodeDirections() {
  const [pinCode, setPinCode] = useState("");
  const destination = pinCode ? `${pinCode}, Mumbai, Maharashtra, India` : "";

  return (
    <div className="rounded-2xl border border-cream-300/80 bg-cream-100/70 p-4">
      <p className="text-[11px] font-medium tracking-[0.18em] text-ink-500 uppercase">
        Directions by PIN code
      </p>
      <p id="pin-directions-help" className="mt-2 text-sm leading-relaxed text-ink-500">
        Enter a 6-digit PIN to see the driving route and ETA in Google Maps. The estimate is for the
        PIN-code area, not an exact doorstep address.
      </p>

      <form
        action="https://www.google.com/maps/dir/"
        method="get"
        target="_blank"
        className="mt-4 flex flex-col gap-2 sm:flex-row"
      >
        <input type="hidden" name="api" value="1" />
        <input type="hidden" name="origin" value={warehouseOrigin} />
        <input type="hidden" name="destination" value={destination} />
        <input type="hidden" name="travelmode" value="driving" />
        <label className="sr-only" htmlFor="mumbai-pin-code">
          Mumbai PIN code
        </label>
        <input
          id="mumbai-pin-code"
          type="text"
          inputMode="numeric"
          autoComplete="postal-code"
          pattern="[0-9]{6}"
          maxLength={6}
          placeholder="e.g. 400102"
          value={pinCode}
          onChange={(event) => setPinCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
          aria-describedby="pin-directions-help"
          required
          className="min-w-0 flex-1 rounded-full border border-cream-300 bg-cream-50 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-mango-600 focus:outline-2 focus:outline-offset-2 focus:outline-mango-600"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-ink-900 px-5 py-3 text-sm font-medium text-cream-50 transition-colors hover:bg-mango-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mango-600"
        >
          Show route and ETA
        </button>
      </form>
      <p className="mt-2 text-xs text-ink-400">Your PIN code is sent to Google Maps to build the route.</p>
    </div>
  );
}
