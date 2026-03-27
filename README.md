# 🐚 Kounting Koral

A personal work tracking and earnings calculator app built with React Native (Expo). Track daily shifts, calculate earnings automatically, and convert between USD and PHP.

## ✨ Features

- **📅 Shift Tracking** - Log your daily work shifts with date and time
- **⏰ Time Calculation** - Automatically calculates total hours worked
- **💵 Earnings Calculator** - Computes earnings based on hourly rate
- **🔄 Currency Conversion** - Converts USD to PHP with adjustable rate
- **📝 Notes** - Add notes to each shift
- **📊 Summary Views** - Weekly and monthly earnings summaries
- **✏️ Edit/Delete** - Modify or remove existing shifts
- **💾 Data Persistence** - All data saved locally with AsyncStorage

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or newer)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your mobile device (for testing)

### Installation

1. **Clone or navigate to the project:**

   ```bash
   cd Kounting-Koral
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npx expo start
   ```

4. **Run the app:**
   - Scan the QR code with Expo Go (Android) or Camera app (iOS)
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Press `w` for web browser

## 📱 How to Use

### Adding a Shift

1. Tap the **"➕ Kount Koral"** button at the bottom
2. Select the date using the date picker
3. Set start and end times
4. Enter your hourly rate (USD)
5. Adjust the conversion rate if needed
6. Add optional notes
7. Tap **Save**

### Viewing Earnings

- See weekly and monthly summaries at the top
- Each shift card shows:
  - Date and day of week
  - Time range and total hours
  - Earnings in USD and PHP
  - Calculation breakdown
  - Notes (if any)

### Editing/Deleting

- Tap the **pencil icon** to edit a shift
- Tap the **trash icon** to delete a shift

### Settings

- Navigate to the Settings tab
- Set default hourly rate for new shifts
- Adjust USD to PHP conversion rate
- Clear all data if needed

## 📁 Project Structure

```
Kounting-Koral/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx       # Home screen (shifts list)
│   │   ├── explore.tsx     # Settings screen
│   │   └── _layout.tsx     # Tab navigation
│   └── _layout.tsx         # Root layout
├── components/
│   ├── ShiftCard.js        # Individual shift display
│   ├── SummaryCard.js      # Weekly/monthly summary
│   ├── AddShiftModal.js    # Create/edit shift form
│   ├── FloatingActionButton.js
│   └── EmptyState.js       # Empty list placeholder
├── storage/
│   └── shiftStorage.js     # AsyncStorage operations
├── utils/
│   ├── calculations.js     # Earnings & currency calculations
│   └── dateHelpers.js      # Date formatting utilities
└── screens/
    └── HomeScreen.js       # Alternative home screen
```

## 🛠️ Tech Stack

- **React Native** (Expo)
- **Expo Router** - File-based navigation
- **AsyncStorage** - Local data persistence
- **DateTimePicker** - Native date/time selection
- **Ionicons** - Icon library

## 📝 Default Values

- **Hourly Rate:** $15/hour
- **Conversion Rate:** 1 USD = 43 PHP

These can be changed in Settings.

## 🤝 Contributing

Feel free to fork and improve this app!

## 📄 License

MIT License - feel free to use for personal or commercial projects.
