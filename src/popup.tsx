import "./styles/globals.css"

import { PopupApp } from "./app/popup/PopupApp"

export default function Popup() {
  return (
    <div
      id="heta-popup-root"
      style={{
        width: "520px",
        minWidth: "520px",
        maxWidth: "520px",
        height: "590px",
        minHeight: "590px",
        maxHeight: "590px",
        overflow: "hidden"
      }}>
      <PopupApp />
    </div>
  )
}

