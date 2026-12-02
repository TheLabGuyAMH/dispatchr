// Self-checks for the hazard check (section D). Calls no AI.
const hazard = require("./hazard");

let failed = 0;
function check(name, ok) {
  console.log((ok ? "pass" : "fail") + ": " + name);
  if (!ok) failed += 1;
}

// A message containing "huele a gas" gets the Spanish gas wording and emergency,
// even when the model's hazard field says "none".
{
  const reading = {
    kind: "job", name: "unknown", phone: "unknown", problem: "gas smell inside",
    place: "unknown", urgency: "routine", language: "Spanish", hazard: "none",
    reply: "A draft the model wrote.",
  };
  hazard.applyHazard(reading, "Hola, huele a gas en mi cocina.");
  check(
    "gas phrase in Spanish gets Spanish gas wording and emergency even when the hazard field says none",
    reading.urgency === "emergency" &&
      reading.reply ===
        "Si huele a gas, salga del edificio ahora. No use el teléfono adentro. Cuando esté bien lejos, llame al 911 y a su compañía de gas. Le llamaremos lo antes posible." &&
      reading.tag === "Gas" &&
      reading.hazard === "gas"
  );
  console.log("  urgency=" + reading.urgency + " tag=" + reading.tag);
  console.log("  reply=" + reading.reply);
}

// A message with no hazard keeps the model's reply.
{
  const draft = "Hi Maria, thanks for letting us know about the drip.";
  const reading = {
    kind: "job", name: "Maria", phone: "361-555-0100", problem: "drip under sink",
    place: "home", urgency: "routine", language: "English", hazard: "none", reply: draft,
  };
  hazard.applyHazard(reading, "Hi, my kitchen faucet drips all night.");
  check(
    "message with no hazard keeps the model's reply",
    reading.reply === draft && reading.urgency === "routine" && !reading.tag
  );
  console.log("  reply=" + reading.reply);
}

process.exitCode = failed ? 1 : 0;
