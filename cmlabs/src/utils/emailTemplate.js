const passwordResetTemplate = (resetUrl, userFullname) => {
  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 10px; overflow: hidden;">
      <div style="background-color: #0046af; color: white; padding: 20px; text-align: center;">
        <h2>CRM cmlabs - Password Reset</h2>
      </div>
      <div style="padding: 20px;">
        <p>Halo <strong>${userFullname}</strong>,</p>
        <p>Kami menerima permintaan untuk mereset password akun CRM Anda. Jika Anda tidak merasa melakukan permintaan ini, silakan abaikan email ini.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #28a745; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password Sekarang</a>
        </div>
        <p>Atau salin dan tempel link berikut di browser Anda:</p>
        <p style="word-break: break-all; color: #0046af;">${resetUrl}</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 0.8em; color: #777;">Link ini hanya berlaku selama 1 jam demi keamanan akun Anda.</p>
      </div>
    </div>
  `;
};

module.exports = { passwordResetTemplate };
