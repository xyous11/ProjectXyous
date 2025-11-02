# Xyous Service Hub - Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from iOS 26 interface design with glassmorphism aesthetic, combining Apple's minimalist elegance with modern frosted glass effects.

## Core Design Philosophy
Create an immersive, premium experience using iOS 26-style glassmorphism with dark grey backgrounds and light blue galaxy accents. Every element should feel like polished glass floating in space with smooth, fluid animations.

---

## Typography

**Font Families**:
- Primary: SF Pro Display (via CDN fallback: Inter or Poppins from Google Fonts)
- Arabic: Tajawal or Cairo (Google Fonts)

**Hierarchy**:
- Hero Headlines: 48px-72px, font-weight 700, tight letter-spacing
- Section Headers: 32px-40px, font-weight 600
- Subheadings: 20px-24px, font-weight 500
- Body Text: 16px-18px, font-weight 400, line-height 1.6
- Small Text/Labels: 14px, font-weight 400
- Button Text: 16px, font-weight 600

---

## Color Palette

**Backgrounds**:
- Main Background: Dark grey (#1a1a1f to #0f0f14 gradient)
- Card Backgrounds: rgba(255, 255, 255, 0.05-0.1) with backdrop-blur

**Accents**:
- Primary (Galaxy Blue): #4a90ff to #6db3ff gradient
- Secondary Blue: #2d6fdb
- Success: #34d399
- Warning: #fbbf24
- Error: #ef4444

**Text Colors**:
- Primary: #ffffff (90-95% opacity)
- Secondary: #a1a1aa (70-80% opacity)
- Muted: #71717a (50-60% opacity)

**Glass Effects**:
- Border: rgba(255, 255, 255, 0.1-0.15)
- Inner Glow: rgba(74, 144, 255, 0.1)
- Reflection: Linear gradient overlay with white (5% opacity) at top

---

## Layout System

**Spacing Scale**: Tailwind units 2, 4, 6, 8, 12, 16, 20, 24 (p-2, p-4, p-6, etc.)

**Container Widths**:
- Max content width: max-w-7xl
- Form containers: max-w-2xl
- Admin dashboard: Full width with max-w-screen-2xl

**Grid Systems**:
- Service cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Admin requests: Single column list with cards
- Status indicators: Inline flex layouts

---

## Glassmorphism Implementation

**Card Components**:
- Background: rgba(255, 255, 255, 0.08)
- Backdrop filter: blur(20px) saturate(180%)
- Border: 1px solid rgba(255, 255, 255, 0.12)
- Border radius: 16px-24px (rounded-2xl)
- Box shadow: 0 8px 32px rgba(0, 0, 0, 0.4)
- Inner highlight: 1px inset white glow at 5% opacity on top edge

**Layering**:
- Use z-index strategically for depth perception
- Float cards with subtle drop shadows
- Create sense of depth with multiple glass layers

---

## Component Library

**Navigation**:
- Sticky glass navbar with blur effect
- Floating appearance with subtle shadow
- Language switcher (EN/AR toggle) with flag icons
- Admin indicator when logged in (glass badge)

**Buttons**:
- Primary: Galaxy blue gradient background, white text, rounded-xl
- Secondary: Glass effect with blue border, blue text
- Ghost: Transparent with hover glass effect
- All buttons: smooth scale transform on hover (scale-105), 200ms transition
- Buttons on images/hero: backdrop-blur-md with rgba background, NO hover states beyond existing Button component

**Forms**:
- Glass input fields with subtle border glow on focus
- Floating labels that animate upward
- Blue accent color for focus states
- Rounded corners (rounded-lg to rounded-xl)
- Error states with red glow and shake animation

**Cards**:
- Service request cards: Full glassmorphism with hover lift effect
- Admin dashboard cards: Larger glass panels with internal sections
- Status badges: Small glass pills with colored glow

**Modals/Overlays**:
- Full-screen dark overlay (rgba(0, 0, 0, 0.7))
- Centered glass modal with dramatic blur
- Smooth scale-in animation (scale-95 to scale-100)

**Notifications**:
- Toast-style glass notifications
- Slide in from top-right with bounce effect
- Auto-dismiss with progress bar
- Browser notifications follow system design

**Status Indicators**:
- Online status: Pulsing green dot with glow
- Admin counter: Glass badge with blue accent
- Real-time update animations: Subtle pulse and fade-in

---

## Animations

**Timing**:
- Fast interactions: 150-200ms
- Medium transitions: 300-400ms
- Page transitions: 500ms
- Entrance animations: 600-800ms

**Effects**:
- Fade + slide for page sections
- Scale + fade for modals and cards
- Pulse for real-time updates
- Smooth height transitions for expanding sections
- Stagger animations for lists (50ms delay per item)

---

## Page Layouts

**Hero Section** (Client Landing):
- Full viewport height (100vh) with gradient background
- Large hero image: Abstract galaxy/tech background with blue tones
- Centered glass card with service request CTA
- Admin online counter prominently displayed
- Floating glass elements for visual interest

**Service Request Form**:
- Centered glass panel (max-w-2xl)
- Multi-step layout with progress indicator
- Inline validation with smooth error states
- Submit button with loading animation

**Admin Dashboard**:
- Split layout: Sidebar (online admins) + Main (requests)
- Real-time request feed with newest on top
- Glass cards for each request with action buttons
- Status filters with glass tab navigation
- Sound/notification toggle in header

**Mobile Considerations**:
- Stack all layouts to single column
- Increase touch target sizes (min 44px)
- Bottom sheet modals instead of centered
- Hamburger menu for navigation
- Simplified glassmorphism for performance

---

## Bilingual Support

**Layout Adjustments**:
- RTL (Right-to-Left) for Arabic with full layout flip
- Mirror all asymmetric elements
- Maintain visual balance in both directions

**Typography**:
- Slightly larger font sizes for Arabic (1.1x multiplier)
- Increased line-height for Arabic text
- Proper font-weight mapping for Arabic fonts

**UI Elements**:
- Language toggle: Prominent in header, glass switch component
- Flag icons or language codes (EN/AR)
- Instant switch without page reload

---

## Images

**Hero Background**:
- Abstract galaxy/nebula image with blue and purple tones
- Subtle animated gradient overlay
- Blur slightly for depth of field effect

**Service Icons** (optional):
- Use Heroicons or Lucide for service type indicators
- Display within glass circles with blue glow

**Admin Avatars**:
- Circular glass frames for Xyous and ZVX
- Placeholder gradients or custom images
- Online status indicator on avatar

---

## Accessibility

- WCAG AA contrast ratios (white text on dark backgrounds)
- Focus indicators: Blue glow ring around focused elements
- Keyboard navigation fully supported
- Screen reader labels for all interactive elements
- Reduced motion support: Disable animations when prefers-reduced-motion

---

## Performance Considerations

- Optimize blur effects (use sparingly on mobile)
- Lazy load background images
- Debounce real-time updates
- Minimize re-renders for glass effects
- Use CSS transforms for animations (GPU acceleration)