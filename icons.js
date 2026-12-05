/*
 * Icon sprite — paths exported from the Figma "Icon" component set.
 * Stroked glyphs use vector-effect="non-scaling-stroke" so every icon draws a true 1.5px line,
 * whatever size it is displayed at (e.g. 32px Figma icons shown at 20px in the Elevation Graph).
 * All colours are `currentColor` so component states can recolour them via CSS tokens.
 * Injected synchronously so <use href="#i-..."> works over file:// too.
 */
document.body.insertAdjacentHTML('afterbegin', `
<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="i-work" viewBox="0 0 20 20" fill="currentColor">
    <path d="M14.8321 13.5261C12.9087 13.5261 10.9142 11.3223 10.9142 10C10.9142 8.6777 12.9087 6.47388 14.8321 6.47388C16.7555 6.47388 18.75 8.6777 18.75 10C18.75 11.3223 16.7555 13.5261 14.8321 13.5261Z"/>
    <path d="M5.16791 13.5261C3.24453 13.5261 1.25 11.3223 1.25 10C1.25 8.6777 3.24453 6.47388 5.16791 6.47388C7.09129 6.47388 9.08582 8.6777 9.08582 10C9.08582 11.3223 7.09129 13.5261 5.16791 13.5261Z"/>
    <path d="M13.5261 5.16791C13.5261 7.09129 11.3223 9.08582 10 9.08582C8.6777 9.08582 6.47388 7.09129 6.47388 5.16791C6.47388 3.24453 8.6777 1.25 10 1.25C11.3223 1.25 13.5261 3.24453 13.5261 5.16791Z"/>
    <path d="M13.5261 14.8321C13.5261 16.7555 11.3223 18.75 10 18.75C8.6777 18.75 6.47388 16.7555 6.47388 14.8321C6.47388 12.9087 8.6777 10.9142 10 10.9142C11.3223 10.9142 13.5261 12.9087 13.5261 14.8321Z"/>
  </symbol>
  <symbol id="i-ai" viewBox="0 0 20 20" fill="currentColor">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M15.625 3.125C16.3154 3.125 16.875 3.68464 16.875 4.375V15.625C16.8749 16.3153 16.3153 16.875 15.625 16.875H4.375C3.68476 16.8749 3.12508 16.3152 3.125 15.625V4.375C3.125 3.6847 3.68471 3.12508 4.375 3.125H15.625ZM8.06274 8.06274V11.9373H11.9373V8.06274H8.06274Z"/>
  </symbol>
  <symbol id="i-about" viewBox="0 0 20 20" fill="currentColor">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M10 1.97433C14.4325 1.97433 18.0257 5.56755 18.0257 10C18.0256 14.4324 14.4324 18.0257 10 18.0257C5.56756 18.0257 1.97436 14.4324 1.97433 10C1.97433 5.56755 5.56755 1.97433 10 1.97433ZM8.89686 8.89686L5.91532 10L8.89686 11.1031L10 14.0847L11.1031 11.1031L14.0847 10L11.1031 8.89686L10 5.91532L8.89686 8.89686Z"/>
  </symbol>
  <symbol id="i-menu" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
    <path vector-effect="non-scaling-stroke" d="M3.125 5H16.875M3.125 10H16.875M3.125 15H16.875"/>
  </symbol>
  <symbol id="i-arrow-left" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M16.875 10H3.125M8.75 15.625L3.125 10L8.75 4.375"/>
  </symbol>
  <symbol id="i-acorn" viewBox="0 0 28.8 28.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M24.3 12.6V14.4C24.3 20.3625 14.4 24.3 14.4 27C14.4 24.3 4.5 20.3625 4.5 14.4V12.6M24.3 12.6C24.5387 12.6 24.7676 12.5052 24.9364 12.3364C25.1052 12.1676 25.2 11.9387 25.2 11.7C25.2 10.2678 24.6311 8.89432 23.6184 7.88162C22.6057 6.86893 21.2322 6.3 19.8 6.3H9C7.56783 6.3 6.19432 6.86893 5.18162 7.88162C4.16893 8.89432 3.6 10.2678 3.6 11.7C3.6 11.9387 3.69482 12.1676 3.8636 12.3364C4.03239 12.5052 4.2613 12.6 4.5 12.6M24.3 12.6H4.5M14.4 6.3V5.4C14.4 4.44522 14.7793 3.52955 15.4544 2.85442C16.1295 2.17928 17.0452 1.8 18 1.8"/>
  </symbol>
  <symbol id="i-acorn-filled" viewBox="0 0 28.8 28.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path fill="currentColor" stroke="none" d="M9 6.3H19.8C21.2322 6.3 22.6057 6.86893 23.6184 7.88162C24.6311 8.89432 25.2 10.2678 25.2 11.7C25.2 11.9387 25.1052 12.1676 24.9364 12.3364C24.7676 12.5052 24.5387 12.6 24.3 12.6H4.5C4.2613 12.6 4.03239 12.5052 3.8636 12.3364C3.69482 12.1676 3.6 11.9387 3.6 11.7C3.6 10.2678 4.16893 8.89432 5.18162 7.88162C6.19432 6.86893 7.56783 6.3 9 6.3Z"/>
    <path vector-effect="non-scaling-stroke" d="M24.3 12.6V14.4C24.3 20.3625 14.4 24.3 14.4 27C14.4 24.3 4.5 20.3625 4.5 14.4V12.6M24.3 12.6C24.5387 12.6 24.7676 12.5052 24.9364 12.3364C25.1052 12.1676 25.2 11.9387 25.2 11.7C25.2 10.2678 24.6311 8.89432 23.6184 7.88162C22.6057 6.86893 21.2322 6.3 19.8 6.3H9C7.56783 6.3 6.19432 6.86893 5.18162 7.88162C4.16893 8.89432 3.6 10.2678 3.6 11.7C3.6 11.9387 3.69482 12.1676 3.8636 12.3364C4.03239 12.5052 4.2613 12.6 4.5 12.6M24.3 12.6H4.5M14.4 6.3V5.4C14.4 4.44522 14.7793 3.52955 15.4544 2.85442C16.1295 2.17928 17.0452 1.8 18 1.8"/>
  </symbol>
  <symbol id="i-chat" viewBox="0 0 28.8 28.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M8.99212 23.7499C11.2607 25.0628 13.9294 25.506 16.5006 24.9967C19.0718 24.4873 21.37 23.0603 22.9667 20.9816C24.5635 18.903 25.3498 16.3146 25.1791 13.699C25.0083 11.0834 23.8922 8.61919 22.0387 6.76575C20.1853 4.91232 17.7211 3.79618 15.1055 3.62544C12.4899 3.4547 9.90151 4.24101 7.82285 5.83776C5.74419 7.43451 4.31717 9.73273 3.80785 12.3039C3.29852 14.8751 3.74165 17.5438 5.05462 19.8124L3.64725 24.0143C3.59437 24.1728 3.58669 24.343 3.62509 24.5057C3.66348 24.6684 3.74643 24.8172 3.86463 24.9354C3.98283 25.0536 4.13162 25.1365 4.29431 25.1749C4.457 25.2133 4.62717 25.2056 4.78575 25.1527L8.99212 23.7499Z"/>
  </symbol>
  <symbol id="i-link" viewBox="0 0 28.8 28.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M15.9052 7.2765L17.1428 6.039C17.6298 5.55182 18.208 5.16536 18.8445 4.9017C19.4809 4.63803 20.163 4.50232 20.8519 4.50232C21.5408 4.50232 22.2229 4.63803 22.8593 4.9017C23.4957 5.16536 24.074 5.55182 24.561 6.039C25.0482 6.52604 25.4346 7.10428 25.6983 7.7407C25.962 8.37712 26.0977 9.05925 26.0977 9.74813C26.0977 10.437 25.962 11.1191 25.6983 11.7555C25.4346 12.392 25.0482 12.9702 24.561 13.4573L20.655 17.3632C20.1674 17.8509 19.5884 18.2377 18.9512 18.5014C18.3139 18.7651 17.631 18.9005 16.9413 18.9C16.2517 18.8995 15.5689 18.763 14.9321 18.4983C14.2953 18.2337 13.7169 17.846 13.23 17.3576C12.726 16.8539 12.3304 16.2524 12.0673 15.5902C11.8042 14.928 11.6792 14.219 11.7 13.5067M12.8947 21.5235L11.6572 22.761C11.1696 23.2487 10.5907 23.6354 9.95343 23.8991C9.31619 24.1628 8.63322 24.2983 7.94358 24.2978C7.25395 24.2973 6.57118 24.1608 5.93435 23.8961C5.29752 23.6314 4.71912 23.2438 4.23225 22.7554C3.25124 21.7709 2.70096 20.4374 2.70222 19.0477C2.70349 17.6579 3.25619 16.3254 4.239 15.3428L8.145 11.4368C8.63204 10.9496 9.21028 10.5631 9.8467 10.2994C10.4831 10.0358 11.1652 9.90007 11.8541 9.90007C12.543 9.90007 13.2251 10.0358 13.8615 10.2994C14.498 10.5631 15.0762 10.9496 15.5632 11.4368C16.0693 11.9405 16.4667 12.5426 16.731 13.2058C16.9953 13.8691 17.1209 14.5795 17.1 15.2932"/>
  </symbol>
  <symbol id="i-caret-left" viewBox="0 0 7.5 13.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M6.75 12.75L0.75 6.75L6.75 0.75"/>
  </symbol>
  <symbol id="i-caret-right" viewBox="0 0 7.5 13.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M0.75 0.75L6.75 6.75L0.75 12.75"/>
  </symbol>
  <symbol id="i-caret-left-lg" viewBox="0 0 10.5 19.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M9.75 18.75L0.75 9.75L9.75 0.75"/>
  </symbol>
  <symbol id="i-boot" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M19 15H14M30 21V25C30 25.2652 29.8946 25.5196 29.7071 25.7071C29.5196 25.8946 29.2652 26 29 26H25.7362C25.581 25.9999 25.4279 25.9639 25.2887 25.895L23.7113 25.105C23.5721 25.0361 23.419 25.0001 23.2638 25H21.2362C21.081 25.0001 20.9279 25.0361 20.7887 25.105L19.2113 25.895C19.0721 25.9639 18.919 25.9999 18.7638 26H15.2362C15.081 25.9999 14.9279 25.9639 14.7887 25.895L13.2113 25.105C13.0721 25.0361 12.919 25.0001 12.7638 25H10.7362C10.581 25.0001 10.4279 25.0361 10.2887 25.105L8.71125 25.895C8.57214 25.9639 8.419 25.9999 8.26375 26H5C4.73478 26 4.48043 25.8946 4.29289 25.7071C4.10536 25.5196 4 25.2652 4 25V21C5.1525 16.9925 5.5 9.91875 4 6H18C18.2652 6 18.5196 6.10536 18.7071 6.29289C18.8946 6.48043 19 6.73478 19 7V15M19 15H24C25.5913 15 27.1174 15.6321 28.2426 16.7574C29.3679 17.8826 30 19.4087 30 21M19 11H14M30 21H4"/>
  </symbol>
  <symbol id="i-wave" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M3 16L9.5 7L22.5 25L29 16"/>
  </symbol>
  <symbol id="i-heartbeat" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M4 17H9L11 14L15 20L17 17H20M3 13V12.75C3 10.9598 3.71116 9.2429 4.97703 7.97703C6.2429 6.71116 7.95979 6 9.75 6C12.5737 6 14.9925 7.53875 16 10C17.0075 7.53875 19.4263 6 22.25 6C24.0402 6 25.7571 6.71116 27.023 7.97703C28.2888 9.2429 29 10.9598 29 12.75C29 21 16 28 16 28C16 28 10.75 25.175 6.9275 21"/>
  </symbol>
  <symbol id="i-flame" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M16 28C13.3478 28 10.8043 26.9464 8.92893 25.0711C7.05357 23.1957 6 20.6522 6 18C6 9 16 3 16 3C16 3 26 9 26 18C26 20.6522 24.9464 23.1957 23.0711 25.0711C21.1957 26.9464 18.6522 28 16 28ZM16 28C14.6739 28 13.4021 27.4732 12.4645 26.5355C11.5268 25.5979 11 24.3261 11 23C11 18 16 15 16 15C16 15 21 18 21 23C21 24.3261 20.4732 25.5979 19.5355 26.5355C18.5979 27.4732 17.3261 28 16 28Z"/>
  </symbol>
  <symbol id="i-close" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M24 8L8 24M8 8L24 24"/>
  </symbol>
  <symbol id="i-expand" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M20 6H26V12M12 26H6V20M26 6L18 14M6 26L14 18"/>
  </symbol>
  <symbol id="i-shrink" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M19 7V13H25M13 25V19H7M19 13L26 6M13 19L6 26"/>
  </symbol>
  <!-- Send (Figma Icon=PaperPlaneRight) -->
  <symbol id="i-send" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M18 16H10"/>
    <path vector-effect="non-scaling-stroke" transform="translate(6 3.005)" d="M0.061 24.655C-0.009 24.847 -0.019 25.056 0.033 25.253C0.085 25.451 0.197 25.628 0.353 25.761C0.508 25.893 0.701 25.974 0.905 25.994C1.108 26.013 1.313 25.97 1.491 25.87L22.491 13.858C22.647 13.772 22.778 13.645 22.868 13.491C22.959 13.337 23.007 13.162 23.007 12.983C23.007 12.805 22.959 12.629 22.868 12.476C22.778 12.322 22.647 12.195 22.491 12.108L1.491 0.127C1.313 0.028 1.11 -0.015 0.907 0.005C0.705 0.024 0.513 0.105 0.357 0.236C0.202 0.368 0.09 0.543 0.037 0.74C-0.016 0.936 -0.007 1.144 0.061 1.336L4 12.995L0.061 24.655Z"/>
  </symbol>
  <symbol id="i-shuffle" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M4 9H8C14 9 18 23 24 23H28M4 23H8C14 23 18 9 24 9H28M25 6L28 9L25 12M25 20L28 23L25 26"/>
  </symbol>
  <symbol id="i-trash" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M27 7H5M13 13V21M19 13V21M25 7V26C25 26.5523 24.5523 27 24 27H8C7.44772 27 7 26.5523 7 26V7M21 7V5C21 3.89543 20.1046 3 19 3H13C11.8954 3 11 3.89543 11 5V7"/>
  </symbol>
  <symbol id="i-camera" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M26 26H6C4.89543 26 4 25.1046 4 24V10C4 8.89543 4.89543 8 6 8H10L12 5H20L22 8H26C27.1046 8 28 8.89543 28 10V24C28 25.1046 27.1046 26 26 26ZM16 21.5C18.4853 21.5 20.5 19.4853 20.5 17C20.5 14.5147 18.4853 12.5 16 12.5C13.5147 12.5 11.5 14.5147 11.5 17C11.5 19.4853 13.5147 21.5 16 21.5Z"/>
  </symbol>
  <symbol id="i-play" viewBox="0 0 16 16" fill="currentColor" stroke="none">
    <path d="M5.6 3.4C5 3 4.4 3.3 4.4 4V12C4.4 12.7 5 13 5.6 12.6L12.1 8.6C12.6 8.3 12.6 7.7 12.1 7.4Z"/>
  </symbol>
  <!-- Play inside the round video button (Figma 466:695861): viewBox = the circle, so the triangle sits where the design puts it -->
  <symbol id="i-play-circle" viewBox="0 0 224.304 224.304" fill="currentColor" stroke="none">
    <path d="M158.487 105.226C163.821 108.305 163.821 116.003 158.487 119.082L90.8349 158.141C85.5016 161.22 78.8349 157.371 78.8349 151.213L78.8349 73.0947C78.8349 66.9363 85.5016 63.0873 90.8349 66.1665L158.487 105.226Z"/>
  </symbol>
  <symbol id="i-pause" viewBox="0 0 16 16" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="4.2" y="3.2" width="2.4" height="9.6" rx=".6" stroke="none"/><rect x="9.4" y="3.2" width="2.4" height="9.6" rx=".6" stroke="none"/>
  </symbol>
  <symbol id="i-volume" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M2 6H4.5L8 3V13L4.5 10H2Z"/><path vector-effect="non-scaling-stroke" d="M10.6 5.6A3.4 3.4 0 0 1 10.6 10.4"/><path vector-effect="non-scaling-stroke" d="M12.4 3.8A6 6 0 0 1 12.4 12.2"/>
  </symbol>
  <symbol id="i-muted" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M2 6H4.5L8 3V13L4.5 10H2Z"/><path vector-effect="non-scaling-stroke" d="M10.5 6L14 10M14 6L10.5 10"/>
  </symbol>
  <symbol id="i-back-10" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M10 3.6A6.4 6.4 0 1 1 4.5 6.7"/><path vector-effect="non-scaling-stroke" d="M11.8 1.8L10 3.6L11.8 5.4"/><text x="10" y="12.4" text-anchor="middle" font-size="6.2" font-weight="600" font-family="DM Sans, sans-serif" fill="currentColor" stroke="none">10</text>
  </symbol>
  <symbol id="i-fwd-10" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M10 3.6A6.4 6.4 0 1 0 15.5 6.7"/><path vector-effect="non-scaling-stroke" d="M8.2 1.8L10 3.6L8.2 5.4"/><text x="10" y="12.4" text-anchor="middle" font-size="6.2" font-weight="600" font-family="DM Sans, sans-serif" fill="currentColor" stroke="none">10</text>
  </symbol>
  <symbol id="i-arrow-ne" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path vector-effect="non-scaling-stroke" d="M4.5 11.5L11.5 4.5M5.5 4.5H11.5V10.5"/>
  </symbol>
  <!-- Logo: the four-leaf clover (Figma "logo", 40×40) -->
  <symbol id="i-logo" viewBox="0 0 40 40" fill="currentColor">
    <path d="M29.6639 27.0522C25.8172 27.0522 21.8281 22.6446 21.8281 20C21.8281 17.3554 25.8172 12.9478 29.6639 12.9478C33.5107 12.9478 37.4998 17.3554 37.4998 20C37.4998 22.6446 33.5107 27.0522 29.6639 27.0522Z"/>
    <path d="M10.3358 27.0522C6.48907 27.0522 2.5 22.6446 2.5 20C2.5 17.3554 6.48907 12.9478 10.3358 12.9478C14.1826 12.9478 18.1716 17.3554 18.1716 20C18.1716 22.6446 14.1826 27.0522 10.3358 27.0522Z"/>
    <path d="M27.0517 10.3358C27.0517 14.1826 22.6441 18.1716 19.9995 18.1716C17.3549 18.1716 12.9473 14.1826 12.9473 10.3358C12.9473 6.48907 17.3549 2.5 19.9995 2.5C22.6441 2.5 27.0517 6.48907 27.0517 10.3358Z"/>
    <path d="M27.0517 29.6642C27.0517 33.5109 22.6441 37.5 19.9995 37.5C17.3549 37.5 12.9473 33.5109 12.9473 29.6642C12.9473 25.8174 17.3549 21.8284 19.9995 21.8284C22.6441 21.8284 27.0517 25.8174 27.0517 29.6642Z"/>
  </symbol>
  <!-- Loading screen: three-leaf clover (Figma "3 leaf clover", 60×60) -->
  <symbol id="i-clover-3" viewBox="0 0 61 61" fill="currentColor">
    <path d="M41.1864 18.2689C41.1864 24.3588 34.2086 30.6739 30.0219 30.6739C25.8352 30.6739 18.8574 24.3588 18.8574 18.2689C18.8574 12.1791 25.8352 5.86389 30.0219 5.86389C34.2086 5.86389 41.1864 12.1791 41.1864 18.2689Z"/>
    <path d="M36.0183 47.9795C30.7443 44.9346 28.7641 35.7341 30.8575 32.1083C32.9508 28.4826 41.9087 25.5972 47.1827 28.6421C52.4567 31.687 54.4369 40.8875 52.3435 44.5133C50.2502 48.1391 41.2922 51.0245 36.0183 47.9795Z"/>
    <path d="M12.8579 28.6421C18.1319 25.5971 27.0898 28.4825 29.1831 32.1083C31.2765 35.7341 29.2963 44.9346 24.0223 47.9795C18.7484 51.0244 9.79041 48.1391 7.69706 44.5133C5.60371 40.8875 7.58391 31.687 12.8579 28.6421Z"/>
  </symbol>
  <!-- Loading screen: the four-leaf clover (Figma "logo" at 60×60) -->
  <symbol id="i-clover-4" viewBox="0 0 61 61" fill="currentColor">
    <path d="M44.5303 40.6094C38.7557 40.6094 32.7676 33.9929 32.7676 30.0229C32.7676 26.053 38.7557 19.4365 44.5303 19.4365C50.3048 19.4365 56.293 26.053 56.293 30.0229C56.293 33.9929 50.3048 40.6094 44.5303 40.6094Z"/>
    <path d="M15.5166 40.6094C9.74209 40.6094 3.75391 33.9929 3.75391 30.0229C3.75391 26.053 9.74209 19.4365 15.5166 19.4365C21.2912 19.4365 27.2793 26.053 27.2793 30.0229C27.2793 33.9929 21.2912 40.6094 15.5166 40.6094Z"/>
    <path d="M40.6084 15.5156C40.6084 21.2902 33.9919 27.2783 30.022 27.2783C26.052 27.2783 19.4355 21.2902 19.4355 15.5156C19.4355 9.74111 26.052 3.75293 30.022 3.75293C33.9919 3.75293 40.6084 9.74111 40.6084 15.5156Z"/>
    <path d="M40.6084 44.5303C40.6084 50.3048 33.9919 56.293 30.022 56.293C26.052 56.293 19.4355 50.3048 19.4355 44.5303C19.4355 38.7557 26.052 32.7676 30.022 32.7676C33.9919 32.7676 40.6084 38.7557 40.6084 44.5303Z"/>
  </symbol>
  <!-- Media placeholders (Figma: ImageSquare / Play, 100×101 over a grey placeholder) -->
  <symbol id="i-placeholder-image" viewBox="0 0 100.139 101.095" fill="currentColor">
    <path d="M81.3633 12.6369H18.7761C17.1162 12.6369 15.5243 13.3026 14.3506 14.4875C13.1768 15.6725 12.5174 17.2796 12.5174 18.9553V82.1398C12.5174 83.8156 13.1768 85.4227 14.3506 86.6076C15.5243 87.7926 17.1162 88.4583 18.7761 88.4583H81.3633C83.0232 88.4583 84.6151 87.7926 85.7889 86.6076C86.9626 85.4227 87.622 83.8156 87.622 82.1398V18.9553C87.622 17.2796 86.9626 15.6725 85.7889 14.4875C84.6151 13.3026 83.0232 12.6369 81.3633 12.6369ZM18.7761 18.9553H81.3633V49.5129L71.7053 39.7588C70.5317 38.5748 68.9404 37.9097 67.2812 37.9097C65.622 37.9097 64.0307 38.5748 62.857 39.7588L20.8767 82.1398H18.7761V18.9553ZM31.2936 37.9107C31.2936 36.661 31.6606 35.4394 32.3484 34.4003C33.0361 33.3613 34.0135 32.5514 35.1572 32.0732C36.3008 31.595 37.5592 31.4699 38.7733 31.7136C39.9874 31.9574 41.1026 32.5592 41.9779 33.4429C42.8532 34.3265 43.4492 35.4524 43.6907 36.678C43.9322 37.9037 43.8083 39.1741 43.3346 40.3287C42.8609 41.4832 42.0587 42.47 41.0294 43.1643C40.0002 43.8586 38.7901 44.2291 37.5523 44.2291C35.8924 44.2291 34.3004 43.5634 33.1267 42.3785C31.953 41.1936 31.2936 39.5864 31.2936 37.9107Z"/>
  </symbol>
  <symbol id="i-placeholder-play" viewBox="0 0 100.139 101.095" fill="currentColor">
    <path d="M93.8807 50.5476C93.8833 51.6203 93.6109 52.6753 93.0899 53.6102C92.569 54.5451 91.8172 55.328 90.9078 55.8827L34.5481 90.6895C33.5979 91.2769 32.5096 91.5976 31.3956 91.6184C30.2816 91.6392 29.1822 91.3594 28.2112 90.8079C27.2493 90.265 26.4481 89.4733 25.8898 88.5141C25.3316 87.5549 25.0365 86.4629 25.0349 85.3504V15.7448C25.0365 14.6323 25.3316 13.5403 25.8898 12.5811C26.4481 11.6219 27.2493 10.8301 28.2112 10.2872C29.1822 9.73574 30.2816 9.45596 31.3956 9.47678C32.5096 9.49761 33.5979 9.81829 34.5481 10.4057L90.9078 45.2124C91.8172 45.7672 92.569 46.5501 93.0899 47.4849C93.6109 48.4198 93.8833 49.4749 93.8807 50.5476Z"/>
  </symbol>
</svg>`);
