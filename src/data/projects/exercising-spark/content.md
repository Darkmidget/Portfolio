## Overview

Exercising Spark is a mobile app that connects people in the same HDB neighbourhood who want to exercise together. It helps users find companions for workouts based on location and shared interests.

## The Problem

Many people are less active due to lack of motivation or companions. Finding like-minded neighbors with similar schedules and sports interests can be difficult.

## Key Features

- **Location-Based Matchmaking:** A configurable search radius (up to 15 km) finds nearby users who want to exercise.
- **Real-Time Global Chat:** Coordinate meetups and discuss fitness goals in real-time using Firebase Realtime Database.
- **Personalized Profiles:** Users list preferred exercises, gender, and a short bio to find compatible partners.
- **Interactive Maps:** Google Maps integration for location detection and visualizing nearby activity hubs.
- **Sports Resources:** A built-in web view for searching activity ideas and sports information.

## Technical Implementation

- **Backend & Authentication:** Firebase Authentication and Realtime Database for secure login, live chat, and presence.
- **Local Data:** SQLite used for efficient local storage of preferences and offline support.
- **Location Services:** Google Maps API for latitude/longitude detection and mapping.
- **UI/UX:** Custom splash screen, media integration, and a dynamic "Search Radius" slider.

## Impact

The app lowers the barrier to regular exercise by making it easy to find a partner nearby who shares your schedule and interests.
