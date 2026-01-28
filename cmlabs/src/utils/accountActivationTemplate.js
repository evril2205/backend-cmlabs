const accountActivationTemplate = (activationUrl, userFullname) => {
    
  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 10px; overflow: hidden;">
      <div style="background-color: #3D2C83; color: white; padding: 20px; text-align: center;">
        <h2>CRM cmlabs </h2>
      </div>
      <div style="padding: 20px;">
        <p>Halo <strong>${userFullname}</strong>,</p>
        <p>You have been invited to join CRM cmlabs.
            Click the button below to activate your account and set your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${activationUrl}" style="background-color: #5A4FB5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Activate Account</a>
        </div>
        <p>Atau salin dan tempel link berikut di browser Anda:</p>
        <p style="word-break: break-all; color: #0046af;">${activationUrl}</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 0.8em; color: #535456;">Link ini hanya berlaku selama 24 jam demi keamanan akun Anda.</p>
        <p style="font-size: 0.8em; color: #535456;">Thanks,<br>
            The CRM cmlabs Team.</p>
      </div>
    </div>
  `;
};

module.exports = { accountActivationTemplate };
