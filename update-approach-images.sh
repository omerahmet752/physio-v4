# Update Approach component images to use Unsplash URLs (like V10)
sed -i "s|image: '/images/approach-01.jpg'|image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80'|" src/components/sections/Approach.tsx
sed -i "s|image: '/images/approach-02.jpg'|image: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=800&q=80'|" src/components/sections/Approach.tsx
sed -i "s|image: '/images/approach-03.jpg'|image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80'|" src/components/sections/Approach.tsx
sed -i "s|image: '/images/approach-04.jpg'|image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80'|" src/components/sections/Approach.tsx
echo "Approach images updated"
