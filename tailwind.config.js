/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        portal: {
          navy: '#1C2533',
          'navy-deep': '#141b26',
          purple: '#8B5CF6',
          'purple-bright': '#7C3AED',
          'purple-soft': '#F3E8FF',
          'purple-muted': '#E9D5FF',
          'purple-text': '#7C3AED',
          muted: '#6B7280',
          label: '#6B7280',
          title: '#111827',
          subtitle: '#6B7280',
          border: '#E5E7EB',
          surface: '#F3F4F6',
          card: '#FFFFFF',
          inactive: '#E5E7EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        input: '0.75rem',
        card: '1rem',
      },
      spacing: {
        18: '4.5rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 24, 40, 0.04), 0 4px 16px rgba(16, 24, 40, 0.06)',
      },
    },
  },
  plugins: [],
}
