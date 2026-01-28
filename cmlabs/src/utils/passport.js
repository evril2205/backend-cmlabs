const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const prisma = require("./prisma");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:5000/api/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;

        if (!email) {
          return done(null, false, { message: "Email Google tidak ditemukan" });
        }

        // 🔒 WAJIB: user harus sudah ada
        const user = await prisma.user.findUnique({
          where: { email },
        });

        // ❌ JIKA BELUM TERDAFTAR
        if (!user) {
          return done(null, false, {
            message: "Akun Google belum terdaftar",
          });
        }

        // ❌ JIKA USER TIDAK AKTIF
        if (!user.isActive) {
          return done(null, false, {
            message: "Akun belum diaktifkan",
          });
        }

        // 🔗 HUBUNGKAN GOOGLE ID JIKA BELUM ADA
        if (!user.googleId) {
          await prisma.user.update({
            where: { id: user.id },
            data: { googleId: profile.id },
          });
        }

        // ✅ LOGIN BERHASIL
        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);