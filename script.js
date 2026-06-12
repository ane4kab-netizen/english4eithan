// Game Data & Hints
const HINTS = {
  "ELEPHANT": { tier1: "🐘", tier2: "The large grey ___ has a long trunk." },
  "YELLOW": { tier1: "🟨", tier2: "The sun is very hot and ___." },
  "MORNING": { tier1: "🌅", tier2: "I eat breakfast in the ___." },
  "JUMP": { tier1: "🦘", tier2: "Kangaroos love to ___ high." },
  "SLEEP": { tier1: "🛌", tier2: "At night, I go to bed to ___." },
  "DRINKS": { tier1: "🥤", tier2: "When thirsty, the dog ___ water." },
  "WATER": { tier1: "💧", tier2: "Fish live in the ___." },
  "MONKEYS": { tier1: "🐒", tier2: "The ___ swing from the trees." },
  "EAT": { tier1: "🍽️", tier2: "I am hungry, I want to ___ food." },
  "BANANAS": { tier1: "🍌", tier2: "Monkeys love to eat yellow ___." },
  "BRUSH": { tier1: "🪥", tier2: "I ___ my teeth every day." },
  "TEETH": { tier1: "🦷", tier2: "I use a toothbrush to clean my ___." },
  "WITH": { tier1: "🤝", tier2: "I eat dinner ___ my family." },
  "ON": { tier1: "🔛", tier2: "Put the book ___ the table." },
  "FOR": { tier1: "🎁", tier2: "This birthday cake is ___ you." },
  "IN": { tier1: "📥", tier2: "The milk is ___ the fridge." },
  "AND": { tier1: "➕", tier2: "I have a cat ___ a dog." },
  "RUNS": { tier1: "🏃", tier2: "The boy ___ very fast." },
  "BALL.": { tier1: "⚽", tier2: "I kick the soccer ___." },
  "BALL": { tier1: "⚽", tier2: "I kick the soccer ___." },
  "DAY": { tier1: "☀️", tier2: "The sun is shining today, it is a beautiful ___." },
  "FUN": { tier1: "🎉", tier2: "Playing games is so much ___." }
};

const level1Data = [
    { word: "ELEPHANT", meaning: "A large grey animal with a trunk" },
    { word: "YELLOW", meaning: "The color of the sun" },
    { word: "MORNING", meaning: "When we wake up and eat breakfast" }
];

const level2Data = [
    { word: "JUMP", clue: "Kangaroos love to ___ high." },
    { word: "SLEEP", clue: "At night, I go to bed to ___." }
];

const level3Data = [
    ["The", "elephant", "drinks", "water"],
    ["Monkeys", "eat", "yellow", "bananas"],
    ["I", "brush", "my", "teeth"]
];

const level4Data = [
    { prefix: "I play", slot: "with", suffix: "my dog." },
    { prefix: "The cat sleeps", slot: "on", suffix: "the bed." },
    { prefix: "I have a gift", slot: "for", suffix: "you." },
    { prefix: "The toy is", slot: "in", suffix: "the box." },
    { prefix: "I like apples", slot: "and", suffix: "bananas." }
];

const level5Data = {
    emoji: "🐕 🏃 ⚽",
    sentence: ["The", "dog", "runs", "to", "the", "ball."]
};

const level6Data = [
    "Eitan wakes up in the morning.",
    "He eats a healthy breakfast.",
    "Then he walks to school."
];

const level7Data = {
    parts: [
        "It is a sunny ",
        ". The children play ",
        " the park. They slide and ",
        ". It is very ",
        "."
    ],
    words: ["day", "in", "jump", "fun"],
    distractors: ["night", "on", "sleep", "sad"]
};

let currentLevel = 1;
let currentSubIndex = 0;
let level1Matches = 0;
let currentLetterIndex = 0;
let currentSentenceIndex = 0;
let currentSentenceExpectedWordIndex = 0;
let currentLevel4Index = 0;
let currentLevel5ExpectedWordIndex = 0;
let currentLevel6Matches = 0;
let currentLevel7Matches = 0;

// Matter.js
const Engine = Matter.Engine,
      Runner = Matter.Runner,
      Bodies = Matter.Bodies,
      Composite = Matter.Composite,
      Events = Matter.Events,
      Body = Matter.Body;

let engine, runner;
let floatingBodies = [];
let physicsActive = false;

// DOM Elements
const floatingArea = document.getElementById("floating-area");
const staticWordBank = document.getElementById("static-word-bank");
const dockingArea = document.getElementById("docking-area");
const level4Area = document.getElementById("level4-area");
const level5Picture = document.getElementById("level5-picture");
const level6Area = document.getElementById("level6-area");
const level7Area = document.getElementById("level7-area");
const levelIndicator = document.getElementById("level-indicator");
const clueText = document.getElementById("clue-text");
const celebrationOverlay = document.getElementById("celebration-overlay");
const nextBtn = document.getElementById("next-btn");

// Hint System
const hintModal = document.getElementById("hint-modal");
const hintTier1 = document.getElementById("hint-tier-1");
const hintTier2 = document.getElementById("hint-tier-2");
const hintNextBtn = document.getElementById("hint-next-btn");
const hintCloseBtn = document.getElementById("hint-close-btn");

let selectedWordItem = null;

function openHint(wordStr) {
    const upperWord = wordStr.toUpperCase();
    const hintData = HINTS[upperWord];
    
    if (!hintData) return;
    
    hintTier1.textContent = hintData.tier1;
    hintTier2.textContent = hintData.tier2;
    
    hintTier1.classList.remove("hidden");
    hintTier2.classList.add("hidden");
    hintNextBtn.style.display = "inline-block";
    
    hintModal.classList.remove("hidden");
}

hintNextBtn.addEventListener("click", () => {
    hintTier2.classList.remove("hidden");
    hintNextBtn.style.display = "none";
});

hintCloseBtn.addEventListener("click", () => {
    hintModal.classList.add("hidden");
});

function createHintBadge(wordStr) {
    if(!HINTS[wordStr.toUpperCase()]) return null;
    const badge = document.createElement("div");
    badge.className = "hint-badge";
    badge.textContent = "❓";
    badge.addEventListener("click", (e) => {
        e.stopPropagation();
        openHint(wordStr);
    });
    badge.addEventListener("touchstart", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openHint(wordStr);
    }, {passive: false});
    return badge;
}

// Physics Setup
function initPhysics() {
    engine = Engine.create();
    engine.world.gravity.y = 0;
    engine.world.gravity.x = 0;
    runner = Runner.create();
    Runner.run(runner, engine);
    physicsActive = true;

    Events.on(engine, 'afterUpdate', function() {
        if(!physicsActive) return;
        floatingBodies.forEach(item => {
            if(!item.element || !item.body) return;
            const width = item.element.offsetWidth || 100;
            const height = item.element.offsetHeight || 100;
            let x = item.body.position.x - width/2;
            let y = item.body.position.y - height/2;
            let angle = item.body.angle;
            
            const pW = floatingArea.clientWidth;
            const pH = floatingArea.clientHeight;
            
            let updated = false;
            let vx = item.body.velocity.x;
            let vy = item.body.velocity.y;
            
            const padX = width/2;
            const padY = height/2;

            if (item.body.position.x < padX) {
                Body.setPosition(item.body, { x: padX, y: item.body.position.y });
                vx = Math.abs(vx); updated = true;
            } else if (item.body.position.x > pW - padX) {
                Body.setPosition(item.body, { x: pW - padX, y: item.body.position.y });
                vx = -Math.abs(vx); updated = true;
            }
            if (item.body.position.y < padY) {
                Body.setPosition(item.body, { x: item.body.position.x, y: padY });
                vy = Math.abs(vy); updated = true;
            } else if (item.body.position.y > pH - padY) {
                Body.setPosition(item.body, { x: item.body.position.x, y: pH - padY });
                vy = -Math.abs(vy); updated = true;
            }

            if (updated) Body.setVelocity(item.body, { x: vx * 0.9, y: vy * 0.9 });
            
            if (Math.random() < 0.01) {
                 Body.applyForce(item.body, item.body.position, {
                     x: (Math.random() - 0.5) * 0.002,
                     y: (Math.random() - 0.5) * 0.002
                 });
            }

            item.element.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
        });
    });
}

function shutdownPhysics() {
    physicsActive = false;
    if(runner) Runner.stop(runner);
    if(engine) Engine.clear(engine);
    floatingBodies = [];
    floatingArea.innerHTML = "";
    floatingArea.style.display = "none";
    if(level4Area) level4Area.style.display = "none";
    if(level5Picture) level5Picture.style.display = "none";
    if(level6Area) level6Area.style.display = "none";
    if(level7Area) level7Area.style.display = "none";
}

function removeBody(item) {
    Composite.remove(engine.world, item.body);
    floatingBodies = floatingBodies.filter(fb => fb !== item);
    item.element.remove();
}

// --- LEVEL 1: MATCHING ---
function loadLevel1() {
    currentLevel = 1;
    levelIndicator.textContent = "Level 1: Match Words";
    clueText.textContent = "Match the floating words with their meanings!";
    floatingArea.innerHTML = "";
    floatingArea.style.display = "block";
    dockingArea.style.display = "none";
    staticWordBank.style.display = "none";
    if(level4Area) level4Area.style.display = "none";
    level1Matches = 0;
    selectedWordItem = null;

    if(!physicsActive) initPhysics();
    Composite.clear(engine.world);
    floatingBodies = [];

    const w = floatingArea.clientWidth || window.innerWidth;
    const h = floatingArea.clientHeight || window.innerHeight/2;

    level1Data.forEach((data, index) => {
        // Spawn Word
        const wordEl = document.createElement("div");
        wordEl.className = "floating-word physics-body";
        wordEl.textContent = data.word;
        const hintBadge = createHintBadge(data.word);
        if(hintBadge) wordEl.appendChild(hintBadge);
        
        floatingArea.appendChild(wordEl);
        
        // Spawn Meaning
        const meaningEl = document.createElement("div");
        meaningEl.className = "floating-meaning physics-body";
        meaningEl.textContent = data.meaning;
        floatingArea.appendChild(meaningEl);

        // We must wait a tick to get sizes
        setTimeout(() => {
            const wRect = wordEl.getBoundingClientRect();
            const mRect = meaningEl.getBoundingClientRect();
            
            const wBody = Bodies.rectangle(50 + Math.random()*(w-100), 50 + Math.random()*(h-100), wRect.width, wRect.height, { restitution: 0.9, frictionAir: 0.001 });
            const mBody = Bodies.rectangle(50 + Math.random()*(w-100), 50 + Math.random()*(h-100), mRect.width, mRect.height, { restitution: 0.9, frictionAir: 0.001 });
            
            Body.applyForce(wBody, wBody.position, { x: (Math.random()-0.5)*0.01, y: (Math.random()-0.5)*0.01 });
            Body.applyForce(mBody, mBody.position, { x: (Math.random()-0.5)*0.01, y: (Math.random()-0.5)*0.01 });
            
            Composite.add(engine.world, [wBody, mBody]);
            
            const wItem = { body: wBody, element: wordEl, type: 'word', data };
            const mItem = { body: mBody, element: meaningEl, type: 'meaning', data };
            
            floatingBodies.push(wItem, mItem);

            wordEl.addEventListener("mousedown", () => handleLevel1Click(wItem));
            meaningEl.addEventListener("mousedown", () => handleLevel1Click(mItem));
            wordEl.addEventListener("touchstart", (e) => { e.preventDefault(); handleLevel1Click(wItem); }, {passive:false});
            meaningEl.addEventListener("touchstart", (e) => { e.preventDefault(); handleLevel1Click(mItem); }, {passive:false});
        }, 50);
    });
}

function handleLevel1Click(item) {
    if(item.type === 'word') {
        if(selectedWordItem) selectedWordItem.element.classList.remove('selected');
        selectedWordItem = item;
        item.element.classList.add('selected');
    } else if (item.type === 'meaning') {
        if(!selectedWordItem) {
            // Need to select word first
            item.element.classList.remove("wrong-click");
            void item.element.offsetWidth;
            item.element.classList.add("wrong-click");
            return;
        }

        if(item.data.word === selectedWordItem.data.word) {
            // Match!
            fireConfetti();
            removeBody(item);
            removeBody(selectedWordItem);
            selectedWordItem = null;
            level1Matches++;
            if(level1Matches === level1Data.length) {
                showCelebration(() => {
                    currentSubIndex = 0;
                    loadLevel2();
                });
            }
        } else {
            // Wrong
            item.element.classList.add('wrong-click');
            selectedWordItem.element.classList.add('wrong-click');
            
            Body.applyForce(item.body, item.body.position, { x: (Math.random()-0.5)*0.05, y: (Math.random()-0.5)*0.05 });
            Body.applyForce(selectedWordItem.body, selectedWordItem.body.position, { x: (Math.random()-0.5)*0.05, y: (Math.random()-0.5)*0.05 });
            
            setTimeout(() => {
                if(item.element) item.element.classList.remove('wrong-click');
                if(selectedWordItem && selectedWordItem.element) {
                    selectedWordItem.element.classList.remove('wrong-click');
                    selectedWordItem.element.classList.remove('selected');
                }
                selectedWordItem = null;
            }, 400);
        }
    }
}

// --- LEVEL 2: ASSEMBLY ---
function loadLevel2() {
    currentLevel = 2;
    levelIndicator.textContent = "Level 2: Catch the Letters";
    dockingArea.style.display = "flex";
    dockingArea.innerHTML = "";
    floatingArea.style.display = "block";
    floatingArea.innerHTML = "";
    if(level4Area) level4Area.style.display = "none";
    
    if(currentSubIndex >= level2Data.length) {
        showCelebration(() => {
            currentSentenceIndex = 0;
            loadLevel3();
        });
        return;
    }

    const data = level2Data[currentSubIndex];
    clueText.innerHTML = `${data.clue}`;
    
    // Hint next to clue
    const hintBadge = createHintBadge(data.word);
    if(hintBadge) {
        hintBadge.style.position = 'relative';
        hintBadge.style.display = 'inline-flex';
        hintBadge.style.top = '0';
        hintBadge.style.right = '0';
        hintBadge.style.marginLeft = '10px';
        hintBadge.style.verticalAlign = 'middle';
        clueText.appendChild(hintBadge);
    }

    currentLetterIndex = 0;
    const targetWord = data.word;

    for(let i=0; i<targetWord.length; i++) {
        const slot = document.createElement("div");
        slot.className = "slot";
        slot.dataset.index = i;
        slot.textContent = "_";
        dockingArea.appendChild(slot);
    }

    Composite.clear(engine.world);
    floatingBodies = [];
    
    const w = floatingArea.clientWidth || window.innerWidth;
    const h = floatingArea.clientHeight || window.innerHeight/2;

    let letters = targetWord.split('');
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for(let i=0; i<3; i++) letters.push(alphabet[Math.floor(Math.random()*alphabet.length)]);
    letters.sort(()=>Math.random()-0.5);

    letters.forEach(letter => {
        const el = document.createElement("div");
        el.className = "floating-letter physics-body";
        el.textContent = letter;
        floatingArea.appendChild(el);

        setTimeout(() => {
            const body = Bodies.circle(50+Math.random()*(w-100), 50+Math.random()*(h-100), 35, { restitution:0.9, frictionAir: 0.001});
            Body.applyForce(body, body.position, { x: (Math.random()-0.5)*0.01, y: (Math.random()-0.5)*0.01 });
            Composite.add(engine.world, body);
            
            const item = { body, element: el, letter };
            floatingBodies.push(item);

            el.addEventListener("mousedown", () => handleLevel2Click(item, targetWord));
            el.addEventListener("touchstart", (e) => { e.preventDefault(); handleLevel2Click(item, targetWord); }, {passive:false});
        }, 50);
    });
}

function handleLevel2Click(item, targetWord) {
    if(currentLetterIndex >= targetWord.length) return;
    const expected = targetWord[currentLetterIndex];

    if(item.letter === expected) {
        removeBody(item);
        const slot = dockingArea.querySelector(`.slot[data-index='${currentLetterIndex}']`);
        slot.textContent = item.letter;
        slot.classList.add("filled");
        fireConfetti();
        currentLetterIndex++;
        if(currentLetterIndex === targetWord.length) {
            setTimeout(() => {
                currentSubIndex++;
                loadLevel2();
            }, 1000);
        }
    } else {
        item.element.classList.remove("wrong-click");
        void item.element.offsetWidth;
        item.element.classList.add("wrong-click");
        Body.applyForce(item.body, item.body.position, { x: (Math.random()-0.5)*0.05, y: (Math.random()-0.5)*0.05 });
        setTimeout(() => { if(item.element) item.element.classList.remove("wrong-click"); }, 400);
    }
}

// --- LEVEL 3: SENTENCES (GRAVITY OFF) ---
function loadLevel3() {
    currentLevel = 3;
    shutdownPhysics();
    
    if(currentSentenceIndex >= level3Data.length) {
        showCelebration(() => {
            loadLevel4();
        });
        return;
    }

    const sentenceArr = level3Data[currentSentenceIndex];
    currentSentenceExpectedWordIndex = 0;

    levelIndicator.textContent = "Level 3: Build a Sentence";
    clueText.textContent = "Drag the words into the correct order. Gravity is disabled!";
    
    staticWordBank.style.display = "flex";
    dockingArea.style.display = "flex";
    staticWordBank.innerHTML = "";
    dockingArea.innerHTML = "";

    // Create Slots
    sentenceArr.forEach((word, index) => {
        const slot = document.createElement("div");
        slot.className = "slot";
        slot.dataset.index = index;
        slot.dataset.expected = word;
        slot.textContent = "___";
        
        // Drag Over Handling
        slot.addEventListener("dragover", (e) => {
            e.preventDefault();
            if(currentSentenceExpectedWordIndex === index) slot.classList.add("drag-over");
        });
        slot.addEventListener("dragleave", () => slot.classList.remove("drag-over"));
        slot.addEventListener("drop", (e) => {
            e.preventDefault();
            slot.classList.remove("drag-over");
            handleLevel3Drop(e.dataTransfer.getData("text/plain"), slot);
        });
        
        dockingArea.appendChild(slot);
    });

    // Create Static Words
    let shuffled = [...sentenceArr].sort(()=>Math.random()-0.5);
    shuffled.forEach(word => {
        const wordEl = document.createElement("div");
        wordEl.className = "static-word";
        wordEl.textContent = word;
        wordEl.draggable = true;
        wordEl.dataset.word = word;

        const hintBadge = createHintBadge(word);
        if(hintBadge) wordEl.appendChild(hintBadge);

        wordEl.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("text/plain", word);
            setTimeout(()=>wordEl.classList.add("dragging"), 0);
        });
        wordEl.addEventListener("dragend", () => {
            wordEl.classList.remove("dragging");
        });

        // Click fallback for touch/easy use
        wordEl.addEventListener("click", () => {
            const targetSlot = dockingArea.querySelector(`.slot[data-index='${currentSentenceExpectedWordIndex}']`);
            if(targetSlot) handleLevel3Drop(word, targetSlot, wordEl);
        });

        staticWordBank.appendChild(wordEl);
    });
}

function handleLevel3Drop(wordDropped, slotEl, sourceEl=null) {
    const expectedWord = slotEl.dataset.expected;
    
    // Find the DOM element if dropped via drag
    if(!sourceEl) {
        const bankWords = Array.from(staticWordBank.children);
        sourceEl = bankWords.find(el => el.dataset.word === wordDropped);
    }

    if(wordDropped === expectedWord) {
        slotEl.textContent = wordDropped;
        slotEl.classList.add("filled");
        if(sourceEl) sourceEl.remove();
        fireConfetti();
        currentSentenceExpectedWordIndex++;
        
        if(currentSentenceExpectedWordIndex === level3Data[currentSentenceIndex].length) {
            setTimeout(() => {
                showCelebration(() => {
                    currentSentenceIndex++;
                    loadLevel3();
                });
            }, 1000);
        }
    } else {
        if(sourceEl) {
            sourceEl.classList.remove("wrong-drop");
            void sourceEl.offsetWidth;
            sourceEl.classList.add("wrong-drop");
            setTimeout(() => sourceEl.classList.remove("wrong-drop"), 400);
        }
    }
}

// --- LEVEL 4: CONNECTING BRIDGES ---
function loadLevel4() {
    currentLevel = 4;
    shutdownPhysics();
    
    if(currentLevel4Index >= level4Data.length) {
        showCelebration(() => {
            loadLevel5();
        });
        return;
    }

    const data = level4Data[currentLevel4Index];
    
    levelIndicator.textContent = "Level 4: Connecting Bridges";
    clueText.textContent = "Drag the correct connecting word into the gap!";
    
    staticWordBank.style.display = "flex";
    dockingArea.style.display = "none";
    if(level4Area) level4Area.style.display = "flex";
    
    staticWordBank.innerHTML = "";
    if(level4Area) level4Area.innerHTML = "";

    // Build Sentence
    const prefixEl = document.createElement("span");
    prefixEl.className = "sentence-part";
    prefixEl.textContent = data.prefix;
    
    const slotEl = document.createElement("div");
    slotEl.className = "inline-slot";
    slotEl.dataset.expected = data.slot;
    slotEl.textContent = "___";
    
    const suffixEl = document.createElement("span");
    suffixEl.className = "sentence-part";
    suffixEl.textContent = data.suffix;
    
    if(level4Area) {
        level4Area.appendChild(prefixEl);
        level4Area.appendChild(slotEl);
        level4Area.appendChild(suffixEl);
    }
    
    slotEl.addEventListener("dragover", (e) => {
        e.preventDefault();
        slotEl.classList.add("drag-over");
    });
    slotEl.addEventListener("dragleave", () => slotEl.classList.remove("drag-over"));
    slotEl.addEventListener("drop", (e) => {
        e.preventDefault();
        slotEl.classList.remove("drag-over");
        handleLevel4Drop(e.dataTransfer.getData("text/plain"), slotEl);
    });

    // Populate Word Bank
    const words = ["with", "on", "for", "in", "and"].sort(()=>Math.random()-0.5);
    words.forEach(word => {
        const wordEl = document.createElement("div");
        wordEl.className = "static-word";
        wordEl.textContent = word;
        wordEl.draggable = true;
        wordEl.dataset.word = word;

        const hintBadge = createHintBadge(word);
        if(hintBadge) wordEl.appendChild(hintBadge);

        wordEl.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("text/plain", word);
            setTimeout(()=>wordEl.classList.add("dragging"), 0);
        });
        wordEl.addEventListener("dragend", () => {
            wordEl.classList.remove("dragging");
        });

        wordEl.addEventListener("click", () => {
            handleLevel4Drop(word, slotEl, wordEl);
        });

        staticWordBank.appendChild(wordEl);
    });
}

function handleLevel4Drop(wordDropped, slotEl, sourceEl=null) {
    const expectedWord = slotEl.dataset.expected;
    if(!sourceEl) {
        const bankWords = Array.from(staticWordBank.children);
        sourceEl = bankWords.find(el => el.dataset.word === wordDropped);
    }

    if(wordDropped === expectedWord) {
        slotEl.textContent = wordDropped;
        slotEl.classList.add("filled");
        if(sourceEl) sourceEl.remove();
        fireConfetti();
        
        setTimeout(() => {
            showCelebration(() => {
                currentLevel4Index++;
                loadLevel4();
            });
        }, 1000);
    } else {
        if(sourceEl) {
            sourceEl.classList.remove("wrong-drop");
            void sourceEl.offsetWidth;
            sourceEl.classList.add("wrong-drop");
            setTimeout(() => sourceEl.classList.remove("wrong-drop"), 400);
        }
    }
}

// --- LEVEL 5: GUIDED PICTURE DESCRIPTION ---
function loadLevel5() {
    currentLevel = 5;
    shutdownPhysics();

    currentLevel5ExpectedWordIndex = 0;
    
    levelIndicator.textContent = "Level 5: Picture Description";
    clueText.textContent = "Look at the picture and build the sentence to describe it!";
    
    staticWordBank.style.display = "flex";
    dockingArea.style.display = "flex";
    if(level5Picture) {
        level5Picture.style.display = "flex";
        level5Picture.textContent = level5Data.emoji;
    }
    
    staticWordBank.innerHTML = "";
    dockingArea.innerHTML = "";

    const sentenceArr = level5Data.sentence;

    // Create Slots
    sentenceArr.forEach((word, index) => {
        const slot = document.createElement("div");
        slot.className = "slot";
        slot.dataset.index = index;
        slot.dataset.expected = word;
        slot.textContent = "___";
        
        slot.addEventListener("dragover", (e) => {
            e.preventDefault();
            if(currentLevel5ExpectedWordIndex === index) slot.classList.add("drag-over");
        });
        slot.addEventListener("dragleave", () => slot.classList.remove("drag-over"));
        slot.addEventListener("drop", (e) => {
            e.preventDefault();
            slot.classList.remove("drag-over");
            handleLevel5Drop(e.dataTransfer.getData("text/plain"), slot);
        });
        
        dockingArea.appendChild(slot);
    });

    // Create Static Words
    let shuffled = [...sentenceArr].sort(()=>Math.random()-0.5);
    shuffled.forEach(word => {
        const wordEl = document.createElement("div");
        wordEl.className = "static-word";
        wordEl.textContent = word;
        wordEl.draggable = true;
        wordEl.dataset.word = word;

        const hintBadge = createHintBadge(word);
        if(hintBadge) wordEl.appendChild(hintBadge);

        wordEl.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("text/plain", word);
            setTimeout(()=>wordEl.classList.add("dragging"), 0);
        });
        wordEl.addEventListener("dragend", () => {
            wordEl.classList.remove("dragging");
        });

        wordEl.addEventListener("click", () => {
            const targetSlot = dockingArea.querySelector(`.slot[data-index='${currentLevel5ExpectedWordIndex}']`);
            if(targetSlot) handleLevel5Drop(word, targetSlot, wordEl);
        });

        staticWordBank.appendChild(wordEl);
    });
}

function handleLevel5Drop(wordDropped, slotEl, sourceEl=null) {
    const expectedWord = slotEl.dataset.expected;
    if(!sourceEl) {
        const bankWords = Array.from(staticWordBank.children);
        sourceEl = bankWords.find(el => el.dataset.word === wordDropped);
    }

    if(wordDropped === expectedWord) {
        slotEl.textContent = wordDropped;
        slotEl.classList.add("filled");
        if(sourceEl) sourceEl.remove();
        fireConfetti();
        currentLevel5ExpectedWordIndex++;
        
        if(currentLevel5ExpectedWordIndex === level5Data.sentence.length) {
            setTimeout(() => {
                showCelebration(() => {
                    loadLevel6();
                });
            }, 1000);
        }
    } else {
        if(sourceEl) {
            sourceEl.classList.remove("wrong-drop");
            void sourceEl.offsetWidth;
            sourceEl.classList.add("wrong-drop");
            setTimeout(() => sourceEl.classList.remove("wrong-drop"), 400);
        }
    }
}

// --- LEVEL 6: STORY SEQUENCING ---
function loadLevel6() {
    currentLevel = 6;
    shutdownPhysics();
    currentLevel6Matches = 0;

    levelIndicator.textContent = "Level 6: Story Sequencing";
    clueText.textContent = "Drag the sentences into the correct order to make a story!";
    
    dockingArea.style.display = "none";
    staticWordBank.style.display = "none";
    if(level6Area) {
        level6Area.style.display = "flex";
        level6Area.innerHTML = "";
    }

    // Create the Dropzones layout
    const leftCol = document.createElement("div");
    leftCol.style.display = "flex"; leftCol.style.flexDirection = "column"; leftCol.style.gap = "20px"; leftCol.style.width = "100%";
    
    level6Data.forEach((sentence, index) => {
        const row = document.createElement("div");
        row.className = "sentence-row";
        
        const numSlot = document.createElement("div");
        numSlot.className = "number-slot";
        numSlot.textContent = index + 1;
        
        const dropZone = document.createElement("div");
        dropZone.className = "sentence-dropzone";
        dropZone.dataset.expected = sentence;
        
        dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("drag-over"); });
        dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
        dropZone.addEventListener("drop", (e) => {
            e.preventDefault();
            dropZone.classList.remove("drag-over");
            handleLevel6Drop(e.dataTransfer.getData("text/plain"), dropZone);
        });

        row.appendChild(numSlot);
        row.appendChild(dropZone);
        leftCol.appendChild(row);
    });

    // Create the draggable sentences container
    const rightCol = document.createElement("div");
    rightCol.style.display = "flex"; rightCol.style.flexDirection = "column"; rightCol.style.gap = "20px"; rightCol.style.width = "100%"; rightCol.style.marginTop = "40px";

    let shuffled = [...level6Data].sort(()=>Math.random()-0.5);
    shuffled.forEach(sentence => {
        const sEl = document.createElement("div");
        sEl.className = "draggable-sentence";
        sEl.textContent = sentence;
        sEl.draggable = true;
        sEl.dataset.sentence = sentence;
        
        sEl.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("text/plain", sentence);
            setTimeout(()=>sEl.style.opacity = "0.5", 0);
        });
        sEl.addEventListener("dragend", () => {
            sEl.style.opacity = "1";
        });
        
        rightCol.appendChild(sEl);
    });

    if(level6Area) {
        level6Area.appendChild(leftCol);
        level6Area.appendChild(rightCol);
    }
}

function handleLevel6Drop(sentenceDropped, dropZoneEl) {
    if(dropZoneEl.classList.contains("filled")) return;
    
    const expected = dropZoneEl.dataset.expected;
    const sourceEl = document.querySelector(`.draggable-sentence[data-sentence="${sentenceDropped}"]`);

    if(sentenceDropped === expected) {
        dropZoneEl.textContent = sentenceDropped;
        dropZoneEl.classList.add("filled");
        dropZoneEl.style.color = "#fff";
        dropZoneEl.style.fontSize = "1.5rem";
        dropZoneEl.style.fontWeight = "bold";
        if(sourceEl) sourceEl.remove();
        
        fireConfetti();
        currentLevel6Matches++;
        
        if(currentLevel6Matches === level6Data.length) {
            setTimeout(() => {
                showCelebration(() => {
                    loadLevel7();
                });
            }, 1500);
        }
    } else {
        if(sourceEl) {
            sourceEl.style.transform = "translateX(-10px)";
            setTimeout(()=>sourceEl.style.transform = "translateX(10px)", 100);
            setTimeout(()=>sourceEl.style.transform = "translateX(0)", 200);
        }
    }
}

// --- LEVEL 7: CLOZE PASSAGE ---
function loadLevel7() {
    currentLevel = 7;
    shutdownPhysics();
    currentLevel7Matches = 0;

    levelIndicator.textContent = "Level 7: Story Builder";
    clueText.textContent = "Drag the words to fill in the blanks and complete the story!";
    
    dockingArea.style.display = "none";
    if(level7Area) level7Area.style.display = "block";
    staticWordBank.style.display = "flex";
    
    if(level7Area) level7Area.innerHTML = "";
    staticWordBank.innerHTML = "";

    const parts = level7Data.parts;
    const expectedWords = level7Data.words;

    // Build Paragraph
    parts.forEach((partText, index) => {
        const textNode = document.createTextNode(partText);
        if(level7Area) level7Area.appendChild(textNode);
        
        if(index < parts.length - 1) {
            const slot = document.createElement("span");
            slot.className = "cloze-slot";
            slot.dataset.expected = expectedWords[index];
            slot.textContent = "___";
            
            slot.addEventListener("dragover", (e) => { e.preventDefault(); slot.classList.add("drag-over"); });
            slot.addEventListener("dragleave", () => slot.classList.remove("drag-over"));
            slot.addEventListener("drop", (e) => {
                e.preventDefault();
                slot.classList.remove("drag-over");
                handleLevel7Drop(e.dataTransfer.getData("text/plain"), slot);
            });
            
            if(level7Area) level7Area.appendChild(slot);
        }
    });

    // Word Bank
    const allWords = [...expectedWords, ...level7Data.distractors].sort(()=>Math.random()-0.5);
    allWords.forEach(word => {
        const wordEl = document.createElement("div");
        wordEl.className = "static-word";
        wordEl.textContent = word;
        wordEl.draggable = true;
        wordEl.dataset.word = word;

        const hintBadge = createHintBadge(word);
        if(hintBadge) wordEl.appendChild(hintBadge);

        wordEl.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("text/plain", word);
            setTimeout(()=>wordEl.classList.add("dragging"), 0);
        });
        wordEl.addEventListener("dragend", () => {
            wordEl.classList.remove("dragging");
        });

        staticWordBank.appendChild(wordEl);
    });
}

function handleLevel7Drop(wordDropped, slotEl) {
    if(slotEl.classList.contains("filled")) return;
    
    const expected = slotEl.dataset.expected;
    const sourceEl = document.querySelector(`.static-word[data-word="${wordDropped}"]`);

    if(wordDropped === expected) {
        slotEl.textContent = wordDropped;
        slotEl.classList.add("filled");
        if(sourceEl) sourceEl.remove();
        
        fireConfetti();
        currentLevel7Matches++;
        
        if(currentLevel7Matches === level7Data.words.length) {
            setTimeout(() => {
                showCelebration(() => {
                    // END OF GAME
                    levelIndicator.textContent = "🎉 YOU BEAT THE GAME! 🎉";
                    clueText.textContent = "Eitan, you are an English master! Outstanding job!";
                    staticWordBank.style.display = "none";
                    if(level7Area) level7Area.style.display = "none";
                });
            }, 1500);
        }
    } else {
        if(sourceEl) {
            sourceEl.classList.remove("wrong-drop");
            void sourceEl.offsetWidth;
            sourceEl.classList.add("wrong-drop");
            setTimeout(() => sourceEl.classList.remove("wrong-drop"), 400);
        }
    }
}

// --- UTILS ---
function fireConfetti() {
    confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#00e5ff', '#ffffff', '#00ff88', '#ffd700'],
        disableForReducedMotion: true
    });
}

let cbAfterCeleb = null;
function showCelebration(callback) {
    celebrationOverlay.classList.add("visible");
    cbAfterCeleb = callback;
}
nextBtn.addEventListener("click", () => {
    celebrationOverlay.classList.remove("visible");
    if(cbAfterCeleb) cbAfterCeleb();
});

// Start
document.addEventListener("DOMContentLoaded", loadLevel1);
