# 🎤 TEDxIIMT UNIVERSITY UNIVERSITY – Official Website

This is the animated and elegant official website for **TEDxIIMT UNIVERSITY**, designed to showcase our **Events**, **Speakers**, and **Ideas Worth Spreading**.

Built with modern tools like **React**, **Vite**, **Tailwind CSS**, and **Framer Motion**, the site features smooth animations, minimal design, and a bold red-black aesthetic inspired by TED.

---

## 🧰 Tech Stack

- ⚛️ **React** – Component-based structure
- ⚡ **Vite** – Super fast build tool
- 🎨 **Tailwind CSS** – Utility-first styling
- 🎞️ **Framer Motion** – Elegant and smooth animations

---

## 🚀 Features

- 🧠 **Animated Hero Section** with rotating 'X' in the background  
- 🗣️ **Speakers Section** powered by props  
- 📅 **Events Section** with dummy data integration  
- 📄 **About & Contact** neatly placed in the footer  
- 🎯 Responsive and minimal layout  
- 🌈 Red-black-white aesthetic

---

## 📁 Folder Structure

tedxIIMT UNIVERSITY/
├── public/
│   └── logo-white.png             # Your logo image
├── src/
│   ├── components/
│   │   ├── Header.jsx             # Header with logo and navigation
│   │   ├── Hero.jsx               # Hero section with animation
│   │   ├── Speakers.jsx           # Reusable Speaker card section with props
│   │   ├── Events.jsx             # Events section with dummy props
│   │   ├── Footer.jsx             # About + Contact in the footer
│   ├── App.jsx                    # Main app combining all components
│   ├── main.jsx                   # Vite entry point
├── tailwind.config.js            # Tailwind CSS config
├── postcss.config.js             # PostCSS config
├── index.html                    # HTML entry
├── package.json                  # NPM dependencies
├── README.md                     # Project description
└── vite.config.js                # Vite configuration



---

## ⚙️ Getting Started

### Clone the repo

```bash
git clone https://github.com/vyukk/TedXIIMT UNIVERSITY.git
cd TedXIIMT UNIVERSITY
npm install
npm run dev
📌 TODO
 Add section for library

Add Onboarding section 

 Deploy to GitHub Pages / Vercel / Netlify



## Backend address

Forms, sign-in and portals need the Django backend. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL`.
On GitHub, add `VITE_API_BASE_URL` under Settings > Secrets and variables > Actions > Variables. On Render, add it under Environment.
The backend must also allow the site's address (CORS). Without the setting, `npm run dev` uses `http://localhost:8000`, and a built site sends forms by email and keeps sign-in, registration and stories closed.

## Checks

```bash
npm run lint:site
npm run build
npm run test:site   # needs a running preview and Playwright, see scripts/qa-site.mjs
```

🤝 Contributions
Pull requests are welcome! If you have creative animation ideas or UX enhancements, feel free to contribute.

🔗 Links
GitHub: https://github.com/vyukk/TedXIIMT UNIVERSITY

📬 Contact
For collaborations, reach out via LinkedIn or drop a message in the contact section of the site.


---

Let me know if you want badges (like for Vite, Tailwind, GitHub deploy), or if you're ready to deploy and want help writing the deployment section!
