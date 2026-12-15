import { Fingerprint, ScanLine, Link2, Radar } from "lucide-react";
import Link from "@/components/site/content-link";

const corners = [
  { name: "MyPentest", icon: ScanLine, href: "/mypentest", color: "#80afff", x: 22, y: 19 },
  { name: "EndpointRadar", icon: Radar, href: "/endpointradar", color: "#43e5cd", x: 81, y: 22 },
  { name: "PhishLens", icon: Link2, href: "/phishing-detector", color: "#bf9aff", x: 17, y: 75 },
  { name: "MyOSINT", icon: Fingerprint, href: "/myrecon", color: "#ffb278", x: 82, y: 78 },
];

const plate = "M-152 -9 L-17 -84 Q0 -93 17 -84 L152 -9 Q168 0 152 9 L17 84 Q0 93 -17 84 L-152 9 Q-168 0 -152 -9Z";
const wall =
  "M-160 0 Q-160 5 -152 9 L-17 84 Q0 93 17 84 L152 9 Q160 5 160 0 V15 Q160 20 152 24 L17 99 Q0 108 -17 99 L-152 24 Q-160 20 -160 15Z";
const tracks = ["M295 242 148 161V91", "M305 242 476 147V90", "M293 255 105 359V403", "M309 254 492 356V405"];
export function SuiteCore() {
  return (
    <div className="suite-core">
      <svg viewBox="0 0 600 480" aria-hidden="true" fill="none">
        <defs>
          <pattern id="isogrid" width="64" height="36" patternUnits="userSpaceOnUse">
            <path d="M0 0 64 36M0 36 64 0" stroke="#6197ff" opacity=".18" strokeWidth=".75" />
          </pattern>
          <pattern id="isoled" width="8" height="4.5" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="2" r=".7" fill="#91d8ff" opacity=".65" />
          </pattern>
          <radialGradient id="isofade">
            <stop offset=".42" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="isomask">
            <ellipse cx="300" cy="248" rx="369" ry="260" fill="url(#isofade)" />
          </mask>
          <linearGradient id="isoglass" x2=".85" y2=".9">
            <stop stopColor="#79dbff" />
            <stop offset=".22" stopColor="#145cff" />
            <stop offset=".52" stopColor="#1439ba" />
            <stop offset=".8" stopColor="#1e77ff" />
            <stop offset="1" stopColor="#77eaff" />
          </linearGradient>
          <linearGradient id="isowall">
            <stop stopColor="#85ecff" />
            <stop offset=".04" stopColor="#1645cb" />
            <stop offset=".42" stopColor="#062067" />
            <stop offset=".5" stopColor="#4baaff" />
            <stop offset=".52" stopColor="#1756dd" />
            <stop offset=".94" stopColor="#16398d" />
            <stop offset="1" stopColor="#70eaff" />
          </linearGradient>
          <filter id="isobloom" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="isoblur" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>
        <g mask="url(#isomask)">
          <rect width="600" height="480" fill="url(#isogrid)" />
          <g transform="translate(300 246)">
            {[1.35, 1.65, 1.95].map((n, i) => (
              <path
                key={n}
                d={plate}
                transform={`scale(${n})`}
                stroke="#629aff"
                strokeDasharray={i === 1 ? "2 3" : "0"}
                opacity=".36"
                strokeWidth=".55"
              />
            ))}
            {[-1, 1].flatMap((x) =>
              [-1, 1].map((y) => (
                <g key={x + ":" + y} transform={`scale(${x} ${y})`}>
                  {Array.from({ length: 7 }, (_, i) => (
                    <g key={i} transform={`translate(${i * 22} ${-i * 12.4})`}>
                      <path d="M0 26 145 107V132L238 184" stroke="#3b84ff" opacity=".44" />
                      <circle cx="145" cy="132" r="2" fill="#81caff" />
                    </g>
                  ))}
                </g>
              )),
            )}
          </g>
        </g>
        {tracks.map((d, i) => (
          <g key={d} stroke={corners[i].color}>
            <path d={d} strokeWidth="5" filter="url(#isobloom)" opacity=".65" />
            <path d={d} opacity=".65" />
            <path
              d={d}
              pathLength="100"
              className="suite-pulse"
              strokeWidth="2"
              style={{ animationDelay: -i * 0.7 + "s" }}
            />
          </g>
        ))}
        <g transform="translate(300 300)">
          <path d={plate} fill="#054bff" filter="url(#isoblur)" />
          {[0, -42, -84].map((y, i) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path d={wall} fill="url(#isowall)" stroke="#4385ff" />
              <path
                d={plate}
                fill={i === 2 ? "url(#isoglass)" : "#09225d"}
                fillOpacity=".92"
                stroke="#8ddfff"
                strokeWidth="1.5"
              />
              <path d={plate} fill="url(#isoled)" transform="scale(.91)" stroke="#9ad8ff" strokeWidth=".7" />
              <path d={plate} stroke="#34c9ff" strokeWidth="6" filter="url(#isobloom)" />
              {[-1, 1].map((n) => (
                <g key={n} transform={`scale(${n} 1)`}>
                  <path d="M18 92 150 19" stroke="#4bbcff" strokeWidth="3" strokeDasharray="1 4" />
                  <path d="M45 70 94 43" stroke="#cdfcff" strokeWidth="2.3" />
                </g>
              ))}
              {i < 2 && (
                <path
                  d={plate}
                  transform="translate(0 -14) scale(.83)"
                  fill="#158aff"
                  stroke="#a4faff"
                  strokeWidth="6"
                  filter="url(#isobloom)"
                />
              )}
            </g>
          ))}
        </g>
        <g className="suite-shield">
          <path
            id="shield-face"
            d="M300 72Q341 102 385 108V169Q385 238 300 279Q215 238 215 169V108Q259 102 300 72Z"
            fill="#0477ff"
            stroke="#2c99ff"
            strokeWidth="8"
            filter="url(#isoblur)"
          />
          <use href="#shield-face" filter="none" transform="translate(0 8)" fill="#1155d4" />
          <path
            d="M300 72Q341 102 385 108V169Q385 238 300 279Q215 238 215 169V108Q259 102 300 72Z"
            fill="url(#isoglass)"
            stroke="#c6f8ff"
            strokeWidth="2.4"
          />
          <path
            d="M300 85Q335 109 374 117V169Q374 230 300 266Q226 230 226 169V117Q265 109 300 85Z"
            fill="#051a5d"
            fillOpacity=".68"
            stroke="#8defff"
            strokeWidth="1.5"
          />
          <path d="M300 86V265Q227 230 227 169V118Q265 109 300 86" fill="url(#isoglass)" opacity=".48" />
          <path d="M300 86V265Q227 230 227 169V118Q265 109 300 86" fill="url(#isoled)" opacity=".45" />
          <path d="m265 173 24 24 48-54" stroke="#74ffff" strokeWidth="18" filter="url(#isobloom)" />
          <path
            d="m265 173 24 24 48-54"
            stroke="white"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
      {corners.map(({ name, icon: Icon, href, color, x, y }) => (
        <Link key={name} href={href} style={{ left: x + "%", top: y + "%", color }} className="suite-node">
          <Icon size={19} />
          <span>{name}</span>
        </Link>
      ))}
    </div>
  );
}
