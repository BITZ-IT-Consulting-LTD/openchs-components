// telephony / cti (L-side) — PHASE 4 (designed, not built).
//
// Will export `useCallFeed()` + a cti store + CallStatus/Wallboard widgets that overlay the
// gateway's live feed (the named-JSON contract in CHS/VOICEAPPS_GATEWAY_MIGRATION.md §5). The
// new cti.js-equivalent. HARD RULE (decision #6): widgets NEVER import telephony; the app wires
// feed -> widget. Browser SIP/WebRTC media is a separate module from this state feed.
//
// Exposed as a separate subpath entry (`@bitz-it-consulting-ltd/components/telephony`) when it contains code.
export {}
