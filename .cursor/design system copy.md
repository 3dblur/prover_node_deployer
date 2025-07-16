{
  "color": {
    "primary": {
      "value": "#FE11C5",
      "usage": "Primary brand color for buttons, highlights, active text"
    },
    "gray.dark": {
      "value": "#6B6F71",
      "usage": "Standard body text and secondary labels"
    },
    "gray.light": {
      "value": "#ADADAD",
      "usage": "Borders, dividers, placeholder text"
    },
    "white": {
      "value": "#FFFFFF",
      "usage": "Backgrounds, button text, input backgrounds"
    },
    "black": {
      "value": "#000000",
      "usage": "Main titles, headings"
    },
    "green.success": {
      "value": "#22C55E",
      "usage": "Success indicators (e.g., success rate dots)"
    },
    "yellow.warning": {
      "value": "#FBBF24",
      "usage": "Warning/caution indicators"
    },
    "red.error": {
      "value": "#EF4444",
      "usage": "Error messages and failure indicators"
    },
    "pink.bg-stripe": {
      "value": "linear-gradient(to right, #FE11C5 0%, #FE11C5 100%)",
      "usage": "Background gradient in footer and header stripes"
    }
  },
  "typography": {
    "fontFamilies": {
      "heading": {
        "value": "ABCOracle",
        "usage": "Used for headings and prominent UI text"
      },
      "body": {
        "value": "ABCViafont",
        "usage": "Used for descriptions, body content, and labels"
      }
    },
    "textStyles": {
      "h1": {
        "font": "ABCOracle",
        "weight": 600,
        "size": "36px",
        "lineHeight": "44px",
        "letterSpacing": "0",
        "color": "#000000",
        "usage": "Main dashboard headings"
      },
      "h2": {
        "font": "ABCOracle",
        "weight": 500,
        "size": "24px",
        "lineHeight": "32px",
        "letterSpacing": "0",
        "color": "#000000",
        "usage": "Sub-section titles (e.g., checklist steps)"
      },
      "body": {
        "font": "ABCViafont",
        "weight": 400,
        "size": "16px",
        "lineHeight": "24px",
        "letterSpacing": "0",
        "color": "#6B6F71",
        "usage": "Paragraph text, card content"
      },
      "caption": {
        "font": "ABCViafont",
        "weight": 300,
        "size": "14px",
        "lineHeight": "20px",
        "letterSpacing": "0",
        "color": "#ADADAD",
        "usage": "Labels, table metadata"
      }
    }
  },
  "spacing": {
    "xs": "8px",
    "sm": "16px",
    "md": "24px",
    "lg": "32px",
    "xl": "48px",
    "xxl": "64px"
  },
  "layout": {
    "grid": {
      "columns": 12,
      "gutter": "24px",
      "maxWidth": "1400px",
      "breakpoints": {
        "sm": "640px",
        "md": "768px",
        "lg": "1024px",
        "xl": "1280px"
      }
    },
    "sectionSpacing": {
      "vertical": "48px",
      "horizontal": "24px"
    }
  },
  "borders": {
    "radius": "0px",
    "width": "1px",
    "style": "solid",
    "color": "#ADADAD"
  },
  "shadows": {
    "card": {
      "value": "0px 4px 6px rgba(0, 0, 0, 0.1)",
      "usage": "All cards and modals"
    }
  },
  "components": {
    "button": {
      "primary": {
        "bg": "#FE11C5",
        "text": "#FFFFFF",
        "padding": "12px 24px",
        "font": "ABCViafont",
        "weight": 500,
        "borderRadius": "0px",
        "hover": {
          "opacity": 0.8
        }
      },
      "secondary": {
        "bg": "#FFFFFF",
        "text": "#FE11C5",
        "border": "1px solid #FE11C5",
        "padding": "12px 24px",
        "borderRadius": "0px",
        "hover": {
          "bg": "#FE11C5",
          "text": "#FFFFFF"
        }
      }
    },
    "input": {
      "height": "40px",
      "bg": "#FFFFFF",
      "border": "1px solid #ADADAD",
      "padding": "12px 16px",
      "borderRadius": "0px",
      "placeholder": "#ADADAD",
      "focus": {
        "border": "1px solid #FE11C5"
      }
    },
    "card": {
      "bg": "#FFFFFF",
      "border": "1px solid #ADADAD",
      "borderRadius": "0px",
      "padding": "24px",
      "shadow": "card"
    },
    "table": {
      "rowHeight": "56px",
      "cellPadding": "16px",
      "header": {
        "font": "ABCOracle",
        "weight": 500,
        "size": "14px",
        "color": "#6B6F71"
      },
      "hover": {
        "bg": "#F9F9F9"
      },
      "copyIcon": {
        "size": "16px",
        "color": "#ADADAD"
      }
    },
    "radio": {
      "size": "20px",
      "borderWidth": "2px",
      "defaultColor": "#ADADAD",
      "selectedColor": "#FE11C5"
    },
    "icon": {
      "standardSize": "24px",
      "interactiveSize": "28px",
      "defaultColor": "#6B6F71",
      "activeColor": "#FE11C5"
    },
    "badge": {
      "padding": "4px 8px",
      "font": "ABCViafont",
      "weight": 400,
      "border": "1px solid",
      "borderRadius": "0px",
      "success": {
        "bg": "#E7F9EF",
        "borderColor": "#22C55E",
        "textColor": "#22C55E"
      },
      "warning": {
        "bg": "#FFF8E1",
        "borderColor": "#FBBF24",
        "textColor": "#FBBF24"
      }
    },
    "checklist": {
      "container": {
        "padding": "24px",
        "border": "1px solid #ADADAD",
        "marginBottom": "24px"
      },
      "step": {
        "indicatorSize": "24px",
        "borderWidth": "2px",
        "borderColor": "#ADADAD",
        "currentColor": "#FE11C5",
        "completedColor": "#22C55E",
        "checkIconSize": "16px"
      },
      "text": {
        "title": {
          "font": "ABCOracle",
          "size": "16px",
          "weight": 500,
          "color": "#000000"
        },
        "description": {
          "font": "ABCViafont",
          "size": "14px",
          "weight": 300,
          "color": "#6B6F71"
        },
        "link": {
          "color": "#FE11C5",
          "underline": true
        }
      }
    },
    "spinner": {
      "size": "20px",
      "strokeWidth": "2px",
      "animationDuration": "1s",
      "animationCurve": "ease-in-out",
      "baseColor": "#ADADAD",
      "accentColor": "#FE11C5"
    }
  },
  "motion": {
    "durations": {
      "hover": "150ms",
      "fade": "300ms",
      "spinner": "1000ms"
    },
    "easing": {
      "standard": "ease-in-out",
      "entrance": "cubic-bezier(0.4, 0, 0.2, 1)"
    }
  },
  "accessibility": {
    "focusOutline": "2px solid #FE11C5",
    "minContrastRatio": "4.5:1",
    "aria": {
      "buttons": "aria-label required for all icon-only buttons",
      "checklistSteps": "aria-current for active step"
    }
  }
}

