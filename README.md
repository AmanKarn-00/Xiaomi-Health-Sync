# XiaomiHealthSync

Part of **Project Proton** — built for Eco-thon 26.

XiaomiHealthSync is an Android application that bridges Xiaomi wearable health data to Firebase. It reads health metrics from Health Connect (synced from Mi Fitness) and uploads them to the cloud for persistent storage and analysis.

---


## Features

- Reads health data from Android Health Connect API
- Automatic sync to Firebase Firestore
- Supports metrics tracked by Xiaomi wearables
- Lightweight and runs in the background

---

## Tech Stack

- **React Native** — cross-platform Android app
- **Health Connect API** — Android health data platform
- **Firebase Firestore** — cloud data storage
- **Mi Fitness** — Xiaomi wearable data bridge

---

## Prerequisites

- Android 14+ (Health Connect requires Android 14 for full support)
- Xiaomi wearable paired with Mi Fitness
- Mi Fitness app installed and synced
- Health Connect app installed
- Firebase project set up

---

## Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/XiaomiHealthSync.git
cd XiaomiHealthSync
```

### 2. Install dependencies
```bash
npm install
```

### 3. Add Firebase config
Create a `.env` file in the root directory:


### 4. Run the app
```bash
npx expo start
```

---

## Project Proton

XiaomiHealthSync is a component of **Project Proton**, developed for **Eco-thon 26** — an initiative focused on building sustainable, data-driven health and environmental monitoring solutions.

---

## License

MIT