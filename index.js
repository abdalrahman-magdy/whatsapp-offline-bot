import pkg from "whatsapp-web.js"
import qrcode from "qrcode-terminal"

import moment from "moment";

const { Client, LocalAuth } = pkg;

const client = new Client({
    authStrategy: new LocalAuth()
});

let contact = []

let reconnecting = false;

let offlineMode = false;

client.on('qr', qr => {
    console.log('QR RECEIVED');
    qrcode.generate(qr, { small: true });
});

client.on('authenticated', (message) => {
    console.log('✅ Authenticated successfully');
});


client.on('ready', () => {
    console.log("✅ Bot is ready!");
});


client.on('auth_failure', (msg) => {
    console.log('❌ Authentication failure:', msg);
}); 


client.on('disconnected', () => {
    if (reconnecting) return;
    reconnecting = true;

    console.log("⚠️ Disconnected. Reinitializing...");

    setTimeout(() => {
        client.initialize();
        reconnecting = false;
    }, 2000);
})

client.on("message_create", message => {
    console.log(message.fromMe, message.to, message.from, message.body);

    if (message.fromMe &&
        message.to === message.author &&
        message.body.toLowerCase() === 'offline mode' &&
        offlineMode === false) {
        console.log('Offline mode enabled');
        // console.log(message.fromMe, message.to, "message.from:" + message.from, message.author, message.body, message.isStatus);

        offlineMode = true
        setTimeout(() => {
            client.sendMessage(message.from,'Offline mode enabled')
        }, 2000)

    }

    if (message.fromMe &&
        offlineMode === true &&
        message.body.toLowerCase() !== 'offline mode' &&
        message.body.toLowerCase() !== 'offline mode enabled' &&
        message.body.toLowerCase() !== 'أنا قافل نت دلوقتى دي رساله تلقائيه جرب ترن عليا رصيد'

    ) {

        // console.log('Offline mode disabled');

        offlineMode = false
        setTimeout(() => {

            client.sendMessage(message.from, 'Offline mode disabled')
        }, 2000)

    }


})
client.on('message', message => {
    console.log(message.fromMe, message.to, message.from, message.body);


    if (offlineMode === false) return
    if (!message.fromMe && message.from.endsWith('@c.us')) {

        // console.log(`📩 Message from ${message.from} at ${moment().format('HH:mm')}`);
        // console.log('Message received:', message.body);

        const now = moment();
        const contactIndex = contact.findIndex(contact => contact.number === message.from)

        if (contactIndex !== -1) {
            const lastTime = contact[contactIndex].time;
            if (now.diff(lastTime, 'minutes') >= 5) {
                contact[contactIndex].time = now;
                setTimeout(() => {
                    message.reply('أنا قافل نت دلوقتى دي رساله تلقائيه جرب ترن عليا رصيد')
                }, 3000)
            }
        }
        else {
            contact.push({
                number: message.from,
                time: now
            })
            setTimeout(() => {
                message.reply('أنا قافل نت دلوقتى دي رساله تلقائيه جرب ترن عليا رصيد')
            }, 3000)
        }
    }
})

client.initialize();


