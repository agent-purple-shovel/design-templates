const ivory = "#fff0c9",
  ink = "#202c32",
  gold = "#ffbb45",
  ash = "#ccc5a9";

function Eyes({ gap = 17, y = 48 }: { gap?: number; y?: number }) {
  return (
    <g fill={ink}>
      {[-1, 1].map((side) => (
        <g key={side}>
          <circle cx={60 + side * gap} cy={y} r="4" />
          <circle cx={59 + side * gap} cy={y - 1} r="1" fill="white" />
        </g>
      ))}
    </g>
  );
}

function Bird({ kind }: { kind: string }) {
  const owl = kind === "Owl",
    puffin = kind === "Puffin";
  return (
    <>
      <path d="M30 99L30 84H42L46 99M74 99L78 84H90L90 99" fill={gold} />
      <path
        d={
          owl
            ? "M14 4L60 23L106 4L99 76L82 93H38L21 76Z"
            : "M13 82L26 29L45 11H75L94 29L107 82L82 93H38Z"
        }
        fill={owl ? "#92472d" : puffin ? ink : "#395275"}
      />
      <path d="M23 45L60 21L97 45L79 90H41Z" fill={ivory} />
      <path d="M60 36L97 45L79 90H60Z" fill={ash} />
      {[37, 83].map((x) => (
        <g key={x}>
          <circle cx={x} cy="43" r="21" fill={ivory} />
          <circle cx={x} cy="43" r={owl ? 14 : 9} fill={ink} />
          <circle cx={x - 3} cy="40" r="3" fill="white" />
        </g>
      ))}
      <path
        d={puffin ? "M36 61L60 44L84 61L60 72Z" : "M50 55L60 48L70 55L60 69Z"}
        fill={gold}
      />
      <path
        d={puffin ? "M60 44L84 61L60 72Z" : "M60 48L70 55L60 69Z"}
        fill="#ef5726"
      />
      <path
        d="M41 69l6 4 5-3m16 0 5 3 6-4M55 78l5 4 5-4"
        fill="none"
        stroke="#9f7751"
        strokeWidth="3"
      />
    </>
  );
}

export function Creature({ kind }: { kind: string }) {
  const fox = kind === "Fox",
    bat = kind === "Bat",
    bear = kind === "Bear";
  const coat = fox ? "#fb6425" : bat ? "#665382" : bear ? "#a96539" : "#424853";
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true">
      {["Owl", "Puffin", "Penguin"].includes(kind) ? (
        <Bird kind={kind} />
      ) : kind === "Hare" ? (
        <>
          <path
            fill={ivory}
            d="M29 58L12 12L23 2L35 9L49 46L70 43L81 6L94 0L103 10L90 57L97 80L80 95H39L22 80Z"
          />
          <path fill="#ed977b" d="M39 52L22 12L29 17L45 48M76 46L92 9L82 52" />
          <path fill={ash} d="M60 42L87 48L97 80L60 95L32 86L60 84Z" />
          <Eyes y={67} />
          <path d="M54 74h12l-6 6z" fill={ink} />
        </>
      ) : kind === "Crab" ? (
        <>
          <path
            fill="#eb472a"
            d="M27 76L2 40L7 13L18 33L26 9L35 39L23 48L40 64H80L97 48L85 39L94 9L102 33L113 13L118 40L93 76L112 90L80 82L76 97H44L40 82L8 90Z"
          />
          <path fill="#ff812f" d="M17 70L60 43L103 70L78 91H42Z" />
          <path fill="#ca3721" d="M60 43L103 70L78 91Z" />
          <circle cx="44" cy="41" r="12" fill={ivory} />
          <circle cx="76" cy="41" r="12" fill={ivory} />
          <Eyes gap={16} y={41} />
        </>
      ) : kind === "Seal" ? (
        <>
          <path d="M6 93L27 34L50 19H70L93 34L114 93Z" fill="#abaeab" />
          <path d="M60 19L88 47L76 93H21L27 34L50 19Z" fill="#dad7c8" />
          <Eyes gap={21} />
          <ellipse cx="60" cy="65" rx="23" ry="15" fill={ivory} />
          <path
            d="M52 55H68L60 64ZM43 62L3 55L43 66M77 62L117 55L77 66M43 69L6 78L43 73M77 69L114 78L77 73"
            fill={ink}
          />
        </>
      ) : (
        <>
          {bear ? (
            <>
              <circle cx="27" cy="28" r="19" fill={coat} />
              <circle cx="93" cy="28" r="19" fill={coat} />
            </>
          ) : (
            <path d="M17 54L9 1L54 29H66L111 1L103 54" fill={coat} />
          )}
          {!bear && (
            <path
              d="M21 39L17 13L43 33M99 39L103 13L77 33"
              fill={bat ? "#fc978a" : "#78352c"}
            />
          )}
          <path d="M21 98L39 60H81L99 98" fill={coat} />
          <path d="M37 98L60 63L83 98" fill={ivory} />
          <path d="M7 50L39 22H81L113 50L60 86Z" fill={coat} />
          <path d="M60 22H81L113 50L60 86Z" fill="#2d0e1b" opacity=".21" />
          <path d="M7 50L38 57L60 76L82 57L113 50L60 86Z" fill={ivory} />
          <path d="M113 50L60 86V76L82 57Z" fill={ash} />
          {kind === "Raccoon" && (
            <path
              d="M13 49L34 38L60 50L86 38L107 49L82 65L60 56L38 65Z"
              fill={ink}
              stroke={ivory}
              strokeWidth="5"
            />
          )}
          {bear && <ellipse cx="60" cy="67" rx="21" ry="16" fill={ivory} />}
          {(bat || kind === "Raccoon") && (
            <>
              <circle cx="40" cy="51" r="7" fill={ivory} />
              <circle cx="80" cy="51" r="7" fill={ivory} />
            </>
          )}
          <Eyes gap={20} y={51} />
          <path d="M51 67L60 76L69 67L60 64Z" fill={ink} />
        </>
      )}
    </svg>
  );
}
