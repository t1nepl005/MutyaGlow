---
name: Minimalist Luxe
colors:
  surface: '#fff8f5'
  surface-dim: '#e1d8d4'
  surface-bright: '#fff8f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fbf2ed'
  surface-container: '#f5ece7'
  surface-container-high: '#efe6e2'
  surface-container-highest: '#e9e1dc'
  on-surface: '#1e1b18'
  on-surface-variant: '#4f443f'
  inverse-surface: '#34302c'
  inverse-on-surface: '#f8efea'
  outline: '#82746e'
  outline-variant: '#d3c3bc'
  surface-tint: '#755848'
  primary: '#755848'
  on-primary: '#ffffff'
  primary-container: '#d4af9c'
  on-primary-container: '#5c4233'
  inverse-primary: '#e5bfab'
  secondary: '#a2375e'
  on-secondary: '#ffffff'
  secondary-container: '#ff80a7'
  on-secondary-container: '#77133d'
  tertiary: '#5e5e5c'
  on-tertiary: '#ffffff'
  tertiary-container: '#b8b7b3'
  on-tertiary-container: '#484846'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbc9'
  primary-fixed-dim: '#e5bfab'
  on-primary-fixed: '#2b160a'
  on-primary-fixed-variant: '#5b4132'
  secondary-fixed: '#ffd9e1'
  secondary-fixed-dim: '#ffb1c5'
  on-secondary-fixed: '#3f001b'
  on-secondary-fixed-variant: '#831e46'
  tertiary-fixed: '#e4e2de'
  tertiary-fixed-dim: '#c8c6c3'
  on-tertiary-fixed: '#1b1c1a'
  on-tertiary-fixed-variant: '#474744'
  background: '#fff8f5'
  on-background: '#1e1b18'
  surface-variant: '#e9e1dc'
typography:
  display-lg:
    fontFamily: Noto Serif
    fontSize: 64px
    fontWeight: '300'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-xl:
    fontFamily: Noto Serif
    fontSize: 48px
    fontWeight: '400'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Noto Serif
    fontSize: 32px
    fontWeight: '400'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1280px
  margin-desktop: 80px
  margin-mobile: 20px
  gutter: 24px
---

## Brand & Style

This design system is built for an audience that values quiet luxury, self-care as a ritual, and high-performance beauty. The brand personality is ethereal yet grounded, sophisticated yet accessible. The UI evokes a sense of "the morning glow"—a calm, airy, and high-end environment that allows product photography to take center stage.

The design style is **Minimalism** infused with subtle **Glassmorphism**. By utilizing generous whitespace (macro-spacing) and translucent layers, the interface feels lightweight and premium. Visual elements are reduced to their essentials, relying on exquisite typography and a metallic color palette to communicate value. Every interaction should feel intentional and smooth, mirroring the application of a luxury serum.

## Colors

The palette is anchored by **Rosemary Gold**, a muted, metallic pink-gold that serves as the primary brand signifier. It is used for primary actions, subtle accents, and high-end decorative elements. **Deep Magenta** provides the necessary depth and contrast, used sparingly for critical call-to-actions, hover states, or to anchor typography.

The background uses a "Soft Alabaster" (#FDFBF7) instead of pure white to maintain warmth and an organic feel. Neutrals are kept in the "Warm Charcoal" range to ensure legibility without the harshness of true black. Gradients should be used rarely, only to mimic the luster of brushed gold or the soft diffusion of light on skin.

## Typography

Typography in this design system follows an editorial rhythm. **Noto Serif** is used for headlines to convey heritage and sophistication; its classic proportions are ideal for the Mutyaglow brand name and product titles. For larger display text, a lighter weight and tighter tracking should be applied to enhance the "luxe" feel.

**Manrope** provides a contemporary, clean counterpoint for body copy and functional UI elements. It ensures high readability on digital screens while maintaining a modern edge. Labels and utility text use Manrope in uppercase with generous letter spacing to evoke the feeling of high-end cosmetic packaging labels.

## Layout & Spacing

The layout philosophy centers on a **Fixed Grid** with expansive outer margins to create an "airy" frame around the content. On desktop, a 12-column grid is used with significant horizontal breathing room (80px margins) to prevent the UI from feeling cluttered. 

Spacing follows a strict 8px base unit, but preference is always given to larger increments (32px, 48px, 64px) to reinforce the minimalist aesthetic. Elements are often center-aligned to mirror the symmetry found in luxury branding. Vertical spacing between sections should be aggressive—often 120px or more—to allow each product or message to exist in its own "space."

## Elevation & Depth

Visual hierarchy is achieved through **Tonal Layers** and **Ambient Shadows** rather than heavy borders. The design system avoids high-contrast shadows; instead, it uses extremely soft, multi-layered shadows with a slight Rosemary Gold tint to simulate a "glow" coming from beneath the surface.

To enhance the sophisticated feel, backdrop blurs (10px–20px) are applied to navigation bars and modal overlays, creating a frosted glass effect that maintains the "airy" quality. Surfaces are layered subtly: the base is the Soft Alabaster, and elevated elements like cards or menus use pure white with a faint 1px Rosemary Gold stroke to define edges without adding visual weight.

## Shapes

The shape language is defined by **Soft (0.25rem)** roundedness. This subtle curve moves away from the clinical feel of sharp corners while avoiding the overly "playful" nature of high-radius circles. It suggests a balance between architectural precision and organic softness.

Buttons and input fields follow this 4px (Soft) rule. However, for specific high-end callouts or featured product images, a "capsule" or "arch" shape may be used to break the grid and add a bespoke, editorial touch. Icons should be thin-stroke (1px to 1.5px) and non-filled to match the lightness of the typography.

## Components

### Buttons
Primary buttons use a solid fill of Rosemary Gold with white or Deep Magenta text. Secondary buttons are "ghost" style with a 1px Rosemary Gold border. All buttons feature a subtle 200ms transition on hover, shifting the background color slightly or adding a soft glow effect.

### Input Fields
Fields are minimalist: a bottom-only border in Rosemary Gold or a very light taupe. Labels sit above the line in the uppercase Manrope style. Focused states are signaled by the border thickening to 2px and a soft tint appearing in the background.

### Cards
Cards for products or blog posts use the Tonal Layering technique. They have no visible border; instead, they are defined by a very soft ambient shadow that only appears on hover, giving the impression that the card is "lifting" toward the user.

### Navigation & Logo
The Mutyaglow logo should be placed prominently (top center or top left) and treated as the primary visual anchor. It should appear in Deep Magenta for maximum legibility or Rosemary Gold (metallic finish) on darker image backgrounds. The navigation links are spaced widely, using the Manrope label style.

### Chips & Tags
Tags for "New" or "Best Seller" use a Deep Magenta background with white text, providing a sharp pop of color that guides the user's eye to high-conversion items. They are always pill-shaped to contrast with the softer corners of other UI elements.
