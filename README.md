# Centsibly
Make every cent count with Centsibly - a modern, easy-to-use budgeting app! Whether you're tracking daily expenses, setting financial goals, or planning for the future, Centsibly provides a user-friendly interface and robust features to help you manage your finances.

<br>

## Features
- Establish a monthly budget and set goals for each expense category
- Track monthly expenses to monitor spending within each budget category
- Generate monthly income and expense reports to see how your money is being used

<br>

## Running Locally
Follow these instructions to set up Centsibly on your local machine for development and testing.

### Prerequisites
Make sure you have the following installed on your machine:
- Node.js (22.22.3+, 24.15+ or 26+)
- Angular CLI (version 15 or higher)
- Git
- pnpm

<br>

### Installation
1. Clone the repository
```
git clone https://github.com/hitro11/centsibly.git
cd centsibly
```

2. Install dependencies
```
pnpm install
```

4. Start the application
```
turbo run dev
```

6. Open a web browser and navigate to http://localhost:4200

<br>

### Checks
CI runs these on every pull request to `main`:
```
pnpm lint
pnpm build
pnpm test
```
The tests run once in headless Chrome. If Chrome isn't found, set `CHROME_BIN` to its path.
