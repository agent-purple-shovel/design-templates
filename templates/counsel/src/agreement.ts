export type Clause = {
  title: string;
  text: string;
  change?: {
    from: string;
    to: string;
    after: string;
    note: string;
  };
};

export const clauses: Clause[] = [
  {
    title: "Scope of services",
    text: "The Consultant will provide brand strategy and design services as set out in Schedule A. Any variation to the scope must be agreed in writing by both parties with at least ",
    change: {
      from: "ten (10)",
      to: "five (5)",
      after: " business days’ notice.",
      note: "A shorter notice period gives us room to adjust the scope between design sprints.",
    },
  },
  {
    title: "Fees and payment",
    text: "The Client will pay the Consultant a monthly fee of $12,500 (excluding GST). Invoices are payable within ",
    change: {
      from: "30 days",
      to: "14 days",
      after: " of receipt of a valid tax invoice.",
      note: "This aligns the payment window with our fortnightly billing cycle.",
    },
  },
  {
    title: "Confidentiality",
    text: "Each party must keep the other party’s confidential information secure and use it only to perform its obligations under this Agreement. This duty continues for two years after termination.",
  },
  {
    title: "Intellectual property",
    text: "The Consultant assigns to the Client all intellectual property rights in the final deliverables upon ",
    change: {
      from: "delivery",
      to: "payment in full",
      after:
        ". The Consultant retains ownership of its pre-existing tools and methods.",
      note: "Tie the transfer to the final payment so the studio retains rights until the account is settled.",
    },
  },
  {
    title: "Liability",
    text: "Each party’s aggregate liability under this Agreement is limited to the fees paid or payable during the preceding twelve months. This limit does not apply to fraud or wilful misconduct.",
  },
  {
    title: "Term and termination",
    text: "This Agreement takes effect on 1 June 2026 and continues for six months. Either party may terminate this Agreement by giving ",
    change: {
      from: "14 days’",
      to: "30 days’",
      after: " written notice to the other party.",
      note: "Allow a full month to hand over the working files and brief the incoming team.",
    },
  },
  {
    title: "Governing law",
    text: "This Agreement is governed by the laws of Victoria, Australia. Each party submits to the non-exclusive jurisdiction of the courts of Victoria.",
  },
  {
    title: "Schedule A",
    text: "The Consultant will conduct a positioning workshop, develop two creative directions and supply a final identity system, a brand manual and a set of six launch assets. The fee includes two rounds of revisions per deliverable.",
  },
];

export const changes = clauses.flatMap((clause, index) =>
  clause.change ? [index] : [],
);
