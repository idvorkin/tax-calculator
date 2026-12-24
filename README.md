# Stock Tax Calculator

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=flat&logo=vercel)](https://tax-calculator-mu-nine.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?style=flat&logo=github)](https://github.com/idvorkin/tax-calculator)

A React-based web application for calculating federal and state taxes on long-term capital gains from stock sales.

🚀 **Live Demo:** [https://tax-calculator-mu-nine.vercel.app](https://tax-calculator-mu-nine.vercel.app)

## Features

- Calculate federal capital gains tax based on income and filing status
- Calculate Net Investment Income Tax (NIIT) for high earners
- State tax for Washington, California, New York, Texas, Florida, Nevada, Colorado and Massachusetts
- Interactive sliders for adjusting parameters
- Scenario comparison table
- Real-time tax breakdown with effective and marginal rates

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Visit http://localhost:5173 to view the application.

## Testing

```bash
npm test
```

## Build

```bash
npm run build
```

## Deployment

### Deploy to Vercel

#### Option 1: Using Vercel CLI

1. Install Vercel CLI globally (if not already installed):
```bash
npm i -g vercel
```

2. Deploy to production:
```bash
npm run deploy
```

Or deploy a preview:
```bash
npm run deploy:preview
```

#### Option 2: Using Git Integration

1. Push your code to GitHub
2. Import the project on [Vercel](https://vercel.com/new)
3. Vercel will automatically detect the Vite framework
4. Deploy with default settings

The app will be automatically deployed on every push to the main branch.

## Project Structure

```
src/
├── lib/              # Business logic
│   ├── taxCalculations.js
│   └── formatters.js
├── components/       # React components
│   ├── Slider.jsx
│   ├── TaxBreakdown.jsx
│   ├── ScenarioTable.jsx
│   ├── Modal.jsx
│   └── Tooltip.jsx
├── constants/        # Tax rates and configurations
│   └── taxRates.js
├── App.jsx          # Main application component
├── main.jsx         # Application entry point
└── index.css        # Tailwind CSS styles

specs/               # Test files
├── taxCalculations.spec.js
└── setup.js
```

## Tax Calculations

The calculator handles:

- **Federal Capital Gains Tax**: Based on income brackets and filing status (0%, 15%, 20%)
- **Net Investment Income Tax (NIIT)**: 3.8% for high earners
- **State Taxes**: Varies by state. Washington has two rates above a threshold, California and New York tax gains as income, Massachusetts adds a surtax over $1M

The tax year and the official source of each figure are in `src/constants/taxRates.js`. Update them together each year.

## Technologies

- React 18
- Vite
- Tailwind CSS
- Vitest for testing
- Lucide React for icons