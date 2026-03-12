class Node {

    constructor(value){
        this.value = value
        this.left = null
        this.right = null
        this.height = 1
    }

}

let root = null
let nodeMap = new Map()
let positions = new Map()
let undoStack = []
let redoStack = []

function sleep(ms){
    return new Promise(resolve => setTimeout(resolve, ms))
}

async function highlightRotation(node){

    /*if(!node) return

    highlightNode(node.value,"rotate")

    if(node.left)
        highlightNode(node.left.value,"rotate")

    if(node.right)
        highlightNode(node.right.value,"rotate")

    await sleep(600)

    unhighlightNode(node.value,"rotate")

    if(node.left)
        unhighlightNode(node.left.value,"rotate")

    if(node.right)
        unhighlightNode(node.right.value,"rotate")*/
    await sleep(600)
}
function height(node){
    return node ? node.height : 0
}

function getBalance(node){
    return node ? height(node.left) - height(node.right) : 0
}

function updateHeight(node){
    node.height = 1 + Math.max(height(node.left), height(node.right))
}

function highlightNode(value, className){

    let node = nodeMap.get(value)

    if(!node) return

    let circle = node.children[0]

    circle.classList.add(className)
}

function unhighlightNode(value, className){

    let node = nodeMap.get(value)

    if(!node) return

    let circle = node.children[0]

    circle.classList.remove(className)
}

function rightRotate(y){

    let x = y.left
    let T2 = x.right

    x.right = y
    y.left = T2

    updateHeight(y)
    updateHeight(x)
    return x
}

function leftRotate(x){

    let y = x.right
    let T2 = y.left

    y.left = x
    x.right = T2

    updateHeight(x)
    updateHeight(y)
    return y
}

function bstInsert(node,value){

    if(node == null)
        return new Node(value)

    if(value < node.value)
        node.left = bstInsert(node.left,value)

    else if(value > node.value)
        node.right = bstInsert(node.right,value)

    updateHeight(node)

    return node
}

async function insert(node,value){

    if(node == null)
        return node

    if(value < node.value)
        node.left = await insert(node.left,value)

    else if(value > node.value)
        node.right = await insert(node.right,value)

    else
        return node

    updateHeight(node)

    let balance = getBalance(node)

    // LL
    if(balance > 1 && value < node.left.value){
        await highlightRotation(node)

        node = rightRotate(node)

        drawTree()
        await sleep(800)

        return node
    }

    // RR
    if(balance < -1 && value > node.right.value){
        await highlightRotation(node)

        node = leftRotate(node)

        drawTree()

        await sleep(800)

        return node
    }

    // LR
    if(balance > 1 && value > node.left.value){
        await sleep(800)
    node.left = leftRotate(node.left)

    drawTree()
    await sleep(800)
    node = rightRotate(node)

    drawTree()
    await sleep(800)

    return node
    }

    // RL
    if(balance < -1 && value < node.right.value){
        await sleep(800)
        node.right = rightRotate(node.right)
        drawTree()
        await sleep(800)

        node = leftRotate(node)

        drawTree()
        await sleep(800)

        return node
    }    
    return node;
}

function undo(){

    if(undoStack.length === 0) return

    redoStack.push(JSON.stringify(root))

    root = JSON.parse(undoStack.pop())

    nodeMap.clear()                 // remove old svg node references
    positions.clear()               // reset layout positions

    let svg = document.getElementById("tree")
    svg.innerHTML = ""              // clear canvas

    drawTree()
}

function redo(){

    if(redoStack.length === 0) return

    undoStack.push(JSON.stringify(root))

    root = JSON.parse(redoStack.pop())

    nodeMap.clear()
    positions.clear()

    let svg = document.getElementById("tree")
    svg.innerHTML = ""

    drawTree()
}

async  function addNode(){

    let input = document.getElementById("value")
    let value = parseInt(input.value)

    if(isNaN(value)) return

    undoStack.push(JSON.stringify(root))
    redoStack = []

    root = bstInsert(root,value)

    drawTree()
    

    highlightNode(value,"insert")

    await sleep(800)
    root = await insert(root,value)

    drawTree()
    await sleep(800)

    unhighlightNode(value,"insert")

    input.value=""
}

function resetTree(){

    root = null
    nodeMap.clear()       // remove stored node references
    positions.clear()     // clear positions

    let svg = document.getElementById("tree")
    svg.innerHTML = ""
    drawTree()
}

function drawNodes(node){

    if(!node) return

    let pos = positions.get(node.value)

    drawNode(pos.x,pos.y,node.value)

    drawNodes(node.left)
    drawNodes(node.right)
}

function drawEdges(node){

    if(!node) return

    let parent = positions.get(node.value)

    if(node.left){

        let child = positions.get(node.left.value)

        drawLine(parent.x,parent.y,child.x,child.y)

        drawEdges(node.left)
    }

    if(node.right){

        let child = positions.get(node.right.value)

        drawLine(parent.x,parent.y,child.x,child.y)

        drawEdges(node.right)
    }
}
function drawTree(){

    let svg = document.getElementById("tree")

    positions.clear()
    //currentX = 0

    computePositions(root)

    svg.querySelectorAll("line").forEach(l=>l.remove())

    drawEdges(root)

    drawNodes(root)
}

function drawNodeRecursive(node,x,y,offset){

    if(node == null) return

    if(node.left){
        drawLine(x,y,x-offset,y+80)
        drawNodeRecursive(node.left,x-offset,y+80,offset/2)
    }

    if(node.right){
        drawLine(x,y,x+offset,y+80)
        drawNodeRecursive(node.right,x+offset,y+80,offset/2)
    }

    drawNode(x,y,node.value)
}

function drawNode(x,y,value){

    let svg = document.getElementById("tree")

    let nodeGroup

    if(nodeMap.has(value)){
        nodeGroup = nodeMap.get(value)
    }else{

        nodeGroup = document.createElementNS(
            "http://www.w3.org/2000/svg","g"
        )

        let circle = document.createElementNS(
            "http://www.w3.org/2000/svg","circle"
        )

        circle.setAttribute("r",25)
        circle.setAttribute("class","node")

        let text = document.createElementNS(
            "http://www.w3.org/2000/svg","text"
        )

        text.setAttribute("class","text")

        nodeGroup.appendChild(circle)
        nodeGroup.appendChild(text)

        svg.appendChild(nodeGroup)

        nodeMap.set(value,nodeGroup)
    }

    let circle = nodeGroup.children[0]
    let text = nodeGroup.children[1]

    circle.setAttribute("cx",x)
    circle.setAttribute("cy",y)

    text.setAttribute("x",x)
    text.setAttribute("y",y)
    text.textContent=value
}

function drawLine(x1,y1,x2,y2){

    let svg = document.getElementById("tree")

    let r = 25

    let dx = x2-x1
    let dy = y2-y1
    let dist = Math.sqrt(dx*dx + dy*dy)

    let startX = x1 + (dx/dist)*r
    let startY = y1 + (dy/dist)*r

    let endX = x2 - (dx/dist)*r
    let endY = y2 - (dy/dist)*r

    let line = document.createElementNS(
        "http://www.w3.org/2000/svg","line"
    )

    line.setAttribute("x1",startX)
    line.setAttribute("y1",startY)
    line.setAttribute("x2",endX)
    line.setAttribute("y2",endY)
    line.setAttribute("stroke","black")
    line.setAttribute("stroke-width","2")

    svg.appendChild(line)
}

function computePositions(node, x = 450, y = 80, offset = 200){

    if(!node) return

    positions.set(node.value,{
        x: x,
        y: y
    })

    computePositions(node.left, x - offset, y + 100, offset / 2)
    computePositions(node.right, x + offset, y + 100, offset / 2)
}
