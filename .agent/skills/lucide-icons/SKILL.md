---
name: lucide-icons
description: Best-practice guidelines for selecting, sizing, and styling Lucide React icons (`lucide-react`) across Optik I See You web pages and admin portals without AI-slop decorations.
---

# Lucide Icons Best Practices (Optik I See You)

Use `lucide-react` consistently as the single icon library across all storefront, Try-On, Photobooth, and Admin CMS components.

## 1. Semantic Icon Selection (No AI-Slop)
- **Avoid `Sparkles` (`✨`)** on badges, buttons, or headings (such as "Baru", "Rekomendasi", or "AI Auto").
- Use clean, human-friendly semantic icons instead:
  - **Store / Shopping**: `Store` (shop link), `ShoppingCart` (trolley with wheels for cart), `Tag` (promo/voucher)
  - **Optical / Try-On**: `Glasses`, `Eye`, `ScanFace`, `Camera`, `SlidersHorizontal`
  - **Navigation & Actions**: `ArrowLeft`, `Home`, `ChevronDown`, `ChevronRight`, `Check`, `X`, `Plus`, `Minus`, `Trash2`, `Edit2`
  - **Status & Support**: `MessageCircle`, `Phone`, `Truck`, `ShieldCheck`, `AlertCircle`, `CheckCircle2`

## 2. Consistent Sizing & Alignment
- **Inline button icons**: `h-3.5 w-3.5` or `h-4 w-4` with `shrink-0` so icons never squish on mobile viewports.
- **Navbar / Header action icons**: `h-5 w-5` inside `h-10 w-10` touch targets (`min-h-[40px] min-w-[40px]`) for comfortable mobile tapping on Android & iOS.
- **Card / Section icons**: `h-4 w-4` or `h-5 w-5`, paired with brand colors (`#104735` Deep Emerald or `#167B48` Forest Green).

## 3. Accessibility & Performance
- Always import named icons directly from `lucide-react` (tree-shakable).
- Add `aria-label` on icon-only buttons.
- Keep decorative icons clean without distracting `animate-bounce` or `animate-ping` unless explicitly requested.
