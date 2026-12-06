import type { IThemeAppearance, ThemeDefinition, IThemeRGB } from 'librechat-data-provider';

/**
 * Kendra Labs theme, built from the Kendra Design System (KDS) tokens
 * (`~/Software/kendrastorybook/packages/theme/styles.css` & `DESIGN.md`).
 *
 * Light mode centers on crisp white surfaces with Kendra Navy (`#001d56`) as primary.
 * Dark mode centers on Deep Navy (`#000826`) surfaces, Navy (`#001d56`) elevated cards,
 * and KDS Blue (`#2563eb`) as primary, with Kendra Orange (`#fe6b00`) brand accents.
 */

export const kendraLightTheme: IThemeRGB = {
  // Text colors
  'rgb-text-primary': '15 23 42', // #0f172a (KDS foreground)
  'rgb-text-secondary': '51 65 85', // #334155 (KDS neutral-700)
  'rgb-text-secondary-alt': '51 65 85', // #334155
  'rgb-text-tertiary': '87 101 122', // #57657a (KDS muted-foreground)
  'rgb-text-muted': '87 101 122', // #57657a
  'rgb-badge-label': '87 101 122', // #57657a
  'rgb-text-warning': '163 60 0', // #a33c00
  'rgb-text-destructive': '188 27 27', // #bc1b1b (KDS destructive)
  'rgb-shimmer-base': '15 23 42', // #0f172a
  'rgb-shimmer-dip': '148 163 184', // #94a3b8 (KDS neutral-400)

  // Link and accent colors
  'rgb-link': '0 29 86', // #001d56 (KDS primary navy)
  'rgb-link-hover': '37 99 235', // #2563eb
  'rgb-link-visited': '153 0 69', // #990045 (KDS plum)
  'rgb-link-prose': '37 99 235', // #2563eb
  'rgb-accent-primary': '0 29 86', // #001d56 (KDS primary navy)
  'rgb-accent-primary-hover': '0 21 85', // #001555 (KDS blue)

  // Ring colors
  'rgb-ring-primary': '0 29 86', // #001d56 (KDS ring)
  'rgb-focus-outline': '0 29 86', // #001d56
  'rgb-focus-control': '0 29 86', // #001d56

  // Header colors
  'rgb-header-primary': '255 255 255', // #ffffff
  'rgb-header-hover': '241 245 249', // #f1f5f9 (KDS secondary)
  'rgb-header-button-hover': '228 233 240', // #e4e9f0 (KDS accent)

  // Surface colors
  'rgb-surface-active': '228 233 240', // #e4e9f0 (KDS accent)
  'rgb-surface-active-alt': '214 222 232', // #d6dee8 (KDS border)
  'rgb-surface-hover': '241 245 249', // #f1f5f9 (KDS muted)
  'rgb-surface-hover-alt': '228 233 240', // #e4e9f0
  'rgb-surface-pressed': '228 233 240', // #e4e9f0
  'rgb-surface-composer-hover': '241 245 249', // #f1f5f9
  'rgb-surface-primary': '255 255 255', // #ffffff (KDS background)
  'rgb-chart-widget-surface': '255 255 255', // #ffffff
  'rgb-chart-widget-stroke': '214 222 232', // #d6dee8 (KDS border)
  'rgb-surface-primary-alt': '255 255 255', // #ffffff
  'rgb-surface-primary-contrast': '241 245 249', // #f1f5f9
  'rgb-surface-secondary': '241 245 249', // #f1f5f9 (KDS secondary)
  'rgb-surface-secondary-alt': '228 233 240', // #e4e9f0
  'rgb-surface-tertiary': '241 245 249', // #f1f5f9
  'rgb-surface-tertiary-alt': '255 255 255', // #ffffff
  'rgb-surface-dialog': '255 255 255', // #ffffff (KDS popover)
  'rgb-dialog-title': '0 21 85', // #001555 (KDS heading navy)
  'rgb-surface-overlay': '0 8 38', // #000826 (KDS deep navy)
  'rgb-surface-media-overlay': '0 8 38', // #000826
  'rgb-text-on-media': '255 255 255', // #ffffff
  'rgb-surface-media-chip': '255 255 255', // #ffffff
  'rgb-surface-submit': '0 29 86', // #001d56 (KDS primary navy)
  'rgb-surface-submit-hover': '0 21 85', // #001555
  'rgb-surface-destructive': '188 27 27', // #bc1b1b (KDS destructive)
  'rgb-surface-destructive-hover': '153 27 27', // #991b1b
  'rgb-surface-chat': '255 255 255', // #ffffff
  'rgb-surface-code': '241 245 249', // #f1f5f9
  'rgb-surface-code-body': '248 250 252', // #f8fafc (KDS neutral-50)
  'rgb-surface-code-inline': '226 232 240', // #e2e8f0 (KDS neutral-200)
  'rgb-prose-bullet': '148 163 184', // #94a3b8
  'rgb-prose-quote-bar': '254 107 0', // #fe6b00 (KDS brand orange)
  'rgb-surface-qr': '255 255 255', // #ffffff
  'rgb-surface-inverted': '0 29 86', // #001d56 (KDS primary navy)
  'rgb-surface-inverted-hover': '0 21 85', // #001555
  'rgb-surface-inverted-pressed': '0 8 38', // #000826
  'rgb-button-primary': '0 29 86', // #001d56 (KDS primary navy)
  'rgb-button-primary-hover': '0 21 85', // #001555
  'rgb-text-inverted': '255 255 255', // #ffffff (KDS primary-foreground)
  'rgb-surface-fixed': '255 255 255', // #ffffff
  'rgb-surface-fixed-hover': '241 245 249', // #f1f5f9
  'rgb-text-fixed': '15 23 42', // #0f172a

  // Border colors
  'rgb-border-light': '214 222 232', // #d6dee8 (KDS border)
  'rgb-border-medium': '203 213 225', // #cbd5e1 (KDS neutral-300)
  'rgb-border-medium-alt': '214 222 232', // #d6dee8
  'rgb-border-heavy': '148 163 184', // #94a3b8 (KDS neutral-400)
  'rgb-drawer-edge': '214 222 232', // #d6dee8
  'rgb-border-xheavy': '100 116 139', // #64748b (KDS neutral-500)
  'rgb-border-destructive': '188 27 27', // #bc1b1b
  'rgb-border-control': '203 213 225', // #cbd5e1
  'rgb-border-field-focus': '0 29 86', // #001d56
  'rgb-focus-subtle': '37 99 235', // #2563eb
  'rgb-field-fill': '255 255 255', // #ffffff
  'rgb-field-text': '15 23 42', // #0f172a
  'rgb-surface-tooltip': '0 8 38', // #000826 (KDS deep navy)
  'rgb-text-tooltip': '255 255 255', // #ffffff
  'rgb-alert-error-fill': '254 242 242', // #fef2f2
  'rgb-alert-error-border': '254 202 202', // #fecaca

  // Layering roles
  'rgb-surface-canvas': '255 255 255', // #ffffff
  'rgb-surface-user-message': '241 245 249', // #f1f5f9
  'rgb-surface-card': '255 255 255', // #ffffff (KDS card)
  'rgb-surface-card-hover': '248 250 252', // #f8fafc
  'rgb-surface-nav-hover': '241 245 249', // #f1f5f9
  'rgb-surface-nav-selected': '228 233 240', // #e4e9f0
  'rgb-surface-tab-selected': '228 233 240', // #e4e9f0
  'rgb-surface-menu': '255 255 255', // #ffffff
  'rgb-surface-popover': '255 255 255', // #ffffff
  'rgb-border-menu': '214 222 232', // #d6dee8
  'rgb-surface-composer': '255 255 255', // #ffffff
  'rgb-surface-search': '241 245 249', // #f1f5f9 (KDS input)
  'rgb-surface-sidebar': '248 250 252', // #f8fafc
  'rgb-surface-disabled': '226 232 240', // #e2e8f0
  'rgb-text-disabled': '148 163 184', // #94a3b8
  'rgb-border-disabled': '226 232 240', // #e2e8f0

  // Status colors
  'rgb-status-success': '21 128 61', // #15803d (KDS success)
  'rgb-status-success-subtle': '236 253 245', // #ecfdf5
  'rgb-status-success-border': '110 231 183', // #6ee7b7
  'rgb-status-success-strong': '21 128 61', // #15803d
  'rgb-status-info': '37 99 235', // #2563eb
  'rgb-status-info-subtle': '239 246 255', // #eff6ff
  'rgb-status-info-border': '191 219 254', // #bfdbfe
  'rgb-status-info-strong': '0 29 86', // #001d56
  'rgb-status-warning': '163 60 0', // #a33c00
  'rgb-status-warning-subtle': '255 247 237', // #fff7ed
  'rgb-status-warning-border': '254 215 170', // #fed7aa
  'rgb-status-warning-strong': '163 60 0', // #a33c00
  'rgb-status-error': '188 27 27', // #bc1b1b
  'rgb-status-error-subtle': '254 242 242', // #fef2f2
  'rgb-status-error-border': '254 202 202', // #fecaca
  'rgb-status-error-strong': '188 27 27', // #bc1b1b
  'rgb-status-neutral': '71 85 105', // #475569
  'rgb-status-neutral-subtle': '241 245 249', // #f1f5f9
  'rgb-status-neutral-border': '214 222 232', // #d6dee8
  'rgb-status-verified': '0 29 86', // #001d56
  'rgb-text-on-status': '255 255 255', // #ffffff

  // Brand & misc colors
  'rgb-brand-purple': '153 0 69', // #990045 (KDS plum)
  'rgb-avatar-fill': '0 29 86', // #001d56
  'rgb-avatar-text': '255 255 255', // #ffffff
  'rgb-avatar-placeholder': '241 245 249', // #f1f5f9
  'rgb-avatar-edge': '214 222 232', // #d6dee8
  'rgb-illustration-subtle': '191 219 254', // #bfdbfe
  'rgb-illustration': '37 99 235', // #2563eb
  'rgb-illustration-strong': '0 29 86', // #001d56
  'rgb-scrollbar-thumb': '148 163 184', // #94a3b8
  'rgb-page-canvas': '255 255 255', // #ffffff
  'rgb-select-fill': '255 255 255', // #ffffff
  'rgb-select-edge': '203 213 225', // #cbd5e1
  'rgb-button-neutral-border': '214 222 232', // #d6dee8
  'rgb-button-neutral-text': '15 23 42', // #0f172a
  'rgb-button-neutral-hover': '241 245 249', // #f1f5f9
  'rgb-link-inline': '37 99 235', // #2563eb
  'rgb-toast-edge': '0 29 86', // #001d56
  'rgb-stroke-ink': '0 29 86', // #001d56
  'rgb-file-document': '0 29 86', // #001d56
  'rgb-file-sheet': '21 128 61', // #15803d
  'rgb-file-code': '254 107 0', // #fe6b00
  'rgb-file-artifact': '51 65 85', // #334155
  'rgb-file-audio': '237 148 0', // #ed9400
  'rgb-file-video': '153 0 69', // #990045
  'rgb-file-generic': '87 101 122', // #57657a
  'rgb-file-ink': '255 255 255', // #ffffff

  // Code syntax
  'rgb-syntax-text': '15 23 42', // #0f172a
  'rgb-syntax-comment': '100 116 139', // #64748b
  'rgb-syntax-meta': '71 85 105', // #475569
  'rgb-syntax-builtin': '180 83 9', // #b45309
  'rgb-syntax-keyword': '0 29 86', // #001d56
  'rgb-syntax-string': '21 128 61', // #15803d
  'rgb-syntax-attr': '153 0 69', // #990045
  'rgb-syntax-title': '37 99 235', // #2563eb

  // Series
  'rgb-series-1': '0 29 86', // #001d56
  'rgb-series-2': '254 107 0', // #fe6b00
  'rgb-series-3': '37 99 235', // #2563eb
  'rgb-series-4': '153 0 69', // #990045
  'rgb-series-5': '237 188 0', // #edbc00
  'rgb-series-6': '21 128 61', // #15803d
  'rgb-series-7': '14 165 233', // #0ea5e9
  'rgb-series-8': '139 92 246', // #8b5cf6
  'rgb-category-icon-1': '51 65 85', // #334155
  'rgb-category-icon-2': '51 65 85', // #334155
  'rgb-category-icon-4': '51 65 85', // #334155
  'rgb-category-icon-5': '51 65 85', // #334155
  'rgb-category-icon-6': '51 65 85', // #334155
  'rgb-category-icon-7': '51 65 85', // #334155

  // Switch
  'rgb-switch-unchecked': '203 213 225', // #cbd5e1
  'rgb-switch-thumb': '255 255 255', // #ffffff
  'rgb-checkbox-fill': '255 255 255', // #ffffff

  // Table
  'rgb-table-header-text': '15 23 42', // #0f172a
  'rgb-table-header-fill': '241 245 249', // #f1f5f9

  // Presentation
  'rgb-presentation': '255 255 255', // #ffffff
};

export const kendraDarkTheme: IThemeRGB = {
  // Text colors
  'rgb-text-primary': '226 226 228', // #e2e2e4 (KDS dark foreground)
  'rgb-text-secondary': '203 213 225', // #cbd5e1
  'rgb-text-secondary-alt': '203 213 225', // #cbd5e1
  'rgb-text-tertiary': '148 163 184', // #94a3b8
  'rgb-text-muted': '134 136 146', // #868892 (KDS dark muted-foreground)
  'rgb-badge-label': '148 163 184', // #94a3b8
  'rgb-text-warning': '253 186 116', // #fdba74
  'rgb-text-destructive': '252 165 165', // #fca5a5
  'rgb-shimmer-base': '226 226 228', // #e2e2e4
  'rgb-shimmer-dip': '134 136 146', // #868892

  // Link and accent colors
  'rgb-link': '96 165 250', // #60a5fa
  'rgb-link-hover': '147 197 253', // #93c5fd
  'rgb-link-visited': '244 114 182', // #f472b6
  'rgb-link-prose': '96 165 250', // #60a5fa
  'rgb-accent-primary': '37 99 235', // #2563eb (KDS dark primary blue)
  'rgb-accent-primary-hover': '59 130 246', // #3b82f6

  // Ring colors
  'rgb-ring-primary': '37 99 235', // #2563eb (KDS dark ring)
  'rgb-focus-outline': '59 130 246', // #3b82f6
  'rgb-focus-control': '59 130 246', // #3b82f6

  // Header colors
  'rgb-header-primary': '0 8 38', // #000826 (KDS deep navy)
  'rgb-header-hover': '30 32 41', // #1e2029 (KDS dark secondary)
  'rgb-header-button-hover': '41 45 61', // #292d3d

  // Surface colors
  'rgb-surface-active': '41 45 61', // #292d3d
  'rgb-surface-active-alt': '45 49 66', // #2d3142 (KDS dark border)
  'rgb-surface-hover': '30 32 41', // #1e2029 (KDS dark accent)
  'rgb-surface-hover-alt': '41 45 61', // #292d3d
  'rgb-surface-pressed': '41 45 61', // #292d3d
  'rgb-surface-composer-hover': '30 32 41', // #1e2029
  'rgb-surface-primary': '0 8 38', // #000826 (KDS deep navy background)
  'rgb-chart-widget-surface': '0 29 86', // #001d56 (KDS dark card)
  'rgb-chart-widget-stroke': '45 49 66', // #2d3142 (KDS dark border)
  'rgb-surface-primary-alt': '0 8 38', // #000826
  'rgb-surface-primary-contrast': '30 32 41', // #1e2029
  'rgb-surface-secondary': '30 32 41', // #1e2029 (KDS dark secondary)
  'rgb-surface-secondary-alt': '41 45 61', // #292d3d
  'rgb-surface-tertiary': '15 23 42', // #0f172a
  'rgb-surface-tertiary-alt': '30 32 41', // #1e2029
  'rgb-surface-dialog': '12 18 46', // #0c122e (elevated navy)
  'rgb-dialog-title': '226 226 228', // #e2e2e4
  'rgb-surface-overlay': '0 4 20', // #000414
  'rgb-surface-media-overlay': '0 4 20', // #000414
  'rgb-text-on-media': '255 255 255', // #ffffff
  'rgb-surface-media-chip': '0 8 38', // #000826
  'rgb-surface-submit': '37 99 235', // #2563eb (KDS dark primary blue)
  'rgb-surface-submit-hover': '59 130 246', // #3b82f6
  'rgb-surface-destructive': '220 38 38', // #dc2626
  'rgb-surface-destructive-hover': '239 68 68', // #ef4444
  'rgb-surface-chat': '0 8 38', // #000826 (KDS deep navy)
  'rgb-surface-code': '15 23 42', // #0f172a
  'rgb-surface-code-body': '8 14 36', // #080e24
  'rgb-surface-code-inline': '30 41 59', // #1e293b
  'rgb-prose-bullet': '100 116 139', // #64748b
  'rgb-prose-quote-bar': '254 107 0', // #fe6b00 (KDS brand orange)
  'rgb-surface-qr': '255 255 255', // #ffffff
  'rgb-surface-inverted': '37 99 235', // #2563eb
  'rgb-surface-inverted-hover': '59 130 246', // #3b82f6
  'rgb-surface-inverted-pressed': '29 78 216', // #1d4ed8
  'rgb-button-primary': '37 99 235', // #2563eb (KDS dark primary)
  'rgb-button-primary-hover': '59 130 246', // #3b82f6
  'rgb-text-inverted': '255 255 255', // #ffffff (KDS primary-foreground)
  'rgb-surface-fixed': '255 255 255', // #ffffff
  'rgb-surface-fixed-hover': '241 245 249', // #f1f5f9
  'rgb-text-fixed': '15 23 42', // #0f172a

  // Border colors
  'rgb-border-light': '45 49 66', // #2d3142 (KDS dark border)
  'rgb-border-medium': '56 62 84', // #383e54
  'rgb-border-medium-alt': '45 49 66', // #2d3142
  'rgb-border-heavy': '71 85 105', // #475569
  'rgb-drawer-edge': '45 49 66', // #2d3142
  'rgb-border-xheavy': '100 116 139', // #64748b
  'rgb-border-destructive': '239 68 68', // #ef4444
  'rgb-border-control': '56 62 84', // #383e54
  'rgb-border-field-focus': '59 130 246', // #3b82f6
  'rgb-focus-subtle': '59 130 246', // #3b82f6
  'rgb-field-fill': '30 32 41', // #1e2029 (KDS dark input)
  'rgb-field-text': '226 226 228', // #e2e2e4
  'rgb-surface-tooltip': '30 41 59', // #1e293b
  'rgb-text-tooltip': '248 250 252', // #f8fafc
  'rgb-alert-error-fill': '69 10 10', // #450a0a
  'rgb-alert-error-border': '153 27 27', // #991b1b

  // Layering roles
  'rgb-surface-canvas': '0 8 38', // #000826
  'rgb-surface-user-message': '30 32 41', // #1e2029
  'rgb-surface-card': '0 29 86', // #001d56 (KDS dark card)
  'rgb-surface-card-hover': '0 38 110', // #00266e
  'rgb-surface-nav-hover': '30 32 41', // #1e2029
  'rgb-surface-nav-selected': '0 29 86', // #001d56
  'rgb-surface-tab-selected': '0 29 86', // #001d56
  'rgb-surface-menu': '12 18 46', // #0c122e
  'rgb-surface-popover': '0 29 86', // #001d56 (KDS dark popover)
  'rgb-border-menu': '45 49 66', // #2d3142
  'rgb-surface-composer': '15 23 42', // #0f172a
  'rgb-surface-search': '30 32 41', // #1e2029
  'rgb-surface-sidebar': '0 6 28', // #00061c
  'rgb-surface-disabled': '30 41 59', // #1e293b
  'rgb-text-disabled': '100 116 139', // #64748b
  'rgb-border-disabled': '45 49 66', // #2d3142

  // Status colors
  'rgb-status-success': '74 222 128', // #4ade80
  'rgb-status-success-subtle': '5 46 22', // #052e16
  'rgb-status-success-border': '22 101 52', // #166534
  'rgb-status-success-strong': '21 128 61', // #15803d
  'rgb-status-info': '96 165 250', // #60a5fa
  'rgb-status-info-subtle': '23 37 84', // #172554
  'rgb-status-info-border': '30 64 175', // #1e40af
  'rgb-status-info-strong': '37 99 235', // #2563eb
  'rgb-status-warning': '253 186 116', // #fdba74
  'rgb-status-warning-subtle': '67 20 7', // #431407
  'rgb-status-warning-border': '154 52 18', // #9a3412
  'rgb-status-warning-strong': '194 65 12', // #c2410c
  'rgb-status-error': '252 165 165', // #fca5a5
  'rgb-status-error-subtle': '69 10 10', // #450a0a
  'rgb-status-error-border': '153 27 27', // #991b1b
  'rgb-status-error-strong': '220 38 38', // #dc2626
  'rgb-status-neutral': '203 213 225', // #cbd5e1
  'rgb-status-neutral-subtle': '30 32 41', // #1e2029
  'rgb-status-neutral-border': '45 49 66', // #2d3142
  'rgb-status-verified': '37 99 235', // #2563eb
  'rgb-text-on-status': '255 255 255', // #ffffff

  // Brand & misc colors
  'rgb-brand-purple': '244 114 182', // #f472b6
  'rgb-avatar-fill': '37 99 235', // #2563eb
  'rgb-avatar-text': '255 255 255', // #ffffff
  'rgb-avatar-placeholder': '30 32 41', // #1e2029
  'rgb-avatar-edge': '45 49 66', // #2d3142
  'rgb-illustration-subtle': '30 64 175', // #1e40af
  'rgb-illustration': '59 130 246', // #3b82f6
  'rgb-illustration-strong': '96 165 250', // #60a5fa
  'rgb-scrollbar-thumb': '71 85 105', // #475569
  'rgb-page-canvas': '0 8 38', // #000826
  'rgb-select-fill': '30 32 41', // #1e2029
  'rgb-select-edge': '45 49 66', // #2d3142
  'rgb-button-neutral-border': '45 49 66', // #2d3142
  'rgb-button-neutral-text': '226 226 228', // #e2e2e4
  'rgb-button-neutral-hover': '41 45 61', // #292d3d
  'rgb-link-inline': '96 165 250', // #60a5fa
  'rgb-toast-edge': '59 130 246', // #3b82f6
  'rgb-stroke-ink': '255 255 255', // #ffffff
  'rgb-file-document': '96 165 250', // #60a5fa
  'rgb-file-sheet': '74 222 128', // #4ade80
  'rgb-file-code': '254 107 0', // #fe6b00
  'rgb-file-artifact': '148 163 184', // #94a3b8
  'rgb-file-audio': '251 191 36', // #fbbf24
  'rgb-file-video': '244 114 182', // #f472b6
  'rgb-file-generic': '148 163 184', // #94a3b8
  'rgb-file-ink': '255 255 255', // #ffffff

  // Code syntax
  'rgb-syntax-text': '226 226 228', // #e2e2e4
  'rgb-syntax-comment': '134 136 146', // #868892
  'rgb-syntax-meta': '148 163 184', // #94a3b8
  'rgb-syntax-builtin': '253 186 116', // #fdba74
  'rgb-syntax-keyword': '96 165 250', // #60a5fa
  'rgb-syntax-string': '74 222 128', // #4ade80
  'rgb-syntax-attr': '244 114 182', // #f472b6
  'rgb-syntax-title': '96 165 250', // #60a5fa

  // Series
  'rgb-series-1': '37 99 235', // #2563eb
  'rgb-series-2': '254 107 0', // #fe6b00
  'rgb-series-3': '74 222 128', // #4ade80
  'rgb-series-4': '244 114 182', // #f472b6
  'rgb-series-5': '250 204 21', // #facc15
  'rgb-series-6': '167 139 250', // #a78bfa
  'rgb-series-7': '56 189 248', // #38bdf8
  'rgb-series-8': '45 212 191', // #2dd4bf
  'rgb-category-icon-1': '203 213 225', // #cbd5e1
  'rgb-category-icon-2': '203 213 225', // #cbd5e1
  'rgb-category-icon-4': '203 213 225', // #cbd5e1
  'rgb-category-icon-5': '203 213 225', // #cbd5e1
  'rgb-category-icon-6': '203 213 225', // #cbd5e1
  'rgb-category-icon-7': '203 213 225', // #cbd5e1

  // Switch
  'rgb-switch-unchecked': '71 85 105', // #475569
  'rgb-switch-thumb': '255 255 255', // #ffffff
  'rgb-checkbox-fill': '30 32 41', // #1e2029

  // Table
  'rgb-table-header-text': '226 226 228', // #e2e2e4
  'rgb-table-header-fill': '30 32 41', // #1e2029

  // Presentation
  'rgb-presentation': '0 8 38', // #000826
};

const kendraAppearance: Partial<IThemeAppearance> = {
  fontFamily:
    '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  dialogTitleFontFamily:
    '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  motionFast: '150ms',
  motionNormal: '200ms',
  focusRingWidth: '2px',
  focusRingOffset: '2px',
  welcomeBackdrop: 'dots' as const,
};

export const kendraTheme: ThemeDefinition = Object.freeze({
  version: 1,
  name: 'kendra',
  modes: {
    light: { colors: kendraLightTheme, appearance: kendraAppearance },
    dark: { colors: kendraDarkTheme, appearance: kendraAppearance },
  },
});
