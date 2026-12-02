import { tx } from '../i18n/core'

// AI suhbat stsenariylari. id lar api/chat.js dagi SCENARIOS bilan bir xil bo'lishi shart.
export const aiScenarios = [
  { id: 'free', icon: '💬', title: tx("Erkin suhbat"), text: tx("Istalgan mavzuda gaplashing: sevimli mashg'ulot, maktab, kino..."), greeting: "Hi there! I'm your English practice partner. What would you like to talk about today?" },
  { id: 'ielts', icon: '🎯', title: tx("IELTS Speaking imtihoni"), text: tx("Examiner bilan Part 1 → Part 2 → Part 3 mock test"), greeting: "Good afternoon. My name is Alex and I'll be your examiner today. Can you tell me your full name, please?" },
  { id: 'interview', icon: '💼', title: tx("Ish suhbati"), text: tx("Rekruter savollariga javob bering"), greeting: "Hello, thanks for coming in today! To start, could you tell me which job you're applying for?" },
  { id: 'cafe', icon: '☕', title: tx("Kafeda"), text: tx("Ofitsiantga buyurtma bering"), greeting: 'Good morning! Welcome to Corner Cafe. Table for one? Here is the menu. What can I get you to drink?' },
  { id: 'travel', icon: '✈️', title: tx("Aeroport va mehmonxona"), text: tx("Ro'yxatdan o'tish, bagaj, xona band qilish"), greeting: 'Hello! Welcome to the check-in desk. Where are you flying to today, and may I see your passport?' },
]
