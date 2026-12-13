// Sample architectural SVG blueprint data URL for instant 1-click preview during onboarding
export const SAMPLE_FLOOR_PLAN_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700">
  <defs>
    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="%231F4E5A" stroke-width="0.3" stroke-opacity="0.25"/>
    </pattern>
    <pattern id="majorGrid" width="100" height="100" patternUnits="userSpaceOnUse">
      <path d="M 100 0 L 0 0 0 100" fill="none" stroke="%23B8924A" stroke-width="0.6" stroke-opacity="0.3"/>
    </pattern>
  </defs>

  <!-- Blueprint Background -->
  <rect width="1000" height="700" fill="%230E2024"/>
  <rect width="1000" height="700" fill="url(%23grid)"/>
  <rect width="1000" height="700" fill="url(%23majorGrid)"/>

  <!-- Outer Structural Perimeter Walls -->
  <rect x="60" y="60" width="880" height="580" fill="none" stroke="%23FAF7F2" stroke-width="8" rx="4"/>
  <rect x="68" y="68" width="864" height="564" fill="%2315363E" fill-opacity="0.6"/>

  <!-- ROOM 1: Grand Living & Foyer (Top-Left to Center) -->
  <rect x="80" y="80" width="480" height="300" fill="%23183B36" fill-opacity="0.5" stroke="%23B8924A" stroke-width="2"/>
  <text x="100" y="115" fill="%23FAF7F2" font-family="sans-serif" font-size="16" font-weight="bold">GRAND LIVING &amp; FOYER</text>
  <text x="100" y="135" fill="%23B8924A" font-family="sans-serif" font-size="12">22&apos;0&quot; × 16&apos;6&quot; • Italian Statuario Marble</text>
  <!-- Sofa arrangement stencil -->
  <rect x="140" y="170" width="220" height="70" fill="%232A4B52" stroke="%23FAF7F2" stroke-width="1.5" rx="6"/>
  <rect x="180" y="260" width="140" height="50" fill="%231F4E5A" stroke="%23B8924A" stroke-width="1.2" rx="4"/>
  <circle cx="480" cy="200" r="35" fill="%232A4B52" stroke="%23FAF7F2" stroke-width="1.2"/>
  <text x="455" y="205" fill="%23FAF7F2" font-family="sans-serif" font-size="10">FOYER</text>

  <!-- ROOM 2: Dining & Dry Pantry (Top-Right) -->
  <rect x="580" y="80" width="340" height="240" fill="%23183B36" fill-opacity="0.4" stroke="%23B8924A" stroke-width="2"/>
  <text x="600" y="115" fill="%23FAF7F2" font-family="sans-serif" font-size="16" font-weight="bold">DINING &amp; DRY PANTRY</text>
  <text x="600" y="135" fill="%23B8924A" font-family="sans-serif" font-size="12">14&apos;6&quot; × 12&apos;0&quot; • Smoked Oak &amp; Brass</text>
  <!-- Dining Table with 8 chairs -->
  <rect x="650" y="160" width="180" height="80" fill="%232A4B52" stroke="%23B8924A" stroke-width="1.5" rx="6"/>
  <circle cx="670" cy="145" r="8" fill="%23FAF7F2"/>
  <circle cx="710" cy="145" r="8" fill="%23FAF7F2"/>
  <circle cx="750" cy="145" r="8" fill="%23FAF7F2"/>
  <circle cx="790" cy="145" r="8" fill="%23FAF7F2"/>
  <circle cx="670" cy="255" r="8" fill="%23FAF7F2"/>
  <circle cx="710" cy="255" r="8" fill="%23FAF7F2"/>
  <circle cx="750" cy="255" r="8" fill="%23FAF7F2"/>
  <circle cx="790" cy="255" r="8" fill="%23FAF7F2"/>

  <!-- ROOM 3: Modular Chef Kitchen (Middle-Right) -->
  <rect x="580" y="340" width="340" height="280" fill="%23183B36" fill-opacity="0.5" stroke="%23B8924A" stroke-width="2"/>
  <text x="600" y="375" fill="%23FAF7F2" font-family="sans-serif" font-size="16" font-weight="bold">MODULAR CHEF KITCHEN</text>
  <text x="600" y="395" fill="%23B8924A" font-family="sans-serif" font-size="12">14&apos;0&quot; × 11&apos;6&quot; • Quartz Waterfall Island</text>
  <!-- L-shape counter -->
  <path d="M 600 420 L 880 420 L 880 580 L 830 580 L 830 460 L 600 460 Z" fill="%232A4B52" stroke="%23FAF7F2" stroke-width="1.5"/>
  <!-- Island -->
  <rect x="640" y="490" width="120" height="60" fill="%231F4E5A" stroke="%23B8924A" stroke-width="1.5" rx="3"/>

  <!-- ROOM 4: Master Bedroom Suite (Bottom-Left) -->
  <rect x="80" y="400" width="340" height="220" fill="%23183B36" fill-opacity="0.5" stroke="%23B8924A" stroke-width="2"/>
  <text x="100" y="435" fill="%23FAF7F2" font-family="sans-serif" font-size="16" font-weight="bold">MASTER BEDROOM SUITE</text>
  <text x="100" y="455" fill="%23B8924A" font-family="sans-serif" font-size="12">18&apos;0&quot; × 15&apos;0&quot; • Herringbone Oak</text>
  <!-- King Bed Stencil -->
  <rect x="120" y="480" width="140" height="120" fill="%232A4B52" stroke="%23FAF7F2" stroke-width="1.5" rx="4"/>
  <rect x="130" y="490" width="50" height="30" fill="%231F4E5A" stroke="%23B8924A" stroke-width="1"/>
  <rect x="190" y="490" width="50" height="30" fill="%231F4E5A" stroke="%23B8924A" stroke-width="1"/>

  <!-- ROOM 5: Panoramic Balcony Lounge (Bottom Center) -->
  <rect x="430" y="400" width="130" height="220" fill="%23132F36" fill-opacity="0.6" stroke="%23B8924A" stroke-dasharray="4 4" stroke-width="2"/>
  <text x="440" y="435" fill="%23FAF7F2" font-family="sans-serif" font-size="12" font-weight="bold">BALCONY</text>
  <text x="440" y="455" fill="%23B8924A" font-family="sans-serif" font-size="10">20&apos;0&quot; × 6&apos;6&quot;</text>
  <text x="440" y="475" fill="%23FAF7F2" font-family="sans-serif" font-size="9" opacity="0.8">Teak Decking</text>

  <!-- Architectural Dimension Lines & Markers -->
  <line x1="80" y1="50" x2="560" y2="50" stroke="%23B8924A" stroke-width="1.5"/>
  <circle cx="80" cy="50" r="3" fill="%23B8924A"/>
  <circle cx="560" cy="50" r="3" fill="%23B8924A"/>
  <text x="300" y="45" fill="%23B8924A" font-family="sans-serif" font-size="11" text-anchor="middle">24&apos; 0&quot;</text>

  <line x1="580" y1="50" x2="920" y2="50" stroke="%23B8924A" stroke-width="1.5"/>
  <circle cx="580" cy="50" r="3" fill="%23B8924A"/>
  <circle cx="920" cy="50" r="3" fill="%23B8924A"/>
  <text x="750" y="45" fill="%23B8924A" font-family="sans-serif" font-size="11" text-anchor="middle">17&apos; 0&quot;</text>

  <!-- Stamp and Title Block -->
  <rect x="700" y="635" width="220" height="45" fill="%230F262C" stroke="%23B8924A" stroke-width="1"/>
  <text x="710" y="652" fill="%23FAF7F2" font-family="sans-serif" font-size="10" font-weight="bold">PIQQE 2D ARCHITECTURAL CAD</text>
  <text x="710" y="668" fill="%23B8924A" font-family="sans-serif" font-size="9">SCALE 1:50 • NOIDA EXP 3BHK BLUEPRINT</text>
</svg>`;
