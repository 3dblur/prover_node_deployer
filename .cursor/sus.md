{
  "overview": {
    "source": "Extracted from https://staking.sepolia.succinct.xyz/ and related Succinct sites (e.g., succinct.xyz blog, ecosystem pages) [1]. Design system inferred from UI elements, CSS inspection, and consistent patterns across pages like dashboard, provers list, staking interface.",
    "vibe": "Modern, minimalist crypto UI with vibrant pink accents, clean white backgrounds, and subtle gradients. Focus on readability for financial data with sharp, professional aesthetics."
  },
  "color": {
    "primary": {
      "value": "#FE11C5",
      "shades": ["#FE11C5", "#FF4CD2 (lighter for hovers)"],
      "usage": "Buttons, accents, active states, gradients (e.g., header stripes, buttons like 'Stake Now')"
    },
    "secondary": {
      "value": "#FFFFFF",
      "usage": "Backgrounds, cards, text on primary"
    },
    "text": {
      "primary": "#000000",
      "secondary": "#6B6F71",
      "muted": "#ADADAD",
      "usage": "Headings (#000), body (#6B6F71), placeholders/labels (#ADADAD)"
    },
    "success": {
      "value": "#22C55E",
      "usage": "Positive metrics, checkmarks (e.g., success rates in tables)"
    },
    "warning": {
      "value": "#FBBF24",
      "usage": "Pending states, alerts"
    },
    "error": {
      "value": "#EF4444",
      "usage": "Errors, negative metrics"
    },
    "background": {
      "default": "#FFFFFF",
      "subtle": "#F8F9FA",
      "gradient": "linear-gradient(to right, #FE11C5 0%, #FF4CD2 100%)",
      "usage": "Page bg (#FFF), table hovers (#F8F9FA), pink gradients for headers/footers"
    }
  },
  "typography": {
    "fonts": {
      "primary": "Inter, system-ui",
      "usage": "All text: headings, body, labels (sans-serif, clean)"
    },
    "styles": {
      "h1": {
        "font": "Inter",
        "weight": 600,
        "size": "36px",
        "lineHeight": "44px",
        "color": "#000000",
        "usage": "Page titles (e.g., 'Dashboard', 'Provers')"
      },
      "h2": {
        "font": "Inter",
        "weight": 500,
        "size": "24px",
        "lineHeight": "32px",
        "color": "#000000",
        "usage": "Section titles (e.g., 'Amount Staked')"
      },
      "body": {
        "font": "Inter",
        "weight": 400,
        "size": "16px",
        "lineHeight": "24px",
        "color": "#6B6F71",
        "usage": "Paragraphs, descriptions"
      },
      "caption": {
        "font": "Inter",
        "weight": 300,
        "size": "14px",
        "lineHeight": "20px",
        "color": "#ADADAD",
        "usage": "Labels, metadata (e.g., table headers)"
      },
      "metric": {
        "font": "Inter",
        "weight": 600,
        "size": "32px",
        "lineHeight": "40px",
        "color": "#000000",
        "usage": "Large numbers (e.g., '0.000126 PROVE', '6.39T')"
      }
    }
  },
  "spacing": {
    "scale": "Multiple of 4px",
    "xxs": "4px",
    "xs": "8px",
    "sm": "16px",
    "md": "24px",
    "lg": "32px",
    "xl": "48px",
    "xxl": "64px",
    "usage": "Consistent padding/margins (e.g., cards: md, sections: xl)"
  },
  "layout": {
    "grid": {
      "columns": 12,
      "gutter": "24px",
      "maxWidth": "1400px",
      "breakpoints": { "sm": "640px", "md": "768px", "lg": "1024px", "xl": "1280px" }
    },
    "header": {
      "height": "64px",
      "bg": "#FFFFFF with pink stripe bottom",
      "nav": "Flex row, space-between, items-center"
    },
    "cardGrid": {
      "columns": "Responsive: 1 (mobile) to 3-4 (desktop)",
      "gap": "24px"
    }
  },
  "borders": {
    "default": "1px solid #ADADAD",
    "radius": "0px (sharp corners)",
    "usage": "Cards, tables, inputs (no rounded corners for brand vibe)"
  },
  "shadows": {
    "card": "0px 4px 6px rgba(0,0,0,0.1)",
    "subtle": "0px 2px 4px rgba(0,0,0,0.05)",
    "usage": "Cards (subtle elevation), no heavy shadows"
  },
  "components": {
    "navBar": {
      "bg": "#FFFFFF",
      "text": "#6B6F71",
      "active": "#FE11C5",
      "logo": "Pink Succinct logo, size: 32px",
      "items": "Flex row, gap:16px, hover:underline",
      "tailwind": "flex justify-between items-center py-4 px-6 border-b border-pink-100"
    },
    "button": {
      "primary": {
        "bg": "#FE11C5",
        "text": "#FFFFFF",
        "padding": "12px 24px",
        "font": "Inter 500 16px",
        "hover": "bg-#FF4CD2",
        "tailwind": "bg-primary text-white px-6 py-3 font-medium hover:bg-primary-light transition-colors"
      },
      "secondary": {
        "bg": "transparent",
        "text": "#FE11C5",
        "border": "1px solid #FE11C5",
        "hover": "bg-#FE11C5 text-white",
        "tailwind": "border border-primary text-primary px-6 py-3 hover:bg-primary hover:text-white transition-colors"
      }
    },
    "card": {
      "bg": "#FFFFFF",
      "padding": "24px",
      "shadow": "card",
      "border": "none or subtle bottom",
      "tailwind": "bg-white p-6 shadow-card"
    },
    "table": {
      "header": "bg-#F8F9FA text-#6B6F71 font-500 14px uppercase",
      "row": "hover:bg-#F9F9F9 border-b border-#ADADAD",
      "cell": "py-4 px-6",
      "metricCell": "text-primary font-600",
      "tailwind": "w-full table-auto border-collapse [&_th]:bg-bg-subtle [&_th]:text-gray-dark [&_th]:font-medium [&_th]:text-sm [&_th]:uppercase [&_th]:py-3 [&_th]:px-4 [&_td]:py-4 [&_td]:px-4 hover:[&_tr]:bg-[#F9F9F9]"
    },
    "metricPanel": {
      "bg": "#FFFFFF",
      "padding": "16px",
      "layout": "Flex column, large metric + label",
      "tailwind": "flex flex-col items-center justify-center p-4 border border-gray-light"
    },
    "badge": {
      "success": "bg-green-100 text-success px-3 py-1",
      "warning": "bg-yellow-100 text-warning px-3 py-1",
      "tailwind": "inline-flex px-3 py-1 text-sm font-medium bg-[var(--badge-bg)] text-[var(--badge-text)]"
    },
    "iconButton": {
      "size": "40px",
      "bg": "transparent",
      "hover": "#F8F9FA",
      "tailwind": "p-2 hover:bg-bg-subtle transition-colors"
    }
  },
  "motion": {
    "durations": {
      "hover": "150ms",
      "fade": "300ms"
    },
    "easing": "ease-in-out"
  },
  "accessibility": {
    "focus": "2px solid #FE11C5",
    "contrast": "4.5:1 min"
  }
}