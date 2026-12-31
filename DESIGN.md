---
name: March
description: Articles catalog and directory for AI tools and use cases.
colors:
  articles-bg: "#f8f8f6"
  articles-fg: "#0a0a0a"
  articles-muted: "#6b6b67"
  articles-line: "#e9e9e7"
  articles-card: "#f1efec"
  directory-bg: "#ffffff"
  directory-fg: "#0a0a0a"
  directory-muted: "#737373"
  directory-pill: "#f0f0f0"
typography:
  sans:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  display:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "68px"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.045em"
rounded:
  pill: "999px"
  cover: "14px"
  featured: "28px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "28px"
components:
  button-primary:
    backgroundColor: "{colors.directory-fg}"
    textColor: "{colors.directory-bg}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
  button-soft:
    backgroundColor: "{colors.directory-pill}"
    textColor: "{colors.directory-fg}"
    rounded: "{rounded.pill}"
---

# Design

## Overview

March uses two pinned layouts. Articles follow a warm guides catalog: hero, featured split card, topic pills, and a three-column grid. The directory follows a white ranked catalog: centered headline, search, category chips, and compact rows.

## Colors

Articles sit on `#f8f8f6` with near-black text and grey secondary text. The directory sits on white. Primary actions are black pills. Directory chips, search, and Save controls use `#f0f0f0`.

## Typography

Geist is self-hosted. Headlines are large, medium weight, and tightly tracked. Directory rows use 14px names and 13px muted summaries. Article body text is 18px on a 720px column.

## Layout

Articles content uses a wide hero and a three-column card grid. Directory search is 720px wide and rows sit in a 920px centered column. Detail pages use a wider left-aligned column.

## Elevation & Depth

Surfaces stay flat. The sticky header uses a light blur. Open mobile menus use a solid background and a soft shadow.

## Shapes

Buttons, chips, search, and Save controls are pills. Article covers use rounded rectangles. Directory avatars are small rounded squares.

## Components

- Header with brand, section nav, and pill actions
- Article cover: split color panels, an M-shaped mark over soft shapes, title on the dark panel
- Directory row: rank, avatar, name, maker, truncated summary, save count, Save
- Topic and category filters
- Submit form and Saved list

## Do's and Don'ts

- Keep articles on the warm guides layout and directory pages on the ranked list layout.
- Label sample catalog entries as sample data.
- Do not copy Grok names, logos, or source-site copy.
- Keep Save and Submit readable: black fill with white text for the primary action.
