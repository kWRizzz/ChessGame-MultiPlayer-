/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./views/**/*.{html,ejs,js}",      // tumhare views folder ke sare .html, .ejs, .js files
    "./public/javascript/**/*.js"      // public js folder ke andar jitni bhi js files hain
  ],
  theme: {
    extend: {},                        // agar theme customizations karna hai to yahan karo
  },
  plugins: [],                        // agar plugins use karna ho to yahan add karo
}
