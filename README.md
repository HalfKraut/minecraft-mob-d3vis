# ASU CSE 578: Custom Visualization Design

# Minecraft Mob Analysis Custom Visualization

This is a custom D3.js visualization I completed for ASU CSE 578 Data Visualization class showing Minecraft mob data. This was intended to be used as an interactive, museum-style exhibit, per the assignment requirements. This project showcases creative data visualization techniques using circular glyphs with custom visual encodings.

![Example of the rendered custom Minecraft mob visualization.](/example.png)

## Features

- **Custom Glyph Design**: Each mob is represented by a unique circular glyph featuring:
  - D3 circle packing algorithm for spatial layout
  - Minecraft mob sprites on textured concrete backgrounds
  - Visual health indicators using heart icons
  - Attack damage represented by shaking heart animations

- **Visual Encodings**:
  - **Size**: Encodes health points (larger circles = higher health)
  - **Color**: Radial gradient borders indicate behavior type
    - Green = Peaceful mobs
    - Red = Hostile mobs
    - Yellow = Conditional mobs
  - **Icons**: Heart symbols display exact health values and maximum damage

- **Interactive Features**:
  - **D3.js Zoom functionality**: Scroll wheel zooming (0.1x - 5x scale) with smooth transitions
  - Click-and-drag panning to navigate the packed layout
  - Programmatic zoom initialization that starts zoomed out with centered view
  - Sequential heart loading animation for visual interest
  - Instructional tooltip on page load guiding users to zoom and pan

## Technical Implementation

Built using:
- **D3.js v7** (ES modules via CDN)
- Vanilla JavaScript for data processing and interactions
- HTML5/CSS3 for structure and styling

The visualization demonstrates advanced D3 techniques including:
- **Circle packing layout** - Uses D3's pack layout with custom radius scaling based on health values
- **Radial gradients** - Dynamically generated gradients for each mob that fade from transparent centers to colored edges based on behavior type
- **Nested SVG elements** - Each bubble contains a nested SVG with layered content (background texture, mob sprite, labels, and hearts)
- **Dynamic text wrapping** - Multi-line text labels using `tspan` elements for mob names
- **Staggered animations** - Sequential heart loading with calculated delays for visual interest
- **Zoom and pan** - D3 zoom behavior with scale extent limits and programmatic initial positioning
- **Clip paths** - SVG clipping to constrain zoom/pan interactions to the chart area
- **Data hierarchy** - Transforms flat CSV data into hierarchical structure for pack layout
- **Responsive sizing** - Dynamic heart sizing and spacing based on mob health/damage values

## Dataset

Visualizes data from the Minecraft mobs dataset, including attributes such as:
- Health points
- Attack damage
- Behavior type (Peaceful/Hostile/Conditional)
- Character image

## Live Demo

**Note**: Due to CORS restrictions with ES modules, this project must be served via HTTP. You cannot simply open `index.html` directly in your browser.

To run locally using python:
```bash
# Using Python
python -m http.server 8000
# Then visit http://localhost:8000
```

Or utilize the <u>Live Preview</u> extenstion in VSCode:
- Right click `index.html` and select "Show Preview" from the menu
