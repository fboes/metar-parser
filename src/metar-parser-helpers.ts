import * as convert from "./convert.js";
import type {
  MetarVisibility,
  MetarCloudCode,
  MetarCloud,
  MetarTemperature,
  MetarCeiling,
  MetarFlightCategory as MetarUsFlightCategory,
  MetarIcaoFlightCategory,
  MetarHumidity,
} from "./metar-parser.type.js";

/**
 * @param {Number} value dito
 * @param {Number} toNext round to next full xxxx
 * @returns {Number} rounded value
 */
export function round(value: number, toNext: number = 500): number {
  return Math.round(value / toNext) * toNext;
}

export function metarVisibility(visibility_miles: number, visibility_meters: number): MetarVisibility {
  return {
    miles: visibility_miles,
    miles_text: String(round(visibility_miles, 0.5)),
    meters: visibility_meters,
    meters_text: String(round(visibility_meters, 500)),
  };
}

export function metarCloud(code: MetarCloudCode, hundredFeet: string): MetarCloud {
  const feet = Number(hundredFeet) * 100;
  return {
    code: code,
    feet: feet,
    meters: convert.feetToMeters(feet),
  };
}

export function metarTemperature(temperatureString: string): MetarTemperature | null {
  if (temperatureString === "//") {
    return null;
  }
  const temperature = Number(temperatureString.replace("M", "-"));
  return {
    celsius: temperature,
    fahrenheit: convert.celsiusToFahrenheit(temperature),
  };
}

/**
 * @see http://andrew.rsmas.miami.edu/bmcnoldy/Humidity.html
 */
export function relativeHumidity(temp: MetarTemperature | null, dew: MetarTemperature | null): MetarHumidity | null {
  if (dew === null || temp === null) {
    return null;
  }

  const percent =
    (Math.exp((17.625 * dew.celsius) / (243.04 + dew.celsius)) /
      Math.exp((17.625 * temp.celsius) / (243.04 + temp.celsius))) *
    100;

  return { percent };
}

export function flightCategoryUs(
  visibility: MetarVisibility | null,
  ceiling: MetarCeiling | null,
): MetarUsFlightCategory | null {
  if (visibility === null) {
    return null;
  }

  if (visibility.miles > 5 && (ceiling === null || ceiling.feet > 3000)) {
    return "VFR";
  } else if (visibility.miles >= 3 && (ceiling === null || ceiling.feet >= 1000)) {
    return "MVFR";
  } else if (visibility.miles >= 1 && (ceiling === null || ceiling.feet >= 500)) {
    return "IFR";
  }
  return "LIFR";
}

export function flightCategoryIcao(
  visibility: MetarVisibility | null,
  ceiling: MetarCeiling | null,
): MetarIcaoFlightCategory | null {
  if (visibility === null) {
    return null;
  }

  return visibility.meters >= 5000 && (ceiling === null || ceiling.feet >= 1500) ? "VFR" : "IFR";
}

/**
 * @returns the lowest cloud layer reporting `BKN`, `OVC` or `VV`,
 *   or undefined if not such cloud layer was found.
 */
function findCeiling(clouds: MetarCloud[]): MetarCloud | undefined {
  return clouds.find((c) => {
    return c.code === "BKN" || c.code === "OVC" || c.code === "VV";
  });
}

/**
 * @see findCeiling
 * @returns the ceiling by looking for the lowest cloud layer reporting `BKN`
 *  or `OVC`.
 */
export function metarCeiling(clouds: MetarCloud[]): MetarCeiling | null {
  const ceilingCloud = findCeiling(clouds);

  if (!ceilingCloud) {
    return null;
  }

  return {
    feet: ceilingCloud.feet,
    meters: ceilingCloud.meters,
  };
}

/**
 * @return METAR string split along its white spaces. Will convert fractional
 *   visibility values into one concatenated value.
 */
export function metarSplit(metarString: string): string[] {
  return metarString
    .trim()
    .replace(/(\s)(\d)\s(\d)\/(\d)(SM)/, function (all, a, b, c, d, e) {
      // convert visbility range like `1 1/2 SM`
      return a + (Number(b) * Number(d) + Number(c)) + "/" + d + e;
    })
    .replace(/\n/, " \\n ")
    .split(/\s+/);
}

/**
 * METAR and TAF contain only the day of the month, but neither month nor year.
 *
 * @returns {Date[]} all dates matching the given values from two months before to one month after the `reference`,
 *   leaving out months which do not have this day.
 */
function datesAround(reference: Date, date: number, hours: number, minutes: number): Date[] {
  const year = reference.getUTCFullYear();
  const month = reference.getUTCMonth();

  return [month - 2, month - 1, month, month + 1]
    .filter((m) => new Date(Date.UTC(year, m, date)).getUTCDate() === date)
    .map((m) => new Date(Date.UTC(year, m, date, hours, minutes)));
}

/**
 * @returns {Date} the latest matching date which is not in the future
 */
export function date(date: number, hours: number, minutes: number): Date {
  const now = new Date();

  return (
    datesAround(now, date, hours, minutes)
      .filter((d) => d.getTime() <= now.getTime())
      .at(-1) ?? new Date(0)
  );
}

/**
 * @returns {Date} the matching date closest to the `reference`, which may be before or after it
 */
export function dateClosestTo(reference: Date, date: number, hours: number, minutes: number): Date {
  const distance = (d: Date) => Math.abs(d.getTime() - reference.getTime());

  return datesAround(reference, date, hours, minutes).sort((a, b) => distance(a) - distance(b))[0] ?? new Date(0);
}
