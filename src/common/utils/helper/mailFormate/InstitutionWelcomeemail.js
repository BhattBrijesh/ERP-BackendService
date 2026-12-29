const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const institutionWelcomeEmail = ({ name } = {}) => {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Welcome to ERP-BackendService</title>
 
    <style>
 
      /* ---------- Base (desktop) ---------- */
      img { max-width: 100%; height: auto; display: block; }
 
      .page-padding { padding: 12px; }
      .main-container { width: 100%; max-width: 700px; border-radius: 14px; }
      .container-padding { padding: 25px 30px 20px; }
 
      /* Brand header + banner (same as the other templates) */
      .header-padding { padding: 28px 42px 26px; }
      .header-logo { width: 240px; max-width: 100%; height: auto; }
      .banner-padding { padding: 25px 42px; }
      .banner-badge {
        padding: 7px 14px;
        font-size: 12px;
        line-height: 16px;
        letter-spacing: 1.6px;
      }
      .banner-title { font-size: 38px; line-height: 1.15; letter-spacing: -0.5px; }
      .banner-greeting { font-size: 18px; line-height: 1.4; }
      .banner-text { max-width: 70%; font-size: 16px; line-height: 1.65; }
 
      /* Credentials card */
      .credentials { padding: 20px; }
      .credential-icon-cell { width: 20%; }
      .mail-icon {
        width: 75px;
        height: 75px;
        line-height: 75px;
        font-size: 38px;
        margin: 0 auto;
      }
      .credential-content {
        width: 80%;
        border-left: 2px solid #cad9ec;
        padding-left: 20px;
      }
      .credential-heading { font-size: 21px; line-height: 27px; }
      .credential-text { font-size: 15px; line-height: 22px; }
 
      /* Features */
      .feature { width: 33.33%; padding: 5px 10px; }
      .feature-icon {
        width: 64px;
        height: 64px;
        line-height: 64px;
        font-size: 32px;
        margin: 0 auto;
      }
      .feature-text { font-size: 15px; line-height: 21px; }
 
      /* CTA */
      .cta-link { padding: 15px 45px; font-size: 19px; line-height: 25px; }
 
      /* Footer */
      .footer-cell { padding: 15px 8px 20px; }
      .footer-text { font-size: 14px; line-height: 21px; }
      .footer-brand { font-size: 18px; }
 
      /* ---------- Tablet ---------- */
      @media only screen and (max-width: 768px) {
        .main-container { max-width: 100%; }
        .container-padding { padding: 20px; }
 
        .header-padding { padding: 24px 28px; }
        .banner-padding { padding: 32px 30px; }
        .banner-title { font-size: 34px; }
        .banner-text { max-width: 80%; }
 
 
        .mail-icon { width: 68px; height: 68px; line-height: 68px; font-size: 34px; }
        .credential-heading { font-size: 19px; }
 
        .feature-icon { width: 58px; height: 58px; line-height: 58px; font-size: 29px; }
      }
 
      /* ---------- Mobile ---------- */
      @media only screen and (max-width: 480px) {
        .page-padding { padding: 5px; }
        .container-padding { padding: 15px; }
 
        /* Header + banner */
        .header-padding { padding: 20px 18px; }
        .header-logo { width: 175px; }
        .banner-padding { padding: 26px 20px; }
        .banner-badge { padding: 6px 12px; font-size: 11px; letter-spacing: 1.2px; }
        .banner-title { font-size: 27px; line-height: 1.2; }
        .banner-greeting { font-size: 16px; }
        .banner-text { max-width: 70%; font-size: 14px; line-height: 1.6; }
 
 
        /* Credentials stack */
        .credentials { padding: 15px; }
        .credential-icon-cell { display: block; width: 100%; }
        .mail-icon {
          width: 58px;
          height: 58px;
          line-height: 58px;
          font-size: 29px;
          margin: 0 auto 12px;
        }
        .credential-content {
          display: block;
          width: 100%;
          border-left: none;
          border-top: 1px solid #cad9ec;
          padding: 12px 0 0;
          text-align: center;
        }
        .credential-heading { font-size: 17px; line-height: 23px; }
        .credential-text { font-size: 13px; line-height: 20px; }
 
        /* Features stay in 3 columns, just smaller */
        .feature { padding: 4px; }
        .feature-icon { width: 50px; height: 50px; line-height: 50px; font-size: 25px; }
        .feature-text { font-size: 12px; line-height: 17px; }
 
        .cta-link { padding: 13px 30px; font-size: 17px; line-height: 23px; }
 
        .footer-text { font-size: 13px; line-height: 20px; }
        .footer-brand { font-size: 16px; }
      }
 
      /* ---------- Small mobile ---------- */
      @media only screen and (max-width: 380px) {
        .banner-title { font-size: 24px; }
 
        .feature-icon { width: 44px; height: 44px; line-height: 44px; font-size: 22px; }
        .feature-text { font-size: 11px; line-height: 16px; }
 
        .cta-link { padding: 12px 25px; font-size: 15px; line-height: 21px; }
      }
    </style>
  </head>
 
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #f2f8fd;
      font-family: Arial, Helvetica, sans-serif;
      color: #142d60;
    "
  >
    <!-- PAGE BACKGROUND -->
    <table
      role="presentation"
      width="100%"
      cellpadding="0"
      cellspacing="0"
      border="0"
      style="width: 100%; background-color: #f2f8fd"
    >
      <tr>
        <td align="center" class="page-padding">
          <!-- MAIN EMAIL CONTAINER -->
          <table
            role="presentation"
            width="700"
            class="main-container"
            cellpadding="0"
            cellspacing="0"
            border="0"
            style="
              background-color: #ffffff;
              overflow: hidden;
              box-shadow: 0 3px 15px rgba(20, 80, 150, 0.08);
            "
          >
            <!-- ================= BRAND HEADER ================= -->
            <tr>
              <td
                style="
                  padding: 0;
                  background-color: #ffffff;
                  background-image: url('https://Backend Service.Backend Service.com/assets/bgImg.png');
                  background-position: center;
                  background-size: cover;
                  background-repeat: no-repeat;
                "
              >
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                >
                  <tr>
                    <td class="header-padding">
                      <img
                        class="header-logo"
                        src="https://Backend Service.Backend Service.com/assets/Talvo-Logo-CGGnsPbK.svg"
                        alt="ERP-BackendService — Built for what's next"
                        width="240"
                        style="border: 0"
                      />
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
 
            <!-- ================= BLUE BANNER ================= -->
            <tr>
              <td
                class="banner-padding"
                style="
                  background-color: #123b7a;
                  background-position: right center;
                  background-size: cover;
                  background-repeat: no-repeat;
                  color: #ffffff;
                "
              >
                <h1
                  class="banner-title"
                  style="margin: 16px 0 0; color: #ffffff; font-weight: 800"
                >
                  Welcome to <span style="color: #ffb62e">ERP-BackendService!</span>
                </h1>
 
                <p
                  class="banner-greeting"
                  style="margin: 18px 0 0; color: #ffffff; font-weight: 700"
                >
                  Dear ${escapeHtml(name || 'Team')},
                </p>
                <p class="banner-text" style="margin: 8px 0 0; color: #d9e8ff">
                  We're delighted to welcome your institution to ERP-BackendService! <br/>
                  Your account has been successfully created, and you are now
                  part of our growing community.
                </p>
              </td>
            </tr>
 
            <!-- ================= BODY ================= -->
            <tr>
              <td class="container-padding">
                <!-- ================= CREDENTIALS CARD ================= -->
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                 
                >
                  <tr>
                    <td
                      class="credentials"
                      style="background-color: #eff7ff; border-radius: 14px"
                    >
                      <table
                        role="presentation"
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        border="0"
                      >
                        <tr>
                          <td class="credential-icon-cell" align="center" valign="middle">
                            <div
                              class="mail-icon"
                              style="
                                text-align: center;
                                border-radius: 50%;
                                background-color: #dceeff;
                                color: #0874f9;
                              "
                            >
                              &#9993;
                            </div>
                          </td>
 
                          <td class="credential-content" valign="middle">
                            <h2
                              class="credential-heading"
                              style="margin: 0 0 7px; color: #102858"
                            >
                              Login Credentials Shared
                            </h2>
                            <p
                              class="credential-text"
                              style="margin: 0; color: #435579"
                            >
                              Your login credentials have been shared with your
                              institution's administrator. You can log in using
                              the provided credentials to access your account.
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
 
                <!-- ================= FEATURES ================= -->
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                  style="margin-top: 18px; text-align: center"
                >
                  <tr>
                    <td class="feature" valign="top" style="border-right: 2px solid #e0e7f0">
                      <div
                        class="feature-icon"
                        style="border-radius: 50%; text-align: center; background-color: #e1f5ff; color: #00a0ed"
                      >
                        &#128101;
                      </div>
                      <p class="feature-text" style="margin: 8px 0 0; color: #102858">
                        Manage your<br />institution with ease
                      </p>
                    </td>
 
                    <td class="feature" valign="top" style="border-right: 2px solid #e0e7f0">
                      <div
                        class="feature-icon"
                        style="border-radius: 50%; text-align: center; background-color: #f3e8ff; color: #913df2"
                      >
                        &#128214;
                      </div>
                      <p class="feature-text" style="margin: 8px 0 0; color: #102858">
                        Access powerful<br />features
                      </p>
                    </td>
 
                    <td class="feature" valign="top">
                      <div
                        class="feature-icon"
                        style="border-radius: 50%; text-align: center; background-color: #fff3d9; color: #f39800"
                      >
                        &#128274;
                      </div>
                      <p class="feature-text" style="margin: 8px 0 0; color: #102858">
                        A secure and<br />reliable platform
                      </p>
                    </td>
                  </tr>
                </table>
 
                <!-- ================= CTA BUTTON ================= -->
                <table
                  role="presentation"
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                  align="center"
                  style="margin: 25px auto"
                >
                  <tr>
                    <td
                      align="center"
                      style="
                        background-color: #ffb62e;
                        border-radius: 10px;
                      "
                    >
                      <a
                        class="cta-link"
                        href="${escapeHtml(process.env.FRONTEND_URL)}"
                        target="_blank"
                        style="
                          display: inline-block;
                          color: #ffffff;
                          text-decoration: none;
                          font-weight: bold;
                        "
                      >
                        Go to ERP-BackendService &nbsp;&#8594;
                      </a>
                    </td>
                  </tr>
                </table>
 
                <!-- ================= FOOTER ================= -->
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                  style="border-top: 2px solid #e0e7f0"
                >
                  <tr>
                    <td class="footer-cell footer-text" style="color: #435579">
                      <p style="margin: 0">
                        If you have any questions or need assistance, please
                        <a
                          href="mailto:support@your-domain.com"
                          style="color: #0874f9; text-decoration: underline"
                          >contact our support team</a
                        >.
                      </p>
                      <p style="margin: 18px 0 0">
                        Regards,<br />
                        <strong class="footer-brand" style="color: #102858">ERP-BackendService Team</strong>
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return html;
};

module.exports = {
  institutionWelcomeEmail,
};
