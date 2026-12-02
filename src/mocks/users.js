// Seeded demo users: 3 farmers, 3 businesses, 1 bank officer, 1 admin. `shareScore` = farmer agreed to share their KrishiScore with banks. The first user of each role is the demo login.
const users = [
  { id: 'f1', name: 'Abdul Karim', nameBn: 'আব্দুল করিম', role: 'farmer', district: 'Rajshahi', phone: '+880 1711-234501', verified: true, trustScore: 92, avatar: '🧑‍🌾', shareScore: false },
  { id: 'f2', name: 'Rahima Begum', nameBn: 'রহিমা বেগম', role: 'farmer', district: 'Bogura', phone: '+880 1811-234502', verified: true, trustScore: 88, avatar: '👩‍🌾', shareScore: true },
  { id: 'f3', name: 'Shahidul Islam', nameBn: 'শহিদুল ইসলাম', role: 'farmer', district: 'Jessore', phone: '+880 1911-234503', verified: false, trustScore: 71, avatar: '🧑‍🌾', shareScore: true },
  { id: 'b1', name: 'GreenBasket Supermarkets', nameBn: 'গ্রিনবাস্কেট সুপারমার্কেট', role: 'business', district: 'Dhaka', phone: '+880 1712-345601', verified: true, trustScore: 95, avatar: '🏬' },
  { id: 'b2', name: 'Karwan Bazar Traders', nameBn: 'কারওয়ান বাজার ট্রেডার্স', role: 'business', district: 'Dhaka', phone: '+880 1812-345602', verified: true, trustScore: 90, avatar: '🏢' },
  { id: 'b3', name: 'Spice Garden Restaurants', nameBn: 'স্পাইস গার্ডেন রেস্তোরাঁ', role: 'business', district: 'Chattogram', phone: '+880 1912-345603', verified: false, trustScore: 78, avatar: '🍽️' },
  { id: 'k1', name: 'Tanvir Ahmed', nameBn: 'তানভীর আহমেদ', role: 'bank', district: 'Dhaka', phone: '+880 1714-567801', verified: true, trustScore: 100, avatar: '🏦', bank: 'Sabuj Krishi Bank', bankBn: 'সবুজ কৃষি ব্যাংক' },
  { id: 'a1', name: 'Nusrat Jahan', nameBn: 'নুসরাত জাহান', role: 'admin', district: 'Dhaka', phone: '+880 1713-456701', verified: true, trustScore: 100, avatar: '🛡️' },
]

export default users
