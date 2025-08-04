// THIS CODE IS MY OWN WORK, IT WAS WRITTEN WITHOUT CONSULTING CODE WRITTEN BY OTHER STUDENTS OR COPIED FROM ONLINE RESOURCES.
// Zia Dawood
// phrases from https://github.com/DrustZ/TextTestPP/blob/master/phrases.txt
phrases = [
    "my watch fell in the water",
    "prevailing wind from the east",
    "never too rich and never too thin",
    "breathing is difficult",
    "i can see the rings on Saturn",
    "physics and chemistry are hard",
    "my bank account is overdrawn",
    "elections bring out the best",
    "we are having spaghetti",
    "time to go shopping",
    "a problem with the engine",
    "elephants are afraid of mice",
    "my favorite place to visit",
    "the force is with you",
    "my favorite subject is psychology",
    "circumstances are unacceptable",
    "watch out for low flying objects",
    "if at first you do not succeed",
    "please provide your date of birth",
    "we run the risk of failure"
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
        csvString += "qwerty, " + j + ", "  + phrases[j] + ", " + phrases[j].length + ", " + finalPhrases[j] + ", " + finalPhrases[j].length + ", " + correctedErrors[j] + ", " + distance( finalPhrases[j], phrases[j] ) + ", " + times[j] + ", " + log[j].join(" ") + "\n";
    }
    window.open(encodeURI(csvString));
}

function typing(e){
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
    }
}