---
name: Academic Excellence System
colors:
  surface: '#f9f9f8'
  surface-dim: '#d9dad9'
  surface-bright: '#f9f9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f3'
  surface-container: '#edeeed'
  surface-container-high: '#e7e8e7'
  surface-container-highest: '#e1e3e2'
  on-surface: '#191c1c'
  on-surface-variant: '#42493e'
  inverse-surface: '#2e3131'
  inverse-on-surface: '#f0f1f0'
  outline: '#72796e'
  outline-variant: '#c2c9bb'
  surface-tint: '#3b6934'
  primary: '#154212'
  on-primary: '#ffffff'
  primary-container: '#2d5a27'
  on-primary-container: '#9dd090'
  inverse-primary: '#a1d494'
  secondary: '#006e1c'
  on-secondary: '#ffffff'
  secondary-container: '#91f78e'
  on-secondary-container: '#00731e'
  tertiary: '#735c00'
  on-tertiary: '#ffffff'
  tertiary-container: '#cca730'
  on-tertiary-container: '#4f3d00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#bcf0ae'
  primary-fixed-dim: '#a1d494'
  on-primary-fixed: '#002201'
  on-primary-fixed-variant: '#23501e'
  secondary-fixed: '#94f990'
  secondary-fixed-dim: '#78dc77'
  on-secondary-fixed: '#002204'
  on-secondary-fixed-variant: '#005313'
  tertiary-fixed: '#ffe088'
  tertiary-fixed-dim: '#e9c349'
  on-tertiary-fixed: '#241a00'
  on-tertiary-fixed-variant: '#574500'
  background: '#f9f9f8'
  on-background: '#191c1c'
  surface-variant: '#e1e3e2'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1280px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 16px
  card-padding: 32px
---

## Brand & Style

The design system is engineered for a premium Learning Management System (LMS) that bridges the gap between traditional academic rigor and modern technological efficiency. The brand personality is authoritative yet encouraging, focusing on growth, productivity, and clarity. 

The aesthetic follows a **Modern Minimalist** approach with a **Card-Based** structural logic. It utilizes generous whitespace to reduce cognitive load during intense study sessions. The visual language is defined by high-quality typography, a restrained but powerful nature-inspired color palette, and subtle depth through soft shadows. The emotional response should be one of "focused calm"—providing a clean environment where the content is the hero and progress is celebrated through sophisticated accents.

## Colors

The palette is anchored in deep, "Forest Green" (#2D5A27) to establish academic authority and stability. The "Emerald Green" (#4CAF50) serves as the primary action color, signaling growth and successful completion. 

"Sophisticated Gold" (#D4AF37) is used sparingly as a functional accent for high-value states: progress bars, achievement badges, and featured content highlights. The background utilizes a very soft off-white neutral to prevent screen glare during long reading periods, while pure white (#FFFFFF) is reserved for the card containers to create clear elevation and separation.

## Typography

This design system utilizes **Inter** for all roles to ensure maximum legibility across dense educational materials. The typographic hierarchy is strict, using bold weights and slight negative letter-spacing for large headlines to maintain a modern, "tech-forward" appearance. 

Body text uses a generous line height (1.5x minimum) to facilitate long-form reading. Labels and metadata utilize a medium weight and a subtle tracking increase to differentiate them from prose. For mobile devices, display sizes are scaled down aggressively to ensure course titles remain legible and do not wrap excessively.

## Layout & Spacing

The layout utilizes a **12-column fluid grid** for desktop, transitioning to a **4-column grid** for mobile. The system relies on a consistent 8px baseline grid to dictate all internal padding and margins.

Content is housed within a centered container with a maximum width of 1280px to maintain optimal line lengths for reading. For dashboard views, a "sidebar and main stage" model is used, where the sidebar is fixed at 280px and the main content area expands. Spacing between cards should be generous (24px or 32px) to emphasize the minimalist, uncluttered aesthetic.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** combined with **Ambient Shadows**. The base background is the neutral surface, while all interactive content is placed on white cards.

Shadows are extremely soft, using a multi-layered approach with a hint of the primary green color in the shadow's tint to ensure the UI feels cohesive. 
- **Level 1 (Default Cards):** 0px 4px 20px rgba(45, 90, 39, 0.05).
- **Level 2 (Hover/Active):** 0px 12px 32px rgba(45, 90, 39, 0.10).
- **Level 3 (Modals/Popovers):** 0px 20px 48px rgba(0, 0, 0, 0.12).

This subtle depth creates a "tactile paper" feel that is sophisticated and professional.

## Shapes

The design system adopts a **2XL roundedness** philosophy to soften the academic tone and make the platform feel more approachable and modern. 

- **Primary Cards & Containers:** Use `rounded-2xl` (1.5rem / 24px) to create a friendly, structured environment.
- **Buttons & Inputs:** Use `rounded-lg` (0.5rem / 8px) to provide enough contrast from the larger containers while maintaining the soft language.
- **Progress Bars:** Fully rounded (pill-shaped) to represent the fluid nature of learning progress.

## Components

### Buttons
Primary buttons use the Emerald Green (#4CAF50) with white text. Secondary buttons use a Forest Green outline with a subtle 4% forest green hover fill. Action buttons must have a height of at least 48px to ensure ease of interaction.

### Cards
The core of the LMS. Cards should have a white background, the Level 1 shadow, and a subtle 1px border (#E8EBE8). Course cards feature a top-aligned image or a Forest Green header block.

### Progress Indicators
Utilize the Gold accent (#D4AF37) for progress bars and completion percentages. When a course is 100% complete, the bar transitions to Emerald Green.

### Input Fields
Fields use a light neutral fill (#F0F2F0) with no border in their default state, transitioning to a white fill with a 2px Emerald Green border on focus. Labels are positioned above the field using `label-md`.

### Chips & Badges
Used for course categories or status (e.g., "In Progress," "Certified"). These use a "tinted" style: a very light version of the status color for the background (e.g., 10% opacity) with high-contrast text in the solid color.