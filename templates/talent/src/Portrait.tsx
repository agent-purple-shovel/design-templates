import React from "react";

// Skin, shadow, hair, clothing and paper colours for each sitter.
const inks = [
  ["#ffb07e", "#e56a49", "#291830", "#ef4827", "#ffbf8c"],
  ["#ffca97", "#dc805b", "#793e2e", "#326854", "#cfdcc1"],
  ["#ab5741", "#75332f", "#28172b", "#ffb932", "#f6babc"],
  ["#e99964", "#bc5444", "#332034", "#8464b8", "#c6b9eb"],
  ["#c87550", "#913d36", "#4b2433", "#fd7756", "#ffe39d"],
  ["#f8b780", "#cf6c42", "#d36632", "#32527b", "#a9cfdf"],
  ["#ffce9f", "#ec805f", "#221933", "#a84658", "#f1b0a1"],
  ["#864534", "#532631", "#211829", "#338779", "#e9c399"],
  ["#ffba92", "#de754d", "#813635", "#522947", "#e6c0ec"],
  ["#b66540", "#83352a", "#301b29", "#397c62", "#ffdc91"],
];
export default function Portrait({
  id,
  large = false,
}: {
  id: number;
  large?: boolean;
}) {
  const [skin, shade, hair, shirt, paper] = inks[id];
  const short = id % 2 === 1;
  const curls = [2, 5, 7, 8].includes(id);
  const glasses = [0, 3, 6, 9].includes(id);
  const ink = "#291830";
  return (
    <svg
      aria-hidden="true"
      className={large ? "talent-art" : "talent-avatar"}
      viewBox={large ? "0 0 300 300" : "34 13 232 232"}
      fill={ink}
    >
      {!large && <rect width="300" height="300" fill={paper} />}
      <g
        transform={
          [1, 4, 7, 8].includes(id) ? "translate(300 0) scale(-1 1)" : undefined
        }
      >
        {curls && (
          <g fill={hair}>
            {Array.from({ length: 12 }, (_, i) => (
              <circle
                key={i}
                cx={153 + Math.cos(i * 0.524) * 72}
                cy={100 + Math.sin(i * 0.524) * 70}
                r={short ? 26 : 49}
              />
            ))}
          </g>
        )}
        {short ? (
          <path
            fill={hair}
            d="M83 122Q51 72 84 44Q66 8 134 26Q208 4 222 59Q256 84 207 163L121 157Z"
          />
        ) : (
          <path
            fill={hair}
            d="M142 25C207 4 241 56 243 113S252 193 277 201Q265 208 256 202Q268 217 281 214C247 260 82 245 41 203Q60 206 68 184Q50 197 39 186C78 177 41 57 111 30Q127 22 142 25"
          />
        )}
        {id === 4 && <circle cx="214" cy="57" r="51" fill={hair} />}
        <path
          fill={skin}
          d="M128 155L123 217L84 233L137 288L217 222L187 202L184 130Z"
        />
        <path fill={shade} d="M126 158L124 211Q165 199 180 151Z" />
        <path
          fill={skin}
          d="M87 91Q87 45 143 44Q198 42 199 107L199 135Q186 172 148 185Q119 198 103 182Q82 162 85 122Z"
        />
        <path fill={shade} d="M112 119L99 146L114 148Z" />
        <path
          d="M102 146l8 2M143 171q-7 4-14 3"
          stroke={ink}
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
        <g fill={hair}>
          {short ? (
            <path d="M78 104L76 53L181 30L219 83L201 134L182 123L175 76Q164 94 145 93L158 77Q112 100 84 84Z" />
          ) : id === 6 ? (
            <path d="M77 95Q99 20 167 41L210 99L189 129L169 92L133 94L131 79L126 94Z" />
          ) : (
            <path d="M69 112Q69 25 142 31L195 43L216 112L183 139Q178 92 133 62Q119 93 69 112" />
          )}
          <path d="M125 104Q146 85 165 103Q144 97 125 107M86 100Q97 92 106 103L106 106Q96 101 86 104" />
        </g>
        <g fill={skin}>
          <ellipse
            cx="194"
            cy="132"
            rx="16"
            ry="21"
            transform="rotate(28 194 132)"
          />
        </g>
        <path
          d="M190 136q6-17 13-11m-12 10q9-6 6 3"
          fill="none"
          stroke={shade}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g fill="white">
          <path d="M127 121Q136 110 153 117Q143 129 127 121M87 118Q95 110 104 121Q93 126 87 118" />
        </g>
        <ellipse cx="136" cy="119" rx="5" ry="6" />
        <ellipse cx="94" cy="118" rx="4" ry="5" />
        <path d="M125 122Q136 107 159 115L151 119Q138 113 125 122M84 114Q97 108 105 122Q97 114 87 118Z" />
        <ellipse fill={shade} opacity=".62" cx="157" cy="140" rx="13" ry="6" />
        {!short && (
          <path
            fill="#c52c26"
            d="M107 159Q114 158 119 155L123 157Q133 153 144 153Q123 178 107 159"
          />
        )}
        {[1, 9].includes(id) && (
          <path
            fill={hair}
            d="M87 137Q98 165 116 170Q154 175 187 133Q180 190 121 195Q88 194 87 137"
          />
        )}
        <path
          d="M109 160Q125 164 141 154"
          fill="none"
          stroke={ink}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {glasses && (
          <g fill="none" stroke={ink} strokeWidth="5" strokeLinejoin="round">
            <path d="M119 112Q139 104 170 110L166 122Q163 136 143 136Q123 136 119 112L108 112Q107 135 93 133Q78 131 77 108Q95 104 108 112M168 112L193 114" />
          </g>
        )}
        {!short && (
          <g stroke="#ffda5d" strokeWidth="5" fill="none">
            <ellipse cx="198" cy="161" rx="10" ry="17" />
            <circle cx="192" cy="146" r="3" />
          </g>
        )}
        <path
          fill={shirt}
          d="M12 306Q24 237 76 225L119 205Q135 231 188 198L239 222Q289 238 298 306Z"
        />
        {[0, 2, 5, 8].includes(id) ? (
          <g stroke="#fff0d6" fill="none" strokeWidth="9">
            <path d="M49 239Q165 281 261 237M29 264Q163 310 282 261M20 290Q146 333 292 288" />
            <path d="M108 210Q138 247 200 204" strokeWidth="6" />
          </g>
        ) : (
          <path
            d="M115 202L145 222L102 244L88 217ZM191 195L145 222L186 244L213 209Z"
            fill="#fff0da"
          />
        )}
        <path
          fill="none"
          stroke={ink}
          strokeWidth="2.5"
          d="M68 300L60 274M230 300L232 269"
        />
        {!short && !curls && (
          <path
            d="M143 40Q203 21 221 100M78 86Q92 46 123 41M231 142Q229 189 247 198"
            fill="none"
            stroke="white"
            opacity=".2"
            strokeWidth="2"
          />
        )}
      </g>
    </svg>
  );
}
