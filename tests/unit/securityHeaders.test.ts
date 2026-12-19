import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** The headers a `_headers` file sets for every path (its `/*` block). */
function headersForAllPaths(file: string): Record<string, string> {
  const lines = readFileSync(join(process.cwd(), file), "utf8").split("\n");
  const start = lines.indexOf("/*");
  if (start === -1) throw new Error(`${file} has no /* block`);

  const headers: Record<string, string> = {};
  for (const line of lines.slice(start + 1)) {
    // A block is its indented lines; anything else ends it.
    if (!/^\s+\S/.test(line)) break;
    const [name, ...value] = line.trim().split(":");
    headers[name.toLowerCase()] = value.join(":").trim();
  }
  return headers;
}

const resume = headersForAllPaths("public/_headers");
const hub = headersForAllPaths("hub/static/_headers");

describe("security headers", () => {
  it("are the same on the resume and the hub", () => {
    expect(hub).toEqual(resume);
  });

  it.each([
    ["resume", resume],
    ["hub", hub],
  ])("on the %s, turn on the protections the site relies on", (_, headers) => {
    expect(headers).toMatchObject({
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "strict-origin-when-cross-origin",
      "cross-origin-opener-policy": "same-origin",
    });
  });

  it("make browsers use HTTPS for at least a year, subdomains included", () => {
    const hsts = resume["strict-transport-security"];
    const maxAge = Number(/max-age=(\d+)/.exec(hsts)?.[1]);
    expect(maxAge).toBeGreaterThanOrEqual(31_536_000);
    expect(hsts).toContain("includeSubDomains");
  });

  it("turn off the camera, microphone and location", () => {
    const policy = resume["permissions-policy"];
    for (const feature of ["camera", "microphone", "geolocation"]) {
      expect(policy).toContain(`${feature}=()`);
    }
  });
});
