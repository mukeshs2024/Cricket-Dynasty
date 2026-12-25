export function kit(side,label=side.code){
 const {base,trim,ink}=side
 return `<svg aria-hidden="true" class="kit" viewBox="0 0 112 106">
 <path d="M39 6Q56 15 73 6L99 16 110 41 91 51 86 41 88 98Q56 104 24 98L26 41 21 51 2 41 13 16Z" fill="${base}" stroke="${trim}" stroke-width="3"/>
 <path fill="${trim}" d="M39 6Q56 13 73 6L66 20 56 26 46 20ZM13 15L38 6 42 12 12 24ZM99 15L74 6 70 12 100 24ZM3 35L23 44 20 51 2 41ZM109 35L89 44 92 51 110 41ZM25 94Q56 100 87 94V99Q56 105 25 99Z"/>
 <path d="M44 8Q56 15 68 8L56 20Z" fill="#091424"/>
 <path d="M27 31L38 93 26 95ZM85 31L74 93 86 95ZM30 64L56 75 82 64 56 82Z" fill="#00142a" opacity=".16"/>
 <path d="M39 7L47 20 37 25 32 10ZM73 7L65 20 75 25 80 10ZM69 30h10v7l-5 5-5-5Z" fill="${trim}"/>
 <text x="56" y="61" font-size="${label.length>4?12:16}" font-family="Arial" font-weight="900" text-anchor="middle" fill="${ink}">${label}</text></svg>`
}
