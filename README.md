# Greenscreen Kiosk

A kiosk for a green screen photo booth. It takes customers through their order one question at a time, from the number of photos to the receipt.

[![The first step at the kiosk asks one question: How many photos would you like? A row of dots at the bottom shows the ten steps of an order.](docs/kiosk.jpg)](https://lennypaz.github.io/GreenscreenKiosk/)

**[Try it in your browser](https://lennypaz.github.io/GreenscreenKiosk/)**

An old kiosk asked for pictures, prints, emails and payment on one screen. For a class in user experience design in fall 2025, I led the redesign and built this demo.

The page above is a public demo. Its server isn’t running there:

- Nothing is charged or sent. The payment is pretend.
- The ID photo is a drawing. You can use your own camera if you want to.
- “Your own idea, made by AI” shows how a background from the customer’s own idea would work. No AI is connected. The demo has a picture for each of six ideas, made with AI ahead of time.

## What you can do

- Place a pretend order from start to receipt.
- Go through one question per screen. A row of dots shows how far you are, and the price updates as you go.
- Pick one of 28 backgrounds, or type an idea of your own.
- Don’t touch it for 90 seconds. The kiosk asks if you’re still there and then clears the order.
- Open the [operator dashboard](https://lennypaz.github.io/GreenscreenKiosk/operator/). In the demo it shows made-up orders.

## How it’s built

- The kiosk is plain HTML, CSS and JavaScript without a build step: `index.html`, `src/kiosk.js` and `src/style.css`. `src/mock-data.js` has the sample settings for the demo.
- `operator/` has the dashboard and the settings page for the person who runs the booth.
- `server/` has the server: Node.js with Express, and an SQLite database (sql.js) that it creates in `data/transactions.db`.
- With an OpenAI key, the server can ask OpenAI’s image model for a background. I haven’t tried that part with a real key.

## How to run it

The demo needs nothing. Clone the repository and open `index.html` in a browser.

```bash
git clone https://github.com/LennyPaz/GreenscreenKiosk.git
```

With the server, orders are saved and show up in the operator dashboard. You need [Node.js](https://nodejs.org/).

```bash
cd GreenscreenKiosk
npm install
npm start
```

- Kiosk: http://localhost:5000
- Operator dashboard: http://localhost:5000/operator

This is a class prototype. It doesn’t send emails, take payments or print photos. The PIN of the dashboard is checked in the browser only, so it doesn’t protect real customer data.

This project on LennyPaz.com: [Photo booth kiosk](https://LennyPaz.com/work/#kiosk)
