const nodemailer = require('nodemailer');
const logger = require('@/common/utils/logger');
const { NOTIFY_EMAIL, NOTIFY_EMAIL_PASSWORD, MAIL_HOST, MAIL_PORT } = process.env;

const IS_TEST = process.env.NODE_ENV === 'test';
const sendEmail = async function (body) {
  try {
    if (IS_TEST) {
      logger.info({ event: 'dev_email', to: body?.to, subject: body?.subject });
      return { messageId: 'fake-email-id' };
    }
    const createTransport = await nodemailer.createTransport({
      host: MAIL_HOST,
      port: MAIL_PORT,
      secure: false,
      auth: {
        user: NOTIFY_EMAIL,
        pass: NOTIFY_EMAIL_PASSWORD,
      },
    });

    const notifyId = await createTransport.sendMail({
      from: NOTIFY_EMAIL,
      to: body?.to,
      subject: body?.subject,
      text: body?.message,
      html: body?.html,
      attachments: body?.attachments ? body?.attachments : '',
    });

    return notifyId;
  } catch (error) {
    throw new Error(`Error while sending notification : ${error.message}`);
  }
};

exports.sendEmail = sendEmail;
