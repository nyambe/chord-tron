# Chord-Tron

**Revolutionary Chord-Melody Study System for Guitar**

Chord-Tron transforms complex jazz harmony into a simple, intuitive system based on diminished scales and the "note//skip note" principle. Instead of memorizing hundreds of chord shapes, learn one universal pattern that works in every key.

## 🎯 What Makes Chord-Tron Different

- **One Pattern, Infinite Possibilities**: The note//skip note method generates every chord from the same simple rule
- **Chord-Melody Integration**: Melody and harmony taught as a unified concept, not separate elements  
- **Progressive Learning**: 6 elevator levels from beginner to professional
- **Guitar-Optimized**: Designed specifically for fretboard patterns and fingerings
- **Visual Learning**: Interval notation shows harmonic function, not just note names

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000
```

## 📚 Core Concepts

### The Note//Skip Note Principle
Every chord is simply **every other note** from a diminished scale:
```
C Major 6 Diminished: C-D-E-F-G-Ab-A-B
Starting at C: C-E-G-A    (Primary chord)
Starting at E: E-G-A-C    (Same chord, melody on top)
```

### Interval Notation
Universal harmonic language that works in any key:
- **R-3-5-b7** = Dominant 7th (whether C7, F7, Bb7, etc.)
- **R-m3-5-b7** = Minor 7th  
- **R-3-5-6** = Major 6th

### The Elevator System
Progressive complexity in 6 levels:
0. **Single Notes** - Melody awareness
1. **Thirds** - Two-note harmony  
2. **Triads** - Three-note chords
3. **Shell Chords** - Essential voicings
4. **Octave** - Triads with bass
5. **Drop 2** - Advanced jazz voicings

## 🎸 Two Study Modes

### Elevator Mode
- Focus on individual chord positions
- Analyze harmonic content  
- Perfect technique on specific voicings
- Ideal for building foundation

### Scale View Mode
- See complete harmonic landscape
- Study all 8 chord positions simultaneously
- Understand scale-wide patterns
- Perfect for advanced study

## 🛠 Technology Stack

- **Nuxt 4** - Full-stack Vue framework
- **TypeScript** - Type-safe development  
- **Nuxt UI 3** - Component library
- **SVG Graphics** - Custom chord diagrams
- **API-First Architecture** - Scalable music theory engine

## 📖 Documentation

- [**System Overview**](docs/system-overview.md) - Complete explanation of the Chord-Tron method
- [**Technical Architecture**](docs/technical-considerations.md) - Implementation details
- [**Development Guide**](CLAUDE.md) - Setup and contribution guidelines

## 🎵 Educational Philosophy

Traditional jazz education teaches chords and melody separately, creating a barrier to musical expression. Chord-Tron integrates them from day one:

- **Melody drives harmony** - The top note determines chord choice
- **Natural voice leading** - Smooth connections happen automatically  
- **Universal patterns** - One system works everywhere
- **Musical thinking** - Understanding replaces memorization

## 🎯 Who Is This For?

### Students
- Guitarists wanting to learn jazz harmony efficiently
- Musicians frustrated with traditional chord theory
- Anyone seeking systematic approach to chord-melody

### Teachers  
- Instructors looking for unified curriculum
- Educators wanting systematic progression  
- Teachers needing visual learning tools

### Developers
- Musicians building music education tools
- Developers interested in music theory algorithms
- Contributors to open-source music education

## 🚧 Development

```bash
# Development commands
npm run dev          # Start dev server
npm run build        # Build for production  
npm run generate     # Generate static site
npm run preview      # Preview production build

# Type checking
npm run typecheck    # Verify TypeScript

# Linting  
npm run lint         # Check code style
```

## 📁 Project Structure

```
chord-tron/
├── app/                    # Nuxt 4 application code
│   ├── components/         # Vue components
│   ├── pages/             # Route definitions
│   ├── server/            # API endpoints
│   ├── types/             # TypeScript definitions
│   └── utils/             # Core music theory
├── docs/                  # Documentation
├── public/                # Static assets
└── nuxt.config.ts         # Configuration
```

## 🤝 Contributing

We welcome contributions! See our [development guide](CLAUDE.md) for:
- Code architecture principles
- Music theory implementation details  
- Component development patterns
- API design guidelines

## 📄 License

This project is open source. See [LICENSE](LICENSE) for details.

## 🎼 The Vision

Chord-Tron aims to revolutionize guitar education by making sophisticated harmony accessible to everyone. By building on natural musical patterns rather than abstract theory, we create a direct path from beginner to professional-level chord-melody playing.

**Experience the difference: Learn one pattern, master all harmony.**

---

*Built with ❤️ for the guitar community*