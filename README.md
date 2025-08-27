# ImageGuard - Next.js Image Fingerprint Platform

A modern Next.js application for secure image fingerprinting with full API integration to the FastAPI backend.

## 🚀 Features

- **Modern UI/UX** - Built with Next.js 15, TypeScript, and Tailwind CSS
- **Full API Integration** - Complete integration with FastAPI backend
- **Real-time Upload & Fingerprinting** - Generate unique hashes for images
- **Platform Verification** - Verify images even after social media compression
- **Interactive Gallery** - View and manage fingerprinted images
- **Live Statistics** - Real-time tracking of platform usage
- **Responsive Design** - Works seamlessly on all devices
- **Beautiful Animations** - Framer Motion powered animations

## 🛠️ Tech Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **React Icons** - Icon components
- **Axios** - HTTP client
- **React Dropzone** - File upload handling

## 📦 Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```

3. **Start the FastAPI backend:**
   ```bash
   cd ../image-fingerprint-app
   python run.py
   ```

4. **Start the Next.js development server:**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:3000`

## 🏗️ Project Structure

```
image-fingerprint-nextjs/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Landing page
│   ├── demo/
│   │   └── page.tsx        # Interactive demo page
│   └── globals.css         # Global styles
├── components/
│   ├── Navigation.tsx      # Main navigation
│   ├── HeroSection.tsx     # Landing hero
│   ├── FeaturesSection.tsx # Features showcase
│   ├── PricingSection.tsx  # Pricing plans
│   ├── Footer.tsx          # Site footer
│   ├── Toast.tsx           # Toast notifications
│   └── demo/
│       ├── UploadSection.tsx   # Image upload
│       ├── VerifySection.tsx   # Image verification
│       ├── GallerySection.tsx  # Image gallery
│       └── StatsBar.tsx        # Statistics display
├── lib/
│   └── api.ts              # API client
└── types/
    └── index.ts            # TypeScript types
```

## 🎨 Key Components

### Landing Page (`/`)
- Hero section with animated preview
- Feature highlights
- How it works section
- Pricing plans
- Call-to-action

### Demo Page (`/demo`)
- **Upload Tab**: Drag-and-drop image upload with watermarking
- **Verify Tab**: Image authenticity verification
- **Gallery Tab**: View all fingerprinted images
- **Stats Bar**: Real-time platform statistics

## 🔌 API Endpoints

The app connects to these FastAPI endpoints:

- `POST /api/upload` - Upload and fingerprint images
- `POST /api/verify` - Verify image authenticity
- `GET /api/fingerprints` - Get all fingerprints
- `DELETE /api/fingerprint/{id}` - Delete fingerprint

## 🎯 Features in Detail

### Image Upload
- Drag and drop interface
- File validation (10MB max)
- Optional watermarking
- Real-time preview
- Hash display (perceptual, average, wavelet)

### Image Verification
- Platform signature detection
- Similarity percentage calculation
- Modification detection
- Original ID recovery
- Confidence scoring

### Gallery Management
- Grid view with previews
- Metadata display
- Delete functionality
- Watermark status

## 🚀 Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🔧 Configuration

### Tailwind Configuration
Custom animations and colors are defined in:
- `app/globals.css` - Custom utility classes
- `tailwind.config.js` - Extended theme

### API Configuration
Update the API URL in `.env.local`:
```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
```

## 📱 Responsive Design

The app is fully responsive with:
- Mobile-first approach
- Adaptive layouts
- Touch-friendly interfaces
- Optimized performance

## 🎨 Design System

### Colors
- Primary: Indigo (#6366f1)
- Secondary: Purple (#8b5cf6)
- Accent: Pink (#ec4899)
- Success: Green (#10b981)
- Warning: Yellow (#f59e0b)
- Danger: Red (#ef4444)

### Components
- Glass morphism effects
- Gradient backgrounds
- Neon borders
- Smooth animations

## 🔗 Related Projects

- **FastAPI Backend**: `image-fingerprint-app/`
- **Static Landing**: `fingerprint-landing/`

## 📄 License

MIT License - feel free to use in your projects!

---

Built with ❤️ using Next.js, TypeScript, and Tailwind CSS