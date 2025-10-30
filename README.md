# Hexa AI Monorepo

This monorepo contains two main packages:

1. `@hexa-ai/mobile` - React Native mobile application built with Expo
2. `@hexa-ai/backend` - Express.js backend server

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Yarn (v4.3.1)
- Expo CLI (for mobile development)

### Installation

```bash
# Install dependencies
yarn install

# You need to build mobile app first to start using it
cd packages/mobile && yarn && yarn ios || yarn android

# Start all packages
yarn start

# Start mobile app
yarn workspace @hexa-ai/mobile dev

# Start backend server
yarn workspace @hexa-ai/backend dev
```

## Project Structure

```
hexa-ai/
├── packages/
│   ├── mobile/          # React Native mobile app
│   └── backend/         # Express.js backend
├── package.json         # Root package.json
└── turbo.json          # Turborepo configuration
```

## Development

- `yarn dev` - Start all packages in development mode
- `yarn lint` - Run linting for all packages

## Mobile App

The mobile app is built with:
- React Native
- Expo
- TypeScript
- NativeWind (Tailwind CSS)
- Expo Router

## Backend

The backend is built with:
- Express.js
- TypeScript
- ESLint
- Prettier
