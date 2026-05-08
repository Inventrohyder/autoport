---
name: Autoports Freight Terminals
description: Premium port-operations brand system for East African freight services.
colors:
  port-ink: "oklch(18% 0.035 240)"
  channel-blue: "oklch(33% 0.095 244)"
  crane-green: "oklch(58% 0.17 145)"
  manifest-amber: "oklch(75% 0.13 72)"
  fog-paper: "oklch(96% 0.01 232)"
  steel-mist: "oklch(90% 0.018 235)"
  harbor-white: "oklch(99% 0.004 232)"
  signal-red: "oklch(55% 0.18 28)"
typography:
  display:
    fontFamily: "Archivo, Arial Narrow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3.7rem, 9vw, 8.8rem)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "0"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 5vw, 5.2rem)"
    fontWeight: 880
    lineHeight: 0.96
    letterSpacing: "0"
  body:
    fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.65
    letterSpacing: "0"
  label:
    fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 850
    lineHeight: 1.2
    letterSpacing: "0.1em"
rounded:
  xs: "2px"
  sm: "4px"
  md: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "32px"
  xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.crane-green}"
    textColor: "{colors.port-ink}"
    rounded: "{rounded.sm}"
    padding: "14px 18px"
  button-secondary:
    backgroundColor: "{colors.harbor-white}"
    textColor: "{colors.port-ink}"
    rounded: "{rounded.sm}"
    padding: "14px 18px"
---

# Design System: Autoports Freight Terminals

## 1. Overview

**Creative North Star: "The Cargo Control Room"**

The system should feel like an operations command surface for real freight movement, not a decorative logistics brochure. It uses a daylight, high-contrast base because the audience is often comparing vendors during working hours in offices, yards, and travel contexts where clarity beats moodiness.

The visual voice is structural: dense service information, big compressed headings, visible route logic, hard-working imagery, crisp dividers, and moments of saturated green used as operational signal. Premium comes from control, scale, and specificity, not softness.

**Key Characteristics:**
- Strong industrial typography with compact line heights for first-glance authority.
- Light steel neutrals with port-ink text and green operational signal.
- Section rhythm that alternates dense proof, image-led explanation, and direct request paths.
- Few cards, used only when the content is a repeated item or a framed tool.

## 2. Colors

The palette is a restrained daylight system with one committed operational green and a small amber support role.

### Primary
- **Port Ink** (`oklch(18% 0.035 240)`): Primary text, dark bands, header contrast, and footer foundations.
- **Channel Blue** (`oklch(33% 0.095 244)`): Secondary dark surface and quiet navigational emphasis.

### Secondary
- **Crane Green** (`oklch(58% 0.17 145)`): Primary call-to-action color, route signal, icons, focus rings, and selected states.
- **Manifest Amber** (`oklch(75% 0.13 72)`): Limited proof markers, cargo tags, and section accents where green would over-signal.

### Neutral
- **Fog Paper** (`oklch(96% 0.01 232)`): Page background.
- **Steel Mist** (`oklch(90% 0.018 235)`): Borders, dividers, and quiet surface fills.
- **Harbor White** (`oklch(99% 0.004 232)`): Form surfaces and image-adjacent panels. Do not use pure white.
- **Signal Red** (`oklch(55% 0.18 28)`): Form validation and critical messaging only.

### Named Rules

**The Signal Discipline Rule.** Green marks action, movement, or completion. It should not decorate every heading.

## 3. Typography

**Display Font:** Archivo, with Arial Narrow and system sans fallback.
**Body Font:** Manrope, with system sans fallback.

**Character:** Archivo gives the brand a compressed operational authority, like yard signage and cargo manifests. Manrope keeps body copy precise and readable without drifting into generic corporate sans.

### Hierarchy
- **Display** (900, `clamp(3.7rem, 9vw, 8.8rem)`, 0.88): Homepage hero and rare section-defining statements only.
- **Headline** (880, `clamp(2.2rem, 5vw, 5.2rem)`, 0.96): Page titles and primary section heads.
- **Title** (800, 1.25rem to 2rem, 1.1): Service titles, callouts, and form group headings.
- **Body** (500, 1rem, 1.65): Paragraphs, service descriptions, and operational explanations, capped around 70ch.
- **Label** (850, 0.78rem, 0.1em uppercase): Eyebrows, tags, and data labels.

### Named Rules

**The No Brochure Voice Rule.** Headlines should state operational value, not vague excellence.

## 4. Elevation

Depth is mostly structural: borders, tonal bands, image masks, and spacing. Shadows are allowed for the lead form, menus, and hover states, but broad decorative elevation should be rare.

### Shadow Vocabulary
- **Panel Lift** (`0 24px 70px color-mix(in oklch, var(--port-ink) 14%, transparent)`): Lead form and dropdowns.
- **Hover Lift** (`0 18px 48px color-mix(in oklch, var(--port-ink) 10%, transparent)`): Repeated actionable items only.

### Named Rules

**The Grounded Surface Rule.** A freight brand should feel physical. Prefer hard edges, dividers, and real imagery over floating layers.

## 5. Components

### Buttons
- **Shape:** Tight rectangular corners (`4px`) with 44px minimum touch targets.
- **Primary:** Crane Green background with Port Ink text, icon on action buttons when helpful.
- **Hover / Focus:** Slight translate, darker green mix, visible outline using green and amber.
- **Secondary:** Harbor White or transparent with Port Ink text and Steel Mist border.

### Cards / Containers
- **Corner Style:** 8px maximum, usually 4px for controls.
- **Background:** Harbor White or Fog Paper. Dark bands use Port Ink.
- **Shadow Strategy:** Flat at rest unless the item is an overlay or active hover target.
- **Border:** Steel Mist 1px, never a colored side stripe.
- **Internal Padding:** Use 16, 24, 32, or 48px depending on density and importance.

### Inputs / Fields
- **Style:** Harbor White fields with 1px border and clear labels above the control.
- **Focus:** Border and outline shift to Crane Green. Do not rely on color alone for error states.
- **Error / Disabled:** Signal Red text and border, with plain-language message.

### Navigation
- Sticky header with a restrained surface, direct labels, and service access exposed without burying core pages. Mobile navigation should be full-width, tap-friendly, and visually distinct from the page behind it.

### Signature Component

**Route Map Narrative.** Use simple route lines, cargo tags, and service stages to show how Autoports connects port, terminal, warehouse, and regional delivery. This should be code-native, not a fake dashboard.

## 6. Do's and Don'ts

### Do:
- **Do** use real terminal, crane, cargo, warehouse, and map imagery as evidence.
- **Do** keep body copy plain and operational, especially near conversion points.
- **Do** alternate image-led sections with dense proof sections so the page feels paced.
- **Do** preserve accessible focus styles and reduced-motion behavior.

### Don't:
- **Don't** use gradient text, glassmorphism, or generic SaaS-style purple/blue gradients.
- **Don't** create repeated identical icon-card grids for every service section.
- **Don't** use colored `border-left` or `border-right` side stripes as accents.
- **Don't** use pure `#000` or `#fff`; all neutrals should stay slightly tinted.
- **Don't** replace operational imagery with abstract blobs, bokeh, or decorative orbs.
