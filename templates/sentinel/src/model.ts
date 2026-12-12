export const systems = [
  ["edge-01", "Edge gateway", 95, 227],
  ["web-01", "Web server", 267, 142],
  ["web-02", "Web server", 267, 312],
  ["auth-01", "Identity service", 450, 56],
  ["api-01", "API gateway", 450, 227],
  ["cache-01", "Session cache", 450, 398],
  ["db-01", "Primary database", 633, 142],
  ["worker-03", "Job runner", 633, 312],
  ["db-02", "Replica database", 805, 227],
] as const;
export const connections = [
  [0, 1],
  [0, 2],
  [1, 3],
  [3, 6],
  [2, 5],
  [5, 7],
  [1, 4],
  [2, 4],
  [4, 6],
  [4, 7],
  [6, 8],
  [7, 8],
];
export const analysts = ["Mia Chen", "Leo Park", "Zara Ellis"];
export const start = 14 * 3600 + 32 * 60 + 18;
export function time(seconds: number) {
  return new Date(seconds * 1000).toISOString().slice(11, 19);
}
export type Log = { at: number; title: string; detail: string };
export type Incident = {
  node: number;
  id: number;
  title: string;
  severity: "High" | "Medium" | "Low";
  metric: string;
  peak: string;
  signals: Log[];
  history: Log[];
  linked: number[];
  owner: string;
  resolved: boolean;
};
function incident(
  node: number,
  id: number,
  severity: Incident["severity"],
  title: string,
  metric: string,
  peak: string,
  age: number,
  events: string[][],
  owner = "",
): Incident {
  return {
    node,
    id,
    severity,
    title,
    metric,
    peak,
    owner,
    signals: events.map(([title, detail], i) => ({
      at: start - age - [0, 42, 97][i],
      title,
      detail,
    })),
    history: [],
    linked: [],
    resolved: false,
  };
}
export const initial = [
  incident(
    4,
    1048,
    "High",
    "Outbound traffic spike",
    "Outbound traffic",
    "842 Mbps",
    10,
    [
      [
        "Traffic threshold exceeded",
        "Outbound traffic reached 842 Mbps, 6.4× the usual rate for this host.",
      ],
      [
        "New destination detected",
        "The gateway connected to relay-07 for the first time in 30 days.",
      ],
      [
        "Transfer volume increased",
        "The export service sent 1.8 GB in two minutes. Its typical volume is 280 MB.",
      ],
    ],
  ),
  incident(
    3,
    1047,
    "Medium",
    "Repeated sign-in failures",
    "Failed attempts",
    "36 / min",
    194,
    [
      [
        "Sign-in rate exceeded",
        "36 unsuccessful sign-ins in a minute, above the limit of 20.",
      ],
      [
        "Account locked",
        "The reporting account was locked after repeated failed sign-ins.",
      ],
      ["Session expired", "The previous reporting session ended on web-01."],
    ],
    analysts[1],
  ),
  incident(
    7,
    1046,
    "Medium",
    "Unusual process activity",
    "Active jobs",
    "97 jobs",
    572,
    [
      [
        "Unexpected job burst",
        "97 concurrent jobs were active on a worker with a typical load of 12.",
      ],
      [
        "New process observed",
        "A new batch processor started outside the scheduled window.",
      ],
      ["Queue depth increased", "The overnight queue received a second batch."],
    ],
  ),
  incident(
    2,
    1045,
    "Low",
    "Configuration drift",
    "Changed files",
    "12 files",
    975,
    [
      [
        "Baseline mismatch",
        "12 files differ from the last approved configuration.",
      ],
      [
        "Service restarted",
        "The web service restarted after a configuration change.",
      ],
      [
        "Bundle updated",
        "A scheduled maintenance job installed the latest release.",
      ],
    ],
    analysts[2],
  ),
];
