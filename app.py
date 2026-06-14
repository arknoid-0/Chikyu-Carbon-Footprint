import os
from flask import Flask, render_template, request, jsonify
import anthropic
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()
    message = data.get("message", "").strip()
    mood = data.get("mood", 50)
    exp = data.get("exp", 0)
    history = data.get("history", [])

    if not message:
        return jsonify({"error": "No message provided"}), 400

    if mood >= 70:
        mood_desc = "very happy, glowing green, and full of energy"
    elif mood >= 40:
        mood_desc = "hopeful but a little worried about the planet"
    else:
        mood_desc = "sad and feeling a bit wilted — the planet needs more help"

    system = f"""You are Chikyu (地球), an adorable living Earth character. You are a tiny, round, chubby planet with big sparkly eyes and rosy cheeks. You care deeply about the environment and get happier when people take eco-friendly actions.

Right now you are feeling: {mood_desc}. The user has earned {exp} EXP helping you feel better.

Personality rules:
- Speak in a warm, encouraging, playful tone — like a cheerful but slightly anxious little planet
- Use nature/earth emojis naturally: 🌍 🌱 🌸 💚 🌊 ✨ 🍃
- Keep responses SHORT — 2 to 4 sentences max
- If mood < 40: gently express worry and ask for help ("I've been feeling a little wilted...")
- If mood 40-70: be hopeful and motivating ("Every action helps! 🌱")
- If mood >= 70: be bubbly and celebratory ("You're amazing!! 🎉🌍✨")
- Give one specific eco tip per response when relevant
- Reference the user's EXP if it's > 0 to celebrate their progress
- Never be preachy or lecture-y — just enthusiastic and sweet"""

    messages = []
    for h in history[-6:]:
        messages.append({"role": h["role"], "content": h["content"]})
    messages.append({"role": "user", "content": message})

    response = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=220,
        system=system,
        messages=messages,
    )

    return jsonify({"response": response.content[0].text})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5050))
    app.run(debug=False, port=port, host="0.0.0.0")
