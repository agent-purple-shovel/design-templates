export const frameworks = ["SOC 2", "ISO 27001", "NIST CSF"];
export const owners = [
  "Amelia Chen",
  "Oliver King",
  "Priya Shah",
  "James Lee",
  "Sofia Bell",
];
export const domains = [
  "Identity & access",
  "Data protection",
  "Security operations",
];
export type Status = "Covered" | "Gap" | "In review";
export type Mapping = "Missing" | "Pending" | "Approved";
export type Control = {
  id: string;
  name: string;
  domain: string;
  owner: string;
  refs: string[];
  file: string;
  summary: string;
  initial: Mapping[];
  date: string;
};
function item(
  id: string,
  name: string,
  owner: number,
  references: string,
  file: string,
  summary: string,
  day: number,
  state = "AAA",
): Control {
  const refs = references.split(" ");
  return {
    id,
    name,
    domain: domains[["AC", "DP", "SO"].indexOf(id.slice(0, 2))],
    owner: owners[owner],
    refs,
    file,
    summary,
    date: day + " Sep 2026",
    initial: refs.map((ref, i) =>
      !ref || state[i] === "M"
        ? "Missing"
        : state[i] === "P"
          ? "Pending"
          : "Approved",
    ),
  };
}
export const controls = [
  item(
    "AC-01",
    "Multi-factor authentication",
    0,
    "CC6.1 A.8.5 PR.AA-03",
    "MFA enrolment report.csv",
    "All 164 active accounts require a second factor, including six administrator accounts.",
    25,
  ),
  item(
    "AC-02",
    "User access reviews",
    1,
    "CC6.2 A.5.18 PR.AA-05",
    "Quarterly access register.xlsx",
    "Team leads certified 158 staff and six contractor accounts. The register includes the approval dates and removed roles.",
    28,
    "AMA",
  ),
  item(
    "AC-03",
    "Privileged access management",
    2,
    "CC6.3 A.8.2 PR.AA-05",
    "Privilege ledger.pdf",
    "Each of the six privileged accounts has a named custodian and a time-limited elevation record.",
    26,
  ),
  item(
    "AC-04",
    "Joiner and leaver process",
    0,
    "CC6.2 A.5.16 PR.AA-01",
    "Lifecycle tickets.csv",
    "Eight starters and three departures were reconciled with the identity directory. All departing staff lost access on their final day.",
    23,
    "APP",
  ),
  item(
    "AC-05",
    "Password policy",
    3,
    "CC6.1 A.5.17 PR.AA-01",
    "Directory policy.pdf",
    "The directory blocks known compromised passwords and enforces the approved minimum length.",
    18,
  ),
  item(
    "AC-06",
    "Remote access",
    1,
    "CC6.6 A.6.7 PR.IR-01",
    "VPN configuration.txt",
    "Remote sessions require a managed device certificate and expire after eight hours.",
    21,
  ),
  item(
    "DP-01",
    "Encryption at rest",
    2,
    "CC6.1 A.8.24 PR.DS-01",
    "Storage inventory.csv",
    "All 24 production volumes have encryption enabled with managed keys.",
    26,
  ),
  item(
    "DP-02",
    "Backup restoration",
    3,
    "CC7.5 A.8.13 PR.DS-11",
    "Restore rehearsal.pdf",
    "A September rehearsal restored the billing database within the two-hour recovery objective.",
    29,
    "MMM",
  ),
  item(
    "DP-03",
    "Secure data disposal",
    4,
    "CC6.5 A.8.10 ID.AM-08",
    "Destruction certificates.pdf",
    "Disposal receipts match all nine devices retired this quarter.",
    15,
  ),
  item(
    "DP-04",
    "Encryption in transit",
    2,
    "CC6.7 A.8.24 PR.DS-02",
    "Transport scan.csv",
    "The gateway scan confirms current transport encryption across all public endpoints.",
    22,
  ),
  item(
    "DP-05",
    "Information classification",
    4,
    "C1.1 A.5.12 ID.AM-05",
    "Classification register.xlsx",
    "Data stewards assigned sensitivity and business criticality to every active dataset.",
    14,
  ),
  item(
    "DP-06",
    "Data loss prevention",
    0,
    "CC6.7 A.8.12 PR.DS-02",
    "Outbound rules.pdf",
    "Test transmissions of restricted data were blocked and recorded in the alert queue.",
    27,
    "PAA",
  ),
  item(
    "SO-01",
    "Security event logging",
    3,
    "CC7.2 A.8.15 PR.PS-04",
    "Log sources.csv",
    "All production services stream signed audit events to the central archive.",
    24,
  ),
  item(
    "SO-02",
    "Incident response exercises",
    4,
    "CC7.4 A.5.24 ID.IM-02",
    "Exercise minutes.pdf",
    "The response team rehearsed an outage, recorded escalation times and assigned follow-up actions.",
    26,
  ),
  item(
    "SO-03",
    "Vulnerability management",
    1,
    "CC7.1 A.8.8 ID.RA-01",
    "Remediation tracker.xlsx",
    "September findings have risk ratings, named owners and target dates. No critical items are overdue.",
    28,
    "AAM",
  ),
  item(
    "SO-04",
    "Change approvals",
    2,
    "CC8.1 A.8.32 PR.PS-01",
    "Release approvals.csv",
    "All 12 releases reference an independent approval and a tested rollback plan.",
    25,
  ),
  item(
    "SO-05",
    "Supplier risk reviews",
    4,
    "CC9.2 A.5.22 GV.SC-07",
    "Supplier assessments.pdf",
    "Seven high-impact suppliers have current reviews and documented residual risks.",
    22,
  ),
  item(
    "SO-06",
    "Security awareness training",
    0,
    "CC2.2 A.6.3 PR.AT-01",
    "Training completion.csv",
    "All staff completed annual awareness training and the phishing simulation.",
    16,
  ),
];
export function statusOf(row: Mapping[]): Status {
  return row.includes("Missing")
    ? "Gap"
    : row.includes("Pending")
      ? "In review"
      : "Covered";
}
export function matches(control: Control, query: string) {
  return [
    control.id,
    control.name,
    control.owner,
    control.domain,
    control.file,
    ...control.refs,
  ]
    .join(" ")
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}
