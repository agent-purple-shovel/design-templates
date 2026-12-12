export const leads = [
  { name: "Mira Chen", company: "Tidal Works", score: 74 },
  { name: "Leo Dunn", company: "Paper Jet", score: 38 },
  { name: "Priya Roy", company: "Lime Street", score: 60 },
];
export const steps = {
  form: { title: "New enquiry", colour: "#47efc5", field: "Test enquiry" },
  enrich: {
    title: "Enrich lead",
    colour: "#58bfff",
    field: "Company match bonus",
    max: 25,
  },
  score: {
    title: "Lead score",
    colour: "#b499ff",
    field: "Minimum sales score",
    max: 100,
  },
  deal: {
    title: "Create deal",
    colour: "#ffb85f",
    field: "Deal value (AUD)",
    max: 999999,
  },
  alert: { title: "Notify sales", colour: "#ff869f", field: "Team channel" },
  email: { title: "Send email", colour: "#64dcff", field: "Email subject" },
  list: { title: "Add to list", colour: "#eb90ff", field: "List name" },
};
export type Step = keyof typeof steps;
export const ids = Object.keys(steps) as Step[];
export const ports = ["form", "enrich", "yes", "no", "deal", "email"] as const;
export type Port = (typeof ports)[number];
export type Links = Record<Port, Step | "">;
export type Settings = Record<Step, string>;
export type Flow = { name: string; settings: Settings; links: Links };
export const initial: Flow = {
  name: "Inbound leads",
  settings: {
    form: "0",
    enrich: "10",
    score: "70",
    deal: "4800",
    alert: "sales-team",
    email: "Welcome series",
    list: "Nurture leads",
  },
  links: {
    form: "enrich",
    enrich: "score",
    yes: "deal",
    no: "email",
    deal: "alert",
    email: "list",
  },
};
export const source = (p: Port) => (p === "yes" || p === "no" ? "score" : p);
export const label = (p: Port) =>
  p === "yes" ? "Score met" : p === "no" ? "Below score" : steps[p].title;
export function issue(links: Links) {
  const seen = new Set<Step>();
  for (const p of ports) {
    const end = links[p];
    if (!end) return "Connect " + label(p) + " to a step.";
    if (end === "form" || end === source(p))
      return "Choose another destination for " + label(p) + ".";
    if (seen.has(end))
      return (
        steps[end].title + " has two inputs. Choose a different destination."
      );
    seen.add(end);
  }
  const visited = new Set<Step>();
  function visit(id: Step) {
    if (visited.has(id)) return;
    visited.add(id);
    for (const p of ports) if (source(p) === id && links[p]) visit(links[p]);
  }
  visit("form");
  return visited.size === ids.length
    ? ""
    : "A loop leaves steps unreachable. Reconnect the route from New enquiry.";
}
export function fieldIssue(id: Step, value: string) {
  const step = steps[id];
  if ("max" in step) {
    const min = id === "enrich" ? 0 : 1;
    if (!/^\d+$/.test(value) || Number(value) < min || Number(value) > step.max)
      return "Use a whole number from " + min + " to " + step.max + ".";
  }
  if (id === "alert" && !/^[a-z0-9-]+$/.test(value))
    return "Use lowercase letters, numbers or hyphens.";
  return value.trim() ? "" : "Enter a value.";
}
const money = (v: string) => "$" + Number(v).toLocaleString("en-AU");
export function captions(s: Settings) {
  return {
    form: "Website form",
    enrich: "Company data",
    score: "Score ≥ " + s.score,
    deal: money(s.deal) + " AUD",
    alert: "#" + s.alert,
    email: s.email,
    list: s.list,
  };
}

export function simulate({ settings: s, links }: Flow) {
  const error = issue(links);
  if (error) throw new Error(error);
  const lead = leads[Number(s.form)];
  let score = lead.score;
  const rows: { id: Step; input: string; output: string; ms: number }[] = [];
  let id: Step | "" = "form";
  while (id) {
    const input = lead.name + " · " + lead.company + " · " + score + " pts";
    const step: Step = id;
    const add = (output: string, ms: number) =>
      rows.push({ id: step, input, output, ms });
    let next: Port;
    switch (id) {
      case "form":
        add("Website enquiry received from " + lead.name, 32);
        next = id;
        break;
      case "enrich":
        score = Math.min(100, score + Number(s.enrich));
        add(lead.company + " matched · " + score + " pts", 164);
        next = id;
        break;
      case "score":
        next = score >= Number(s.score) ? "yes" : "no";
        add(
          score +
            " " +
            (next === "yes" ? "≥" : "<") +
            " " +
            s.score +
            " · " +
            label(next),
          8,
        );
        break;
      case "deal":
        add(lead.company + " · " + money(s.deal) + " AUD deal created", 137);
        next = id;
        break;
      case "email":
        add("“" + s.email + "” sent to " + lead.name, 112);
        next = id;
        break;
      case "alert":
        add("Posted " + lead.name + " to #" + s.alert, 89);
        return rows;
      case "list":
        add(lead.name + " added to " + s.list, 75);
        return rows;
      default:
        throw new Error("Unknown step");
    }
    id = links[next];
  }
  return rows;
}
