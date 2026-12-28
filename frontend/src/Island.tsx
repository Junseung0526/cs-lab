export default function Island(){
 return <svg className="lab-island" viewBox="0 0 400 224" aria-hidden="true">
  <defs>
    <linearGradient id="moss" x2=".2" y2="1"><stop stopColor="#c5fa80"/><stop offset=".6" stopColor="#59c68a"/><stop offset="1" stopColor="#358474"/></linearGradient>
    <linearGradient id="falls" x2="0" y2="1"><stop stopColor="#8affee"/><stop offset="1" stopColor="#42e5ee" stopOpacity="0"/></linearGradient>
    <radialGradient id="screen"><stop stopColor="#266454"/><stop offset="1" stopColor="#092c31"/></radialGradient>
    <pattern id="crt" width="1" height="3" patternUnits="userSpaceOnUse"><path d="M0 0h1" stroke="#76fff9" opacity=".14"/></pattern>
    <g id="fir" strokeLinejoin="round" stroke="#102d35" strokeWidth="2">
      <path fill="#875843" d="M-3 0v-19h6V0z"/>
      <path fill="#136452" d="M0-55 11-34H7l8 12h-5l9 15-19 3-19-3 9-15h-5l8-12h-4z"/>
      <path stroke="none" fill="#3eb47a" d="M0-53v21l-7 11 4-1-5 15-9-1 10-16h-5l8-12h-5z"/>
      <path fill="#bded85" stroke="none" d="M0-53-5-35h-4zm-5 20-4 10h-4zm-4 13-4 11h-4z"/>
    </g>
    <g id="spark-chip"><path d="M0-6 1-1 6 0 1 1 0 6-1 1-6 0-1-1Z" fill="#fff7a3"/></g>
  </defs>
  <g className="island-rear">
    <path d="M29 135 Q-16 80 195 58T377 103" fill="none" stroke="#a3fff9" opacity=".52" strokeDasharray="2 6"/>
    <g className="island-moon">
     <circle cx="312" cy="49" r="34" fill="#fce3a6" opacity=".09"/>
     <circle cx="312" cy="49" r="26" fill="#ffdda6"/>
     <path fill="#f5b079" d="M290 61h43l-5 6h-32zm8 9h29l-9 4h-12zM315 54h22v3h-22z"/>
     <ellipse cx="312" cy="49" rx="46" ry="8" fill="none" stroke="#ffe2bf" strokeWidth="2" transform="rotate(-20 312 49)"/>
    </g>
    {[55,124,232,292,366,101].map((x,i)=><use href="#spark-chip" key={x} x={x} y={[54,31,18,94,119,172][i]} className="island-light" style={{animationDelay:-i*.43+'s'}}/>)}
  </g>
  <g className="island-float">
   <g stroke="#102937" strokeWidth="2" strokeLinejoin="round">
    <path fill="#2e4353" d="M62 122 89 108 202 93 333 120 326 148 300 160 298 171 273 178 258 201 234 197 210 213 183 204 173 188 142 187 131 174 114 175 101 160 89 159Z"/>
    <path fill="#43516a" d="M65 124 205 159 210 213 183 204 173 188 142 187 131 174 114 175 101 160 89 159Z"/>
    <path fill="#5a6681" stroke="none" d="m84 132 24 10 6 28-11-13-9-1zm46 14 22 8 8 29-16-2zm45 14 19 5 8 40-16-4z"/>
    <path fill="#172f42" stroke="none" d="m224 160 36-7-20 36-10-3-16 16zm54-11 28-12-12 29-22 7z"/>
    <path fill="#23745b" d="M61 117 196 81 334 119 331 136 297 146 291 155 257 161 252 169 201 182 165 171 160 165 112 154 107 148 63 135Z"/>
    <path fill="url(#moss)" d="M61 117 96 102 119 102 170 83 231 81 271 94 282 92 334 117 326 126 291 137 277 144 251 145 238 152 201 163 177 157 168 152 115 141 108 136 69 126Z"/>
    <path stroke="#a0e67d" fill="none" d="M70 125 108 135 116 140 169 151 180 156 201 162 239 151M288 137l37-12"/>
   </g>
   <path fill="#227664" d="M90 121 121 111 145 117 194 118 243 109 294 121 262 132 239 131 203 144 132 132Z"/>
   <path fill="#68eae1" d="M182 124 141 132 128 143 152 149 159 137 190 129Z"/>
   <path fill="url(#falls)" d="m128 143 24 6 5 91-31-1z"/>
   <path d="M130 144v80m7-77v72m12-70v95" fill="none" stroke="#bbfff0" strokeWidth="2" className="fall-foam"/>
   <path d="M130 143l22 6" stroke="#eafff0" strokeWidth="4"/>
   {[ [91,119,.66],[113,113,1.17],[129,118,.62],[264,114,.86],[291,121,1.15],[309,128,.7] ].map(([x,y,k])=><use key={x} href="#fir" transform={`translate(${x} ${y}) scale(${k})`}/>)}
   <g fill="#ffefa4">{[79,103,120,167,200,216,260,274,314].map((x,i)=><path key={x} transform={`translate(${x} ${[121,129,125,146,154,153,136,128,119][i]})`} d="M0 0h4v3H0zm4-4h2v3H4Z"/>)}</g>
   <g className="island-pc" stroke="#152f36" strokeWidth="2.5" strokeLinejoin="round">
     <path fill="#163740" opacity=".46" stroke="none" d="m138 126 45-13 73-3 20 11-68 21z"/>
     <path fill="#a9a189" d="M141 48l21-10h84l5 4v68l-20 12-88-12z"/>
     <path fill="#fff1c1" d="M141 48l21-10h83l-17 10z"/>
     <path fill="#e3d7af" d="M140 50q0-4 6-4h79q7 0 7 7v64l-4 5h-83l-5-4z"/>
     <path stroke="#fff7d8" fill="none" d="M143 112V51q0-2 4-2h77"/>
     <path fill="#a69475" d="M149 57h73v45h-73z"/>
     <rect x="152" y="59" width="68" height="41" rx="6" fill="url(#screen)"/>
     <rect x="152" y="59" width="68" height="41" rx="6" fill="url(#crt)" stroke="none"/>
     <path d="M157 70q0-6 6-6h18" stroke="#a8f2c4" opacity=".3" fill="none"/>
     <g className="desk-gaze" fill="#a0ffbd" stroke="none">
       <path className="pc-eyes" d="M173 73h5v8h-5zm21 0h5v8h-5z"/>
       <path d="M180 84h3v2h6v-2h3v3h-3v2h-6v-2h-3z"/>
     </g>
     <path stroke="#48504d" d="M192 111h28m17-38 9-5m-9 10 9-5m-9 10 9-5m-9 10 9-5m-9 10 9-5"/>
     <path fill="#f88653" d="M150 109h7v6h-7z"/><circle className="island-light" cx="165" cy="112" r="2.5" fill="#39d98a" stroke="none"/>
     <path fill="#9b8c6c" d="M149 133h80v6h-80z"/>
     <path fill="#fff5cf" d="M157 125h81l-8 11h-82z"/>
     <path stroke="#867d68" strokeDasharray="5 1" d="M159 129h72m-75 4h71"/>
     <path d="M241 131l3-5h9l-2 6z" fill="#fff3c1"/>
   </g>
   <path fill="none" stroke="#b0ffb7" strokeWidth="2" d="M82 134l20 6 9 9 13 3m85 21 32-10 9-6 30-6 10-8 34-12" strokeDasharray="6 15" className="island-bus"/>
  </g>
  <g className="island-front">
   {[[54,95,1],[337,152,.72],[78,167,.47],[251,32,.46]].map(([x,y,k],i)=><g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
    <g className="island-cube" style={{animationDelay:-i*1.4+'s'}} stroke="#193c40" strokeLinejoin="round" strokeWidth="2">
      <path d="M-13 0 0-7 13 0 0 7Z" fill="#fff3a2"/><path d="M-13 0 0 7v15l-13-7Z" fill="#ffc452"/><path d="M0 7 13 0v15L0 22Z" fill="#f48747"/>
    </g>
   </g>)}
  </g>
 </svg>
}
