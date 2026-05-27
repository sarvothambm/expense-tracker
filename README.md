# Antigravity Expense Tracker

A responsive, full-stack personal finance application designed to track daily transactions and visualize spending habits. Built with a modern JavaScript architecture, this tool features secure session management, real-time data visualization, and persistent cloud storage.

## 🚀 Live Demo
**[Link to your Vercel site will go here]**

## 💻 Tech Stack

* **Framework:** [Next.js](https://nextjs.org/) (App Router)
* **Database:** [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
* **Authentication:** [NextAuth.js](https://next-auth.js.org/) (Credentials Provider)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Data Visualization:** [Recharts](https://recharts.org/)

## ✨ Key Features

* **Secure Authentication:** Encrypted user sessions managing isolated, user-specific database queries.
* **Dynamic Dashboard:** Real-time calculation of total income, expenses, and current balance using custom MongoDB aggregation pipelines.
* **Categorized Ledger:** Ability to tag transactions by custom categories for accurate tracking.
* **Responsive UI:** Fully optimized mobile and desktop experiences using Tailwind CSS utility classes, featuring persistent chart rendering.

## 🛠️ Local Development Setup

To run this project locally on your machine:

1. **Clone the repository:**
```bash
   git clone <your-github-repo-url>
   cd expense-tracker
```

2. **Install dependencies:**
```bash
npm install
```

3. **Environment Variables:**
Create a `.env.local` file in the root directory and add the following keys:

```
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_SECRET=your_generated_random_secret_string
NEXTAUTH_URL=http://localhost:3000
```

4. **Run the development server:**
```bash
npm run dev
```