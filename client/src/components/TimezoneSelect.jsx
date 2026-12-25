import { useRef } from "react";

// The timezone this device is set to, like "America/Los_Angeles".
const deviceTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

// "America/Los_Angeles" becomes "Los Angeles". "UTC" has no city, so it stays "UTC".
function cityName(timezone) {
  const city = timezone.split("/").slice(1).join(", ") || timezone;
  return city.replaceAll("_", " ");
}

// "America/Los_Angeles" becomes "America". "Pacific/Fiji" becomes "Pacific Ocean".
function regionName(timezone) {
  if (!timezone.includes("/")) return "Other";
  const region = timezone.split("/")[0];
  return ["Atlantic", "Indian", "Pacific"].includes(region) ? `${region} Ocean` : region;
}

// Groups every timezone the browser knows by region: { Africa: [...], America: [...] }
// The current one is added too, in case the browser's list doesn't have it.
function timezonesByRegion(current) {
  const names = new Set([...Intl.supportedValuesOf("timeZone"), deviceTimezone]);
  if (current) names.add(current);

  const regions = {};
  for (const name of [...names].sort()) {
    const region = regionName(name);
    if (!regions[region]) regions[region] = [];
    regions[region].push(name);
  }
  return regions;
}

function TimezoneSelect({ value, onChange }) {
  const selectRef = useRef(null);
  const regions = timezonesByRegion(value);

  function pickDeviceTimezone() {
    onChange(deviceTimezone);
    // This button is about to disappear, so move keyboard focus to the dropdown.
    selectRef.current.focus();
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="timezone" className="text-sm font-medium">Timezone</label>
      <select
        id="timezone"
        ref={selectRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border p-2 rounded"
      >
        {!value && <option value="">Choose a timezone</option>}
        {Object.entries(regions).map(([region, timezones]) => (
          <optgroup key={region} label={region}>
            {timezones.map((timezone) => (
              <option key={timezone} value={timezone}>{cityName(timezone)}</option>
            ))}
          </optgroup>
        ))}
      </select>
      {value !== deviceTimezone && (
        <button type="button" onClick={pickDeviceTimezone} className="text-blue-600 text-sm text-left">
          Use this device's timezone ({cityName(deviceTimezone)})
        </button>
      )}
    </div>
  );
}

export default TimezoneSelect;