import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";


const width = 1400;
const height = 900;
const margin = {
    top: 60,
    bottom: 60,
    left: 40,
    right: 40
}

// Just loads the data from the CSV
function loadData() {
    
    const data = d3.csv("./Mobs.csv").then(data => {

        const processedData = data
            .filter(d => d.healthPoints && +d.healthPoints > 0) // Select cols with healthpoints
            .map(d => ({            // Process the data in the csv
                id: d.ID,
                name: d.name,
                behaviorType: d.behaviorTypes,
                spawnBehavior: d.spawnBehavior,
                health: +d.healthPoints,
                maxDamage: +d.maxDamage,
                image: d.image ? `./images/${d.image}` : null, // I downloaded and appended this col
                hearts: +d.healthPoints/2
            }))

        return processedData
    })

    return data
}

function getColorScale() {
    return d3.scaleOrdinal()
        .domain(["Peaceful", "Hostile", "Conditional"])
        .range(['#4CAF50', '#F44336', '#ffea00ff'])
}

// Draw a Minecraft heart using images
function drawMinecraftHeart(container, x, y, size, isFull = true, delay = 0) {
    
    // Select whole heart or half heart based on mob being drawn
    const imagePath = isFull ? "./images/Heart_(icon).png" : "./images/Half_Heart_(icon).png";
    
    setTimeout(() => {
        container.append("image")
            .attr("xlink:href", imagePath)
            .attr("x", x - size/2)
            .attr("y", y - size/2)
            .attr("width", size)
            .attr("height", size)

    }, delay)
}

// Draw a Minecraft heart using images
function drawShakingMinecraftHeart(container, x, y, size, isFull = true, delay = 0) {
    
    // Select whole heart or half heart based on mob being drawn
    const imagePath = isFull ? "./images/Shaking_heart.gif" : "./images/Shaking_heart_half.gif";

    setTimeout(() => {
        const heartContainer = container.append("image")
            .attr("xlink:href", imagePath)
            .attr("x", x - size/2)
            .attr("y", y - size/2)
            .attr("width", size)
            .attr("height", size)
        

    }, delay)

}

function createZoomToolTip() {

    // Add zoom tooltip for users on load
    const tooltip = d3.select("#chart")
        .append("div")
        .style("position", "absolute")
        .style("top", "50%")
        .style("left", "50%")
        .style("transform", "translate(-50%, -50%)")
        .style("background", "rgba(0, 0, 0, 0.8)")
        .style("color", "white")
        .style("padding", "15px 25px")
        .style("border-radius", "8px")
        .style("font-size", "24px")
        .style("pointer-events", "none")
        .style("z-index", "1000")
        .style("opacity", 0)
        .html("Scroll to zoom, drag to pan")

    // Fade in, wait, then fade out
    tooltip.transition()
        .duration(500)
        .style("opacity", 1)
        .transition()
        .delay(2500)
        .duration(500)
        .style("opacity", 0)
        .remove()
}

// Draws the whole vis
function drawVis() {
    
    // Load Minecraft mobs then display the bubble map
    loadData().then(data => drawMobBubbleMap(data))
    
}

function drawMobBubbleMap(data) {

    /**
     * Modified from observable example:
     * https://observablehq.com/@d3/bubble-chart/2
     * Used this to get mah bubbles displaying and clip
     * things to just the observable area
     * 
     * Zoom Reference:
     * https://d3-graph-gallery.com/graph/interactivity_zoom.html
     * Used to add zoom features
     */

    // Create the pack layout
    const pack = d3.pack()
        .size([width - margin.left - margin.right, height - margin.bottom - margin.top*2])
        .padding(3)
        .radius(d => Math.sqrt(d.value) * 50)
    
    // Compute hierarchy from the (flat) data; expose the values
    // for each node; lastly apply the pack layout
    const root = pack(d3.hierarchy({children: data})
        .sum(d => d.health)
        .sort((a,b) => a.value - b.value)
        )

    const colorScale = getColorScale()


    // Add a svg to the chart div
    const svg = d3.select("#chart")
        .append("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("viewBox", [0, 0, width, height])

    // Add a title to the vis
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", 30)
        .attr("text-anchor", "middle")
        .attr("class", "chart-title")
        .text("Minecraft Mobs: Health vs Damage")

    
    /**
     * Append a clip mask do define zoom area
     * Based on stackoverflow example:
     * https://stackoverflow.com/questions/18125261/d3-line-chart-and-clip-path
     * 
     */
    svg.append("clipPath")
        .attr("id", "clip")
        .append("rect")
        .attr("x", 0)
        .attr("y", margin.top)
        .attr("width", width)
        .attr("height", height - margin.top - margin.bottom)

    // Create clip group and translate into place
    const g = svg.append("g")
        .attr("clip-path", "url(#clip)")
        .attr("transform", `translate(${0}, ${0})`)

    // Create group to hold all the zoom stuff inside clip group
    const zoomG = g.append("g")
    
    // Append g element to hold the nodes (bubbles)
    const node = zoomG.append("g")
        .selectAll("g")
        .data(root.leaves())
        .join("g")
        .attr("transform", d => `translate(${d.x}, ${d.y})`)
    
    /**
     * Draw circles with a radial gradient
     * https://stackoverflow.com/questions/20837147/draw-a-d3-circle-with-gradient-colours
     */
    // Circles
    const defs = node.append("defs")
    const gradients = defs.append("radialGradient")
        .attr("id", d => d.data.behaviorType)
        .attr("cx", 0)
        .attr("cy", 0)
        .attr("r", "100%")
        .attr("id", (d, i) => "grad" + i)
        
    gradients.append("stop")
        .attr("offset", "0%")
        .style("stop-color", "transparent")

    gradients.append("stop")
        .attr("offset", "100%")
        .style("stop-color", d => colorScale(d.data.behaviorType))

    node.append("circle")
        .attr("opacity", 0.6)
        // .attr("fill", d => colorScale(d.data.behaviorType))
        .attr("fill", (d, i) => `url(#grad${i})`)
        .attr("r", d => d.r)
        

    // Add mob character images
    const nodeSVG = node.append("svg")
        .attr("x", d => -d.r * 0.875)
        .attr("y", d => -d.r * 0.875)
        .attr("width", d => d.r * 1.75)
        .attr("height", d => d.r * 1.75)
        .attr("viewBox", "0 0 100 100")
        .append("g")
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", 100)
        .attr("height", 100)
    
    // Append background block
    nodeSVG.append("image")
        .attr("xlink:href", "./images/Light_Gray_Concrete.png")
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", 100)
        .attr("height", 100)
        .style("opacity", 1)
        
    // Append Image to right half
    nodeSVG.append("image")
        .attr("xlink:href", d => d.data.image)
        .attr("x", 5)
        .attr("y", 40)
        .attr("width", 40)
        .attr("height", 40)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .style("opacity", 1)


    // Append text to top of block
    nodeSVG.append("text")
        .attr("class", "bubble-label")
        .attr("x", 50)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .attr("font-size", `50%`)
        .attr("font-weight", "bold")
        .each(function(d) {
            const text = d3.select(this)
            const name = d.data.name.split("_")
            
            /**
             * can add tspans for multiline text
             * https://stackoverflow.com/questions/19791143/how-to-dynamically-display-a-multiline-text-in-d3-js
             */
            name.forEach((word, i) => {
                console.log((i - name.length ) * 8)
                text.append("tspan")
                    .attr("x", 50)
                    .attr("y", name.length > 1 ? (i + 1 - name.length ) * 8 + 30 : 25)
                    .text(word)
            })
        })
        // .text(d => d.r > 10 ? (d.data.name).replaceAll("_", " ") : "NA")

    // Add Hearts Text for the mob character
    nodeSVG.append("text")
        .attr("class", "hp-label")
        .attr("x", 60)
        .attr("y", 46)
        .attr("text-anchor", "start")
        .attr("font-size", 5)
        .attr("font-weight", "bold")
        .attr("fill", "#000000")
        .text(d => `HP: ${d.data.health}`)
    // Adds HP hearts
    nodeSVG.each(function(d) {
        
        // Calc number of full hearts and half hearts
        const fullHearts = Math.floor(d.data.health / 2)
        const halfHeart = d.data.health % 2 === 1
        const totalHearts = fullHearts + (halfHeart ? 1 : 0)
        
        // Set heart spacings for rows
        const container = d3.select(this)

        let loadDelay = 50
        let heartSize = 4
        let heartSpacing = 4.4
        let maxHeartsPerRow = 10
        const hpLabelWidth = 12
        if ( totalHearts > 50) {
            loadDelay = 25
            heartSize = 1.5
            heartSpacing = 2.1
            maxHeartsPerRow = 20
        }
        else if (totalHearts > 300) {
            loadDelay = 0.025
            heartSize = 1
            heartSpacing = 1.5
            maxHeartsPerRow = 20
        }
        
        
        const rows = Math.ceil(totalHearts / maxHeartsPerRow)
        let heartIndex = 0
        for(let row = 0; row < rows; row++) {
            const rowHearts = Math.min(maxHeartsPerRow, totalHearts - (row * maxHeartsPerRow))
            const startX = 40.5  + hpLabelWidth
            const y = 48 + (row * heartSize + 1)
            
            for(let heart = 0; heart < rowHearts; heart++) {
                const fullHeart = heartIndex < fullHearts
                const x = startX + (heart * heartSpacing)

                drawMinecraftHeart(container, x, y, heartSize, fullHeart, (heartIndex * loadDelay))

                heartIndex++
            }
            
        }

    })


    // Add Hearts for the mob characteQr
    nodeSVG.append("text")
        .attr("class", "damage-label")
        .attr("x", 52)
        .attr("y", 73)
        .attr("text-anchor", "start")
        .attr("font-size", 5)
        .attr("font-weight", "bold")
        .attr("fill", "#000000")
        .text(d => `Max Damage: ${d.data.maxDamage}`)

    nodeSVG.each(function(d) {
        
        if (d.data.maxDamage === 0) {
            return
        }

        // Calc number of full hearts and half hearts
        const fullHearts = Math.floor(d.data.maxDamage / 2)
        const halfHeart = d.data.maxDamage % 2 === 1
        const totalHearts = fullHearts + (halfHeart ? 1 : 0)
        
        // Set heart spacings for rows
        const container = d3.select(this)

        let heartSize = 3.5
        let heartSpacing = 4
        let maxHeartsPerRow = 10
        const hpLabelWidth = 12
        if ( totalHearts > 30) {
            heartSize = 2
            heartSpacing = 2.1
            maxHeartsPerRow = 15
        }
        
        
        const rows = Math.ceil(totalHearts / maxHeartsPerRow)
        let heartIndex = 0
        for(let row = 0; row < rows; row++) {
            const rowHearts = Math.min(maxHeartsPerRow, totalHearts - (row * maxHeartsPerRow))
            const startX = 41  + hpLabelWidth
            const y = 76 + (row * heartSize + 1)
            
            for(let heart = 0; heart < rowHearts; heart++) {
                const fullHeart = heartIndex < fullHearts
                const x = startX + (heart * heartSpacing)

                drawShakingMinecraftHeart(container, x, y, heartSize, fullHeart, (heartIndex * 100))

                heartIndex++
            }
            
        }

    })

    const zoom = d3.zoom()
        .scaleExtent([0.1, 5])
        .on("zoom", event => zoomG.attr("transform", event.transform))

    // Start zoomin
    svg.call(zoom)
    // Zoom out and move to the center
    svg.call(zoom.transform, d3.zoomIdentity.scale(0.125)
        .translate(width * 3.5, height*4)
        )


    const legend = svg.append("g")
        .attr("class", "legend")
        .attr("transform", `translate(${width / 2 - 200}, ${height - margin.bottom + 25})`)

    const behaviorTypes = ["Peaceful", "Hostile", "Conditional"]
    const legendStart = -margin.left
    const legendSpacing = 200

    behaviorTypes.forEach((type, i) => {
        const legendG = legend.append("g")
            .attr("transform", `translate(${legendStart + i * legendSpacing}, 0)`)

        // Add defs to build gradient for the legend and style it
        const legendGradient = defs.append("radialGradient")
            .attr("id", `legend-grad-${type}`)
            .attr("cx", 0)
            .attr("cy", 0)
            .attr("r", "100%")

        legendGradient.append("stop")
        .attr("offset", "0%")
        .style("stop-color", "transparent")

        legendGradient.append("stop")
            .attr("offset", "100%")
            .style("stop-color", colorScale(type))

        // Append the legend gradient circles
        legendG.append("circle")
            .attr("cx", 15)
            .attr("cy", 0)
            .attr("r", 19)
            .attr("fill", `url(#legend-grad-${type})`)
            .attr()

        // Append the Legend labels
        legendG.append("text")
            .attr("x", 40)
            .attr("y", 9)
            .attr("font-size", "22px")
            .attr("font-weight", "bold")
            .attr("fill", "#ffffff")
            .text(type)
    })

    createZoomToolTip()

}


//Call to run the stuff
drawVis()