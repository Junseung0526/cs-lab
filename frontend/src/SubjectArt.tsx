import './SubjectArt.css'
const art: Record<string, React.ReactNode> = {
  CS: <>
    <path d="M2 2h16v2h2v2h2v16H2z"/>
    <path fill="#679def" d="M4 4h13v2h2v2h1v12H4z"/>
    <path fill="#3964af" d="M18 8h2v12h-2zM4 18h2v2H4z"/>
    <path fill="#addbff" d="M4 4h2v7H4z"/>
    <path d="M6 3h11v8H6zm0 10h12v8H6z"/>
    <path fill="#fffae6" d="M8 4h7v5H8zm0 11h8v5H8z"/>
    <path fill="#89a9b3" d="M8 8h7v1H8zm0 11h8v1H8z"/>
    <path className="disk-head" d="M12 5h2v3h-2z"/>
    <path fill="#f38d63" className="disk-write" d="M9 16h5v2H9z"/>
  </>,
  AI: <>
    <path d="M10 1h4v4h-1v2h6v2h2v3h2v6h-2v2h-2v2H5v-2H3v-2H1v-6h2V9h2V7h6V5h-1z"/>
    <path fill="#ffcf57" className="robot-light" d="M11 2h2v2h-2zM2 13h2v4H2zm18 0h2v4h-2z"/>
    <path fill="#8ddcb5" d="M5 9h14v10h-2v1H7v-1H5z"/>
    <path fill="#d7ffdc" d="M5 9h13v1H6v7H5z"/>
    <path fill="#41aa8b" d="M18 10h1v9h-2v1H7v-1h10v-1h1z"/>
    <path d="M8 11h8v1h1v5H7v-5h1z"/>
    <path fill="#deff9b" className="robot-eyes" d="M9 13h2v3H9zm4 0h2v3h-2z"/>
    <path d="M11 18h2v1h-2z"/>
  </>,
  Backend: <>
    <path d="M5 2h14v2h2v2h1v7h-1v1h1v7H2v-7h1v-1H2V6h1V4h2z"/>
    <path fill="#dad3ff" d="M6 4h12v1h1v1H5V5h1zM4 8h16v3H4zm0 7h16v4H4z"/>
    <path fill="#938bcd" d="M4 10h16v1H4zm0 8h16v1H4z"/>
    <path d="M6 8h2v2H6zm3 0h2v2H9zm-3 7h2v2H6zm3 0h2v2H9z"/>
    <path fill="#ffcf57" className="rack-a" d="M16 8h3v2h-3z"/>
    <path fill="#39c493" className="rack-b" d="M16 15h3v2h-3z"/>
  </>,
  Cloud: <>
    <path d="M8 3h8v2h2v3h3v2h2v7h-2v2H3v-2H1v-7h2V8h3V5h2z"/>
    <path fill="#8bd4f4" d="M9 5h6v2h1v3h4v2h1v4h-2v1H5v-1H3v-4h1v-2h4V7h1z"/>
    <path fill="#fffce8" d="M9 5h6v2h-5v3H8V7h1zM4 10h4v2H5v2H3v-2h1z"/>
    <path fill="#5398d4" d="M19 13h2v3h-2v1H5v-1h12v-1h2z"/>
    <g className="bolt"><path d="M11 10h6v3h-1v1h2v3h-2v2h-2v2h-2v2H8v-4H6v-4h2v-2h2v-2h1z"/>
    <path fill="#ffcf57" d="M12 12h3v1h-1v2h2v1h-1v2h-2v2h-2v1h-1v-2h1v-2H8v-1h2v-2h2z"/></g>
  </>,
  Architecture: <>
    <path d="M8 1h8v8h-3v2h7v4h3v8h-8v-8h3v-2H6v2h3v8H1v-8h3v-4h7V9H8z"/>
    <path className="signal" fill="none" stroke="#ffcf57" d="M12 8v4H5v4m7-8v4h7v4"/>
    <path fill="#ffcf57" className="node-top" d="M10 3h4v4h-4z"/>
    <path fill="#fa956c" className="node-left" d="M3 17h4v4H3z"/>
    <path fill="#71d8b2" className="node-right" d="M17 17h4v4h-4z"/>
    <path fill="#fff4d5" d="M10 3h3v1h-2v2h-1zM3 17h3v1H4v2H3zm14 0h3v1h-2v2h-1z"/>
  </>,
  Security: <>
    <g className="shackle">
      <path d="M6 13V5h2V3h8v2h2v6h-4V7h-4v6z"/>
      <path fill="#b5c9cf" d="M8 5h1V4h6v1h1v6h-1V6H9v6H8z"/>
    </g>
    <path d="M3 10h18v11h-2v2H5v-2H3z"/>
    <path fill="#ffcf57" d="M5 11h14v9h-2v1H7v-1H5z"/>
    <path fill="#fff3af" d="M5 11h12v1H6v6H5z"/>
    <path fill="#e8903b" d="M17 12h2v8h-2v1H7v-2h10z"/>
    <path className="keyhole" d="M10 13h4v3h-1v3h-2v-3h-1z"/>
  </>,
}

export default function SubjectArt({id}:{id:string}) {
  return <svg className="subject-art" aria-hidden="true" width="44" height="44" viewBox="0 0 24 24" fill="#172e28" shapeRendering="crispEdges">{art[id]}</svg>
}
