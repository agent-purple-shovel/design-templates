const sequence = (n: number) => Array.from({ length: n }, (_, i) => i);

// Each object uses a 400 × 440 studio with a shared baseline at y = 350.
export function Sculpture({
  shape,
  paint,
  id,
  tone,
}: {
  shape: string;
  paint: (key: string) => string;
  id: (key: string) => string;
  tone: (amount: number) => string;
}) {
  const lip = (x: number, y: number, rx: number, ry: number, rim = 4) => (
    <>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={paint("lip")} />
      <ellipse
        cx={x}
        cy={y}
        rx={rx - rim}
        ry={ry * 0.72}
        fill={paint("inside")}
      />
    </>
  );
  const cup =
    "M119 234 Q119 221 200 221 Q281 221 281 234 L274 309 Q271 331 258 335 L258 343 C257 356 143 356 142 343 L142 335 Q129 331 126 309Z";
  const flute =
    "M166 81 L164 121 C161 158 97 171 97 246 Q97 311 149 346 C159 354 241 354 251 346 Q303 311 303 246 C303 171 239 158 236 121 L234 81Z";
  const loop =
    "M164 87 C164 114 77 131 77 238 C77 287 107 323 144 343 C165 355 236 355 256 343 C302 316 323 282 323 238 C323 144 236 114 236 87 L236 67 Q200 62 164 67Z M213 152 C265 152 278 292 208 292 C138 292 157 152 213 152Z";

  switch (shape) {
    case "halo":
      return (
        <>
          <path d={loop} fillRule="evenodd" fill={paint("round")} />
          <clipPath id={id("ring")}>
            <path d={loop} clipRule="evenodd" />
          </clipPath>
          <g clipPath={paint("ring")}>
            <ellipse cx="179" cy="227" rx="154" ry="182" fill={paint("hole")} />
            <path
              d="M146 54H260V102Q194 120 146 98Z"
              fill={paint("body")}
              mask={paint("fade")}
            />
            <path
              d={loop}
              fill="none"
              stroke={tone(-0.32)}
              strokeWidth="2"
              filter={paint("blur")}
            />
          </g>
          {lip(200, 67, 36, 4, 7)}
        </>
      );
    case "dome":
      return (
        <>
          <path
            d="M172 190H228L248 339C250 357 150 357 152 339Z"
            fill={paint("metal")}
          />
          <path
            d="M172 190H228L248 339C250 357 150 357 152 339Z"
            fill={paint("under")}
          />
          <path
            d="M177 211L167 341L171 342L180 211Z"
            fill="white"
            opacity=".32"
            filter={paint("small")}
          />
          <path
            d="M153 341C155 351 243 353 248 340"
            fill="none"
            stroke={tone(-0.7)}
            strokeWidth="2"
          />
          <rect x="183" y="159" width="34" height="65" fill={paint("brass")} />
          <ellipse cx="200" cy="207" rx="137" ry="14" fill="#382014" />
          <ellipse cx="200" cy="209" rx="132" ry="9" fill="#fae4b2" />
          <path
            d="M63 207C63 122 123 73 200 73S337 122 337 207C337 222 63 222 63 207"
            fill={paint("gloss")}
          />
          <path
            d="M65 204Q66 153 98 117Q73 153 70 206Z"
            fill={tone(0.48)}
            opacity=".65"
            filter={paint("small")}
          />
          <path
            d="M99 143 Q110 121 130 107 L145 110 Q129 123 119 146Z M123 146 Q132 126 148 111L156 113Q143 125 134 146Z"
            fill="#fff6df"
            opacity=".61"
            filter={paint("small")}
          />
          <path
            d="M105 153L118 154L112 174L97 171Z"
            fill="#ffeece"
            opacity=".21"
            filter={paint("blur")}
          />
          <path
            d="M66 207C67 220 332 221 336 207"
            fill="none"
            stroke={tone(-0.74)}
            strokeWidth="3"
          />
          <path
            d="M68 205Q78 212 164 214"
            fill="none"
            stroke={tone(0.8)}
            opacity=".65"
          />
        </>
      );
    case "bowl":
      return (
        <>
          <path
            d="M158 237H242L264 339C267 357 133 357 136 339Z"
            fill={paint("body")}
          />
          <path
            d="M158 237H242L264 339C267 357 133 357 136 339Z"
            fill={paint("under")}
          />
          <path
            d="M42 184C42 238 133 278 200 278S358 238 358 184Z"
            fill={paint("stone")}
          />
          <ellipse cx="200" cy="184" rx="158" ry="33" fill={paint("lip")} />
          <ellipse cx="200" cy="184" rx="147" ry="28" fill={paint("concave")} />
        </>
      );
    case "flute":
      return (
        <>
          <path d={flute} fill={paint("body")} />
          {sequence(21).map((i) => {
            const edge = (j: number) => Math.sin((j / 21 - 0.5) * Math.PI);
            const x = (w: number, j = i) => 200 + w * edge(j);
            const side = (j: number) =>
              "C" +
              x(34, j) +
              " 166 " +
              x(103, j) +
              " 165 " +
              x(103, j) +
              " 246 Q" +
              x(103, j) +
              " 311 " +
              x(51, j) +
              " " +
              (353 - 7 * edge(j) ** 2);
            const j = i + 1;
            return (
              <g key={i}>
                <path
                  d={
                    "M" +
                    x(34) +
                    " 81 L" +
                    x(34) +
                    " 121 " +
                    side(i) +
                    " Q" +
                    (x(51) + x(51, j)) / 2 +
                    " " +
                    (358 - 11 * edge(i) ** 2) +
                    " " +
                    x(51, j) +
                    " " +
                    (353 - 7 * edge(j) ** 2) +
                    " Q" +
                    x(103, j) +
                    " 311 " +
                    x(103, j) +
                    " 246 C" +
                    x(103, j) +
                    " 165 " +
                    x(34, j) +
                    " 166 " +
                    x(34, j) +
                    " 121 L" +
                    x(34, j) +
                    " 81Z"
                  }
                  fill={paint("rib")}
                />
                <path
                  d={"M" + x(34) + " 81 L" + x(34) + " 121 " + side(i)}
                  fill="none"
                  stroke={tone(-0.67)}
                  strokeWidth="1.6"
                />
                <path
                  d={
                    "M" +
                    x(34, i + 0.17) +
                    " 81 L" +
                    x(34, i + 0.17) +
                    " 121 " +
                    side(i + 0.17)
                  }
                  fill="none"
                  stroke={tone(0.36)}
                  strokeWidth="1.5"
                />
              </g>
            );
          })}
          <path d={flute} fill={paint("woodShade")} />
          {lip(200, 81, 34, 5, 5)}
        </>
      );
    case "jug":
      return (
        <>
          <path
            d="M254 153C353 99 361 261 260 272"
            fill="none"
            stroke={tone(-0.64)}
            strokeWidth="20"
          />
          <path
            d="M254 153C353 99 361 261 260 272"
            fill="none"
            stroke={tone(0.45)}
            strokeWidth="10"
          />
          <path
            d="M95 109 Q122 141 122 160 L110 317 C107 366 275 366 272 317 L260 127 Q211 128 95 109"
            fill={paint("glass")}
          />
          <path
            d="M95 109 Q161 133 260 127 Q244 108 95 109"
            fill={paint("inside")}
            stroke={tone(-0.44)}
            strokeWidth="4"
          />
          <ellipse
            cx="191"
            cy="324"
            rx="77"
            ry="19"
            fill={paint("concave")}
            stroke={tone(-0.48)}
            strokeWidth="5"
          />
          <path
            d="M139 146L131 305"
            stroke="#fff"
            strokeWidth="6"
            opacity=".66"
            filter={paint("small")}
          />
        </>
      );
    case "fold":
      return (
        <>
          <path
            d="M175 199Q178 224 141 267Q108 306 157 346Q200 359 243 346Q292 306 259 267Q222 224 225 199Z"
            fill={paint("oak")}
          />
          <path
            d="M175 199H225Q230 230 252 260H148Q170 230 175 199Z"
            fill={paint("under")}
          />
          {sequence(55).map((i) => {
            const x = (j: number, w: number) =>
              200 + Math.sin((j / 55 - 0.5) * Math.PI) * w;
            return (
              <g key={i}>
                <path
                  fill={tone(0.55)}
                  d={`M${x(i, 73)} 78 H${x(i + 1, 73)} L${x(i + 1, 151)} 218 H${x(i, 151)}Z`}
                />
                <path
                  fill={tone(-0.26)}
                  d={`M${x(i + 0.6, 73)} 78 H${x(i + 1, 73)} L${x(i + 1, 151)} 218 H${x(i + 0.6, 151)}Z`}
                />
              </g>
            );
          })}
          <path d="M127 78H273L351 218H49Z" fill={paint("woodShade")} />
        </>
      );
    case "arch":
      return (
        <>
          {[0, 1].map((k) => (
            <g key={k} transform={k ? "translate(65 64) scale(.7 .82)" : ""}>
              <path
                d="M50 348V254A150 150 0 0 1 350 254V348Z"
                fill={paint("round")}
              />
              <path
                d="M110 348V254A90 90 0 0 1 290 254V348Z"
                fill={paint("inside")}
              />
            </g>
          ))}
          <path
            d="M165 351V268A40 54 0 0 1 245 268V351Z"
            fill={paint("concave")}
          />
        </>
      );
    case "cups":
      return (
        <g transform="translate(40 70) scale(.8)">
          {[0, -97, -194].map((y) => (
            <g key={y} transform={"translate(0 " + y + ")"}>
              <path d={cup} fill={paint("body")} />
              <path d={cup} fill={paint("woodShade")} opacity=".45" />
              {lip(200, 234, 81, 15, 6)}
            </g>
          ))}
        </g>
      );
    case "hour":
      return (
        <>
          <path
            d="M132 115H268L214 209V221L276 341Q200 362 124 341L186 221V209Z"
            fill={paint("metal")}
          />
          {lip(200, 115, 68, 12, 54)}
        </>
      );
    case "orb":
      return (
        <>
          <path
            d="M134 240H266V341C266 356 134 356 134 341Z"
            fill={paint("metal")}
          />
          <path d="M134 240H266V341H134Z" fill={paint("under")} />
          <circle cx="200" cy="168" r="103" fill={paint("opal")} />
        </>
      );
    case "bud":
      return (
        <>
          <path
            d="M168 116H232V159C232 182 315 167 315 255Q315 324 251 347Q200 356 149 347Q85 324 85 255C85 167 168 182 168 159Z"
            fill={paint("round")}
          />
          {lip(200, 116, 32, 5)}
        </>
      );
    default:
      return (
        <>
          {[0, 1].map((i) => (
            <g key={i} transform={"translate(" + i * 154 + " 10)"}>
              <path
                d="M44 340V137L80 127Q197 145 197 329L162 340Z"
                fill={paint("body")}
              />
              <path d="M44 340V137Q162 151 162 340Z" fill={tone(0.23)} />
            </g>
          ))}
        </>
      );
  }
}
