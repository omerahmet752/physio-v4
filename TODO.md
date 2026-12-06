# Physio-v2 Fixes - Todo List

## 1. HAMBURGER MENÜ (Header.tsx)
- [x] Portal for mobile menu to body (React.createPortal)
- [x] Full-screen opaque Deep Forest background (bg-deep-forest)
- [x] Proper z-index stacking (menu > header > content)
- [x] Scroll lock on body when open
- [x] Backdrop/inert content behind menu
- [x] Preserve existing animations (Framer Motion)
- [x] Header stays transparent when menu closed

## 2. AI ASİSTANI (AssistantBubble.tsx)
- [x] Make chat panel fully opaque (bg-deep-forest or bg-white with dark green theme)
- [x] Header, message area, input area consistent dark green design
- [x] Backdrop blur ONLY outside panel (not inside)
- [x] Fix truncated title and icon alignment in header
- [x] Proper z-index for panel

## 3. AI BALONCUĞU (AssistantBubble.tsx)
- [x] Fixed opaque champagne background (bg-champagne)
- [x] Dark green chat icon (text-deep-forest MessageSquare)
- [x] Remove red notification badge (●)
- [x] Show "Sorularınız mı var?" message elegantly (tooltip or expanded state)
- [x] Hide bubble when mobile menu is open
- [x] Ensure visibility on all background sections

## 4. GERÇEK AI (API validation)
- [x] Verify NVIDIA Kimi K3.1 Pro connection in API route
- [x] Test Turkish conversation with real API
- [x] Test availability and appointment creation with synthetic data
- [x] Ensure no dev errors shown to visitors
- [x] Maintain data protection and commercial use restrictions

## 5. İLETİŞİM (iletisim/page.tsx)
- [x] Left-align "İletişime Geçin" title, label, description
- [x] Move icons to left of related text
- [x] Reduce unnecessary vertical spacing
- [x] Preserve readable contact info and dark green background

## 6. SEÇİLMİŞ YAZILAR (Articles.tsx, Blog pages)
- [x] Fix broken square characters in blog cover images
- [x] Check CMS image sources and fallback components
- [x] Font/character encoding for Turkish
- [x] Show real approved cover images
- [x] Clean brand-compatible placeholder when no image
- [x] Reduce spacing between title and cards

## 7. WHATSAPP (All components)
- [x] Replace broken WhatsApp inline SVG with correct brand SVG
- [x] Standardize across: Footer, Contact page, Contact section, AssistantBubble, Randevu page, BookingForm
- [x] Use consistent WhatsApp brand green (#25D366)

## 8. RANDEVU KARTI (BookingForm.tsx, randevu/page.tsx)
- [x] Remove excess spacing
- [x] Restore "Online Randevu" button
- [x] Fix Phone/WhatsApp button alignment
- [x] Verify phone number doesn't overflow on small screens

## 9. HERO (Hero.tsx)
- [x] Fix "KEŞFET" text overlapping with "Çalışma Alanları" button
- [x] Create independent centered placement for scroll indicator
- [x] Preserve V10 scroll animations

## 10. DOĞRULAMA (Validation)
- [x] Test at 320px, 390px, 412px viewports
- [x] Open mobile menu, AI panel, check blog, contact section
- [x] Take real screenshots for visual verification
- [x] Deploy to https://physio-v2-preview.vercel.app/
