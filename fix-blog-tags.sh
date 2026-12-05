# Fix blog MDX tags to use proper Turkish capitalization

# bel-agrisi-onleme.mdx
sed -i 's/tags: \["bel-ağrısı", "önleme", "egzersiz", "postür", "ergonomi"\]/tags: ["Bel Ağrısı", "Önleme", "Egzersiz", "Postür", "Ergonomi"]/' src/content/blog/bel-agrisi-onleme.mdx

# fizyoterapi-nedir.mdx
sed -i 's/tags: \["fizyoterapi", "rehabilitasyon", "sağlık", "tedavi"\]/tags: ["Fizyoterapi", "Rehabilitasyon", "Sağlık", "Tedavi"]/' src/content/blog/fizyoterapi-nedir.mdx

# spor-yaralanmalari.mdx
sed -i 's/tags: \["spor-yaralanmaları", "rehabilitasyon", "spora-dönüş", "önleme", "performans"\]/tags: ["Spor Yaralanmaları", "Rehabilitasyon", "Spora Dönüş", "Önleme", "Performans"]/' src/content/blog/spor-yaralanmalari.mdx

echo "Blog tags fixed"
