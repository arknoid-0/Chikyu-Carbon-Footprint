# 🌍 Chikyu — Your Personal Carbon Footprint Companion

> *Chikyu (地球) means "Earth" in Japanese.*

Chikyu is a gamified carbon footprint tracker built around an adorable animated Earth character. Complete eco-friendly daily tasks, earn EXP, dress up Chikyu, and chat with her — all while actually building better habits for the planet.

---

## ✨ Features

### 🎭 Meet Chikyu
A hand-crafted SVG Earth character with big sparkly eyes, rosy cheeks, and expressive animations. Her face changes based on her mood — sparkling stars when she's happy, teardrops when she's sad. She floats, blinks, and bounces every time you do something good.

### 🗝️ Onboarding Quiz
Chikyu starts by asking you 5 questions about your lifestyle:
- How you commute
- Your diet
- How often you fly
- How you power your home
- Your shopping habits

Your answers set her starting mood and personalise which tasks show up first.

### ✅ Daily Tasks
18 tasks across 4 categories, prioritised to your weak areas:

| Category | Examples |
|---|---|
| 🚌 Transport | Ride public transit, bike to a destination, carpool |
| 🥗 Food | Eat plant-based, cook from scratch, use up leftovers |
| ⚡ Energy | Unplug idle electronics, take a 5-min shower, air-dry laundry |
| 🛍️ Shopping | Buy secondhand, repair instead of replace, refuse plastic |

Tasks reset every day. Completing one gives EXP, boosts Chikyu's mood, and triggers confetti.

### 📊 EXP & Mood System
- **Mood bar** — rises as you complete tasks, reflected in Chikyu's face
- **EXP bar** — fills as you earn points; spend EXP in the shop

### 🛒 Chikyu's Wardrobe
Buy wearable items for Chikyu using your EXP:

| Item | Cost |
|---|---|
| 🎉 Party Hat | 60 EXP |
| 🕶️ Sunglasses | 80 EXP |
| 🌈 Rainbow Scarf | 90 EXP |
| 🌸 Flower Crown | 100 EXP |
| 🎩 Top Hat | 120 EXP |
| 😇 Angel Halo | 200 EXP |

Items appear live on Chikyu's SVG the moment you equip them.

### 💬 Chat with Chikyu
Talk to Chikyu powered by Claude (Haiku). Her personality and tone shift with her mood — bubbly and celebratory when happy, gently worried when she needs more help.

### 🌅 Time-Based Themes
The whole app adapts to your local time of day:

| Time | Theme |
|---|---|
| 5 – 8 AM | Dawn — warm pinks and oranges |
| 8 AM – 12 PM | Morning — light sky blue with a yellow sun |
| 12 – 5 PM | Afternoon — bright clear blue |
| 5 – 8 PM | Sunset — orange and purple gradients |
| 8 PM – 5 AM | Night — deep blue with animated twinkling stars |

---

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- An [Anthropic API key](https://console.anthropic.com/)

### Installation

```bash
# 1. Clone or navigate to the project folder
cd Chikyu

# 2. Install dependencies
pip3 install -r requirements.txt

# 3. Set your API key
export ANTHROPIC_API_KEY=your_key_here

# 4. Run the app
python3 app.py
```

Then open **http://localhost:5050** in your browser.

### Using a `.env` file (optional)
Create a `.env` file in the project root:
```
ANTHROPIC_API_KEY=your_key_here
```
The app will load it automatically.

---

## 📁 Project Structure

```
Chikyu/
├── app.py                  # Flask server + Claude chat endpoint
├── requirements.txt        # Python dependencies
├── templates/
│   └── index.html          # Single-page app shell
└── static/
    ├── css/
    │   └── style.css       # All styles, animations, and themes
    └── js/
        └── app.js          # Game logic, SVG rendering, quiz, shop, chat
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python / Flask |
| AI Chat | Anthropic Claude Haiku |
| Frontend | Vanilla JS + CSS (no framework) |
| Character | Inline SVG, CSS animations |
| Storage | `localStorage` (no database needed) |

---

## 🎨 Design

- **Fonts:** Fredoka One (headings) + Nunito (body) via Google Fonts
- **Palette:** Mint green, light pink, lavender, and peach — soft and friendly
- **Aesthetic:** Rounded cards with glassmorphism blur, floating animations, pastel gradients

---

## 📦 Dependencies

```
flask==3.0.3
anthropic==0.40.0
python-dotenv==1.0.1
```

---

## 💡 Tips

- Your progress (EXP, purchased items, completed tasks) is saved automatically in your browser's `localStorage`
- Tasks reset at midnight each day — come back daily to keep Chikyu happy
- The more tasks you complete, the more Chikyu's expression changes
- Chat is context-aware — Chikyu knows your EXP and current mood when she responds

---

*Made with 💚 for the planet.*
