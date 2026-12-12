import { steps, type Step } from "./flow";
export function Brand() {
  return (
    <svg
      viewBox="0 0 36 36"
      width="35"
      height="35"
      fill="none"
      strokeWidth="5"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M29 10C20 -3 2 6 5 21" stroke="#ad9aff" />
      <path d="M7 26C16 39 34 30 31 15" stroke="#8873ff" />
      <path d="M5 21C9 37 20 0 31 15" stroke="#d6cdff" />
    </svg>
  );
}
const shapes = {
  form: (
    <path d="M27 2 6 26q-2 3 2 3h12l-3 15q0 4 3 1l22-26q2-3-2-3H27l3-13Q30 0 27 2" />
  ),
  enrich: (
    <>
      <path d="M3 13 24 2l21 11-21 11Z" />
      <path opacity=".74" d="m3 24 7-4 14 8 14-8 7 4-21 11Z" />
      <path opacity=".46" d="m3 35 7-4 14 8 14-8 7 4-21 11Z" />
    </>
  ),
  score: (
    <g
      stroke="currentColor"
      strokeWidth="5"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M5 24h8C25 24 19 9 31 9h9m-6-6 6 6-6 6M15 24c9 0 5 15 16 15h9m-6-6 6 6-6 6" />
      <circle cx="6" cy="24" r="3" fill="currentColor" />
    </g>
  ),
  deal: (
    <>
      <path d="m4 13 20-11 20 11-20 11Z" />
      <path opacity=".76" d="m4 16 18.5 10.5V46L4 35Z" />
      <path opacity=".48" d="M44 16 25.5 26.5V46L44 35Z" />
    </>
  ),
  alert: (
    <>
      <path d="M3 20 44 4 18 27 3 23Q0 21 3 20" />
      <path d="M44 4 36 42q-1 3-4 1L20 31Z" />
      <path opacity=".55" d="m18 27 26-23-24 27-3 10Z" />
    </>
  ),
  email: (
    <>
      <path d="M4 12q0-5 5-5h30q5 0 5 5L24 26Z" />
      <path opacity=".72" d="M4 16 24 30l20-14v20q0 5-5 5H9q-5 0-5-5Z" />
    </>
  ),
  list: (
    <>
      <ellipse cx="24" cy="10" rx="19" ry="7" />
      <path opacity=".78" d="M5 16c8 6 30 6 38 0v8c0 10-38 10-38 0Z" />
      <path opacity=".53" d="M5 30c8 6 30 6 38 0v8c0 10-38 10-38 0Z" />
    </>
  ),
};
export function Symbol({ id }: { id: Step }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="46"
      height="46"
      color={steps[id].colour}
      fill="currentColor"
      aria-hidden
    >
      {shapes[id]}
    </svg>
  );
}
