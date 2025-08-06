# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HP Garage is a static website for a motorcycle service and repair shop in Sydney, Australia. The site showcases services, mechanic expertise, customer reviews, and contact information with a focus on responsive design and user experience.

## Technology Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (no frameworks)
- **Styling**: CSS Custom Properties (CSS variables), responsive design
- **Assets**: Images stored in `images/` directory with organized subdirectories for logos
- **Fonts**: Google Fonts (DM Serif Text, Oswald, Roboto) and Font Awesome icons

## Project Structure

```
hp-garage/
├── index.html          # Single-page application with all content
├── css/
│   └── styles.css      # Main stylesheet with responsive design
├── js/
│   └── scripts.js      # Interactive functionality and animations
└── images/             # All image assets including brand logos
```

## Development Workflow

This is a static website project - no build process, package manager, or testing framework is required. Development is straightforward:

1. **Local Development**: Open `index.html` directly in a web browser
2. **File Editing**: Edit HTML, CSS, or JavaScript files directly
3. **Testing**: Refresh browser to see changes (no compilation needed)

## Key Features & Architecture

### CSS Architecture
- Uses CSS custom properties (`:root` variables) for consistent theming
- Dark theme with red accent colors (`--red: #e31e24`)
- Mobile-first responsive design with specific breakpoints
- Smooth animations and transitions throughout

### JavaScript Functionality
- Mobile navigation toggle with hamburger menu
- Review slider with navigation buttons and indicators
- Service card expand/collapse functionality
- Business hours status indicator with real-time updates
- Smooth scrolling navigation
- Google Maps integration with dynamic loading
- Copy-to-clipboard functionality for address

### Responsive Design Patterns
- Mobile navigation slides in from right side
- Brand showcase section hidden on mobile devices
- Contact section switches to single column on mobile
- Service cards stack vertically on smaller screens

## Component Structure

The site is organized into semantic sections:
- Header with fixed navigation and logo
- Hero section with parallax background
- About section
- Brand showcase with continuous scrolling animation
- Mechanic spotlight with image and bio
- Services grid with expandable details
- Customer reviews slider
- Contact section with map integration
- Footer

## Styling Conventions

- BEM-like naming for CSS classes
- Consistent use of flexbox and CSS Grid for layouts
- Hover effects and smooth transitions for interactive elements
- Mobile-specific media queries for optimal mobile experience
- Custom scrollbar styling and smooth scroll behavior

## Browser Compatibility

The site uses modern web standards but maintains broad compatibility:
- CSS Grid and Flexbox for layouts
- CSS Custom Properties for theming
- Modern JavaScript features (addEventListener, querySelector)
- Google Maps embed for location services