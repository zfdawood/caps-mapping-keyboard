// THIS CODE IS MY OWN WORK, IT WAS WRITTEN WITHOUT CONSULTING CODE WRITTEN BY OTHER STUDENTS OR COPIED FROM ONLINE RESOURCES.
// Zia Dawood
// phrases from https://github.com/DrustZ/TextTestPP/blob/master/phrases.txt
phrases = [
    "prayer in schools offends some",
    "he is just like everyone else",
    "great disturbance in the force",
    "love means many things",
    "you must be getting old",
    "the world is a stage",
    "can i skate with my sister today",
    "neither a borrower nor a lender be",
    "one heck of a question",
    "question that must be answered",
    "beware the ides of march",
    "double double toil and trouble",
    "the power of denial",
    "i agree with you",
    "do not say anything",
    "play it again sam",
    "three two one zero blast off",
    "you are not a jedi yet",
    "an offer you cannot refuse",
    "are you talking to me"
];
// phrase number
let i = 0;
let phraseHolder = null;
let phraseInput = null;
let counter = null;
let typed = null;
let finalPhrases = null;
let log = null;
let oldCorrected = 0;
let correctedErrors = [0];
let phraseStartTime = null;
let times = null;

// the Levenshtein distance, which encapsulates substitutions, omissions, and insertions, the same issues brought
// up by the book. Adapted from pseudocode from https://en.wikipedia.org/wiki/Levenshtein_distance.
// If the distances is lowered, we say that an error was fixed. Also used to get the total distance for the final phrase
function distance(first, second) {
    let d = [];
    for (let j = 0; j <= first.length; j++) {
        d.push([]);
        for (let k = 0; k <= second.length; k++) {
            d[j].push(0);
        }
    }

    for (let j = 1; j <= first.length; j++) {
        d[j][0] = j;
    }

    for (let j = 1; j <= second.length; j++) {
        d[0][j] = j;
    }

    for (let k = 1; k <= second.length; k++) {
        for (let j = 1; j <= first.length; j++) {
            let subcost = 0;
            if (first[j-1] === second[k-1]) {
                subcost = 0;
            } else {
                subcost = 1;
            }
            d[j][k] = Math.min(d[j-1][k] + 1, d[j][k-1]+1, d[j-1][k-1] + subcost);
        }
    }

    return d[first.length][second.length];
}

// export relevant data to csv for analysis
function export_csv(){
    let csvString = "data:text/csv;charset=utf-8,interaction, phrase number, phrase, phrase length, user typed, user typed length, corrected mistakes, uncorrected mistakes, time, input log\n";
    console.log(csvString);
    for (let j = 5; j <= 19; j++ ){
        csvString += "caps mapping, " + j + ", "  + phrases[j] + ", " + phrases[j].length + ", " + finalPhrases[j] + ", " + finalPhrases[j].length + ", " + correctedErrors[j] + ", " + distance( finalPhrases[j], phrases[j] ) + ", " + times[j] + ", " + log[j].join(" ") + "\n";
    }
    window.open(encodeURI(csvString));
}
// mapping between the keys that get mapped and the corresponding word. Otherwise return None (a la Rust option type)
function actualCapsMapping(input){
    let map = {
        Digit1 : "one",
        Digit2 : "two",
        Digit3 : "three",
        Digit4 : "four",
        Digit5 : "five",
        Digit6 : "six",
        Digit7 : "seven",
        Digit8 : "eight",
        Digit9 : "nine",
        Digit0 : "zero",
        KeyQ : "question",
        KeyW : "with",
        KeyE : "eye",
        KeyR : "there",
        KeyT : "that",
        KeyY : "why",
        KeyU : "you",
        KeyI : "is",
        KeyO : "out",
        KeyP : "people",
        KeyA : "about",
        KeyS : "said",
        KeyD : "them",
        KeyF : "from",
        KeyG : "go",
        KeyH : "have",
        KeyJ : "just",
        KeyK : "know",
        KeyL : "like",
        KeyZ : "realize",
        KeyX : "ask",
        KeyC : "can",
        KeyV : "everyone",
        KeyB : "better",
        KeyN : "now",
        KeyM : "most"
    }
    return map[input] || "None";
}

function typing(e){
    if(e.getModifierState('CapsLock')){
        // if the character typed while caps locked is one of the ones with mappings, replace it with the mapped word
        // otherwise do nothing and treat this as usual
        let keyFromMap = actualCapsMapping(e.code);
        if (keyFromMap !== "None"){
            phraseInput.value = phraseInput.value.substring(0, phraseInput.value.length - 1) + keyFromMap;
        }
    }
    // return instantly if there's no phrase
    if (i === 20){
        return;
    }
    log[i].push(e.code);
    // don't update for corrected distaces, etc, when backspacing because we only want to count one correction
    if(e.code === "Backspace"){
        return;
    }
    typed = phraseInput.value;
    // if the distance decreases between two phrases up to the current point in the typed phrase, the user
    // must have corrected an error
    let corrected = distance(typed, phrases[i].substring(0, typed.length));
    if (corrected < oldCorrected){
        correctedErrors[i] += 1;
    }
    oldCorrected = corrected;
    // handle moving between phrases, reset the textentry box, new phrase, reset logs
    if (e.code === "Enter" && i <= 19) {
        i += 1
        phraseInput.value = '';
        phraseHolder.innerText = "type: " + phrases[i];
        // substring here discards the final /n
        finalPhrases.push(typed.substring(0, typed.length - 1));
        log.push([]);
        correctedErrors.push(0);
        oldCorrected = 0;
        times.push(Date.now() - phraseStartTime);
        phraseStartTime = Date.now();
        typed = "";
        if (i < 5){
            counter.innerText = "Phrase " + (i+1) + " out of 20. This is a test phrase."
        } else {
            counter.innerText = "Phrase " + (i+1) + " out of 20. This is a recorded phrase."
        }
    }
    if (i === 20){
        phraseHolder.innerText = "Testing complete. Thank you for participating!"
        counter.innerText = "No more phrases"
        export_csv();
    }
}


// set up initial variables and assign the core typing function to the keyboard
document.onreadystatechange = function () {
    if (document.readyState === "interactive") {
        phraseHolder = document.getElementById("phrase");
        phraseHolder.innerText = "type: " + phrases[0]
        phraseInput = document.getElementById("phraseInput");
        counter = document.getElementById("counter");
        phraseInput.addEventListener("keyup", typing);
        log = [[]];
        finalPhrases = [];
        phraseStartTime = Date.now();
        times = [];
        typed = "";
    }
}