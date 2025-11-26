
# 📝 Guidelines.md

## ✅ PROJECT SETUP
- Use `Vite` or `Create React App` with **TypeScript**
- All components should be placed in the `src/components` folder
- Use `npm` or `yarn` consistently throughout the project

## 🧱 FOLDER STRUCTURE
- `Components` – For Reusable UI Blocks
- `Pages` – For Full-Screen Views or Routes
- `Assets` – For Images, Icons, Fonts
- `Hooks` – For Custom React Hooks
- `Services` – For API Calls
- `Utils` – For Helper Functions
- `Types` – For TypeScript Interfaces and Types

## 🎨 STYLING RULES
- Use `Tailwind CSS` or `CSS Modules`
- Keep all component styles scoped (avoid global styles)
- Use consistent spacing, padding, and margin

## ⚛ COMPONENT RULES
- File Names Should Be In `PascalCase` (e.g., `UserCard.tsx`)
- Props Must Be Typed With TypeScript
- Keep Components Small And Reusable
- Avoid Inline Styling Where Possible

## 🔄 STATE MANAGEMENT
- Use `useState`, `useEffect` for Local State
- Use `Context API` or `Zustand` for Global State (If Needed)

## 🔗 API CALLS
- All API Logic Should Be In The `services/` Folder
- Use `async/await` For All Fetch Calls
- Handle Errors Gracefully And Show UI Feedback

## 🚦 NAMING CONVENTIONS
- `PascalCase` For Components And Files
- `camelCase` For Variables, Functions, Props
- Avoid Abbreviations That Aren’t Obvious

## 🧪 TESTING (OPTIONAL)
- Use `Jest` + `React Testing Library` For Unit Tests
- Keep Tests Next To Their Components (e.g., `Button.test.tsx`)

## 🚀 DEPLOYMENT
- Deploy With `Vercel`, `Netlify`, Or `GitHub Pages`
- Ensure The App Is Fully Responsive Before Deployment

## 📦 GIT & VERSION CONTROL
- Use Clear Commit Messages: `feat:`, `fix:`, `refactor:`
- Push Code Regularly To A Remote Repo (GitHub Recommended)
- Use Branching: `main`, `feature/`, `bugfix/`, etc.