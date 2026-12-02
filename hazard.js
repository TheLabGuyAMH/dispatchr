// Gas and carbon monoxide: the hazard check (section D) and the fixed wording.
// The wording lives here on its own so it can be changed without touching the reader.
const WORDING = {
  gas: {
    English:
      "If you smell gas, leave the building now. Do not use a phone inside. Once you are well away, call 911 and your gas company. We will call you as soon as we can.",
    Spanish:
      "Si huele a gas, salga del edificio ahora. No use el teléfono adentro. Cuando esté bien lejos, llame al 911 y a su compañía de gas. Le llamaremos lo antes posible.",
  },
  "carbon monoxide": {
    English:
      "If your carbon monoxide alarm is sounding, move everyone outside to fresh air now and call 911. Do not go back in until the responders say it is safe. We will call you as soon as we can.",
    Spanish:
      "Si suena su alarma de monóxido de carbono, saque a todos al aire libre ahora y llame al 911. No vuelva a entrar hasta que los servicios de emergencia digan que es seguro. Le llamaremos lo antes posible.",
  },
};

const GAS_PHRASES = [
  "smell gas",
  "smells like gas",
  "gas smell",
  "gas leak",
  "huele a gas",
  "olor a gas",
  "fuga de gas",
];

const CO_PHRASES = ["carbon monoxide", "co alarm", "co detector", "monóxido", "monoxido"];

const TAG = { gas: "Gas", "carbon monoxide": "Carbon monoxide" };

function isSpanish(language) {
  return (language || "").trim().toLowerCase().includes("spanish");
}

// Returns "gas", "carbon monoxide", or null. The model's hazard field wins;
// otherwise the message text is scanned, in any letter case.
function detectHazard(modelHazard, text) {
  if (modelHazard === "gas" || modelHazard === "carbon monoxide") return modelHazard;
  const lower = (text || "").toLowerCase();
  if (GAS_PHRASES.some((p) => lower.includes(p))) return "gas";
  if (CO_PHRASES.some((p) => lower.includes(p))) return "carbon monoxide";
  return null;
}

function fixedReply(hazard, language) {
  return WORDING[hazard][isSpanish(language) ? "Spanish" : "English"];
}

// Applies the hazard check to a reading in place: urgency becomes emergency,
// the reply is replaced with the fixed wording, and the ticket gets its tag.
function applyHazard(reading, messageText) {
  const hazard = detectHazard(reading.hazard, messageText);
  if (!hazard) return false;
  reading.urgency = "emergency";
  reading.hazard = hazard;
  reading.tag = TAG[hazard];
  reading.reply = fixedReply(hazard, reading.language);
  return true;
}

module.exports = { WORDING, TAG, detectHazard, fixedReply, applyHazard };
