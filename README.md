<<<<<<< HEAD
# Project-250

## Overview

**Project-250** is an AI-powered travel assistant that enhances trip planning and post-trip experiences. It offers personalized itinerary generation, expense tracking, real-time translations, and more.

## Features

### 🗺️ Itinerary Generation

- Creates personalized travel plans including transport, accommodation, meal recommendations, and cost breakdowns.

### 📍 Integrated Map

- Displays key tourist locations, directions, and filters for activities, restaurants, and services.

### ⛅ Weather Forecasts

- Provides a 7-day forecast, severe weather alerts, and packing suggestions.

### 📸 Photo Uploads

- Allows users to upload, organize, and securely store travel photos with captions.

### 📝 Blog Generation

- AI-powered tool creates travel blogs using photos, captions, and trip highlights with customization options.

### 💬 Messaging Integration

- Enables chat with travelers, group trip planning, and integration with Messenger/WhatsApp.

### 📲 Social Media Sharing

- Directly shares travel experiences on Facebook, Instagram, Twitter, and more.

### 🌍 Language Translator

- Real-time text and voice translation for easy communication in foreign countries.

### 💰 Expense Tracker

- Automatically logs travel expenses, categorizes spending, and provides budget insights.

### 🚑 Emergency Assistance

- Quick access to local emergency contacts, embassies, and medical services.

### 🎭 Local Event Finder

- Recommends festivals, concerts, and cultural events based on travel dates.

## Setup Guide

### Prerequisites

- Node.js (v16 or higher)
- MongoDB
- Gmail account (for email notifications)
- Cloudinary account (for image uploads)

### Installation Steps

1. **Clone the Repository**

   ```bash
   git clone https://github.com/yourusername/Project-250.git
   cd Project-250
   ```

2. **Setup Backend**

   ```bash
   cd backend
   npm install

   # Create .env file with these variables:
   PORT=5000
   MONGODB_URI=your_mongodb_uri
   JWT_SECRET=your_jwt_secret
   GMAIL_USER=your_gmail
   GMAIL_PASS=your_gmail_app_password
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret
   ```

3. **Setup Frontend**

   ```bash
   cd ../frontend
   npm install

   # Create .env file with:
   VITE_API_URL=http://localhost:5000
   ```

4. **Start Development Servers**

   ```bash
   # Terminal 1 - Start Backend
   cd backend
   npm run dev

   # Terminal 2 - Start Frontend
   cd frontend
   npm run dev
   ```

5. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000
   - API Documentation: http://localhost:5000/api-docs

### Environment Setup Details

#### MongoDB Setup

1. Create a MongoDB Atlas account or use local MongoDB
2. Create a new cluster and get your connection URI
3. Replace MONGODB_URI in backend/.env with your URI

#### Gmail Setup

1. Enable 2-factor authentication in your Gmail account
2. Generate an App Password
3. Use these credentials in GMAIL_USER and GMAIL_PASS

#### Cloudinary Setup

1. Create a Cloudinary account
2. Get your cloud name, API key, and secret from dashboard
3. Add them to your backend/.env file

### Testing

```bash
# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm test
```

## Contributing

We welcome contributions! Feel free to submit issues, feature requests, or pull requests.

## License

This project is licensed under the MIT License.

---

🌍 **Make every journey smarter with Project-250!** 🚀
=======
# pro_250
>>>>>>> db9834483abcc1b7c937c0c0684d572b256c6dac
