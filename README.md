# Greenscreen Kiosk

A photo booth kiosk that asks one thing at a time.

This was a group project for a user experience class in fall 2025. The old kiosk of a green screen photo booth asked for pictures, prints, emails and payment on one crowded screen. In this version every question has its own screen. Lenny Paz led the project and built the demo.

## Try it

Open https://lennypaz.github.io/GreenscreenKiosk/ on a phone or a computer. An order takes about a minute.

The online version is a demo without a server:

- Nothing is charged or sent. The payment is pretend.
- Names, email addresses and pictures stay in the page's memory. They are gone after the order or when you close the page.
- The ID photo is a drawing. You can use your own camera if you want to, and that picture stays on your device.
- "Your own idea, made by AI" shows how a background from the customer's own idea would work. No AI is connected to the demo. It has a picture for each of six ideas, and OpenAI's image model made those ahead of time.
- If nobody touches the page for 90 seconds, it asks if you are still there and then clears the order.

You can also download the folder and open `index.html`. That is the same demo.

## Run it with the server

With the server, orders are saved and show up in the operator dashboard. You need [Node.js](https://nodejs.org/).

```bash
npm install
npm start
```

- Kiosk: http://localhost:5000
- Operator dashboard: http://localhost:5000/operator

The server creates its database in `data/transactions.db` when it starts for the first time.

This is a class prototype. It doesn't send emails, take payments or print photos. The PIN of the dashboard is checked in the browser only, so it doesn't protect real customer data.

### Backgrounds made by AI

Start the server with an OpenAI key and switch on "Enable AI Custom Backgrounds" on the settings page:

```bash
OPENAI_API_KEY=your-key npm start
```

OpenAI charges for every picture. This part hasn't been tried with a real key yet.

## The operator dashboard

The dashboard lists the orders and shows the next open step of each one: payment, photo, emails, prints, pickup. On the settings page the operator changes prices, payment methods and backgrounds.

Without the server the dashboard opens with made-up orders. Orders from the online kiosk don't show up there.

## Files

```
index.html                       The page of the kiosk
src/kiosk.js                     All steps of an order
src/mock-data.js                 Sample settings for the demo
src/style.css                    The look, for kiosk screens, laptops, tablets and phones
public/backgrounds/              The 28 background photos
public/backgrounds/small/        Small versions for the list
public/backgrounds/ai/           The six pictures the demo has instead of an AI
public/order-status.html         Example of a status page, the QR code on the receipt opens it
public/config.txt                Settings the server reads when it starts for the first time
operator/                        Dashboard and settings page
server/                          Server and database (Node.js, Express, SQLite)
```

The kiosk is plain HTML, CSS and JavaScript without a build step.
