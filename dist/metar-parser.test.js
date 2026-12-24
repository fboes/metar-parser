import { strict as assert } from "node:assert/strict";
import { describe, it } from "node:test";
import fs from "node:fs";
import path from "node:path";
import { metarParser } from "./metar-parser.js";
import * as convert from "./convert.js";
function writeArtifact(filename, result) {
    if (!process.env.WRITE_ARTIFACTS) {
        return;
    }
    const pathFile = path.join(import.meta.dirname, "..", "docs", filename);
    console.log(`Writing ${pathFile}...`);
    fs.writeFileSync(pathFile, JSON.stringify(result, null, 2), "utf-8");
}
describe("METAR Parsing Tests", () => {
    it("KEYW 041053Z AUTO 13005KT 10SM CLR 24/22 A3000 RMK AO2 SLP159 T02440222", (c) => {
        // https://aviationweather.gov/metar#1
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KEYW");
        assert.deepStrictEqual(result.wind.degrees, 130);
        assert.deepStrictEqual(result.wind.speed_kts, 5);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.visibility?.meters_text, "16000");
        assert.deepStrictEqual(result.barometer?.kpa, 3000 / 10 / 2.9529988);
        assert.deepStrictEqual(result.flight_category, "VFR");
        writeArtifact("KEYW.json", result);
    });
    it("KACV 041053Z AUTO 07003KT 10SM CLR 04/04 A3001 RMK AO2 SLP169 T00440039", (c) => {
        // https://aviationweather.gov/metar#2
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KACV");
        assert.deepStrictEqual(result.observed?.getUTCDate(), 4);
        assert.deepStrictEqual(result.observed?.getUTCHours(), 10);
        assert.deepStrictEqual(result.observed?.getUTCMinutes(), 53);
        assert.deepStrictEqual(result.wind.degrees, 70);
        assert.deepStrictEqual(result.wind.speed_kts, 3);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.visibility?.miles_text, "10");
        assert.deepStrictEqual(result.visibility?.miles, 10);
        assert.deepStrictEqual(result.visibility?.meters_text, "16000");
        assert.deepStrictEqual(result.clouds.length, 0);
        assert.deepStrictEqual(result.conditions.length, 0);
        assert.deepStrictEqual(result.temperature?.celsius, 4);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 39.2);
        assert.deepStrictEqual(result.dewpoint?.celsius, 4);
        assert.deepStrictEqual(result.dewpoint?.fahrenheit, 39.2);
        assert.deepStrictEqual(result.humidity?.percent, 100);
        assert.deepStrictEqual(result.barometer?.hg, 30.01);
        assert.deepStrictEqual(result.flight_category, "VFR");
        assert.deepStrictEqual(result.icao_flight_category, "VFR");
    });
    it("KPIE 260853Z AUTO 02013G17KT 10SM CLR 17/07 A2998 RMK AO2 SLP153 T01720072 57000", (c) => {
        // https://api.checkwx.com/#1
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KPIE");
        assert.deepStrictEqual(result.observed?.getUTCDate(), 26);
        assert.deepStrictEqual(result.observed?.getUTCHours(), 8);
        assert.deepStrictEqual(result.observed?.getUTCMinutes(), 53);
        assert.deepStrictEqual(result.wind.degrees, 20);
        assert.deepStrictEqual(result.wind.speed_kts, 13);
        assert.deepStrictEqual(result.wind.gust_kts, 17);
        assert.deepStrictEqual(result.visibility?.meters_text, "16000");
        assert.deepStrictEqual(result.visibility?.miles_text, "10", "result.visibility?.miles");
        assert.deepStrictEqual(result.temperature?.celsius, 17);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 62.6);
        assert.deepStrictEqual(result.barometer?.hg, 29.98);
        assert.deepStrictEqual(result.flight_category, "VFR");
    });
    it("KSPG 260853Z AUTO 05012KT 10SM CLR 18/09 A2997 RMK AO2 SLP148 T01830094 53001", (c) => {
        // https://api.checkwx.com/#2
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KSPG");
        assert.deepStrictEqual(result.wind.degrees, 50);
        assert.deepStrictEqual(result.wind.speed_kts, 12);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.visibility?.meters_text, "16000");
        assert.deepStrictEqual(result.visibility?.miles_text, "10");
        assert.deepStrictEqual(result.temperature?.celsius, 18);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 64.4);
        assert.deepStrictEqual(result.barometer?.kpa, 2997 / 10 / 2.9529988);
        assert.deepStrictEqual(result.flight_category, "VFR");
    });
    it("EDDS 081620Z 29010KT 9999 FEW040TCU 09/M03 Q1012 NOSIG", (c) => {
        // https://de.wikipedia.org/wiki/METAR
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "EDDS");
        assert.deepStrictEqual(result.wind.degrees, 290);
        assert.deepStrictEqual(result.wind.speed_kts, 10);
        assert.deepStrictEqual(result.wind.speed_mps, convert.ktsToMps(10));
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.wind.gust_mps, null);
        assert.deepStrictEqual(result.visibility?.meters_text, "10000");
        assert.deepStrictEqual(result.visibility?.meters, 9999);
        assert.deepStrictEqual(result.clouds.length, 1);
        assert.deepStrictEqual(result.clouds[0]?.feet, 4000);
        assert.deepStrictEqual(result.clouds[0]?.code, "FEW");
        assert.deepStrictEqual(result.ceiling?.feet, undefined);
        assert.deepStrictEqual(result.temperature?.celsius, 9);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 48.2);
        assert.deepStrictEqual(result.barometer?.kpa, 101.2);
        assert.deepStrictEqual(result.flight_category, "VFR");
    });
    it("METAR LBBG 041600Z 12012MPS 090V150 1400 R04/P1500N R22/P1500U +SN BKN022 OVC050 M04/M07 Q1020 NOSIG 8849//91=", (c) => {
        // https://en.wikipedia.org/wiki/METAR#1
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "LBBG");
        assert.deepStrictEqual(result.wind.degrees, 120);
        assert.deepStrictEqual(result.wind.speed_kts, convert.mpsToKts(12));
        assert.deepStrictEqual(result.wind.speed_mps, 12);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.wind.gust_mps, null);
        assert.deepStrictEqual(result.visibility?.meters_text, "1500");
        assert.deepStrictEqual(result.visibility?.meters, 1400);
        assert.deepStrictEqual(result.conditions[0]?.intensity, "+");
        assert.deepStrictEqual(result.conditions[0]?.code, "SN");
        assert.deepStrictEqual(result.clouds.length, 2);
        assert.deepStrictEqual(result.clouds[0]?.feet, 2200);
        assert.deepStrictEqual(result.clouds[0]?.code, "BKN");
        assert.deepStrictEqual(result.clouds[1]?.feet, 5000);
        assert.deepStrictEqual(result.clouds[1]?.code, "OVC");
        assert.deepStrictEqual(result.clouds[0]?.feet, result.ceiling?.feet);
        assert.deepStrictEqual(result.clouds[0]?.meters, result.ceiling?.meters);
        assert.deepStrictEqual(result.temperature?.celsius, -4);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 24.8);
        assert.deepStrictEqual(result.barometer?.kpa, 102.0);
        assert.deepStrictEqual(result.flight_category, "LIFR");
        assert.deepStrictEqual(result.icao_flight_category, "IFR");
    });
    it("METAR KTTN 051853Z 04011KT 1/2SM VCTS SN FZFG BKN003 OVC010 M02/M02 A3006 RMK AO2 TSB40 SLP176 P0002 T10171017=", (c) => {
        // https://en.wikipedia.org/wiki/METAR#2
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KTTN");
        assert.deepStrictEqual(result.wind.degrees, 40);
        assert.deepStrictEqual(result.wind.speed_kts, 11);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.visibility?.meters_text, "1000");
        assert.deepStrictEqual(result.visibility?.meters, convert.milesToMeters(0.5));
        assert.deepStrictEqual(result.conditions[0]?.vicinity, "VC");
        assert.deepStrictEqual(result.conditions[0]?.code, "TS");
        assert.deepStrictEqual(result.conditions[1]?.code, "SN");
        assert.deepStrictEqual(result.temperature?.celsius, -2);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 28.4);
        assert.deepStrictEqual(result.barometer?.hg, 30.06);
        assert.deepStrictEqual(result.flight_category, "LIFR");
    });
    it("KEYW 041053Z AUTO 13005KT 10SM CLR 24/22 A3000 RMK AO2 SLP159 T02440222", (c) => {
        // https://en.allmetsat.com/metar-taf/#1
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KEYW");
        assert.deepStrictEqual(result.wind.degrees, 130);
        assert.deepStrictEqual(result.wind.speed_kts, 5);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.visibility?.meters_text, "16000");
        assert.deepStrictEqual(result.visibility?.miles_text, "10");
        assert.deepStrictEqual(result.temperature?.celsius, 24);
        assert.deepStrictEqual(result.barometer?.kpa, 3000 / 10 / 2.9529988);
        assert.deepStrictEqual(result.flight_category, "VFR");
    });
    it("EDDH 041050Z 29013KT 6000 SCT006 BKN009 04/03 Q1028 TEMPO BKN012", (c) => {
        // https://en.allmetsat.com/metar-taf/#2
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "EDDH");
        assert.deepStrictEqual(result.wind.degrees, 290);
        assert.deepStrictEqual(result.wind.speed_kts, 13);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.visibility?.meters_text, "6000");
        assert.deepStrictEqual(result.visibility?.meters, 6000);
        //   [
        //     "clouds",
        //     [
        //       { base_feet_agl: 600, code: "SCT" },
        //       { base_feet_agl: 900, code: "BKN" },
        //     ],
        //   ],
        assert.deepStrictEqual(result.temperature?.celsius, 4);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 39.2);
        assert.deepStrictEqual(result.barometer?.kpa, 102.8);
        assert.deepStrictEqual(result.flight_category, "IFR");
        assert.deepStrictEqual(result.icao_flight_category, "IFR");
    });
    it("ETEB 041056Z AUTO 26010KT 9999 SCT090 00/M01 A3052 RMK AO2 SLP378 T10031013", (c) => {
        // https://en.allmetsat.com/metar-taf/#3
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "ETEB");
        assert.deepStrictEqual(result.wind.degrees, 260);
        assert.deepStrictEqual(result.wind.speed_kts, 10);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.visibility?.meters_text, "10000");
        assert.deepStrictEqual(result.visibility?.meters, 9999);
        //   ["clouds", [{ base_feet_agl: 9000, code: "SCT" }]],
        assert.deepStrictEqual(result.temperature?.celsius, 0);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 32);
        assert.deepStrictEqual(result.barometer?.kpa, 3052 / 10 / 2.9529988);
        assert.deepStrictEqual(result.flight_category, "VFR");
    });
    it("KEYW 050653Z AUTO 19006KT FEW024 BKN039 26/23 A3000 RMK AO2 LTG DSNT W SLP159 T02610228", (c) => {
        // https://aviationweather.gov/metar/#3
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KEYW");
        assert.deepStrictEqual(result.wind.degrees, 190);
        assert.deepStrictEqual(result.wind.speed_kts, 6);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        //   [
        //     "clouds",
        //     [
        //       { base_feet_agl: 2400, code: "FEW" },
        //       { base_feet_agl: 3900, code: "BKN" },
        //     ],
        //   ],
        assert.deepStrictEqual(result.temperature?.celsius, 26);
        assert.deepStrictEqual(result.barometer?.kpa, 3000 / 10 / 2.9529988);
        assert.deepStrictEqual(result.flight_category, null, "No visibility was given, so no fight category can be determined");
    });
    it("KSFO 070121Z 19023KT 1 1/2SM R28R/6000VP6000FT -RA BKN004 BKN013 OVC035 15/12 A2970 RMK AO2 T01500122 PNO $", (c) => {
        // https://api.checkwx.com/#2019-01-07
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KSFO");
        assert.deepStrictEqual(result.conditions[0]?.intensity, "-");
        assert.deepStrictEqual(result.conditions[0]?.code, "RA");
        assert.deepStrictEqual(result.visibility?.meters_text, "2500");
        assert.deepStrictEqual(result.visibility?.meters, convert.milesToMeters(1.5));
        assert.deepStrictEqual(result.temperature?.celsius, 15);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 59);
        //   ["dewpoint", { celsius: 12assert.deepStrictEqual(result.temperature?.fahrenheit, 53.6 ],
        assert.deepStrictEqual(result.barometer?.kpa, 2970 / 10 / 2.9529988);
        assert.deepStrictEqual(result.barometer?.mb, 2970 / 2.9529988);
        assert.deepStrictEqual(result.flight_category, "LIFR");
        writeArtifact("KFSO.json", result);
    });
    it("EHAM 100125Z 33004KT CAVOK M00/M01 Q1026 NOSIG", (c) => {
        // EHAM with CAVOK
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "EHAM");
        assert.deepStrictEqual(result.visibility?.miles, 10);
        assert.deepStrictEqual(result.visibility?.meters_text, "16000", "result.visibility?.meters");
        assert.deepStrictEqual(result.visibility?.meters, convert.milesToMeters(10));
        assert.deepStrictEqual(result.temperature?.celsius, -0);
        assert.deepStrictEqual(result.temperature?.fahrenheit, 32);
        //   ["dewpoint", { celsius: -1assert.deepStrictEqual(result.temperature?.fahrenheit, 30.2 ],
        assert.deepStrictEqual(result.barometer?.kpa, 102.6);
        assert.deepStrictEqual(result.flight_category, "VFR");
    });
    it("KEYW 291553Z VRB03KT CLR 17/09 A3009 RMK AO2 SLP189 T01670089 $", (c) => {
        // Without VIS because it is CLR
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KEYW");
        assert.deepStrictEqual(result.visibility?.miles, 10);
        assert.deepStrictEqual(result.visibility?.meters_text, "16000");
        assert.deepStrictEqual(result.visibility?.meters, convert.milesToMeters(10));
        assert.deepStrictEqual(result.wind.degrees, null);
        assert.deepStrictEqual(result.wind.speed_kts, 3);
        assert.deepStrictEqual(result.wind.gust_kts, null);
        assert.deepStrictEqual(result.temperature?.celsius, 17);
        assert.deepStrictEqual(result.dewpoint?.celsius, 9);
        assert.deepStrictEqual(result.flight_category, "VFR");
    });
    it("KDVO 022335Z AUTO 4SM BR BKN007 BKN013 12/12 A2988 RMK AO2", (c) => {
        // AUTO does stuff?
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KDVO");
        assert.deepStrictEqual(result.conditions[0]?.code, "BR");
        assert.deepStrictEqual(result.visibility?.miles, 4);
        assert.deepStrictEqual(result.visibility?.meters_text, "6500");
        assert.deepStrictEqual(result.visibility?.meters, convert.milesToMeters(4));
    });
    it("LFMK 151400Z AUTO 06007KT 030V100 CAVOK ///// Q1017 NOSIG=", (c) => {
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "LFMK");
        assert.deepStrictEqual(result.clouds.length, 0);
        assert.deepStrictEqual(result.temperature?.celsius, undefined);
        assert.deepStrictEqual(result.dewpoint?.celsius, undefined);
        assert.deepStrictEqual(result.humidity?.percent, undefined);
        assert.deepStrictEqual(result.barometer?.mb, 1017);
    });
    it("LFMK 211130Z AUTO 29005KT 260V320 9999 OVC034 24/20 Q1011=", (c) => {
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "LFMK");
        assert.deepStrictEqual(result.barometer?.mb, 1011);
        assert.deepStrictEqual(result.wind.degrees_from, 260);
        assert.deepStrictEqual(result.wind.degrees_to, 320);
    });
    it("KJFK 210751Z 32016G28KT 10SM SCT065 BKN200 M04/M13 A3002 RMK AO2 PK WND 32028/0748 SLP164 T10441128 $", (c) => {
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KJFK");
        assert.deepStrictEqual(result.ceiling?.feet, 20000);
    });
    it("METAR KLAX 180845Z COR 19004G10KT 10SM SHRA FEW018 SCT028 OVC040 18/02 A2990 RMK RAE10 P0000 T01920101", (c) => {
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KLAX");
        assert.deepStrictEqual(result.conditions[0]?.code, "SHRA");
        assert.deepStrictEqual(result.wind.degrees, 190);
        assert.deepStrictEqual(result.clouds.length, 3);
    });
    it(`TAF KJFK 251130Z 2512/2612 31012KT P6SM FEW040 BKN250
FM251800 27015G25KT P6SM SCT030 BKN060
TEMPO 2520/2524 4SM -SHRA BKN025
FM260200 33010KT P6SM FEW050`, (c) => {
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "KJFK");
        assert.deepStrictEqual(result.wind.degrees, 310);
        assert.deepStrictEqual(result.clouds.length, 2);
        assert.deepStrictEqual(result.forecastFrom?.getUTCDate(), 25);
        assert.deepStrictEqual(result.forecastTo?.getUTCDate(), 26);
    });
    it(`TAF EGOV 191336Z 1915/1918 20018KT 9999 BKN004
TEMPO 1915/1916 19020G30KT 2000 +SHRA BKN002 BKN020CB
TEMPO 1916/1918 1200 +DZ BKN001`, (c) => {
        const metar = c.name;
        const result = metarParser(metar);
        assert.deepStrictEqual(result.icao, "EGOV");
        assert.deepStrictEqual(result.wind.degrees, 200);
        assert.deepStrictEqual(result.clouds.length, 1);
        assert.deepStrictEqual(result.forecastFrom?.getUTCDate(), 19);
        assert.deepStrictEqual(result.forecastTo?.getUTCDate(), 19);
    });
    [
        {
            metar: "KFOT 151215Z AUTO 00000KT M1/4SM OVC001 06/06 A3014 RMK AO1",
            visibilitySm: 0.25,
            ceilingFeet: 100,
            temperatureCelsius: 6,
            barometerMb: 1020.6573737855903,
            flight_category: "LIFR",
        },
        {
            metar: "KJFK 010000Z AUTO 00000KT M1/4SM FG 15/10 A2992",
            visibilitySm: 0.25,
            ceilingFeet: undefined,
            temperatureCelsius: 15,
            barometerMb: 1013.207319962338,
            flight_category: "LIFR",
        },
        {
            metar: "KJFK 010000Z AUTO 00000KT 2SM BR OVC000 04/04 A2992",
            visibilitySm: 2,
            ceilingFeet: 0,
            temperatureCelsius: 4,
            barometerMb: 1013.207319962338,
            flight_category: "LIFR",
        },
        {
            metar: "KJFK 010000Z AUTO 00000KT 2SM BR OVC001 04/04 A2992",
            visibilitySm: 2,
            ceilingFeet: 100,
            temperatureCelsius: 4,
            barometerMb: 1013.207319962338,
            flight_category: "LIFR",
        },
        {
            metar: "DAAT 151200Z VRB04KT CAVOK 23/// Q1026",
            visibilitySm: 10,
            ceilingFeet: undefined,
            temperatureCelsius: 23,
            barometerMb: 1026,
            flight_category: "VFR",
        },
        {
            metar: "KJFK 010000Z AUTO 00000KT 10SM 04/ A2992",
            visibilitySm: 10,
            ceilingFeet: undefined,
            temperatureCelsius: 4,
            barometerMb: 1013.207319962338,
            flight_category: "VFR",
        },
        {
            metar: "LIMY 151255Z AUTO VRB02KT //// 21/14 Q1012",
            visibilitySm: undefined,
            ceilingFeet: undefined,
            temperatureCelsius: 21,
            barometerMb: 1012,
            flight_category: null,
        },
        {
            metar: "KJFK 010000Z AUTO 00000KT //// OVC080 04/00 A2992",
            visibilitySm: undefined,
            ceilingFeet: 8000,
            temperatureCelsius: 4,
            barometerMb: 1013.207319962338,
            flight_category: null,
        },
        {
            metar: "EGLL 010000Z AUTO /////KT CAVOK 06/05 Q1013",
            visibilitySm: 10,
            ceilingFeet: undefined,
            temperatureCelsius: 6,
            barometerMb: 1013,
            flight_category: "VFR",
        },
        {
            metar: "EGLL 010000Z AUTO 00000KT CAVOK 06/05 Q1013",
            visibilitySm: 10,
            ceilingFeet: undefined,
            temperatureCelsius: 6,
            barometerMb: 1013,
            flight_category: "VFR",
        },
    ].forEach((t) => {
        it(t.metar, () => {
            const metar = metarParser(t.metar);
            assert.strictEqual(metar.visibility?.miles, t.visibilitySm);
            assert.strictEqual(metar.ceiling?.feet, t.ceilingFeet);
            assert.strictEqual(metar.temperature?.celsius, t.temperatureCelsius);
            assert.strictEqual(metar.barometer?.mb, t.barometerMb);
            assert.strictEqual(metar.flight_category, t.flight_category);
        });
    });
});
describe("Date Parsing Tests", () => {
    [
        { now: "2026-11-01T00:10:00Z", metar: "EDDF 312350Z", observed: "2026-10-31T23:50:00.000Z" },
        { now: "2026-03-01T00:10:00Z", metar: "EDDF 282350Z", observed: "2026-02-28T23:50:00.000Z" },
        { now: "2027-01-01T00:10:00Z", metar: "EDDF 312350Z", observed: "2026-12-31T23:50:00.000Z" },
        { now: "2026-11-07T12:00:00Z", metar: "EDDF 071150Z", observed: "2026-11-07T11:50:00.000Z" },
    ].forEach((t) => {
        it(`${t.metar} at ${t.now}`, (c) => {
            c.mock.timers.enable({ apis: ["Date"], now: new Date(t.now) });
            assert.strictEqual(metarParser(t.metar).observed.toISOString(), t.observed);
        });
    });
    [
        {
            now: "2026-11-25T12:00:00Z",
            taf: "TAF KJFK 251130Z 2512/2612 31012KT P6SM FEW040",
            forecastFrom: "2026-11-25T12:00:00.000Z",
            forecastTo: "2026-11-26T12:00:00.000Z",
        },
        {
            now: "2026-11-30T18:00:00Z",
            taf: "TAF KJFK 301730Z 3018/0124 31012KT P6SM FEW040",
            forecastFrom: "2026-11-30T18:00:00.000Z",
            forecastTo: "2026-12-02T00:00:00.000Z",
        },
        {
            now: "2027-01-01T00:10:00Z",
            taf: "TAF EDDF 312300Z 0100/0206 24010KT 9999 SCT030",
            forecastFrom: "2027-01-01T00:00:00.000Z",
            forecastTo: "2027-01-02T06:00:00.000Z",
        },
    ].forEach((t) => {
        it(`${t.taf} at ${t.now}`, (c) => {
            c.mock.timers.enable({ apis: ["Date"], now: new Date(t.now) });
            const result = metarParser(t.taf);
            assert.strictEqual(result.forecastFrom?.toISOString(), t.forecastFrom);
            assert.strictEqual(result.forecastTo?.toISOString(), t.forecastTo);
        });
    });
});
