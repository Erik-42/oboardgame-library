require('dotenv').config();


const createHtmlWelcome = (user) => {
    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <link href='https://fonts.googleapis.com/css?family=Raleway' rel='stylesheet'>
        <style>
            .h1 {
                color: #D0D0D0;
                font-family: "Raleway", sans-serif;
                margin: 0;
            }
            .h2 {
                color: black;
            }
            .h3 {
                color: black;
            }
            .h4 {
                color: black;
            }
            .h5 {
                color: black;
            }
            .p {
                color: black;
            }
        </style>
    </head>
        <body style="font-family: Raleway", sans-serif; background-color: #fff; margin: 0; padding: 0;">
            <table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #fff;">
                <tr>
                <td align="center" style="padding: 20px;">
                    <table width="600" cellspacing="0" cellpadding="0" border="0" style="background-color: #dbb6f3; border-radius: 10px;">
                    <tr>
                        <td>

                        <!-- En-tête avec logo et nom -->
                        <table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #2d2d2d; border-radius: 10px 10px 0 0;">
                            <tr>
                            <td style="padding: 20px; display: flex; align-items: center;">
                                <img src="cid:logo" width="65" height="65" alt="Logo O'Oboardgame" style="margin-right: 10px;" />
                                <h1 style="font-size: 1.5rem; color: #D0D0D0; font-family: 'Raleway', sans-serif; margin: 0;">O'Boardgame</h1>
                            </td>
                            <td align="right" style="color: #D0D0D0; padding: 20px;">
                                <h3>Bienvenue ${user} !</h3>
                            </td>
                            </tr>
                        </table>

                        <!-- Contenu du corps de l'e-mail -->
                        <table width="100%" cellspacing="0" cellpadding="20" border="0">
                            <tr style="background-color: #fff; width: 100%;">
                                <td colspan="3">
                                    <h4>Ton compte a bien été créé sur O'Boardgame Library.</h4>
                                    <p>Bonjour ${user},</p>
                                    <p>Bienvenue dans ta bibliothèque de jeux de société en ligne. Tu peux dès maintenant ajouter des jeux, noter tes parties et gérer tes prêts.</p>
                                    <p>Si tu n'as pas créé ce compte, merci de nous contacter rapidement.</p>
                                </td>
                            </tr>
                            <tr style="background-color: #fff; width: 100%;">
                                <td colspan="3">
                                    <p style="margin: 0;"></p>
                                </td>
                            </tr>
                        </table>

                        <!-- Pied de page avec liens -->
                        <table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #2d2d2d; border-radius: 0 0 10px 10px;">
                            <tr>
                            <td align="left" style="padding: 10px 20px;">
                                <p style="color: #D0D0D0; font-size: 10px;">L'équipe O'Boardgame</p>
                            </td>
                            <td align="right" style="padding: 10px 20px;">
                                <a href="mailto:contact@oboardgame.basillecorp.dev" style="color: #D0D0D0; text-decoration: none; font-size: 14px;">Contacter l'administrateur</a>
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
    </html>
    `;
    return htmlContent;
}
module.exports = createHtmlWelcome;
